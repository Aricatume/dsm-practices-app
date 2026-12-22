/* DSM · Interface languages. Practice texts come from catalog.json (ru) + i18n/content.<lang>.json overlays. */
(function () {
  "use strict";
  const LANGS = [
    ["ru", "Русский"], ["en", "English"], ["uk", "Українська"], ["es", "Español"], ["fr", "Français"],
    ["de", "Deutsch"], ["it", "Italiano"], ["pt", "Português"], ["tr", "Türkçe"], ["th", "ไทย"],
    ["vi", "Tiếng Việt"], ["id", "Bahasa Indonesia"], ["zh", "中文"], ["ja", "日本語"], ["ko", "한국어"],
  ];

  const D = {};
  D.en = {
    brand: "Quiet Water",
    "intro.locating": "Finding where you are…",
    "intro.here": "You are here",
    "intro.approx": "approximately, by your time zone",
    "intro.skip": "Skip",
    "intro.breathe": "Breathe out. You have arrived.",
    "greet.morning": "Good morning", "greet.day": "Good day", "greet.evening": "Good evening", "greet.night": "Quiet night",
    "wx.clear": "clear sky", "wx.partly": "light clouds", "wx.cloudy": "overcast", "wx.fog": "mist", "wx.rain": "rain", "wx.storm": "storm", "wx.snow": "snow",
    "home.quick": "Quick practice", "home.program": "Program for now", "home.choose": "Choose a practice",
    "home.hint": "Stones are alive — touch, push, tap.",
    "nav.rhythm": "Rhythm", "nav.settings": "Settings", "nav.support": "Support", "nav.home": "Home", "nav.back": "Back",
    "choose.practices": "Practices", "choose.programs": "Programs", "choose.search": "Search…", "choose.all": "All",
    "choose.daily": "Every day", "choose.deep": "Deep", "choose.empty": "Nothing found",
    "cat.breath": "Breath", "cat.body": "Body", "cat.vision": "Vision", "cat.hearing": "Hearing", "cat.neuro": "Neuro", "cat.attention": "Attention", "cat.extra": "Extra", "cat.deep": "Deep layer",
    min: "min", sec: "s",
    "arrive.state": "How restless is your inner water right now?",
    "arrive.drag": "Move the stone along the water",
    "arrive.calm": "still", "arrive.restless": "stormy",
    "arrive.begin": "Begin", "arrive.steps": "Steps", "arrive.program": "Program path",
    "lvl.0": "Mirror-still", "lvl.1": "Very calm", "lvl.2": "Calm", "lvl.3": "Light ripples", "lvl.4": "Background noise", "lvl.5": "Noticeable", "lvl.6": "Tense", "lvl.7": "Restless", "lvl.8": "Overloaded", "lvl.9": "Storm", "lvl.10": "Hurricane",
    "br.in": "Inhale", "br.hold": "Hold", "br.out": "Exhale", "br.rest": "Rest", "br.hum": "Hum",
    "run.pause": "Pause", "run.resume": "Resume", "run.next": "Next", "run.end": "Finish", "run.eyes": "Eyes closed", "run.eyesOff": "Open eyes",
    "run.guide": "Guidance", "run.drift": "Tap the water each time you notice your mind drifted — and return.",
    "run.returns": "returns", "run.go": "Begin", "run.ready": "Read the step, then begin. The timer waits for you.",
    "run.phase": "Phase {n} of {m}", "run.eyesHint": "Screen dimmed — sound will guide you. Tap to open.",
    "run.ground": "Carried away? Ground", "run.boost": "Too faint? Deepen",
    "prog.step": "Step {n} of {m}", "prog.next": "Next step", "prog.pause": "Pause — progress is saved", "prog.done": "Step complete",
    "prog.onward": "Next, along the path", "prog.walk": "Step onto the stone, or wait: the path leads on by itself", "prog.stop": "Stop here · progress is kept", "pick.title": "Choose what answers", "pick.of": "{c} · {n} of {m}", "pick.touch": "touch a practice on the water", "pick.skip": "pass this one", "prog.custom": "Silence & intention",
    "fin.title": "And the water now?", "fin.friction": "Was there resistance?", "fin.save": "Keep the result",
    "fr.none": "None", "fr.tired": "Tired", "fr.rushed": "Rushed", "fr.distracted": "Distracted", "fr.stopped_early": "Stopped early",
    "done.title": "Noted", "done.calmer": "calmer by {n}", "done.same": "steady", "done.more": "+{n} — that happens; be gentle with yourself",
    "done.again": "Stay a little longer · 5 min", "done.next": "Next repeat window: {d}",
    "rh.title": "Your rhythm", "rh.sub": "How practices change your inner water. Stored only with you.",
    "rh.sessions": "practices", "rh.minutes": "minutes", "rh.shift": "avg shift", "rh.days": "calm days",
    "rh.wave": "Before → after", "rh.best": "What calms you best", "rh.history": "History", "rh.empty": "Your first practice will appear here.",
    "set.title": "Settings", "set.lang": "Language", "set.sound": "Breath cues", "set.ambience": "Nature sound",
    "set.weather": "Weather", "set.wx.auto": "Real (by location)", "set.intro": "Replay arrival from space",
    "set.locate": "Update my location", "set.export": "Export data", "set.reset": "Reset progress", "set.resetConfirm": "Reset all progress?",
    "set.privacy": "Location and weather are used only to paint your sky. Coordinates stay on this device; only a ~10 km rounded point is sent to Open-Meteo for the weather.",
    "set.storage": "Storage: {s}", "on": "On", "off": "Off",
    "sup.title": "Support the project", "sup.text": "No ads, no paywall. If it became a little quieter inside — you can thank the project in Tribute.", "sup.btn": "Thank via Tribute",
    "resume.text": "Continue «{t}»?", "resume.go": "Continue",
    "err.load": "Could not load the practices. Check the connection and try again.",
    "src.lang": "Guidance in this language is being prepared; showing {l}.",
  };
  D.ru = {
    brand: "Тихая вода",
    "intro.locating": "Ищу, где ты…",
    "intro.here": "Ты здесь",
    "intro.approx": "примерно, по часовому поясу",
    "intro.skip": "Пропустить",
    "intro.breathe": "Выдохни. Ты на месте.",
    "greet.morning": "Доброе утро", "greet.day": "Добрый день", "greet.evening": "Добрый вечер", "greet.night": "Тихой ночи",
    "wx.clear": "ясно", "wx.partly": "лёгкие облака", "wx.cloudy": "пасмурно", "wx.fog": "туман", "wx.rain": "дождь", "wx.storm": "гроза", "wx.snow": "снег",
    "home.quick": "Быстрая практика", "home.program": "Программа на сейчас", "home.choose": "Выбрать практику",
    "home.hint": "Камни живые — их можно трогать, толкать и нажимать.",
    "nav.rhythm": "Ритм", "nav.settings": "Настройки", "nav.support": "Поддержать", "nav.home": "Домой", "nav.back": "Назад",
    "choose.practices": "Практики", "choose.programs": "Программы", "choose.search": "Поиск…", "choose.all": "Все",
    "choose.daily": "Каждый день", "choose.deep": "Глубокие", "choose.empty": "Ничего не найдено",
    "cat.breath": "Дыхание", "cat.body": "Тело", "cat.vision": "Зрение", "cat.hearing": "Слух", "cat.neuro": "Нейрогимнастика", "cat.attention": "Внимание", "cat.extra": "Экстра", "cat.deep": "Глубокий слой",
    min: "мин", sec: "с",
    "arrive.state": "Насколько неспокойна твоя внутренняя вода сейчас?",
    "arrive.drag": "Передвинь камень по воде",
    "arrive.calm": "гладь", "arrive.restless": "шторм",
    "arrive.begin": "Начать", "arrive.steps": "Этапы", "arrive.program": "Маршрут программы",
    "lvl.0": "Зеркальная гладь", "lvl.1": "Очень спокойно", "lvl.2": "Спокойно", "lvl.3": "Лёгкая рябь", "lvl.4": "Фоновый шум", "lvl.5": "Заметно", "lvl.6": "Напряжение", "lvl.7": "Неспокойно", "lvl.8": "Перегруз", "lvl.9": "Шторм", "lvl.10": "Ураган",
    "br.in": "Вдох", "br.hold": "Задержка", "br.out": "Выдох", "br.rest": "Пауза", "br.hum": "Гудение",
    "run.pause": "Пауза", "run.resume": "Продолжить", "run.next": "Дальше", "run.end": "Завершить", "run.eyes": "Закрыть глаза", "run.eyesOff": "Открыть глаза",
    "run.guide": "Памятка", "run.drift": "Каждый раз, когда заметишь, что ум уплыл, — коснись воды и вернись.",
    "run.returns": "возвратов", "run.go": "Начать", "run.ready": "Прочитай шаг и начни. Таймер ждёт тебя.",
    "run.phase": "Фаза {n} из {m}", "run.eyesHint": "Экран приглушён — ведёт звук. Коснись, чтобы открыть.",
    "run.ground": "Уносит · заземлить", "run.boost": "Слабо · углубить",
    "prog.step": "Шаг {n} из {m}", "prog.next": "Следующий шаг", "prog.pause": "Пауза — прогресс сохранён", "prog.done": "Шаг завершён",
    "prog.onward": "Дальше по тропе", "prog.walk": "Шагни на камень или подожди: тропа поведёт сама", "prog.stop": "Остановиться здесь · путь сохранится", "pick.title": "Выбери, что откликается", "pick.of": "{c} · {n} из {m}", "pick.touch": "коснись практики на воде", "pick.skip": "пропустить эту", "prog.custom": "Тишина и намерение",
    "fin.title": "А как вода теперь?", "fin.friction": "Было ли сопротивление?", "fin.save": "Сохранить результат",
    "fr.none": "Нет", "fr.tired": "Устал", "fr.rushed": "Спешил", "fr.distracted": "Отвлекался", "fr.stopped_early": "Прервал",
    "done.title": "Зафиксировано", "done.calmer": "тише на {n}", "done.same": "ровно", "done.more": "+{n} — так бывает, будь бережен к себе",
    "done.again": "Побыть ещё · 5 мин", "done.next": "Следующее окно повтора: {d}",
    "rh.title": "Твой ритм", "rh.sub": "Как практики меняют твою внутреннюю воду. Данные хранятся только у тебя.",
    "rh.sessions": "практик", "rh.minutes": "минут", "rh.shift": "средний сдвиг", "rh.days": "спокойных дней",
    "rh.wave": "До → после", "rh.best": "Что лучше всего успокаивает тебя", "rh.history": "История", "rh.empty": "Здесь появится твоя первая практика.",
    "set.title": "Настройки", "set.lang": "Язык", "set.sound": "Звуковые сигналы дыхания", "set.ambience": "Звук природы",
    "set.weather": "Погода", "set.wx.auto": "Реальная (по геопозиции)", "set.intro": "Повторить прилёт из космоса",
    "set.locate": "Обновить геопозицию", "set.export": "Экспорт данных", "set.reset": "Сбросить прогресс", "set.resetConfirm": "Сбросить весь прогресс?",
    "set.privacy": "Геопозиция и погода нужны только чтобы нарисовать твоё небо. Координаты остаются на устройстве; в Open-Meteo уходит лишь точка, округлённая до ~10 км.",
    "set.storage": "Хранилище: {s}", on: "Вкл", off: "Выкл",
    "sup.title": "Поддержать проект", "sup.text": "Без рекламы и платного доступа. Если внутри стало чуть тише — можно поблагодарить проект в Tribute.", "sup.btn": "Поблагодарить в Tribute",
    "resume.text": "Продолжить «{t}»?", "resume.go": "Продолжить",
    "err.load": "Не удалось загрузить практики. Проверь соединение и попробуй снова.",
    "src.lang": "Инструкции на этом языке готовятся; показываю: {l}.",
  };
  D.uk = {
    brand: "Тиха вода", "intro.locating": "Шукаю, де ти…", "intro.here": "Ти тут", "intro.approx": "приблизно, за часовим поясом", "intro.skip": "Пропустити", "intro.breathe": "Видихни. Ти на місці.",
    "greet.morning": "Доброго ранку", "greet.day": "Доброго дня", "greet.evening": "Доброго вечора", "greet.night": "Тихої ночі",
    "wx.clear": "ясно", "wx.partly": "легкі хмари", "wx.cloudy": "похмуро", "wx.fog": "туман", "wx.rain": "дощ", "wx.storm": "гроза", "wx.snow": "сніг",
    "home.quick": "Швидка практика", "home.program": "Програма на зараз", "home.choose": "Обрати практику", "home.hint": "Камені живі — їх можна торкати, штовхати й натискати.",
    "nav.rhythm": "Ритм", "nav.settings": "Налаштування", "nav.support": "Підтримати", "nav.home": "Додому", "nav.back": "Назад",
    "choose.practices": "Практики", "choose.programs": "Програми", "choose.search": "Пошук…", "choose.all": "Усі", "choose.daily": "Щодня", "choose.deep": "Глибокі", "choose.empty": "Нічого не знайдено",
    "cat.breath": "Дихання", "cat.body": "Тіло", "cat.vision": "Зір", "cat.hearing": "Слух", "cat.neuro": "Нейрогімнастика", "cat.attention": "Увага", "cat.extra": "Екстра", "cat.deep": "Глибокий шар",
    min: "хв", sec: "с",
    "arrive.state": "Наскільки неспокійна твоя внутрішня вода зараз?", "arrive.drag": "Пересунь камінь по воді", "arrive.calm": "гладь", "arrive.restless": "шторм", "arrive.begin": "Почати", "arrive.steps": "Етапи", "arrive.program": "Маршрут програми",
    "lvl.0": "Дзеркальна гладь", "lvl.1": "Дуже спокійно", "lvl.2": "Спокійно", "lvl.3": "Легкі брижі", "lvl.4": "Фоновий шум", "lvl.5": "Помітно", "lvl.6": "Напруга", "lvl.7": "Неспокійно", "lvl.8": "Перевантаження", "lvl.9": "Шторм", "lvl.10": "Ураган",
    "br.in": "Вдих", "br.hold": "Затримка", "br.out": "Видих", "br.rest": "Пауза", "br.hum": "Гудіння",
    "run.pause": "Пауза", "run.resume": "Продовжити", "run.next": "Далі", "run.end": "Завершити", "run.eyes": "Заплющити очі", "run.eyesOff": "Розплющити очі", "run.guide": "Пам'ятка",
    "run.drift": "Щоразу, коли помітиш, що розум відплив, — торкнися води й повернися.", "run.returns": "повернень", "run.go": "Почати", "run.ready": "Прочитай крок і почни. Таймер чекає.",
    "run.phase": "Фаза {n} з {m}", "run.eyesHint": "Екран приглушено — веде звук. Торкнися, щоб відкрити.", "run.ground": "Відносить · заземлити", "run.boost": "Слабко · поглибити",
    "prog.step": "Крок {n} з {m}", "prog.next": "Наступний крок", "prog.pause": "Пауза — прогрес збережено", "prog.done": "Крок завершено", "prog.onward": "Далі стежкою", "prog.walk": "Ступи на камінь або зачекай: стежка поведе сама", "prog.stop": "Зупинитися тут · шлях збережеться", "pick.title": "Обери, що відгукується", "pick.of": "{c} · {n} з {m}", "pick.touch": "торкнися практики на воді", "pick.skip": "пропустити цю", "prog.custom": "Тиша й намір",
    "fin.title": "А як вода тепер?", "fin.friction": "Чи був опір?", "fin.save": "Зберегти результат",
    "fr.none": "Ні", "fr.tired": "Втома", "fr.rushed": "Поспіх", "fr.distracted": "Відволікався", "fr.stopped_early": "Перервав",
    "done.title": "Зафіксовано", "done.calmer": "тихіше на {n}", "done.same": "рівно", "done.more": "+{n} — так буває, будь дбайливим до себе", "done.again": "Побути ще · 5 хв", "done.next": "Наступне вікно повтору: {d}",
    "rh.title": "Твій ритм", "rh.sub": "Як практики змінюють твою внутрішню воду. Дані зберігаються лише в тебе.", "rh.sessions": "практик", "rh.minutes": "хвилин", "rh.shift": "середній зсув", "rh.days": "спокійних днів",
    "rh.wave": "До → після", "rh.best": "Що найкраще заспокоює тебе", "rh.history": "Історія", "rh.empty": "Тут з'явиться твоя перша практика.",
    "set.title": "Налаштування", "set.lang": "Мова", "set.sound": "Звукові сигнали дихання", "set.ambience": "Звук природи", "set.weather": "Погода", "set.wx.auto": "Справжня (за геопозицією)", "set.intro": "Повторити приліт з космосу",
    "set.locate": "Оновити геопозицію", "set.export": "Експорт даних", "set.reset": "Скинути прогрес", "set.resetConfirm": "Скинути весь прогрес?",
    "set.privacy": "Геопозиція й погода потрібні лише, щоб намалювати твоє небо. Координати лишаються на пристрої; до Open-Meteo йде лише точка, округлена до ~10 км.",
    "set.storage": "Сховище: {s}", on: "Увімк", off: "Вимк",
    "sup.title": "Підтримати проєкт", "sup.text": "Без реклами й платного доступу. Якщо всередині стало трохи тихіше — можна подякувати проєкту в Tribute.", "sup.btn": "Подякувати в Tribute",
    "resume.text": "Продовжити «{t}»?", "resume.go": "Продовжити", "err.load": "Не вдалося завантажити практики. Перевір з'єднання.", "src.lang": "Інструкції цією мовою готуються; показую: {l}.",
  };
  D.es = {
    brand: "Agua en calma", "intro.locating": "Buscando dónde estás…", "intro.here": "Estás aquí", "intro.approx": "aproximadamente, por tu zona horaria", "intro.skip": "Saltar", "intro.breathe": "Exhala. Has llegado.",
    "greet.morning": "Buenos días", "greet.day": "Buen día", "greet.evening": "Buenas tardes", "greet.night": "Noche tranquila",
    "wx.clear": "despejado", "wx.partly": "nubes ligeras", "wx.cloudy": "nublado", "wx.fog": "niebla", "wx.rain": "lluvia", "wx.storm": "tormenta", "wx.snow": "nieve",
    "home.quick": "Práctica rápida", "home.program": "Programa para ahora", "home.choose": "Elegir práctica", "home.hint": "Las piedras están vivas: tócalas, empújalas, púlsalas.",
    "nav.rhythm": "Ritmo", "nav.settings": "Ajustes", "nav.support": "Apoyar", "nav.home": "Inicio", "nav.back": "Atrás",
    "choose.practices": "Prácticas", "choose.programs": "Programas", "choose.search": "Buscar…", "choose.all": "Todas", "choose.daily": "Cada día", "choose.deep": "Profundos", "choose.empty": "Nada encontrado",
    "cat.breath": "Respiración", "cat.body": "Cuerpo", "cat.vision": "Visión", "cat.hearing": "Oído", "cat.neuro": "Neurogimnasia", "cat.attention": "Atención", "cat.extra": "Extra", "cat.deep": "Capa profunda",
    min: "min", sec: "s",
    "arrive.state": "¿Qué tan inquieta está tu agua interior ahora?", "arrive.drag": "Mueve la piedra sobre el agua", "arrive.calm": "quieta", "arrive.restless": "tormenta", "arrive.begin": "Empezar", "arrive.steps": "Fases", "arrive.program": "Ruta del programa",
    "lvl.0": "Espejo", "lvl.1": "Muy en calma", "lvl.2": "En calma", "lvl.3": "Leve oleaje", "lvl.4": "Ruido de fondo", "lvl.5": "Notable", "lvl.6": "Tensión", "lvl.7": "Inquieto", "lvl.8": "Saturado", "lvl.9": "Tormenta", "lvl.10": "Huracán",
    "br.in": "Inhala", "br.hold": "Retén", "br.out": "Exhala", "br.rest": "Pausa", "br.hum": "Zumbido",
    "run.pause": "Pausa", "run.resume": "Continuar", "run.next": "Siguiente", "run.end": "Terminar", "run.eyes": "Cerrar los ojos", "run.eyesOff": "Abrir los ojos", "run.guide": "Guía",
    "run.drift": "Cada vez que notes que la mente se fue, toca el agua y vuelve.", "run.returns": "regresos", "run.go": "Empezar", "run.ready": "Lee el paso y empieza. El temporizador te espera.",
    "run.phase": "Fase {n} de {m}", "run.eyesHint": "Pantalla atenuada: te guía el sonido. Toca para abrir.", "run.ground": "Me lleva · anclar", "run.boost": "Débil · profundizar",
    "prog.step": "Paso {n} de {m}", "prog.next": "Siguiente paso", "prog.pause": "Pausa: progreso guardado", "prog.done": "Paso completado", "prog.onward": "Sigue el sendero", "prog.walk": "Pisa la piedra o espera: el sendero sigue solo", "prog.stop": "Parar aquí · el camino se guarda", "pick.title": "Elige lo que resuena", "pick.of": "{c} · {n} de {m}", "pick.touch": "toca una práctica en el agua", "pick.skip": "saltar esta", "prog.custom": "Silencio e intención",
    "fin.title": "¿Y el agua ahora?", "fin.friction": "¿Hubo resistencia?", "fin.save": "Guardar resultado",
    "fr.none": "No", "fr.tired": "Cansancio", "fr.rushed": "Prisa", "fr.distracted": "Distracción", "fr.stopped_early": "Lo interrumpí",
    "done.title": "Anotado", "done.calmer": "{n} más en calma", "done.same": "estable", "done.more": "+{n}: pasa; sé amable contigo", "done.again": "Quedarse un poco más · 5 min", "done.next": "Próxima ventana de repaso: {d}",
    "rh.title": "Tu ritmo", "rh.sub": "Cómo las prácticas cambian tu agua interior. Los datos se quedan contigo.", "rh.sessions": "prácticas", "rh.minutes": "minutos", "rh.shift": "cambio medio", "rh.days": "días en calma",
    "rh.wave": "Antes → después", "rh.best": "Lo que más te calma", "rh.history": "Historial", "rh.empty": "Aquí aparecerá tu primera práctica.",
    "set.title": "Ajustes", "set.lang": "Idioma", "set.sound": "Señales de respiración", "set.ambience": "Sonido de la naturaleza", "set.weather": "Clima", "set.wx.auto": "Real (por ubicación)", "set.intro": "Repetir la llegada desde el espacio",
    "set.locate": "Actualizar ubicación", "set.export": "Exportar datos", "set.reset": "Restablecer progreso", "set.resetConfirm": "¿Restablecer todo el progreso?",
    "set.privacy": "La ubicación y el clima solo pintan tu cielo. Las coordenadas quedan en este dispositivo; a Open-Meteo solo va un punto redondeado a ~10 km.",
    "set.storage": "Almacenamiento: {s}", on: "Sí", off: "No",
    "sup.title": "Apoyar el proyecto", "sup.text": "Sin anuncios ni muro de pago. Si por dentro está un poco más tranquilo, puedes agradecer en Tribute.", "sup.btn": "Agradecer en Tribute",
    "resume.text": "¿Continuar «{t}»?", "resume.go": "Continuar", "err.load": "No se pudieron cargar las prácticas.", "src.lang": "La guía en este idioma está en preparación; se muestra en {l}.",
  };
  D.fr = {
    brand: "Eaux calmes", "intro.locating": "Je cherche où tu es…", "intro.here": "Tu es ici", "intro.approx": "à peu près, d'après ton fuseau horaire", "intro.skip": "Passer", "intro.breathe": "Expire. Tu es arrivé.",
    "greet.morning": "Bonjour", "greet.day": "Belle journée", "greet.evening": "Bonsoir", "greet.night": "Nuit paisible",
    "wx.clear": "ciel dégagé", "wx.partly": "nuages légers", "wx.cloudy": "couvert", "wx.fog": "brume", "wx.rain": "pluie", "wx.storm": "orage", "wx.snow": "neige",
    "home.quick": "Pratique rapide", "home.program": "Programme du moment", "home.choose": "Choisir une pratique", "home.hint": "Les pierres sont vivantes : touche-les, pousse-les, appuie.",
    "nav.rhythm": "Rythme", "nav.settings": "Réglages", "nav.support": "Soutenir", "nav.home": "Accueil", "nav.back": "Retour",
    "choose.practices": "Pratiques", "choose.programs": "Programmes", "choose.search": "Rechercher…", "choose.all": "Toutes", "choose.daily": "Chaque jour", "choose.deep": "Profonds", "choose.empty": "Rien trouvé",
    "cat.breath": "Respiration", "cat.body": "Corps", "cat.vision": "Vision", "cat.hearing": "Écoute", "cat.neuro": "Neurogym", "cat.attention": "Attention", "cat.extra": "Extra", "cat.deep": "Couche profonde",
    min: "min", sec: "s",
    "arrive.state": "À quel point ton eau intérieure est-elle agitée ?", "arrive.drag": "Fais glisser la pierre sur l'eau", "arrive.calm": "lisse", "arrive.restless": "tempête", "arrive.begin": "Commencer", "arrive.steps": "Étapes", "arrive.program": "Parcours",
    "lvl.0": "Miroir", "lvl.1": "Très calme", "lvl.2": "Calme", "lvl.3": "Légères rides", "lvl.4": "Bruit de fond", "lvl.5": "Perceptible", "lvl.6": "Tension", "lvl.7": "Agité", "lvl.8": "Surcharge", "lvl.9": "Tempête", "lvl.10": "Ouragan",
    "br.in": "Inspire", "br.hold": "Retiens", "br.out": "Expire", "br.rest": "Pause", "br.hum": "Bourdonne",
    "run.pause": "Pause", "run.resume": "Reprendre", "run.next": "Suivant", "run.end": "Terminer", "run.eyes": "Fermer les yeux", "run.eyesOff": "Ouvrir les yeux", "run.guide": "Guide",
    "run.drift": "Chaque fois que tu remarques que l'esprit est parti, touche l'eau et reviens.", "run.returns": "retours", "run.go": "Commencer", "run.ready": "Lis l'étape puis commence. Le minuteur t'attend.",
    "run.phase": "Phase {n} sur {m}", "run.eyesHint": "Écran assombri : le son te guide. Touche pour rouvrir.", "run.ground": "Emporté · s'ancrer", "run.boost": "Trop faible · approfondir",
    "prog.step": "Étape {n} sur {m}", "prog.next": "Étape suivante", "prog.pause": "Pause : progression enregistrée", "prog.done": "Étape terminée", "prog.onward": "Le sentier continue", "prog.walk": "Pose le pied sur la pierre ou attends : le sentier mène de lui-même", "prog.stop": "S’arrêter ici · le chemin est gardé", "pick.title": "Choisis ce qui résonne", "pick.of": "{c} · {n} sur {m}", "pick.touch": "touche une pratique sur l’eau", "pick.skip": "passer celle-ci", "prog.custom": "Silence et intention",
    "fin.title": "Et l'eau, maintenant ?", "fin.friction": "Y a-t-il eu de la résistance ?", "fin.save": "Garder le résultat",
    "fr.none": "Non", "fr.tired": "Fatigue", "fr.rushed": "Pressé", "fr.distracted": "Distrait", "fr.stopped_early": "Interrompu",
    "done.title": "Noté", "done.calmer": "plus calme de {n}", "done.same": "stable", "done.more": "+{n} : ça arrive, sois doux avec toi", "done.again": "Rester encore · 5 min", "done.next": "Prochaine fenêtre : {d}",
    "rh.title": "Ton rythme", "rh.sub": "Comment les pratiques changent ton eau intérieure. Données gardées chez toi.", "rh.sessions": "pratiques", "rh.minutes": "minutes", "rh.shift": "écart moyen", "rh.days": "jours calmes",
    "rh.wave": "Avant → après", "rh.best": "Ce qui t'apaise le mieux", "rh.history": "Historique", "rh.empty": "Ta première pratique apparaîtra ici.",
    "set.title": "Réglages", "set.lang": "Langue", "set.sound": "Signaux de respiration", "set.ambience": "Son de la nature", "set.weather": "Météo", "set.wx.auto": "Réelle (selon le lieu)", "set.intro": "Revoir l'arrivée depuis l'espace",
    "set.locate": "Mettre à jour le lieu", "set.export": "Exporter", "set.reset": "Réinitialiser", "set.resetConfirm": "Tout réinitialiser ?",
    "set.privacy": "Le lieu et la météo servent seulement à peindre ton ciel. Les coordonnées restent sur l'appareil ; seul un point arrondi à ~10 km part vers Open-Meteo.",
    "set.storage": "Stockage : {s}", on: "Oui", off: "Non",
    "sup.title": "Soutenir le projet", "sup.text": "Sans pub ni paywall. Si c'est un peu plus calme dedans, tu peux remercier le projet sur Tribute.", "sup.btn": "Remercier sur Tribute",
    "resume.text": "Reprendre « {t} » ?", "resume.go": "Reprendre", "err.load": "Impossible de charger les pratiques.", "src.lang": "Le guide dans cette langue est en préparation ; affiché en {l}.",
  };
  D.de = {
    brand: "Stille Wasser", "intro.locating": "Ich suche, wo du bist…", "intro.here": "Du bist hier", "intro.approx": "ungefähr, nach deiner Zeitzone", "intro.skip": "Überspringen", "intro.breathe": "Atme aus. Du bist angekommen.",
    "greet.morning": "Guten Morgen", "greet.day": "Guten Tag", "greet.evening": "Guten Abend", "greet.night": "Ruhige Nacht",
    "wx.clear": "klar", "wx.partly": "leichte Wolken", "wx.cloudy": "bedeckt", "wx.fog": "Nebel", "wx.rain": "Regen", "wx.storm": "Gewitter", "wx.snow": "Schnee",
    "home.quick": "Schnelle Übung", "home.program": "Programm für jetzt", "home.choose": "Übung wählen", "home.hint": "Die Steine leben – berühren, schieben, antippen.",
    "nav.rhythm": "Rhythmus", "nav.settings": "Einstellungen", "nav.support": "Unterstützen", "nav.home": "Start", "nav.back": "Zurück",
    "choose.practices": "Übungen", "choose.programs": "Programme", "choose.search": "Suchen…", "choose.all": "Alle", "choose.daily": "Täglich", "choose.deep": "Tief", "choose.empty": "Nichts gefunden",
    "cat.breath": "Atem", "cat.body": "Körper", "cat.vision": "Sehen", "cat.hearing": "Hören", "cat.neuro": "Neurogymnastik", "cat.attention": "Aufmerksamkeit", "cat.extra": "Extra", "cat.deep": "Tiefe Schicht",
    min: "Min", sec: "s",
    "arrive.state": "Wie unruhig ist dein inneres Wasser gerade?", "arrive.drag": "Schiebe den Stein über das Wasser", "arrive.calm": "still", "arrive.restless": "Sturm", "arrive.begin": "Beginnen", "arrive.steps": "Phasen", "arrive.program": "Programmweg",
    "lvl.0": "Spiegelglatt", "lvl.1": "Sehr ruhig", "lvl.2": "Ruhig", "lvl.3": "Leichtes Kräuseln", "lvl.4": "Hintergrundrauschen", "lvl.5": "Spürbar", "lvl.6": "Angespannt", "lvl.7": "Unruhig", "lvl.8": "Überlastet", "lvl.9": "Sturm", "lvl.10": "Orkan",
    "br.in": "Einatmen", "br.hold": "Halten", "br.out": "Ausatmen", "br.rest": "Pause", "br.hum": "Summen",
    "run.pause": "Pause", "run.resume": "Weiter", "run.next": "Weiter", "run.end": "Beenden", "run.eyes": "Augen schließen", "run.eyesOff": "Augen öffnen", "run.guide": "Anleitung",
    "run.drift": "Jedes Mal, wenn du bemerkst, dass der Geist abgedriftet ist: Wasser berühren und zurückkehren.", "run.returns": "Rückkehr", "run.go": "Beginnen", "run.ready": "Lies den Schritt, dann beginne. Der Timer wartet.",
    "run.phase": "Phase {n} von {m}", "run.eyesHint": "Bildschirm gedimmt – der Klang führt. Tippen zum Öffnen.", "run.ground": "Abgedriftet · erden", "run.boost": "Zu schwach · vertiefen",
    "prog.step": "Schritt {n} von {m}", "prog.next": "Nächster Schritt", "prog.pause": "Pause – Fortschritt gespeichert", "prog.done": "Schritt abgeschlossen", "prog.onward": "Weiter auf dem Pfad", "prog.walk": "Tritt auf den Stein oder warte: der Pfad führt von selbst weiter", "prog.stop": "Hier anhalten · der Weg bleibt gespeichert", "pick.title": "Wähle, was anklingt", "pick.of": "{c} · {n} von {m}", "pick.touch": "berühre eine Übung auf dem Wasser", "pick.skip": "diese auslassen", "prog.custom": "Stille & Absicht",
    "fin.title": "Und das Wasser jetzt?", "fin.friction": "Gab es Widerstand?", "fin.save": "Ergebnis speichern",
    "fr.none": "Nein", "fr.tired": "Müde", "fr.rushed": "Eilig", "fr.distracted": "Abgelenkt", "fr.stopped_early": "Abgebrochen",
    "done.title": "Festgehalten", "done.calmer": "um {n} ruhiger", "done.same": "gleich", "done.more": "+{n} – das passiert, sei sanft zu dir", "done.again": "Noch etwas bleiben · 5 Min", "done.next": "Nächstes Wiederholungsfenster: {d}",
    "rh.title": "Dein Rhythmus", "rh.sub": "Wie Übungen dein inneres Wasser verändern. Daten bleiben bei dir.", "rh.sessions": "Übungen", "rh.minutes": "Minuten", "rh.shift": "Ø Veränderung", "rh.days": "ruhige Tage",
    "rh.wave": "Vorher → nachher", "rh.best": "Was dich am besten beruhigt", "rh.history": "Verlauf", "rh.empty": "Hier erscheint deine erste Übung.",
    "set.title": "Einstellungen", "set.lang": "Sprache", "set.sound": "Atemsignale", "set.ambience": "Naturklang", "set.weather": "Wetter", "set.wx.auto": "Echt (nach Standort)", "set.intro": "Ankunft aus dem All wiederholen",
    "set.locate": "Standort aktualisieren", "set.export": "Daten exportieren", "set.reset": "Fortschritt zurücksetzen", "set.resetConfirm": "Gesamten Fortschritt zurücksetzen?",
    "set.privacy": "Standort und Wetter malen nur deinen Himmel. Koordinaten bleiben auf dem Gerät; an Open-Meteo geht nur ein auf ~10 km gerundeter Punkt.",
    "set.storage": "Speicher: {s}", on: "An", off: "Aus",
    "sup.title": "Projekt unterstützen", "sup.text": "Ohne Werbung und Paywall. Wenn es innen etwas stiller wurde, kannst du dem Projekt in Tribute danken.", "sup.btn": "In Tribute danken",
    "resume.text": "„{t}“ fortsetzen?", "resume.go": "Fortsetzen", "err.load": "Übungen konnten nicht geladen werden.", "src.lang": "Anleitung in dieser Sprache entsteht gerade; angezeigt auf {l}.",
  };
  D.it = {
    brand: "Acqua calma", "intro.locating": "Cerco dove sei…", "intro.here": "Sei qui", "intro.approx": "circa, dal tuo fuso orario", "intro.skip": "Salta", "intro.breathe": "Espira. Sei arrivato.",
    "greet.morning": "Buongiorno", "greet.day": "Buona giornata", "greet.evening": "Buonasera", "greet.night": "Notte serena",
    "wx.clear": "sereno", "wx.partly": "nuvole leggere", "wx.cloudy": "coperto", "wx.fog": "nebbia", "wx.rain": "pioggia", "wx.storm": "temporale", "wx.snow": "neve",
    "home.quick": "Pratica veloce", "home.program": "Programma per ora", "home.choose": "Scegli una pratica", "home.hint": "Le pietre sono vive: toccale, spingile, premile.",
    "nav.rhythm": "Ritmo", "nav.settings": "Impostazioni", "nav.support": "Sostieni", "nav.home": "Home", "nav.back": "Indietro",
    "choose.practices": "Pratiche", "choose.programs": "Programmi", "choose.search": "Cerca…", "choose.all": "Tutte", "choose.daily": "Ogni giorno", "choose.deep": "Profondi", "choose.empty": "Nessun risultato",
    "cat.breath": "Respiro", "cat.body": "Corpo", "cat.vision": "Vista", "cat.hearing": "Udito", "cat.neuro": "Neuroginnastica", "cat.attention": "Attenzione", "cat.extra": "Extra", "cat.deep": "Strato profondo",
    min: "min", sec: "s",
    "arrive.state": "Quanto è agitata ora la tua acqua interiore?", "arrive.drag": "Sposta la pietra sull'acqua", "arrive.calm": "calma", "arrive.restless": "tempesta", "arrive.begin": "Inizia", "arrive.steps": "Fasi", "arrive.program": "Percorso",
    "lvl.0": "Specchio", "lvl.1": "Molto calmo", "lvl.2": "Calmo", "lvl.3": "Lievi increspature", "lvl.4": "Rumore di fondo", "lvl.5": "Percepibile", "lvl.6": "Tensione", "lvl.7": "Agitato", "lvl.8": "Sovraccarico", "lvl.9": "Tempesta", "lvl.10": "Uragano",
    "br.in": "Inspira", "br.hold": "Trattieni", "br.out": "Espira", "br.rest": "Pausa", "br.hum": "Ronza",
    "run.pause": "Pausa", "run.resume": "Riprendi", "run.next": "Avanti", "run.end": "Termina", "run.eyes": "Chiudi gli occhi", "run.eyesOff": "Apri gli occhi", "run.guide": "Guida",
    "run.drift": "Ogni volta che noti che la mente è andata via, tocca l'acqua e torna.", "run.returns": "ritorni", "run.go": "Inizia", "run.ready": "Leggi il passo, poi inizia. Il timer ti aspetta.",
    "run.phase": "Fase {n} di {m}", "run.eyesHint": "Schermo attenuato: ti guida il suono. Tocca per aprire.", "run.ground": "Mi porta via · radicarsi", "run.boost": "Troppo debole · approfondire",
    "prog.step": "Passo {n} di {m}", "prog.next": "Passo successivo", "prog.pause": "Pausa: progressi salvati", "prog.done": "Passo completato", "prog.onward": "Avanti sul sentiero", "prog.walk": "Sali sulla pietra o aspetta: il sentiero prosegue da solo", "prog.stop": "Fermarsi qui · il percorso resta salvato", "pick.title": "Scegli ciò che risuona", "pick.of": "{c} · {n} di {m}", "pick.touch": "tocca una pratica sull’acqua", "pick.skip": "salta questa", "prog.custom": "Silenzio e intenzione",
    "fin.title": "E l'acqua ora?", "fin.friction": "C'è stata resistenza?", "fin.save": "Salva il risultato",
    "fr.none": "No", "fr.tired": "Stanco", "fr.rushed": "Di fretta", "fr.distracted": "Distratto", "fr.stopped_early": "Interrotto",
    "done.title": "Annotato", "done.calmer": "più calmo di {n}", "done.same": "stabile", "done.more": "+{n}: capita, sii gentile con te", "done.again": "Resta ancora · 5 min", "done.next": "Prossima finestra di ripasso: {d}",
    "rh.title": "Il tuo ritmo", "rh.sub": "Come le pratiche cambiano la tua acqua interiore. I dati restano a te.", "rh.sessions": "pratiche", "rh.minutes": "minuti", "rh.shift": "variazione media", "rh.days": "giorni calmi",
    "rh.wave": "Prima → dopo", "rh.best": "Cosa ti calma di più", "rh.history": "Cronologia", "rh.empty": "Qui apparirà la tua prima pratica.",
    "set.title": "Impostazioni", "set.lang": "Lingua", "set.sound": "Segnali del respiro", "set.ambience": "Suono della natura", "set.weather": "Meteo", "set.wx.auto": "Reale (per posizione)", "set.intro": "Rivedi l'arrivo dallo spazio",
    "set.locate": "Aggiorna posizione", "set.export": "Esporta dati", "set.reset": "Azzera progressi", "set.resetConfirm": "Azzerare tutti i progressi?",
    "set.privacy": "Posizione e meteo servono solo a dipingere il tuo cielo. Le coordinate restano sul dispositivo; a Open-Meteo va solo un punto arrotondato a ~10 km.",
    "set.storage": "Archivio: {s}", on: "Sì", off: "No",
    "sup.title": "Sostieni il progetto", "sup.text": "Niente pubblicità né paywall. Se dentro è un po' più quieto, puoi ringraziare il progetto su Tribute.", "sup.btn": "Ringrazia su Tribute",
    "resume.text": "Continuare «{t}»?", "resume.go": "Continua", "err.load": "Impossibile caricare le pratiche.", "src.lang": "La guida in questa lingua è in preparazione; mostrata in {l}.",
  };
  D.pt = {
    brand: "Águas calmas", "intro.locating": "Procurando onde você está…", "intro.here": "Você está aqui", "intro.approx": "aproximadamente, pelo fuso horário", "intro.skip": "Pular", "intro.breathe": "Expire. Você chegou.",
    "greet.morning": "Bom dia", "greet.day": "Boa tarde", "greet.evening": "Boa noite", "greet.night": "Noite tranquila",
    "wx.clear": "céu limpo", "wx.partly": "nuvens leves", "wx.cloudy": "nublado", "wx.fog": "neblina", "wx.rain": "chuva", "wx.storm": "tempestade", "wx.snow": "neve",
    "home.quick": "Prática rápida", "home.program": "Programa para agora", "home.choose": "Escolher prática", "home.hint": "As pedras estão vivas — toque, empurre, pressione.",
    "nav.rhythm": "Ritmo", "nav.settings": "Ajustes", "nav.support": "Apoiar", "nav.home": "Início", "nav.back": "Voltar",
    "choose.practices": "Práticas", "choose.programs": "Programas", "choose.search": "Buscar…", "choose.all": "Todas", "choose.daily": "Todo dia", "choose.deep": "Profundos", "choose.empty": "Nada encontrado",
    "cat.breath": "Respiração", "cat.body": "Corpo", "cat.vision": "Visão", "cat.hearing": "Audição", "cat.neuro": "Neuroginástica", "cat.attention": "Atenção", "cat.extra": "Extra", "cat.deep": "Camada profunda",
    min: "min", sec: "s",
    "arrive.state": "Quão agitada está sua água interior agora?", "arrive.drag": "Mova a pedra sobre a água", "arrive.calm": "calma", "arrive.restless": "tempestade", "arrive.begin": "Começar", "arrive.steps": "Fases", "arrive.program": "Percurso",
    "lvl.0": "Espelho", "lvl.1": "Muito calmo", "lvl.2": "Calmo", "lvl.3": "Leve ondulação", "lvl.4": "Ruído de fundo", "lvl.5": "Perceptível", "lvl.6": "Tensão", "lvl.7": "Agitado", "lvl.8": "Sobrecarga", "lvl.9": "Tempestade", "lvl.10": "Furacão",
    "br.in": "Inspire", "br.hold": "Segure", "br.out": "Expire", "br.rest": "Pausa", "br.hum": "Zumbido",
    "run.pause": "Pausar", "run.resume": "Continuar", "run.next": "Próximo", "run.end": "Encerrar", "run.eyes": "Fechar os olhos", "run.eyesOff": "Abrir os olhos", "run.guide": "Guia",
    "run.drift": "Sempre que notar que a mente se foi, toque a água e volte.", "run.returns": "retornos", "run.go": "Começar", "run.ready": "Leia o passo e comece. O timer espera você.",
    "run.phase": "Fase {n} de {m}", "run.eyesHint": "Tela escurecida — o som guia você. Toque para abrir.", "run.ground": "Me levando · aterrar", "run.boost": "Fraco · aprofundar",
    "prog.step": "Passo {n} de {m}", "prog.next": "Próximo passo", "prog.pause": "Pausa — progresso salvo", "prog.done": "Passo concluído", "prog.onward": "Siga pela trilha", "prog.walk": "Pise na pedra ou espere: a trilha segue sozinha", "prog.stop": "Parar aqui · o caminho fica salvo", "pick.title": "Escolha o que ressoa", "pick.of": "{c} · {n} de {m}", "pick.touch": "toque uma prática na água", "pick.skip": "pular esta", "prog.custom": "Silêncio e intenção",
    "fin.title": "E a água agora?", "fin.friction": "Houve resistência?", "fin.save": "Salvar resultado",
    "fr.none": "Não", "fr.tired": "Cansado", "fr.rushed": "Com pressa", "fr.distracted": "Distraído", "fr.stopped_early": "Interrompi",
    "done.title": "Registrado", "done.calmer": "{n} mais calmo", "done.same": "estável", "done.more": "+{n} — acontece; seja gentil consigo", "done.again": "Ficar mais um pouco · 5 min", "done.next": "Próxima janela de revisão: {d}",
    "rh.title": "Seu ritmo", "rh.sub": "Como as práticas mudam sua água interior. Os dados ficam com você.", "rh.sessions": "práticas", "rh.minutes": "minutos", "rh.shift": "mudança média", "rh.days": "dias calmos",
    "rh.wave": "Antes → depois", "rh.best": "O que mais acalma você", "rh.history": "Histórico", "rh.empty": "Sua primeira prática aparecerá aqui.",
    "set.title": "Ajustes", "set.lang": "Idioma", "set.sound": "Sinais de respiração", "set.ambience": "Som da natureza", "set.weather": "Clima", "set.wx.auto": "Real (pela localização)", "set.intro": "Rever a chegada do espaço",
    "set.locate": "Atualizar localização", "set.export": "Exportar dados", "set.reset": "Redefinir progresso", "set.resetConfirm": "Redefinir todo o progresso?",
    "set.privacy": "Localização e clima servem só para pintar seu céu. As coordenadas ficam no aparelho; para a Open-Meteo vai só um ponto arredondado a ~10 km.",
    "set.storage": "Armazenamento: {s}", on: "Sim", off: "Não",
    "sup.title": "Apoiar o projeto", "sup.text": "Sem anúncios nem paywall. Se ficou um pouco mais quieto por dentro, você pode agradecer no Tribute.", "sup.btn": "Agradecer no Tribute",
    "resume.text": "Continuar «{t}»?", "resume.go": "Continuar", "err.load": "Não foi possível carregar as práticas.", "src.lang": "O guia neste idioma está em preparo; exibido em {l}.",
  };
  D.tr = {
    brand: "Sakin Su", "intro.locating": "Nerede olduğunu buluyorum…", "intro.here": "Buradasın", "intro.approx": "yaklaşık, saat dilimine göre", "intro.skip": "Geç", "intro.breathe": "Nefes ver. Vardın.",
    "greet.morning": "Günaydın", "greet.day": "İyi günler", "greet.evening": "İyi akşamlar", "greet.night": "Sakin bir gece",
    "wx.clear": "açık", "wx.partly": "hafif bulutlu", "wx.cloudy": "kapalı", "wx.fog": "sis", "wx.rain": "yağmur", "wx.storm": "fırtına", "wx.snow": "kar",
    "home.quick": "Hızlı pratik", "home.program": "Şimdi için program", "home.choose": "Pratik seç", "home.hint": "Taşlar canlı — dokun, it, bas.",
    "nav.rhythm": "Ritim", "nav.settings": "Ayarlar", "nav.support": "Destekle", "nav.home": "Ana sayfa", "nav.back": "Geri",
    "choose.practices": "Pratikler", "choose.programs": "Programlar", "choose.search": "Ara…", "choose.all": "Tümü", "choose.daily": "Her gün", "choose.deep": "Derin", "choose.empty": "Bulunamadı",
    "cat.breath": "Nefes", "cat.body": "Beden", "cat.vision": "Görme", "cat.hearing": "İşitme", "cat.neuro": "Nörojimnastik", "cat.attention": "Dikkat", "cat.extra": "Ekstra", "cat.deep": "Derin katman",
    min: "dk", sec: "sn",
    "arrive.state": "İç suyun şu an ne kadar dalgalı?", "arrive.drag": "Taşı suyun üzerinde kaydır", "arrive.calm": "durgun", "arrive.restless": "fırtına", "arrive.begin": "Başla", "arrive.steps": "Aşamalar", "arrive.program": "Program yolu",
    "lvl.0": "Ayna gibi", "lvl.1": "Çok sakin", "lvl.2": "Sakin", "lvl.3": "Hafif dalga", "lvl.4": "Arka plan gürültüsü", "lvl.5": "Belirgin", "lvl.6": "Gergin", "lvl.7": "Huzursuz", "lvl.8": "Aşırı yük", "lvl.9": "Fırtına", "lvl.10": "Kasırga",
    "br.in": "Nefes al", "br.hold": "Tut", "br.out": "Nefes ver", "br.rest": "Dinlen", "br.hum": "Mırıldan",
    "run.pause": "Duraklat", "run.resume": "Devam", "run.next": "İleri", "run.end": "Bitir", "run.eyes": "Gözleri kapat", "run.eyesOff": "Gözleri aç", "run.guide": "Rehber",
    "run.drift": "Zihnin dağıldığını fark ettiğinde suya dokun ve geri dön.", "run.returns": "dönüş", "run.go": "Başla", "run.ready": "Adımı oku, sonra başla. Zamanlayıcı seni bekliyor.",
    "run.phase": "Aşama {n}/{m}", "run.eyesHint": "Ekran karartıldı — ses sana rehberlik ediyor. Açmak için dokun.", "run.ground": "Sürükleniyorum · topraklan", "run.boost": "Zayıf · derinleş",
    "prog.step": "Adım {n}/{m}", "prog.next": "Sonraki adım", "prog.pause": "Duraklat — ilerleme kaydedildi", "prog.done": "Adım tamamlandı", "prog.onward": "Patikada ilerle", "prog.walk": "Taşa bas ya da bekle: patika kendiliğinden ilerler", "prog.stop": "Burada dur · yol kaydedilir", "pick.title": "Sana seslenen neyse seç", "pick.of": "{c} · {n}/{m}", "pick.touch": "sudaki bir pratiğe dokun", "pick.skip": "bunu geç", "prog.custom": "Sessizlik ve niyet",
    "fin.title": "Peki su şimdi nasıl?", "fin.friction": "Direnç oldu mu?", "fin.save": "Sonucu kaydet",
    "fr.none": "Hayır", "fr.tired": "Yorgun", "fr.rushed": "Aceleci", "fr.distracted": "Dağınık", "fr.stopped_early": "Yarıda kestim",
    "done.title": "Kaydedildi", "done.calmer": "{n} daha sakin", "done.same": "dengede", "done.more": "+{n} — olur; kendine nazik ol", "done.again": "Biraz daha kal · 5 dk", "done.next": "Sonraki tekrar: {d}",
    "rh.title": "Ritmin", "rh.sub": "Pratiklerin iç suyunu nasıl değiştirdiği. Veriler sadece sende.", "rh.sessions": "pratik", "rh.minutes": "dakika", "rh.shift": "ort. değişim", "rh.days": "sakin gün",
    "rh.wave": "Önce → sonra", "rh.best": "Seni en çok sakinleştiren", "rh.history": "Geçmiş", "rh.empty": "İlk pratiğin burada görünecek.",
    "set.title": "Ayarlar", "set.lang": "Dil", "set.sound": "Nefes sinyalleri", "set.ambience": "Doğa sesi", "set.weather": "Hava", "set.wx.auto": "Gerçek (konuma göre)", "set.intro": "Uzaydan varışı tekrarla",
    "set.locate": "Konumu güncelle", "set.export": "Verileri dışa aktar", "set.reset": "İlerlemeyi sıfırla", "set.resetConfirm": "Tüm ilerleme sıfırlansın mı?",
    "set.privacy": "Konum ve hava yalnızca gökyüzünü çizmek için. Koordinatlar cihazda kalır; Open-Meteo'ya yalnızca ~10 km yuvarlanmış bir nokta gider.",
    "set.storage": "Depolama: {s}", on: "Açık", off: "Kapalı",
    "sup.title": "Projeyi destekle", "sup.text": "Reklam ve ücret duvarı yok. İçin biraz sakinleştiyse Tribute'ta teşekkür edebilirsin.", "sup.btn": "Tribute'ta teşekkür et",
    "resume.text": "«{t}» devam etsin mi?", "resume.go": "Devam", "err.load": "Pratikler yüklenemedi.", "src.lang": "Bu dildeki rehber hazırlanıyor; {l} gösteriliyor.",
  };
  D.th = {
    brand: "น้ำนิ่ง", "intro.locating": "กำลังหาว่าคุณอยู่ที่ไหน…", "intro.here": "คุณอยู่ที่นี่", "intro.approx": "โดยประมาณ ตามเขตเวลา", "intro.skip": "ข้าม", "intro.breathe": "หายใจออก คุณมาถึงแล้ว",
    "greet.morning": "อรุณสวัสดิ์", "greet.day": "สวัสดียามบ่าย", "greet.evening": "สวัสดียามเย็น", "greet.night": "ราตรีสงบ",
    "wx.clear": "ท้องฟ้าแจ่มใส", "wx.partly": "มีเมฆบางส่วน", "wx.cloudy": "เมฆมาก", "wx.fog": "หมอก", "wx.rain": "ฝนตก", "wx.storm": "พายุฝนฟ้าคะนอง", "wx.snow": "หิมะ",
    "home.quick": "ฝึกแบบเร็ว", "home.program": "โปรแกรมสำหรับตอนนี้", "home.choose": "เลือกการฝึก", "home.hint": "ก้อนหินมีชีวิต — แตะ ผลัก หรือกดได้",
    "nav.rhythm": "จังหวะ", "nav.settings": "ตั้งค่า", "nav.support": "สนับสนุน", "nav.home": "หน้าแรก", "nav.back": "กลับ",
    "choose.practices": "การฝึก", "choose.programs": "โปรแกรม", "choose.search": "ค้นหา…", "choose.all": "ทั้งหมด", "choose.daily": "ทุกวัน", "choose.deep": "เชิงลึก", "choose.empty": "ไม่พบ",
    "cat.breath": "ลมหายใจ", "cat.body": "ร่างกาย", "cat.vision": "การมอง", "cat.hearing": "การฟัง", "cat.neuro": "บริหารสมอง", "cat.attention": "ความใส่ใจ", "cat.extra": "เพิ่มเติม", "cat.deep": "ชั้นลึก",
    min: "นาที", sec: "วิ",
    "arrive.state": "น้ำในใจคุณตอนนี้กระเพื่อมแค่ไหน?", "arrive.drag": "เลื่อนก้อนหินบนผิวน้ำ", "arrive.calm": "นิ่ง", "arrive.restless": "พายุ", "arrive.begin": "เริ่ม", "arrive.steps": "ขั้นตอน", "arrive.program": "เส้นทางโปรแกรม",
    "lvl.0": "นิ่งดั่งกระจก", "lvl.1": "สงบมาก", "lvl.2": "สงบ", "lvl.3": "กระเพื่อมเบา ๆ", "lvl.4": "เสียงรบกวนเบื้องหลัง", "lvl.5": "รู้สึกได้", "lvl.6": "ตึงเครียด", "lvl.7": "กระสับกระส่าย", "lvl.8": "ล้นเกิน", "lvl.9": "พายุ", "lvl.10": "เฮอริเคน",
    "br.in": "หายใจเข้า", "br.hold": "กลั้น", "br.out": "หายใจออก", "br.rest": "พัก", "br.hum": "ฮัม",
    "run.pause": "หยุดชั่วคราว", "run.resume": "ทำต่อ", "run.next": "ถัดไป", "run.end": "จบ", "run.eyes": "หลับตา", "run.eyesOff": "ลืมตา", "run.guide": "คำแนะนำ",
    "run.drift": "ทุกครั้งที่สังเกตว่าใจลอยไป ให้แตะผิวน้ำแล้วกลับมา", "run.returns": "ครั้งที่กลับมา", "run.go": "เริ่ม", "run.ready": "อ่านขั้นตอนแล้วเริ่ม ตัวจับเวลารอคุณอยู่",
    "run.phase": "ช่วง {n} จาก {m}", "run.eyesHint": "หน้าจอหรี่ลง — เสียงจะนำทาง แตะเพื่อเปิด", "run.ground": "ใจลอย · ตั้งหลัก", "run.boost": "เบาไป · ลงลึก",
    "prog.step": "ขั้น {n} จาก {m}", "prog.next": "ขั้นถัดไป", "prog.pause": "พัก — บันทึกความคืบหน้าแล้ว", "prog.done": "จบขั้นนี้แล้ว", "prog.onward": "เดินต่อไปตามทาง", "prog.walk": "ก้าวขึ้นหินหรือรอ ทางจะพาไปเอง", "prog.stop": "หยุดตรงนี้ · บันทึกเส้นทางไว้", "pick.title": "เลือกสิ่งที่ใช่สำหรับคุณ", "pick.of": "{c} · {n} จาก {m}", "pick.touch": "แตะการฝึกบนผิวน้ำ", "pick.skip": "ข้ามอันนี้", "prog.custom": "ความเงียบและเจตนา",
    "fin.title": "แล้วตอนนี้น้ำเป็นอย่างไร?", "fin.friction": "มีแรงต้านไหม?", "fin.save": "บันทึกผล",
    "fr.none": "ไม่มี", "fr.tired": "เหนื่อย", "fr.rushed": "รีบ", "fr.distracted": "วอกแวก", "fr.stopped_early": "หยุดก่อน",
    "done.title": "บันทึกแล้ว", "done.calmer": "สงบขึ้น {n}", "done.same": "คงที่", "done.more": "+{n} — เกิดขึ้นได้ อ่อนโยนกับตัวเองนะ", "done.again": "อยู่ต่ออีกนิด · 5 นาที", "done.next": "รอบทบทวนถัดไป: {d}",
    "rh.title": "จังหวะของคุณ", "rh.sub": "การฝึกเปลี่ยนน้ำในใจคุณอย่างไร ข้อมูลอยู่กับคุณเท่านั้น", "rh.sessions": "ครั้ง", "rh.minutes": "นาที", "rh.shift": "เปลี่ยนเฉลี่ย", "rh.days": "วันที่สงบ",
    "rh.wave": "ก่อน → หลัง", "rh.best": "สิ่งที่ช่วยให้คุณสงบที่สุด", "rh.history": "ประวัติ", "rh.empty": "การฝึกครั้งแรกของคุณจะปรากฏที่นี่",
    "set.title": "ตั้งค่า", "set.lang": "ภาษา", "set.sound": "เสียงนำลมหายใจ", "set.ambience": "เสียงธรรมชาติ", "set.weather": "สภาพอากาศ", "set.wx.auto": "จริง (ตามตำแหน่ง)", "set.intro": "ดูการมาถึงจากอวกาศอีกครั้ง",
    "set.locate": "อัปเดตตำแหน่ง", "set.export": "ส่งออกข้อมูล", "set.reset": "รีเซ็ตความคืบหน้า", "set.resetConfirm": "รีเซ็ตความคืบหน้าทั้งหมด?",
    "set.privacy": "ตำแหน่งและสภาพอากาศใช้เพื่อวาดท้องฟ้าของคุณเท่านั้น พิกัดอยู่ในอุปกรณ์ ส่งไป Open-Meteo เพียงจุดที่ปัดเศษ ~10 กม.",
    "set.storage": "ที่เก็บ: {s}", on: "เปิด", off: "ปิด",
    "sup.title": "สนับสนุนโปรเจกต์", "sup.text": "ไม่มีโฆษณา ไม่ต้องจ่าย ถ้าข้างในสงบขึ้นสักนิด ขอบคุณโปรเจกต์ได้ที่ Tribute", "sup.btn": "ขอบคุณผ่าน Tribute",
    "resume.text": "ทำต่อ «{t}»?", "resume.go": "ทำต่อ", "err.load": "โหลดการฝึกไม่สำเร็จ", "src.lang": "คำแนะนำภาษานี้กำลังจัดทำ แสดงเป็น{l}",
  };
  D.vi = {
    brand: "Nước lặng", "intro.locating": "Đang tìm nơi bạn ở…", "intro.here": "Bạn ở đây", "intro.approx": "ước lượng theo múi giờ", "intro.skip": "Bỏ qua", "intro.breathe": "Thở ra. Bạn đã đến nơi.",
    "greet.morning": "Chào buổi sáng", "greet.day": "Chào buổi chiều", "greet.evening": "Chào buổi tối", "greet.night": "Đêm yên bình",
    "wx.clear": "trời quang", "wx.partly": "mây nhẹ", "wx.cloudy": "u ám", "wx.fog": "sương mù", "wx.rain": "mưa", "wx.storm": "dông", "wx.snow": "tuyết",
    "home.quick": "Thực hành nhanh", "home.program": "Chương trình lúc này", "home.choose": "Chọn bài thực hành", "home.hint": "Những viên đá sống động — chạm, đẩy, nhấn.",
    "nav.rhythm": "Nhịp", "nav.settings": "Cài đặt", "nav.support": "Ủng hộ", "nav.home": "Trang chủ", "nav.back": "Quay lại",
    "choose.practices": "Bài thực hành", "choose.programs": "Chương trình", "choose.search": "Tìm…", "choose.all": "Tất cả", "choose.daily": "Mỗi ngày", "choose.deep": "Chuyên sâu", "choose.empty": "Không tìm thấy",
    "cat.breath": "Hơi thở", "cat.body": "Cơ thể", "cat.vision": "Thị giác", "cat.hearing": "Thính giác", "cat.neuro": "Thể dục thần kinh", "cat.attention": "Chú ý", "cat.extra": "Mở rộng", "cat.deep": "Tầng sâu",
    min: "phút", sec: "giây",
    "arrive.state": "Mặt nước bên trong bạn lúc này xao động đến đâu?", "arrive.drag": "Kéo viên đá trên mặt nước", "arrive.calm": "phẳng lặng", "arrive.restless": "bão", "arrive.begin": "Bắt đầu", "arrive.steps": "Các giai đoạn", "arrive.program": "Lộ trình",
    "lvl.0": "Phẳng như gương", "lvl.1": "Rất bình yên", "lvl.2": "Bình yên", "lvl.3": "Gợn nhẹ", "lvl.4": "Nhiễu nền", "lvl.5": "Rõ rệt", "lvl.6": "Căng thẳng", "lvl.7": "Bồn chồn", "lvl.8": "Quá tải", "lvl.9": "Bão", "lvl.10": "Cuồng phong",
    "br.in": "Hít vào", "br.hold": "Giữ", "br.out": "Thở ra", "br.rest": "Nghỉ", "br.hum": "Ngân",
    "run.pause": "Tạm dừng", "run.resume": "Tiếp tục", "run.next": "Tiếp", "run.end": "Kết thúc", "run.eyes": "Nhắm mắt", "run.eyesOff": "Mở mắt", "run.guide": "Hướng dẫn",
    "run.drift": "Mỗi khi nhận ra tâm trí trôi đi, hãy chạm mặt nước và quay về.", "run.returns": "lần quay về", "run.go": "Bắt đầu", "run.ready": "Đọc bước rồi bắt đầu. Đồng hồ đang chờ bạn.",
    "run.phase": "Giai đoạn {n}/{m}", "run.eyesHint": "Màn hình tối đi — âm thanh dẫn đường. Chạm để mở.", "run.ground": "Bị cuốn đi · neo lại", "run.boost": "Quá nhẹ · đi sâu hơn",
    "prog.step": "Bước {n}/{m}", "prog.next": "Bước tiếp theo", "prog.pause": "Tạm dừng — đã lưu tiến độ", "prog.done": "Hoàn thành bước", "prog.onward": "Tiếp tục con đường", "prog.walk": "Bước lên hòn đá hoặc chờ: con đường tự dẫn đi", "prog.stop": "Dừng ở đây · hành trình được lưu", "pick.title": "Chọn điều khiến bạn rung động", "pick.of": "{c} · {n}/{m}", "pick.touch": "chạm vào một bài tập trên mặt nước", "pick.skip": "bỏ qua bài này", "prog.custom": "Tĩnh lặng & ý định",
    "fin.title": "Còn mặt nước bây giờ?", "fin.friction": "Có sự kháng cự không?", "fin.save": "Lưu kết quả",
    "fr.none": "Không", "fr.tired": "Mệt", "fr.rushed": "Vội", "fr.distracted": "Xao nhãng", "fr.stopped_early": "Dừng sớm",
    "done.title": "Đã ghi lại", "done.calmer": "yên hơn {n}", "done.same": "ổn định", "done.more": "+{n} — chuyện bình thường, hãy dịu dàng với mình", "done.again": "Ở lại thêm · 5 phút", "done.next": "Lần ôn tiếp theo: {d}",
    "rh.title": "Nhịp của bạn", "rh.sub": "Thực hành thay đổi mặt nước bên trong bạn ra sao. Dữ liệu chỉ ở chỗ bạn.", "rh.sessions": "buổi", "rh.minutes": "phút", "rh.shift": "thay đổi TB", "rh.days": "ngày bình yên",
    "rh.wave": "Trước → sau", "rh.best": "Điều giúp bạn bình tâm nhất", "rh.history": "Lịch sử", "rh.empty": "Buổi thực hành đầu tiên sẽ xuất hiện ở đây.",
    "set.title": "Cài đặt", "set.lang": "Ngôn ngữ", "set.sound": "Âm báo nhịp thở", "set.ambience": "Âm thanh thiên nhiên", "set.weather": "Thời tiết", "set.wx.auto": "Thật (theo vị trí)", "set.intro": "Xem lại hành trình từ vũ trụ",
    "set.locate": "Cập nhật vị trí", "set.export": "Xuất dữ liệu", "set.reset": "Đặt lại tiến độ", "set.resetConfirm": "Đặt lại toàn bộ tiến độ?",
    "set.privacy": "Vị trí và thời tiết chỉ dùng để vẽ bầu trời của bạn. Tọa độ ở lại trên thiết bị; chỉ một điểm làm tròn ~10 km được gửi tới Open-Meteo.",
    "set.storage": "Lưu trữ: {s}", on: "Bật", off: "Tắt",
    "sup.title": "Ủng hộ dự án", "sup.text": "Không quảng cáo, không thu phí. Nếu bên trong yên hơn một chút, bạn có thể cảm ơn dự án qua Tribute.", "sup.btn": "Cảm ơn qua Tribute",
    "resume.text": "Tiếp tục «{t}»?", "resume.go": "Tiếp tục", "err.load": "Không tải được bài thực hành.", "src.lang": "Hướng dẫn bằng ngôn ngữ này đang được chuẩn bị; hiển thị bằng {l}.",
  };
  D.id = {
    brand: "Air Tenang", "intro.locating": "Mencari lokasimu…", "intro.here": "Kamu di sini", "intro.approx": "perkiraan, dari zona waktu", "intro.skip": "Lewati", "intro.breathe": "Hembuskan. Kamu sudah tiba.",
    "greet.morning": "Selamat pagi", "greet.day": "Selamat siang", "greet.evening": "Selamat sore", "greet.night": "Malam yang tenang",
    "wx.clear": "cerah", "wx.partly": "berawan tipis", "wx.cloudy": "mendung", "wx.fog": "kabut", "wx.rain": "hujan", "wx.storm": "badai petir", "wx.snow": "salju",
    "home.quick": "Latihan cepat", "home.program": "Program saat ini", "home.choose": "Pilih latihan", "home.hint": "Batu-batu ini hidup — sentuh, dorong, tekan.",
    "nav.rhythm": "Ritme", "nav.settings": "Pengaturan", "nav.support": "Dukung", "nav.home": "Beranda", "nav.back": "Kembali",
    "choose.practices": "Latihan", "choose.programs": "Program", "choose.search": "Cari…", "choose.all": "Semua", "choose.daily": "Setiap hari", "choose.deep": "Mendalam", "choose.empty": "Tidak ditemukan",
    "cat.breath": "Napas", "cat.body": "Tubuh", "cat.vision": "Penglihatan", "cat.hearing": "Pendengaran", "cat.neuro": "Neurogimnastik", "cat.attention": "Perhatian", "cat.extra": "Ekstra", "cat.deep": "Lapisan dalam",
    min: "mnt", sec: "dtk",
    "arrive.state": "Seberapa bergelombang air batinmu sekarang?", "arrive.drag": "Geser batu di atas air", "arrive.calm": "tenang", "arrive.restless": "badai", "arrive.begin": "Mulai", "arrive.steps": "Tahap", "arrive.program": "Rute program",
    "lvl.0": "Setenang cermin", "lvl.1": "Sangat tenang", "lvl.2": "Tenang", "lvl.3": "Riak kecil", "lvl.4": "Bising latar", "lvl.5": "Terasa", "lvl.6": "Tegang", "lvl.7": "Gelisah", "lvl.8": "Kewalahan", "lvl.9": "Badai", "lvl.10": "Topan",
    "br.in": "Tarik napas", "br.hold": "Tahan", "br.out": "Hembuskan", "br.rest": "Jeda", "br.hum": "Bersenandung",
    "run.pause": "Jeda", "run.resume": "Lanjut", "run.next": "Berikut", "run.end": "Selesai", "run.eyes": "Pejamkan mata", "run.eyesOff": "Buka mata", "run.guide": "Panduan",
    "run.drift": "Setiap kali sadar pikiran melayang, sentuh air dan kembali.", "run.returns": "kembali", "run.go": "Mulai", "run.ready": "Baca langkahnya, lalu mulai. Timer menunggumu.",
    "run.phase": "Tahap {n} dari {m}", "run.eyesHint": "Layar diredupkan — suara memandu. Sentuh untuk membuka.", "run.ground": "Terbawa · membumi", "run.boost": "Terlalu tipis · perdalam",
    "prog.step": "Langkah {n} dari {m}", "prog.next": "Langkah berikutnya", "prog.pause": "Jeda — kemajuan tersimpan", "prog.done": "Langkah selesai", "prog.onward": "Lanjut di jalan setapak", "prog.walk": "Injak batunya atau tunggu: jalan akan menuntun sendiri", "prog.stop": "Berhenti di sini · jalur tersimpan", "pick.title": "Pilih yang terasa pas", "pick.of": "{c} · {n} dari {m}", "pick.touch": "sentuh latihan di atas air", "pick.skip": "lewati yang ini", "prog.custom": "Hening & niat",
    "fin.title": "Dan airnya sekarang?", "fin.friction": "Ada hambatan?", "fin.save": "Simpan hasil",
    "fr.none": "Tidak", "fr.tired": "Lelah", "fr.rushed": "Terburu-buru", "fr.distracted": "Teralihkan", "fr.stopped_early": "Berhenti awal",
    "done.title": "Tercatat", "done.calmer": "lebih tenang {n}", "done.same": "stabil", "done.more": "+{n} — wajar; lembutlah pada dirimu", "done.again": "Tinggal sebentar lagi · 5 mnt", "done.next": "Jendela ulang berikutnya: {d}",
    "rh.title": "Ritmemu", "rh.sub": "Bagaimana latihan mengubah air batinmu. Data hanya tersimpan padamu.", "rh.sessions": "latihan", "rh.minutes": "menit", "rh.shift": "rata-rata perubahan", "rh.days": "hari tenang",
    "rh.wave": "Sebelum → sesudah", "rh.best": "Yang paling menenangkanmu", "rh.history": "Riwayat", "rh.empty": "Latihan pertamamu akan muncul di sini.",
    "set.title": "Pengaturan", "set.lang": "Bahasa", "set.sound": "Isyarat napas", "set.ambience": "Suara alam", "set.weather": "Cuaca", "set.wx.auto": "Nyata (sesuai lokasi)", "set.intro": "Ulangi kedatangan dari luar angkasa",
    "set.locate": "Perbarui lokasi", "set.export": "Ekspor data", "set.reset": "Atur ulang kemajuan", "set.resetConfirm": "Atur ulang semua kemajuan?",
    "set.privacy": "Lokasi dan cuaca hanya untuk melukis langitmu. Koordinat tetap di perangkat; hanya titik yang dibulatkan ~10 km dikirim ke Open-Meteo.",
    "set.storage": "Penyimpanan: {s}", on: "Nyala", off: "Mati",
    "sup.title": "Dukung proyek", "sup.text": "Tanpa iklan, tanpa paywall. Jika di dalam terasa sedikit lebih tenang, kamu bisa berterima kasih lewat Tribute.", "sup.btn": "Berterima kasih via Tribute",
    "resume.text": "Lanjutkan «{t}»?", "resume.go": "Lanjutkan", "err.load": "Gagal memuat latihan.", "src.lang": "Panduan dalam bahasa ini sedang disiapkan; ditampilkan dalam {l}.",
  };
  D.zh = {
    brand: "静水", "intro.locating": "正在寻找你的位置…", "intro.here": "你在这里", "intro.approx": "根据时区大致估算", "intro.skip": "跳过", "intro.breathe": "呼气。你到了。",
    "greet.morning": "早上好", "greet.day": "午安", "greet.evening": "晚上好", "greet.night": "静夜安好",
    "wx.clear": "晴朗", "wx.partly": "少云", "wx.cloudy": "阴天", "wx.fog": "雾", "wx.rain": "雨", "wx.storm": "雷雨", "wx.snow": "雪",
    "home.quick": "快速练习", "home.program": "此刻的课程", "home.choose": "选择练习", "home.hint": "石头是活的——可以触碰、推动、按下。",
    "nav.rhythm": "节律", "nav.settings": "设置", "nav.support": "支持", "nav.home": "首页", "nav.back": "返回",
    "choose.practices": "练习", "choose.programs": "课程", "choose.search": "搜索…", "choose.all": "全部", "choose.daily": "日常", "choose.deep": "深度", "choose.empty": "未找到",
    "cat.breath": "呼吸", "cat.body": "身体", "cat.vision": "视觉", "cat.hearing": "听觉", "cat.neuro": "神经操", "cat.attention": "注意力", "cat.extra": "拓展", "cat.deep": "深层",
    min: "分钟", sec: "秒",
    "arrive.state": "此刻你内心的水面有多不平静？", "arrive.drag": "在水面上移动石头", "arrive.calm": "平静", "arrive.restless": "风暴", "arrive.begin": "开始", "arrive.steps": "阶段", "arrive.program": "课程路线",
    "lvl.0": "如镜", "lvl.1": "非常平静", "lvl.2": "平静", "lvl.3": "微波", "lvl.4": "背景噪音", "lvl.5": "明显", "lvl.6": "紧张", "lvl.7": "不安", "lvl.8": "过载", "lvl.9": "风暴", "lvl.10": "飓风",
    "br.in": "吸气", "br.hold": "屏息", "br.out": "呼气", "br.rest": "停顿", "br.hum": "哼鸣",
    "run.pause": "暂停", "run.resume": "继续", "run.next": "下一步", "run.end": "结束", "run.eyes": "闭上眼睛", "run.eyesOff": "睁开眼睛", "run.guide": "指引",
    "run.drift": "每当发觉心念飘走，就轻触水面，回来。", "run.returns": "次回归", "run.go": "开始", "run.ready": "读完这一步再开始，计时器会等你。",
    "run.phase": "第 {n}/{m} 阶段", "run.eyesHint": "屏幕已调暗——由声音引导。轻触打开。", "run.ground": "被带走 · 回到当下", "run.boost": "太淡 · 深入",
    "prog.step": "第 {n}/{m} 步", "prog.next": "下一步", "prog.pause": "暂停——进度已保存", "prog.done": "本步完成", "prog.onward": "沿着小路继续", "prog.walk": "踏上石头，或稍等：小路会自己带你走", "prog.stop": "在这里停下 · 进度会保留", "pick.title": "选一个与你呼应的", "pick.of": "{c} · 第 {n}/{m}", "pick.touch": "轻触水面上的练习", "pick.skip": "跳过这一项", "prog.custom": "静默与意图",
    "fin.title": "现在水面如何？", "fin.friction": "有阻力吗？", "fin.save": "保存结果",
    "fr.none": "没有", "fr.tired": "疲惫", "fr.rushed": "匆忙", "fr.distracted": "分心", "fr.stopped_early": "中途停止",
    "done.title": "已记录", "done.calmer": "平静了 {n}", "done.same": "平稳", "done.more": "+{n}——这很正常，温柔对待自己", "done.again": "再待一会儿 · 5 分钟", "done.next": "下次复习窗口：{d}",
    "rh.title": "你的节律", "rh.sub": "练习如何改变你内心的水面。数据只保存在你这里。", "rh.sessions": "次练习", "rh.minutes": "分钟", "rh.shift": "平均变化", "rh.days": "平静的日子",
    "rh.wave": "之前 → 之后", "rh.best": "最能让你平静的", "rh.history": "历史", "rh.empty": "你的第一次练习会出现在这里。",
    "set.title": "设置", "set.lang": "语言", "set.sound": "呼吸提示音", "set.ambience": "自然之声", "set.weather": "天气", "set.wx.auto": "真实（按位置）", "set.intro": "重温从太空降临",
    "set.locate": "更新位置", "set.export": "导出数据", "set.reset": "重置进度", "set.resetConfirm": "重置全部进度？",
    "set.privacy": "位置和天气只用来描绘你的天空。坐标留在本设备；只有约 10 公里取整的点会发送给 Open-Meteo。",
    "set.storage": "存储：{s}", on: "开", off: "关",
    "sup.title": "支持这个项目", "sup.text": "无广告、无付费墙。如果内心安静了一点，可以在 Tribute 表达感谢。", "sup.btn": "在 Tribute 致谢",
    "resume.text": "继续「{t}」？", "resume.go": "继续", "err.load": "无法加载练习。", "src.lang": "该语言的指引正在准备中；当前显示为{l}。",
  };
  D.ja = {
    brand: "静かな水", "intro.locating": "あなたの居場所を探しています…", "intro.here": "あなたはここにいます", "intro.approx": "タイムゾーンからのおおよその位置", "intro.skip": "スキップ", "intro.breathe": "息を吐いて。たどり着きました。",
    "greet.morning": "おはようございます", "greet.day": "こんにちは", "greet.evening": "こんばんは", "greet.night": "静かな夜を",
    "wx.clear": "快晴", "wx.partly": "薄曇り", "wx.cloudy": "曇り", "wx.fog": "霧", "wx.rain": "雨", "wx.storm": "雷雨", "wx.snow": "雪",
    "home.quick": "クイック練習", "home.program": "今のためのプログラム", "home.choose": "練習を選ぶ", "home.hint": "石は生きています — 触れて、押して、タップして。",
    "nav.rhythm": "リズム", "nav.settings": "設定", "nav.support": "応援", "nav.home": "ホーム", "nav.back": "戻る",
    "choose.practices": "練習", "choose.programs": "プログラム", "choose.search": "検索…", "choose.all": "すべて", "choose.daily": "毎日", "choose.deep": "深い", "choose.empty": "見つかりません",
    "cat.breath": "呼吸", "cat.body": "身体", "cat.vision": "視覚", "cat.hearing": "聴覚", "cat.neuro": "脳トレ体操", "cat.attention": "注意", "cat.extra": "エクストラ", "cat.deep": "深い層",
    min: "分", sec: "秒",
    "arrive.state": "いま、心の水面はどれくらい波立っていますか？", "arrive.drag": "水面の上で石を動かして", "arrive.calm": "静寂", "arrive.restless": "嵐", "arrive.begin": "始める", "arrive.steps": "段階", "arrive.program": "プログラムの道のり",
    "lvl.0": "鏡のよう", "lvl.1": "とても穏やか", "lvl.2": "穏やか", "lvl.3": "さざ波", "lvl.4": "背景ノイズ", "lvl.5": "感じる", "lvl.6": "緊張", "lvl.7": "落ち着かない", "lvl.8": "過負荷", "lvl.9": "嵐", "lvl.10": "台風",
    "br.in": "吸う", "br.hold": "止める", "br.out": "吐く", "br.rest": "休む", "br.hum": "ハミング",
    "run.pause": "一時停止", "run.resume": "再開", "run.next": "次へ", "run.end": "終える", "run.eyes": "目を閉じる", "run.eyesOff": "目を開ける", "run.guide": "ガイド",
    "run.drift": "心がそれたと気づくたびに、水面に触れて戻りましょう。", "run.returns": "回 戻った", "run.go": "始める", "run.ready": "ステップを読んでから始めましょう。タイマーは待っています。",
    "run.phase": "フェーズ {n}/{m}", "run.eyesHint": "画面を暗くしました — 音が導きます。タップで戻ります。", "run.ground": "流される · 地に足を", "run.boost": "弱い · 深める",
    "prog.step": "ステップ {n}/{m}", "prog.next": "次のステップ", "prog.pause": "一時停止 — 進捗は保存済み", "prog.done": "ステップ完了", "prog.onward": "小道の先へ", "prog.walk": "石に足をのせるか、待っていて。道がひとりでに導きます", "prog.stop": "ここで止まる · 道のりは保存されます", "pick.title": "心に響くものを選んで", "pick.of": "{c} · {n}/{m}", "pick.touch": "水面の練習に触れて", "pick.skip": "これは飛ばす", "prog.custom": "静けさと意図",
    "fin.title": "いま、水面は？", "fin.friction": "抵抗はありましたか？", "fin.save": "結果を保存",
    "fr.none": "なし", "fr.tired": "疲れ", "fr.rushed": "焦り", "fr.distracted": "気が散った", "fr.stopped_early": "途中で中断",
    "done.title": "記録しました", "done.calmer": "{n} 穏やかに", "done.same": "変わらず", "done.more": "+{n} — そんな日もあります。自分にやさしく", "done.again": "もう少しここに · 5分", "done.next": "次の復習タイミング: {d}",
    "rh.title": "あなたのリズム", "rh.sub": "練習が心の水面をどう変えるか。データはあなたの手元だけに。", "rh.sessions": "回の練習", "rh.minutes": "分", "rh.shift": "平均変化", "rh.days": "穏やかな日",
    "rh.wave": "前 → 後", "rh.best": "あなたを最も落ち着かせるもの", "rh.history": "履歴", "rh.empty": "最初の練習がここに表示されます。",
    "set.title": "設定", "set.lang": "言語", "set.sound": "呼吸の合図音", "set.ambience": "自然の音", "set.weather": "天気", "set.wx.auto": "実際の天気（位置情報）", "set.intro": "宇宙からの到着をもう一度",
    "set.locate": "位置情報を更新", "set.export": "データを書き出す", "set.reset": "進捗をリセット", "set.resetConfirm": "すべての進捗をリセットしますか？",
    "set.privacy": "位置情報と天気はあなたの空を描くためだけに使います。座標は端末に残り、Open-Meteo へは約10kmに丸めた地点だけが送られます。",
    "set.storage": "保存先: {s}", on: "オン", off: "オフ",
    "sup.title": "プロジェクトを応援", "sup.text": "広告なし、課金なし。心が少し静かになったら、Tribute で感謝を伝えられます。", "sup.btn": "Tribute で感謝する",
    "resume.text": "「{t}」を続けますか？", "resume.go": "続ける", "err.load": "練習を読み込めませんでした。", "src.lang": "この言語のガイドは準備中です。{l}で表示しています。",
  };
  D.ko = {
    brand: "고요한 물", "intro.locating": "당신이 있는 곳을 찾는 중…", "intro.here": "당신은 여기에 있어요", "intro.approx": "시간대로 추정한 대략의 위치", "intro.skip": "건너뛰기", "intro.breathe": "숨을 내쉬세요. 도착했어요.",
    "greet.morning": "좋은 아침", "greet.day": "좋은 오후", "greet.evening": "좋은 저녁", "greet.night": "고요한 밤",
    "wx.clear": "맑음", "wx.partly": "구름 조금", "wx.cloudy": "흐림", "wx.fog": "안개", "wx.rain": "비", "wx.storm": "뇌우", "wx.snow": "눈",
    "home.quick": "빠른 수련", "home.program": "지금을 위한 프로그램", "home.choose": "수련 고르기", "home.hint": "돌은 살아 있어요 — 만지고, 밀고, 눌러 보세요.",
    "nav.rhythm": "리듬", "nav.settings": "설정", "nav.support": "후원", "nav.home": "홈", "nav.back": "뒤로",
    "choose.practices": "수련", "choose.programs": "프로그램", "choose.search": "검색…", "choose.all": "전체", "choose.daily": "매일", "choose.deep": "심화", "choose.empty": "찾을 수 없어요",
    "cat.breath": "호흡", "cat.body": "몸", "cat.vision": "시각", "cat.hearing": "청각", "cat.neuro": "뇌체조", "cat.attention": "주의", "cat.extra": "엑스트라", "cat.deep": "깊은 층",
    min: "분", sec: "초",
    "arrive.state": "지금 마음속 물결은 얼마나 일렁이나요?", "arrive.drag": "물 위에서 돌을 움직여 보세요", "arrive.calm": "잔잔", "arrive.restless": "폭풍", "arrive.begin": "시작", "arrive.steps": "단계", "arrive.program": "프로그램 경로",
    "lvl.0": "거울처럼 잔잔", "lvl.1": "아주 평온", "lvl.2": "평온", "lvl.3": "잔물결", "lvl.4": "배경 소음", "lvl.5": "느껴짐", "lvl.6": "긴장", "lvl.7": "불안", "lvl.8": "과부하", "lvl.9": "폭풍", "lvl.10": "태풍",
    "br.in": "들숨", "br.hold": "멈춤", "br.out": "날숨", "br.rest": "쉼", "br.hum": "허밍",
    "run.pause": "일시정지", "run.resume": "계속", "run.next": "다음", "run.end": "마치기", "run.eyes": "눈 감기", "run.eyesOff": "눈 뜨기", "run.guide": "안내",
    "run.drift": "마음이 떠났다는 걸 알아차릴 때마다 물을 만지고 돌아오세요.", "run.returns": "번 돌아옴", "run.go": "시작", "run.ready": "단계를 읽고 시작하세요. 타이머가 기다려요.",
    "run.phase": "{n}/{m} 단계", "run.eyesHint": "화면을 어둡게 했어요 — 소리가 안내해요. 탭하면 열려요.", "run.ground": "휩쓸림 · 중심 잡기", "run.boost": "약함 · 깊게",
    "prog.step": "{n}/{m} 단계", "prog.next": "다음 단계", "prog.pause": "일시정지 — 진행 저장됨", "prog.done": "단계 완료", "prog.onward": "오솔길을 따라", "prog.walk": "돌을 밟거나 기다리세요. 길이 저절로 이어집니다", "prog.stop": "여기서 멈추기 · 경로가 저장됩니다", "pick.title": "마음에 닿는 것을 고르세요", "pick.of": "{c} · {n}/{m}", "pick.touch": "물 위의 연습을 터치하세요", "pick.skip": "이번 것은 건너뛰기", "prog.custom": "고요와 의도",
    "fin.title": "지금 물결은 어떤가요?", "fin.friction": "저항이 있었나요?", "fin.save": "결과 저장",
    "fr.none": "없음", "fr.tired": "피곤", "fr.rushed": "서두름", "fr.distracted": "산만", "fr.stopped_early": "중단함",
    "done.title": "기록했어요", "done.calmer": "{n}만큼 차분해짐", "done.same": "그대로", "done.more": "+{n} — 그럴 수 있어요. 자신에게 다정하게", "done.again": "조금 더 머물기 · 5분", "done.next": "다음 복습 시점: {d}",
    "rh.title": "나의 리듬", "rh.sub": "수련이 마음속 물결을 어떻게 바꾸는지. 데이터는 당신에게만 있어요.", "rh.sessions": "회 수련", "rh.minutes": "분", "rh.shift": "평균 변화", "rh.days": "평온한 날",
    "rh.wave": "전 → 후", "rh.best": "가장 차분하게 해 주는 것", "rh.history": "기록", "rh.empty": "첫 수련이 여기에 나타나요.",
    "set.title": "설정", "set.lang": "언어", "set.sound": "호흡 신호음", "set.ambience": "자연의 소리", "set.weather": "날씨", "set.wx.auto": "실제 날씨(위치 기반)", "set.intro": "우주에서 도착 다시 보기",
    "set.locate": "위치 업데이트", "set.export": "데이터 내보내기", "set.reset": "진행 초기화", "set.resetConfirm": "모든 진행을 초기화할까요?",
    "set.privacy": "위치와 날씨는 하늘을 그리는 데만 쓰여요. 좌표는 기기에 남고, Open-Meteo에는 약 10km로 반올림한 지점만 전송돼요.",
    "set.storage": "저장소: {s}", on: "켜짐", off: "꺼짐",
    "sup.title": "프로젝트 후원", "sup.text": "광고도 유료 장벽도 없어요. 마음이 조금 고요해졌다면 Tribute에서 감사를 전할 수 있어요.", "sup.btn": "Tribute로 감사하기",
    "resume.text": "「{t}」 계속할까요?", "resume.go": "계속", "err.load": "수련을 불러오지 못했어요.", "src.lang": "이 언어의 안내는 준비 중이에요. {l}(으)로 보여 드려요.",
  };

  const LANG_NAMES = Object.fromEntries(LANGS);
  let current = "en";
  const content = {}; // lang -> overlay

  function detect(tg) {
    let saved = null;
    try { saved = localStorage.getItem("dsm_lang_v1"); } catch (_) {}
    if (saved && D[saved]) return saved;
    const cands = [];
    try { const u = tg && tg.initDataUnsafe && tg.initDataUnsafe.user; if (u && u.language_code) cands.push(u.language_code); } catch (_) {}
    (navigator.languages || [navigator.language || "en"]).forEach((l) => cands.push(l));
    for (const c of cands) {
      const k = String(c || "").toLowerCase().split(/[-_]/)[0];
      if (D[k]) return k;
      if (k === "be" || k === "kk" || k === "ky") return "ru";
    }
    return "en";
  }

  /* ---- v5.1: needs, shore planes, gates, rites (ru + en; other languages fall back to en) */
  Object.assign(D.en, {
    "need.q": "How are you right now?",
    "need.calm": "Calm down", "need.energy": "Wake up", "need.focus": "Gather focus", "need.ground": "Back to the body",
    "need.release": "Release tension", "need.sleep": "Fall asleep", "need.eyes": "Rest the eyes", "need.deep": "Silence",
    "home.now": "for you now", "home.path": "Path of the day", "home.shore": "The shore", "home.shoreSub": "{n} stones · {k} yours",
    "plane.need": "State", "plane.element": "Element", "plane.depth": "Depth", "plane.mine": "Mine",
    "el.air": "Wind · breath", "el.light": "Light · sight", "el.echo": "Echo · hearing", "el.earth": "Earth · body", "el.water": "Water · attention", "el.grove": "Grove · movement",
    "depth.1": "Spring", "depth.2": "Stream", "depth.3": "River", "depth.4": "Depth",
    "shore.rites": "Living stories", "shore.rite": "living story", "shore.locked": "Under water for now · {s} practices · {d} days to go",
    "shore.mineEmpty": "Your stones will gather here after the first practice.",
    "lock.title": "This stone is still under water",
    "lock.text": "It usually surfaces after {s} more practices and {d} more days of regular practice.",
    "lock.why": "Deep and intense practices work best on a trained base. If you already have experience, you can lift it consciously.",
    "lock.open": "Lift it consciously",
    "set.legacy": "Classic interface",
    "rite.ciklicheskoe-dyhanie-s-pauzoj": "Wim Hof–style breathing",
    "whm.kicker": "Breath · a year of the lake in one round",
    "whm.setupTitle": "Before you begin",
    "whm.safetyTitle": "Safety — always",
    "whm.safe1": "Lie down on dry land: a bed or a mat. Never in water, in a bath, in the shower, while driving or standing.",
    "whm.safe2": "Tingling and light-headedness are normal; darkening vision, cramps or fear — stop and breathe quietly through the nose.",
    "whm.safe3": "Not for pregnancy, epilepsy, heart disease, a tendency to faint, or panic disorder.",
    "whm.safe4": "The hold ends when your body asks for air — never for a number.",
    "whm.breaths": "Breaths", "whm.rounds": "Rounds", "whm.pace": "Pace", "whm.calm": "calm", "whm.std": "steady", "whm.fast": "fast",
    "whm.voice": "Voice", "whm.eyes": "Eyes closed",
    "whm.last": "Last time", "whm.rule": "Breathe in fully through belly and chest; let the exhale simply go.",
    "whm.agree": "I'm on dry land — begin", "whm.start": "Begin",
    "whm.round": "Round {n} of {m}", "whm.roundShort": "round {n}",
    "whm.breatheHint": "In — full, belly then chest. Out — just let go, not to the end.",
    "whm.lastOut": "Last exhale — let the air go… and don't breathe in",
    "whm.hold": "Stillness", "whm.holdHint": "Don't breathe. When your body asks for air by itself — touch the water.",
    "whm.recover": "Full breath in — and hold", "whm.recoverHint": "{n} seconds. Gentle squeeze upward, face soft, no strain.",
    "whm.rest": "Two easy breaths", "whm.after": "Let the breath go", "whm.afterHint": "Lie still for a minute or two. Breath comes by itself. Notice warmth, quiet, clarity.",
    "whm.noRace": "Holds usually grow from round to round. It's not a race — not even with yourself.",
    "whm.done": "Done",
    "whm.v.begin": "Breathe deeply. Full breath in, and let it go.", "whm.v.again": "Again. Deep breath in, let it go.",
    "whm.v.last": "Last exhale. Let it all go, and don't breathe in.", "whm.v.hold": "Stillness.",
    "whm.v.minutes": "Minute {m}.", "whm.v.free": "If you need air, breathe in.",
    "whm.v.recover": "Breathe in fully, and hold.", "whm.v.release": "Let it go.", "whm.v.rest": "Two easy breaths.",
    "whm.v.after": "Let the breath go. Just lie still.",
    "whm.vs.sub": "Three rounds · about 12 minutes · lying down",
    "whm.vs.tide": "First, the tide. Thirty deep breaths: in fully, belly then chest. Out — you simply let it go.",
    "whm.vs.still": "Then the ebb. One last exhale, and stillness. The lake freezes. You don't breathe until your body asks for air by itself.",
    "whm.vs.spring": "Then touch the water. One full breath in — hold it while the ice melts.",
    "whm.vs.ring": "Let go. A ring spreads across the water. Three times like this.",
    "whm.vs.land": "Only on dry land: lie on a bed or a mat.",
    "whm.vs.never": "Never in water, a bath or the shower, never driving or standing — here you can pass out without any warning.",
    "whm.vs.notfor": "Not for pregnancy, epilepsy, heart disease, a tendency to faint or panic disorder.",
    "whm.vs.signs": "Tingling and a light head are normal. If your vision darkens, something cramps or fear comes — stop and breathe quietly through the nose.",
    "whm.vs.noise": "How much noise is in your head right now?",
    "whm.vs.readyFirst": "If you're lying on dry land and all of this is about you — touch the stone.",
    "whm.vs.ready": "When you're ready — touch the stone.",
    "whm.o.breaths": "{n} breaths", "whm.o.rounds": "{n} rounds", "whm.o.paceLead": "pace",
    "whm.o.pace.calm": "unhurried", "whm.o.pace.std": "steady", "whm.o.pace.fast": "brisk",
    "whm.o.guideLead": "guided by", "whm.o.guide.sound": "breath and a bowl", "whm.o.guide.voice": "a voice",
    "whm.o.eyesOpen": "eyes open", "whm.o.eyesClosed": "eyes closed",
    "whm.o.tapHint": "Your session. Touch a highlighted word to change it.",
    "whm.vs.scroll": "Scroll down: preparation and your session settings are below",
    "whm.o.lastLead": "last breath:", "whm.o.fullPreOff": "straight into the hold", "whm.o.fullPreOn": "10 s on full lungs first",
    "whm.o.recoveryLead": "recovery breath held for", "whm.o.recovery": "{n} s",
    "whm.fullIn": "Last breath in — full, and hold",
    "whm.o.voiceWeak": "This device only has a mechanical voice, so breath and the bowl will guide you. For a living voice on iPhone: Settings → Accessibility → Spoken Content → Voices → pick an Enhanced or Premium voice.",
  });
  Object.assign(D.ru, {
    "need.q": "Как ты сейчас?",
    "need.calm": "Успокоиться", "need.energy": "Взбодриться", "need.focus": "Собраться", "need.ground": "Вернуться в тело",
    "need.release": "Снять напряжение", "need.sleep": "Уснуть", "need.eyes": "Разгрузить глаза", "need.deep": "Тишина",
    "home.now": "сейчас для тебя", "home.path": "Тропа дня", "home.shore": "Берег", "home.shoreSub": "{n} камней · {k} твоих",
    "plane.need": "Состояние", "plane.element": "Стихия", "plane.depth": "Глубина", "plane.mine": "Мои",
    "el.air": "Ветер · дыхание", "el.light": "Свет · зрение", "el.echo": "Эхо · слух", "el.earth": "Земля · тело", "el.water": "Вода · внимание", "el.grove": "Роща · движение",
    "depth.1": "Родник", "depth.2": "Ручей", "depth.3": "Река", "depth.4": "Глубина",
    "shore.rites": "Живые сюжеты", "shore.rite": "живой сюжет", "shore.locked": "Пока под водой · ещё {s} практик · {d} дн.",
    "shore.mineEmpty": "Здесь соберутся твои камни после первой практики.",
    "lock.title": "Этот камень пока под водой",
    "lock.text": "Обычно он всплывает после ещё {s} практик и {d} дней регулярной практики.",
    "lock.why": "Глубокие и интенсивные практики лучше работают на натренированной базе. Если опыт уже есть — можно поднять его осознанно.",
    "lock.open": "Поднять осознанно",
    "set.legacy": "Старый интерфейс",
    "rite.ciklicheskoe-dyhanie-s-pauzoj": "Дыхание в стиле Вима Хофа",
    "whm.kicker": "Дыхание · год озера за один круг",
    "whm.setupTitle": "Перед началом",
    "whm.safetyTitle": "Безопасность — всегда",
    "whm.safe1": "Ляг на суше: кровать или коврик. Никогда в воде, ванне, душе, за рулём или стоя.",
    "whm.safe2": "Покалывание и лёгкость в голове — норма; потемнение в глазах, судороги или страх — остановись и дыши тихо носом.",
    "whm.safe3": "Не при беременности, эпилепсии, болезнях сердца, склонности к обморокам и паническом расстройстве.",
    "whm.safe4": "Задержка заканчивается, когда тело само просит вдох, — не ради цифры.",
    "whm.breaths": "Вдохов", "whm.rounds": "Кругов", "whm.pace": "Темп", "whm.calm": "спокойно", "whm.std": "ровно", "whm.fast": "быстро",
    "whm.voice": "Голос", "whm.eyes": "Глаза закрыты",
    "whm.last": "В прошлый раз", "whm.rule": "Вдох — полный, животом и грудью; выдох просто отпускаешь.",
    "whm.agree": "Я на суше — начать", "whm.start": "Начать",
    "whm.round": "Круг {n} из {m}", "whm.roundShort": "круг {n}",
    "whm.breatheHint": "Вдох — полный, живот, затем грудь. Выдох — просто отпусти, не до конца.",
    "whm.lastOut": "Последний выдох — отпусти воздух… и не вдыхай",
    "whm.hold": "Тишина", "whm.holdHint": "Не дыши. Когда тело само попросит вдох — коснись воды.",
    "whm.recover": "Полный вдох — и держи", "whm.recoverHint": "{n} секунд. Мягкое давление вверх, лицо расслаблено, без натуги.",
    "whm.rest": "Два спокойных вдоха", "whm.after": "Отпусти дыхание", "whm.afterHint": "Полежи минуту-другую. Дыхание идёт само. Заметь тепло, тишину, ясность.",
    "whm.noRace": "Задержки обычно растут от круга к кругу. Это не соревнование — даже с собой.",
    "whm.done": "Готово",
    "whm.v.begin": "Дыши глубоко. Полный вдох — и отпусти.", "whm.v.again": "Снова. Глубокий вдох — отпусти.",
    "whm.v.last": "Последний выдох. Отпусти всё — и не вдыхай.", "whm.v.hold": "Тишина.",
    "whm.v.minutes": "Минута {m}.", "whm.v.free": "Если нужно — вдыхай.",
    "whm.v.recover": "Полный вдох — и держи.", "whm.v.release": "Отпусти.", "whm.v.rest": "Два спокойных вдоха.",
    "whm.v.after": "Отпусти дыхание. Просто полежи.",
    "whm.vs.sub": "Три круга · около 12 минут · лёжа",
    "whm.vs.tide": "Сначала прилив. Тридцать глубоких вдохов: вдох полный — живот, затем грудь. Выдох просто отпускаешь.",
    "whm.vs.still": "Потом отлив. Последний выдох — и тишина. Озеро замерзает. Ты не дышишь, пока тело само не попросит вдох.",
    "whm.vs.spring": "Тогда коснись воды. Полный вдох — и держи, пока тает лёд.",
    "whm.vs.ring": "Отпусти. По воде расходится круг. Так три раза.",
    "whm.vs.land": "Только на суше: ляг на кровать или коврик.",
    "whm.vs.never": "Никогда в воде, в ванне, в душе, за рулём и стоя — здесь можно потерять сознание без всякого предупреждения.",
    "whm.vs.notfor": "Не при беременности, эпилепсии, болезнях сердца, склонности к обморокам и паническом расстройстве.",
    "whm.vs.signs": "Покалывание и лёгкость в голове — норма. Темнеет в глазах, сводит или приходит страх — остановись и дыши тихо носом.",
    "whm.vs.noise": "Сколько шума в голове прямо сейчас?",
    "whm.vs.readyFirst": "Если ты лежишь на суше и всё это про тебя — коснись камня.",
    "whm.vs.ready": "Когда будешь готов — коснись камня.",
    "whm.o.breaths": "{n} вдохов", "whm.o.rounds": "{n} круга", "whm.o.paceLead": "темп",
    "whm.o.pace.calm": "неспешный", "whm.o.pace.std": "ровный", "whm.o.pace.fast": "бодрый",
    "whm.o.guideLead": "ведут", "whm.o.guide.sound": "дыхание и чаша", "whm.o.guide.voice": "голос",
    "whm.o.eyesOpen": "глаза открыты", "whm.o.eyesClosed": "глаза закрыты",
    "whm.o.tapHint": "Твой сеанс. Коснись выделенного слова, чтобы его поменять.",
    "whm.vs.scroll": "Листай вниз: там подготовка и настройки сеанса",
    "whm.o.lastLead": "последний вдох:", "whm.o.fullPreOff": "сразу в задержку", "whm.o.fullPreOn": "сначала 10 сек на полных лёгких",
    "whm.o.recoveryLead": "вдох-удержание", "whm.o.recovery": "{n} сек",
    "whm.fullIn": "Последний вдох — полный, и держи",
    "whm.o.voiceWeak": "На этом устройстве только механический голос, поэтому поведут дыхание и чаша. Чтобы голос был живым на iPhone: Настройки → Универсальный доступ → Устный контент → Голоса → выбери «улучшенный» или «премиум».",
  });


  /* ---- v5.3: the person's own shore (favourite stones by home) */
  Object.assign(D.en, { "pin.hint": "Hold a stone to lay it by your home", "pin.add": "keep by home", "pin.remove": "take away from home", "pin.added": "The stone now lies by your home", "pin.removed": "The stone went back to the shore" });
  Object.assign(D.ru, { "pin.hint": "Удержи камень — он ляжет у дома", "pin.add": "положить у дома", "pin.remove": "убрать с главной", "pin.added": "Камень теперь лежит у дома", "pin.removed": "Камень вернулся на берег" });
  Object.assign(D.uk, { "pin.hint": "Утримай камінь — він ляже біля дому", "pin.add": "покласти біля дому", "pin.remove": "прибрати з головної", "pin.added": "Камінь тепер лежить біля дому", "pin.removed": "Камінь повернувся на берег" });
  Object.assign(D.es, { "pin.hint": "Mantén pulsada una piedra para dejarla junto a tu casa", "pin.add": "dejar junto a casa", "pin.remove": "quitar de inicio", "pin.added": "La piedra ya está junto a tu casa", "pin.removed": "La piedra volvió a la orilla" });
  Object.assign(D.fr, { "pin.hint": "Garde le doigt sur une pierre pour la poser près de chez toi", "pin.add": "poser près de chez moi", "pin.remove": "retirer de l'accueil", "pin.added": "La pierre est maintenant près de chez toi", "pin.removed": "La pierre est retournée sur la rive" });
  Object.assign(D.de, { "pin.hint": "Halte einen Stein, um ihn vor dein Zuhause zu legen", "pin.add": "vors Zuhause legen", "pin.remove": "vom Start entfernen", "pin.added": "Der Stein liegt jetzt vor deinem Zuhause", "pin.removed": "Der Stein ist zurück am Ufer" });
  Object.assign(D.it, { "pin.hint": "Tieni premuta una pietra per posarla vicino a casa", "pin.add": "posa vicino a casa", "pin.remove": "togli dalla home", "pin.added": "Ora la pietra è vicino a casa", "pin.removed": "La pietra è tornata sulla riva" });
  Object.assign(D.pt, { "pin.hint": "Segure uma pedra para deixá-la perto de casa", "pin.add": "deixar perto de casa", "pin.remove": "tirar do início", "pin.added": "A pedra agora está perto de casa", "pin.removed": "A pedra voltou à margem" });
  Object.assign(D.tr, { "pin.hint": "Bir taşı evinin yanına koymak için basılı tut", "pin.add": "evin yanına koy", "pin.remove": "ana ekrandan kaldır", "pin.added": "Taş artık evinin yanında", "pin.removed": "Taş kıyıya döndü" });
  Object.assign(D.th, { "pin.hint": "แตะค้างที่ก้อนหินเพื่อวางไว้ใกล้บ้าน", "pin.add": "วางไว้ใกล้บ้าน", "pin.remove": "เอาออกจากหน้าแรก", "pin.added": "ก้อนหินอยู่ใกล้บ้านแล้ว", "pin.removed": "ก้อนหินกลับไปที่ฝั่งแล้ว" });
  Object.assign(D.vi, { "pin.hint": "Giữ một hòn đá để đặt nó cạnh nhà", "pin.add": "đặt cạnh nhà", "pin.remove": "bỏ khỏi trang chính", "pin.added": "Hòn đá giờ nằm cạnh nhà bạn", "pin.removed": "Hòn đá đã trở về bờ" });
  Object.assign(D.id, { "pin.hint": "Tahan sebuah batu untuk menaruhnya di dekat rumah", "pin.add": "taruh di dekat rumah", "pin.remove": "hapus dari beranda", "pin.added": "Batu kini ada di dekat rumahmu", "pin.removed": "Batu kembali ke tepi" });
  Object.assign(D.zh, { "pin.hint": "长按石头，把它放在家门口", "pin.add": "放在家门口", "pin.remove": "从首页移走", "pin.added": "石头已放在你家门口", "pin.removed": "石头回到了岸边" });
  Object.assign(D.ja, { "pin.hint": "石を長押しすると家のそばに置けます", "pin.add": "家のそばに置く", "pin.remove": "ホームから外す", "pin.added": "石は家のそばに置かれました", "pin.removed": "石は岸に戻りました" });
  Object.assign(D.ko, { "pin.hint": "돌을 길게 눌러 집 앞에 놓으세요", "pin.add": "집 앞에 두기", "pin.remove": "홈에서 치우기", "pin.added": "돌이 이제 집 앞에 있어요", "pin.removed": "돌이 물가로 돌아갔어요" });
  // two channels (gaze / attention) for «Развязка» and «Вращение внимания»
  /* ---- places of solitude: the word in the corner of the home screen */
  Object.assign(D.en, {"place.here": "here", "place.hereLong": "where I am now", "place.shore": "shore", "place.forest": "forest fire", "place.yard": "quiet yard", "place.roof": "city rooftop"});
  Object.assign(D.ru, {"place.here": "здесь", "place.hereLong": "там, где я сейчас", "place.shore": "берег", "place.forest": "лес у костра", "place.yard": "тихий двор", "place.roof": "крыша города"});
  Object.assign(D.uk, {"place.here": "тут", "place.hereLong": "там, де я зараз", "place.shore": "берег", "place.forest": "ліс біля вогнища", "place.yard": "тихий двір", "place.roof": "дах міста"});
  Object.assign(D.es, {"place.here": "aquí", "place.hereLong": "donde estoy ahora", "place.shore": "orilla", "place.forest": "fogata en el bosque", "place.yard": "patio tranquilo", "place.roof": "azotea de la ciudad"});
  Object.assign(D.fr, {"place.here": "ici", "place.hereLong": "là où je suis", "place.shore": "rivage", "place.forest": "feu en forêt", "place.yard": "cour tranquille", "place.roof": "toit de la ville"});
  Object.assign(D.de, {"place.here": "hier", "place.hereLong": "wo ich gerade bin", "place.shore": "Ufer", "place.forest": "Feuer im Wald", "place.yard": "stiller Hof", "place.roof": "Dach der Stadt"});
  Object.assign(D.it, {"place.here": "qui", "place.hereLong": "dove sono ora", "place.shore": "riva", "place.forest": "fuoco nel bosco", "place.yard": "cortile tranquillo", "place.roof": "tetto della città"});
  Object.assign(D.pt, {"place.here": "aqui", "place.hereLong": "onde estou agora", "place.shore": "margem", "place.forest": "fogueira na floresta", "place.yard": "pátio tranquilo", "place.roof": "terraço da cidade"});
  Object.assign(D.tr, {"place.here": "burası", "place.hereLong": "şu an olduğum yer", "place.shore": "kıyı", "place.forest": "ormanda ateş", "place.yard": "sessiz avlu", "place.roof": "şehrin çatısı"});
  Object.assign(D.th, {"place.here": "ที่นี่", "place.hereLong": "ที่ที่ฉันอยู่ตอนนี้", "place.shore": "ริมน้ำ", "place.forest": "กองไฟในป่า", "place.yard": "ลานบ้านเงียบสงบ", "place.roof": "ดาดฟ้าในเมือง"});
  Object.assign(D.vi, {"place.here": "ở đây", "place.hereLong": "nơi tôi đang ở", "place.shore": "bờ nước", "place.forest": "lửa trại trong rừng", "place.yard": "sân nhà yên tĩnh", "place.roof": "sân thượng thành phố"});
  Object.assign(D.id, {"place.here": "di sini", "place.hereLong": "tempatku sekarang", "place.shore": "tepian", "place.forest": "api unggun di hutan", "place.yard": "halaman yang tenang", "place.roof": "atap kota"});
  Object.assign(D.zh, {"place.here": "此处", "place.hereLong": "我现在所在之处", "place.shore": "水岸", "place.forest": "林间篝火", "place.yard": "安静的庭院", "place.roof": "城市屋顶"});
  Object.assign(D.ja, {"place.here": "ここ", "place.hereLong": "いま自分がいる場所", "place.shore": "水辺", "place.forest": "森の焚き火", "place.yard": "静かな中庭", "place.roof": "街の屋上"});
  Object.assign(D.ko, {"place.here": "여기", "place.hereLong": "지금 내가 있는 곳", "place.shore": "물가", "place.forest": "숲속 모닥불", "place.yard": "조용한 마당", "place.roof": "도시의 옥상"});
  Object.assign(D.en, { "two.gaze": "Gaze", "two.attn": "Attention", "two.e.orbit": "traces the circle, clockwise", "two.e.center": "rests softly on the centre", "two.e.soft": "soft, looking through the centre", "two.e.still": "closed, or still at the centre", "two.a.with": "moves together with the gaze", "two.a.center": "stays still at the centre", "two.a.cw": "glides around the circle, clockwise", "two.a.ccw": "glides around, counter-clockwise", "two.a.field": "takes in the whole field at once", "two.a.here": "notices where it is right now", "two.a.small": "a small circle, close in front", "two.a.snag": "a big circle: notice where it snags", "two.a.home": "settles back into the body" });
  Object.assign(D.ru, { "two.gaze": "Взгляд", "two.attn": "Внимание", "two.e.orbit": "идёт по кругу по часовой", "two.e.center": "мягко стоит в центре", "two.e.soft": "мягкий, сквозь центр", "two.e.still": "закрыт или неподвижно в центре", "two.a.with": "движется вместе со взглядом", "two.a.center": "спокойно держится в центре", "two.a.cw": "скользит по кругу по часовой", "two.a.ccw": "скользит против часовой", "two.a.field": "охватывает всё поле сразу", "two.a.here": "замечает, где оно сейчас", "two.a.small": "малый круг, близко перед тобой", "two.a.snag": "большой круг: заметь, где цепляется", "two.a.home": "опускается обратно в тело" });
  Object.assign(D.uk, { "two.gaze": "Погляд", "two.attn": "Увага", "two.e.orbit": "йде по колу за годинниковою", "two.e.center": "м'яко стоїть у центрі", "two.e.soft": "м'який, крізь центр", "two.e.still": "заплющений або нерухомо в центрі", "two.a.with": "рухається разом із поглядом", "two.a.center": "спокійно тримається в центрі", "two.a.cw": "ковзає по колу за годинниковою", "two.a.ccw": "ковзає проти годинникової", "two.a.field": "охоплює все поле одразу", "two.a.here": "помічає, де вона зараз", "two.a.small": "мале коло, близько перед тобою", "two.a.snag": "велике коло: помічай, де чіпляється", "two.a.home": "опускається назад у тіло" });
  Object.assign(D.es, { "two.gaze": "Mirada", "two.attn": "Atención", "two.e.orbit": "recorre el círculo en sentido horario", "two.e.center": "descansa suave en el centro", "two.e.soft": "suave, a través del centro", "two.e.still": "cerrada o quieta en el centro", "two.a.with": "se mueve junto con la mirada", "two.a.center": "se queda quieta en el centro", "two.a.cw": "se desliza por el círculo en sentido horario", "two.a.ccw": "se desliza en sentido antihorario", "two.a.field": "abarca todo el campo a la vez", "two.a.here": "nota dónde está ahora", "two.a.small": "un círculo pequeño, cerca, delante", "two.a.snag": "un círculo grande: nota dónde se engancha", "two.a.home": "vuelve a posarse en el cuerpo" });
  Object.assign(D.fr, { "two.gaze": "Regard", "two.attn": "Attention", "two.e.orbit": "suit le cercle dans le sens horaire", "two.e.center": "repose doucement au centre", "two.e.soft": "doux, à travers le centre", "two.e.still": "fermé, ou immobile au centre", "two.a.with": "avance avec le regard", "two.a.center": "reste immobile au centre", "two.a.cw": "glisse sur le cercle dans le sens horaire", "two.a.ccw": "glisse dans le sens antihoraire", "two.a.field": "embrasse tout le champ à la fois", "two.a.here": "remarque où elle se trouve", "two.a.small": "un petit cercle, tout près devant", "two.a.snag": "un grand cercle : remarque où elle accroche", "two.a.home": "revient se poser dans le corps" });
  Object.assign(D.de, { "two.gaze": "Blick", "two.attn": "Aufmerksamkeit", "two.e.orbit": "folgt dem Kreis im Uhrzeigersinn", "two.e.center": "ruht weich in der Mitte", "two.e.soft": "weich, durch die Mitte hindurch", "two.e.still": "geschlossen oder ruhig in der Mitte", "two.a.with": "bewegt sich mit dem Blick", "two.a.center": "bleibt ruhig in der Mitte", "two.a.cw": "gleitet im Uhrzeigersinn um den Kreis", "two.a.ccw": "gleitet gegen den Uhrzeigersinn", "two.a.field": "nimmt das ganze Feld zugleich wahr", "two.a.here": "bemerkt, wo sie gerade ist", "two.a.small": "ein kleiner Kreis, nah vor dir", "two.a.snag": "ein großer Kreis: bemerke, wo sie hängen bleibt", "two.a.home": "sinkt zurück in den Körper" });
  Object.assign(D.it, { "two.gaze": "Sguardo", "two.attn": "Attenzione", "two.e.orbit": "segue il cerchio in senso orario", "two.e.center": "riposa morbido al centro", "two.e.soft": "morbido, attraverso il centro", "two.e.still": "chiuso, o fermo al centro", "two.a.with": "si muove insieme allo sguardo", "two.a.center": "resta ferma al centro", "two.a.cw": "scivola lungo il cerchio in senso orario", "two.a.ccw": "scivola in senso antiorario", "two.a.field": "abbraccia tutto il campo insieme", "two.a.here": "nota dove si trova ora", "two.a.small": "un piccolo cerchio, vicino davanti a te", "two.a.snag": "un grande cerchio: nota dove si incaglia", "two.a.home": "torna a posarsi nel corpo" });
  Object.assign(D.pt, { "two.gaze": "Olhar", "two.attn": "Atenção", "two.e.orbit": "percorre o círculo no sentido horário", "two.e.center": "repousa suave no centro", "two.e.soft": "suave, através do centro", "two.e.still": "fechado, ou parado no centro", "two.a.with": "move-se junto com o olhar", "two.a.center": "fica parada no centro", "two.a.cw": "desliza pelo círculo no sentido horário", "two.a.ccw": "desliza no sentido anti-horário", "two.a.field": "abrange todo o campo de uma vez", "two.a.here": "nota onde está agora", "two.a.small": "um círculo pequeno, perto, à frente", "two.a.snag": "um círculo grande: nota onde ela prende", "two.a.home": "volta a pousar no corpo" });
  Object.assign(D.tr, { "two.gaze": "Bakış", "two.attn": "Dikkat", "two.e.orbit": "çemberi saat yönünde izler", "two.e.center": "yumuşakça merkezde durur", "two.e.soft": "yumuşak, merkezin içinden", "two.e.still": "kapalı ya da merkezde sabit", "two.a.with": "bakışla birlikte hareket eder", "two.a.center": "merkezde sakin kalır", "two.a.cw": "çember boyunca saat yönünde kayar", "two.a.ccw": "saat yönünün tersine kayar", "two.a.field": "tüm alanı bir anda kapsar", "two.a.here": "şu an nerede olduğunu fark eder", "two.a.small": "önünde, yakında küçük bir çember", "two.a.snag": "büyük bir çember: nerede takıldığını fark et", "two.a.home": "yeniden bedene yerleşir" });
  Object.assign(D.th, { "two.gaze": "สายตา", "two.attn": "ความใส่ใจ", "two.e.orbit": "เคลื่อนตามวงกลมตามเข็มนาฬิกา", "two.e.center": "พักนิ่งเบา ๆ ที่จุดกลาง", "two.e.soft": "นุ่มนวล มองทะลุจุดกลาง", "two.e.still": "หลับตา หรือนิ่งที่จุดกลาง", "two.a.with": "เคลื่อนไปพร้อมกับสายตา", "two.a.center": "นิ่งอยู่ที่จุดกลาง", "two.a.cw": "ไหลไปตามวงกลมตามเข็มนาฬิกา", "two.a.ccw": "ไหลทวนเข็มนาฬิกา", "two.a.field": "รับรู้ทั้งลานสายตาพร้อมกัน", "two.a.here": "สังเกตว่าตอนนี้อยู่ที่ไหน", "two.a.small": "วงกลมเล็ก ใกล้ ๆ ตรงหน้า", "two.a.snag": "วงกลมใหญ่: สังเกตว่าติดอยู่ตรงไหน", "two.a.home": "กลับมาพักในร่างกาย" });
  Object.assign(D.vi, { "two.gaze": "Ánh mắt", "two.attn": "Sự chú ý", "two.e.orbit": "đi theo vòng tròn theo chiều kim đồng hồ", "two.e.center": "nghỉ nhẹ nhàng ở tâm", "two.e.soft": "mềm, nhìn xuyên qua tâm", "two.e.still": "nhắm lại, hoặc đứng yên ở tâm", "two.a.with": "di chuyển cùng ánh mắt", "two.a.center": "đứng yên ở tâm", "two.a.cw": "lướt quanh vòng tròn theo chiều kim đồng hồ", "two.a.ccw": "lướt ngược chiều kim đồng hồ", "two.a.field": "bao trùm cả trường nhìn cùng lúc", "two.a.here": "nhận ra nó đang ở đâu", "two.a.small": "một vòng nhỏ, gần ngay trước mặt", "two.a.snag": "một vòng lớn: nhận ra chỗ nó bị vướng", "two.a.home": "lắng trở lại trong cơ thể" });
  Object.assign(D.id, { "two.gaze": "Pandangan", "two.attn": "Perhatian", "two.e.orbit": "menyusuri lingkaran searah jarum jam", "two.e.center": "diam lembut di tengah", "two.e.soft": "lembut, menembus titik tengah", "two.e.still": "terpejam, atau diam di tengah", "two.a.with": "bergerak bersama pandangan", "two.a.center": "tetap diam di tengah", "two.a.cw": "meluncur di lingkaran searah jarum jam", "two.a.ccw": "meluncur berlawanan jarum jam", "two.a.field": "merangkul seluruh bidang sekaligus", "two.a.here": "menyadari di mana ia sekarang", "two.a.small": "lingkaran kecil, dekat di depan", "two.a.snag": "lingkaran besar: sadari di mana ia tersangkut", "two.a.home": "kembali mengendap di tubuh" });
  Object.assign(D.zh, { "two.gaze": "目光", "two.attn": "注意力", "two.e.orbit": "沿圆圈顺时针移动", "two.e.center": "轻轻停在中心", "two.e.soft": "柔和，穿过中心看", "two.e.still": "闭上，或静止在中心", "two.a.with": "与目光一起移动", "two.a.center": "静静停在中心", "two.a.cw": "沿圆圈顺时针滑行", "two.a.ccw": "逆时针滑行", "two.a.field": "同时容纳整个视野", "two.a.here": "觉察它此刻在哪里", "two.a.small": "一个小圆，就在面前", "two.a.snag": "一个大圆：觉察它在哪里卡住", "two.a.home": "回落到身体里" });
  Object.assign(D.ja, { "two.gaze": "視線", "two.attn": "注意", "two.e.orbit": "円を時計回りにたどる", "two.e.center": "中心にやわらかくとどまる", "two.e.soft": "やわらかく、中心の向こうを見る", "two.e.still": "閉じるか、中心で静止", "two.a.with": "視線と一緒に動く", "two.a.center": "中心で静かにとどまる", "two.a.cw": "円を時計回りにすべる", "two.a.ccw": "反時計回りにすべる", "two.a.field": "視野全体を同時に受けとる", "two.a.here": "今どこにあるかに気づく", "two.a.small": "目の前の小さな円", "two.a.snag": "大きな円：どこで引っかかるかに気づく", "two.a.home": "からだへ戻って落ち着く" });
  Object.assign(D.ko, { "two.gaze": "시선", "two.attn": "주의", "two.e.orbit": "원을 시계 방향으로 따라간다", "two.e.center": "중심에 부드럽게 머문다", "two.e.soft": "부드럽게, 중심을 통과해 본다", "two.e.still": "감거나 중심에 고요히", "two.a.with": "시선과 함께 움직인다", "two.a.center": "중심에 고요히 머문다", "two.a.cw": "원을 따라 시계 방향으로 미끄러진다", "two.a.ccw": "반시계 방향으로 미끄러진다", "two.a.field": "시야 전체를 한꺼번에 담는다", "two.a.here": "지금 어디 있는지 알아차린다", "two.a.small": "눈앞 가까이 작은 원", "two.a.snag": "큰 원: 어디서 걸리는지 알아차린다", "two.a.home": "몸으로 다시 내려앉는다" });

  // «Туман над водой» — physiological sigh
  Object.assign(D.en, { "rite.fiziologicheskij-vzdoh": "Physiological sigh", "sigh.kicker": "Breath · mist over the water", "sigh.vs.sub": "one minute · five sighs",
    "sigh.vs.how": "Breathe in through the nose. Without breathing out, take one more short sip of air, to the very top. Then breathe out slowly through the mouth, until it's all gone.",
    "sigh.vs.touch": "A finger on the water is the inhale. Lift it and press again — the top-up sip. Let go — the long exhale. Or don't touch at all: the sound and the water will lead.",
    "sigh.vs.safe": "Sit or stand, nothing tight on the belly. Dizzy or short of air — breathe normally for a minute, then without the top-up.",
    "sigh.vs.noise": "How wound up are you right now, 0 to 10? The water will show it.",
    "sigh.o.min": "{n} min", "sigh.o.micOff": "don't listen", "sigh.o.micOn": "listen to my exhale",
    "sigh.last": "last time your exhale reached {s} s",
    "sigh.hint1": "finger on the water — inhale", "sigh.in": "in through the nose", "sigh.sip": "a little more", "sigh.out": "slowly out through the mouth",
    "sigh.longer": "the exhale may grow longer by itself", "sigh.after": "clear water", "sigh.outs": "exhale: {a} s → {b} s" });
  Object.assign(D.ru, { "rite.fiziologicheskij-vzdoh": "Физиологический вздох", "sigh.kicker": "Дыхание · туман над водой", "sigh.vs.sub": "одна минута · пять вздохов",
    "sigh.vs.how": "Вдох носом. Не выдыхая, ещё один короткий глоток воздуха — доверху. И медленный выдох ртом, до конца.",
    "sigh.vs.touch": "Палец на воде — вдох. Оторви и сразу прижми снова — дозахват. Отпусти — долгий выдох. Можно не касаться вовсе: поведут звук и вода.",
    "sigh.vs.safe": "Сидя или стоя, живот свободен. Закружилась голова или не хватает воздуха — минуту дыши обычно, дальше без дозахвата.",
    "sigh.vs.noise": "Насколько ты сейчас взведён, от 0 до 10? Вода покажет.",
    "sigh.o.min": "{n} мин", "sigh.o.micOff": "не слушать", "sigh.o.micOn": "слушать мой выдох",
    "sigh.last": "в прошлый раз выдох дошёл до {s} с",
    "sigh.hint1": "палец на воду — вдох", "sigh.in": "вдох носом", "sigh.sip": "ещё чуть-чуть", "sigh.out": "медленно выдыхай ртом",
    "sigh.longer": "выдох может стать длиннее сам", "sigh.after": "ясная вода", "sigh.outs": "выдох: {a} с → {b} с" });
  Object.assign(D.ru, {"scan.breath": "Дыхание: {a} → {b} в минуту", "scan.title":"Сканирование тела","scan.kicker":"Тело · свет идёт по воде от тебя к горизонту","scan.v1":"Ляг на спину. Руки вдоль тела.","scan.v2":"Озеро — это ты. У берега макушка, у горизонта стопы.","scan.v3":"Тёплый свет пройдёт по воде зона за зоной. Просто смотри, что там есть.","scan.v4":"Есть ощущение — коснись воды. Пусто — тоже ответ.","scan.v5":"Подержи палец на воде, и свет подождёт.","scan.v6":"Телефон можно положить на грудь: он почувствует дыхание.","scan.go":"лечь","scan.len3":"3 минуты","scan.len5":"5 минут","scan.len10":"10 минут","scan.arrive":"Тело на опоре","scan.arriveHint":"Пара обычных выдохов. Глаза можно закрыть.","scan.all":"Всё тело — одно поле","scan.allHint":"Макушка, стопы и всё между ними сразу.","scan.out":"Открой глаза, когда захочешь","scan.stay":"Свет ждёт. Прижми зону к опоре или пошевели ей чуть-чуть.","scan.done":"готово","scan.back":"Продолжим: {z}","scan.z.crown":"Макушка","scan.z.skull":"Свод черепа","scan.z.brow":"Лоб","scan.z.lids":"Веки","scan.z.eyes":"Глаза","scan.z.temples":"Виски","scan.z.ears":"Уши","scan.z.nose":"Воздух у ноздрей","scan.z.jaw":"Челюсть","scan.z.mouth":"Язык, губы","scan.z.nape":"Затылок и шея","scan.z.throat":"Горло","scan.z.shoulders":"Плечи. Сравни их","scan.z.armR":"Правая рука","scan.z.handR":"Правая кисть","scan.z.fingersR":"Пальцы, по одному","scan.z.armL":"Левая рука","scan.z.handL":"Левая кисть","scan.z.fingersL":"Пальцы. Какая рука теплее?","scan.z.chest":"Грудь поднимается сама","scan.z.ribs":"Рёбра справа и слева","scan.z.belly":"Живот","scan.z.lowback":"Поясница на опоре","scan.z.upperback":"Между лопатками","scan.z.spine":"Позвоночник одной линией","scan.z.pelvis":"Таз на опоре","scan.z.legR":"Правая нога","scan.z.footR":"Правая стопа: пятка, свод, пальцы","scan.z.legL":"Левая нога","scan.z.footL":"Левая стопа","scan.z.head":"Голова","scan.z.arms":"Плечи и руки","scan.z.torso":"Туловище","scan.z.legs":"Ноги и стопы","rite.skanirovanie-tela":"Сканирование тела"});
  Object.assign(D.en, {"scan.breath": "Breathing: {a} → {b} per minute", "scan.title":"Body scan","scan.kicker":"Body · the light crosses the water from you to the horizon","scan.v1":"Lie on your back, arms by your sides.","scan.v2":"The lake is you: the crown at the shore, the soles at the horizon.","scan.v3":"A warm light will cross the water zone by zone. Just notice what is there.","scan.v4":"Feel something — touch the water. Nothing there is an answer too.","scan.v5":"Rest a finger on the water and the light will wait.","scan.v6":"You can lay the phone on your chest: it will feel your breathing.","scan.go":"lie down","scan.len3":"3 minutes","scan.len5":"5 minutes","scan.len10":"10 minutes","scan.arrive":"The body on its support","scan.arriveHint":"A couple of ordinary out-breaths. Close your eyes if you like.","scan.all":"The whole body, one field","scan.allHint":"Crown, soles and everything between, all at once.","scan.out":"Open your eyes when you want","scan.stay":"The light waits. Press the zone into the support or move it slightly.","scan.done":"done","scan.back":"Let's go on: {z}","scan.z.crown":"Crown","scan.z.skull":"The skull","scan.z.brow":"Forehead","scan.z.lids":"Eyelids","scan.z.eyes":"Eyes","scan.z.temples":"Temples","scan.z.ears":"Ears","scan.z.nose":"Air at the nostrils","scan.z.jaw":"Jaw","scan.z.mouth":"Tongue, lips","scan.z.nape":"Back of the head and neck","scan.z.throat":"Throat","scan.z.shoulders":"Shoulders. Compare them","scan.z.armR":"Right arm","scan.z.handR":"Right hand","scan.z.fingersR":"Fingers, one by one","scan.z.armL":"Left arm","scan.z.handL":"Left hand","scan.z.fingersL":"Fingers. Which hand is warmer?","scan.z.chest":"The chest rises by itself","scan.z.ribs":"Ribs, right and left","scan.z.belly":"Belly","scan.z.lowback":"Lower back on the support","scan.z.upperback":"Between the shoulder blades","scan.z.spine":"The spine as one line","scan.z.pelvis":"Pelvis on the support","scan.z.legR":"Right leg","scan.z.footR":"Right foot: heel, arch, toes","scan.z.legL":"Left leg","scan.z.footL":"Left foot","scan.z.head":"Head","scan.z.arms":"Shoulders and arms","scan.z.torso":"Torso","scan.z.legs":"Legs and feet","rite.skanirovanie-tela":"Body scan"});

  // the first minutes of a new person: the one stone, why the place is asked for, the first result
  Object.assign(D.ru, {"first.stone": "Одна минута", "first.sub": "начни здесь", "first.tap": "Коснись камня и подыши вместе с водой", "first.geo": "Лечу к тебе. Подскажи, где ты: над водой будут твоё солнце и твоя погода.", "first.done": "Минута прошла. Как дышится теперь?"});
  Object.assign(D.en, {"first.stone": "One minute", "first.sub": "start here", "first.tap": "Touch the stone and breathe with the water", "first.geo": "Flying to you. Tell me where you are: the water will have your sun and your weather.", "first.done": "A minute has passed. How is your breath now?"});
  Object.assign(D.uk, {"first.stone": "Одна хвилина", "first.sub": "почни тут", "first.tap": "Торкнися каменя й подихай разом із водою", "first.geo": "Лечу до тебе. Підкажи, де ти: над водою будуть твоє сонце й твоя погода.", "first.done": "Хвилина минула. Як дихається тепер?"});
  Object.assign(D.es, {"first.stone": "Un minuto", "first.sub": "empieza aquí", "first.tap": "Toca la piedra y respira con el agua", "first.geo": "Vuelo hacia ti. Dime dónde estás: el agua tendrá tu sol y tu tiempo.", "first.done": "Ha pasado un minuto. ¿Cómo respiras ahora?"});
  Object.assign(D.fr, {"first.stone": "Une minute", "first.sub": "commence ici", "first.tap": "Touche la pierre et respire avec l'eau", "first.geo": "Je vole vers toi. Dis-moi où tu es : l'eau aura ton soleil et ta météo.", "first.done": "Une minute est passée. Comment respires-tu maintenant ?"});
  Object.assign(D.de, {"first.stone": "Eine Minute", "first.sub": "beginne hier", "first.tap": "Berühre den Stein und atme mit dem Wasser", "first.geo": "Ich fliege zu dir. Sag mir, wo du bist: Über dem Wasser sind dann deine Sonne und dein Wetter.", "first.done": "Eine Minute ist vorbei. Wie atmet es sich jetzt?"});
  Object.assign(D.it, {"first.stone": "Un minuto", "first.sub": "inizia qui", "first.tap": "Tocca la pietra e respira con l'acqua", "first.geo": "Volo verso di te. Dimmi dove sei: sull'acqua ci saranno il tuo sole e il tuo tempo.", "first.done": "È passato un minuto. Com'è il respiro adesso?"});
  Object.assign(D.pt, {"first.stone": "Um minuto", "first.sub": "comece aqui", "first.tap": "Toque na pedra e respire com a água", "first.geo": "Estou voando até você. Diga onde está: a água terá o seu sol e o seu tempo.", "first.done": "Passou um minuto. Como está a respiração agora?"});
  Object.assign(D.tr, {"first.stone": "Bir dakika", "first.sub": "buradan başla", "first.tap": "Taşa dokun ve suyla birlikte nefes al", "first.geo": "Sana doğru uçuyorum. Nerede olduğunu söyle: suyun üstünde senin güneşin ve senin havan olsun.", "first.done": "Bir dakika geçti. Nefesin şimdi nasıl?"});
  Object.assign(D.th, {"first.stone": "หนึ่งนาที", "first.sub": "เริ่มที่นี่", "first.tap": "แตะก้อนหิน แล้วหายใจไปกับน้ำ", "first.geo": "กำลังบินไปหาคุณ บอกหน่อยว่าคุณอยู่ที่ไหน แล้วเหนือผืนน้ำจะเป็นแดดและอากาศของที่นั่น", "first.done": "ผ่านไปหนึ่งนาทีแล้ว ตอนนี้ลมหายใจเป็นอย่างไร"});
  Object.assign(D.vi, {"first.stone": "Một phút", "first.sub": "bắt đầu ở đây", "first.tap": "Chạm vào viên đá và thở cùng mặt nước", "first.geo": "Mình đang bay đến bạn. Cho mình biết bạn ở đâu: mặt nước sẽ có nắng và thời tiết nơi bạn.", "first.done": "Một phút đã trôi qua. Giờ hơi thở của bạn thế nào?"});
  Object.assign(D.id, {"first.stone": "Satu menit", "first.sub": "mulai di sini", "first.tap": "Sentuh batunya dan bernapaslah bersama air", "first.geo": "Aku terbang ke tempatmu. Beri tahu kamu di mana: di atas air akan ada matahari dan cuacamu.", "first.done": "Satu menit berlalu. Bagaimana napasmu sekarang?"});
  Object.assign(D.zh, {"first.stone": "一分钟", "first.sub": "从这里开始", "first.tap": "触碰石头，和水一起呼吸", "first.geo": "正飞向你。告诉我你在哪里：水面上会有你那里的阳光和天气。", "first.done": "一分钟过去了。现在呼吸怎么样？"});
  Object.assign(D.ja, {"first.stone": "一分間", "first.sub": "ここから", "first.tap": "石に触れて、水と一緒に呼吸しましょう", "first.geo": "あなたのもとへ飛んでいます。いる場所を教えてください。水の上に、そこの太陽と天気が現れます。", "first.done": "一分が過ぎました。いま、呼吸はどうですか？"});
  Object.assign(D.ko, {"first.stone": "1분", "first.sub": "여기서 시작", "first.tap": "돌을 만지고 물과 함께 숨 쉬어요", "first.geo": "당신에게 날아가고 있어요. 어디에 있는지 알려 주세요. 물 위에 그곳의 해와 날씨가 뜰 거예요.", "first.done": "1분이 지났어요. 지금 숨은 어떤가요?"});
  // the link's own words: the page title here, the previews in messengers through tools/build-links.js
  Object.assign(D.en, { "link.title": "breathing and attention practices", "link.desc": "Water under the weather of your own place. Breathe, listen and move with it: 106 practices, free, no ads, no sign-up.", "link.try": "Try it by living water, right in the browser. Free." });
  Object.assign(D.ru, { "link.title": "дыхание и практики внимания", "link.desc": "Вода с погодой твоего места. Дыши, слушай и двигайся вместе с ней: 106 практик, бесплатно, без рекламы и регистрации.", "link.try": "Попробуй у живой воды, прямо в браузере. Бесплатно." });
  Object.assign(D.uk, { "link.title": "дихання й практики уваги", "link.desc": "Вода з погодою твого місця. Дихай, слухай і рухайся разом із нею: 106 практик, безкоштовно, без реклами й реєстрації.", "link.try": "Спробуй біля живої води, просто в браузері. Безкоштовно." });
  Object.assign(D.es, { "link.title": "respiración y prácticas de atención", "link.desc": "Agua con el tiempo de tu propio lugar. Respira, escucha y muévete con ella: 106 prácticas, gratis, sin anuncios ni registro.", "link.try": "Pruébalo junto al agua viva, en el navegador. Gratis." });
  Object.assign(D.fr, { "link.title": "respiration et pratiques d'attention", "link.desc": "Une eau qui suit la météo de chez toi. Respire, écoute, bouge avec elle : 106 pratiques, gratuit, sans pub ni inscription.", "link.try": "Essaie au bord de l'eau vivante, dans le navigateur. Gratuit." });
  Object.assign(D.de, { "link.title": "Atem- und Achtsamkeitsübungen", "link.desc": "Wasser mit dem Wetter deines Ortes. Atme, lausche und bewege dich mit ihm: 106 Übungen, kostenlos, ohne Werbung und Anmeldung.", "link.try": "Probier es am lebendigen Wasser, direkt im Browser. Kostenlos." });
  Object.assign(D.it, { "link.title": "respiro e pratiche di attenzione", "link.desc": "Acqua con il tempo del luogo in cui sei. Respira, ascolta e muoviti con lei: 106 pratiche, gratis, senza pubblicità né registrazione.", "link.try": "Provala accanto all'acqua viva, nel browser. Gratis." });
  Object.assign(D.pt, { "link.title": "respiração e práticas de atenção", "link.desc": "Água com o tempo do lugar onde você está. Respire, escute e mova-se com ela: 106 práticas, grátis, sem anúncios nem cadastro.", "link.try": "Experimente junto à água viva, no navegador. Grátis." });
  Object.assign(D.tr, { "link.title": "nefes ve dikkat pratikleri", "link.desc": "Bulunduğun yerin havasını taşıyan su. Onunla nefes al, dinle, hareket et: 106 pratik, ücretsiz, reklamsız, kayıtsız.", "link.try": "Canlı suyun kıyısında dene, doğrudan tarayıcıda. Ücretsiz." });
  Object.assign(D.th, { "link.title": "ฝึกลมหายใจและสติ", "link.desc": "ผืนน้ำที่มีสภาพอากาศเดียวกับที่ที่คุณอยู่ หายใจ ฟัง และเคลื่อนไหวไปด้วยกัน 106 แบบฝึก ฟรี ไม่มีโฆษณา ไม่ต้องสมัคร", "link.try": "ลองทำริมน้ำที่มีชีวิต ในเบราว์เซอร์ได้เลย ฟรี" });
  Object.assign(D.vi, { "link.title": "thở và luyện chú tâm", "link.desc": "Mặt nước mang thời tiết nơi bạn đang ở. Hãy thở, lắng nghe và chuyển động cùng nước: 106 bài tập, miễn phí, không quảng cáo, không cần đăng ký.", "link.try": "Thử ngay bên mặt nước sống động, trên trình duyệt. Miễn phí." });
  Object.assign(D.id, { "link.title": "latihan napas dan perhatian", "link.desc": "Air dengan cuaca tempatmu berada. Bernapas, dengarkan, dan bergeraklah bersamanya: 106 latihan, gratis, tanpa iklan, tanpa daftar.", "link.try": "Coba di tepi air yang hidup, langsung di browser. Gratis." });
  Object.assign(D.zh, { "link.title": "呼吸与专注练习", "link.desc": "水面映着你所在之处的天气。随它呼吸、聆听、活动：106 个练习，免费，无广告，无需注册。", "link.try": "在流动的水边试一试，浏览器里直接打开。免费。" });
  Object.assign(D.ja, { "link.title": "呼吸と注意の練習", "link.desc": "あなたのいる場所の天気を映す水。水とともに呼吸し、耳を澄まし、動く106の練習。無料、広告なし、登録不要。", "link.try": "生きた水辺で、ブラウザですぐに試せます。無料。" });
  Object.assign(D.ko, { "link.title": "호흡과 주의 수련", "link.desc": "지금 있는 곳의 날씨를 담은 물. 물과 함께 숨 쉬고, 듣고, 움직이세요. 106가지 수련, 무료, 광고 없음, 가입 없음.", "link.try": "살아 있는 물가에서, 브라우저로 바로 해 보세요. 무료." });

  function t(key, vars) {
    let s = D[current] && D[current][key];
    if (s == null && key.startsWith("rite.")) {
      // имя живого сюжета: если у сюжета нет своих слов на этом языке, берём переведённое название практики
      const c = content[current], id = key.slice(5);
      s = (c && c.rites && c.rites[id] && c.rites[id].title) || (c && c.practices && c.practices[id] && c.practices[id].title);
    }
    s = s ?? D.en[key] ?? key;
    if (vars) s = s.replace(/\{(\w+)\}/g, (_, k) => (vars[k] != null ? vars[k] : ""));
    return s;
  }

  async function loadContent(lang) {
    if (lang === "ru" || content[lang] !== undefined) return content[lang];
    try {
      const r = await fetch(`./i18n/content.${lang}.json?v=780`, { cache: "force-cache" });
      content[lang] = r.ok ? await r.json() : null;
    } catch (_) { content[lang] = null; }
    return content[lang];
  }

  async function setLang(lang) {
    current = D[lang] ? lang : "en";
    try { localStorage.setItem("dsm_lang_v1", current); } catch (_) {}
    document.documentElement.lang = current;
    document.title = `${t("brand")}: ${t("link.title")}`;
    await Promise.all([loadContent(current), current !== "en" && current !== "ru" ? loadContent("en") : null]);
    // interface words that live in the content overlay fill whatever the code doesn't carry yet
    const ui = content[current] && content[current].ui;
    if (ui) for (const k in ui) if (D[current][k] == null) D[current][k] = ui[k];
    return current;
  }

  // Practice/program text in the current language: lang overlay -> English overlay -> original Russian.
  function pick(kind, id, field, ruValue) {
    const chain = current === "ru" ? [] : current === "en" ? ["en"] : [current, "en"];
    for (const l of chain) {
      const o = content[l];
      const v = o && o[kind] && o[kind][id] && o[kind][id][field];
      if (v != null && v !== "") return { v, lang: l };
    }
    return { v: ruValue, lang: "ru" };
  }
  function txt(kind, id, field, ruValue) { return pick(kind, id, field, ruValue).v; }

  // A rite's words: its English base <- its own language block <- content.<lang>.json "rites"[id].
  // A string in the overlay may stand in for a function of the base: {0}, {1}… take its arguments.
  // строка вместо функции сюжета: {0} = аргумент; {0?да|нет} — истинность; {0=1?один|много}, {0<0.12?ровно|<0.24?почти|сбился} — сравнение
  function fillTpl(str, a) {
    const test = (v, op, num) => (!op ? !!v : op === "=" ? Number(v) === Number(num) : op === "<" ? Number(v) < Number(num) : Number(v) > Number(num));
    const out = str.replace(/\{(\d)([=<>])?([\d.]*)\?((?:[^{}]|\{\d\})*)\}/g, (_, i, op, num, body) => {
      const v = a[i], parts = body.split("|");
      for (let k = 0; k < parts.length; k++) {
        if (k === 0) { if (test(v, op, num)) return parts[0]; continue; }
        const m = /^([=<>])([\d.]+)\?([\s\S]*)$/.exec(parts[k]);
        if (m && k < parts.length - 1) { if (test(v, m[1], m[2])) return m[3]; continue; }
        if (m) return test(v, m[1], m[2]) ? m[3] : "";
        return parts[k];
      }
      return "";
    });
    return out.replace(/\{(\d)\}/g, (_, i) => (a[i] != null ? a[i] : ""));
  }
  function overlay(base, over) {
    if (over == null) return base;
    if (typeof base === "function") {
      if (typeof over === "function") return over;
      if (typeof over !== "string") return base;
      return (...a) => fillTpl(over, a);
    }
    if (Array.isArray(base) && Array.isArray(over)) return over.map((v, i) => (v === null ? null : overlay(base[i], v)));
    if (base && typeof base === "object" && over && typeof over === "object" && !Array.isArray(over)) {
      const o = Object.assign({}, base);
      for (const k in over) o[k] = overlay(base[k], over[k]);
      return o;
    }
    return over;
  }
  function riteText(id, TX, lang) {
    const l = String(lang || current || "en").slice(0, 2);
    let T = overlay(TX.en, TX[l]);
    const c = content[l] && content[l].rites && content[l].rites[id];
    if (c) T = overlay(T, c);
    // нет своих слов сюжета на этом языке — хотя бы название из переведённой практики
    const pt = !TX[l] && !(c && c.title) && content[l] && content[l].practices && content[l].practices[id];
    if (pt && pt.title && T && typeof T.title === "string") T = Object.assign({}, T, { title: pt.title });
    return T;
  }

  window.DSMi18n = {
    LANGS, LANG_NAMES, detect, t, setLang, txt, pick, riteText,
    /** rites bring their own words: extend("ru", {...}) — missing languages fall back to English */
    extend(lang, dict) { D[lang] = Object.assign(D[lang] || {}, dict); },
    get lang() { return current; },
    has: (lang) => Boolean(D[lang]),
  };
})();
