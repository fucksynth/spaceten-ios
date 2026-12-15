// a conversation made for a phone: the whole screen, yours on the right and theirs on the left, a swipe to answer,
// a long press for everything else, stickers and pictures. it talks to the site's own api and socket and nothing else.
// the site's chat stays one tap away in the menu
(() => {
  if (window.__stmChat || window !== window.top || !window.__stmUi) return;
  window.__stmChat = true;
  const U = window.__stmUi, K = window.__stmKit, S = window.__stmStickers, T = U.T, el = K.el, st = window.__st;
  const ID = U.ID, ROUTE = /^\/messenger\/([0-9a-f-]{36})\/?$/i;
  const REACT = ["❤️", "👍", "😂", "😮", "😢", "🔥", "👎", "💯"];

  const css = new CSSStyleSheet();
  css.replaceSync(`
html[data-stm-chat],html[data-stm-chat] body{overflow:hidden!important;overscroll-behavior:none}
html[data-stm-chat]:not([data-stm-page]) :is(#root,#stm-home,#stm-friends,#stm-entry,#stm-scr,#stm-tabs,#stm-top){display:none!important}
#stm-chat{display:none;position:fixed;left:0;right:0;top:0;height:100dvh;z-index:2147482700;flex-direction:column;background:var(--stm-bg);color:var(--stm-text);font:16px/1.36 -apple-system,system-ui,"SF Pro Text",Verdana,sans-serif;text-align:left;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
html[data-stm-chat]:not([data-stm-page]) #stm-chat{display:flex}
#stm-chat *{box-sizing:border-box;margin:0;font:inherit;color:inherit;letter-spacing:0;text-transform:none}
#stm-chat button{background:none;border:0;padding:0;border-radius:0;min-height:0;width:auto;box-shadow:none;cursor:pointer;text-align:left}
#stm-chat [hidden]{display:none!important}
#stm-chat .hd{display:flex;align-items:center;gap:4px;height:54px;padding:0 4px;border-bottom:1px solid var(--stm-line);flex:none}
#stm-chat .ib{width:42px;height:42px;display:grid;place-items:center;border-radius:50%;flex:none;transition:transform .14s}
#stm-chat .ib:active{transform:scale(.88)}
#stm-chat .ib .stm-i{width:23px;height:23px}
#stm-chat .hd .who{flex:1;min-width:0;display:flex;align-items:center;gap:10px}
#stm-chat .hd .who>span{min-width:0}
#stm-chat .hd b{display:block;font-size:16.5px;font-weight:700;line-height:1.2;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#stm-chat .hd small{display:block;font-size:12.5px;color:var(--stm-muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#stm-chat .hd small.on{color:var(--stm-accent)}
#stm-chat .stm-ava{border-radius:50%}
#stm-chat .pin{display:flex;align-items:center;gap:10px;width:100%;padding:8px 16px;border-bottom:1px solid var(--stm-line);font-size:14px;color:var(--stm-muted);flex:none}
#stm-chat .pin span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--stm-text)}
#stm-chat .pin .stm-i{width:17px;height:17px}
#stm-chat .sr{display:flex;align-items:center;gap:4px;padding:6px 6px 6px 14px;border-bottom:1px solid var(--stm-line);flex:none}
#stm-chat .sr input{flex:1;min-width:0;height:38px;border:0;outline:0;background:var(--stm-raised);border-radius:19px;padding:0 15px;font-size:16px;color:var(--stm-text);-webkit-appearance:none;-webkit-user-select:text;user-select:text}
#stm-chat .hits{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain}
#stm-chat .hits button{display:block;width:100%;padding:11px 16px;border-bottom:1px solid var(--stm-line)}
#stm-chat .hits small{display:block;font-size:13px;color:var(--stm-muted)}
#stm-chat .hits span{display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;overflow-wrap:anywhere}
#stm-chat .ls{flex:1;min-height:0;overflow-y:auto;overflow-x:hidden;overscroll-behavior:contain;padding:10px 10px 8px;display:flex;flex-direction:column;overflow-anchor:none;position:relative;touch-action:pan-y!important}
#stm-chat .ls>.gap{flex:1 0 0}
#stm-chat .ls>.top{text-align:center;color:var(--stm-muted);font-size:13px;padding:8px 20px 12px;min-height:8px}
#stm-chat .ms{display:flex;flex-direction:column}
#stm-chat .day{align-self:center;margin:14px 0 8px;font-size:12.5px;font-weight:600;color:var(--stm-muted)}
#stm-chat .new{display:flex;align-items:center;gap:10px;margin:12px 4px 8px;font-size:12.5px;font-weight:600;color:var(--stm-accent)}
#stm-chat .new::before,#stm-chat .new::after{content:"";flex:1;height:1px;background:currentColor;opacity:.35}
#stm-chat .m{position:relative;display:flex;flex-direction:column;align-items:flex-start;margin-top:2px;touch-action:pan-y!important}
#stm-chat .m.s{margin-top:10px}
#stm-chat .m.me{align-items:flex-end}
#stm-chat .m .b{position:relative;max-width:80%;padding:8px 13px;border-radius:19px;background:var(--stm-raised);overflow-wrap:anywhere;white-space:pre-wrap;transition:transform .2s cubic-bezier(.2,.8,.2,1),opacity .2s,filter .15s}
#stm-chat .m.me .b{background:var(--stm-accent);color:var(--stm-on,#fff)}
#stm-chat .m:not(.me):not(.s) .b{border-top-left-radius:6px}
#stm-chat .m:not(.me):not(.e) .b{border-bottom-left-radius:6px}
#stm-chat .m.me:not(.s) .b{border-top-right-radius:6px}
#stm-chat .m.me:not(.e) .b{border-bottom-right-radius:6px}
#stm-chat .m.drag .b{transition:none}
#stm-chat .m.held .b{filter:brightness(1.18);transform:scale(.975)}
#stm-chat .m.pending .b{opacity:.6}
#stm-chat .m.failed .b{box-shadow:0 0 0 1.5px #e5484d}
#stm-chat .m.in{animation:stm-in .24s cubic-bezier(.2,.8,.2,1)}
#stm-chat .m.flash .b{animation:stm-flash 1.3s ease}
@keyframes stm-flash{15%,60%{box-shadow:0 0 0 3px color-mix(in srgb,var(--stm-accent) 60%,transparent)}}
#stm-chat .m .b a{text-decoration:underline;text-underline-offset:2px;color:var(--stm-link)}
#stm-chat .m.me .b a{color:inherit}
#stm-chat .m .q{display:block;width:100%;margin:1px 0 6px;padding:5px 10px;border-radius:10px;border-left:3px solid currentColor;background:color-mix(in srgb,currentColor 12%,transparent);font-size:14px;line-height:1.3}
#stm-chat .m .q b{display:block;font-weight:700;font-size:13px}
#stm-chat .m .q span{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;opacity:.85}
#stm-chat .m .pics{display:grid;gap:3px;margin:-4px -9px 5px}
#stm-chat .m .pics:last-child{margin-bottom:-4px}
#stm-chat .m .pics[data-n="2"],#stm-chat .m .pics[data-n="3"],#stm-chat .m .pics[data-n="4"]{grid-template-columns:1fr 1fr}
#stm-chat .m .pics img{display:block;width:100%;max-height:320px;min-height:60px;min-width:120px;object-fit:cover;border-radius:15px;background:var(--stm-raised)}
#stm-chat .m .pics[data-n="2"] img,#stm-chat .m .pics[data-n="3"] img,#stm-chat .m .pics[data-n="4"] img{aspect-ratio:1;height:100%}
#stm-chat .m.stk .b{background:none;padding:0;box-shadow:none}
#stm-chat .m.stk .pics{margin:0}
#stm-chat .m.stk .pics img{width:auto;max-width:148px;max-height:148px;min-height:0;min-width:0;object-fit:contain;background:none;border-radius:0}
#stm-chat .m .pack{display:inline-flex;align-items:center;gap:7px;margin-top:6px;height:32px;padding:0 12px;border-radius:16px;background:color-mix(in srgb,currentColor 14%,transparent);font-size:14px;font-weight:600}
#stm-chat .m .pack .stm-i{width:17px;height:17px}
#stm-chat .m .rx{display:flex;flex-wrap:wrap;gap:4px;margin:-5px 8px 0;position:relative;z-index:1}
#stm-chat .m .rx button{display:inline-flex;align-items:center;gap:4px;height:26px;padding:0 8px;border-radius:13px;background:var(--stm-card);border:1.5px solid var(--stm-bg);font-size:14px}
#stm-chat .m .rx button.on{background:color-mix(in srgb,var(--stm-accent) 35%,var(--stm-bg))}
#stm-chat .m .rx small{font-size:12px;font-weight:600}
#stm-chat .m .tm{padding:3px 8px 0;font-size:11.5px;color:var(--stm-muted)}
#stm-chat .m.failed .tm{color:#e5484d}
#stm-chat .m .arr{position:absolute;left:4px;top:50%;width:32px;height:32px;margin-top:-16px;border-radius:50%;background:var(--stm-raised);display:grid;place-items:center;opacity:0;transform:scale(.5);transition:opacity .14s,transform .14s}
#stm-chat .m .arr.go{opacity:1;transform:none}
#stm-chat .m .arr .stm-i{width:18px;height:18px}
#stm-chat .dn{position:absolute;right:14px;bottom:calc(100% + 12px);width:42px;height:42px;border-radius:50%;background:var(--stm-raised);display:grid;place-items:center;box-shadow:0 4px 16px #0006;opacity:0;pointer-events:none;transform:translateY(12px);transition:opacity .18s,transform .18s}
#stm-chat .dn.show{opacity:1;pointer-events:auto;transform:none}
#stm-chat .dn .stm-i{transform:rotate(90deg)}
#stm-chat .dn i{position:absolute;top:-2px;right:-2px;width:13px;height:13px;border-radius:50%;background:var(--stm-accent);border:2px solid var(--stm-bg)}
#stm-chat .ft{position:relative;flex:none}
#stm-chat .re{display:flex;align-items:center;gap:8px;padding:7px 4px 5px 16px;border-top:1px solid var(--stm-line);font-size:14px}
#stm-chat .re span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--stm-muted)}
#stm-chat .re b{font-weight:700;color:var(--stm-text);margin-right:8px}
#stm-chat .re .ib{width:34px;height:34px}
#stm-chat .re .ib .stm-i{width:18px;height:18px}
#stm-chat .in-row{display:flex;align-items:flex-end;gap:2px;padding:7px 6px;border-top:1px solid var(--stm-line)}
#stm-chat .re:not([hidden])~.in-row,#stm-chat .stm-tray:not([hidden])~.in-row{border-top:0}
#stm-chat .in-row .ib{width:40px;height:40px;color:var(--stm-muted)}
#stm-chat .in-row .ib.on{color:var(--stm-accent)}
#stm-chat .in-row textarea{flex:1;min-width:0;width:auto;min-height:0!important;height:40px;max-height:140px;resize:none;border:0;outline:0;border-radius:20px;background:var(--stm-raised);color:var(--stm-text);padding:9px 15px;font-size:16px;line-height:22px;-webkit-appearance:none;-webkit-user-select:text;user-select:text}
#stm-chat .in-row .go{background:var(--stm-accent);color:var(--stm-on,#fff);margin:0 2px 0 4px;transition:transform .14s,opacity .14s}
#stm-chat .in-row .go:disabled{opacity:.35}
#stm-chat .cant{padding:16px 24px;text-align:center;color:var(--stm-muted);font-size:14px;border-top:1px solid var(--stm-line)}
.stm-tray{display:flex;gap:8px;overflow-x:auto;padding:10px 14px 2px;border-top:1px solid var(--stm-line)}
.stm-tray[hidden]{display:none!important}
.stm-tray>div{position:relative;flex:none;width:66px;height:66px}
.stm-tray img{width:100%;height:100%;object-fit:cover;border-radius:12px;display:block;opacity:1!important}
.stm-tray button{position:absolute!important;right:-5px;top:-5px;width:24px!important;height:24px!important;border-radius:50%!important;background:var(--stm-text)!important;color:var(--stm-bg)!important;display:grid!important;place-items:center;padding:0!important}
.stm-tray button .stm-i{width:13px!important;height:13px!important;stroke-width:2.6}
`);
  document.adoptedStyleSheets = [...document.adoptedStyleSheets, css];

  // ---------- state ----------
  let box = null, ui = {}, at = "", siteFor = "", c = null, me = null;
  const key = id => "chat:" + id, keep = () => window.__stmKeep;
  const sorted = () => [...c.msgs.values()].sort((a, b) => a.position - b.position);
  const clock = s => { const d = new Date(s); return String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0"); };
  const dayOf = s => new Date(s).toDateString();
  const dayName = s => {
    const d = new Date(s), now = new Date();
    if (d.toDateString() === now.toDateString()) return T("сегодня", "today");
    if (d.toDateString() === new Date(now - 864e5).toDateString()) return T("вчера", "yesterday");
    return d.toLocaleDateString(T("ru-RU", "en-GB"), { day: "numeric", month: "long", ...(d.getFullYear() === now.getFullYear() ? {} : { year: "numeric" }) });
  };
  const nameOf = id => id === me ? T("ты", "you") : c.conv?.display_name || c.conv?.username || "…";
  const short = (m, n = 120) => (m?.body || "").replace(/\s+/g, " ").trim().slice(0, n) || (m?.media?.length || m?.media_id ? T("фото", "photo") : "…");
  const near = () => ui.ls.scrollHeight - ui.ls.scrollTop - ui.ls.clientHeight < 110;

  // ---------- the frame ----------
  const ib = (icon, label, go) => el("button", { class: "ib", "aria-label": label, onclick: go }, K.icon(icon));
  let cameFrom = false;
  const back = () => { if (cameFrom && history.length > 1) window.__nav?.(-1); else K.go("/messenger"); };
  function build() {
    ui.face = el("span");
    ui.name = el("b");
    ui.sub = el("small");
    ui.pin = el("button", { class: "pin", hidden: true, onclick: pinList });
    ui.q = el("input", { type: "search", enterkeyhint: "search", autocomplete: "off", placeholder: T("поиск в переписке", "search this chat"), oninput: e => find(e.target.value.trim()) });
    ui.sr = el("div", { class: "sr", hidden: true }, ui.q, ib("close", T("закрыть поиск", "close search"), () => search(false)));
    ui.hits = el("div", { class: "hits", hidden: true });
    ui.top = el("div", { class: "top" });
    ui.ms = el("div", { class: "ms" });
    ui.ls = el("div", { class: "ls" }, el("div", { class: "gap" }), ui.top, ui.ms);
    ui.ls.addEventListener("scroll", scrolled, { passive: true });
    ui.dn = el("button", { class: "dn", "aria-label": T("вниз", "to the end"), onclick: () => bottom(true) }, K.icon("right"));
    ui.re = el("div", { class: "re", hidden: true });
    ui.area = el("textarea", {
      rows: 1, maxLength: 8000, placeholder: T("сообщение", "message"),
      oninput: () => { typed(); fit(); if (!c.editing) keep()?.draft(key(c.id), ui.area.value); },
      onfocus: () => { if (near()) setTimeout(() => c && bottom(false), 260); },
    });
    ui.area.addEventListener("paste", e => {
      const got = [...e.clipboardData?.files ?? []].filter(f => /^image\//.test(f.type));
      if (got.length) { e.preventDefault(); ui.tray.add(got); }
    });
    ui.stk = ib("smile", T("стикеры", "stickers"), () => stickers(!ui.panel));
    // the button must not take the focus, or the keyboard jumps away on every message
    ui.go = el("button", {
      class: "ib go", "aria-label": T("отправить", "send"), disabled: true, onmousedown: e => e.preventDefault(),
      ontouchend: e => { e.preventDefault(); if (!ui.go.disabled) submit(); }, onclick: () => submit(),
    }, K.icon("send"));
    ui.tray = U.tray(() => ui.tray && fit());
    ui.row = el("div", { class: "in-row" }, ib("image", T("картинки", "pictures"), () => ui.tray.pick()), ui.area, ui.stk, ui.go);
    ui.cant = el("div", { class: "cant", hidden: true }, T("этот человек ограничил новые сообщения", "this person has restricted new messages"));
    ui.slot = el("div");
    ui.ft = el("div", { class: "ft" }, ui.dn, ui.slot, ui.re, ui.tray.strip, ui.row, ui.cant);
    box = el("div", { id: "stm-chat" },
      el("div", { class: "hd" }, ib("back", T("назад", "back"), back),
        el("button", { class: "who", onclick: () => c?.conv?.username && K.go("/profile/" + encodeURIComponent(c.conv.username)) }, ui.face, el("span", {}, ui.name, ui.sub)),
        ib("find", T("поиск", "search"), () => search(ui.sr.hidden)), ib("more", T("ещё", "more"), chatMenu)),
      ui.pin, ui.sr, ui.hits, ui.ls, ui.ft);
    document.body.append(box);
    // pictures load and the keyboard comes up: stay at the end, or keep the message you're reading where it was
    const down = new ResizeObserver(() => {
      if (!c || ui.ls.hidden) return;
      if (c.stick) ui.ls.scrollTop = ui.ls.scrollHeight;
      else if (c.hold?.n.isConnected) { const d = c.hold.n.offsetTop - c.hold.y; if (Math.abs(d) > 1) { ui.ls.scrollTop += d; c.hold.y += d; } }
    });
    down.observe(ui.ms);
    down.observe(ui.ls);
    gestures();
    // the keyboard covers the page instead of shrinking it, so the screen follows what's really visible
    const vv = window.visualViewport;
    ui.size = () => {
      if (!c || !vv) return;
      if (scrollY) scrollTo(0, 0);
      box.style.height = vv.height + "px";
      box.style.top = Math.max(0, vv.offsetTop) + "px";
    };
    vv?.addEventListener("resize", ui.size);
    vv?.addEventListener("scroll", ui.size);
  }

  // ---------- loading ----------
  async function open(id) {
    shut();
    const it = c = { id, conv: null, msgs: new Map(), nodes: new Map(), pins: [], cursor: null, next: null, old: false, stick: true, fresh: 0, reply: null, editing: null, read: 0, divider: null, first: true, unread: 0 };
    ui.ms.replaceChildren();
    ui.top.textContent = T("загружаю…", "loading…");
    ui.pin.hidden = true;
    ui.row.hidden = ui.cant.hidden = true;
    ui.face.replaceChildren();
    delete ui.face.dataset.k;
    ui.name.textContent = "…";
    ui.sub.textContent = "";
    ui.tray.clear();
    ui.area.value = keep()?.draft(key(id)) ?? "";
    search(false);
    stickers(false);
    bar();
    fit();
    ui.size();
    // how many are new has to be known before we mark them read
    const [who, unread] = await Promise.all([
      me ?? st.account().catch(() => null),
      K.api("/chat/conversations").then(l => l.find(x => x.id === id)?.unread ?? 0).catch(() => 0),
    ]);
    me = who;
    if (c !== it) return;
    it.unread = unread;
    if (await refresh() && c === it) socket();
  }
  async function refresh() {
    const it = c;
    let d;
    try { d = await K.api("/chat/conversations/" + it.id + "/messages"); } catch {
      if (c === it && it.first) ui.top.replaceChildren(T("переписка не открылась. ", "the chat didn't open. "), el("button", { style: "color:var(--stm-link)", onclick: () => open(it.id) }, T("ещё раз", "try again")));
      return false;
    }
    if (c !== it) return false;
    it.conv = d.conversation ?? it.conv;
    if (typeof d.cursor === "number") it.cursor = Math.max(it.cursor ?? 0, d.cursor);
    const list = d.messages ?? [], have = new Set(list.map(m => m.id));
    const low = Math.min(...list.map(m => m.position));
    for (const [k, m] of it.msgs) if (!m.pending && !m.failed && m.position >= low && !have.has(k)) it.msgs.delete(k);
    let came = 0;
    for (const m of list) {
      if (m.deleted_at) { it.msgs.delete(m.id); continue; }
      if (!it.msgs.has(m.id) && m.sender_id !== me) came++;
      // our own message came back from the server, the one we drew meanwhile goes
      for (const [k, p] of it.msgs) if ((p.pending || p.failed) && p.client_id === m.client_id) it.msgs.delete(k);
      it.msgs.set(m.id, m);
    }
    it.pins = (d.pins ?? list.filter(m => m.pinned)).filter(p => !p.deleted_at);
    const first = it.first;
    if (first) {
      it.first = false;
      it.next = d.next_before ?? null;
      const theirs = it.unread ? sorted().filter(m => m.sender_id !== me) : [];
      it.divider = theirs[Math.max(0, theirs.length - it.unread)]?.id ?? null;
    }
    head();
    pinBar();
    const end = first || near();
    draw(!first);
    edge();
    if (first) {
      const line = ui.ms.querySelector(".new");
      // a lot came while you were away: start where you stopped
      const y = line ? line.getBoundingClientRect().top - ui.ls.getBoundingClientRect().top + ui.ls.scrollTop : Infinity;
      if (y < ui.ls.scrollHeight - ui.ls.clientHeight) { it.stick = false; ui.ls.scrollTop = y - 50; c.hold = { n: line, y: line.offsetTop }; } else bottom(false);
      requestAnimationFrame(scrolled);
    } else if (came) { if (end) bottom(true); else { it.fresh += came; scrolled(); } }
    seen();
    return true;
  }
  async function older() {
    const it = c;
    if (it.old || !it.next) return;
    it.old = true;
    try {
      const d = await K.api("/chat/conversations/" + it.id + "/messages?before=" + it.next);
      if (c !== it) return;
      for (const m of d.messages ?? []) if (!m.deleted_at) it.msgs.set(m.id, m);
      it.next = d.next_before ?? null;
      const h = ui.ls.scrollHeight, y = ui.ls.scrollTop;
      draw(false);
      edge();
      ui.ls.scrollTop = y + ui.ls.scrollHeight - h;
    } catch {} finally { it.old = false; }
  }
  const edge = () => { ui.top.textContent = c.next ? "" : T("начало переписки", "the start of the chat"); };
  function seen() {
    if (!c || document.visibilityState !== "visible") return;
    const last = Math.max(0, ...[...c.msgs.values()].filter(m => !m.pending && !m.failed && m.sender_id !== me).map(m => m.position));
    if (last <= c.read) return;
    c.read = last;
    U.send("/chat/conversations/" + c.id + "/preferences", "PATCH", { read_through: last }).catch(() => {});
  }
  document.addEventListener("visibilitychange", () => {
    if (!c || c.first) return;
    if (document.visibilityState !== "visible") return tell(false);
    // ios drops the socket while we're away, so look right away instead of waiting for it
    refresh();
    if (ws?.readyState !== 1) socket();
  });

  // ---------- drawing ----------
  let typing = false, typingT = 0;
  function head() {
    const v = c.conv;
    if (!v) return;
    const name = v.display_name || v.username || "?", k = (v.avatar_id || "") + name;
    if (ui.face.dataset.k !== k) { ui.face.dataset.k = k; ui.face.replaceChildren(K.media(v.avatar_id, name, 36)); }
    ui.name.textContent = name;
    ui.sub.className = typing ? "on" : "";
    ui.sub.textContent = typing ? T("печатает…", "typing…") : v.status || "@" + v.username;
    const can = v.can_send !== false;
    if (ui.row.hidden === can) { ui.row.hidden = !can; fit(); }
    ui.cant.hidden = can;
  }
  function pinBar() {
    const p = c.pins.at(-1);
    ui.pin.hidden = !p;
    if (p) ui.pin.replaceChildren(K.icon("save"), el("span", {}, short(p)), c.pins.length > 1 ? String(c.pins.length) : "");
  }
  const known = new Map(), asking = new Set();
  const alone = m => (m.media ?? []).length === 1 && !(m.body || "").trim() && !m.reply_preview;
  let askT = 0;
  // which lone pictures are stickers from a shared pack
  function lookup() {
    clearTimeout(askT);
    if (!U.can()) return;
    askT = setTimeout(async () => {
      const it = c;
      if (!it) return;
      const ids = [...it.msgs.values()].filter(m => !m.pending && alone(m)).map(m => m.media[0]).filter(id => ID.test(id) && !known.has(id) && !asking.has(id)).slice(0, 200);
      if (!ids.length) return;
      ids.forEach(id => asking.add(id));
      try {
        const r = await S.lookup(ids);
        // a sticker sent a second ago may not be on the server's list yet, so a fresh "no" isn't final
        const young = new Set([...it.msgs.values()].filter(m => Date.now() - Date.parse(m.created_at) < 20000).map(m => m.media?.[0]));
        for (const id of ids) if (r[id] || !young.has(id)) known.set(id, r[id] ?? null);
        if (c === it && Object.keys(r).length) draw(false);
        if (ids.some(id => !known.has(id))) setTimeout(lookup, 3000);
      } catch {} finally { ids.forEach(id => asking.delete(id)); }
    }, 300);
  }
  // a small lone picture with see-through parts is a sticker: no bubble
  function looks(node, img, m) {
    if (!alone(m) || img.naturalWidth > 320 || img.naturalHeight > 320) return;
    let yes = S.sent().has(m.media[0]);
    if (!yes) try {
      const k = el("canvas");
      k.width = k.height = 24;
      const x = k.getContext("2d", { willReadFrequently: true });
      x.drawImage(img, 0, 0, 24, 24);
      const d = x.getImageData(0, 0, 24, 24).data;
      for (let i = 3; i < d.length; i += 4) if (d[i] < 200) { yes = true; break; }
    } catch {}
    if (yes) { node.classList.add("stk"); node.dataset.stk = "1"; }
  }
  const sig = m => JSON.stringify([m.body, m.media, m.reactions, m.pinned, m.edited_at, m.read, m.reply_preview, m.pending, m.failed, known.get(m.media?.[0])?.pack]);
  function bubble(m) {
    const mine = m.sender_id === me, p = m.reply_preview, b = el("div", { class: "b" });
    const node = el("div", { class: "m" + (mine ? " me" : "") + (m.pending ? " pending" : "") + (m.failed ? " failed" : "") });
    if (p) b.append(el("button", { class: "q", onclick: e => { e.stopPropagation(); jump(p.position); } }, el("b", {}, nameOf(p.sender_id)), el("span", {}, p.deleted ? T("сообщение удалено", "message deleted") : short(p))));
    const srcs = m.blobs ?? (m.media ?? []).filter(id => ID.test(id)).slice(0, 4).map(id => "/api/v1/media/" + id);
    if (srcs.length) {
      const g = el("div", { class: "pics" });
      g.dataset.n = srcs.length;
      for (const s of srcs) {
        const img = el("img", { src: s, alt: "", draggable: false });
        if (!m.blobs) img.addEventListener("load", () => looks(node, img, m), { once: true });
        img.addEventListener("click", () => {
          const k = known.get(m.media?.[0]);
          if (k && alone(m)) S.show(k.pack); else if (!node.classList.contains("stk") && !m.blobs) U.view(s);
        });
        g.append(img);
      }
      b.append(g);
      if (alone(m) && (m.sticker || known.get(m.media[0]))) node.classList.add("stk");
    }
    if (m.body) b.append(el("span", {}, U.text(m.body)));
    const pack = U.can() && /https?:\/\/[^\s/]+\/p\/([a-z0-9]{6,24})(?![\w/])/.exec(m.body || "");
    if (pack) b.append(el("div", {}, el("button", { class: "pack", onclick: () => S.show(pack[1]) }, K.icon("smile"), T("открыть набор стикеров", "open the sticker pack"))));
    node.append(b);
    const counts = new Map();
    for (const r of m.reactions ?? []) {
      const n = counts.get(r.reaction) ?? { n: 0, me: false };
      n.n++;
      n.me ||= r.account_id === me;
      counts.set(r.reaction, n);
    }
    if (counts.size) node.append(el("div", { class: "rx" }, [...counts].map(([r, n]) => el("button", { class: n.me ? "on" : "", onclick: () => react(m, n.me ? null : r) }, r, n.n > 1 ? el("small", {}, String(n.n)) : null))));
    node.append(el("div", { class: "tm" }));
    node.dataset.id = m.id;
    return node;
  }
  const foot = (m, last) => m.failed ? T("не отправилось, нажми чтобы повторить", "didn't send, tap to try again")
    : m.pending ? T("отправляю…", "sending…")
    : [clock(m.created_at), m.edited_at && T("изменено", "edited"), m.pinned && T("закреплено", "pinned"), last && (m.read ? T("прочитано", "read") : T("отправлено", "sent"))].filter(Boolean).join(" · ");
  function draw(anim) {
    lookup();
    const it = c, list = sorted(), want = [];
    const lastMine = list.filter(m => m.sender_id === me).at(-1)?.id;
    let day = "";
    const extra = (k, make) => { if (!it.nodes.has(k)) it.nodes.set(k, { node: make() }); want.push(k); };
    list.forEach((m, i) => {
      const d = dayOf(m.created_at), t = Date.parse(m.created_at), p = list[i - 1], n = list[i + 1];
      if (d !== day) { day = d; extra("day:" + d, () => el("div", { class: "day" }, dayName(m.created_at))); }
      if (m.id === it.divider) extra("new", () => el("div", { class: "new" }, T("новые сообщения", "new messages")));
      const s = sig(m);
      let h = it.nodes.get(m.id);
      if (!h || h.sig !== s) {
        const node = bubble(m);
        if (h?.node.dataset.stk) { node.classList.add("stk"); node.dataset.stk = "1"; }
        if (h) h.node.replaceWith(node);
        // ours slid in when it was sent, once is enough
        else if (anim && (m.pending || m.sender_id !== me)) { node.classList.add("in"); setTimeout(() => node.classList.remove("in"), 350); }
        it.nodes.set(m.id, h = { node, sig: s });
      }
      // one person in a row, no more than 4 minutes apart, sticks together
      const start = !p || p.sender_id !== m.sender_id || t - Date.parse(p.created_at) > 4 * 60e3 || dayOf(p.created_at) !== d || m.id === it.divider;
      const end = !n || n.sender_id !== m.sender_id || Date.parse(n.created_at) - t > 4 * 60e3 || dayOf(n.created_at) !== d || n.id === it.divider;
      h.node.classList.toggle("s", start);
      h.node.classList.toggle("e", end);
      const tm = h.node.lastElementChild, f = foot(m, m.id === lastMine);
      tm.hidden = !(end || m.pending || m.failed || m.edited_at || m.pinned);
      if (tm.textContent !== f) tm.textContent = f;
      want.push(m.id);
    });
    const left = new Set(want);
    for (const [k, v] of it.nodes) if (!left.has(k)) { v.node.remove(); it.nodes.delete(k); }
    let cur = ui.ms.firstChild;
    for (const k of want) {
      const n = it.nodes.get(k).node;
      if (n === cur) cur = cur.nextSibling; else ui.ms.insertBefore(n, cur);
    }
  }

  // ---------- moving around ----------
  // the first message you can see, to come back to when things above it grow
  function hold() {
    const y = ui.ls.scrollTop;
    for (const n of ui.ms.children) if (n.offsetTop + n.offsetHeight > y) { c.hold = { n, y: n.offsetTop }; return; }
  }
  function scrolled() {
    if (!c || c.first || ui.ls.hidden) return;
    // only a finger going up lets go of the end. a picture that just loaded makes the page longer, that's not you leaving
    const y = ui.ls.scrollTop;
    if (near()) c.stick = true; else if (y < (c.y ?? 0) - 3) c.stick = false;
    c.y = y;
    hold();
    if (c.stick) c.fresh = 0;
    ui.dn.classList.toggle("show", !c.stick);
    const dot = ui.dn.querySelector("i");
    if (c.fresh && !dot) ui.dn.append(el("i")); else if (!c.fresh) dot?.remove();
    if (ui.ls.scrollTop < 400) older();
  }
  function bottom(smooth) {
    c.stick = true;
    c.fresh = 0;
    ui.ls.scrollTo({ top: ui.ls.scrollHeight, behavior: smooth ? "smooth" : "auto" });
  }
  async function jump(pos) {
    const it = c;
    for (let i = 0; i < 60 && c === it; i++) {
      const m = [...it.msgs.values()].find(x => x.position === pos);
      if (m) {
        const n = it.nodes.get(m.id)?.node;
        if (!n) return;
        it.stick = false;
        n.scrollIntoView({ block: "center" });
        c.hold = { n, y: n.offsetTop };
        n.classList.add("flash");
        setTimeout(() => n.classList.remove("flash"), 1400);
        return;
      }
      if (!it.next || it.next <= pos) return U.toast(T("этого сообщения уже нет", "that message is gone"));
      if (it.old) await new Promise(r => setTimeout(r, 150)); else await older();
    }
  }
  function pinList() {
    if (c.pins.length === 1) return jump(c.pins[0].position);
    U.sheet(close => [...c.pins].reverse().map(p => U.row("save", short(p, 90), () => { close(); jump(p.position); })), T("закреплённые", "pinned"));
  }
  let hunt = 0;
  function search(on) {
    hunt++;
    ui.sr.hidden = !on;
    ui.hits.hidden = true;
    ui.ls.hidden = ui.ft.hidden = false;
    ui.q.value = "";
    if (on) ui.q.focus();
  }
  async function find(q) {
    const turn = ++hunt, it = c, none = t => el("div", { class: "cant", style: "border:0" }, t);
    ui.hits.hidden = !q;
    ui.ls.hidden = ui.ft.hidden = !!q;
    if (!q) return;
    await new Promise(r => setTimeout(r, 300));
    if (turn !== hunt) return;
    try {
      const d = await K.api("/chat/conversations/" + it.id + "/messages?" + new URLSearchParams({ q: q.slice(0, 120) }));
      if (turn !== hunt || c !== it) return;
      const list = (d.messages ?? []).filter(m => !m.deleted_at).reverse();
      ui.hits.replaceChildren(...(list.length ? list.map(m => el("button", { onclick: () => { search(false); jump(m.position); } },
        el("small", {}, `${nameOf(m.sender_id)} · ${dayName(m.created_at)}, ${clock(m.created_at)}`), el("span", {}, short(m, 300)))) : [none(T("ничего не нашлось", "nothing found"))]));
    } catch { if (turn === hunt) ui.hits.replaceChildren(none(T("не получилось поискать", "couldn't search"))); }
  }

  // ---------- fingers ----------
  let held = false;
  function gestures() {
    let g = null;
    const calm = () => { if (g) { clearTimeout(g.t); clearTimeout(g.t2); g.n.classList.remove("held"); } };
    const msg = e => c?.msgs.get(e.target.closest(".m")?.dataset.id);
    ui.ms.addEventListener("touchstart", e => {
      held = false;
      const n = e.target.closest(".m"), m = msg(e);
      if (!m || m.pending || e.touches.length > 1 || e.target.closest(".rx")) return;
      const t = e.touches[0];
      // the left edge belongs to the system's back swipe
      g = { n, m, x: t.clientX, y: t.clientY, dx: 0, on: null, edge: t.clientX < 28 };
      g.t2 = setTimeout(() => n.classList.add("held"), 130);
      g.t = setTimeout(() => {
        calm();
        g = null;
        held = true;
        navigator.vibrate?.(8);
        m.failed ? failedMenu(m) : menu(m);
      }, 420);
    }, { passive: true });
    ui.ms.addEventListener("touchmove", e => {
      if (!g) return;
      const dx = e.touches[0].clientX - g.x, dy = e.touches[0].clientY - g.y;
      if (g.on === null) {
        if (Math.abs(dx) < 9 && Math.abs(dy) < 9) return;
        calm();
        g.on = !g.edge && !g.m.failed && dx > Math.abs(dy) * 1.4 && c.conv?.can_send !== false;
        if (!g.on) { g = null; return; }
        g.n.classList.add("drag");
        g.n.prepend(g.a = el("span", { class: "arr" }, K.icon("reply")));
      }
      g.dx = Math.max(0, Math.min(84, dx * .65));
      g.n.querySelector(".b").style.transform = `translateX(${g.dx}px)`;
      g.a.classList.toggle("go", g.dx > 50);
    }, { passive: true });
    const end = () => {
      if (!g) return;
      calm();
      const d = g;
      g = null;
      if (!d.on) return;
      held = true;
      d.n.classList.remove("drag");
      d.n.querySelector(".b").style.transform = "";
      setTimeout(() => d.a.remove(), 180);
      if (d.dx > 50) { navigator.vibrate?.(8); answer(d.m); }
    };
    ui.ms.addEventListener("touchend", end, { passive: true });
    ui.ms.addEventListener("touchcancel", end, { passive: true });
    // a long press ends in a click too: it must not open a link or a picture
    ui.ms.addEventListener("click", e => {
      if (held) { held = false; e.preventDefault(); e.stopPropagation(); return; }
      const m = msg(e);
      if (m?.failed) { e.stopPropagation(); failedMenu(m); }
    }, true);
    ui.ms.addEventListener("contextmenu", e => {
      e.preventDefault();
      const m = msg(e);
      if (m && !held && !g && !m.pending && !m.failed) menu(m);
    });
  }

  // ---------- what you can do with a message ----------
  function menu(m) {
    const mine = m.sender_id === me, has = (m.body || "").trim();
    const my = (m.reactions ?? []).find(r => r.account_id === me)?.reaction;
    U.sheet(close => [
      el("div", { class: "rx" }, REACT.map(r => el("button", { class: my === r ? "on" : "", onclick: () => { close(); react(m, my === r ? null : r); } }, r))),
      c.conv?.can_send !== false && U.row("reply", T("ответить", "reply"), () => { close(); answer(m); }),
      has && U.row("draft", T("скопировать", "copy"), () => { close(); navigator.clipboard?.writeText(m.body).then(() => U.toast(T("скопировано", "copied")), () => {}); }),
      (m.media ?? []).length === 1 && U.row("smile", T("добавить в стикеры", "add to stickers"), async () => {
        close();
        try {
          const r = await fetch("/api/v1/media/" + m.media[0], { credentials: "same-origin" });
          if (!r.ok) throw Error(r.status);
          U.toast(T("добавлено в «", "added to «") + (await S.save(await r.blob())).name + "»");
        } catch (e) { U.toast(e.message); }
      }),
      mine && has && U.row("edit", T("изменить", "edit"), () => { close(); change(m); }),
      U.row("save", m.pinned ? T("открепить", "unpin") : T("закрепить", "pin"), () => { close(); act(m, { action: "pin", pinned: !m.pinned }); }),
      U.row("close", T("удалить у себя", "delete for me"), b => U.sure(b, () => { close(); act(m, { action: "hide" }, true); }), true),
      mine && U.row("close", T("удалить у всех", "delete for everyone"), b => U.sure(b, () => { close(); act(m, { action: "delete" }, true); }), true),
    ]);
  }
  const failedMenu = m => U.sheet(close => [
    U.row("again", T("отправить ещё раз", "send again"), () => { close(); m.failed = false; m.pending = true; draw(); deliver(c, m); }),
    U.row("close", T("удалить", "delete"), () => { close(); c.msgs.delete(m.id); draw(); }, true),
  ], T("не отправилось", "didn't send"));
  async function act(m, body, gone) {
    const it = c;
    try {
      await U.send(`/chat/conversations/${it.id}/messages/${m.id}`, "PATCH", body);
      if (c !== it) return;
      if (gone) { it.msgs.delete(m.id); draw(); }
      refresh();
    } catch (e) { U.toast(T("не вышло: ", "didn't work: ") + e.message); }
  }
  async function react(m, r) {
    const it = c, was = m.reactions ?? [], end = near();
    // show it right away, the server agrees a moment later
    m.reactions = [...was.filter(x => x.account_id !== me), ...(r ? [{ account_id: me, reaction: r }] : [])];
    draw();
    if (end) bottom(false);
    try { await U.send(`/chat/conversations/${it.id}/messages/${m.id}`, "PATCH", { action: "react", reaction: r }); } catch (e) {
      m.reactions = was;
      if (c === it) draw();
      U.toast(T("реакция не встала: ", "reaction failed: ") + e.message);
    }
  }
  function chatMenu() {
    const v = c?.conv, id = c?.id;
    if (!v) return;
    const pref = async (k, said) => {
      try { await U.send("/chat/conversations/" + id + "/preferences", "PATCH", { [k]: !v[k] }); v[k] = !v[k]; U.toast(said); } catch (e) { U.toast(e.message); }
    };
    U.sheet(close => [
      U.row("account", T("профиль", "profile"), () => { close(); K.go("/profile/" + encodeURIComponent(v.username)); }),
      U.row("save", v.pinned ? T("открепить переписку", "unpin the chat") : T("закрепить переписку", "pin the chat"), () => { close(); pref("pinned", v.pinned ? T("откреплена", "unpinned") : T("закреплена сверху", "pinned on top")); }),
      U.row("bell", v.muted ? T("включить уведомления", "turn notifications on") : T("без уведомлений", "mute"), () => { close(); pref("muted", v.muted ? T("уведомления включены", "notifications are on") : T("уведомления выключены", "notifications are off")); }),
      U.row("layouts", T("как на сайте", "as on the site"), () => { close(); siteFor = location.pathname; shut(); show(false); }),
      U.row("close", T("очистить у себя", "clear for me"), b => U.sure(b, async () => {
        close();
        try { await U.send("/chat/conversations/" + id + "/preferences", "PATCH", { clear: true }); if (c?.id === id) open(id); } catch (e) { U.toast(e.message); }
      }), true),
    ], v.display_name || v.username);
  }

  // ---------- writing ----------
  const draft = () => keep()?.draft(key(c.id)) ?? "";
  function bar() {
    const m = c.editing ?? c.reply;
    ui.re.hidden = !m;
    if (m) ui.re.replaceChildren(el("span", {}, el("b", {}, c.editing ? T("изменить", "edit") : nameOf(m.sender_id)), short(m)), ib("close", T("отмена", "cancel"), () => {
      if (c.editing) ui.area.value = draft();
      c.editing = c.reply = null;
      bar();
      fit();
    }));
  }
  function answer(m) {
    if (c.editing) { c.editing = null; ui.area.value = draft(); fit(); }
    c.reply = m;
    bar();
    ui.area.focus();
  }
  function change(m) { c.reply = null; c.editing = m; ui.area.value = m.body; bar(); fit(); ui.area.focus(); }
  function fit() {
    ui.area.style.height = "40px";
    ui.area.style.height = Math.min(140, Math.max(40, ui.area.scrollHeight)) + "px";
    ui.go.disabled = !ui.area.value.trim() && !ui.tray.files.length;
  }
  function stickers(on) {
    ui.panel?.remove();
    ui.panel = null;
    ui.stk.classList.toggle("on", on);
    if (!on) return;
    ui.area.blur();
    ui.slot.append(ui.panel = S.panel(async u => {
      const it = c, r = await S.media(u);
      await post(it, { body: "", media: [r.id], sticker: true }, r.was && (async () => [(await S.media(u, true)).id]));
    }));
  }
  async function submit() {
    const body = ui.area.value.replace(/\s+$/, ""), it = c;
    if (it.editing) {
      const m = it.editing;
      if (!body.trim()) return U.toast(T("пустым не сделать, лучше удали", "can't be empty, delete it instead"));
      it.editing = null;
      ui.area.value = draft();
      bar();
      fit();
      if (body !== m.body) act(m, { action: "edit", body });
      return;
    }
    const pics = ui.tray.take();
    if (!body.trim() && !pics.length) return;
    ui.area.value = "";
    keep()?.draft(key(it.id), "");
    fit();
    tell(false);
    post(it, { body, media: [], pics });
  }
  // shows it right away, then sends. `again` gives a new picture if the old one is gone from the server
  async function post(it, what, again) {
    const r = what.sticker ? null : it.reply;
    if (r) { it.reply = null; if (c === it) bar(); }
    const m = {
      id: "tmp-" + crypto.randomUUID(), client_id: crypto.randomUUID(), sender_id: me, reply_to: r?.id ?? null, reactions: [], pending: true, created_at: new Date().toISOString(),
      reply_preview: r ? { sender_id: r.sender_id, position: r.position, body: r.body, media_id: r.media?.[0], deleted: false } : null,
      position: Math.max(0, ...[...it.msgs.values()].map(x => x.position)) + .01, ...what, blobs: what.pics?.length ? what.pics.map(p => p.url) : null, again,
    };
    it.msgs.set(m.id, m);
    if (c === it) { draw(true); bottom(true); }
    await deliver(it, m);
  }
  async function deliver(it, m) {
    try {
      for (let i = m.media.length; i < (m.pics?.length ?? 0); i++) m.media.push(await st.upload(m.pics[i].file));
      const go = () => U.send("/chat/conversations/" + it.id + "/messages", "POST", { client_id: m.client_id, body: m.body, reply_to: m.reply_to, media: m.media });
      try { await go(); } catch (e) {
        if (!m.again || !(e.status >= 400 && e.status < 500) || e.status === 429) throw e;
        m.media = await m.again();
        m.again = null;
        await go();
      }
      if (c === it) await refresh();
      m.pics?.forEach(p => URL.revokeObjectURL(p.url));
    } catch (e) {
      m.pending = false;
      m.failed = true;
      if (c === it) draw();
      U.toast(T("не отправилось: ", "didn't send: ") + (e.status === 429 ? T("слишком часто, подожди немного", "too fast, wait a bit") : e.message));
    }
  }

  // ---------- the socket ----------
  let ws = null, ping = 0, tries = 0, toldAt = 0, quiet = 0;
  const tell = on => { if (ws?.readyState === 1 && ws.ready) try { ws.send(JSON.stringify({ type: "typing", active: on })); } catch {} };
  function typed() {
    clearTimeout(quiet);
    if (!ui.area.value || c.editing) return tell(false);
    if (Date.now() - toldAt > 1800) { toldAt = Date.now(); tell(true); }
    quiet = setTimeout(() => tell(false), 2800);
  }
  function unsocket() {
    clearInterval(ping);
    if (ws) { ws.onclose = null; try { ws.close(); } catch {} }
    ws = null;
  }
  function socket() {
    unsocket();
    const it = c, u = new URL("/api/v1/chat/ws/" + it.id + "?typing=true" + (it.cursor != null ? "&after=" + it.cursor : ""), location.origin);
    u.protocol = "wss:";
    const s = ws = new WebSocket(u.href);
    s.onopen = () => { tries = 0; };
    s.onmessage = e => {
      let p;
      try { p = JSON.parse(e.data); } catch { return; }
      if (c !== it) return;
      if (p.type === "typing") { s.ready = true; return type(!!p.active); }
      if (p.type !== "events") return;
      if (typeof p.cursor === "number") it.cursor = Math.max(it.cursor ?? 0, p.cursor);
      let more = false;
      for (const x of p.events ?? []) if (/^message\.(hide|delete)$/.test(x.kind)) it.msgs.delete(x.message_id); else more = true;
      if (typing) type(false);
      draw();
      if (more) refresh();
    };
    s.onclose = e => {
      clearInterval(ping);
      if (ws !== s || c !== it || e.code === 1008) return;
      // hidden: coming back looks for news and connects by itself
      setTimeout(() => { if (c === it && ws === s && document.visibilityState === "visible") { refresh(); socket(); } }, Math.min(12000, 350 * 2 ** tries++) * (.8 + Math.random() * .4));
    };
    ping = setInterval(() => { if (s.readyState === 1) s.send('{"type":"ping"}'); }, 8000);
  }
  function type(on) {
    clearTimeout(typingT);
    typing = on;
    if (on) typingT = setTimeout(() => type(false), 6000);
    if (c) head();
  }

  // ---------- following the address ----------
  function shut() { unsocket(); clearTimeout(quiet); clearTimeout(typingT); typing = false; c = null; }
  const show = on => document.documentElement.toggleAttribute("data-stm-chat", on);
  function check() {
    if (!document.body) return;
    const p = location.pathname;
    if (p === at) return;
    cameFrom = at !== "";
    at = p;
    if (siteFor !== p) siteFor = "";
    const m = ROUTE.exec(p);
    if (!m || siteFor) {
      if (c) { ui.area.blur(); shut(); }
      return show(false);
    }
    if (!box) build();
    show(true);
    open(m[1].toLowerCase());
  }
  const later = () => setTimeout(check);
  window.navigation?.addEventListener("currententrychange", later);
  addEventListener("popstate", later);
  addEventListener("DOMContentLoaded", later);
  setInterval(check, 300);
  check();
})();
