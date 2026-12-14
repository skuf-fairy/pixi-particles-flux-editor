const {test} = require('node:test');
const assert = require('node:assert/strict');
require('ts-node').register({transpileOnly: true, compilerOptions: {module: 'commonjs'}});
require.extensions['.png'] = (module, filename) => {
  module.exports = filename;
};
const {ParticleEmitter} = require('particle-flux');
const {ConfigService} = require('../src/services/ConfigService');
const {ProjectService} = require('../src/services/ProjectService');
const {EditorUseCases} = require('../src/use-cases/EditorUseCases');
const {EditorStore} = require('../src/stores/EditorStore');
const {PreviewStore} = require('../src/stores/EditorStore');
const {PreviewService} = require('../src/services/PreviewService');
const {PRESETS, defaultProject} = require('../src/domain/presets');
const config = new ConfigService();
const {filterPresets, PRESET_CATEGORIES} = require('../src/domain/presetCatalog');

test('preview switches through every preset with live force fields and keeps simulating', async (t) => {
  const {Assets, Texture} = require('pixi.js');
  const {PreviewRenderer} = require('../src/services/PreviewRenderer');
  t.mock.method(Assets, 'load', async () => Texture.WHITE);
  const store = new EditorStore();
  const renderer = new PreviewRenderer(store, new PreviewStore());
  renderer.app = {};
  renderer.layout = () => {};
  try {
    for (const preset of [...PRESETS, ...PRESETS]) {
      store.patch({project: preset.project, error: ''});
      await renderer.sync();
      assert.equal(store.getState().error, '', preset.id);
      assert.ok(renderer.emitter, preset.id);
      for (let frame = 0; frame < 60; frame++) renderer.emitter.update(1000 / 60);
      renderer.onPointerLeave();
      renderer.report();
      assert.equal(store.getState().playing, true, preset.id);
    }
  } finally {
    renderer.app = undefined;
    renderer.destroy();
  }
});

test('preview survives a failed replacement and ignores obsolete texture loads', async (t) => {
  const {Assets, Texture} = require('pixi.js');
  const {PreviewRenderer} = require('../src/services/PreviewRenderer');
  let load = async () => Texture.WHITE;
  t.mock.method(Assets, 'load', (...args) => load(...args));
  const store = new EditorStore();
  const renderer = new PreviewRenderer(store, new PreviewStore());
  renderer.app = {};
  renderer.layout = () => {};
  try {
    await renderer.sync();
    const invalid = {...defaultProject(), config: {emitterConfig: {spawnInterval: 0}, particleConfig: {}}};
    store.patch({project: invalid});
    await renderer.sync();
    assert.match(store.getState().error, /Preview:/);
    assert.equal(renderer.emitter, undefined);
    assert.doesNotThrow(() => renderer.onPointerLeave());
    assert.doesNotThrow(() => renderer.report());

    let rejectOld;
    load = () => new Promise((_, reject) => (rejectOld = reject));
    store.patch({project: defaultProject(), error: ''});
    const obsolete = renderer.sync();
    load = async () => Texture.WHITE;
    // A scene-only change while textures load must still finish the pending rebuild.
    store.patch({project: {...store.getState().project, scene: {...store.getState().project.scene, zoom: 2}}});
    await renderer.sync();
    const current = renderer.emitter;
    assert.ok(current);
    rejectOld(new Error('Obsolete texture failure'));
    await obsolete;
    assert.equal(store.getState().error, '');
    assert.equal(renderer.emitter, current);
    assert.doesNotThrow(() => current.update(1000 / 60));

    let finishOld;
    load = () => new Promise((resolve) => (finishOld = resolve));
    store.patch({project: defaultProject()});
    const slow = renderer.sync();
    load = async () => Texture.WHITE;
    store.patch({project: PRESETS[1].project});
    await renderer.sync();
    const latest = renderer.emitter;
    finishOld(Texture.WHITE);
    await slow;
    assert.equal(renderer.emitter, latest);
    assert.equal(renderer.last, PRESETS[1].project);
    assert.equal(store.getState().error, '');
  } finally {
    renderer.app = undefined;
    renderer.destroy();
  }
});

test('language defaults to English, persists independently, and tolerates unavailable storage', () => {
  const {LANGUAGE_STORAGE_KEY, readLocale, setLocale, t} = require('../src/i18n');
  const original = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  const values = new Map();
  try {
    Object.defineProperty(globalThis, 'localStorage', {
      configurable: true,
      value: {
        getItem: (key) => values.get(key) ?? null,
        setItem: (key, value) => values.set(key, value),
      },
    });
    assert.equal(readLocale(), 'en');
    values.set(LANGUAGE_STORAGE_KEY, 'fr');
    assert.equal(readLocale(), 'en');
    setLocale('ru');
    assert.equal(readLocale(), 'ru');
    assert.equal(t('Project name'), 'Название проекта');
    assert.deepEqual([...values.keys()], [LANGUAGE_STORAGE_KEY]);
    setLocale('en');
    assert.equal(readLocale(), 'en');
    assert.equal(t('Project name'), 'Project name');
    Object.defineProperty(globalThis, 'localStorage', {
      configurable: true,
      get() {
        throw new Error('Blocked');
      },
    });
    assert.equal(readLocale(), 'en');
    assert.doesNotThrow(() => setLocale('ru'));
    assert.equal(t('Scene'), 'Сцена');
  } finally {
    if (original) Object.defineProperty(globalThis, 'localStorage', original);
    else delete globalThis.localStorage;
    setLocale('en');
  }
});

test('Russian catalog search and translations preserve config values and nested form behavior', () => {
  const React = require('react');
  const {renderToStaticMarkup} = require('react-dom/server');
  const {setLocale, t, quantity} = require('../src/i18n');
  const {EditorProvider, createEditor} = require('../src/context');
  const {Inspector} = require('../src/ui/Inspector');
  const {Select} = require('../src/ui/Controls');
  const {TEXTURES} = require('../src/domain/presets');
  const forms = require('../src/ui/FeatureEditor');
  const editor = createEditor();
  const before = config.stringify(editor.store.getState().project);
  try {
    setLocale('ru');
    assert.equal(t('Key 2 time'), 'Ключевой кадр 2: время');
    assert.equal(t('Enable {0}', 'Force fields'), 'Включить: Силовые поля');
    assert.equal(t('Moving obstacle 2'), 'Подвижное препятствие 2');
    assert.equal(quantity(1, 'examples'), '1 пример');
    assert.equal(quantity(2, 'examples'), '2 примера');
    assert.equal(quantity(11, 'examples'), '11 примеров');
    assert.equal(quantity(21, 'examples'), '21 пример');
    assert.equal(t('Preview: Invalid world settings.'), 'Предпросмотр: Некорректные настройки мира.');
    for (const preset of PRESETS) {
      for (const text of [preset.name, preset.description, ...preset.features.flatMap((f) => [f.label, f.description])])
        assert.notEqual(t(text), text, text);
    }
    for (const item of [...TEXTURES, ...PRESET_CATEGORIES]) {
      const text = item.name || item.label;
      assert.notEqual(t(text), text, text);
    }
    function checkSchema(schema) {
      for (const option of schema.options || []) assert.notEqual(t(option), option, option);
      for (const [key, child] of Object.entries(schema.fields || {})) {
        if (!['x', 'y'].includes(key)) assert.notEqual(t(forms.labelFor(key)), forms.labelFor(key), key);
        checkSchema(child);
      }
      for (const [label, child] of Object.entries(schema.variants || {})) {
        assert.notEqual(t(label), label, label);
        checkSchema(child);
      }
      if (schema.item) checkSchema(schema.item);
    }
    for (const fields of [forms.motionFields, forms.emissionFields, forms.worldFields, forms.particleFields])
      for (const [key, schema] of Object.entries(fields)) {
        assert.notEqual(t(forms.labelFor(key)), forms.labelFor(key), key);
        checkSchema(schema);
      }
    assert.ok(filterPresets(PRESETS, 'туманность').some((p) => p.id === 'nebula'));
    assert.ok(filterPresets(PRESETS, 'шлейфы').length > 0);
    assert.ok(filterPresets(PRESETS, 'emissionPerDistance').length > 0);
    const select = renderToStaticMarkup(
      React.createElement(Select, {
        label: 'Blend mode',
        value: 'add',
        options: ['normal', 'add', 'screen'],
        onChange() {},
      }),
    );
    assert.match(select, /value="add" selected="">Сложение/);
    assert.match(select, /aria-label="Режим смешивания"/);
    for (const tab of ['emitter', 'particle', 'shape', 'motion', 'world', 'texture', 'scene']) {
      editor.store.patch({tab});
      const html = renderToStaticMarkup(
        React.createElement(EditorProvider, {value: editor}, React.createElement(Inspector)),
      );
      assert.match(html, /ИНСПЕКТОР/, tab);
      assert.doesNotMatch(html, />(?:Live editing|Lifetime|Emission|Force fields|Texture library)</, tab);
    }
    assert.equal(config.stringify(editor.store.getState().project), before);
    setLocale('en');
    assert.equal(t('Key 2 time'), 'Key 2 time');
    assert.equal(t('Unknown custom name'), 'Unknown custom name');
  } finally {
    setLocale('en');
  }
});

test('preset catalog searches actual features and combines category and multi-word filters', () => {
  assert.equal(new Set(PRESETS.map((p) => p.id)).size, PRESETS.length);
  for (const preset of PRESETS) {
    assert.ok(
      PRESET_CATEGORIES.some((c) => c.id === preset.category),
      preset.id,
    );
    assert.ok(preset.features.length > 0, preset.id);
    assert.equal(new Set(preset.features.map((f) => f.label)).size, preset.features.length, preset.id);
    const restored = config.parseProject(config.stringify(preset.project), defaultProject());
    assert.deepEqual(JSON.parse(config.stringify(restored)), JSON.parse(config.stringify(preset.project)), preset.id);
  }
  assert.ok(filterPresets(PRESETS, 'emissionPerDistance').some((p) => p.id === 'distance-ink'));
  assert.ok(filterPresets(PRESETS, '  HERMITE  tangents ', 'curves').some((p) => p.id === 'hermite-bloom'));
  assert.ok(filterPresets(PRESETS, 'children trigger', 'interaction').some((p) => p.id === 'trigger-gates'));
  assert.equal(filterPresets(PRESETS, 'emissionPerDistance', 'geometry').length, 0);
  assert.equal(filterPresets(PRESETS, 'does-not-exist').length, 0);
  assert.equal(filterPresets(PRESETS, '   ').length, PRESETS.length);
  const trails = filterPresets(PRESETS, '', 'all', ['Trails']);
  assert.ok(trails.some((p) => p.id === 'vortex-trails'));
  assert.ok(trails.some((p) => p.id === 'impact-sparks'));
  assert.ok(!trails.some((p) => p.id === 'nebula'));
  assert.ok(filterPresets(PRESETS, '', 'all', ['Wave emission']).some((p) => p.id === 'nebula'));
  assert.equal(filterPresets(PRESETS, '', 'all', ['Wave']).length, 0);
  assert.equal(filterPresets(PRESETS, 'vortex', 'interaction', ['Trails']).length, 0);
  const intersection = filterPresets(PRESETS, '', 'all', ['Trails', 'Collisions']);
  assert.deepEqual(
    intersection.map((p) => p.id),
    ['bouncing-embers', 'impact-sparks'],
  );
  assert.deepEqual(filterPresets(PRESETS, '', 'all', ['Collisions', 'Trails']), intersection);
  assert.deepEqual(
    filterPresets(PRESETS, '', 'all', ['Trails', 'Collisions', 'Impact children']).map((p) => p.id),
    ['impact-sparks'],
  );
  assert.equal(filterPresets(PRESETS, '', 'all', ['Trails', 'Hermite curves']).length, 0);
  assert.deepEqual(filterPresets(PRESETS, '', 'all', []), PRESETS);
});

test('presets stay finite through early, middle and late playback including moving interactive sources', () => {
  for (const preset of PRESETS) {
    let source = {x: 0, y: 0};
    const emitter = new ParticleEmitter({addChild() {}, removeChild() {}}, view, preset.project.config, {
      ...require('../src/domain/runtimeOptions').runtimeOptions(preset.project.options, view),
      sourceTransform: () => source,
      seed: 12345,
      autoUpdate: false,
    });
    const e = preset.project.config.emitterConfig;
    if (e.spawnInterval === undefined && e.emissionRate === undefined && !e.bursts?.length && !e.emissionPerDistance)
      emitter.emitWave();
    let births = 0;
    for (let frame = 0; frame < 240; frame++) {
      if (preset.project.scene.followPointer) source = {x: Math.sin(frame / 30) * 80, y: Math.cos(frame / 30) * 40};
      emitter.update(1000 / 60);
      births += emitter.getParticlesCount();
      if ([29, 119, 239].includes(frame)) {
        for (const p of emitter.getParticles()) {
          assert.ok(
            [p.view.x, p.view.y, p.view.alpha, p.view.scale.x, p.view.scale.y].every(Number.isFinite),
            preset.id,
          );
        }
      }
    }
    assert.ok(births > 0, preset.id);
    emitter.destroy();
  }
});

test('destroying a preview while its chunk loads prevents a late renderer mount', async () => {
  const store = new EditorStore();
  const stats = new PreviewStore();
  let finish;
  const loading = new Promise((resolve) => (finish = resolve));
  const preview = new PreviewService(store, stats, () => loading);
  const mounting = preview.mount({});
  preview.pause();
  assert.equal(store.getState().playing, false);
  preview.play();
  assert.equal(store.getState().playing, true);
  preview.destroy();
  finish({
    PreviewRenderer: class {
      constructor() {
        assert.fail('Renderer mounted after destruction');
      }
    },
  });
  await mounting;
  assert.equal(stats.getState().ready, false);
});

test('a failed preview chunk reports an error and can be retried', async () => {
  const store = new EditorStore();
  const stats = new PreviewStore();
  let attempts = 0;
  let mounts = 0;
  let destroyed = false;
  const preview = new PreviewService(store, stats, async () => {
    if (!attempts++) throw new Error('Chunk unavailable');
    return {
      PreviewRenderer: class {
        mount() {
          mounts++;
          stats.patch({ready: true});
        }
        destroy() {
          destroyed = true;
        }
      },
    };
  });
  await preview.mount({});
  assert.match(store.getState().error, /Chunk unavailable/);
  await preview.mount({});
  assert.equal(mounts, 1);
  assert.equal(stats.getState().ready, true);
  preview.destroy();
  assert.equal(destroyed, true);
  assert.equal(stats.getState().ready, false);
});

test('an obsolete preview load failure cannot overwrite a newer mount', async () => {
  const store = new EditorStore();
  const stats = new PreviewStore();
  let rejectOld;
  let attempts = 0;
  const preview = new PreviewService(store, stats, () =>
    ++attempts === 1
      ? new Promise((_, reject) => (rejectOld = reject))
      : Promise.resolve({
          PreviewRenderer: class {
            mount() {}
            destroy() {}
          },
        }),
  );
  const oldMount = preview.mount({});
  await preview.mount({});
  rejectOld(new Error('Obsolete chunk failure'));
  await oldMount;
  assert.equal(store.getState().error, '');
  preview.destroy();
});
test('configuration exports are directly consumable JSON even for infinite defaults', () => {
  const project = defaultProject();
  project.config.emitterConfig.emissionDuration = Infinity;
  project.config.emitterConfig.maxParticles = Infinity;
  project.config.particleConfig.lifeTime = {value: Infinity};
  const exported = JSON.parse(config.stringifyConfig(project.config));
  config.validate(exported);
  assert.equal(exported.emitterConfig.emissionDuration, undefined);
  assert.equal(exported.emitterConfig.maxParticles, undefined);
  assert.equal(exported.particleConfig.lifeTime, undefined);
  assert.equal(project.config.particleConfig.lifeTime.value, Infinity);
});
function commands() {
  const store = new EditorStore();
  store.patch({storage: false});
  return {store, actions: new EditorUseCases(store, config, new ProjectService(config))};
}
function view() {
  return {
    x: 0,
    y: 0,
    scale: {x: 1, y: 1},
    alpha: 1,
    tint: '#ffffff',
    angle: 0,
    destroyed: false,
    visible: false,
    width: 32,
    height: 32,
  };
}

test('every v3 preset validates, simulates, and replays deterministically', () => {
  for (const preset of PRESETS) {
    config.validate(preset.project.config, preset.project.options);
    const emitter = new ParticleEmitter({addChild() {}, removeChild() {}}, view, preset.project.config, {
      ...require('../src/domain/runtimeOptions').runtimeOptions(preset.project.options, view),
      seed: 12345,
      autoUpdate: false,
    });
    const run = () => {
      if (preset.project.config.emitterConfig.spawnInterval === undefined) emitter.emitWave();
      for (let i = 0; i < 30; i++) emitter.update(1000 / 60);
      return emitter.getParticles().map((p) => ({x: p.view.x, y: p.view.y, alpha: p.view.alpha, tint: p.view.tint}));
    };
    const first = run();
    assert.ok(first.length > 0, preset.id);
    assert.ok(
      first.every((p) => Number.isFinite(p.x) && Number.isFinite(p.y)),
      preset.id,
    );
    emitter.restart();
    assert.deepEqual(run(), first, preset.id);
    emitter.destroy();
  }
});
test('complete projects round-trip embedded textures, seed, and unlimited fields', () => {
  const project = defaultProject();
  project.config.emitterConfig.maxParticles = Infinity;
  project.config.emitterConfig.emissionDuration = Infinity;
  project.config.particleConfig.lifeTime = {value: Infinity};
  project.textures = [{id: 'custom', name: 'Pixel', url: 'data:image/png;base64,aGVsbG8='}];
  const restored = config.parseProject(config.stringify(project), defaultProject());
  assert.deepEqual(restored, project);
});
test('bare config imports preserve selected textures and preview settings', () => {
  const current = defaultProject();
  current.scene.zoom = 2;
  const next = config.parseProject(config.stringify(PRESETS[3].project.config), current);
  assert.deepEqual(next.config, config.parse(config.stringify(PRESETS[3].project.config)));
  assert.deepEqual(next.textures, current.textures);
  assert.equal(next.scene.zoom, 2);
});
test('invalid edits are atomic and do not corrupt undo / redo', () => {
  const {store, actions} = commands();
  actions.emitter({spawnInterval: 50});
  const valid = store.getState().project;
  actions.emitter({spawnInterval: 0});
  assert.equal(store.getState().project, valid);
  assert.match(store.getState().error, /positive/);
  actions.undo();
  assert.equal(store.getState().project.config.emitterConfig.spawnInterval, 24);
  actions.redo();
  assert.equal(store.getState().project.config.emitterConfig.spawnInterval, 50);
});
test('duplicate keyframes, old behavior format and unknown properties are rejected', () => {
  const project = defaultProject();
  project.config.particleConfig.speed = {
    keys: [
      {lifePercent: 0, value: 1},
      {lifePercent: 0, value: 2},
    ],
  };
  assert.throws(() => config.validate(project.config));
  project.config.particleConfig.speed = {value: 2};
  assert.throws(() => config.validate(project.config));
  assert.throws(() => config.validate({emitterConfig: {}, particleConfig: {speedOld: {value: 1}}}), /not supported/);
});
test('malformed project data and unsafe scene values leave the current project intact', () => {
  const {store, actions} = commands();
  const before = store.getState().project;
  for (const text of [
    '{',
    '{"emitterConfig":{}}',
    config.stringify({...before, scene: {...before.scene, zoom: 0}}),
    config.stringify({...before, textures: []}),
    config.stringify({...before, version: 1}),
  ]) {
    assert.equal(actions.import(text), false);
    assert.equal(store.getState().project, before);
  }
});
test('multi-shape, sector endpoint zero, vector scale and easing survive project import', () => {
  const project = defaultProject();
  project.config.particleConfig.spawnShape = {
    isGroupWave: true,
    shape: [
      {type: 'Torus', x: 0, y: 0, outerRadius: 20, startAngle: -90, endAngle: 0},
      {
        type: 'Chain',
        chain: [
          {x: 0, y: 0},
          {x: 20, y: 20},
        ],
      },
    ],
  };
  project.config.particleConfig.scale = {
    x: {keys: [{lifePercent: 0, value: 1}], randomRange: {min: 0.8, max: 1.2}},
    y: {
      keys: [
        {lifePercent: 0, value: 0},
        {lifePercent: 100, value: 1},
      ],
      easing: 'easeInQuad',
    },
  };
  assert.deepEqual(config.parseProject(config.stringify(project), defaultProject()), project);
});
test('removing the final texture is rejected, and a new edit clears redo history', () => {
  const {store, actions} = commands();
  actions.texture(store.getState().project.textures[0]);
  assert.equal(store.getState().project.textures.length, 1);
  assert.match(store.getState().error, /at least one/);
  actions.emitter({spawnInterval: 50});
  actions.undo();
  actions.scene({grid: false});
  assert.equal(store.getState().canRedo, false);
  actions.redo();
  assert.equal(store.getState().project.scene.grid, false);
});

const {runtimeOptions} = require('../src/domain/runtimeOptions');
const {migrateV2Config} = require('../src/domain/migration');
const {motionFields, emissionFields, worldFields, particleFields} = require('../src/ui/FeatureEditor');

test('all new inspector feature defaults validate against particle-flux 3', () => {
  for (const [group, fields] of Object.entries({
    motion: motionFields,
    emission: emissionFields,
    world: worldFields,
    particle: particleFields,
  })) {
    for (const [key, schema] of Object.entries(fields)) {
      const c = {emitterConfig: {spawnInterval: 20}, particleConfig: {lifeTime: {value: 1000}}};
      const options = {simulationSpace: 'world', collisionPlanes: [{point: {x: 0, y: 100}, normal: {x: 0, y: -1}}]};
      if (group === 'world') options[key] = structuredClone(schema.initial);
      else if (group === 'emission') {
        c.emitterConfig[key] = structuredClone(schema.initial);
        if (key === 'emissionRate') delete c.emitterConfig.spawnInterval;
        if (key === 'emissionCycles') c.emitterConfig.emissionDuration = 1000;
      } else c.particleConfig[key] = structuredClone(schema.initial);
      assert.doesNotThrow(() => config.validate(c, options), `${group}.${key}`);
    }
  }
});

test('legacy v2 projects migrate names, units, multipliers and wave paths without changing input', () => {
  const legacy = {
    emitterConfig: {spawnInterval: 20, spawnTime: 500, spawnTimeout: 10, spawnParticlesPerWave: 2, spawnChance: 80},
    particleConfig: {
      lifeTime: {value: 1000},
      speed: {timelapses: [{time: 0, value: 2}]},
      gravity: {timelapses: [{time: 0, value: 1}]},
      scale: {timelapses: [{time: 0, value: 1}], randomRange: {min: 0.5, max: 2}},
      path: {path: '35*sin(x/35)'},
    },
  };
  const original = structuredClone(legacy);
  const project = {...defaultProject(), version: 2, config: legacy};
  const result = config.parseProject(config.stringify(project), defaultProject());
  assert.equal(result.version, 3);
  assert.equal(result.config.emitterConfig.emissionDuration, 500);
  assert.equal(result.config.emitterConfig.particlesPerWave, 2);
  assert.equal(result.config.particleConfig.speed.keys[0].value, 120);
  assert.equal(result.config.particleConfig.gravity.keys[0].value, 72);
  assert.equal(result.config.particleConfig.scale.keys[0].value, 0.5);
  assert.equal(result.config.particleConfig.scale.randomBetween.keys[0].value, 2);
  assert.equal(result.config.particleConfig.path.type, 'wave');
  assert.deepEqual(legacy, original);
  assert.deepEqual(config.parseProject(config.stringify(result), defaultProject()), result);
  assert.throws(() => migrateV2Config({...legacy, particleConfig: {path: {path: 'sqrt(x)'}}}), /cannot be migrated/);
});

test('world fields, collision, trails and child effects survive export and actually simulate', () => {
  const project = defaultProject();
  project.config = {
    emitterConfig: {emissionDuration: 100, bursts: [{time: 0, count: 1}]},
    particleConfig: {
      lifeTime: {value: 120},
      initialVelocity: {x: 0, y: 100},
      collision: {radius: 1, response: 'bounce', restitution: 1},
      trail: {duration: 300, width: 2},
    },
  };
  project.options = {
    simulationSpace: 'world',
    fields: [{type: 'wind', acceleration: {x: 20, y: 0}}],
    collisionPlanes: [{id: 'floor', point: {x: 0, y: 5}, normal: {x: 0, y: -1}}],
    triggerAreas: [{id: 'zone', shape: {type: 'circle', radius: 3}}],
    children: [
      {
        trigger: 'death',
        inheritColor: true,
        config: {
          emitterConfig: {emissionDuration: 50, maxParticles: 100, bursts: [{time: 0, count: 3}]},
          particleConfig: {
            lifeTime: {value: 200},
            speed: {keys: [{lifePercent: 0, value: 40}]},
            trail: {duration: 200},
          },
        },
      },
    ],
  };
  const restored = config.parseProject(config.stringify(project), defaultProject());
  assert.deepEqual(restored, project);
  let collisions = 0,
    enters = 0;
  const emitter = new ParticleEmitter({addChild() {}, removeChild() {}}, view, restored.config, {
    ...runtimeOptions(restored.options, view),
    autoUpdate: false,
    seed: 1,
    onParticleCollision: () => collisions++,
    onParticleTrigger: (e) => {
      if (e.type === 'enter') enters++;
    },
  });
  for (let i = 0; i < 10; i++) emitter.update(1000 / 60);
  assert.ok(collisions > 0);
  assert.ok(enters > 0);
  assert.equal(emitter.getSubEmitterDiagnostics().particles, 3);
  assert.ok(emitter.getTrails().length > 0);
  assert.ok(emitter.getTrails().some((t) => t.source));
  emitter.destroy();
});

test('physics controls select World and create a floor; invalid world edits preserve undo state', () => {
  const {store, actions} = commands();
  actions.particle({collision: {radius: 2}});
  assert.equal(store.getState().project.options.simulationSpace, 'world');
  assert.equal(store.getState().project.options.collisionPlanes.length, 1);
  const valid = store.getState().project;
  actions.options({...valid.options, collisionPlanes: [{point: {x: 0, y: 0}, normal: {x: 0, y: 0}}]});
  assert.equal(store.getState().project, valid);
  actions.undo();
  assert.equal(store.getState().project.config.particleConfig.collision, undefined);
  actions.redo();
  assert.equal(store.getState().project, valid);
});

test('distance emission measures source motion, and rate curves and cycles run deterministically', () => {
  let source = {x: 0, y: 0};
  const c = {emitterConfig: {emissionPerDistance: 1}, particleConfig: {lifeTime: {value: 1000}}};
  const emitter = new ParticleEmitter({addChild() {}, removeChild() {}}, view, c, {
    simulationSpace: 'world',
    sourceTransform: () => source,
    autoUpdate: false,
    seed: 1,
  });
  emitter.update(10);
  source = {x: 10, y: 0};
  emitter.update(10);
  assert.equal(emitter.getParticlesCount(), 10);
  emitter.destroy();
  const rate = new ParticleEmitter(
    {addChild() {}, removeChild() {}},
    view,
    {
      emitterConfig: {
        emissionRate: {
          keys: [
            {time: 0, value: 20},
            {time: 100, value: 20},
          ],
        },
        emissionDuration: 100,
        emissionCycles: 2,
      },
      particleConfig: {lifeTime: {value: 1000}},
    },
    {autoUpdate: false, seed: 2},
  );
  rate.update(200);
  assert.equal(rate.getParticlesCount(), 4);
  rate.destroy();
});

test('each child trigger form starts with a valid finite template', () => {
  const variants = worldFields.children.item.variants;
  for (const [trigger, schema] of Object.entries(variants)) {
    const c = {emitterConfig: {spawnInterval: 100}, particleConfig: {lifeTime: {value: 1000}}};
    const options = {
      simulationSpace: 'world',
      triggerAreas: [{id: 'area', shape: {type: 'circle', radius: 30}}],
      children: [structuredClone(schema.initial)],
    };
    assert.doesNotThrow(() => config.validate(c, options), trigger);
  }
});
