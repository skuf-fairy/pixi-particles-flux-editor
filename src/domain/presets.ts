import glow from '../assets/bloom-particle.png';
import bubble from '../assets/bubble.png';
import smoke from '../assets/cartoon-smoke.png';
import dot from '../assets/default.png';
import flame from '../assets/fire.png';
import drop from '../assets/rain-drop.png';
import spark from '../assets/sparkle.png';
import star from '../assets/star.png';
import trail from '../assets/trail.png';
import wave from '../assets/wave.png';

import type {NumberCurveConfig, ParticleConfig, ParticleEmitterConfig} from 'particle-flux';

import {advancedPresets} from './advancedPresets';
import {atmospherePresets} from './atmospherePresets';
import {migrateV2Config} from './migration';
import {describePreset, presetCategory} from './presetCatalog';
import type {Preset, Project, SceneSettings, TextureAsset} from './types';

export const TEXTURES: TextureAsset[] = [
  {id: 'glow', name: 'Soft glow', url: glow},
  {id: 'spark', name: 'Sparkle', url: spark},
  {id: 'smoke', name: 'Smoke', url: smoke},
  {id: 'bubble', name: 'Bubble', url: bubble},
  {id: 'star', name: 'Star', url: star},
  {id: 'drop', name: 'Raindrop', url: drop},
  {id: 'flame', name: 'Flame', url: flame},
  {id: 'trail', name: 'Trail', url: trail},
  {id: 'wave', name: 'Wave', url: wave},
  {id: 'dot', name: 'Dot', url: dot},
];
export const curve = (start: number, end = start): NumberCurveConfig => ({
  keys: [
    {lifePercent: 0, value: start},
    {lifePercent: 100, value: end},
  ],
});
const paired = (start: number, end: number, min: number, max: number): NumberCurveConfig => ({
  keys: curve(start * min, end * min).keys,
  randomBetween: {keys: curve(start * max, end * max).keys},
});
export const DEFAULT_SCENE: SceneSettings = {
  background: '#10121c',
  grid: true,
  guides: true,
  followPointer: false,
  pointerTarget: 'source',
  blend: 'add',
  zoom: 1,
  timeScale: 1,
  seed: 12345,
  bloom: false,
};
const base: ParticleEmitterConfig = {
  emitterConfig: {spawnInterval: 24, particlesPerWave: 4, maxParticles: 1500, particleSpawnChance: 100},
  particleConfig: {
    lifeTime: {min: 900, max: 1800},
    spawnPosition: {x: 0, y: 0},
    spawnShape: {shape: {type: 'Torus', x: 0, y: 0, innerRadius: 0, outerRadius: 14}},
    direction: {minAngle: 0, maxAngle: 360},
    speed: paired(3.5, 0.4, 0.5, 1.4),
    alpha: {
      keys: [
        {lifePercent: 0, value: 0},
        {lifePercent: 12, value: 1},
        {lifePercent: 100, value: 0},
      ],
    },
    scale: curve(0.24, 0.02),
    color: {
      keys: [
        {lifePercent: 0, value: '#ddd6ff'},
        {lifePercent: 45, value: '#a78bfa'},
        {lifePercent: 100, value: '#4f46e5'},
      ],
    },
  },
};
function preset(
  id: string,
  name: string,
  description: string,
  color: string,
  texture: string,
  particle: Partial<ParticleConfig> = {},
  emitter: Partial<ParticleEmitterConfig['emitterConfig']> = {},
  scene: Partial<SceneSettings> = {},
): Omit<Preset, 'category' | 'features'> {
  return {
    id,
    name,
    description,
    color,
    project: {
      version: 3,
      name,
      config: migrateV2Config({
        emitterConfig: {...base.emitterConfig, ...emitter},
        particleConfig: {...base.particleConfig, ...particle},
      }),
      textures: [TEXTURES.find((t) => t.id === texture)!],
      scene: {...DEFAULT_SCENE, ...scene},
    },
  };
}
const examples: Omit<Preset, 'category' | 'features'>[] = [
  preset('nebula', 'Violet nebula', 'Soft light · radial drift', '#a78bfa', 'glow'),
  preset('fire', 'Ember fountain', 'Warm sparks · rising heat', '#fb923c', 'glow', {
    direction: {minAngle: 248, maxAngle: 292},
    speed: curve(4, 1.2),
    gravity: curve(1.1),
    scale: curve(0.18, 0.015),
    color: {
      keys: [
        {lifePercent: 0, value: '#fff0b3'},
        {lifePercent: 35, value: '#ff9e3d'},
        {lifePercent: 100, value: '#e83a22'},
      ],
    },
  }),
  preset(
    'stars',
    'Stardust',
    'Glitter · slow rotation',
    '#facc15',
    'star',
    {
      speed: curve(1.5, 0.4),
      scale: curve(0.15, 0),
      rotation: curve(0, 180),
      color: {
        keys: [
          {lifePercent: 0, value: '#fff2b0'},
          {lifePercent: 100, value: '#fbbf24'},
        ],
      },
    },
    {spawnInterval: 60, particlesPerWave: 3},
  ),
  preset(
    'bubbles',
    'Ocean bubbles',
    'Buoyant · soft expansion',
    '#67e8f9',
    'bubble',
    {
      direction: {minAngle: 250, maxAngle: 290},
      speed: curve(0.7, 1.5),
      scale: curve(0.1, 0.4),
      lifeTime: {min: 1800, max: 3000},
      spawnShape: {shape: {type: 'Rectangle', x: -140, y: 100, width: 280, height: 20}},
      color: {
        keys: [
          {lifePercent: 0, value: '#a5f3fc'},
          {lifePercent: 100, value: '#38bdf8'},
        ],
      },
    },
    {spawnInterval: 100, particlesPerWave: 2},
    {blend: 'normal'},
  ),
  preset(
    'smoke',
    'Smoke plume',
    'Weightless · billowing cloud',
    '#94a3b8',
    'smoke',
    {
      lifeTime: {min: 1800, max: 2800},
      direction: {minAngle: 255, maxAngle: 285},
      speed: curve(1.2, 0.5),
      scale: curve(0.08, 0.65),
      alpha: {
        keys: [
          {lifePercent: 0, value: 0},
          {lifePercent: 20, value: 0.35},
          {lifePercent: 100, value: 0},
        ],
      },
      rotation: paired(0, 65, -1, 1),
      color: {
        keys: [
          {lifePercent: 0, value: '#94a3b8'},
          {lifePercent: 100, value: '#475569'},
        ],
      },
    },
    {spawnInterval: 85, particlesPerWave: 2},
    {blend: 'normal'},
  ),
  preset(
    'rain',
    'Midnight rain',
    'Directional · falling streaks',
    '#60a5fa',
    'drop',
    {
      lifeTime: {value: 1300},
      spawnShape: {shape: {type: 'Rectangle', x: -300, y: -240, width: 600, height: 20}},
      direction: {angle: 100, isRotateByDirection: true},
      speed: curve(7),
      scale: curve(0.12),
      color: {
        keys: [
          {lifePercent: 0, value: '#93c5fd'},
          {lifePercent: 100, value: '#3b82f6'},
        ],
      },
    },
    {spawnInterval: 35, particlesPerWave: 5},
  ),
  preset(
    'burst',
    'Solar burst',
    'Single wave · radial explosion',
    '#fb7185',
    'spark',
    {
      direction: {startAngle: 0, deltaAngle: 3},
      speed: curve(6, 0),
      scale: curve(0.22, 0),
      color: {
        keys: [
          {lifePercent: 0, value: '#fff7ed'},
          {lifePercent: 100, value: '#fb7185'},
        ],
      },
    },
    {spawnInterval: undefined, particlesPerWave: 120},
  ),
  preset(
    'path',
    'Sine ribbons',
    'Wave path · flowing light',
    '#34d399',
    'glow',
    {
      direction: {angle: 0},
      speed: curve(3),
      path: {type: 'wave', amplitude: 35, wavelength: 2 * Math.PI * 35},
      scale: curve(0.1, 0.02),
      color: {
        keys: [
          {lifePercent: 0, value: '#a7f3d0'},
          {lifePercent: 100, value: '#059669'},
        ],
      },
    },
    {spawnInterval: 16, particlesPerWave: 2},
  ),
];
// Native v3 examples expose the new controls with visible starting points.
examples.push(
  {
    id: 'vortex-trails',
    name: 'Vortex ribbons',
    description: 'Orbital motion · noise · trails',
    color: '#67e8f9',
    project: {
      version: 3,
      name: 'Vortex ribbons',
      textures: [TEXTURES[0]],
      scene: {...DEFAULT_SCENE},
      options: {simulationSpace: 'world'},
      config: {
        emitterConfig: {emissionRate: 35, maxParticles: 150},
        particleConfig: {
          lifeTime: {min: 1800, max: 2600},
          spawnShape: {shape: {type: 'Torus', x: 0, y: 0, innerRadius: 60, outerRadius: 100}},
          orbital: {angularVelocity: 110, radialVelocity: -18},
          noise: {strength: 25, frequency: 0.02},
          scale: curve(0.08, 0),
          alpha: curve(1, 0),
          color: {
            keys: [
              {lifePercent: 0, value: '#67e8f9'},
              {lifePercent: 100, value: '#a78bfa'},
            ],
          },
          trail: {
            duration: 450,
            width: {
              keys: [
                {lifePercent: 0, value: 0},
                {lifePercent: 100, value: 2},
              ],
            },
            maxPoints: 48,
          },
        },
      },
    },
  },
  {
    id: 'bouncing-embers',
    name: 'Bouncing embers',
    description: 'Collision surfaces · gravity · drag',
    color: '#fb923c',
    project: {
      version: 3,
      name: 'Bouncing embers',
      textures: [TEXTURES[0]],
      scene: {...DEFAULT_SCENE},
      options: {
        simulationSpace: 'world',
        collisionPlanes: [{id: 'floor', point: {x: 0, y: 110}, normal: {x: 0, y: -1}, reaction: {restitution: 0.75}}],
        collisionShapes: [{type: 'circle', motion: 'linear', center: {x: 65, y: 20}, radius: 25}],
      },
      config: {
        emitterConfig: {emissionRate: 40, maxParticles: 150},
        particleConfig: {
          lifeTime: {value: 3000},
          direction: {minAngle: 240, maxAngle: 300},
          speed: {keys: [{lifePercent: 0, value: 170}], randomBetween: {keys: [{lifePercent: 0, value: 260}]}},
          gravity: curve(280),
          drag: 0.1,
          collision: {radius: 2, restitution: 0.6, friction: 0.12},
          scale: curve(0.1, 0.02),
          alpha: curve(1, 0),
          color: ['#ffcc66', '#ff8844', '#ff5533'],
          trail: {duration: 180, width: 1.5},
        },
      },
    },
  },
  {
    id: 'child-fireworks',
    name: 'Firework blooms',
    description: 'Effect cycles · bursts · death sub emitters',
    color: '#f0abfc',
    project: {
      version: 3,
      name: 'Firework blooms',
      textures: [TEXTURES[0]],
      scene: {...DEFAULT_SCENE},
      config: {
        emitterConfig: {
          emissionDuration: 1400,
          emissionCycles: Infinity,
          bursts: [{time: 0, count: 3}],
          maxParticles: 50,
        },
        particleConfig: {
          lifeTime: {min: 600, max: 900},
          direction: {minAngle: 250, maxAngle: 290},
          speed: curve(230, 120),
          gravity: curve(70),
          scale: curve(0.13, 0.05),
          color: ['#f0abfc', '#67e8f9', '#fde68a'],
          trail: {duration: 250, width: 2},
        },
      },
      options: {
        simulationSpace: 'world',
        children: [
          {
            trigger: 'death',
            inheritColor: true,
            config: {
              emitterConfig: {emissionDuration: 1, maxParticles: 60, bursts: [{time: 0, count: 25}]},
              particleConfig: {
                lifeTime: {value: 800},
                direction: {minAngle: 0, maxAngle: 360},
                speed: curve(140, 25),
                gravity: curve(80),
                scale: curve(0.1, 0),
                alpha: curve(1, 0),
                trail: {duration: 180, width: 1},
              },
            },
          },
        ],
      },
    },
  },
);
export const PRESETS: Preset[] = [
  ...examples,
  ...advancedPresets(TEXTURES, DEFAULT_SCENE),
  ...atmospherePresets(TEXTURES, DEFAULT_SCENE),
].map((example) => ({
  ...example,
  category: presetCategory(example.id),
  features: describePreset(example.project),
}));
export function clone<T>(value: T): T {
  return structuredClone(value);
}
export function defaultProject(): Project {
  return clone(PRESETS[0].project);
}
