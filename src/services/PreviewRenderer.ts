import {Application, Assets, Container, Graphics, Sprite, Texture} from 'pixi.js';

import {ParticleEmitter, RadialField, VortexField, WindField} from 'particle-flux';
import type {SpawnShape} from 'particle-flux';
import type {AdvancedBloomFilter} from 'pixi-filters';

import {runtimeOptions} from '../domain/runtimeOptions';
import type {Project} from '../domain/types';
import {EditorStore, PreviewStore} from '../stores/EditorStore';

/** Owns all renderer resources and drives Flux with one fixed-step Pixi ticker. */
export class PreviewRenderer {
  private app?: Application;
  private world = new Container();
  private particles = new Container();
  private guides = new Graphics();
  private worldGuides = new Graphics();
  private trails = new Graphics();
  private emitter?: ParticleEmitter<Sprite>;
  private filter?: AdvancedBloomFilter;
  private unsubscribe?: () => void;
  private resize?: ResizeObserver;
  private disposed = false;
  private revision = 0;
  private elapsed = 0;
  private accumulator = 0;
  private reportTime = 0;
  private textures: Texture[] = [];
  private last?: Project;
  private pointer?: {x: number; y: number};
  constructor(
    private editor: EditorStore,
    private stats: PreviewStore,
  ) {}
  async mount(host: HTMLElement): Promise<void> {
    const app = new Application();
    try {
      await app.init({
        resizeTo: host,
        backgroundAlpha: 0,
        antialias: true,
        autoDensity: true,
        resolution: Math.min(window.devicePixelRatio || 1, 2),
        preference: 'webgl',
      });
      if (this.disposed) {
        app.destroy(true);
        return;
      }
      this.app = app;
      host.appendChild(app.canvas);
      app.canvas.setAttribute('aria-label', 'Live particle preview');
      this.world.addChild(this.trails, this.particles, this.guides, this.worldGuides);
      app.stage.addChild(this.world);
      this.resize = new ResizeObserver(() => this.layout());
      this.resize.observe(host);
      host.addEventListener('pointermove', this.onPointerMove);
      host.addEventListener('pointerleave', this.onPointerLeave);
      this.unsubscribe = this.editor.subscribe(() => {
        void this.sync();
      });
      app.ticker.add((ticker) => {
        const {playing, project} = this.editor.getState();
        if (playing && this.emitter) {
          this.accumulator += Math.min(ticker.deltaMS, 100) * project.scene.timeScale;
          for (let i = 0; i < 24 && this.accumulator >= 1000 / 60; i++) {
            try {
              this.emitter.update(1000 / 60);
            } catch (error) {
              this.editor.patch({
                playing: false,
                error: `Simulation: ${error instanceof Error ? error.message : String(error)}`,
              });
              break;
            }
            this.elapsed += 1000 / 60;
            this.accumulator -= 1000 / 60;
          }
        }
        this.drawTrails();
        this.reportTime += ticker.deltaMS;
        if (this.reportTime >= 150) {
          this.reportTime = 0;
          this.report(ticker.FPS);
        }
      });
      await this.sync();
      this.stats.patch({ready: true});
    } catch (error) {
      if (!this.disposed)
        this.editor.patch({error: `Preview: ${error instanceof Error ? error.message : String(error)}`});
    }
  }
  private async sync(): Promise<void> {
    const project = this.editor.getState().project;
    if (this.last === project || !this.app || this.disposed) return;
    if (!project.scene.followPointer) this.pointer = undefined;
    const previous = this.last;
    const rebuild =
      !previous ||
      previous.config !== project.config ||
      previous.options !== project.options ||
      previous.textures !== project.textures ||
      previous.scene.seed !== project.scene.seed ||
      previous.scene.pointerTarget !== project.scene.pointerTarget;
    const revision = ++this.revision;
    if (rebuild) {
      try {
        const textures = await Promise.all(project.textures.map((t) => Assets.load<Texture>(t.url)));
        if (this.disposed || revision !== this.revision) return;
        this.textures = textures;
        const options = this.createOptions(project);
        const previousEmitter = this.emitter;
        this.emitter = undefined;
        previousEmitter?.destroy();
        this.particles.removeChildren().forEach((child) => child.destroy());
        this.emitter = new ParticleEmitter<Sprite>(
          {
            addChild: (sprite) => {
              this.particles.addChild(sprite);
            },
            removeChild: (sprite) => {
              this.particles.removeChild(sprite);
              sprite.destroy();
            },
          },
          this.textures.map((texture) => () => {
            const sprite = new Sprite(texture);
            sprite.anchor.set(0.5);
            return sprite;
          }),
          project.config,
          {...options, autoUpdate: false, seed: project.scene.seed},
        );
        if (
          project.config.emitterConfig.spawnInterval === undefined &&
          project.config.emitterConfig.emissionRate === undefined &&
          !project.config.emitterConfig.bursts?.length &&
          !project.config.emitterConfig.emissionPerDistance &&
          project.config.emitterConfig.autoStart !== false
        )
          this.emitter.emitWave();
        this.elapsed = 0;
        this.accumulator = 0;
      } catch (error) {
        if (this.disposed || revision !== this.revision) return;
        this.last = project;
        this.editor.patch({error: `Preview: ${error instanceof Error ? error.message : String(error)}`});
      }
    }
    this.last = project;
    if (!project.scene.followPointer) this.pointer = undefined;

    this.particles.blendMode = project.scene.blend;
    this.trails.blendMode = project.scene.blend;
    if (project.scene.bloom && !this.filter) {
      try {
        const {AdvancedBloomFilter} = await import('pixi-filters');
        if (this.disposed || revision !== this.revision) return;
        this.filter = new AdvancedBloomFilter({threshold: 0.3, bloomScale: 0.8, brightness: 1, blur: 4, quality: 4});
      } catch (error) {
        if (!this.disposed && revision === this.revision)
          this.editor.patch({error: `Bloom: ${error instanceof Error ? error.message : String(error)}`});
      }
    }
    this.particles.filters = project.scene.bloom && this.filter ? [this.filter] : [];
    this.layout();
  }
  private layout(): void {
    if (!this.app) return;
    const {scene} = this.editor.getState().project;
    this.world.position.set(this.app.screen.width / 2, this.app.screen.height / 2);
    this.world.scale.set(scene.zoom);
    this.drawGuides();
  }
  private drawGuides(): void {
    const {config, scene, options} = this.editor.getState().project;
    this.guides.clear();
    this.guides.visible = scene.guides;
    const pos = config.particleConfig.spawnPosition || {x: 0, y: 0};
    const source = this.livePoint(options?.sourceTransform || {x: 0, y: 0}, 'source');
    const container = options?.containerTransform || {x: 0, y: 0};
    this.guides.position.set(pos.x + source.x - container.x, pos.y + source.y - container.y);
    this.drawWorldGuides();
    this.guides
      .moveTo(-9, 0)
      .lineTo(9, 0)
      .moveTo(0, -9)
      .lineTo(0, 9)
      .stroke({width: 1 / scene.zoom, color: 0xb6a5ed, alpha: 0.75});
    const shape = config.particleConfig.spawnShape?.shape;
    if (shape) (Array.isArray(shape) ? shape : [shape]).forEach((s) => this.drawShape(s));
  }
  private drawShape(shape: SpawnShape): void {
    if (shape.type === 'Point') this.guides.circle(shape.x, shape.y, 3);
    if (shape.type === 'Rectangle') this.guides.rect(shape.x, shape.y, shape.width, shape.height);
    if (shape.type === 'Torus') {
      const start = ((shape.startAngle ?? 0) * Math.PI) / 180,
        end = ((shape.endAngle ?? 360) * Math.PI) / 180;
      this.guides
        .moveTo(shape.x + Math.cos(start) * shape.outerRadius, shape.y + Math.sin(start) * shape.outerRadius)
        .arc(shape.x, shape.y, shape.outerRadius, start, end);
      if (shape.innerRadius)
        this.guides
          .moveTo(shape.x + Math.cos(start) * shape.innerRadius, shape.y + Math.sin(start) * shape.innerRadius)
          .arc(shape.x, shape.y, shape.innerRadius, start, end);
    }
    if (shape.type === 'Mask')
      for (const point of shape.points)
        if (point.weight !== 0) this.guides.circle(shape.x + point.x, shape.y + point.y, 2);
    if (shape.type === 'Chain' && shape.chain.length)
      this.guides.poly(
        shape.chain.flatMap((p) => [p.x, p.y]),
        false,
      );
    this.guides.stroke({width: 1 / this.editor.getState().project.scene.zoom, color: 0xb6a5ed, alpha: 0.45});
  }
  private livePoint(base: {x: number; y: number}, target: string): {x: number; y: number} {
    const scene = this.editor.getState().project.scene;
    return scene.followPointer && scene.pointerTarget === target && this.pointer ? this.pointer : base;
  }
  private createOptions(project: Project) {
    const o = project.options;
    const factory = this.textures.map((texture) => () => {
      const sprite = new Sprite(texture);
      sprite.anchor.set(0.5);
      return sprite;
    });
    const options = runtimeOptions(o, factory);
    options.sourceTransform = () => this.livePoint(o?.sourceTransform || {x: 0, y: 0}, 'source');
    if (o?.customTransform) options.customTransform = () => this.livePoint(o.customTransform!, 'custom');
    options.collisionShapes = o?.collisionShapes?.map((shape, i) =>
      'motion' in shape && shape.motion === 'linear' && typeof shape.center !== 'function'
        ? {...shape, center: () => this.livePoint(shape.center as {x: number; y: number}, `obstacle:${i}`)}
        : shape,
    );
    options.triggerAreas = o?.triggerAreas?.map((area, i) => ({
      ...area,
      center: () =>
        this.livePoint((typeof area.center === 'function' ? area.center() : area.center) || {x: 0, y: 0}, `area:${i}`),
    }));
    options.forceFields = o?.fields?.map(({type, ...field}, i) => {
      const config = {
        ...field,
        center: () =>
          this.livePoint(
            (typeof field.center === 'function' ? field.center() : field.center) || {x: 0, y: 0},
            `field:${i}`,
          ),
      };
      return type === 'wind'
        ? new WindField(config as import('particle-flux').WindFieldOptions)
        : type === 'radial'
          ? new RadialField(config as import('particle-flux').PointFieldOptions)
          : new VortexField(config as import('particle-flux').PointFieldOptions);
    });
    return options;
  }
  private drawTrails(): void {
    this.trails.clear();
    const project = this.editor.getState().project;
    if (!project.config.particleConfig.trail && !project.options?.children?.some((c) => c.config.particleConfig.trail))
      return;
    const container = project.options?.containerTransform || {x: 0, y: 0};
    for (const trail of this.emitter?.getTrails() || []) {
      for (let i = 1; i < trail.points.length; i++) {
        const a = trail.points[i - 1],
          b = trail.points[i];
        this.trails
          .moveTo(a.x - container.x, a.y - container.y)
          .lineTo(b.x - container.x, b.y - container.y)
          .stroke({width: Math.max(0, (a.width + b.width) / 2), color: b.tint, alpha: (a.alpha + b.alpha) / 2});
      }
    }
  }
  private drawWorldGuides(): void {
    const {options: o, scene} = this.editor.getState().project;
    const g = this.worldGuides;
    g.clear();
    g.visible = scene.guides;
    const offset = o?.containerTransform || {x: 0, y: 0};
    g.position.set(-offset.x, -offset.y);
    for (const plane of o?.collisionPlanes || []) {
      const p = plane.point,
        n = plane.normal,
        length = Math.hypot(n.x, n.y);
      g.moveTo(p.x - (n.y / length) * 1000, p.y + (n.x / length) * 1000)
        .lineTo(p.x + (n.y / length) * 1000, p.y - (n.x / length) * 1000)
        .stroke({color: 0xf49b68, width: 1 / scene.zoom, alpha: plane.enabled === false ? 0.15 : 0.7});
    }
    for (const [i, shape] of (o?.collisionShapes || []).entries()) {
      const c =
        typeof shape.center === 'function'
          ? shape.center()
          : 'motion' in shape && shape.motion === 'linear'
            ? this.livePoint(shape.center, `obstacle:${i}`)
            : shape.center;
      if (typeof c === 'function') continue;
      if (shape.type === 'circle') g.circle(c.x, c.y, shape.radius);
      else
        g.rect(c.x - shape.halfExtents.x, c.y - shape.halfExtents.y, shape.halfExtents.x * 2, shape.halfExtents.y * 2);
      g.stroke({color: 0xf49b68, width: 1 / scene.zoom, alpha: shape.enabled === false ? 0.15 : 0.7});
    }
    for (const [i, area] of (o?.triggerAreas || []).entries()) {
      const c =
        typeof area.center === 'function' ? area.center() : this.livePoint(area.center || {x: 0, y: 0}, `area:${i}`);
      if (typeof c === 'function') continue;
      const source =
        area.space === 'simulation'
          ? o?.simulationSpace === 'world'
            ? {x: 0, y: 0}
            : o?.simulationSpace === 'custom'
              ? this.livePoint(o.customTransform || {x: 0, y: 0}, 'custom')
              : this.livePoint(o?.sourceTransform || {x: 0, y: 0}, 'source')
          : {x: 0, y: 0};
      const x = c.x + source.x,
        y = c.y + source.y;
      if (area.shape.type === 'circle') g.circle(x, y, area.shape.radius);
      else
        g.rect(
          x - area.shape.halfExtents.x,
          y - area.shape.halfExtents.y,
          area.shape.halfExtents.x * 2,
          area.shape.halfExtents.y * 2,
        );
      g.stroke({color: 0x35b9aa, width: 1 / scene.zoom, alpha: area.enabled === false ? 0.15 : 0.65});
    }
    for (const [i, field] of (o?.fields || []).entries()) {
      const c =
        typeof field.center === 'function'
          ? field.center()
          : this.livePoint(field.center || {x: 0, y: 0}, `field:${i}`);
      if (typeof c === 'function') continue;
      const source =
        field.space === 'simulation'
          ? o?.simulationSpace === 'world'
            ? {x: 0, y: 0}
            : o?.simulationSpace === 'custom'
              ? this.livePoint(o.customTransform || {x: 0, y: 0}, 'custom')
              : this.livePoint(o?.sourceTransform || {x: 0, y: 0}, 'source')
          : {x: 0, y: 0};
      if (field.radius && Number.isFinite(field.radius))
        g.circle(c.x + source.x, c.y + source.y, field.radius).stroke({
          color: 0x8c79e8,
          width: 1 / scene.zoom,
          alpha: 0.25,
        });
    }
  }
  private onPointerMove = (event: PointerEvent): void => {
    if (!this.app || !this.emitter || !this.editor.getState().project.scene.followPointer) return;
    const rect = this.app.canvas.getBoundingClientRect();
    const zoom = this.editor.getState().project.scene.zoom;
    this.pointer = {
      x: (event.clientX - rect.left - rect.width / 2) / zoom,
      y: (event.clientY - rect.top - rect.height / 2) / zoom,
    };

    this.drawGuides();
  };
  private onPointerLeave = (): void => {
    this.pointer = undefined;
    this.emitter?.teleport();
    this.emitter?.teleportColliders();
    this.drawGuides();
  };
  play(): void {
    if (this.emitter && !this.emitter.isPlaying()) this.emitter.play();
    this.editor.patch({playing: true});
  }
  pause(): void {
    this.editor.patch({playing: false});
  }
  restart(): void {
    this.emitter?.restart();
    const c = this.editor.getState().project.config.emitterConfig;
    if (c.spawnInterval === undefined && c.emissionRate === undefined && !c.bursts?.length && !c.emissionPerDistance)
      this.emitter?.emitWave();
    this.drawTrails();
    this.elapsed = 0;
    this.accumulator = 0;
    this.report();
  }
  burst(): void {
    this.emitter?.emitWave();
    this.report();
  }
  step(): void {
    this.pause();
    if (this.emitter && !this.emitter.isPlaying()) this.emitter.play();
    this.emitter?.update(1000 / 60);
    this.elapsed += 1000 / 60;
    this.drawTrails();
    this.report();
  }
  private report(fps = this.stats.getState().fps): void {
    this.stats.patch({
      fps: Math.round(fps),
      count: (this.emitter?.getParticlesCount() || 0) + (this.emitter?.getSubEmitterDiagnostics().particles || 0),
      elapsed: this.elapsed,
    });
  }
  destroy(): void {
    this.disposed = true;
    this.revision++;
    this.unsubscribe?.();
    this.resize?.disconnect();
    const host = this.app?.canvas.parentElement;
    host?.removeEventListener('pointermove', this.onPointerMove);
    host?.removeEventListener('pointerleave', this.onPointerLeave);
    this.emitter?.destroy();
    this.emitter = undefined;
    this.filter?.destroy();
    this.app?.destroy(true, {children: true});
    this.app = undefined;
    this.stats.patch({ready: false});
  }
}
