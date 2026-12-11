import type {NumberCurveConfig, ParticleEmitterConfig} from 'particle-flux';

import type {Preset, SceneSettings, TextureAsset} from './types';

const curve = (start: number, end = start): NumberCurveConfig => ({
  keys: [
    {lifePercent: 0, value: start},
    {lifePercent: 100, value: end},
  ],
});

export function advancedPresets(
  textures: TextureAsset[],
  scene: SceneSettings,
): Omit<Preset, 'category' | 'features'>[] {
  function effect(
    id: string,
    name: string,
    description: string,
    color: string,
    particle: ParticleEmitterConfig['particleConfig'],
    emitter: ParticleEmitterConfig['emitterConfig'] = {emissionRate: 35},
    options?: Preset['project']['options'],
    settings: Partial<SceneSettings> = {},
    texture = 'glow',
  ): Omit<Preset, 'category' | 'features'> {
    return {
      id,
      name,
      description,
      color,
      project: {
        version: 3,
        name,
        textures: [textures.find((t) => t.id === texture)!],
        scene: {...scene, ...settings},
        options,
        config: {
          emitterConfig: {maxParticles: 400, ...emitter},
          particleConfig: {
            lifeTime: {value: 1800},
            scale: curve(0.13, 0.02),
            alpha: curve(1, 0),
            color: [color],
            ...particle,
          },
        },
      },
    };
  }
  const child: ParticleEmitterConfig = {
    emitterConfig: {emissionDuration: 1, maxParticles: 12, bursts: [{time: 0, count: 8}]},
    particleConfig: {lifeTime: {value: 500}, speed: curve(70, 10), scale: curve(0.08, 0), alpha: curve(1, 0)},
  };
  return [
    effect('ring-outward', 'Ring jets', 'An expanding ring; direction comes from the spawn geometry.', '#38bdf8', {
      spawnShape: {shape: {type: 'Torus', x: 0, y: 0, innerRadius: 65, outerRadius: 75}},
      direction: {fromShape: 'outward', spreadAngle: 8, isRotateByDirection: true},
      speed: curve(100, 25),
    }),
    effect('sector-inward', 'Crescent implosion', 'A torus sector sends particles toward its center.', '#c084fc', {
      spawnShape: {
        shape: {type: 'Torus', x: 0, y: 0, innerRadius: 130, outerRadius: 150, startAngle: 200, endAngle: 340},
      },
      direction: {fromShape: 'inward'},
      speed: curve(80, 20),
    }),
    effect('chain-normal', 'Contour spray', 'Particles spray across a zigzag contour using its normals.', '#2dd4bf', {
      spawnShape: {
        shape: {
          type: 'Chain',
          chain: [
            {x: -140, y: 50},
            {x: -60, y: -50},
            {x: 40, y: 50},
            {x: 140, y: -50},
          ],
        },
      },
      direction: {fromShape: 'normal', angleOffset: 180, spreadAngle: 12},
      speed: curve(70, 20),
    }),
    effect('time-traversal', 'Orbit scanner', 'The birth point travels around a ring over time.', '#f472b6', {
      spawnShape: {
        shape: {type: 'Torus', x: 0, y: 0, innerRadius: 95, outerRadius: 95},
        traversal: {mode: 'time', speed: 0.4, wrap: 'loop'},
      },
      direction: {fromShape: 'outward'},
      speed: curve(20, 0),
      trail: {duration: 300, width: 1},
    }),
    effect(
      'wave-traversal',
      'Contour necklace',
      'Each wave places evenly spaced beads along a contour.',
      '#fde68a',
      {
        spawnShape: {
          shape: {
            type: 'Chain',
            chain: [
              {x: -130, y: 45},
              {x: 0, y: -65},
              {x: 130, y: 45},
            ],
          },
          traversal: {mode: 'wave', positions: 16, wrap: 'pingPong'},
        },
        direction: {fromShape: 'tangent'},
        speed: curve(12, 0),
      },
      {spawnInterval: 700, particlesPerWave: 16},
    ),
    effect(
      'weighted-mask',
      'Pixel constellation',
      'A weighted mask favors bright points and skips zero-weight entries.',
      '#a5b4fc',
      {
        spawnShape: {
          shape: {
            type: 'Mask',
            x: 0,
            y: 0,
            points: [
              {x: -100, y: -40, weight: 1},
              {x: -50, y: 40, weight: 2},
              {x: 0, y: -70, weight: 4},
              {x: 50, y: 40, weight: 2},
              {x: 100, y: -40, weight: 1},
              {x: 0, y: 60, weight: 0},
            ],
          },
        },
        speed: curve(9, 0),
      },
    ),
    effect(
      'group-shapes',
      'Twin beacons',
      'Each wave emits a matching group from every shape.',
      '#fb7185',
      {
        spawnShape: {
          isGroupWave: true,
          shape: [
            {type: 'Point', x: -90, y: 50},
            {type: 'Point', x: 90, y: 50},
          ],
        },
        direction: {minAngle: 260, maxAngle: 280},
        speed: curve(90, 30),
      },
      {spawnInterval: 80, particlesPerWave: 2},
    ),
    effect(
      'rate-envelope',
      'Breathing emission',
      'A rate envelope repeats every 2.4 seconds after a short delay.',
      '#a3e635',
      {
        direction: {minAngle: 0, maxAngle: 360},
        speed: curve(95, 10),
      },
      {
        startDelay: 200,
        emissionDuration: 2400,
        emissionCycles: Infinity,
        emissionRate: {
          keys: [
            {time: 0, value: 8},
            {time: 800, value: 100},
            {time: 1600, value: 15},
            {time: 2400, value: 8},
          ],
        },
      },
    ),
    effect(
      'burst-sequence',
      'Triple pulse',
      'Three scheduled rings repeat; each pulse has an 85% chance.',
      '#fb923c',
      {
        direction: {startAngle: 0, deltaAngle: 12},
        speed: curve(130, 15),
      },
      {
        emissionDuration: 2200,
        emissionCycles: Infinity,
        bursts: [{time: 0, count: 30, cycles: 3, interval: 300, probability: 85}],
      },
    ),
    effect(
      'random-waves',
      'Scattered sparks',
      'Random wave intervals and per-particle chance create irregular emission.',
      '#facc15',
      {
        direction: {minAngle: 235, maxAngle: 305},
        speed: {...curve(140, 20), randomBetween: curve(240, 40)},
        gravity: curve(160),
      },
      {spawnInterval: {min: 40, max: 180}, particlesPerWave: 8, particleSpawnChance: 45},
    ),
    effect(
      'distance-ink',
      'Distance ink',
      'Move the pointer across the canvas: spacing follows distance, not time.',
      '#67e8f9',
      {
        lifeTime: {value: 2400},
        inheritVelocity: 0.15,
        lifeTimeBySpeed: {
          minSpeed: 0,
          maxSpeed: 700,
          keys: [
            {speedPercent: 0, value: 2400},
            {speedPercent: 100, value: 600},
          ],
        },
        trail: {duration: 350, width: 1, persistAfterDeath: true},
      },
      {emissionPerDistance: 0.4, emissionRate: 3},
      {simulationSpace: 'world'},
      {followPointer: true, pointerTarget: 'source'},
    ),
    effect(
      'capacity-stream',
      'Short memory',
      'Only 24 particles survive; new births replace the oldest.',
      '#f9a8d4',
      {
        lifeTime: {value: 5000},
        direction: {angle: 270},
        speed: curve(90),
      },
      {emissionRate: 60, maxParticles: 24, overflow: 'replaceOldest', simulationSpeed: 0.75},
    ),
    effect(
      'swaying-snow',
      'Swaying snow',
      'Independent sine phases sway the flakes and pulse their opacity.',
      '#bae6fd',
      {
        lifeTime: {min: 3000, max: 4500},
        spawnShape: {shape: {type: 'Rectangle', x: -200, y: -150, width: 400, height: 10}},
        velocity: {y: 65},
        oscillation: {
          velocity: {x: {amplitude: 32, frequency: {min: 0.4, max: 0.8}, phase: {min: 0, max: 360}}},
          alpha: {amplitude: 0.2, frequency: 1},
        },
        alpha: curve(0.7, 0),
        rotationSpeed: {min: -70, max: 70},
        scale: curve(0.12, 0.08),
      },
      {emissionRate: 25},
      undefined,
      {blend: 'normal'},
      'star',
    ),
    effect(
      'turbulent-plume',
      'Turbulent plume',
      'Seeded noise, vector acceleration, drag and a speed limit shape the smoke.',
      '#cbd5e1',
      {
        lifeTime: {min: 2000, max: 3000},
        initialVelocity: {x: 0, y: -70},
        acceleration: {x: curve(-10, 30), y: -15},
        noise: {strength: {x: 85, y: 30}, frequency: 0.018, scrollSpeed: 0.6, seed: 42},
        drag: 0.35,
        maxSpeed: 100,
        scale: curve(0.06, 0.5),
        alpha: curve(0.35, 0),
        rotationSpeed: {min: -30, max: 30},
      },
      {emissionRate: 22},
      undefined,
      {blend: 'normal'},
      'smoke',
    ),
    effect(
      'speed-reactive',
      'Velocity spectrum',
      'Color, stretch and rotation react to speed as drag slows each particle.',
      '#34d399',
      {
        speed: curve(260),
        drag: 1.1,
        direction: {minAngle: 0, maxAngle: 360, isRotateByDirection: true},
        colorBySpeed: {
          minSpeed: 0,
          maxSpeed: 260,
          keys: [
            {speedPercent: 0, value: '#6366f1'},
            {speedPercent: 100, value: '#fef08a'},
          ],
        },
        scaleBySpeed: {
          x: {
            minSpeed: 0,
            maxSpeed: 260,
            keys: [
              {speedPercent: 0, value: 0.6},
              {speedPercent: 100, value: 2.5},
            ],
          },
          y: {
            minSpeed: 0,
            maxSpeed: 260,
            keys: [
              {speedPercent: 0, value: 1},
              {speedPercent: 100, value: 0.4},
            ],
          },
        },
        rotationBySpeed: {
          minSpeed: 0,
          maxSpeed: 260,
          keys: [
            {speedPercent: 0, value: 90},
            {speedPercent: 100, value: 0},
          ],
        },
      },
    ),
    effect(
      'hermite-bloom',
      'Sculpted bloom',
      'Hermite tangents sculpt size; eased opacity controls the fade.',
      '#e879f9',
      {
        speed: curve(45, 10),
        scale: {
          interpolation: 'hermite',
          keys: [
            {lifePercent: 0, value: 0.02, outTangent: 1.2},
            {lifePercent: 45, value: 0.35, inTangent: 0, outTangent: 0},
            {lifePercent: 100, value: 0, inTangent: -0.8},
          ],
        },
        alpha: {...curve(1, 0), easing: 'easeInQuad'},
      },
      {emissionRate: 18},
    ),
    effect(
      'paired-gradients',
      'Aurora confetti',
      'Each birth blends two color gradients and independent scale curves.',
      '#86efac',
      {
        direction: {minAngle: 240, maxAngle: 300},
        speed: curve(130, 50),
        gravity: curve(100),
        color: {
          keys: [
            {lifePercent: 0, value: '#86efac'},
            {lifePercent: 100, value: '#06b6d4'},
          ],
          randomBetween: {
            keys: [
              {lifePercent: 0, value: '#f9a8d4'},
              {lifePercent: 100, value: '#8b5cf6'},
            ],
          },
        },
        scale: {
          x: {...curve(0.08, 0.02), randomBetween: curve(0.2, 0.05)},
          y: {...curve(0.2, 0.04), randomBetween: curve(0.08, 0.01)},
        },
        rotationSpeed: {min: -180, max: 180},
      },
      {emissionRate: 32},
      undefined,
      {blend: 'normal'},
      'star',
    ),
    effect(
      'rgb-cloud',
      'Pastel cloud',
      'Random RGB endpoints give each expanding puff its own tint.',
      '#fda4af',
      {
        color: {min: '#818cf8', max: '#fda4af'},
        speed: curve(30, 5),
        scale: curve(0.08, 0.45),
        alpha: curve(0.3, 0),
      },
      {emissionRate: 20},
      undefined,
      {blend: 'normal'},
      'smoke',
    ),
    effect(
      'wind-field',
      'Wind tunnel',
      'Move the pointer to steer a localized wind field with smooth falloff.',
      '#93c5fd',
      {
        spawnShape: {shape: {type: 'Rectangle', x: -180, y: -120, width: 15, height: 240}},
        velocity: {x: 75},
        drag: 0.15,
      },
      {emissionRate: 35},
      {
        simulationSpace: 'world',
        fields: [{type: 'wind', center: {x: 0, y: 0}, radius: 150, falloff: 'smooth', acceleration: {x: 30, y: -100}}],
      },
      {followPointer: true, pointerTarget: 'field:0'},
    ),
    effect(
      'force-well',
      'Gravity well',
      'A radial pull and vortex field bend particles around a shared center.',
      '#a78bfa',
      {
        spawnShape: {shape: {type: 'Torus', x: 0, y: 0, innerRadius: 130, outerRadius: 150}},
        direction: {fromShape: 'inward'},
        speed: curve(20),
        drag: 0.25,
        maxSpeed: 150,
        trail: {duration: 600, maxLength: 100, maxPoints: 40, width: 1.5},
      },
      {emissionRate: 28},
      {
        simulationSpace: 'world',
        fields: [
          {type: 'radial', strength: -70, radius: 250, falloff: 'linear', softening: 12},
          {type: 'vortex', strength: 100, radius: 250, falloff: 'smooth', softening: 12},
        ],
      },
    ),
    effect(
      'impact-sparks',
      'Impact sparks',
      'Particles die on a box; collision events release small sprays.',
      '#fdba74',
      {
        spawnShape: {shape: {type: 'Rectangle', x: -100, y: -130, width: 200, height: 5}},
        velocity: {y: 170},
        collision: {radius: 2, response: 'kill', mask: 1},
        trail: {duration: 150, width: 1},
      },
      {emissionRate: 20},
      {
        simulationSpace: 'world',
        collisionShapes: [
          {id: 'platform', type: 'aabb', center: {x: 0, y: 50}, halfExtents: {x: 125, y: 10}, group: 0},
        ],
        children: [
          {trigger: 'collision', colliderId: 'platform', inheritColor: true, inheritVelocity: 0.1, config: child},
        ],
      },
    ),
    effect(
      'trigger-gates',
      'Portal gates',
      'Crossing a zone creates cyan entry and pink exit blooms.',
      '#22d3ee',
      {
        spawnShape: {shape: {type: 'Point', x: -170, y: 0}},
        velocity: {x: 160},
        lifeTime: {value: 2200},
      },
      {emissionRate: 9},
      {
        simulationSpace: 'world',
        triggerAreas: [
          {id: 'portal', detection: 'swept', shape: {type: 'aabb', halfExtents: {x: 45, y: 55}}, center: {x: 0, y: 0}},
        ],
        children: [
          {
            trigger: 'enter',
            areaId: 'portal',
            config: {...child, particleConfig: {...child.particleConfig, color: ['#22d3ee']}},
          },
          {
            trigger: 'exit',
            areaId: 'portal',
            config: {...child, particleConfig: {...child.particleConfig, color: ['#f472b6']}},
          },
        ],
      },
    ),
    effect(
      'moving-obstacle',
      'Bumper playground',
      'Move the pointer to push falling particles with a moving circle.',
      '#fbbf24',
      {
        spawnShape: {shape: {type: 'Rectangle', x: -100, y: -140, width: 200, height: 10}},
        gravity: curve(200),
        collision: {radius: 3, restitution: 0.8, friction: 0.05},
      },
      {emissionRate: 30},
      {
        simulationSpace: 'world',
        collisionShapes: [{type: 'circle', motion: 'linear', center: {x: 0, y: 30}, radius: 45}],
        collisionPlanes: [{point: {x: 0, y: 145}, normal: {x: 0, y: -1}, reaction: {restitution: 0.6}}],
      },
      {followPointer: true, pointerTarget: 'obstacle:0'},
    ),
    effect(
      'custom-space',
      'Moving frame',
      'Move the pointer: existing particles follow a custom simulation frame.',
      '#c4b5fd',
      {
        speed: curve(45, 10),
        trail: {duration: 400, space: 'world', width: 1},
      },
      {emissionRate: 25},
      {simulationSpace: 'custom', customTransform: {x: 0, y: 0}},
      {followPointer: true, pointerTarget: 'custom'},
    ),
  ];
}
