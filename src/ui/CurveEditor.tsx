import {t} from '../i18n';

import React from 'react';

import {EASING_FUNCTIONS, EASING_NAME_LIST} from 'particle-flux';
import type {ColorCurveConfig, EasingName, NumberCurveConfig} from 'particle-flux';

import {ColorField, NumberField, Select, Toggle} from './Controls';
import {SettingHelp} from './SettingHelp';

type Curve = NumberCurveConfig | ColorCurveConfig;
export function CurveEditor({
  value,
  onChange,
  color = false,
  boundary = false,
}: {
  value: Curve;
  onChange: (value: Curve) => void;
  color?: boolean;
  boundary?: boolean;
}) {
  const keys = [...value.keys].sort((a, b) => a.lifePercent - b.lifePercent);
  function update(
    index: number,
    patch: {lifePercent?: number; value?: number | string; inTangent?: number; outTangent?: number},
  ) {
    onChange({...value, keys: keys.map((k, i) => (i === index ? {...k, ...patch} : k))} as Curve);
  }
  function add() {
    const occupied = new Set(keys.map((k) => k.lifePercent));
    const boundaries = [0, ...keys.map((k) => k.lifePercent), 100];
    let gap = -1,
      time = 50;
    for (let i = 1; i < boundaries.length; i++) {
      const size = boundaries[i] - boundaries[i - 1];
      if (size > gap) {
        gap = size;
        time = Math.round((boundaries[i] + boundaries[i - 1]) / 2);
      }
    }
    if (occupied.has(time)) time = Array.from({length: 101}, (_, i) => i).find((t) => !occupied.has(t)) ?? -1;
    if (time < 0) return;
    onChange({
      ...value,
      keys: [...keys, {lifePercent: time, value: keys[0].value}].sort((a, b) => a.lifePercent - b.lifePercent),
    } as Curve);
  }
  const numeric = keys.map((k) => Number(k.value));
  const lo = Math.min(0, ...numeric),
    hi = Math.max(1, ...numeric);
  const y = (v: number) => 58 - ((v - lo) / (hi - lo)) * 48;
  const easing = EASING_FUNCTIONS[value.easing || 'linear'];
  const points = color
    ? ''
    : Array.from({length: 101}, (_, time) => {
        let result = Number(keys[0].value);
        if (time >= keys[keys.length - 1].lifePercent) result = Number(keys[keys.length - 1].value);
        else
          for (let i = 1; i < keys.length; i++)
            if (time >= keys[i - 1].lifePercent && time <= keys[i].lifePercent) {
              const t = easing((time - keys[i - 1].lifePercent) / (keys[i].lifePercent - keys[i - 1].lifePercent));
              const a = Number(keys[i - 1].value),
                b = Number(keys[i].value);
              const span = (keys[i].lifePercent - keys[i - 1].lifePercent) / 100;
              const left = keys[i - 1] as import('particle-flux').NumberCurveKey,
                right = keys[i] as import('particle-flux').NumberCurveKey;
              result =
                !color && (value as NumberCurveConfig).interpolation === 'hermite'
                  ? (2 * t * t * t - 3 * t * t + 1) * a +
                    (t * t * t - 2 * t * t + t) * (left.outTangent ?? (b - a) / span) * span +
                    (-2 * t * t * t + 3 * t * t) * b +
                    (t * t * t - t * t) * (right.inTangent ?? (b - a) / span) * span
                  : a + (b - a) * t;
              break;
            }
        return `${10 + time * 2.7},${y(result)}`;
      }).join(' ');
  return (
    <div className="curve-editor">
      {color ? (
        <div
          className="color-gradient"
          style={{
            background:
              keys.length === 1
                ? String(keys[0].value)
                : `linear-gradient(90deg, ${keys.map((k) => `${k.value} ${k.lifePercent}%`).join(', ')})`,
          }}
        />
      ) : (
        <svg className="curve-chart" viewBox="0 0 290 70" role="img" aria-label={t('Value over particle lifetime')}>
          <path d="M10 10H280M10 34H280M10 58H280M10 10V58M145 10V58M280 10V58" className="chart-grid" />
          <polyline points={points} fill="none" stroke="currentColor" strokeWidth="2" />
          {keys.map((k, i) => (
            <circle key={i} cx={10 + k.lifePercent * 2.7} cy={y(Number(k.value))} r="3.5" />
          ))}
        </svg>
      )}
      <div className="chart-labels">
        <span>{t('Birth · 0%')}</span>
        <span>{t('Lifetime · 100%')}</span>
      </div>
      <div className="keyframe-head">
        <span className="field-label">
          {t('TIME %')} <SettingHelp label="Keyframe time" />
        </span>
        <span className="field-label">
          {t('VALUE')} <SettingHelp label={color ? 'Keyframe color' : 'Keyframe value'} />
        </span>
        <span />
      </div>
      {keys.map((key, index) => (
        <div className="keyframe-row" key={index}>
          <NumberField
            label={`Key ${index + 1} time`}
            value={key.lifePercent}
            min={0}
            max={100}
            onChange={(time) => update(index, {lifePercent: time})}
          />
          {color ? (
            <ColorField
              label={`Key ${index + 1} color`}
              value={String(key.value)}
              onChange={(value) => update(index, {value})}
            />
          ) : (
            <NumberField
              label={`Key ${index + 1} value`}
              value={Number(key.value)}
              step={0.05}
              onChange={(value) => update(index, {value})}
            />
          )}
          <button
            className="icon-button remove-key"
            aria-label={t('Remove key {0}', index + 1)}
            disabled={keys.length === 1}
            onClick={() => onChange({...value, keys: keys.filter((_, i) => i !== index)} as Curve)}
          >
            ×
          </button>
        </div>
      ))}
      {!color &&
        (value as NumberCurveConfig).interpolation === 'hermite' &&
        keys.map((key, index) => (
          <div className="field-grid" key={`tangent-${index}`}>
            <NumberField
              label={`Key ${index + 1} in tangent`}
              value={(key as import('particle-flux').NumberCurveKey).inTangent ?? 0}
              onChange={(inTangent) => update(index, {inTangent})}
            />
            <NumberField
              label={`Key ${index + 1} out tangent`}
              value={(key as import('particle-flux').NumberCurveKey).outTangent ?? 0}
              onChange={(outTangent) => update(index, {outTangent})}
            />
          </div>
        ))}
      <button className="add-button" onClick={add} disabled={keys.length >= 101}>
        {t('+ Add keyframe')}
      </button>
      <Select
        label="Easing"
        value={value.easing || 'linear'}
        options={!color && (value as NumberCurveConfig).interpolation === 'hermite' ? ['linear'] : EASING_NAME_LIST}
        onChange={(easing) => onChange({...value, easing: easing as EasingName})}
      />
      {!color && (
        <Select
          label="Interpolation"
          value={(value as NumberCurveConfig).interpolation || 'easing'}
          options={['easing', 'hermite']}
          onChange={(interpolation) =>
            onChange({
              ...value,
              interpolation,
              easing: 'linear',
              keys: value.keys.map((k) =>
                interpolation === 'hermite' ? k : {lifePercent: k.lifePercent, value: k.value},
              ),
            } as NumberCurveConfig)
          }
        />
      )}
      {!boundary && (
        <>
          <Toggle
            label="Random between curves"
            checked={!!value.randomBetween}
            onChange={(enabled) =>
              onChange({
                ...value,
                randomBetween: enabled ? {keys: structuredClone(value.keys), easing: value.easing} : undefined,
              } as Curve)
            }
          />
          {value.randomBetween && (
            <div className="secondary-curve">
              <div className="subheading">{t('SECOND BOUNDARY')}</div>
              <CurveEditor
                boundary
                color={color}
                value={value.randomBetween}
                onChange={(randomBetween) => onChange({...value, randomBetween} as Curve)}
              />
            </div>
          )}
        </>
      )}
    </div>
  );
}
