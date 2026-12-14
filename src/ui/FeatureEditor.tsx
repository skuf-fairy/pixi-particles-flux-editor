import {t} from '../i18n';

import React from 'react';

import {EASING_NAME_LIST} from 'particle-flux';

import {ColorField, NumberField, Section, Select, TextField, Toggle} from './Controls';
import {CurveEditor} from './CurveEditor';

// A single recursive form keeps nested child effects and root effects on the same UI.
export type Schema = {
  kind: 'number' | 'text' | 'color' | 'boolean' | 'select' | 'object' | 'array' | 'union' | 'curve';
  initial: any;
  min?: number;
  max?: number;
  step?: number;
  options?: readonly string[];
  fields?: Record<string, Schema>;
  item?: Schema;
  variants?: Record<string, Schema>;
  match?: (value: any) => string;
  required?: boolean;
  boundary?: boolean;
  hint?: string;
};
export const num = (initial = 0, min?: number, max?: number): Schema => ({
  kind: 'number',
  initial,
  min,
  max,
  step: 0.1,
});
export const text = (initial = ''): Schema => ({kind: 'text', initial});
export const select = (options: readonly string[], initial = options[0]): Schema => ({
  kind: 'select',
  initial,
  options,
});
export const bool = (initial = false): Schema => ({kind: 'boolean', initial});
export const obj = (fields: Record<string, Schema>, initial: any = {}): Schema => ({kind: 'object', fields, initial});
export const list = (item: Schema): Schema => ({kind: 'array', item, initial: []});
export const required = (schema: Schema): Schema => ({...schema, required: true});
export const point = (x = 0, y = 0): Schema => obj({x: required(num(x)), y: required(num(y))}, {x, y});
export const numericCurve: Schema = {kind: 'curve', initial: {keys: [{lifePercent: 0, value: 1}]}};
export const colorCurve: Schema = {kind: 'curve', initial: {keys: [{lifePercent: 0, value: '#ffffff'}]}};
export const union = (variants: Record<string, Schema>, match: (value: any) => string): Schema => ({
  kind: 'union',
  variants,
  match,
  initial: Object.values(variants)[0].initial,
});
export const range = (n = 0): Schema =>
  union(
    {Constant: num(n), 'Random range': obj({min: required(num(n)), max: required(num(n + 1))}, {min: n, max: n + 1})},
    (v) => (typeof v === 'number' ? 'Constant' : 'Random range'),
  );
export const animated = (n = 0): Schema =>
  union({Constant: num(n), 'Lifetime curve': {...numericCurve, initial: {keys: [{lifePercent: 0, value: n}]}}}, (v) =>
    typeof v === 'number' ? 'Constant' : 'Lifetime curve',
  );
export const vector = obj({x: animated(), y: animated()}, {x: 0, y: 0});
const rgb: Schema = {kind: 'color', initial: '#ffffff'};
export const colorConfig = union(
  {
    Gradient: colorCurve,
    Palette: {...list(rgb), initial: ['#ffffff', '#ff8844']},
    'RGB range': obj({min: required(rgb), max: required(rgb)}, {min: '#ff4400', max: '#ffff88'}),
  },
  (v) => (Array.isArray(v) ? 'Palette' : v && 'keys' in v ? 'Gradient' : 'RGB range'),
);
export const speedCurve = (color = false): Schema =>
  obj(
    {
      minSpeed: required(num(0, 0)),
      maxSpeed: required(num(300, 0)),
      keys: required({
        ...list(
          obj(
            {
              speedPercent: required(num(0, 0, 100)),
              value: required(color ? rgb : num(1)),
              ...(!color ? {inTangent: num(), outTangent: num()} : {}),
            },
            {speedPercent: 0, value: color ? '#ffffff' : 1},
          ),
        ),
        initial: [{speedPercent: 0, value: color ? '#ffffff' : 1}],
      }),
      ...(!color ? {interpolation: select(['easing', 'hermite'])} : {}),
      easing: select(EASING_NAME_LIST),
      randomBetween: obj(
        {
          keys: required({
            ...list(
              obj(
                {
                  speedPercent: required(num(100, 0, 100)),
                  value: required(color ? rgb : num(0)),
                  ...(!color ? {inTangent: num(), outTangent: num()} : {}),
                },
                {speedPercent: 100, value: color ? '#ff8844' : 0},
              ),
            ),
            initial: [{speedPercent: 100, value: color ? '#ff8844' : 0}],
          }),
          easing: select(EASING_NAME_LIST),
          ...(!color ? {interpolation: select(['easing', 'hermite'])} : {}),
        },
        {keys: [{speedPercent: 100, value: color ? '#ff8844' : 0}]},
      ),
    },
    {minSpeed: 0, maxSpeed: 300, keys: [{speedPercent: 0, value: color ? '#ffffff' : 1}]},
  );
export const oscillator = obj(
  {amplitude: required(num(30)), frequency: required(range(1)), phase: range()},
  {amplitude: 30, frequency: 1},
);
export const motionFields: Record<string, Schema> = {
  initialVelocity: point(),
  velocity: vector,
  acceleration: vector,
  inheritVelocity: num(1),
  drag: num(1, 0),
  maxSpeed: num(300, 0),
  rotationSpeed: range(90),
  noise: obj(
    {
      strength: required(
        union({Uniform: num(100), Vector: point(100, 100)}, (v) => (typeof v === 'number' ? 'Uniform' : 'Vector')),
      ),
      frequency: num(0.01, 0),
      scrollSpeed: num(1),
      seed: num(0, 0, 4294967295),
    },
    {strength: 100, frequency: 0.01, scrollSpeed: 1},
  ),
  orbital: obj(
    {
      center: point(),
      space: select(['simulation', 'world']),
      angularVelocity: animated(90),
      radialVelocity: animated(0),
    },
    {center: {x: 0, y: 0}, angularVelocity: 90},
  ),
  oscillation: obj(
    {
      velocity: obj({x: oscillator, y: oscillator}, {x: {amplitude: 30, frequency: 1}}),
      alpha: {...oscillator, initial: {amplitude: 0.2, frequency: 1}},
    },
    {velocity: {x: {amplitude: 30, frequency: 1}}},
  ),
  colorBySpeed: speedCurve(true),
  scaleBySpeed: union(
    {Uniform: speedCurve(), Axes: obj({x: speedCurve(), y: speedCurve()}, {x: speedCurve().initial})},
    (v) => (v && 'keys' in v ? 'Uniform' : 'Axes'),
  ),
  rotationBySpeed: speedCurve(),
  lifeTimeBySpeed: {...speedCurve(), initial: {minSpeed: 0, maxSpeed: 300, keys: [{speedPercent: 0, value: 1500}]}},
};
export const emissionFields: Record<string, Schema> = {
  emissionRate: union(
    {
      Constant: num(30, 0),
      'Time curve': obj(
        {
          keys: required({
            ...list(obj({time: required(num(0, 0)), value: required(num(30, 0))}, {time: 0, value: 30})),
            initial: [{time: 0, value: 30}],
          }),
        },
        {keys: [{time: 0, value: 30}]},
      ),
    },
    (v) => (typeof v === 'number' ? 'Constant' : 'Time curve'),
  ),
  emissionPerDistance: num(0.1, 0),
  emissionCycles: union(
    {Count: num(2, 1), Infinite: {kind: 'select', options: ['Infinity'], initial: Infinity}},
    (v) => (v === Infinity ? 'Infinite' : 'Count'),
  ),
  bursts: list(
    obj(
      {
        time: required(num(0, 0)),
        count: required(num(20, 0)),
        cycles: num(1, 1),
        interval: num(100, 0),
        probability: num(100, 0, 100),
      },
      {time: 0, count: 20},
    ),
  ),
  simulationSpeed: num(1, 0),
  overflow: select(['drop', 'replaceOldest']),
};
export const collision = obj(
  {
    radius: required(num(2, 0)),
    response: select(['bounce', 'kill']),
    restitution: num(0.5, 0, 1),
    friction: num(0, 0, 1),
    minBounceSpeed: num(1, 0),
    mask: num(4294967295, 0, 4294967295),
  },
  {radius: 2, response: 'bounce'},
);
export const trail = obj(
  {
    duration: required(num(500, 1)),
    space: select(['world', 'simulation']),
    minDistance: num(1, 0),
    sampleInterval: num(16, 0),
    maxLength: num(300, 0.01),
    maxPoints: num(64, 2),
    persistAfterDeath: bool(true),
    width: union({Constant: num(2), 'Lifetime curve': {...numericCurve, boundary: true}}, (v) =>
      typeof v === 'number' ? 'Constant' : 'Lifetime curve',
    ),
    color: {...colorCurve, boundary: true},
  },
  {duration: 500, width: 2},
);
const reaction = obj(
  {
    response: select(['bounce', 'kill']),
    restitution: num(0.5, 0, 1),
    friction: num(0, 0, 1),
    minBounceSpeed: num(1, 0),
  },
  {response: 'bounce'},
);
const surface = {id: text('obstacle'), group: num(0, 0, 31), enabled: bool(true), reaction};
const circle = obj(
  {
    type: required(select(['circle'])),
    center: required(point(0, 100)),
    radius: required(num(50, 0)),
    motion: select(['linear']),
    ...surface,
  },
  {type: 'circle', center: {x: 0, y: 100}, radius: 50},
);
const box = obj(
  {
    type: required(select(['aabb'])),
    center: required(point(0, 100)),
    halfExtents: required(point(60, 10)),
    motion: select(['linear']),
    ...surface,
  },
  {type: 'aabb', center: {x: 0, y: 100}, halfExtents: {x: 60, y: 10}},
);
export const worldFields: Record<string, Schema> = {
  simulationSpace: select(['local', 'world', 'custom'], 'world'),
  sourceTransform: point(),
  containerTransform: point(),
  customTransform: point(),
  fields: list(
    union(
      {
        Wind: obj(
          {
            type: required(select(['wind'])),
            acceleration: required(point(30, 0)),
            center: point(),
            radius: num(250, 0),
            falloff: select(['constant', 'linear', 'smooth']),
            space: select(['world', 'simulation']),
            enabled: bool(true),
          },
          {type: 'wind', acceleration: {x: 30, y: 0}},
        ),
        Radial: obj(
          {
            type: required(select(['radial'])),
            strength: required(num(100)),
            softening: num(1, 0.01),
            center: point(),
            radius: num(250, 0),
            falloff: select(['constant', 'linear', 'smooth']),
            space: select(['world', 'simulation']),
            enabled: bool(true),
          },
          {type: 'radial', strength: 100},
        ),
        Vortex: obj(
          {
            type: required(select(['vortex'])),
            strength: required(num(100)),
            softening: num(1, 0.01),
            center: point(),
            radius: num(250, 0),
            falloff: select(['constant', 'linear', 'smooth']),
            space: select(['world', 'simulation']),
            enabled: bool(true),
          },
          {type: 'vortex', strength: 100},
        ),
      },
      (v) => (v.type === 'wind' ? 'Wind' : v.type === 'radial' ? 'Radial' : 'Vortex'),
    ),
  ),
  collisionPlanes: list(
    obj(
      {point: required(point(0, 140)), normal: required(point(0, -1)), ...surface},
      {point: {x: 0, y: 140}, normal: {x: 0, y: -1}},
    ),
  ),
  collisionShapes: list(union({Circle: circle, Box: box}, (v) => (v.type === 'circle' ? 'Circle' : 'Box'))),
  triggerAreas: list(
    obj(
      {
        id: required(text('area')),
        shape: required(
          union(
            {
              Circle: obj(
                {type: required(select(['circle'])), radius: required(num(80, 0))},
                {type: 'circle', radius: 80},
              ),
              Box: obj(
                {type: required(select(['aabb'])), halfExtents: required(point(80, 60))},
                {type: 'aabb', halfExtents: {x: 80, y: 60}},
              ),
            },
            (v) => (v.type === 'circle' ? 'Circle' : 'Box'),
          ),
        ),
        center: point(),
        space: select(['world', 'simulation']),
        detection: select(['discrete', 'swept']),
        enabled: bool(true),
      },
      {id: 'area', shape: {type: 'circle', radius: 80}},
    ),
  ),
  trailBudgets: obj({maxTrails: num(1024, 0), maxTotalPoints: num(65536, 0)}),
  triggerBudgets: obj({
    maxTriggerAreas: num(64, 0),
    maxTriggerChecksPerUpdate: num(100000, 0),
    maxTriggerEventsPerUpdate: num(10000, 0),
  }),
  subEmitterBudgets: obj({
    maxActiveSubEmitters: num(64, 0),
    maxPooledSubEmitters: num(64, 0),
    maxSubEmitterActivationsPerUpdate: num(100, 1),
    maxActiveSubEmitterParticles: num(10000, 0),
    maxSubEmitterParticleAttemptsPerUpdate: num(10000, 1),
    maxSubEmitterWavesPerUpdate: num(1000, 1),
  }),
  maxCollisionShapes: num(64, 0),
  maxCollisionIterations: num(8, 1),
  maxMotionSteps: num(1000, 1),
  maxPoolSize: num(10000, 0),
  maxCatchUpWaves: num(1000, 1),
  maxCatchUpParticles: num(10000, 1),
};
export const shapeSchema = union(
  {
    Point: obj(
      {type: required(select(['Point'])), x: required(num()), y: required(num())},
      {type: 'Point', x: 0, y: 0},
    ),
    Rectangle: obj(
      {
        type: required(select(['Rectangle'])),
        x: required(num(-50)),
        y: required(num(-50)),
        width: required(num(100)),
        height: required(num(100)),
      },
      {type: 'Rectangle', x: -50, y: -50, width: 100, height: 100},
    ),
    Torus: obj(
      {
        type: required(select(['Torus'])),
        x: required(num()),
        y: required(num()),
        innerRadius: num(0, 0),
        outerRadius: required(num(50, 0)),
        startAngle: num(0),
        endAngle: num(360),
      },
      {type: 'Torus', x: 0, y: 0, outerRadius: 50},
    ),
    Chain: obj(
      {
        type: required(select(['Chain'])),
        chain: required({
          ...list(point()),
          initial: [
            {x: -50, y: 0},
            {x: 50, y: 0},
          ],
        }),
      },
      {
        type: 'Chain',
        chain: [
          {x: -50, y: 0},
          {x: 50, y: 0},
        ],
      },
    ),
    Mask: obj(
      {
        type: required(select(['Mask'])),
        x: required(num()),
        y: required(num()),
        points: required({
          ...list(obj({x: required(num()), y: required(num()), weight: num(1, 0)}, {x: 0, y: 0, weight: 1})),
          initial: [{x: 0, y: 0, weight: 1}],
        }),
      },
      {type: 'Mask', x: 0, y: 0, points: [{x: 0, y: 0, weight: 1}]},
    ),
  },
  (v) => v.type,
);
export const traversal = union(
  {
    Time: obj(
      {
        mode: required(select(['time'])),
        speed: required(num(1)),
        phase: num(0),
        wrap: select(['loop', 'pingPong']),
        positions: num(16, 2),
      },
      {mode: 'time', speed: 1},
    ),
    Wave: obj(
      {mode: required(select(['wave'])), phase: num(0), wrap: select(['loop', 'pingPong']), positions: num(16, 2)},
      {mode: 'wave'},
    ),
  },
  (v) => (v.mode === 'time' ? 'Time' : 'Wave'),
);
export const directionSchema = union(
  {
    Fixed: obj({angle: required(num(270)), isRotateByDirection: bool()}, {angle: 270}),
    Range: obj(
      {minAngle: required(num()), maxAngle: required(num(360)), isRotateByDirection: bool()},
      {minAngle: 0, maxAngle: 360},
    ),
    Burst: obj(
      {startAngle: required(num()), deltaAngle: required(num(15)), isRotateByDirection: bool()},
      {startAngle: 0, deltaAngle: 15},
    ),
    Shape: obj(
      {
        fromShape: required(select(['outward', 'inward', 'tangent', 'normal'])),
        angleOffset: num(),
        spreadAngle: num(0, 0, 360),
        isRotateByDirection: bool(),
      },
      {fromShape: 'outward'},
    ),
  },
  (v) => ('angle' in v ? 'Fixed' : 'minAngle' in v ? 'Range' : 'startAngle' in v ? 'Burst' : 'Shape'),
);
export const particleFields = {
  lifeTime: union(
    {
      Fixed: obj({value: required(num(1000, 0))}, {value: 1000}),
      Infinite: obj({}, {value: Infinity}),
      Range: obj({min: required(num(500, 0)), max: required(num(1500, 0))}, {min: 500, max: 1500}),
    },
    (v) => (v.value === Infinity ? 'Infinite' : 'value' in v ? 'Fixed' : 'Range'),
  ),
  spawnPosition: point(),
  spawnShape: obj(
    {
      shape: required(
        union({Single: shapeSchema, Multiple: {...list(shapeSchema), initial: [shapeSchema.initial]}}, (v) =>
          Array.isArray(v) ? 'Multiple' : 'Single',
        ),
      ),
      isGroupWave: bool(),
      traversal,
    },
    {shape: shapeSchema.initial},
  ),
  direction: directionSchema,
  speed: numericCurve,
  scale: union(
    {
      Uniform: numericCurve,
      Axes: obj(
        {x: required(numericCurve), y: required(numericCurve)},
        {x: numericCurve.initial, y: numericCurve.initial},
      ),
    },
    (v) => ('keys' in v ? 'Uniform' : 'Axes'),
  ),
  alpha: numericCurve,
  gravity: numericCurve,
  rotation: numericCurve,
  color: colorConfig,
  path: obj(
    {
      type: required(select(['wave'])),
      amplitude: required(num(35)),
      wavelength: required(num(220, 0.01)),
      phase: num(),
    },
    {type: 'wave', amplitude: 35, wavelength: 220},
  ),
  ...motionFields,
  collision,
  trail,
};
const childConfig = required(
  obj(
    {
      emitterConfig: required(
        obj(
          {
            spawnInterval: range(50),
            emissionDuration: num(200, 0),
            startDelay: num(0, 0),
            maxParticles: num(100, 0),
            particlesPerWave: num(1, 0),
            particleSpawnChance: num(100, 0, 100),
            autoStart: bool(true),
            ...emissionFields,
          },
          {emissionDuration: 100, maxParticles: 100, bursts: [{time: 0, count: 10}]},
        ),
      ),
      particleConfig: required(
        obj(particleFields, {lifeTime: {value: 500}, speed: {keys: [{lifePercent: 0, value: 100}]}}),
      ),
    },
    {
      emitterConfig: {emissionDuration: 100, maxParticles: 100, bursts: [{time: 0, count: 10}]},
      particleConfig: {lifeTime: {value: 500}, speed: {keys: [{lifePercent: 0, value: 100}]}},
    },
  ),
);
function childRule(trigger: string): Schema {
  return obj(
    {
      ...(trigger === 'collision' ? {colliderId: text('obstacle')} : {}),
      ...(trigger === 'enter' || trigger === 'exit'
        ? {areaId: required(text('area'))}
        : {deathReasons: {...list(select(['lifetime', 'collision'])), initial: ['lifetime']}}),
      inheritVelocity: num(1),
      inheritColor: bool(),
      inheritScale: bool(),
      config: childConfig,
      options: obj({
        maxCollisionShapes: num(64, 0),
        maxCollisionIterations: num(8, 1),
        maxMotionSteps: num(1000, 1),
        maxPoolSize: num(10000, 0),
        collisionPlanes: worldFields.collisionPlanes,
        collisionShapes: worldFields.collisionShapes,
      }),
    },
    {trigger, ...(trigger === 'enter' || trigger === 'exit' ? {areaId: 'area'} : {}), config: childConfig.initial},
  );
}
export const childEffects = list(
  union(
    {death: childRule('death'), collision: childRule('collision'), enter: childRule('enter'), exit: childRule('exit')},
    (v) => v.trigger,
  ),
);
worldFields.children = childEffects;
const featureHints: Record<string, string> = {
  noise: 'Smooth seeded acceleration. Strength is units/s²; frequency is cells/unit; scroll speed is cells/s.',
  orbital: 'Angular velocity is degrees/s; radial velocity is units/s. Positive radial velocity moves outward.',
  oscillation: 'Per-particle sine offsets. Frequency is cycles/s and phase is degrees; alpha is clamped to 0–1.',
  colorBySpeed: 'Tint is sampled from resulting speed after acceleration and drag, replacing lifetime color.',
  scaleBySpeed: 'Scale factor from resulting speed, multiplied by the lifetime scale.',
  rotationBySpeed: 'Angle in degrees added to the particle rotation, sampled by resulting speed.',
  lifeTimeBySpeed: 'Lifetime in milliseconds sampled once from source speed at birth; overrides Lifetime.',
  emissionRate:
    'Particles per second. Time-curve keys are milliseconds within each effect cycle. Replaces interval emission.',
  emissionCycles: 'Total cycles including the first; requires positive finite emission duration.',
  bursts:
    'Each occurrence emits Count particles. Time and Interval use milliseconds; Probability applies to the whole burst.',
  emissionPerDistance: 'Particles per world unit traveled by the source. Move the pointer with Follow pointer enabled.',
  simulationSpace:
    'Local particles follow the source; World particles stay behind; Custom follows the custom transform.',
  collision: 'Requires World space. Radius is independent of sprite scale; restitution and friction range from 0 to 1.',
  collisionPlanes: 'Normal points into the allowed half-space. Coordinates are world units.',
  triggerAreas: 'Named zones for enter/exit sub emitters. Swept detection includes crossings between frames.',
  children:
    'Finite child effects triggered by death, collision, enter or exit. Uses the selected textures; requires World space.',
  trail:
    'History in world or simulation space. Duration is milliseconds. Width and color run from oldest point (0%) to head (100%).',
};
for (const fields of [motionFields, emissionFields, worldFields, particleFields])
  for (const [key, schema] of Object.entries(fields)) if (featureHints[key]) schema.hint = featureHints[key];
const labels: Record<string, string> = {
  initialVelocity: 'Initial velocity · units/s',
  velocity: 'Velocity over life · units/s',
  acceleration: 'Acceleration · units/s²',
  inheritVelocity: 'Inherit source velocity',
  drag: 'Drag · 1/s',
  maxSpeed: 'Maximum speed · units/s',
  rotationSpeed: 'Angular speed · °/s',
  emissionRate: 'Emission rate · particles/s',
  emissionPerDistance: 'Emission per distance',
  emissionCycles: 'Effect cycles',
  simulationSpeed: 'Simulation speed',
  overflow: 'Capacity overflow',
  trail: 'Particle trails',
  collision: 'Particle collisions',
  fields: 'Force fields',
  children: 'Sub emitters',
};
export const labelFor = (key: string) =>
  labels[key] || key.replace(/([A-Z])/g, ' $1').replace(/^./, (c) => c.toUpperCase());
export function FeatureFields({
  fields,
  value,
  onChange,
}: {
  fields: Record<string, Schema>;
  value: any;
  onChange: (value: any) => void;
}) {
  return (
    <>
      {Object.entries(fields).map(([key, schema]) => (
        <FeatureField
          key={key}
          label={labelFor(key)}
          schema={schema}
          value={value?.[key]}
          onChange={(next) => onChange({...value, [key]: next})}
        />
      ))}
    </>
  );
}
export function FeatureField({
  label,
  schema,
  value,
  onChange,
}: {
  label: string;
  schema: Schema;
  value: any;
  onChange: (value: any) => void;
}) {
  if (!schema.required)
    return (
      <Section
        title={label}
        enabled={value !== undefined}
        onToggle={(v) => onChange(v ? structuredClone(schema.initial) : undefined)}
        defaultOpen={value !== undefined}
      >
        <FeatureField
          label={label}
          schema={{...schema, required: true}}
          value={value ?? schema.initial}
          onChange={onChange}
        />
        {schema.hint && <p className="help">{t(schema.hint)}</p>}
      </Section>
    );
  if (schema.kind === 'number')
    return (
      <NumberField
        label={label}
        value={value}
        min={schema.min}
        max={schema.max}
        step={schema.step}
        onChange={onChange}
      />
    );
  if (schema.kind === 'text') return <TextField label={label} value={value} onChange={onChange} />;
  if (schema.kind === 'color') return <ColorField label={label} value={value} onChange={onChange} />;
  if (schema.kind === 'boolean') return <Toggle label={label} checked={value} onChange={onChange} />;
  if (schema.kind === 'select')
    return (
      <Select
        label={label}
        value={String(value)}
        options={schema.options!}
        onChange={(v) => onChange(v === 'Infinity' ? Infinity : v)}
      />
    );
  if (schema.kind === 'curve')
    return (
      <CurveEditor
        boundary={schema.boundary}
        color={typeof value.keys[0].value === 'string'}
        value={value}
        onChange={onChange}
      />
    );
  if (schema.kind === 'object')
    return (
      <div className="feature-object">
        <FeatureFields fields={schema.fields!} value={value} onChange={onChange} />
      </div>
    );
  if (schema.kind === 'union') {
    const mode = schema.match!(value),
      variant = schema.variants![mode];
    return (
      <>
        <Select
          label={`${label} mode`}
          value={mode}
          options={Object.keys(schema.variants!)}
          onChange={(v) => onChange(structuredClone(schema.variants![v].initial))}
        />
        <FeatureField label={label} schema={{...variant, required: true}} value={value} onChange={onChange} />
      </>
    );
  }
  return (
    <div className="feature-list">
      {value.map((item: any, i: number) => (
        <Section key={i} title={`${label} ${i + 1}`}>
          <FeatureField
            label={`${label} ${i + 1}`}
            schema={{...schema.item!, required: true}}
            value={item}
            onChange={(next) => onChange(value.map((v: any, j: number) => (j === i ? next : v)))}
          />
          <button className="text-button danger" onClick={() => onChange(value.filter((_: any, j: number) => i !== j))}>
            {t('Remove')} {t(label).toLowerCase()} {i + 1}
          </button>
        </Section>
      ))}
      <button
        className="add-button"
        onClick={() => {
          const item = structuredClone(schema.item!.initial);
          if (item && typeof item === 'object' && !Array.isArray(item)) {
            for (const axis of ['lifePercent', 'speedPercent', 'time'])
              if (axis in item) {
                const used = new Set(value.map((v: any) => v[axis]));
                let position =
                  axis === 'time'
                    ? Math.max(-100, ...value.map((v: any) => v[axis])) + 100
                    : Array.from({length: 101}, (_, i) => i).find((p) => !used.has(p));
                if (position === undefined) return;
                item[axis] = position;
              }
            if (item.id) {
              let suffix = 1;
              const base = item.id;
              while (value.some((v: any) => v.id === item.id)) item.id = `${base}${++suffix}`;
            }
          }
          onChange([...value, item]);
        }}
      >
        {t('+ Add')} {t(label).toLowerCase()}
      </button>
    </div>
  );
}
