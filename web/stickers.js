// stickers. the packs live on the phone, sending one puts a small picture into the chat, so people without the app see it too.
// packs can be shared by a link: that goes to the sticker server, the same one the windows app uses
(() => {
  if (window.__stmStickers || window !== window.top || !window.__stmUi) return;
  const U = window.__stmUi, K = window.__stmKit, T = U.T, el = K.el;
  const st = window.__st;
  // the windows app names a sticker by this address. the same names here, so a file with everything fits both
  const HOME = "https://spaceten.localhost/stickers/";
  const SERVER = "https://stickers.fxck.cc";
  const SIDE = 256, PACKS = 60, ITEMS = 500;
  const read = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
  const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };

  // ---------- on the phone ----------
  // {id, name, shared, key, numbered: [file], items: [{file, type, data: ArrayBuffer}], at}
  let db = null, packs = null;
  const base = () => db ??= new Promise((yes, no) => {
    const r = indexedDB.open("stm-stickers", 1);
    r.onupgradeneeded = () => r.result.createObjectStore("packs", { keyPath: "id" });
    r.onsuccess = () => yes(r.result);
    r.onerror = () => { db = null; no(Error(T("память телефона не открылась", "the phone's storage didn't open"))); };
  });
  const run = async (mode, f) => {
    const d = await base();
    return new Promise((yes, no) => {
      const t = d.transaction("packs", mode), r = f(t.objectStore("packs"));
      t.oncomplete = () => yes(r?.result);
      t.onerror = t.onabort = () => no(Error(T("не хватило места на телефоне", "not enough room on the phone")));
    });
  };
  const load = async () => packs ??= (await run("readonly", s => s.getAll())).sort((a, b) => a.at - b.at);
  const put = p => run("readwrite", s => s.put(p));
  const urls = new Map();
  const src = (p, it) => {
    const k = p.id + "/" + it.file;
    if (!urls.has(k)) urls.set(k, URL.createObjectURL(new Blob([it.data], { type: it.type })));
    return urls.get(k);
  };
  const name = (p, it) => HOME + p.id + "/" + it.file;
  const find = u => { for (const p of packs ?? []) for (const it of p.items) if (name(p, it) === u) return [p, it]; return null; };
  const fresh = k => k + Date.now().toString(16) + Math.floor(Math.random() * 4096).toString(16);

  // any picture, 256 at most, see-through parts stay. safari can't write webp, so it's a png there
  async function shrink(blob) {
    const url = URL.createObjectURL(blob);
    try {
      const img = new Image();
      await new Promise((yes, no) => { img.onload = yes; img.onerror = () => no(Error(T("это не картинка", "that's not a picture"))); img.src = url; });
      const k = Math.min(1, SIDE / Math.max(img.naturalWidth, img.naturalHeight));
      const c = el("canvas");
      c.width = Math.max(1, Math.round(img.naturalWidth * k));
      c.height = Math.max(1, Math.round(img.naturalHeight * k));
      const x = c.getContext("2d");
      x.imageSmoothingQuality = "high";
      x.drawImage(img, 0, 0, c.width, c.height);
      const out = await new Promise(r => c.toBlob(r, "image/webp", .92));
      if (!out) throw Error(T("картинка не открылась", "couldn't open the picture"));
      return out;
    } finally { URL.revokeObjectURL(url); }
  }
  async function add(files, id, title) {
    await load();
    let p = packs.find(x => x.id === id);
    const items = [];
    for (const f of files) {
      if (!/^image\//.test(f.type) || f.size > 20 << 20) continue;
      try { const b = await shrink(f); items.push({ file: fresh("s") + (b.type === "image/webp" ? ".webp" : ".png"), type: b.type, data: await b.arrayBuffer() }); } catch {}
    }
    if (!items.length) throw Error(T("тут нет картинок", "no pictures here"));
    if (!p) {
      if (packs.length >= PACKS) throw Error(T("слишком много паков", "too many packs"));
      packs.push(p = { id: fresh("p"), name: title || T("мой пак", "my pack"), shared: null, key: null, numbered: [], items: [], at: Date.now() });
    }
    p.items = [...p.items, ...items].slice(0, ITEMS);
    await put(p);
    navigator.storage?.persist?.().catch(() => {});
    return p;
  }
  // one picture from a chat: into the pack you looked at last
  async function save(blob) {
    await load();
    return add([new File([blob], "s.png", { type: blob.type || "image/png" })], (packs.find(p => p.id === tab && !p.shared) ?? packs.find(p => !p.shared))?.id, T("мои стикеры", "my stickers"));
  }

  // ---------- sharing ----------
  const b64 = data => { const b = new Uint8Array(data); let s = ""; for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode(...b.subarray(i, i + 0x8000)); return btoa(s); };
  const json = b => JSON.parse(new TextDecoder().decode(b));
  const code = s => /(?:\/p\/|^)([a-z0-9]{6,24})\/?$/.exec(String(s).trim())?.[1] ?? null;
  const linkOf = p => SERVER + "/p/" + p.shared;
  // the whole pack in as few answers as it takes: length, webp, length, webp...
  async function whole(id, count) {
    const out = [];
    while (out.length < count) {
      const b = await U.net("GET", `/v2/packs/${id}/all?from=${out.length}`), v = new DataView(b.buffer), had = out.length;
      let at = 0;
      while (at + 4 <= b.length) {
        const n = v.getUint32(at, true), pic = b.slice(at + 4, at + 4 + n);
        if (pic.length !== n || n < 13 || String.fromCharCode(...pic.subarray(8, 12)) !== "WEBP") throw Error(T("сервер прислал что-то странное", "the server sent something odd"));
        out.push(pic);
        at += 4 + n;
      }
      if (out.length === had) throw Error(T("набор пустой", "the pack is empty"));
    }
    return out.slice(0, count);
  }
  const seen = new Map();
  async function view(id) {
    await load();
    if (!seen.has(id)) seen.set(id, (async () => {
      const m = json(await U.net("GET", "/v1/packs/" + id)), count = Math.min(120, m.count || 0);
      const pics = count ? await whole(id, count) : [];
      return { id, name: String(m.name || "").slice(0, 40), pics, urls: pics.map(b => URL.createObjectURL(new Blob([b], { type: "image/webp" }))) };
    })().catch(e => { seen.delete(id); throw e; }));
    return { ...await seen.get(id), have: packs.some(p => p.shared === id) };
  }
  async function take(link) {
    const id = code(link);
    if (!id) throw Error(T("это не похоже на ссылку на набор", "that doesn't look like a pack link"));
    const v = await view(id), old = packs.find(p => p.shared === id);
    if (old) return old;
    if (packs.length >= PACKS) throw Error(T("слишком много паков", "too many packs"));
    const items = v.pics.map((b, n) => ({ file: n + ".webp", type: "image/webp", data: b.buffer }));
    const p = { id: fresh("p"), name: v.name || T("стикеры", "stickers"), shared: id, key: null, numbered: items.map(i => i.file), items, at: Date.now() };
    packs.push(p);
    await put(p);
    return p;
  }
  async function share(p) {
    const up = p.items.filter(i => !p.numbered.includes(i.file)).slice(0, 120 - p.numbered.length);
    // in parts of ~3 mb, the host cuts off anything big
    const parts = [];
    let size = Infinity;
    for (const it of up) {
      const s = b64(it.data);
      if (size + s.length > 3 << 20) { parts.push([]); size = 0; }
      parts.at(-1).push([it.file, s]);
      size += s.length;
    }
    const first = !p.shared;
    try {
      for (const part of parts) {
        const stickers = part.map(x => x[1]);
        if (!p.shared) {
          const r = json(await U.net("POST", "/v1/packs", { name: p.name, stickers }));
          [p.shared, p.key] = [r.id, r.key];
        } else await U.net("POST", `/v1/packs/${p.shared}/add`, { stickers }, p.key);
        p.numbered = [...p.numbered, ...part.map(x => x[0])];
      }
    } catch (e) {
      // half a pack is worse than none
      if (first && p.shared) { await U.net("DELETE", "/v1/packs/" + p.shared, undefined, p.key).catch(() => {}); [p.shared, p.key, p.numbered] = [null, null, []]; }
      await put(p);
      throw e;
    }
    await put(p);
  }
  async function unshare(p) {
    await U.net("DELETE", "/v1/packs/" + p.shared, undefined, p.key);
    [p.shared, p.key, p.numbered] = [null, null, []];
    await put(p);
  }
  // the server knows pictures by a hash and only hears its first four letters when we ask. it can't tell which one we meant
  const mark = async id => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(id.toLowerCase())))].slice(0, 16).map(b => b.toString(16).padStart(2, "0")).join("");
  async function lookup(ids) {
    if (!U.can() || !ids.length) return {};
    const marks = await Promise.all(ids.slice(0, 200).map(mark));
    const r = json(await U.net("POST", "/v2/lookup", { p: [...new Set(marks.map(h => h.slice(0, 4)))].sort() }));
    return Object.fromEntries(ids.slice(0, 200).map((id, i) => [id, r[marks[i]]]).filter(x => x[1]?.pack));
  }

  // ---------- sending ----------
  let mineSent = null;
  const sent = () => mineSent ??= new Set(Object.keys(localStorage).filter(k => k.startsWith("spaceten-sticker:")).map(read).filter(v => typeof v === "string"));
  const told = new Set();
  // gives back the picture's id on the site. the same sticker goes up once per account
  async function media(u, again) {
    const [p, it] = find(u) ?? [];
    if (!it) throw Error(T("стикер пропал", "the sticker is gone"));
    const me = await st.account(), key = "spaceten-sticker:" + me + ":" + u;
    let id = again ? null : read(key);
    const was = !!id;
    if (!id) {
      id = await st.upload(new File([it.data], it.file, { type: it.type }));
      write(key, id);
      mineSent = null;
    }
    const n = p.numbered.indexOf(it.file);
    if (p.shared && n >= 0 && U.can() && !told.has(id)) {
      told.add(id);
      mark(id).then(h => U.net("POST", "/v2/media", { h, pack: p.shared, n })).catch(() => told.delete(id));
    }
    return { id, was };
  }
  const used = u => write("spaceten-sticker-recent", [u, ...(read("spaceten-sticker-recent") ?? []).filter(x => x !== u)].slice(0, 24));

  // ---------- everything in one file ----------
  const packUp = async () => (await load()).map(p => ({ id: p.id, name: p.name, shared: p.shared, key: p.key, numbered: p.numbered, items: p.items.map(i => [i.file, b64(i.data)]) }));
  async function unpack(list) {
    await load();
    const safe = s => typeof s === "string" && /^[A-Za-z0-9_-][\w.-]{0,63}$/.test(s);
    for (const x of list) {
      if (!safe(x?.id) || packs.length >= PACKS || packs.some(p => p.id === x.id || (x.shared && p.shared === x.shared))) continue;
      const items = [];
      for (const [file, data] of (x.items ?? []).slice(0, ITEMS)) {
        const type = { webp: "image/webp", png: "image/png", jpg: "image/jpeg" }[String(file).split(".").pop()];
        if (!safe(file) || !type || typeof data !== "string" || data.length > 4 << 20) continue;
        try { items.push({ file, type, data: Uint8Array.from(atob(data), c => c.charCodeAt(0)).buffer }); } catch {}
      }
      const shared = code(x.shared ?? "") ?? null;
      const p = { id: x.id, name: String(x.name || T("стикеры", "stickers")).slice(0, 40), shared, key: shared && /^\w{1,64}$/.test(x.key ?? "") ? x.key : null, numbered: (x.numbered ?? []).filter(safe).slice(0, 120), items, at: Date.now() + packs.length };
      packs.push(p);
      await put(p);
    }
  }

  // ---------- the panel above the message box ----------
  const css = new CSSStyleSheet();
  css.replaceSync(`
.stm-stk{border-top:1px solid var(--stm-line);background:var(--stm-bg);padding:8px 0 4px;animation:stm-in .2s cubic-bezier(.2,.8,.2,1)}
.stm-stk .tabs{display:flex;gap:6px;overflow-x:auto;padding:0 12px 8px}
.stm-stk .tabs button{flex:none;height:32px;padding:0 13px!important;border-radius:16px!important;font-size:14px!important;font-weight:600!important;color:var(--stm-muted)!important;max-width:170px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.stm-stk .tabs button[aria-current=true]{background:var(--stm-raised)!important;color:var(--stm-text)!important}
.stm-stk .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(68px,1fr));gap:4px;height:210px;align-content:start;overflow-y:auto;overscroll-behavior:contain;padding:0 10px}
.stm-stk .grid button{position:relative;aspect-ratio:1;padding:5px!important;border-radius:12px!important;transition:transform .14s}
.stm-stk .grid button:active{transform:scale(.88)}
.stm-stk .grid button:disabled{opacity:.4}
.stm-stk .grid img{width:100%;height:100%;object-fit:contain;display:block;pointer-events:none;-webkit-touch-callout:none}
.stm-stk .grid i{position:absolute;right:2px;top:2px;width:22px;height:22px;border-radius:50%;background:#e5484d;color:#fff;display:grid;place-items:center}
.stm-stk .grid i .stm-i{width:13px;height:13px;stroke-width:2.6}
.stm-stk .none{grid-column:1/-1;padding:38px 24px;text-align:center;color:var(--stm-muted);font-size:14.5px;line-height:1.45}
.stm-stk .bar{display:flex;gap:8px;overflow-x:auto;padding:8px 12px 2px}
.stm-stk .bar button{flex:none;height:32px;padding:0 13px!important;border-radius:16px!important;background:var(--stm-raised)!important;font-size:13.5px!important;font-weight:600!important}
.stm-packs{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;padding:4px 20px 10px}
.stm-packs img{width:100%;aspect-ratio:1;object-fit:contain}
`);
  document.adoptedStyleSheets = [...document.adoptedStyleSheets, css];

  let tab = read("spaceten-sticker-tab") || "recent", edit = false;
  const ask = (title, label, value, ok, then) => U.sheet(close => {
    const i = el("input", { value, maxLength: 200, placeholder: label, autocapitalize: "off", autocomplete: "off" });
    setTimeout(() => i.focus(), 250);
    return [el("div", { class: "fld" }, i), el("div", { class: "end" },
      el("button", { onclick: () => close() }, T("отмена", "cancel")),
      el("button", { class: "ok", onclick: () => { const v = i.value.trim(); if (v) { close(); then(v); } } }, ok))];
  }, title);
  const choose = then => {
    const f = el("input", { type: "file", accept: "image/*", multiple: true });
    f.onchange = () => f.files.length && then([...f.files]);
    f.click();
  };
  async function copy(p) {
    const u = linkOf(p);
    try { if (navigator.share) return await navigator.share({ url: u }); } catch (e) { if (e?.name === "AbortError") return; }
    await navigator.clipboard?.writeText(u).catch(() => {});
    U.toast(T("ссылка скопирована", "link copied"));
  }
  function panel(onPick) {
    const box = el("div", { class: "stm-stk" });
    const busy = async (say, f) => { U.toast(say); try { await f(); } catch (e) { U.toast(e.message); } draw(); };
    const go = id => { tab = id; edit = false; write("spaceten-sticker-tab", id); draw(); };
    const plus = () => U.sheet(close => [
      U.row("image", T("из картинок", "from pictures"), () => { close(); choose(fs => busy(T("делаю пак…", "making the pack…"), async () => { go((await add(fs)).id); })); }),
      U.can() && U.row("layouts", T("по ссылке", "from a link"), () => { close(); ask(T("набор по ссылке", "a pack from a link"), SERVER.slice(8) + "/p/…", "", T("добавить", "add"), v => busy(T("скачиваю набор…", "downloading the pack…"), async () => { go((await take(v)).id); })); }),
    ], T("новый пак", "new pack"));
    const more = p => U.sheet(close => [
      U.row("image", T("добавить картинки", "add pictures"), () => { close(); choose(fs => busy(T("добавляю…", "adding…"), () => add(fs, p.id))); }),
      U.row("edit", T("переименовать", "rename"), () => { close(); ask(T("название пака", "pack name"), "", p.name, T("сохранить", "save"), v => busy("…", () => { p.name = v.slice(0, 40); return put(p); })); }),
      U.row("close", T("убрать лишние стикеры", "take stickers out"), () => { close(); edit = true; draw(); }),
      p.shared && U.row("share", T("ссылка на набор", "pack link"), () => { close(); copy(p); }),
      U.can() && (!p.shared || (p.key && p.items.some(i => !p.numbered.includes(i.file)))) && U.row("share", p.shared ? T("выгрузить новые по той же ссылке", "upload new ones to the same link") : T("поделиться набором", "share the pack"),
        () => { close(); busy(T("выгружаю набор…", "uploading the pack…"), async () => { await share(p); await copy(p); }); }),
      p.shared && p.key && U.row("close", T("закрыть доступ по ссылке", "stop sharing"), b => U.sure(b, () => { close(); busy("…", () => unshare(p)); })),
      U.row("close", T("удалить пак", "delete the pack"), b => U.sure(b, () => { close(); busy("…", async () => { packs = packs.filter(x => x !== p); tab = "recent"; await run("readwrite", s => s.delete(p.id)); }); }), true),
    ], p.name);
    async function draw() {
      try { await load(); } catch (e) { return box.replaceChildren(el("div", { class: "none" }, e.message)); }
      if (tab !== "recent" && !packs.some(p => p.id === tab)) tab = "recent";
      const p = packs.find(x => x.id === tab), top = box.querySelector(".grid")?.scrollTop ?? 0, left = box.querySelector(".tabs")?.scrollLeft ?? 0;
      const items = p ? p.items.map(i => [p, i]) : (read("spaceten-sticker-recent") ?? []).map(find).filter(Boolean);
      const grid = el("div", { class: "grid" }, items.map(([q, it]) => el("button", { "aria-label": T("стикер", "sticker"), onclick: async e => {
        if (edit && p) { p.items = p.items.filter(x => x !== it); await put(p).catch(() => {}); return draw(); }
        const b = e.currentTarget;
        b.disabled = true;
        try { await onPick(name(q, it)); used(name(q, it)); } catch (x) { U.toast(T("не отправилось: ", "didn't send: ") + x.message); }
        b.disabled = false;
      } }, el("img", { src: src(q, it), alt: "", loading: "lazy" }), edit && p ? el("i", {}, K.icon("close")) : null)));
      if (!items.length) grid.append(el("div", { class: "none" }, p ? T("пак пустой", "the pack is empty") : packs.length ? T("тут будут стикеры, которые ты отправлял", "stickers you sent show up here") : T("стикеров пока нет. нажми «+» и выбери картинки", "no stickers yet. tap «+» and pick some pictures")));
      const t = (id, n) => el("button", { "aria-current": String(tab === id), onclick: () => go(id) }, n);
      box.replaceChildren(el("div", { class: "tabs" }, t("recent", T("недавние", "recent")), packs.map(x => t(x.id, x.name)), el("button", { "aria-label": T("новый пак", "new pack"), onclick: plus }, "+")), grid,
        ...(p ? [el("div", { class: "bar" }, edit ? el("button", { onclick: () => { edit = false; draw(); } }, T("готово", "done")) : el("button", { onclick: () => more(p) }, T("настроить пак", "pack settings")))] : []));
      box.querySelector(".grid").scrollTop = top;
      box.querySelector(".tabs").scrollLeft = left;
    }
    draw();
    return box;
  }
  // someone's whole pack, from a sticker or a link in a chat
  function show(id) {
    U.sheet((close, again) => {
      const body = el("div", {}, el("div", { class: "say" }, T("открываю набор…", "opening the pack…")));
      view(id).then(v => {
        const b = el("button", { class: "ok", disabled: v.have, onclick: async () => {
          b.disabled = true;
          b.textContent = T("добавляю…", "adding…");
          try { await take(id); b.textContent = T("добавлено", "added"); } catch (e) { b.disabled = false; b.textContent = e.message; }
        } }, v.have ? T("уже у тебя", "already yours") : T("добавить себе", "add to mine"));
        body.replaceChildren(el("div", { class: "ttl" }, v.name), el("div", { class: "stm-packs" }, v.urls.map(u => el("img", { src: u, alt: "" }))), el("div", { class: "end" }, b));
      }).catch(e => body.replaceChildren(el("div", { class: "say" }, T("набор не открылся: ", "couldn't open the pack: ") + e.message)));
      return body;
    });
  }
  window.__stmStickers = { panel, save, media, sent, lookup, show, code, packUp, unpack, load };
})();
