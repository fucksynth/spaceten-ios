// the bridge to the app. the desktop scripts talk through window.ipc, here that goes to swift.
// everything said also stays on the page for mobile.js: it draws the bars from the same news the app gets
(() => {
  if (window !== top || location.origin !== "{SITE}") return;
  const app = window.webkit?.messageHandlers?.st;
  const send = s => { try { app?.postMessage(String(s)); } catch {} };

  // the last thing of each kind, so mobile.js still gets what came in before it was up
  const last = {};
  Object.defineProperty(window, "__stmlast", { value: last });
  Object.defineProperty(window, "ipc", {
    value: {
      postMessage(s) {
        send(s);
        let m = null;
        try { m = JSON.parse(s); } catch {}
        if (!m?.t) return;
        last[m.t] = m;
        dispatchEvent(new CustomEvent("stm:say", { detail: m }));
      },
    },
  });

  // on a phone the app on screen is the page in focus. the web view's own idea of focus is about the keyboard,
  // and site.js would take an open chat for a hidden tab and never let the site mark it read
  const shown = Object.getOwnPropertyDescriptor(Document.prototype, "visibilityState").get;
  Document.prototype.hasFocus = function () { return shown.call(this) === "visible"; };
  // and coming back to the app is what "focus" means to the desktop scripts (fresh lists, the activity badge)
  document.addEventListener("visibilitychange", e => {
    if (e.isTrusted) dispatchEvent(new Event(shown.call(document) === "visible" ? "focus" : "blur"));
  });

  // the site speaks the app's language from the very first paint (tr.js reads this)
  const lang = window.__stios?.settings?.lang || (/^ru/i.test(navigator.language) ? "ru" : "en");
  window.__sttr = lang;

  // page errors go to the app's log, the report button sends them along. no page addresses, they have names in them
  let n = 0;
  const log = text => { if (n++ < 40) send(JSON.stringify({ t: "log", text: String(text).slice(0, 400) })); };
  addEventListener("error", e => log("js: " + (e.message || "error") + " @" + String(e.filename || "").split("/").pop() + ":" + e.lineno));
  addEventListener("unhandledrejection", e => log("js promise: " + (e.reason?.message ?? e.reason)));
})();
