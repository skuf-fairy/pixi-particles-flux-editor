export const ruCatalog: Record<string, string> = {
  'Firework blooms': 'Цветы фейерверка',
  'Box collider': 'Прямоугольное препятствие',
  'Chain spawn': 'Рождение на ломаной',
  'Color gradient': 'Цветовой градиент',
  'Color palette': 'Цветовая палитра',
  'Custom space': 'Своё пространство',
  'Death children': 'Дочерние эффекты при смерти',
  'Direction alignment': 'Ориентация по направлению',
  'Distance emission': 'Эмиссия по расстоянию',
  'Entry children': 'Дочерние эффекты при входе',
  'Exit children': 'Дочерние эффекты при выходе',
  'Grouped shapes': 'Групповые фигуры',
  'Hermite curves': 'Кривые Эрмита',
  'Impact children': 'Дочерние эффекты при ударе',
  'Inherited momentum': 'Наследование импульса',
  'Initial velocity': 'Начальная скорость',
  'Lifetime by speed': 'Время жизни по скорости',
  'Lifetime rotation': 'Поворот за время жизни',
  'Manual wave': 'Ручная волна',
  'Moving collider': 'Подвижное препятствие',
  'Opacity curve': 'Кривая непрозрачности',
  'Orbital motion': 'Орбитальное движение',
  'Paired curves': 'Парные кривые',
  'Point spawn': 'Рождение в точке',
  'Radial field': 'Радиальное поле',
  'Random intervals': 'Случайные интервалы',
  'Rate emission': 'Эмиссия по частоте',
  'Rate envelope': 'Огибающая частоты',
  'Rectangle spawn': 'Рождение в прямоугольнике',
  'Replace oldest': 'Замена старых',
  'Ring sector': 'Сектор кольца',
  'Scale curve': 'Кривая масштаба',
  'Seeded noise': 'Шум с фиксированным зерном',
  'Separate X/Y scale': 'Раздельный масштаб X/Y',
  'Shape direction': 'Направление по фигуре',
  'Speed curve': 'Кривая скорости',
  'Speed limit': 'Ограничение скорости',
  'Start delay': 'Задержка запуска',
  'Stepped direction': 'Пошаговое направление',
  'Time traversal': 'Обход по времени',
  'Timed bursts': 'Выбросы по расписанию',
  'Torus spawn': 'Рождение в кольце',
  'Trigger zones': 'Триггерные зоны',
  'Velocity curves': 'Кривые скорости',
  'Vortex field': 'Вихревое поле',
  'Wave emission': 'Волновая эмиссия',
  'Wave path': 'Волновая траектория',
  'Wave traversal': 'Обход по волнам',
  'Weighted mask': 'Маска с весами',
  'Wind field': 'Поле ветра',
  Interactive: 'Интерактивный',
  Trails: 'Шлейфы',
  Drag: 'Сопротивление',
  Spin: 'Вращение',
  Collisions: 'Столкновения',
  Oscillation: 'Колебания',
  'acceleration: X/Y acceleration accumulated into physical velocity.':
    'acceleration: ускорение X/Y, накапливаемое в физической скорости.',
  'alpha: animate opacity over particle lifetime.': 'alpha: анимация непрозрачности за время жизни частицы.',
  'bursts: scheduled particle counts with optional repeats and probability.':
    'bursts: выбросы заданного числа частиц по расписанию с повторами и вероятностью.',
  'children.trigger = collision: an impact starts a child effect.':
    'children.trigger = collision: удар запускает дочерний эффект.',
  'children.trigger = death: a finite child effect starts when a particle dies.':
    'children.trigger = death: при смерти частицы запускается конечный дочерний эффект.',
  'children.trigger = enter: entering the named trigger area starts a child effect.':
    'children.trigger = enter: вход в именованную триггерную зону запускает дочерний эффект.',
  'children.trigger = exit: leaving the named trigger area starts a child effect.':
    'children.trigger = exit: выход из именованной триггерной зоны запускает дочерний эффект.',
  'collision: bounce response against world surfaces.': 'collision: отскок при столкновении с поверхностями мира.',
  'collision: kill response against world surfaces.': 'collision: удаление при столкновении с поверхностями мира.',
  'collisionPlanes: infinite surfaces with restitution and friction.':
    'collisionPlanes: бесконечные поверхности с упругостью и трением.',
  'collisionShapes.motion = linear: a collider whose position can change between updates.':
    'collisionShapes.motion = linear: препятствие, способное менять позицию между шагами.',
  'collisionShapes.type = aabb: an axis-aligned box surface.':
    'collisionShapes.type = aabb: прямоугольная поверхность, выровненная по осям.',
  'color.keys: tint over lifetime, optionally blended between two gradients.':
    'color.keys: цвет за время жизни с возможным смешиванием двух градиентов.',
  'color.min / color.max: choose a birth tint between RGB endpoints.':
    'color.min / color.max: выбор начального цвета между границами RGB.',
  'color: randomly choose a palette color at birth.': 'color: случайный выбор цвета палитры при рождении.',
  'colorBySpeed: tint follows resulting particle speed.': 'colorBySpeed: цвет зависит от итоговой скорости частицы.',
  'direction.fromShape = inward: derive birth direction from the geometry.':
    'direction.fromShape = inward: начальное направление внутрь фигуры.',
  'direction.fromShape = normal: derive birth direction from the geometry.':
    'direction.fromShape = normal: начальное направление по нормали к фигуре.',
  'direction.fromShape = outward: derive birth direction from the geometry.':
    'direction.fromShape = outward: начальное направление наружу от фигуры.',
  'direction.fromShape = tangent: derive birth direction from the geometry.':
    'direction.fromShape = tangent: начальное направление по касательной к фигуре.',
  'direction.isRotateByDirection: align the sprite with its movement direction.':
    'direction.isRotateByDirection: ориентация спрайта по направлению движения.',
  'direction.startAngle / deltaAngle: step the angle for each particle within a wave.':
    'direction.startAngle / deltaAngle: пошаговое изменение угла каждой частицы внутри волны.',
  'drag: Damp the resulting velocity over time.': 'drag: постепенное уменьшение итоговой скорости.',
  'easing: nonlinear interpolation between lifetime keys.':
    'easing: нелинейная интерполяция между ключами времени жизни.',
  'emissionCycles / emissionDuration: repeat the emission schedule.':
    'emissionCycles / emissionDuration: повторение расписания эмиссии.',
  'emissionPerDistance: births per unit of source travel. Move the pointer across the preview.':
    'emissionPerDistance: число рождений на единицу пути источника. Двигайте указатель по предпросмотру.',
  'emissionRate: particles per second, constant or a curve with millisecond time keys.':
    'emissionRate: частиц в секунду — константа или кривая с ключами времени в миллисекундах.',
  'fields.type = radial: a force field with a radius and configurable falloff.':
    'fields.type = radial: радиальное силовое поле с радиусом и настраиваемым затуханием.',
  'fields.type = vortex: a force field with a radius and configurable falloff.':
    'fields.type = vortex: вихревое силовое поле с радиусом и настраиваемым затуханием.',
  'fields.type = wind: a force field with a radius and configurable falloff.':
    'fields.type = wind: поле ветра с радиусом и настраиваемым затуханием.',
  'gravity: Vertical acceleration over lifetime.': 'gravity: вертикальное ускорение за время жизни.',
  'inheritVelocity: Add source velocity at birth.': 'inheritVelocity: добавление скорости источника при рождении.',
  'initialVelocity: Physical velocity added once at birth.':
    'initialVelocity: физическая скорость, добавляемая один раз при рождении.',
  'interpolation = hermite: shape numeric transitions with inTangent and outTangent.':
    'interpolation = hermite: форма числовых переходов задаётся inTangent и outTangent.',
  'lifeTimeBySpeed: lifetime is chosen from the source speed at birth.':
    'lifeTimeBySpeed: время жизни выбирается по скорости источника при рождении.',
  'maxSpeed: Clamp the resulting velocity magnitude.': 'maxSpeed: ограничение величины итоговой скорости.',
  'noise: smooth spatial and temporal acceleration with a repeatable seed.':
    'noise: плавное пространственное и временное ускорение с воспроизводимым зерном.',
  'orbital: angular and radial velocities around a center.': 'orbital: угловая и радиальная скорости вокруг центра.',
  'oscillation: independent sine waves modulate velocity or opacity.':
    'oscillation: независимые синусоиды меняют скорость или непрозрачность.',
  'overflow = replaceOldest: when maxParticles is reached, new births replace old particles.':
    'overflow = replaceOldest: при достижении maxParticles новые частицы заменяют старые.',
  'particleSpawnChance: independent probability for every attempted birth.':
    'particleSpawnChance: независимая вероятность каждой попытки рождения.',
  'particlesPerWave: emit one wave on load or restart. Use Burst to emit another wave.':
    'particlesPerWave: одна волна при загрузке или перезапуске. Кнопка «Выброс» создаёт следующую волну.',
  'path: sinusoidal movement defined by amplitude, wavelength and phase.':
    'path: синусоидальное движение с заданной амплитудой, длиной волны и фазой.',
  'randomBetween: each birth keeps a sampled blend between two curves.':
    'randomBetween: каждая частица сохраняет выбранную при рождении смесь двух кривых.',
  'rotation: animate angular offset over particle lifetime.': 'rotation: анимация смещения угла за время жизни.',
  'rotationBySpeed: rotation follows resulting particle speed.':
    'rotationBySpeed: поворот зависит от итоговой скорости частицы.',
  'rotationSpeed: Degrees per second, constant or sampled at birth.':
    'rotationSpeed: градусов в секунду — константа или случайное значение при рождении.',
  'scale.x / scale.y: animate each dimension independently.':
    'scale.x / scale.y: независимая анимация масштаба по каждой оси.',
  'scale: animate particle size over lifetime.': 'scale: анимация размера частицы за время жизни.',
  'scaleBySpeed: stretch follows resulting particle speed.':
    'scaleBySpeed: растяжение зависит от итоговой скорости частицы.',
  'simulationSpace = custom: existing particles follow customTransform. Move the pointer.':
    'simulationSpace = custom: существующие частицы следуют customTransform. Двигайте указатель.',
  'simulationSpeed: scale the emitter simulation clock.': 'simulationSpeed: масштаб времени симуляции эмиттера.',
  'spawnInterval / particlesPerWave: emit groups at fixed or randomly sampled intervals.':
    'spawnInterval / particlesPerWave: создание групп с фиксированными или случайными интервалами.',
  'spawnShape.isGroupWave: emit from every geometry in each wave.':
    'spawnShape.isGroupWave: каждая волна создаёт частицы из каждой фигуры.',
  'spawnShape.shape.type = Chain: source geometry.': 'spawnShape.shape.type = Chain: геометрия источника — ломаная.',
  'spawnShape.shape.type = Mask: discrete points sampled by weight.':
    'spawnShape.shape.type = Mask: дискретные точки, выбираемые по весу.',
  'spawnShape.shape.type = Point: source geometry.': 'spawnShape.shape.type = Point: геометрия источника — точка.',
  'spawnShape.shape.type = Rectangle: source geometry.':
    'spawnShape.shape.type = Rectangle: геометрия источника — прямоугольник.',
  'spawnShape.shape.type = Torus: source geometry.': 'spawnShape.shape.type = Torus: геометрия источника — кольцо.',
  'spawnShape.traversal: birth positions are distributed within each wave.':
    'spawnShape.traversal: позиции рождения распределяются внутри каждой волны.',
  'spawnShape.traversal: the birth point moves over time.':
    'spawnShape.traversal: точка рождения движется со временем.',
  'speed: animate movement speed over particle lifetime, in units per second.':
    'speed: анимация скорости движения за время жизни, в единицах в секунду.',
  'startAngle / endAngle: restrict the torus to an arc.': 'startAngle / endAngle: ограничение кольца дугой.',
  'startDelay: postpone the first scheduled emission after restart.':
    'startDelay: задержка первой запланированной эмиссии после перезапуска.',
  'trail: bounded particle history with duration, width, sampling and persistence controls.':
    'trail: ограниченная история частицы с настройками длительности, ширины, выборки и сохранения.',
  'triggerAreas: observe entry and exit across circle or box boundaries.':
    'triggerAreas: отслеживание входа и выхода через границы круга или прямоугольника.',
  'velocity: Prescribed X/Y velocity over particle lifetime.': 'velocity: заданная скорость X/Y за время жизни.',
  'Move the pointer across the canvas to control custom.':
    'Двигайте указатель по холсту для управления своей системой координат.',
  'Move the pointer across the canvas to control field:0.':
    'Двигайте указатель по холсту для управления первым силовым полем.',
  'Move the pointer across the canvas to control obstacle:0.':
    'Двигайте указатель по холсту для управления первым препятствием.',
  'Move the pointer across the canvas to control source.':
    'Двигайте указатель по холсту для управления источником частиц.',
};
