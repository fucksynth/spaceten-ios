// everything in one file: settings, your themes, plugins and what they keep, stickers. the same file the windows app makes and reads,
// so things move between the phone and the computer both ways. your login never goes in, and the file has no code in it
(() => {
  if (window.__stmBackup || window !== window.top || !window.__stmUi) return;
  const U = window.__stmUi, K = window.__stmKit, T = U.T, el = K.el, st = window.__st;
  const KIND = "spaceten web desktop", PLUG = "spaceten-plugin:";
  const COLORS = ["bg", "card", "raised", "line", "text", "muted", "accent", "link"];
  const read = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
  const follow = async () => "spaceten-desktop:follow:" + await st.account();
  async function make() {
    const S = K.state(), s = K.set(), data = {};
    for (const k of Object.keys(localStorage)) if (k.startsWith(PLUG) && k !== PLUG + "mentions:me") data[k.slice(PLUG.length)] = read(k);
    return {
      kind: KIND, v: 1, made: new Date().toISOString(), app: "ios " + (S.bundle?.version ?? ""),
      settings: { lang: K.lang() }, theme: s.theme ?? null, themes: s.own ?? [],
      plugins: { on: Object.keys(S.plugins ?? {}), off: [] },
      data, follow: read(await follow()) ?? [], packs: await window.__stmStickers.packUp().catch(() => []), recent: read("spaceten-sticker-recent") ?? [],
      phone: { friends: s.friends, keepup: s.keepup, profiles: s.profiles, feed: s.feed, notify: s.notify, watch: s.watch },
    };
  }
  async function out() {
    U.toast(T("собираю файл…", "making the file…"));
    try {
      const url = URL.createObjectURL(new Blob([JSON.stringify(await make())], { type: "application/json" }));
      const a = el("a", { href: url });
      a.download = "spaceten-" + new Date().toISOString().slice(0, 10) + ".json";
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 60000);
    } catch (e) { U.toast(T("не вышло: ", "didn't work: ") + e.message); }
  }
  // lists grow together, anything else comes from the file
  const join = (a, b) => {
    if (!Array.isArray(a) || !Array.isArray(b)) return b;
    const id = x => x && typeof x === "object" ? x.id ?? x.url ?? x.name ?? JSON.stringify(x) : JSON.stringify(x), have = new Set(a.map(id));
    return [...a, ...b.filter(x => !have.has(id(x)))];
  };
  async function load(c) {
    const s = K.set(), S = K.state();
    if (["ru", "en"].includes(c.settings?.lang)) s.lang = c.settings.lang;
    const own = [];
    for (const t of (Array.isArray(c.themes) ? c.themes : []).slice(0, 50)) {
      const n = typeof t?.name === "string" ? t.name : t?.name?.ru ?? t?.name?.en ?? "";
      if (!/^my-[\w-]{1,40}$/.test(t?.id ?? "") || !COLORS.every(k => /^#[0-9a-f]{6}$/i.test(t[k] ?? ""))) continue;
      const [r, g, b] = [1, 3, 5].map(i => parseInt(t.bg.slice(i, i + 2), 16));
      own.push({ id: t.id, name: n.slice(0, 40) || T("своя тема", "my theme"), ...Object.fromEntries(COLORS.map(k => [k, t[k].toLowerCase()])), dark: (r * 299 + g * 587 + b * 114) / 255000 < .5 });
    }
    s.own = [...(s.own ?? []).filter(x => !own.some(y => y.id === x.id)), ...own];
    if (typeof c.theme === "string" && [...s.own, ...(S.index?.themes ?? []), { id: "day" }].some(t => t.id === c.theme)) s.theme = c.theme;
    const p = c.phone ?? {};
    for (const k of ["friends", "keepup"]) if (typeof p[k] === "boolean") s[k] = p[k];
    if (["phone", "site"].includes(p.profiles)) s.profiles = p.profiles;
    if (p.notify && typeof p.notify === "object") s.notify = { ...s.notify, ...Object.fromEntries(Object.entries(p.notify).filter(x => typeof x[1] === "boolean")) };
    if (Array.isArray(p.watch)) s.watch = join(s.watch ?? [], p.watch.filter(x => U.ID.test(x?.id ?? "") && ["blog", "bulletin", "forum"].includes(x.kind))).slice(0, 40);
    for (const [k, v] of Object.entries(c.data && typeof c.data === "object" ? c.data : {})) {
      if (v == null || !/^[\w%.-]{1,64}:/.test(k) || k === "mentions:me") continue;
      try { localStorage.setItem(PLUG + k, JSON.stringify(join(read(PLUG + k), v))); } catch {}
    }
    if (Array.isArray(c.follow)) { const f = await follow(); localStorage.setItem(f, JSON.stringify(join(read(f) ?? [], c.follow).slice(0, 30))); }
    if (Array.isArray(c.packs)) await window.__stmStickers.unpack(c.packs);
    if (Array.isArray(c.recent)) localStorage.setItem("spaceten-sticker-recent", JSON.stringify(join(read("spaceten-sticker-recent") ?? [], c.recent).filter(u => typeof u === "string").slice(0, 24)));
    K.save();
    // only plugins from the market, and the app takes their code from there itself
    const known = new Set((S.index?.plugins ?? []).map(x => x.id)), on = (c.plugins?.on ?? []).filter(id => known.has(id) && !S.plugins?.[id]);
    for (const id of on) K.say({ t: "plugin", do: "on", id });
    setTimeout(() => location.reload(), on.length ? 2500 : 600);
  }
  function pick() {
    const f = el("input", { type: "file", accept: ".json,application/json" });
    f.onchange = async () => {
      let c = null;
      try { c = JSON.parse(await f.files[0].text()); } catch {}
      if (c?.kind !== KIND || c.v !== 1) return U.toast(T("это не файл spaceten", "that's not a spaceten file"));
      const n = [[c.themes?.length, T("темы", "themes")], [c.plugins?.on?.length, T("плагины", "plugins")], [Object.keys(c.data ?? {}).length, T("заметки и закладки", "notes and bookmarks")], [c.packs?.length, T("наборы стикеров", "sticker packs")]].filter(x => x[0]).map(x => `${x[1]}: ${x[0]}`).join(", ");
      U.sheet(close => [
        el("div", { class: "say" }, (n ? n + ". " : "") + T("то, что уже есть, останется, недостающее добавится", "what you have stays, what's missing gets added")),
        el("div", { class: "end" }, el("button", { onclick: () => close() }, T("отмена", "cancel")),
          el("button", { class: "ok", onclick: e => { e.currentTarget.disabled = true; U.toast(T("загружаю…", "loading…")); load(c).catch(x => { close(); U.toast(T("не вышло: ", "didn't work: ") + x.message); }); } }, T("загрузить", "load"))),
      ], T("загрузить из файла", "load from a file"));
    };
    f.click();
  }
  window.__stmBackup = { out, pick, make, load };
})();
