import {setLocale, t, useLocale} from '../i18n';

import React from 'react';

import type {NumberCurveConfig} from 'particle-flux';

import {useEditor, useStore} from '../context';
import {TEXTURES, curve} from '../domain/presets';
import {ColorField, NumberField, Section, Select, TextField, Toggle} from './Controls';
import {CurveEditor} from './CurveEditor';
import {
  FeatureField,
  FeatureFields,
  colorConfig,
  directionSchema,
  emissionFields,
  motionFields,
  particleFields,
  worldFields,
} from './FeatureEditor';

export function Inspector() {
  const {store} = useEditor();
  const {tab} = useStore(store);
  const tabs = [
    {value: 'emitter', label: 'Emitter'},
    {value: 'particle', label: 'Particle'},
    {value: 'shape', label: 'Spawn'},
    {value: 'motion', label: 'Motion'},
    {value: 'world', label: 'World'},
    {value: 'texture', label: 'Texture'},
    {value: 'scene', label: 'Scene'},
  ] as const;
  return (
    <aside className="inspector">
      <div className="panel-heading">
        <span>{t('INSPECTOR')}</span>
        <span className="muted">{t('Live editing')}</span>
      </div>
      <div className="inspector-tabs" role="tablist" aria-label={t('Inspector')}>
        {tabs.map((item) => (
          <button
            role="tab"
            aria-selected={tab === item.value}
            key={item.value}
            onClick={() => store.patch({tab: item.value})}
          >
            {t(item.label)}
          </button>
        ))}
      </div>
      <div className="inspector-content" role="tabpanel" aria-label={t('{0} settings', tab)} key={tab}>
        {tab === 'motion' ? (
          <MotionInspector />
        ) : tab === 'world' ? (
          <WorldInspector />
        ) : tab === 'emitter' ? (
          <EmitterInspector />
        ) : tab === 'particle' ? (
          <ParticleInspector />
        ) : tab === 'shape' ? (
          <ShapeInspector />
        ) : tab === 'texture' ? (
          <TextureInspector />
        ) : (
          <SceneInspector />
        )}
      </div>
    </aside>
  );
}
function EmitterInspector() {
  const {store, actions} = useEditor();
  const {emitterConfig: c} = useStore(store).project.config;
  const interval = c.spawnInterval;
  const mode =
    c.emissionRate !== undefined
      ? 'Rate'
      : interval === undefined
        ? 'Manual'
        : typeof interval === 'number'
          ? 'Fixed interval'
          : 'Random interval';
  return (
    <>
      <div className="inspector-intro">
        <h2>{t('Emission')}</h2>
        <p>{t('Control how particles are born.')}</p>
      </div>
      <Section title="Schedule">
        <Select
          label="Emission mode"
          value={mode}
          options={['Fixed interval', 'Random interval', 'Manual', ...(c.emissionRate !== undefined ? ['Rate'] : [])]}
          onChange={(v) =>
            actions.emitter({
              emissionRate: undefined,
              spawnInterval: v === 'Manual' ? undefined : v === 'Fixed interval' ? 40 : {min: 20, max: 80},
            })
          }
        />
        {typeof interval === 'number' && (
          <NumberField
            label="Wave interval"
            suffix="ms"
            value={interval}
            min={0.01}
            onChange={(spawnInterval) => actions.emitter({spawnInterval})}
          />
        )}
        {interval && typeof interval === 'object' && (
          <div className="field-grid">
            <NumberField
              label="Interval min"
              suffix="ms"
              value={interval.min}
              min={0.01}
              onChange={(min) => actions.emitter({spawnInterval: {...interval, min}})}
            />
            <NumberField
              label="Interval max"
              suffix="ms"
              value={interval.max}
              min={0.01}
              onChange={(max) => actions.emitter({spawnInterval: {...interval, max}})}
            />
          </div>
        )}
        <NumberField
          label="Initial delay"
          suffix="ms"
          value={c.startDelay ?? 0}
          min={0}
          onChange={(startDelay) => actions.emitter({startDelay})}
        />
        <Toggle
          label="Emit indefinitely"
          checked={c.emissionDuration === undefined || c.emissionDuration === Infinity}
          onChange={(v) => actions.emitter({emissionDuration: v ? undefined : 2000})}
        />
        {c.emissionDuration !== undefined && c.emissionDuration !== Infinity && (
          <NumberField
            label="Emission duration"
            suffix="ms"
            value={c.emissionDuration}
            min={0}
            onChange={(emissionDuration) => actions.emitter({emissionDuration})}
          />
        )}
        <Toggle
          label="Auto start"
          checked={c.autoStart !== false}
          onChange={(autoStart) => actions.emitter({autoStart})}
        />
        <p className="help">
          {t('Manual effects emit with the Burst button. Auto start is preserved in the exported configuration.')}
        </p>
      </Section>
      <Section title="Population">
        <NumberField
          label="Particles per wave"
          value={c.particlesPerWave ?? 1}
          min={0}
          step={1}
          onChange={(particlesPerWave) => actions.emitter({particlesPerWave})}
        />
        <NumberField
          label="Spawn chance"
          suffix="%"
          min={0}
          max={100}
          step={0.1}
          value={c.particleSpawnChance ?? 100}
          onChange={(particleSpawnChance) => actions.emitter({particleSpawnChance})}
        />
        <Toggle
          label="Unlimited particles"
          checked={c.maxParticles === undefined || c.maxParticles === Infinity}
          onChange={(v) => actions.emitter({maxParticles: v ? undefined : 1500})}
        />
        {c.maxParticles !== undefined && c.maxParticles !== Infinity && (
          <NumberField
            label="Particle limit"
            value={c.maxParticles}
            min={0}
            onChange={(maxParticles) => actions.emitter({maxParticles})}
          />
        )}
      </Section>
      <div className="panel-padding">
        <p className="help">
          {t(
            'Rate emission replaces interval waves. Cycles require a finite, positive duration. Distance emission uses the moving source in the World panel.',
          )}
        </p>
      </div>
      <FeatureFields
        fields={emissionFields}
        value={c}
        onChange={(next) => {
          if (next.emissionRate !== undefined && next.emissionRate !== c.emissionRate) next.spawnInterval = undefined;
          if (
            next.emissionCycles !== undefined &&
            next.emissionCycles !== 1 &&
            (!Number.isFinite(next.emissionDuration) || !next.emissionDuration)
          )
            next.emissionDuration = 2000;
          actions.emitter(next);
        }}
      />
    </>
  );
}
function ParticleInspector() {
  const {store, actions} = useEditor();
  const c = useStore(store).project.config.particleConfig;
  const life = c.lifeTime;
  const curves = [
    {key: 'speed', title: 'Speed', hint: 'units / second', initial: 120},
    {key: 'alpha', title: 'Opacity', hint: '0 — 1', initial: 1},
    {key: 'rotation', title: 'Rotation', hint: 'degrees', initial: 0},
    {key: 'gravity', title: 'Gravity', hint: 'units / second²', initial: 0},
  ] as const;
  return (
    <>
      <div className="inspector-intro">
        <h2>{t('Particle behavior')}</h2>
        <p>{t('Shape each moment of a particle’s life.')}</p>
      </div>
      <Section
        title="Lifetime"
        hint="milliseconds"
        enabled={!!life}
        onToggle={(v) => actions.particle({lifeTime: v ? {min: 900, max: 1800} : undefined})}
      >
        <Select
          label="Lifetime mode"
          value={
            !life || ('value' in life && life.value === Infinity)
              ? 'Infinite'
              : 'value' in life
                ? 'Fixed'
                : 'Random range'
          }
          options={['Fixed', 'Random range', 'Infinite']}
          onChange={(v) =>
            actions.particle({
              lifeTime: v === 'Infinite' ? {value: Infinity} : v === 'Fixed' ? {value: 1000} : {min: 900, max: 1800},
            })
          }
        />
        {life && 'value' in life && life.value !== Infinity && (
          <NumberField
            label="Lifetime"
            suffix="ms"
            value={life.value}
            min={0}
            onChange={(value) => actions.particle({lifeTime: {value}})}
          />
        )}
        {life && 'min' in life && (
          <div className="field-grid">
            <NumberField
              label="Lifetime min"
              suffix="ms"
              value={life.min}
              min={0}
              onChange={(min) => actions.particle({lifeTime: {...life, min}})}
            />
            <NumberField
              label="Lifetime max"
              suffix="ms"
              value={life.max}
              min={0}
              onChange={(max) => actions.particle({lifeTime: {...life, max}})}
            />
          </div>
        )}
      </Section>
      <FeatureField
        label="Direction"
        schema={directionSchema}
        value={c.direction}
        onChange={(direction) => actions.particle({direction})}
      />
      {curves.map(({key, title, hint, initial}) => (
        <Section
          key={key}
          title={title}
          hint={hint}
          enabled={!!c[key]}
          onToggle={(v) => actions.particle({[key]: v ? curve(initial) : undefined})}
          defaultOpen={key === 'speed' || key === 'alpha'}
        >
          {c[key] && <CurveEditor value={c[key]!} onChange={(value) => actions.particle({[key]: value})} />}
        </Section>
      ))}
      <Section
        title="Scale"
        hint="multiplier"
        enabled={!!c.scale}
        onToggle={(v) => actions.particle({scale: v ? curve(1) : undefined})}
      >
        <Toggle
          label="Independent X / Y"
          checked={!!c.scale && 'x' in c.scale}
          onChange={(v) => {
            const current = c.scale && 'keys' in c.scale ? c.scale : c.scale && 'x' in c.scale ? c.scale.x : curve(1);
            actions.particle({scale: v ? {x: current, y: structuredClone(current)} : current});
          }}
        />
        {c.scale &&
          ('x' in c.scale ? (
            <>
              <div className="subheading">{t('X AXIS')}</div>
              <CurveEditor
                value={c.scale.x}
                onChange={(x) =>
                  actions.particle({
                    scale: {
                      ...(c.scale as {x: NumberCurveConfig; y: NumberCurveConfig}),
                      x: x as NumberCurveConfig,
                    },
                  })
                }
              />
              <div className="subheading">{t('Y AXIS')}</div>
              <CurveEditor
                value={c.scale.y}
                onChange={(y) =>
                  actions.particle({
                    scale: {
                      ...(c.scale as {x: NumberCurveConfig; y: NumberCurveConfig}),
                      y: y as NumberCurveConfig,
                    },
                  })
                }
              />
            </>
          ) : (
            <CurveEditor value={c.scale} onChange={(scale) => actions.particle({scale: scale as NumberCurveConfig})} />
          ))}
      </Section>
      <FeatureField
        label="Color"
        schema={colorConfig}
        value={c.color}
        onChange={(color) => actions.particle({color})}
      />
      <FeatureField
        label="Wave path"
        schema={particleFields.path}
        value={c.path}
        onChange={(path) => actions.particle({path})}
      />
      <div className="panel-padding">
        <p className="help">
          {t(
            'Wave paths override gravity and cannot combine with velocity, forces, orbital motion or collisions. Motion settings use units per second.',
          )}
        </p>
      </div>
    </>
  );
}
function ShapeInspector() {
  const {store, actions} = useEditor();
  const {config, scene} = useStore(store).project;
  const c = config.particleConfig;
  const pos = c.spawnPosition || {x: 0, y: 0};
  return (
    <>
      <div className="inspector-intro">
        <h2>{t('Spawn geometry')}</h2>
        <p>{t('Define where each particle begins.')}</p>
      </div>
      <Section title="Origin">
        <div className="field-grid">
          <NumberField
            label="Position X"
            value={pos.x}
            onChange={(x) => actions.particle({spawnPosition: {...pos, x}})}
          />
          <NumberField
            label="Position Y"
            value={pos.y}
            onChange={(y) => actions.particle({spawnPosition: {...pos, y}})}
          />
        </div>
        <p className="help">
          {t('Preview coordinates are relative to the canvas center. Exported coordinates keep these exact values.')}
        </p>
        <Toggle label="Show spawn guides" checked={scene.guides} onChange={(guides) => actions.scene({guides})} />
        <Toggle
          label="Follow pointer"
          checked={scene.followPointer}
          onChange={(followPointer) => actions.scene({followPointer})}
        />
      </Section>
      <FeatureField
        label="Spawn shapes"
        schema={particleFields.spawnShape}
        value={c.spawnShape}
        onChange={(spawnShape) => actions.particle({spawnShape})}
      />
      <div className="panel-padding">
        <p className="help">
          {t(
            'Traversal supports a single Torus or Chain without group waves. Shape direction uses outward/inward for Torus and tangent/normal for Chain. Mask points support individual weights.',
          )}
        </p>
      </div>
    </>
  );
}
function TextureInspector() {
  const {store, actions} = useEditor();
  const {textures} = useStore(store).project;
  const custom = textures.filter((t) => !TEXTURES.some((b) => b.id === t.id));
  return (
    <>
      <div className="inspector-intro">
        <h2>{t('Texture library')}</h2>
        <p>{t('Choose one or mix several particle views.')}</p>
      </div>
      <div className="panel-padding">
        <div className="texture-grid">
          {[...TEXTURES, ...custom].map((texture) => (
            <button
              className={`texture-card ${textures.some((s) => s.id === texture.id) ? 'selected' : ''}`}
              key={texture.id}
              aria-pressed={textures.some((s) => s.id === texture.id)}
              onClick={() => actions.texture(texture)}
            >
              <div>
                <img src={texture.url} alt="" />
                {textures.some((s) => s.id === texture.id) && <b>✓</b>}
              </div>
              <span>{TEXTURES.some((builtin) => builtin.id === texture.id) ? t(texture.name) : texture.name}</span>
            </button>
          ))}
        </div>
        <label className="button upload-button">
          {t('↑ Upload texture')}
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) void actions.upload(file);
              e.target.value = '';
            }}
          />
        </label>
        <p className="help">
          {t(
            'PNG, JPEG or WebP · up to 4 MB. Selected textures are embedded in project exports. Configuration exports contain emitter settings only.',
          )}
        </p>
      </div>
      <Section title="Rendering">
        <Select
          label="Blend mode"
          value={useStore(store).project.scene.blend}
          options={['normal', 'add', 'screen']}
          onChange={(blend) => actions.scene({blend: blend as 'normal' | 'add' | 'screen'})}
        />
      </Section>
    </>
  );
}
function SceneInspector() {
  const locale = useLocale();
  const {store, actions} = useEditor();
  const {project, storage} = useStore(store);
  const s = project.scene;
  return (
    <>
      <div className="inspector-intro">
        <h2>{t('Preview scene')}</h2>
        <p>{t('Set the stage for your effect.')}</p>
      </div>
      <Section title="Canvas">
        <ColorField
          label="Background"
          value={s.background}
          onChange={(background) => {
            if (/^#[0-9a-f]{6}$/i.test(background)) actions.scene({background});
          }}
        />
        <Toggle label="Grid" checked={s.grid} onChange={(grid) => actions.scene({grid})} />
        <Toggle label="Spawn guides" checked={s.guides} onChange={(guides) => actions.scene({guides})} />
        <Select
          label="Blend mode"
          value={s.blend}
          options={['normal', 'add', 'screen']}
          onChange={(blend) => actions.scene({blend: blend as typeof s.blend})}
        />
        <Toggle label="Bloom" checked={s.bloom} onChange={(bloom) => actions.scene({bloom})} />
        <NumberField
          label="Zoom"
          suffix="×"
          value={s.zoom}
          min={0.1}
          max={4}
          step={0.1}
          onChange={(zoom) => actions.scene({zoom})}
        />
      </Section>
      <Section title="Pointer interaction">
        <Toggle
          label="Follow pointer"
          checked={s.followPointer}
          onChange={(followPointer) => actions.scene({followPointer})}
        />
        <Select
          label="Pointer target"
          value={s.pointerTarget}
          options={[
            {value: 'source', label: 'Spawn source'},
            {value: 'custom', label: 'Custom simulation origin'},
            ...(project.options?.collisionShapes || []).flatMap((shape, i) =>
              'motion' in shape && shape.motion === 'linear'
                ? [{value: `obstacle:${i}`, label: `Moving obstacle ${i + 1}`}]
                : [],
            ),
            ...(project.options?.fields || []).map((_, i) => ({value: `field:${i}`, label: `Force field ${i + 1}`})),
            ...(project.options?.triggerAreas || []).map((_, i) => ({
              value: `area:${i}`,
              label: `Trigger area ${i + 1}`,
            })),
          ]}
          onChange={(pointerTarget) => actions.scene({pointerTarget})}
        />
        <p className="help">
          {t(
            'Move across the preview. Moving obstacles need Motion → Linear in World. Leaving the preview restores the saved position.',
          )}
        </p>
      </Section>
      <Section title="Simulation">
        <NumberField
          label="Playback speed"
          suffix="×"
          value={s.timeScale}
          min={0.1}
          max={4}
          step={0.1}
          onChange={(timeScale) => actions.scene({timeScale})}
        />
        <NumberField
          label="Random seed"
          value={s.seed}
          onChange={(seed) => {
            if (Number.isSafeInteger(seed) && seed !== 0 && seed % 2147483647 !== 0) actions.scene({seed});
            else actions.fail(new Error('Choose a nonzero integer seed, not a multiple of 2147483647.'));
          }}
        />
        <p className="help">
          {t('Fixed 60 Hz simulation. Restart replays the same random sequence for the same settings and commands.')}
        </p>
      </Section>
      <Section title="Workspace">
        <Toggle
          label="Russian language"
          checked={locale === 'ru'}
          onChange={(enabled) => setLocale(enabled ? 'ru' : 'en')}
        />
        <Toggle label="Save in this browser" checked={storage} onChange={(v) => actions.autosave(v)} />
        <button className="button full-width" onClick={() => actions.export(true)}>
          {t('↓ Export complete project')}
        </button>
        <button className="text-button" onClick={() => actions.reset()}>
          {t('Reset to Violet nebula')}
        </button>
        <p className="help">
          {t(
            'Scene settings are preview-only. Use a project export to save textures, seed and scene alongside the emitter configuration.',
          )}
        </p>
      </Section>
    </>
  );
}

function MotionInspector() {
  const {store, actions} = useEditor();
  const c = useStore(store).project.config.particleConfig;
  return (
    <>
      <div className="inspector-intro">
        <h2>{t('Motion & dynamics')}</h2>
        <p>{t('Velocity, forces, turbulence and speed-driven appearance.')}</p>
      </div>
      <FeatureFields
        fields={{...motionFields, collision: particleFields.collision, trail: particleFields.trail}}
        value={c}
        onChange={(next) => actions.particle(next)}
      />
      <div className="panel-padding">
        <p className="help">
          {t(
            'Collisions require World simulation space and obstacles. Trails render automatically. Inherit velocity and lifetime by speed use the source transform, including Follow pointer.',
          )}
        </p>
      </div>
    </>
  );
}
function WorldInspector() {
  const {store, actions} = useEditor();
  const p = useStore(store).project;
  return (
    <>
      <div className="inspector-intro">
        <h2>{t('Simulation world')}</h2>
        <p>{t('Source space, fields, obstacles and child effects.')}</p>
      </div>
      <FeatureFields fields={worldFields} value={p.options || {}} onChange={(options) => actions.options(options)} />
      <div className="panel-padding">
        <p className="help">
          {t(
            'World settings are saved with the complete project. Sub emitters use the selected textures; enter/exit rules need an area ID. Custom space requires a custom transform.',
          )}
        </p>
      </div>
    </>
  );
}
