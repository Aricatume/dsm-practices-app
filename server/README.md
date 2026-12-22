# Тихий зов: сервер напоминаний @keepandcalm_bot

Раз в минуту смотрит, у кого сейчас «утро» или «вечер» по их часам, и бот пишет им одну строку без звука. Только тем, кто согласился в приложении.

## Поставить (один раз, из браузера)

1. В [Cloudflare](https://dash.cloudflare.com/) → Workers → Create → импорт репозитория `dsm-practices-app`. Project name: `keepandcalm-call`. Build command пустая, Deploy command `npx wrangler deploy`, Preview builds выключить. В Advanced settings корневая папка (Root directory): `server`. Нажми Deploy. База создастся сама.
2. Когда сборка закончится: Settings → Variables and Secrets → Add → тип Secret, имя `BOT_TOKEN`, значение: токен из [@BotFather](https://t.me/BotFather) (`/mybots` → бот → API Token). Больше никуда его не вставляй.
3. Открой адрес сервера (`https://keepandcalm-call.….workers.dev`) и нажми «Подключить бота». Должно стать три галочки.

Сервер собирается прямо из `main`: правка в `server/` уходит на живой сервер сама. Чтобы он не пересобирался от каждой правки приложения, в Settings → Build → Build watch paths поставь `server/*`.

Потом включить в приложении: этот адрес в `SERVER` в `js/remind.js`, в `connect-src` в `index.html`, и поднять `?v=`. Пока `SERVER` пуст, в приложении напоминаний не видно.

Токен утёк или сменился: @BotFather → Revoke, затем Cloudflare → Workers → keepandcalm-call → Settings → Variables and Secrets → `BOT_TOKEN`, и на странице сервера «Подключить заново».

## Правила зова

- Опоздал больше чем на 90 минут или человек практиковал в последние 3 часа: молчим.
- Две недели не заходил: одно прощание, и бот замолкает сам.
- «Больше не звать», `/stop`, оба камня выключены, бот заблокирован: строка о человеке стирается.
- Чужой вебхук бота не трогаем.

## Сколько выдержит

Бесплатный тариф: 50 исходящих запросов за запуск, поэтому `PER_MINUTE` = 40 (2400 в час). Если утром очередь растёт, тариф Workers Paid (5 $ в месяц) и `PER_MINUTE` до 1200. Предел самого Telegram около 30 сообщений в секунду, мы держим 25.

Проверка: `npm install && npm test`.
