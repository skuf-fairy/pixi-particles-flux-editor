import type {ParticleEmitterConfig} from 'particle-flux';

export interface TextureAsset {
  id: string;
  name: string;
  url: string;
}
export interface SceneSettings {
  background: string;
  grid: boolean;
  guides: boolean;
  followPointer: boolean;
  pointerTarget: string;
  blend: 'normal' | 'add' | 'screen';
  zoom: number;
  timeScale: number;
  seed: number;
  bloom: boolean;
}
export interface Project {
  version: 3;
  name: string;
  config: ParticleEmitterConfig;
  options?: import('./runtimeOptions').ProjectOptions;
  textures: TextureAsset[];
  scene: SceneSettings;
}
export interface Preset {
  id: string;
  name: string;
  description: string;
  color: string;
  project: Project;
  category: string;
  features: {label: string; description: string}[];
}
export type InspectorTab = 'emitter' | 'particle' | 'shape' | 'texture' | 'scene' | 'motion' | 'world';
export interface EditorState {
  project: Project;
  playing: boolean;
  tab: InspectorTab;
  modal: 'config' | null;
  notice: string;
  error: string;
  canUndo: boolean;
  canRedo: boolean;
  storage: boolean;
}
