export const ruHelp: Record<string, string> = {
  'Controls when the emitter creates waves of particles. A wave is one group of particle creation attempts.':
    'Определяет, когда эмиттер создаёт волны частиц. Волна — это группа попыток создания частиц.',
  'Controls the number of particles attempted per wave, their spawn probability, and the maximum number alive at once.':
    'Задаёт число попыток рождения в каждой волне, вероятность рождения и максимальное число живых частиц.',
  'Fixed interval emits waves at a constant rate. Random interval chooses a new delay between waves. Manual emits only when you press Burst or call emitWave().':
    'Фиксированный интервал создаёт волны регулярно. Случайный выбирает новую задержку между волнами. Ручной режим создаёт волну по кнопке «Выброс» или вызову emitWave().',
  'Time between particle waves, in milliseconds. Smaller values emit more often: 100 ms gives 10 waves per second. Must be greater than zero.':
    'Время между волнами в миллисекундах. Меньшее значение даёт более частые волны: 100 мс — это 10 волн в секунду. Должно быть больше нуля.',
  'One bound of the random delay between waves, in milliseconds. A new delay is chosen for each wave; the two bounds may be entered in either order.':
    'Одна граница случайной задержки между волнами в миллисекундах. Задержка выбирается для каждой волны; границы можно вводить в любом порядке.',
  'The other bound of the random delay between waves, in milliseconds. Wider ranges make the emission rhythm less regular.':
    'Другая граница случайной задержки между волнами в миллисекундах. Широкий диапазон делает ритм эмиссии менее регулярным.',
  'Wait this many milliseconds after starting or restarting before the first scheduled wave. Burst still emits immediately during this delay.':
    'Задержка перед первой запланированной волной после запуска или перезапуска, в миллисекундах. Кнопка «Выброс» работает сразу даже во время задержки.',
  'Keeps scheduled emission running without a time limit. Turn off to set an emission duration. This does not make individual particles live forever.':
    'Продолжает эмиссию без ограничения времени. Выключите, чтобы задать длительность. Время жизни отдельных частиц при этом не меняется.',
  'How long scheduled emission runs, in milliseconds, after the initial delay. Existing particles keep moving until their lifetimes end. Zero disables scheduled waves; Burst still works.':
    'Длительность эмиссии после начальной задержки, в миллисекундах. Существующие частицы движутся до конца жизни. Ноль отключает запланированные волны; кнопка «Выброс» продолжает работать.',
  'Starts the emitter when it is created. When off, use Play to start scheduled emission or Burst to emit a wave manually. This setting is included in exported configurations.':
    'Запускает эмиттер при создании. Если выключено, используйте воспроизведение для запуска эмиссии или «Выброс» для ручной волны. Параметр включается в экспорт конфигурации.',
  'Number of particle creation attempts in each wave, including Burst. Spawn chance and the particle limit can reduce the number actually created. Zero creates no particles.':
    'Число попыток создания частиц в каждой волне, включая ручной выброс. Вероятность рождения и лимит частиц могут уменьшить результат. При нуле частицы не создаются.',
  'Probability that each particle creation attempt succeeds, from 0% to 100%. At 50%, roughly half of attempted particles are created; 0% prevents all creation.':
    'Вероятность успешного рождения каждой частицы от 0% до 100%. При 50% создаётся примерно половина частиц; 0% полностью отключает рождение.',
  'Removes the limit on particles alive at the same time. Long lifetimes and frequent waves can create a very large population.':
    'Снимает ограничение на одновременное число живых частиц. Долгое время жизни и частые волны могут создать очень много частиц.',
  'Maximum live particles. At capacity, Drop skips births and Replace oldest replaces the oldest particle. Zero prevents creation.':
    'Максимальное число живых частиц. При достижении лимита можно пропускать рождения или заменять старые частицы. Ноль запрещает создание.',
  'How long each particle lives, in milliseconds. At the end of its life it disappears and its view can be reused. Zero means the particle never becomes active.':
    'Время жизни каждой частицы в миллисекундах. В конце жизни частица исчезает, а её представление можно использовать повторно. При нуле частица не активируется.',
  'Fixed gives every particle the same lifetime. Random range samples a lifetime per particle. Infinite keeps particles alive until the effect is cleared or restarted; lifetime curves stay at 0%.':
    'Фиксированный режим задаёт одинаковое время жизни. Диапазон выбирает случайное время для каждой частицы. Бесконечный сохраняет частицы до очистки или перезапуска; кривые жизни остаются на 0%.',
  'One bound of the lifetime sampled for each new particle, in milliseconds. Shorter lifetimes reduce the number alive at once.':
    'Одна граница случайного времени жизни новой частицы в миллисекундах. Короткая жизнь уменьшает число одновременно живых частиц.',
  'The other bound of the sampled lifetime, in milliseconds. Different lifetimes make particles disappear at different moments.':
    'Другая граница случайного времени жизни в миллисекундах. Разное время жизни заставляет частицы исчезать в разные моменты.',
  'Initial movement direction. Angles use screen coordinates: 0° points right, 90° down, 180° left, and 270° up. Without this behavior, direction is random over a full circle.':
    'Начальное направление движения в экранных координатах: 0° — вправо, 90° — вниз, 180° — влево, 270° — вверх. Без этой настройки направление случайное по всему кругу.',
  'Fixed uses one angle; Range samples an angle at birth; Burst steps the angle within a wave; Shape derives direction from a Torus or Chain.':
    'Фиксированный режим использует один угол; диапазон выбирает угол при рождении; выброс меняет угол внутри волны; фигура определяет направление по кольцу или ломаной.',
  'Movement angle in degrees: 0° right, 90° down, 180° left, 270° up.':
    'Угол движения в градусах: 0° — вправо, 90° — вниз, 180° — влево, 270° — вверх.',
  'One bound of the randomly sampled direction, in degrees. For an upward cone, try 250° and 290°.':
    'Одна граница случайного направления в градусах. Для конуса вверх попробуйте 250° и 290°.',
  'The other bound of the randomly sampled direction, in degrees. A range from 0° to 360° spreads particles in all directions.':
    'Другая граница случайного направления в градусах. Диапазон от 0° до 360° распределяет частицы во все стороны.',
  'Direction of the first particle in a wave, in degrees.': 'Направление первой частицы в волне, в градусах.',
  'Angle added for each successive particle in a wave. For example, 12 particles with a 30° step form a full radial burst.':
    'Угол, добавляемый для каждой следующей частицы волны. Например, 12 частиц с шагом 30° образуют полный радиальный выброс.',
  'Aligns the particle view with its movement direction. The Rotation curve adds an offset to this angle.':
    'Ориентирует частицу по направлению движения. Кривая поворота добавляет смещение к этому углу.',
  'Movement speed over particle lifetime, in units per second. A value of 60 moves about 60 pixels per second at 100% zoom. Negative values reverse the authored direction.':
    'Скорость движения в течение жизни, в единицах в секунду. Значение 60 даёт около 60 пикселей в секунду при масштабе 100%. Отрицательные значения обращают направление.',
  'Transparency over lifetime: 0 is invisible and 1 is fully opaque. Start at 0, rise to 1, then return to 0 for a fade in and out.':
    'Непрозрачность за время жизни: 0 — невидимо, 1 — полностью непрозрачно. Переход от 0 к 1 и обратно даёт плавное появление и исчезновение.',
  'Rotation offset over particle lifetime, in degrees. This is an absolute angle curve, not angular velocity. When direction alignment is enabled, this offset is added to it.':
    'Смещение поворота за время жизни в градусах. Кривая задаёт абсолютный угол, а не угловую скорость. При ориентации по движению смещение добавляется к направлению.',
  'Vertical acceleration in units per second squared. Positive values accelerate down, negative values accelerate up. Independent of speed; a wave path overrides gravity.':
    'Вертикальное ускорение в единицах в секунду в квадрате. Положительные значения ускоряют вниз, отрицательные — вверх. Не зависит от скорости; волновая траектория переопределяет гравитацию.',
  'Size multiplier over particle lifetime. 1 uses the original texture size, 0.5 halves it, and 0 makes it invisible. Use separate axes to stretch the particle.':
    'Множитель размера за время жизни. 1 — исходный размер текстуры, 0,5 — половина, 0 — невидимо. Раздельные оси позволяют растянуть частицу.',
  'Edits horizontal and vertical scale with separate curves. Switching back to uniform scaling keeps the X-axis curve for both axes.':
    'Задаёт горизонтальный и вертикальный масштаб отдельными кривыми. При возврате к общему масштабу кривая X используется для обеих осей.',
  'Tints the particle texture over its lifetime. Multiple color keys interpolate between six-digit hex colors. White preserves the original texture color.':
    'Окрашивает текстуру за время жизни. Цветовые ключи интерполируются между шестизначными HEX-цветами. Белый сохраняет исходный цвет текстуры.',
  'Defines local vertical displacement as a function of distance x. The path is rotated into the initial movement direction and takes precedence over gravity.':
    'Задаёт локальное вертикальное смещение как функцию расстояния x. Траектория поворачивается по начальному направлению и имеет приоритет над гравитацией.',
  'Expression for the local path height, such as 35*sin(x/35). Use x for accumulated horizontal distance and math names such as sin, cos, PI and sqrt.':
    'Выражение высоты локальной траектории, например 35*sin(x/35). x — накопленное горизонтальное расстояние; доступны sin, cos, PI, sqrt и другие математические функции.',
  'Controls how values change between each pair of keyframes. Linear changes evenly; ease-in starts slowly; ease-out ends slowly. Easing applies separately to every segment.':
    'Определяет изменение значений между ключевыми кадрами. Линейное — равномерно, ускорение — медленный старт, замедление — медленный конец. Применяется отдельно к каждому сегменту.',
  'Samples a single blend factor at birth and uses it between two independently editable curves throughout the particle lifetime.':
    'Выбирает один коэффициент смешивания при рождении и использует его между двумя независимыми кривыми в течение всей жизни частицы.',
  'Easing interpolates each segment using the selected function. Hermite uses incoming/outgoing slopes in value units per normalized lifetime (0 to 1).':
    'Сглаживание интерполирует каждый сегмент выбранной функцией. Эрмит использует входящие и исходящие наклоны в единицах значения на нормализованное время жизни от 0 до 1.',
  'Samples one multiplier per particle for this numeric behavior. That multiplier scales the whole curve for the particle’s lifetime; it is not resampled every frame.':
    'Выбирает один множитель для каждой частицы. Он масштабирует всю кривую на протяжении жизни и не выбирается заново каждый кадр.',
  'One bound of the random curve multiplier. A range of 0.8 to 1.2 gives approximately 80% to 120% of the curve values.':
    'Одна граница случайного множителя кривой. Диапазон от 0,8 до 1,2 даёт примерно от 80% до 120% значений кривой.',
  'The other bound of the random curve multiplier. Use equal bounds for a constant multiplier or wider bounds for more variation.':
    'Другая граница случайного множителя кривой. Одинаковые границы дают постоянный множитель, широкий диапазон — больше разнообразия.',
  'Position in a particle’s lifetime, from 0% at birth to 100% at death. Each key needs a unique time. Values before the first key and after the last key stay constant.':
    'Положение во времени жизни частицы: от 0% при рождении до 100% при смерти. Время каждого ключа уникально. До первого и после последнего ключа значение постоянно.',
  'Value of this behavior at the key’s lifetime percentage. One key makes a constant value; multiple keys interpolate using the selected easing.':
    'Значение параметра в заданном проценте жизни. Один ключ даёт константу; несколько интерполируются с выбранным сглаживанием.',
  'Tint at this lifetime percentage. Use six-digit hexadecimal colors such as #ff8800 when interpolating between multiple keys.':
    'Цвет в заданном проценте жизни. Для интерполяции между ключами используйте шестизначные HEX-цвета, например #ff8800.',
  'The base spawn position. Shape coordinates are added to this origin. The preview draws coordinate (0, 0) at the canvas center.':
    'Базовая позиция рождения. К ней прибавляются координаты фигуры. В предпросмотре точка (0, 0) находится в центре холста.',
  'Horizontal emitter origin in pixels. Positive values move right, negative values left. Export preserves this exact coordinate.':
    'Горизонтальная позиция эмиттера в пикселях. Положительные значения — вправо, отрицательные — влево. Экспорт сохраняет точную координату.',
  'Vertical emitter origin in pixels. Positive values move down, negative values up. Export preserves this exact coordinate.':
    'Вертикальная позиция эмиттера в пикселях. Положительные значения — вниз, отрицательные — вверх. Экспорт сохраняет точную координату.',
  'Shows the origin marker and spawn shape outlines in the preview. Guides do not affect emission and are not part of the emitter configuration.':
    'Показывает начало координат и контуры фигур рождения в предпросмотре. Направляющие не влияют на эмиссию и не входят в конфигурацию эмиттера.',
  'Shows the origin marker and spawn shape outlines in the preview. Does not affect particle behavior.':
    'Показывает начало координат и контуры фигур рождения в предпросмотре. Не влияет на поведение частиц.',
  'Moves the selected pointer target in the preview: source, custom origin, moving obstacle, field or trigger area. Leaving the preview restores the saved position.':
    'Перемещает выбранную цель указателя: источник, своё начало координат, подвижное препятствие, поле или триггерную зону. При выходе из предпросмотра сохранённая позиция восстанавливается.',
  'Defines where particles appear relative to the origin. Multiple shapes are chosen with equal probability. Without a shape, particles spawn at the origin.':
    'Задаёт место появления частиц относительно начала координат. Несколько фигур выбираются с равной вероятностью. Без фигуры частицы рождаются в начале координат.',
  'All particles in a wave use the same sampled spawn position. When off, each particle samples its own position.':
    'Все частицы волны используют одну выбранную позицию рождения. Если выключено, каждая частица выбирает свою позицию.',
  'Point spawns at one coordinate. Rectangle fills an area. Torus samples a disk, ring or sector. Chain samples points along an open line through its vertices.':
    'Точка рождает частицы в одной координате. Прямоугольник заполняет площадь. Кольцо выбирает диск, кольцо или сектор. Ломаная выбирает точки вдоль незамкнутой линии через вершины.',
  'Horizontal shape offset from the emitter origin, in pixels. For a rectangle this positions its starting corner; for a torus it positions its center.':
    'Горизонтальное смещение фигуры от начала эмиттера в пикселях. Для прямоугольника задаёт начальный угол, для кольца — центр.',
  'Vertical shape offset from the emitter origin, in pixels. Positive values move the shape down.':
    'Вертикальное смещение фигуры от начала эмиттера в пикселях. Положительные значения сдвигают вниз.',
  'Width in scene units: rectangle width for spawn geometry, stroke width for trails.':
    'Ширина в единицах сцены: ширина прямоугольника для геометрии рождения или толщина линии для шлейфов.',
  'Height of the rectangular spawn area, in pixels. Particles are sampled across its interior.':
    'Высота прямоугольной области рождения в пикселях. Частицы выбирают позиции внутри неё.',
  'Outer edge of the torus spawn area, in pixels. Together with the inner radius it defines the ring thickness.':
    'Внешняя граница области рождения кольца в пикселях. Вместе с внутренним радиусом задаёт толщину кольца.',
  'Inner edge of the torus spawn area, in pixels. Zero fills a disk; a positive radius leaves a hole in the center.':
    'Внутренняя граница области рождения кольца в пикселях. Ноль заполняет диск; положительный радиус оставляет отверстие в центре.',
  'Starting angle of the torus sector, in degrees. Angles run clockwise in screen coordinates: 0° right, 90° down.':
    'Начальный угол сектора кольца в градусах. Углы идут по часовой стрелке: 0° — вправо, 90° — вниз.',
  'Ending angle of the torus sector, in degrees. Start 0° and end 360° make a complete circle; -90° to 0° selects the upper-right quarter.':
    'Конечный угол сектора кольца в градусах. От 0° до 360° — полный круг; от −90° до 0° — верхняя правая четверть.',
  'Normal uses standard transparency. Add combines light for bright sparks and glows. Screen also lightens overlapping particles. This renderer setting is saved in projects only.':
    'Обычный режим использует стандартную прозрачность. Сложение объединяет свет для ярких искр и свечения. Экран также осветляет перекрывающиеся частицы. Параметр сохраняется только в проектах.',
  'Canvas background color. Changes the preview scene without changing particle colors or the exported emitter configuration.':
    'Цвет фона холста. Меняет сцену предпросмотра, не затрагивая цвета частиц и экспортируемую конфигурацию.',
  'Shows a reference grid behind the particles. This is a preview-only aid.':
    'Показывает вспомогательную сетку за частицами. Используется только в предпросмотре.',
  'Adds a soft halo around bright particles. Affects rendering only and may increase GPU work; it does not change the emitter configuration.':
    'Добавляет мягкий ореол вокруг ярких частиц. Влияет только на отрисовку и может увеличить нагрузку на видеокарту; конфигурацию эмиттера не меняет.',
  'Magnifies the preview without changing particle coordinates, speed or size in exported emitter settings. 1× means 100%.':
    'Масштабирует предпросмотр без изменения координат, скорости и размера в экспортируемых настройках. 1× означает 100%.',
  'Controls how fast simulation time advances in the preview. 0.5× is half speed and 2× is double speed. Does not change the exported emitter configuration.':
    'Задаёт скорость времени симуляции в предпросмотре. 0,5× — половинная скорость, 2× — двойная. Не меняет экспортируемую конфигурацию.',
  'Controls the repeatable random sequence. The same seed, settings and simulation commands replay the same effect after Restart. Saved in projects, not in the emitter configuration.':
    'Управляет воспроизводимой случайной последовательностью. Одинаковые зерно, настройки и команды повторяют эффект после перезапуска. Сохраняется в проекте, но не в конфигурации эмиттера.',
  'Automatically saves the current project in this browser’s local storage. Turning this off removes the saved copy; export a complete project to keep a portable file.':
    'Автоматически сохраняет текущий проект в localStorage браузера. Выключение удаляет сохранённую копию; экспортируйте полный проект для переносимого файла.',
  'Chain vertex coordinate relative to the emitter origin, in pixels. Vertices are connected in order without closing the chain. Longer segments receive proportionally more particles.':
    'Координата вершины ломаной относительно начала эмиттера в пикселях. Вершины соединяются по порядку без замыкания. Более длинные сегменты получают пропорционально больше частиц.',
  'Manual effects emit with the Burst button. Auto start is preserved in the exported configuration.':
    'Ручные эффекты запускаются кнопкой «Выброс». Автозапуск сохраняется в экспортируемой конфигурации.',
  'Rate emission replaces interval waves. Cycles require a finite, positive duration. Distance emission uses the moving source in the World panel.':
    'Эмиссия по частоте заменяет интервальные волны. Циклам нужна конечная положительная длительность. Эмиссия по расстоянию использует подвижный источник на вкладке «Мир».',
  'Wave paths override gravity and cannot combine with velocity, forces, orbital motion or collisions. Motion settings use units per second.':
    'Волновые траектории переопределяют гравитацию и не совмещаются со скоростью, силами, орбитальным движением и столкновениями. Параметры движения задаются в единицах в секунду.',
  'Preview coordinates are relative to the canvas center. Exported coordinates keep these exact values.':
    'Координаты предпросмотра отсчитываются от центра холста. Экспорт сохраняет эти точные значения.',
  'Traversal supports a single Torus or Chain without group waves. Shape direction uses outward/inward for Torus and tangent/normal for Chain. Mask points support individual weights.':
    'Обход поддерживает одно кольцо или ломаную без групповых волн. Направление фигуры использует наружу/внутрь для кольца и касательную/нормаль для ломаной. Точки маски поддерживают индивидуальные веса.',
  'PNG, JPEG or WebP · up to 4 MB. Selected textures are embedded in project exports. Configuration exports contain emitter settings only.':
    'PNG, JPEG или WebP · до 4 МБ. Выбранные текстуры встраиваются в экспорт проекта. Экспорт конфигурации содержит только настройки эмиттера.',
  'Move across the preview. Moving obstacles need Motion → Linear in World. Leaving the preview restores the saved position.':
    'Двигайте указатель по предпросмотру. Для подвижных препятствий задайте «Движение → Линейное» на вкладке «Мир». При выходе сохранённая позиция восстанавливается.',
  'Fixed 60 Hz simulation. Restart replays the same random sequence for the same settings and commands.':
    'Симуляция с фиксированной частотой 60 Гц. Перезапуск повторяет случайную последовательность при одинаковых настройках и командах.',
  'Scene settings are preview-only. Use a project export to save textures, seed and scene alongside the emitter configuration.':
    'Настройки сцены используются только в предпросмотре. Экспорт проекта сохраняет текстуры, зерно и сцену вместе с конфигурацией эмиттера.',
  'Collisions require World simulation space and obstacles. Trails render automatically. Inherit velocity and lifetime by speed use the source transform, including Follow pointer.':
    'Столкновениям нужны мировое пространство симуляции и препятствия. Шлейфы отображаются автоматически. Наследование скорости и время жизни по скорости используют преобразование источника, включая следование за указателем.',
  'World settings are saved with the complete project. Sub emitters use the selected textures; enter/exit rules need an area ID. Custom space requires a custom transform.':
    'Настройки мира сохраняются в полном проекте. Дочерние эмиттеры используют выбранные текстуры; правилам входа/выхода нужен ID зоны. Пользовательскому пространству нужно своё преобразование.',
  'Apply validates before changing your effect. Complete project includes world settings and child effects. Infinite cycles use “Infinity”; import restores the numeric value.':
    'Перед применением эффект проходит проверку. Полный проект включает настройки мира и дочерние эффекты. Бесконечные циклы записываются как «Infinity»; импорт восстанавливает числовое значение.',
  'Smooth seeded acceleration. Strength is units/s²; frequency is cells/unit; scroll speed is cells/s.':
    'Плавное ускорение с фиксированным зерном. Сила — ед/с²; частота — ячеек/ед; скорость прокрутки — ячеек/с.',
  'Angular velocity is degrees/s; radial velocity is units/s. Positive radial velocity moves outward.':
    'Угловая скорость — градусы/с; радиальная — ед/с. Положительная радиальная скорость направлена наружу.',
  'Per-particle sine offsets. Frequency is cycles/s and phase is degrees; alpha is clamped to 0–1.':
    'Синусоидальные смещения для каждой частицы. Частота — циклы/с, фаза — градусы; непрозрачность ограничена диапазоном 0–1.',
  'Tint is sampled from resulting speed after acceleration and drag, replacing lifetime color.':
    'Цвет выбирается по итоговой скорости после ускорения и сопротивления, заменяя цвет по времени жизни.',
  'Scale factor from resulting speed, multiplied by the lifetime scale.':
    'Масштаб по итоговой скорости, умноженный на масштаб по времени жизни.',
  'Angle in degrees added to the particle rotation, sampled by resulting speed.':
    'Угол в градусах, добавляемый к повороту частицы в зависимости от итоговой скорости.',
  'Lifetime in milliseconds sampled once from source speed at birth; overrides Lifetime.':
    'Время жизни в миллисекундах выбирается один раз по скорости источника при рождении; заменяет обычное время жизни.',
  'Particles per second. Time-curve keys are milliseconds within each effect cycle. Replaces interval emission.':
    'Частиц в секунду. Ключи кривой времени задаются в миллисекундах внутри цикла эффекта. Заменяет интервальную эмиссию.',
  'Total cycles including the first; requires positive finite emission duration.':
    'Общее число циклов, включая первый; нужна положительная конечная длительность эмиссии.',
  'Each occurrence emits Count particles. Time and Interval use milliseconds; Probability applies to the whole burst.':
    'Каждый запуск создаёт указанное количество частиц. Время и интервал задаются в миллисекундах; вероятность применяется ко всему выбросу.',
  'Particles per world unit traveled by the source. Move the pointer with Follow pointer enabled.':
    'Число частиц на единицу пути источника в мире. Двигайте указатель при включённом следовании за ним.',
  'Local particles follow the source; World particles stay behind; Custom follows the custom transform.':
    'Локальные частицы следуют за источником; мировые остаются на месте; пользовательские следуют своему преобразованию.',
  'Requires World space. Radius is independent of sprite scale; restitution and friction range from 0 to 1.':
    'Требует мирового пространства. Радиус не зависит от масштаба спрайта; упругость и трение задаются от 0 до 1.',
  'Normal points into the allowed half-space. Coordinates are world units.':
    'Нормаль направлена в разрешённое полупространство. Координаты — в единицах мира.',
  'Named zones for enter/exit sub emitters. Swept detection includes crossings between frames.':
    'Именованные зоны для дочерних эмиттеров при входе/выходе. Непрерывное обнаружение учитывает пересечения между кадрами.',
  'Finite child effects triggered by death, collision, enter or exit. Uses the selected textures; requires World space.':
    'Конечные дочерние эффекты по смерти, столкновению, входу или выходу. Используют выбранные текстуры; требуют мирового пространства.',
  'History in world or simulation space. Duration is milliseconds. Width and color run from oldest point (0%) to head (100%).':
    'История в мировом пространстве или пространстве симуляции. Длительность — миллисекунды. Ширина и цвет идут от старейшей точки (0%) до головы (100%).',
};
