/* DSM · Telegram's script, only where there is a Telegram around. In a plain browser it does nothing but
 * hold back the first picture (and where telegram.org is slow or blocked, for many seconds). */
(function () {
  "use strict";
  let inside = /tgWebApp/.test(location.hash + location.search) || Boolean(window.TelegramWebviewProxy) ||
    Boolean(window.external && "notify" in window.external);
  // a reload inside Telegram: its script keeps the launch parameters here
  try { inside = inside || Boolean(sessionStorage.getItem("__telegram__initParams")); } catch (_) {}
  // written into the page while it is being parsed: everything after it waits, as with a plain tag
  if (inside) document.write('<script src="https://telegram.org/js/telegram-web-app.js"><\/script>');
})();
