import {RadialField, VortexField, WindField} from 'particle-flux';
import type {
  ExtraOptions,
  ParticleEmitterConfig,
  Point2d,
  PointFieldOptions,
  SubEmitterRule,
  ViewFactory,
  ViewParticle,
  WindFieldOptions,
} from 'particle-flux';

export type FieldDefinition = ({type: 'wind'} & WindFieldOptions) | ({type: 'radial' | 'vortex'} & PointFieldOptions);
export type ChildEffect = Omit<SubEmitterRule, 'viewFactory' | 'config'> & {config: ParticleEmitterConfig};
export type ProjectOptions = Pick<
  ExtraOptions,
  | 'simulationSpace'
  | 'collisionPlanes'
  | 'collisionShapes'
  | 'triggerAreas'
  | 'trailBudgets'
  | 'subEmitterBudgets'
  | 'triggerBudgets'
  | 'maxCollisionShapes'
  | 'maxCollisionIterations'
  | 'maxMotionSteps'
  | 'maxPoolSize'
  | 'maxCatchUpWaves'
  | 'maxCatchUpParticles'
> & {
  sourceTransform?: Point2d;
  containerTransform?: Point2d;
  customTransform?: Point2d;
  fields?: FieldDefinition[];
  children?: ChildEffect[];
};

export function runtimeOptions(options: ProjectOptions = {}, viewFactory: ViewFactory<ViewParticle>): ExtraOptions {
  const {fields, children, sourceTransform, containerTransform, customTransform, ...rest} = options;
  return {
    ...rest,
    sourceTransform: sourceTransform ? () => sourceTransform : undefined,
    containerTransform: containerTransform ? () => containerTransform : undefined,
    customTransform: customTransform ? () => customTransform : undefined,
    forceFields: fields?.map(({type, ...field}) =>
      type === 'wind'
        ? new WindField(field as WindFieldOptions)
        : type === 'radial'
          ? new RadialField(field as PointFieldOptions)
          : new VortexField(field as PointFieldOptions),
    ),
    subEmitters: children?.map((rule) => ({...rule, viewFactory}) as SubEmitterRule),
  };
}
