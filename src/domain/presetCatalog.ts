import {t} from '../i18n';

import type {Preset, Project} from './types';

export const PRESET_CATEGORIES = [
  {id: 'basics', label: 'Starter effects'},
  {id: 'geometry', label: 'Spawn geometry'},
  {id: 'emission', label: 'Emission & timing'},
  {id: 'motion', label: 'Motion & forces'},
  {id: 'curves', label: 'Curves & appearance'},
  {id: 'interaction', label: 'World & interactions'},
];

const groups: Record<string, string[]> = {
  geometry: [
    'ring-outward',
    'sector-inward',
    'chain-normal',
    'time-traversal',
    'wave-traversal',
    'weighted-mask',
    'group-shapes',
  ],
  emission: [
    'burst',
    'rate-envelope',
    'burst-sequence',
    'random-waves',
    'distance-ink',
    'capacity-stream',
    'confetti-shower',
    'electric-arc',
  ],
  motion: [
    'path',
    'vortex-trails',
    'swaying-snow',
    'turbulent-plume',
    'wind-field',
    'force-well',
    'firefly-meadow',
    'cherry-petals',
    'meteor-shower',
    'rocket-exhaust',
    'arcane-portal',
    'autumn-leaves',
    'desert-sandstorm',
    'bubble-current',
    'spiral-galaxy',
  ],
  curves: ['speed-reactive', 'hermite-bloom', 'paired-gradients', 'rgb-cloud'],
  interaction: [
    'bouncing-embers',
    'child-fireworks',
    'impact-sparks',
    'trigger-gates',
    'moving-obstacle',
    'custom-space',
  ],
};
export function presetCategory(id: string): string {
  return Object.entries(groups).find(([, ids]) => ids.includes(id))?.[0] || 'basics';
}

// Derived from the actual configuration so tags stay accurate when examples change.
export function describePreset(project: Project): Preset['features'] {
  const {emitterConfig: e, particleConfig: p} = project.config;
  const o = project.options;
  const features: Preset['features'] = [];
  const add = (label: string, description: string) => features.push({label, description});
  const controls: [unknown, string, string][] = [
    [
      e.emissionPerDistance,
      'Distance emission',
      'emissionPerDistance: births per unit of source travel. Move the pointer across the preview.',
    ],
    [p.lifeTimeBySpeed, 'Lifetime by speed', 'lifeTimeBySpeed: lifetime is chosen from the source speed at birth.'],
    [p.colorBySpeed, 'Color by speed', 'colorBySpeed: tint follows resulting particle speed.'],
    [p.scaleBySpeed, 'Scale by speed', 'scaleBySpeed: stretch follows resulting particle speed.'],
    [p.rotationBySpeed, 'Rotation by speed', 'rotationBySpeed: rotation follows resulting particle speed.'],
    [
      o?.children?.some((c) => c.trigger === 'death'),
      'Death children',
      'children.trigger = death: a finite child effect starts when a particle dies.',
    ],
    [
      o?.children?.some((c) => c.trigger === 'collision'),
      'Impact children',
      'children.trigger = collision: an impact starts a child effect.',
    ],
    [
      o?.children?.some((c) => c.trigger === 'enter'),
      'Entry children',
      'children.trigger = enter: entering the named trigger area starts a child effect.',
    ],
    [
      o?.children?.some((c) => c.trigger === 'exit'),
      'Exit children',
      'children.trigger = exit: leaving the named trigger area starts a child effect.',
    ],
    [o?.triggerAreas?.length, 'Trigger zones', 'triggerAreas: observe entry and exit across circle or box boundaries.'],
    [p.collision, 'Collisions', `collision: ${p.collision?.response || 'bounce'} response against world surfaces.`],
    [
      o?.collisionShapes?.some((s) => 'motion' in s),
      'Moving collider',
      'collisionShapes.motion = linear: a collider whose position can change between updates.',
    ],
    [
      o?.collisionShapes?.some((s) => s.type === 'aabb'),
      'Box collider',
      'collisionShapes.type = aabb: an axis-aligned box surface.',
    ],
    [
      o?.collisionPlanes?.length,
      'Collision planes',
      'collisionPlanes: infinite surfaces with restitution and friction.',
    ],
    [p.orbital, 'Orbital motion', 'orbital: angular and radial velocities around a center.'],
    [p.noise, 'Seeded noise', 'noise: smooth spatial and temporal acceleration with a repeatable seed.'],
    [p.oscillation, 'Oscillation', 'oscillation: independent sine waves modulate velocity or opacity.'],
    [p.path, 'Wave path', 'path: sinusoidal movement defined by amplitude, wavelength and phase.'],
  ];
  controls.forEach(([enabled, label, description]) => {
    if (enabled) add(label, description);
  });
  for (const type of ['wind', 'radial', 'vortex']) {
    if (o?.fields?.some((f) => f.type === type))
      add(
        `${type[0].toUpperCase()}${type.slice(1)} field`,
        `fields.type = ${type}: a force field with a radius and configurable falloff.`,
      );
  }
  const shape = p.spawnShape;
  if (shape?.traversal)
    add(
      `${shape.traversal.mode === 'time' ? 'Time' : 'Wave'} traversal`,
      `spawnShape.traversal: ${shape.traversal.mode === 'time' ? 'the birth point moves over time' : 'birth positions are distributed within each wave'}.`,
    );
  if (shape?.isGroupWave) add('Grouped shapes', 'spawnShape.isGroupWave: emit from every geometry in each wave.');
  const shapes = shape ? (Array.isArray(shape.shape) ? shape.shape : [shape.shape]) : [];
  for (const type of new Set(shapes.map((s) => s.type))) {
    add(
      type === 'Mask' ? 'Weighted mask' : `${type} spawn`,
      `spawnShape.shape.type = ${type}${type === 'Mask' ? ': discrete points sampled by weight' : ': source geometry'}.`,
    );
  }
  if (shapes.some((s) => s.type === 'Torus' && (s.startAngle !== undefined || s.endAngle !== undefined)))
    add('Ring sector', 'startAngle / endAngle: restrict the torus to an arc.');
  if (p.direction && 'fromShape' in p.direction)
    add('Shape direction', `direction.fromShape = ${p.direction.fromShape}: derive birth direction from the geometry.`);
  if (e.bursts?.length) add('Timed bursts', 'bursts: scheduled particle counts with optional repeats and probability.');
  if (e.emissionCycles) add('Effect cycles', 'emissionCycles / emissionDuration: repeat the emission schedule.');
  if (e.emissionRate !== undefined)
    add(
      typeof e.emissionRate === 'number' ? 'Rate emission' : 'Rate envelope',
      'emissionRate: particles per second, constant or a curve with millisecond time keys.',
    );
  if (e.spawnInterval !== undefined)
    add(
      typeof e.spawnInterval === 'number' ? 'Wave emission' : 'Random intervals',
      'spawnInterval / particlesPerWave: emit groups at fixed or randomly sampled intervals.',
    );
  if (e.startDelay) add('Start delay', 'startDelay: postpone the first scheduled emission after restart.');
  if (e.particleSpawnChance !== undefined && e.particleSpawnChance < 100)
    add('Spawn chance', 'particleSpawnChance: independent probability for every attempted birth.');
  if (e.overflow === 'replaceOldest')
    add('Replace oldest', 'overflow = replaceOldest: when maxParticles is reached, new births replace old particles.');
  if (e.simulationSpeed !== undefined) add('Simulation speed', 'simulationSpeed: scale the emitter simulation clock.');
  if (p.trail)
    add('Trails', 'trail: bounded particle history with duration, width, sampling and persistence controls.');
  for (const [key, label, description] of [
    ['initialVelocity', 'Initial velocity', 'Physical velocity added once at birth.'],
    ['velocity', 'Velocity curves', 'Prescribed X/Y velocity over particle lifetime.'],
    ['acceleration', 'Acceleration', 'X/Y acceleration accumulated into physical velocity.'],
    ['inheritVelocity', 'Inherited momentum', 'Add source velocity at birth.'],
    ['gravity', 'Gravity', 'Vertical acceleration over lifetime.'],
    ['drag', 'Drag', 'Damp the resulting velocity over time.'],
    ['maxSpeed', 'Speed limit', 'Clamp the resulting velocity magnitude.'],
    ['rotationSpeed', 'Spin', 'Degrees per second, constant or sampled at birth.'],
  ] as const)
    if (p[key] !== undefined) add(label, `${key}: ${description}`);
  const curves = [
    p.speed,
    p.alpha,
    p.rotation,
    p.gravity,
    ...(p.scale && 'x' in p.scale ? [p.scale.x, p.scale.y] : [p.scale]),
  ].filter(Boolean);
  if (p.scale && 'x' in p.scale) add('Separate X/Y scale', 'scale.x / scale.y: animate each dimension independently.');
  if (curves.some((c) => c?.interpolation === 'hermite'))
    add('Hermite curves', 'interpolation = hermite: shape numeric transitions with inTangent and outTangent.');
  if (curves.some((c) => c?.easing && c.easing !== 'linear'))
    add('Easing', 'easing: nonlinear interpolation between lifetime keys.');
  if (curves.some((c) => c?.randomBetween))
    add('Paired curves', 'randomBetween: each birth keeps a sampled blend between two curves.');
  if (p.rotation) add('Lifetime rotation', 'rotation: animate angular offset over particle lifetime.');
  if (p.speed) add('Speed curve', 'speed: animate movement speed over particle lifetime, in units per second.');
  if (p.alpha) add('Opacity curve', 'alpha: animate opacity over particle lifetime.');
  if (p.scale) add('Scale curve', 'scale: animate particle size over lifetime.');
  if (p.direction && 'startAngle' in p.direction)
    add('Stepped direction', 'direction.startAngle / deltaAngle: step the angle for each particle within a wave.');
  if (p.direction?.isRotateByDirection)
    add('Direction alignment', 'direction.isRotateByDirection: align the sprite with its movement direction.');
  if (e.spawnInterval === undefined && e.emissionRate === undefined && !e.bursts?.length && !e.emissionPerDistance)
    add('Manual wave', 'particlesPerWave: emit one wave on load or restart. Use Burst to emit another wave.');
  if (p.color && !p.colorBySpeed) {
    if (Array.isArray(p.color)) add('Color palette', 'color: randomly choose a palette color at birth.');
    else if ('min' in p.color) add('RGB range', 'color.min / color.max: choose a birth tint between RGB endpoints.');
    else
      add(
        p.color.randomBetween ? 'Paired gradients' : 'Color gradient',
        'color.keys: tint over lifetime, optionally blended between two gradients.',
      );
  }
  if (o?.simulationSpace === 'custom')
    add('Custom space', 'simulationSpace = custom: existing particles follow customTransform. Move the pointer.');
  if (project.scene.followPointer)
    add('Interactive', `Move the pointer across the canvas to control ${project.scene.pointerTarget}.`);
  // Keep the distinctive controls visible in the compact card tags.
  const common = new Set([
    'Rate emission',
    'Wave emission',
    'Color palette',
    'Speed curve',
    'Opacity curve',
    'Scale curve',
    'Torus spawn',
  ]);
  return features.sort((a, b) => Number(common.has(a.label)) - Number(common.has(b.label)));
}

export function filterPresets(
  presets: Preset[],
  search: string,
  category = 'all',
  features: readonly string[] = [],
): Preset[] {
  const words = search.toLowerCase().trim().split(/\s+/).filter(Boolean);
  return presets.filter((preset) => {
    const terms = [
      preset.name,
      preset.description,
      PRESET_CATEGORIES.find((c) => c.id === preset.category)?.label,
      ...preset.features.flatMap((f) => [f.label, f.description]),
    ];
    const text = [...terms, ...terms.filter((term): term is string => !!term).map((term) => t(term))]
      .join(' ')
      .toLowerCase();
    return (
      (category === 'all' || preset.category === category) &&
      features.every((feature) => preset.features.some((f) => f.label === feature)) &&
      words.every((word) => text.includes(word))
    );
  });
}
