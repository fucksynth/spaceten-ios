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

  // the site styles the messenger, login, search and friends with @scope, and safari only knows it from 17.4.
  // on older iphones those blocks just vanish: a login form you can't use, a chat list that doesn't scroll.
  // so we read the css ourselves and write each @scope block out as plain rules right next to the original
  if (typeof CSSScopeRule === "undefined" || window.__stmScope) {
    // a balanced { } or ( ) block: the index of the closing one
    const close = (s, i) => {
      const [o, c] = s[i] === "(" ? ["(", ")"] : ["{", "}"];
      for (let d = 0, k = i; k < s.length; k++) {
        if (s[k] === o) d++;
        else if (s[k] === c && --d === 0) return k;
      }
      return s.length;
    };
    // split on commas that aren't inside :is(), :not() and friends
    const commas = s => {
      const out = [];
      let d = 0, from = 0;
      for (let k = 0; k < s.length; k++) {
        if (s[k] === "(") d++;
        else if (s[k] === ")") d--;
        else if (s[k] === "," && !d) out.push(s.slice(from, k)), from = k + 1;
      }
      out.push(s.slice(from));
      return out.map(x => x.trim()).filter(Boolean);
    };
    // what's inside one @scope: plain rules get the root in front, @media and @supports go one level deeper
    const scoped = (body, roots) => {
      let out = "", k = 0;
      while (k < body.length) {
        const o = body.indexOf("{", k);
        if (o < 0) break;
        const head = body.slice(k, o).trim(), c = close(body, o), block = body.slice(o + 1, c);
        if (/^@(media|supports|container|layer)\b/.test(head)) out += head + "{" + scoped(block, roots) + "}";
        else if (head.startsWith("@")) out += head + "{" + block + "}";
        else if (head) {
          // the root weighs nothing, like in a real @scope, or these rules would beat the site's phone overrides
          const sel = commas(head).flatMap(s => roots.map(r => /:scope|&/.test(s) ? s.replace(/:scope|&/g, `:is(${r})`) : `:where(${r}) ${s}`));
          out += sel.join(",") + "{" + block + "}";
        }
        k = c + 1;
      }
      return out;
    };
    const flatten = css => {
      css = css.replace(/\/\*[\s\S]*?\*\//g, "");
      let out = "", k = 0;
      for (;;) {
        const j = css.indexOf("@scope", k);
        if (j < 0) break;
        const p = css.indexOf("(", j), o = css.indexOf("{", j);
        if (p < 0 || o < 0) break;
        const pc = close(css, p), c = close(css, o);
        // "to (...)" limits aren't used by the site, the scope just runs to the bottom
        if (pc < o) out += scoped(css.slice(o + 1, c), commas(css.slice(p + 1, pc)));
        k = c + 1;
      }
      return out;
    };
    const done = new WeakSet();
    const add = (node, css) => {
      const flat = flatten(css);
      if (!flat || !node.isConnected) return;
      const s = document.createElement("style");
      s.dataset.stmFlat = "";
      s.textContent = flat;
      node.after(s);
      // themes repaint it like the rest of the site's css
      window.__st?.theme?.(window.__st.palette?.());
    };
    const look = node => {
      if (done.has(node) || node.dataset?.stmFlat !== undefined || node.dataset?.spaceten !== undefined) return;
      if (node.tagName === "LINK" && node.rel === "stylesheet" && node.href) {
        let u = null;
        try { u = new URL(node.href); } catch {}
        if (u?.origin !== location.origin) return;
        done.add(node);
        fetch(u.href, { credentials: "same-origin" }).then(r => r.ok ? r.text() : "").then(t => t.includes("@scope") && add(node, t)).catch(() => {});
      } else if (node.tagName === "STYLE") {
        done.add(node);
        const t = node.textContent;
        if (t.includes("@scope")) add(node, t);
      }
    };
    new MutationObserver(list => {
      for (const r of list) for (const n of r.addedNodes) if (n.nodeType === 1) n.matches("link,style") ? look(n) : n.querySelectorAll?.("link,style").forEach(look);
    }).observe(document, { childList: true, subtree: true });
    document.querySelectorAll("link,style").forEach(look);
  }

  // the phone decides how wide the page is, not the site: no pinch or double-tap zoom, fonts stay as set
  const vp = () => {
    if (!document.head) return;
    let m = document.querySelector("meta[name=viewport]");
    if (!m) (m = document.createElement("meta")).name = "viewport", document.head.append(m);
    const want = "width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover";
    if (m.content !== want) m.content = want;
  };
  new MutationObserver(vp).observe(document, { childList: true, subtree: true });
  vp();

  // the site draws its icons from an svg file through <use href="/…/x.svg#name">. those icons are made of gradients and
  // filters, and safari won't paint gradients that live in another file: the buttons come out empty. so the file goes
  // into the page itself, once, and the icons point at the copy inside
  {
    const sprites = new Map();
    const PFX = "stms-";
    const sprite = url => {
      if (!sprites.has(url)) sprites.set(url, fetch(url, { credentials: "same-origin" }).then(r => r.ok ? r.text() : Promise.reject(r.status)).then(t => {
        const tag = PFX + sprites.size + "-";
        // every id gets our prefix, and so does everything that points at one
        t = t.replace(/(\s)id="([^"]+)"/g, (_, sp, x) => `${sp}id="${tag}${x}"`)
          .replace(/url\(#([^)]+)\)/g, (_, x) => `url(#${tag}${x})`)
          .replace(/((?:xlink:)?href)="#([^"]+)"/g, (_, h, x) => `${h}="#${tag}${x}"`);
        const doc = new DOMParser().parseFromString(t, "image/svg+xml");
        const src = doc.documentElement;
        if (!src || src.nodeName !== "svg") throw Error("not svg");
        src.querySelectorAll("script,foreignObject").forEach(n => n.remove());
        const box = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        box.setAttribute("aria-hidden", "true");
        box.setAttribute("style", "position:absolute;width:0;height:0;overflow:hidden;pointer-events:none");
        box.append(...[...src.childNodes].map(n => document.importNode(n, true)));
        (document.body ?? document.documentElement).prepend(box);
        return tag;
      }));
      return sprites.get(url);
    };
    const fix = u => {
      const h = u.getAttribute("href") ?? u.getAttribute("xlink:href") ?? "";
      const m = /^(\/[^#?]*\.svg)#(.+)$/.exec(h);
      if (!m) return;
      sprite(m[1]).then(tag => {
        // react may have changed it meanwhile: only touch it if it still points where it did
        if ((u.getAttribute("href") ?? u.getAttribute("xlink:href")) !== h) return;
        u.setAttribute("href", "#" + tag + m[2]);
        u.removeAttribute("xlink:href");
      }).catch(() => {});
    };
    const scan = n => n.nodeName === "use" ? fix(n) : n.querySelectorAll?.("use").forEach(fix);
    new MutationObserver(list => {
      for (const r of list) {
        if (r.type === "attributes") fix(r.target);
        else for (const n of r.addedNodes) if (n.nodeType === 1) scan(n);
      }
    }).observe(document, { childList: true, subtree: true, attributes: true, attributeFilter: ["href", "xlink:href"] });
    document.querySelectorAll("use").forEach(fix);
  }

  // page errors go to the app's log, the report button sends them along. no page addresses, they have names in them
  let n = 0;
  const log = text => { if (n++ < 40) send(JSON.stringify({ t: "log", text: String(text).slice(0, 400) })); };
  addEventListener("error", e => log("js: " + (e.message || "error") + " @" + String(e.filename || "").split("/").pop() + ":" + e.lineno));
  addEventListener("unhandledrejection", e => log("js promise: " + (e.reason?.message ?? e.reason)));
})();
