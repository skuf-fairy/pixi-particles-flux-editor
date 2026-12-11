import type {ParticleEmitterConfig} from 'particle-flux';

/** v2 used distance/frame and gravity scaled by instantaneous authored speed.
 * Animated speed/gravity is approximated using the birth speed; see README. */
export function migrateV2Config(input: unknown): ParticleEmitterConfig {
  const config = structuredClone(input) as any;
  const e = config.emitterConfig;
  for (const [old, next] of Object.entries({
    spawnTime: 'emissionDuration',
    spawnTimeout: 'startDelay',
    spawnParticlesPerWave: 'particlesPerWave',
    spawnChance: 'particleSpawnChance',
  })) {
    if (old in e) {
      e[next] = e[old];
      delete e[old];
    }
  }
  function convert(value: any): any {
    if (Array.isArray(value)) return value.map(convert);
    if (!value || typeof value !== 'object') return value;
    const result: any = {};
    for (const [key, child] of Object.entries(value)) {
      result[key === 'timelapses' ? 'keys' : key] = convert(child);
    }
    if ('time' in result && 'value' in result) {
      result.lifePercent = result.time;
      delete result.time;
    }
    if (result.randomRange && result.keys) {
      const {min, max} = result.randomRange;
      const original = result.keys;
      result.keys = original.map((k: any) => ({...k, value: k.value * Math.min(min, max)}));
      result.randomBetween = {
        keys: original.map((k: any) => ({...k, value: k.value * Math.max(min, max)})),
        ...(result.easing ? {easing: result.easing} : {}),
      };
      delete result.randomRange;
    }
    return result;
  }
  config.particleConfig = convert(config.particleConfig);
  const p = config.particleConfig;
  const birthSpeed = p.speed?.keys?.slice().sort((a: any, b: any) => a.lifePercent - b.lifePercent)[0]?.value ?? 0;
  function scale(curve: any, factor: number) {
    if (!curve) return;
    curve.keys = curve.keys.map((k: any) => ({...k, value: k.value * factor}));
    if (curve.randomBetween) scale(curve.randomBetween, factor);
  }
  scale(p.gravity, birthSpeed * 36);
  scale(p.speed, 60);
  if (p.path?.path) {
    const formula = p.path.path.replace(/\s/g, '');
    const match = /^(-?[\d.]+)\*sin\(x\/([\d.]+)\)$/.exec(formula);
    if (!match)
      throw new Error(
        'Legacy path formula cannot be migrated. Replace it with a wave path (amplitude, wavelength, phase).',
      );
    p.path = {type: 'wave', amplitude: Number(match[1]), wavelength: Number(match[2]) * 2 * Math.PI};
  }
  return config;
}

export function isV2Config(value: unknown): boolean {
  const text = JSON.stringify(value);
  return /"(timelapses|spawnTime|spawnTimeout|spawnParticlesPerWave|spawnChance|randomRange)"\s*:/.test(text);
}
