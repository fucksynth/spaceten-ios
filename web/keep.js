// things only the app does: follow a thread for new replies, keep posts to read offline, never lose what you typed.
// all of it lives on the phone. the watch list also goes to the app, so it can check in the background and tell you
(() => {
  if (window.__stmKeep || window !== window.top) return;
  const K = () => window.__stmKit;
  const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k) || "null") ?? d; } catch { return d; } };
  const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };

  // ---------- watching threads ----------
  // { id, kind, title, who, n (replies when you last looked), now (replies the last check saw) }
  const watched = () => K()?.set().watch ?? [];
  const store = list => { const k = K(); if (!k) return; k.set().watch = list.slice(0, 40); k.save(); dispatchEvent(new Event("stm:keep")); };
  const kindOf = e => e.kind === "forum" ? "forum" : e.kind === "blog" ? "blog" : "bulletin";
  const pathOf = x => x.kind === "blog" ? "/blog/" + x.id : x.kind === "forum" ? "/forum/topic/" + x.id : "/bulletin/" + x.id;
  function watch(e, on) {
    const rest = watched().filter(x => x.id !== e.id);
    store(on ? [{ id: e.id, kind: kindOf(e), title: (e.title || "").slice(0, 120), who: e.display_name || e.username, n: e.comment_count ?? 0, now: e.comment_count ?? 0 }, ...rest] : rest);
  }
  // you opened it: whatever was new is read now
  function seen(e) {
    const list = watched(), x = list.find(y => y.id === e.id);
    if (x && (x.n !== e.comment_count || x.now !== e.comment_count)) { x.n = x.now = e.comment_count ?? 0; store(list); }
    const sv = saved_()[e.id];
    if (sv) { sv.e = { ...sv.e, ...e }; write("stm-saved", saved_()); }
  }
  const fresh = () => watched().reduce((a, x) => a + Math.max(0, (x.now ?? 0) - (x.n ?? 0)), 0);
  let busy = false, at = 0;
  async function check(force) {
    if (busy || (!force && Date.now() - at < 120000)) return;
    const k = K(), list = watched();
    if (!k || !list.length) return;
    busy = true;
    at = Date.now();
    let changed = false;
    for (const x of list) {
      try {
        const e = await k.api(`/entries/${x.id}?kind=${x.kind}`);
        if ((e.comment_count ?? 0) !== x.now) { x.now = e.comment_count ?? 0; changed = true; }
      } catch (err) {
        // gone (a bulletin expired, a post deleted): stop watching it
        if (/^40[34]$/.test(err?.message)) { x.gone = true; changed = true; }
      }
    }
    busy = false;
    if (changed) store(list.filter(x => !x.gone));
  }

  // ---------- saved to read offline ----------
  const saved_ = () => (cache ??= read("stm-saved", {}));
  let cache = null;
  function save(e, threads, on) {
    const all = saved_();
    if (on) all[e.id] = { at: Date.now(), e: { ...e }, threads: (threads ?? []).slice(0, 30) };
    else delete all[e.id];
    // a phone has room, but not endless: the 60 newest stay
    const keys = Object.keys(all).sort((a, b) => all[b].at - all[a].at);
    for (const k of keys.slice(60)) delete all[k];
    write("stm-saved", all);
    dispatchEvent(new Event("stm:keep"));
  }

  // ---------- drafts ----------
  const drafts = () => (dcache ??= read("stm-drafts", {}));
  let dcache = null;
  function draft(id, text) {
    const all = drafts();
    if (text === undefined) return all[id]?.t ?? "";
    if (text.trim()) all[id] = { t: text, at: Date.now() }; else delete all[id];
    for (const k of Object.keys(all)) if (Date.now() - all[k].at > 30 * 864e5) delete all[k];
    write("stm-drafts", all);
  }
  // the site's own forms too (new post, bulletin, topic, status...): what you type is kept until it's sent
  const FORM = /^\/(create_blog|create_bulletin|forum\/new_topic|forum\/reply|edit_status|edit_profile|edit_blog|edit_bulletin|edit_topic)/;
  const fieldKey = n => {
    const all = [...document.querySelectorAll("main textarea, main input[type=text], main input:not([type])")];
    return "form:" + location.pathname + ":" + (n.name || n.id || all.indexOf(n));
  };
  const setVal = (n, v) => {
    const proto = n.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    Object.getOwnPropertyDescriptor(proto, "value").set.call(n, v);
    n.dispatchEvent(new Event("input", { bubbles: true }));
  };
  addEventListener("input", e => {
    const n = e.target;
    if (!e.isTrusted || !FORM.test(location.pathname) || !n.matches?.("main textarea, main input[type=text], main input:not([type])")) return;
    draft(fieldKey(n), n.value);
  }, true);
  // sent: the drafts for this form go
  addEventListener("submit", () => { if (FORM.test(location.pathname)) for (const k of Object.keys(drafts())) if (k.startsWith("form:" + location.pathname + ":")) draft(k, ""); }, true);
  let restored = "";
  setInterval(() => {
    if (!FORM.test(location.pathname)) { restored = ""; return; }
    if (restored === location.pathname) return;
    const fields = [...document.querySelectorAll("main textarea, main input[type=text], main input:not([type])")];
    if (!fields.length) return;
    restored = location.pathname;
    let any = false;
    for (const n of fields) {
      const v = draft(fieldKey(n));
      if (v && !n.value) { setVal(n, v); any = true; }
    }
    if (any) {
      const t = K()?.lang() === "ru" ? "вернул черновик — можно продолжать" : "your draft is back — carry on";
      const box = document.createElement("div");
      box.className = "stm-toast";
      box.textContent = t;
      document.body.append(box);
      setTimeout(() => box.remove(), 2600);
    }
  }, 700);

  window.__stmKeep = {
    watch, seen, check, fresh, watching: id => watched().some(x => x.id === id), list: () => watched(), pathOf,
    save, saved: id => !!saved_()[id], copy: id => saved_()[id] ?? null, savedList: () => Object.values(saved_()).sort((a, b) => b.at - a.at),
    draft,
  };
  window.__stmWatch = { has: id => watched().some(x => x.id === id) };
  // look for new replies now and then while the app is open
  setInterval(() => { if (document.visibilityState === "visible") check(); }, 30000);
  addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") check(); });
  setTimeout(() => check(true), 4000);
})();
