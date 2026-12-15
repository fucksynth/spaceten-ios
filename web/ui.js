// small pieces the newer screens share: sheets from the bottom, a line that says what happened, pulling down to refresh,
// text with links, safe html for blog posts, and the one way out to the sticker server
(() => {
  if (window.__stmUi || window !== window.top || !window.__stmKit) return;
  const K = window.__stmKit, el = K.el;
  const T = (ru, en) => K.lang() === "ru" ? ru : en;
  const ID = /^[0-9a-f-]{36}$/i;

  const css = new CSSStyleSheet();
  css.replaceSync(`
.stm-sheet *{box-sizing:border-box}
.stm-sheet .box{max-height:82vh;overflow-y:auto;overscroll-behavior:contain}
.stm-sheet button.red{color:#e5484d}
.stm-sheet button.red .stm-i{color:#e5484d}
.stm-sheet button:disabled{opacity:.45}
.stm-sheet .rx{display:flex;justify-content:space-between;padding:4px 14px 10px;border-bottom:1px solid var(--stm-line);margin-bottom:4px}
.stm-sheet .rx button{width:auto;padding:4px;font-size:27px;line-height:1;border-radius:14px;animation:none}
.stm-sheet .rx button.on{background:color-mix(in srgb,var(--stm-accent) 26%,transparent)}
.stm-sheet .rx button:active{transform:scale(1.25)}
.stm-sheet .fld{padding:6px 20px 8px}
.stm-sheet .fld label{display:block;color:var(--stm-muted);font-size:13px;margin-bottom:5px}
.stm-sheet .fld :is(input,textarea){width:100%;border:1px solid var(--stm-line);border-radius:12px;background:var(--stm-raised);color:var(--stm-text);padding:11px 13px;font:16px/1.35 -apple-system,system-ui,sans-serif;outline:none;resize:none;-webkit-appearance:none;min-height:0!important}
.stm-sheet .fld textarea{height:72px}
.stm-sheet .end{display:flex;gap:10px;padding:8px 20px 4px}
.stm-sheet .end button{flex:1;justify-content:center;height:44px;padding:0;border-radius:22px;font-weight:700;background:var(--stm-raised)}
.stm-sheet .end button.ok{background:var(--stm-text);color:var(--stm-bg)}
.stm-sheet .say{padding:2px 20px 6px;color:var(--stm-muted);font-size:13.5px;min-height:20px}
#stm-pull{position:fixed;left:50%;top:calc(var(--stm-top) + 6px);width:36px;height:36px;margin-left:-18px;border-radius:50%;background:var(--stm-raised);color:var(--stm-text);display:grid;place-items:center;z-index:2147482800;box-shadow:0 4px 14px #0005;opacity:0;pointer-events:none;transform:translateY(-30px)}
#stm-pull .stm-i{width:20px;height:20px}
#stm-pull.run .stm-i{animation:stm-turn .7s linear infinite}
#stm-pull.run,#stm-pull.back{transition:transform .22s cubic-bezier(.2,.8,.2,1),opacity .22s}
@keyframes stm-turn{to{transform:rotate(360deg)}}
`);
  document.adoptedStyleSheets = [...document.adoptedStyleSheets, css];

  function toast(msg) {
    document.querySelectorAll(".stm-toast").forEach(x => x.remove());
    const n = el("div", { class: "stm-toast" }, msg);
    document.body.append(n);
    setTimeout(() => n.remove(), 2200);
  }
  // make(close) gives back what goes into the sheet
  let open = null;
  function sheet(make, title) {
    open?.(true);
    const box = el("div", { class: "stm-sheet" });
    const close = now => {
      if (open === close) open = null;
      if (now === true) return box.remove();
      box.classList.add("out");
      setTimeout(() => box.remove(), 200);
    };
    const inner = el("div", { class: "box" });
    const fill = () => inner.replaceChildren(...[el("div", { class: "grab" }), title && el("div", { class: "ttl" }, title), ...[make(close, fill)].flat(2)].filter(x => x && x.nodeType));
    box.append(el("div", { class: "dim", onclick: () => close() }), inner);
    // the finger that opened this by holding lets go right over it. only a tap that began here counts
    let began = false;
    box.addEventListener("pointerdown", () => { began = true; }, { capture: true, passive: true });
    box.addEventListener("click", e => { if (e.isTrusted && !began) { e.preventDefault(); e.stopPropagation(); } }, true);
    fill();
    document.body.append(box);
    open = close;
    return close;
  }
  const row = (icon, text, go, red) => el("button", { class: red ? "red" : "", onclick: e => go(e.currentTarget) }, K.icon(icon), el("span", {}, text));
  // a second tap instead of a system question
  const sure = (b, f) => {
    if (b.dataset.sure) return f();
    b.dataset.sure = "1";
    b.lastElementChild.textContent = T("точно? нажми ещё раз", "sure? tap again");
  };

  async function send(path, method, body) {
    const r = await fetch("/api/v1" + path, {
      method, credentials: "same-origin",
      headers: { "Content-Type": "application/json", "X-SpaceTen-Request": "1" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    if (!r.ok) {
      const d = await r.json().catch(() => null);
      throw Object.assign(Error(typeof d?.detail === "string" ? d.detail : String(r.status)), { status: r.status });
    }
    return r.status === 204 ? null : r.json().catch(() => null);
  }

  // plain text in, links made clickable, nothing else ever becomes markup
  const link = (href, text) => {
    let u = null;
    try { u = new URL(href, location.origin); } catch {}
    if (!u || !/^https?:$/.test(u.protocol)) return null;
    return el("a", { href: u.href, onclick: e => { if (u.origin === location.origin) { e.preventDefault(); K.go(u.pathname + u.search); } } }, text);
  };
  const text = s => {
    const out = [];
    for (const [i, part] of String(s ?? "").split(/(https?:\/\/[^\s<>"']+)/).entries()) {
      if (!(i % 2)) { if (part) out.push(part); continue; }
      const url = part.replace(/[.,!?)\]]+$/, ""), a = link(url, url);
      out.push(a ?? url);
      if (part.length > url.length) out.push(part.slice(url.length));
    }
    return out;
  };

  // blog posts may carry simple html. we never insert theirs: every element is made anew, without any of its attributes,
  // and anything that isn't on this short list means the post needs the site's own page (null)
  const PLAIN = new Set(["B", "STRONG", "I", "EM", "U", "S", "DEL", "BR", "P", "DIV", "SPAN", "H1", "H2", "H3", "H4", "UL", "OL", "LI", "BLOCKQUOTE", "CODE", "PRE", "HR", "SMALL", "CENTER", "FONT"]);
  function html(s) {
    s = String(s ?? "");
    if (!/<[a-z!/]/i.test(s)) return { kids: text(s), media: [] };
    const media = [];
    let n = 0, bad = false;
    const walk = (node, deep) => {
      if (bad || ++n > 1200 || deep > 24) { bad = true; return null; }
      if (node.nodeType === 3) return text(node.data);
      if (node.nodeType !== 1) return null;
      const kids = () => [...node.childNodes].map(c => walk(c, deep + 1)).flat(9).filter(x => x != null);
      if (node.tagName === "A") return link(node.getAttribute("href") || "", kids()) ?? kids();
      if (node.tagName === "IMG") {
        const m = /^\/api\/v1\/media\/([0-9a-f-]{36})$/i.exec((node.getAttribute("src") || "").replace(location.origin, ""));
        if (!m) { bad = true; return null; }
        media.push(m[1]);
        return picture(m[1]);
      }
      if (!PLAIN.has(node.tagName) || node.hasAttribute("style") || node.hasAttribute("class") || node.hasAttribute("id")) { bad = true; return null; }
      const tag = { CENTER: "div", FONT: "span", H1: "h3", H2: "h3", H3: "h3", H4: "h4" }[node.tagName] ?? node.tagName.toLowerCase();
      return el(tag, {}, kids());
    };
    const doc = new DOMParser().parseFromString("<body>" + s + "</body>", "text/html");
    const kids = [...doc.head.childNodes, ...doc.body.childNodes].map(c => walk(c, 0)).flat(9).filter(x => x != null);
    return bad ? null : { kids, media };
  }
  const view = path => window.__st?.view ? window.__st.view(path) : window.open(path);
  const picture = id => el("img", { src: "/api/v1/media/" + id, alt: "", loading: "lazy", onclick: e => { e.stopPropagation(); view("/api/v1/media/" + id); } });
  const pictures = ids => {
    const list = (ids ?? []).filter(id => ID.test(id));
    return list.length ? el("div", { class: "pics" }, list.map(picture)) : null;
  };

  // up to four pictures waiting to go with a comment or a message
  const KINDS = /^image\/(jpeg|png|webp|gif)$/;
  function tray(changed) {
    const files = [];
    const strip = el("div", { class: "stm-tray" });
    const draw = () => {
      strip.replaceChildren(...files.map((f, i) => el("div", {}, el("img", { src: f.url, alt: "" }),
        el("button", { "aria-label": T("убрать", "remove"), onclick: () => { URL.revokeObjectURL(f.url); files.splice(i, 1); draw(); } }, K.icon("close")))));
      strip.hidden = !files.length;
      changed?.();
    };
    const add = list => {
      let bad = false;
      for (const f of list) {
        if (!KINDS.test(f.type) || !f.size || f.size > 10 << 20) { bad = true; continue; }
        if (files.length >= 4) { toast(T("не больше 4 картинок", "4 pictures at most")); break; }
        files.push({ file: f, url: URL.createObjectURL(f) });
      }
      if (bad) toast(T("только jpg, png, webp или gif до 10 мб", "only jpg, png, webp or gif up to 10 mb"));
      draw();
    };
    const pick = () => {
      const f = el("input", { type: "file", accept: "image/*", multiple: true });
      f.onchange = () => add([...f.files]);
      f.click();
    };
    const take = () => { const l = files.splice(0); draw(); return l; };
    draw();
    return { strip, pick, add, files, take, clear: () => take().forEach(f => URL.revokeObjectURL(f.url)) };
  }

  // ---------- the sticker server ----------
  // the site's page may only talk to the site, so the app asks for us. older versions of the app can't
  let asked = 0;
  const waiting = new Map();
  const can = () => K.level() >= 2;
  const net = (method, path, body, key) => new Promise((yes, no) => {
    if (!can()) return no(Error(T("нужна новая версия программы", "needs a newer version of the app")));
    const n = ++asked;
    waiting.set(n, [yes, no]);
    K.say({ t: "net", n, method, path, body: body === undefined ? null : JSON.stringify(body), key: key ?? null });
    setTimeout(() => { if (waiting.delete(n)) no(Error(T("сервер стикеров молчит", "the sticker server is silent"))); }, 60000);
  });
  Object.defineProperty(window, "__stmNet", { value: (n, status, data) => {
    const w = waiting.get(n);
    waiting.delete(n);
    if (!w) return;
    const raw = atob(data || ""), b = new Uint8Array(raw.length);
    for (let i = 0; i < raw.length; i++) b[i] = raw.charCodeAt(i);
    if (status >= 200 && status < 300) return w[0](b);
    let why = "";
    try { why = JSON.parse(new TextDecoder().decode(b)).error; } catch {}
    w[1](Error(why || (status ? String(status) : T("нет связи", "no connection"))));
  } });

  // ---------- pull down to refresh ----------
  // whoever is on screen answers the event with a promise
  let pull = null, spin = null;
  const NEED = 64;
  const root = () => document.documentElement;
  const mine = () => ["data-stm-home", "data-stm-entry", "data-stm-scr"].some(a => root().hasAttribute(a)) && !root().hasAttribute("data-stm-page");
  addEventListener("touchstart", e => {
    pull = null;
    if (e.touches.length !== 1 || scrollY > 0 || !mine() || spin?.classList.contains("run")) return;
    if (e.target.closest?.(".stm-sheet,.stq-view,textarea,input,#stm-tabs")) return;
    pull = { y: e.touches[0].clientY, x: e.touches[0].clientX, d: 0, on: null };
  }, { passive: true });
  addEventListener("touchmove", e => {
    if (!pull) return;
    const dy = e.touches[0].clientY - pull.y, dx = e.touches[0].clientX - pull.x;
    if (pull.on === null) {
      if (Math.abs(dy) < 8 && Math.abs(dx) < 8) return;
      pull.on = dy > 0 && dy > Math.abs(dx) * 1.5 && scrollY <= 0;
      if (!pull.on) { pull = null; return; }
      if (!spin) document.body.append(spin = el("div", { id: "stm-pull" }, K.icon("again")));
      spin.classList.remove("back");
    }
    pull.d = Math.max(0, Math.min(90, dy * .45));
    spin.style.opacity = Math.min(1, pull.d / NEED);
    spin.style.transform = `translateY(${pull.d - 30}px) rotate(${pull.d * 4}deg)`;
  }, { passive: true });
  const drop = async () => {
    const p = pull;
    pull = null;
    if (!p?.on) return;
    const hide = () => { spin.classList.remove("run"); spin.classList.add("back"); spin.style.opacity = 0; spin.style.transform = "translateY(-30px)"; };
    if (p.d < NEED * .8) return hide();
    const jobs = [];
    dispatchEvent(new CustomEvent("stm:refresh", { detail: f => jobs.push(f) }));
    spin.classList.add("run");
    spin.style.transform = "translateY(18px)";
    spin.style.opacity = 1;
    await Promise.all([new Promise(r => setTimeout(r, 500)), Promise.race([Promise.allSettled(jobs), new Promise(r => setTimeout(r, 9000))])]);
    hide();
  };
  addEventListener("touchend", drop, { passive: true });
  addEventListener("touchcancel", drop, { passive: true });

  window.__stmUi = { T, ID, toast, sheet, row, sure, send, text, html, picture, pictures, view, tray, net, can };
})();
