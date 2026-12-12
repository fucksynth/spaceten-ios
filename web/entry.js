// our own page for a blog post, a bulletin and a forum topic: built from the site's api, made for a phone.
// texts come as plain text, so nothing from other people ever runs here. a blog post with its own css,
// or anything we can't show, opens the site's page instead ("as on the site" is always one tap away)
(() => {
  if (window.__stmEntry || window !== window.top) return;
  window.__stmEntry = true;

  const T = {
    ru: {
      site: "как на сайте", blog: "блог", bulletin: "бюллетень", forum: "форум", gone: "исчезнет через", d: "дн", h: "ч",
      comments: ["комментарий", "комментария", "комментариев"], replies: ["ответ", "ответа", "ответов"],
      nocom: "комментариев пока нет", more: "показать ещё", morerep: "ещё", reply: "ответить", to: "ответ для",
      write: "написать комментарий…", writef: "написать ответ…", send: "отправить", cancel: "отмена", closed: "тема закрыта",
      off: "комментарии выключены", fail: "не получилось отправить", pinned: "закреплено", edited: "изменено",
      authorblog: "блог автора", allbull: "все бюллетени", cat: "раздел", login: "войди, чтобы писать", pics: "с картинками — как на сайте",
      unwatch: "больше не слежу", unsave: "убрано из сохранённого", answers: "ответы", follow: "подписаться", following: "ты подписан", watch: "следить", watching: "слежу", saved: "сохранено", save: "сохранить", copied: "ссылка скопирована", offline: "нет сети — показываю сохранённую копию", draft: "черновик сохранён",
    },
    en: {
      site: "as on the site", blog: "blog", bulletin: "bulletin", forum: "forum", gone: "disappears in", d: "d", h: "h",
      comments: ["comment", "comments", "comments"], replies: ["reply", "replies", "replies"],
      nocom: "no comments yet", more: "show more", morerep: "more", reply: "reply", to: "reply to",
      write: "write a comment…", writef: "write a reply…", send: "send", cancel: "cancel", closed: "topic closed",
      off: "comments are off", fail: "couldn't send", pinned: "pinned", edited: "edited",
      authorblog: "author's blog", allbull: "all bulletins", cat: "section", login: "log in to write", pics: "with pictures — as on the site",
      unwatch: "not watching anymore", unsave: "removed from saved", answers: "replies", follow: "follow", following: "following", watch: "watch", watching: "watching", saved: "saved", save: "save", copied: "link copied", offline: "offline — showing the saved copy", draft: "draft saved",
    },
  };
  const REACT = ["❤️", "👍", "😂", "😮", "😢", "🔥", "👎", "💯"];
  // /blog/:id, /bulletin/:id, /forum/topic/:id, plus their /comments pages
  const ROUTE = /^\/(blog|bulletin|forum\/topic)\/([0-9a-f-]{36})(\/comments)?\/?$/i;

  const css = new CSSStyleSheet();
  css.replaceSync(`
html[data-stm-entry] #root,html[data-stm-entry] #stm-home,html[data-stm-entry] #stm-friends{display:none!important}
#stm-entry{display:none;font:15px/1.4 -apple-system,system-ui,"SF Pro Text",Verdana,sans-serif;color:var(--stm-text);background:var(--stm-bg);padding:14px 0 24px;text-align:left;min-height:calc(100dvh - var(--stm-top) - var(--stm-bot))}
html[data-stm-entry] #stm-entry{display:block}
html[data-stm-page] #stm-entry{display:none!important}
#stm-entry *{box-sizing:border-box;margin:0;font:inherit;color:inherit;letter-spacing:0;text-transform:none}
#stm-entry button{background:none;border:0;padding:0;border-radius:0;cursor:pointer;text-align:left;min-height:0;width:auto;box-shadow:none}
#stm-entry .stm-ava{border-radius:50%}
#stm-entry .by{display:flex;align-items:center;gap:11px;padding:0 16px}
#stm-entry .by .s{flex:1;min-width:0}
#stm-entry .by b{display:block;font-weight:700;font-size:16px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#stm-entry .by small{display:block;color:var(--stm-muted);font-size:13px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#stm-entry h1{font-size:22px;font-weight:800;line-height:1.22;margin:14px 16px 8px;overflow-wrap:anywhere;letter-spacing:-.2px}
#stm-entry .body{padding:0 16px;font-size:16.5px;line-height:1.5;white-space:pre-wrap;overflow-wrap:anywhere;-webkit-user-select:text;user-select:text}
#stm-entry .body a,#stm-entry .c .txt a{color:var(--stm-link);text-decoration:none}
#stm-entry .pics{display:grid;gap:6px;padding:12px 16px 0}
#stm-entry .pics img{width:100%;border-radius:14px;border:1px solid var(--stm-line);background:var(--stm-raised);display:block}
#stm-entry .meta{padding:12px 16px 0;color:var(--stm-muted);font-size:13px}
#stm-entry .acts{display:flex;align-items:center;justify-content:space-between;margin:10px 8px 0;padding:4px 0;border-top:1px solid var(--stm-line);border-bottom:1px solid var(--stm-line)}
#stm-entry .acts button{display:inline-flex;align-items:center;gap:6px;height:40px;padding:0 10px!important;border-radius:20px!important;color:var(--stm-muted);font-size:14px}
#stm-entry .acts button .stm-i{width:21px;height:21px}
#stm-entry .acts button.on{color:var(--stm-accent)}
#stm-entry .acts button.like.on{color:#f0506e}
#stm-entry .acts button.on .stm-i{fill:currentColor;fill-opacity:.18}
#stm-entry .acts button.like.on .stm-i{fill-opacity:1}
#stm-entry .acts button.pop .stm-i{animation:stm-beat .35s ease}
#stm-entry .c,#stm-entry .moreb{animation:stm-fade .25s ease}
#stm-entry .acts button:active{background:var(--stm-raised)}
#stm-entry .gt{padding:16px 16px 4px;font-weight:700;font-size:15px}
#stm-entry .gt span{color:var(--stm-muted);font-weight:400}
#stm-entry .c{display:flex;gap:11px;padding:10px 16px 4px;position:relative}
#stm-entry .c>.l{display:flex;flex-direction:column;align-items:center;flex:none}
#stm-entry .c.has>.l::after{content:"";flex:1;width:2px;margin-top:6px;border-radius:2px;background:var(--stm-line)}
#stm-entry .c.sub{padding-left:63px}
#stm-entry .c.sub.has>.l::after{display:block}
#stm-entry .c .s{flex:1;min-width:0;padding-bottom:6px}
#stm-entry .c .who{display:flex;align-items:baseline;gap:6px;font-size:13.5px;color:var(--stm-muted);flex-wrap:wrap}
#stm-entry .c .who b{color:var(--stm-text);font-weight:700;font-size:15px}
#stm-entry .c .txt{margin-top:2px;white-space:pre-wrap;overflow-wrap:anywhere;-webkit-user-select:text;user-select:text;line-height:1.42}
#stm-entry .c .pics{padding:8px 0 0}
#stm-entry .c .row{display:flex;flex-wrap:wrap;align-items:center;gap:4px;margin-top:6px}
#stm-entry .c .row>button{display:inline-flex;align-items:center;gap:5px;font-size:13px;color:var(--stm-muted);padding:4px 8px 4px 0!important;margin-right:8px}
#stm-entry .c .row .stm-i{width:17px;height:17px}
#stm-entry .c .re{padding:3px 9px!important;margin:0!important;background:var(--stm-raised)!important;border-radius:13px!important;color:var(--stm-text)!important}
#stm-entry .c .re.mine{background:color-mix(in srgb,var(--stm-accent) 22%,transparent)!important;box-shadow:inset 0 0 0 1px var(--stm-accent)!important}
#stm-entry .pick{display:flex;gap:2px;margin-top:6px;padding:4px 6px;border-radius:22px;background:var(--stm-raised);width:max-content;max-width:100%;overflow-x:auto;box-shadow:0 6px 20px #0004;animation:stm-pop .16s ease}
#stm-entry .pick button{font-size:22px;padding:2px 4px}
@keyframes stm-pop{from{transform:scale(.85);opacity:0}}
#stm-entry .moreb{display:block;width:100%;padding:6px 16px 10px 63px;color:var(--stm-link);font-size:14px;font-weight:600}
#stm-entry .moreb.top{padding-left:16px;text-align:center!important;margin-top:8px}
#stm-entry .sep{height:1px;background:var(--stm-line);margin:6px 16px 0 63px}
#stm-entry .empty{padding:24px 16px;color:var(--stm-muted);text-align:center;font-size:14px}
#stm-entry .say{position:sticky;bottom:var(--stm-bot);margin-top:14px;padding:8px 12px;display:flex;flex-direction:column;gap:6px;background:color-mix(in srgb,var(--stm-bg) 94%,transparent);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);border-top:1px solid var(--stm-line)}
#stm-entry .say .to{display:flex;justify-content:space-between;font-size:13px;color:var(--stm-muted);padding:0 6px}
#stm-entry .say .to button{color:var(--stm-link)}
#stm-entry .say .ln{display:flex;gap:8px;align-items:flex-end}
#stm-entry .say textarea{flex:1;min-height:40px!important;max-height:160px;resize:none;padding:9px 16px!important;border-radius:20px!important;border:1px solid var(--stm-line)!important;background:var(--stm-card)!important;color:var(--stm-text)!important;font-size:16px!important;line-height:1.35;-webkit-user-select:text;user-select:text;outline:none}
#stm-entry .say .go{flex:none;width:40px;height:40px;display:grid;place-items:center;border-radius:50%!important;background:var(--stm-accent)!important;color:#fff!important}
#stm-entry .say .go .stm-i{width:20px;height:20px;stroke-width:2.2}
#stm-entry .say .go:disabled{opacity:.4}
#stm-entry .say .hint{font-size:12px;color:var(--stm-muted);padding:0 8px}
#stm-entry .note{margin:14px 16px 0;color:var(--stm-muted);font-size:13px;text-align:center}
#stm-entry .warn{margin:0 16px 12px;padding:10px 12px;border-radius:12px;background:var(--stm-raised);color:var(--stm-muted);font-size:13px}
#stm-entry .wait{padding:60px 16px;color:var(--stm-muted);text-align:center}
.stm-toast{position:fixed;left:50%;bottom:calc(var(--stm-bot) + 76px);transform:translateX(-50%);z-index:2147483200;padding:10px 16px;border-radius:20px;background:var(--stm-text);color:var(--stm-bg);font:600 14px/1.2 -apple-system,system-ui,sans-serif;box-shadow:0 8px 24px #0006;animation:stm-fade .2s ease;white-space:nowrap}
`);

  let K = null, box = null, cur = null, siteFor = "", at = "";
  const KEEP = () => window.__stmKeep;
  const t = () => T[K.lang()] ?? T.en;
  const send = async (path, method, body) => {
    const r = await fetch("/api/v1" + path, {
      method, credentials: "same-origin",
      headers: { "Content-Type": "application/json", "X-SpaceTen-Request": "1" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    if (!r.ok) throw Error(r.status);
    return r.status === 204 ? null : r.json().catch(() => null);
  };
  // plain text in, links made clickable, nothing else ever becomes markup
  const text = s => {
    const out = [];
    for (const [i, part] of String(s ?? "").split(/(https?:\/\/[^\s<>"']+)/).entries()) {
      if (!(i % 2)) { if (part) out.push(part); continue; }
      const url = part.replace(/[.,!?)\]]+$/, ""), tail = part.slice(url.length);
      let u = null;
      try { u = new URL(url); } catch {}
      if (!u) { out.push(part); continue; }
      out.push(K.el("a", {
        href: u.href,
        onclick: e => { if (u.origin === location.origin) { e.preventDefault(); K.go(u.pathname + u.search); } },
      }, url));
      if (tail) out.push(tail);
    }
    return out;
  };
  const pics = ids => ids?.length ? K.el("div", { class: "pics" }, ids.filter(id => /^[0-9a-f-]{36}$/i.test(id)).map(id =>
    K.el("img", { src: "/api/v1/media/" + id, alt: "", loading: "lazy" }))) : null;
  const left = iso => {
    const h = (Date.parse(iso) - Date.now()) / 36e5;
    return h <= 0 ? null : h < 24 ? `${Math.ceil(h)} ${t().h}` : `${Math.ceil(h / 24)} ${t().d}`;
  };

  // ---------- loading ----------
  async function load(kind, id, comments) {
    const want = kind === "forum/topic" ? "forum" : kind;
    cur = { kind: want, id, wait: true, toComments: comments, threads: [], page: 0, more: false, total: 0, reply: null, draft: KEEP()?.draft(id) ?? "" };
    draw();
    try {
      const e = await K.api(`/entries/${id}?kind=${want}`);
      KEEP()?.seen(e);
      if (cur?.id !== id) return;
      // a blog post dressed up with its own css: that's the author's look, show the site's page
      if (e.theme_css && e.theme_css.trim()) return giveBack();
      cur.e = e;
      cur.wait = false;
      draw();
      await page();
      if (cur?.id === id && comments) cur.list?.scrollIntoView({ block: "start" });
    } catch {
      // no network: the copy you saved, if there is one
      const copy = KEEP()?.copy(id);
      if (cur?.id === id && copy) { cur.e = copy.e; cur.threads = copy.threads ?? []; cur.wait = false; cur.offline = true; draw(); return; }
      if (cur?.id === id) giveBack();
    }
  }
  async function page() {
    const c = cur;
    try {
      const r = await K.api(`/entries/${c.id}/comments?threaded=true&page=${c.page + 1}`);
      if (cur !== c) return;
      c.page++;
      c.threads.push(...(r.threads ?? []));
      c.more = !!r.has_more;
      c.total = r.total ?? c.threads.length;
    } catch {}
    if (cur === c) drawComments();
  }
  async function thread(th) {
    try {
      const r = await K.api(`/entries/${cur.id}/comments?threaded=true&thread_id=${th.root.id}&page=1`);
      const full = r.threads?.find(x => x.root.id === th.root.id);
      if (full) { th.replies = full.replies; th.reply_count = full.reply_count; }
    } catch {}
    drawComments();
  }
  const giveBack = () => { siteFor = location.pathname.replace(/\/comments\/?$/, ""); cur = null; show(false); };

  // ---------- drawing ----------
  function toast(msg) {
    document.querySelectorAll(".stm-toast").forEach(x => x.remove());
    const n = K.el("div", { class: "stm-toast" }, msg);
    document.body.append(n);
    setTimeout(() => n.remove(), 1800);
  }
  async function like(btn) {
    const e = cur.e, on = e.my_marks?.includes("like");
    e.my_marks = on ? (e.my_marks ?? []).filter(x => x !== "like") : [...(e.my_marks ?? []), "like"];
    e.likes = Math.max(0, (e.likes ?? 0) + (on ? -1 : 1));
    cur.pop = !on;
    drawActs();
    cur.pop = false;
    try { await send(`/entries/${e.id}/marks/like`, on ? "DELETE" : "PUT"); }
    catch { e.my_marks = on ? [...e.my_marks, "like"] : e.my_marks.filter(x => x !== "like"); e.likes += on ? 1 : -1; drawActs(); }
  }
  async function follow(btn) {
    const e = cur.e, was = cur.sub?.subscribed;
    btn.disabled = true;
    try {
      await send(`/people/${e.author_id}/blog-subscription`, was ? "DELETE" : "PUT");
      cur.sub = { ...(cur.sub ?? {}), subscribed: !was };
    } catch {}
    drawBy();
  }
  function drawBy() {
    const x = t(), e = cur.e, who = e.display_name || e.username, prof = "/profile/" + encodeURIComponent(e.username);
    const where = cur.kind === "forum" ? [x.forum, e.category_name].filter(Boolean).join(" · ") : cur.kind === "blog" ? [x.blog, e.category_name].filter(Boolean).join(" · ") : x.bulletin;
    const gone = cur.kind === "bulletin" && e.expires_at && left(e.expires_at);
    const mine = K.me?.()?.id === e.author_id;
    cur.by.replaceChildren(...[K.el("button", { onclick: () => K.go(prof) }, K.media(e.avatar_id, who, 44)),
      K.el("button", { class: "s", onclick: () => K.go(cur.kind === "blog" ? "/blog/user/" + e.author_id : prof) }, K.el("b", {}, who),
        K.el("small", {}, `${where} · ${K.ago(e.created_at)}${gone ? ` · ${x.gone} ${gone}` : ""}`)),
      cur.kind === "blog" && !mine && cur.sub ? K.el("button", { class: "stm-btn" + (cur.sub.subscribed ? " o" : ""), onclick: ev => follow(ev.currentTarget) }, cur.sub.subscribed ? x.following : x.follow) : null].filter(Boolean));
  }
  function drawActs() {
    const x = t(), e = cur.e, kp = KEEP();
    const on = e.my_marks?.includes("like"), w_ = kp?.watching(e.id), sv = kp?.saved(e.id);
    cur.acts.replaceChildren(
      K.el("button", { onclick: () => { cur.reply = null; drawForm(true); } }, K.icon("reply"), String(e.comment_count ?? 0)),
      K.el("button", { class: "like" + (on ? " on" : "") + (cur.pop ? " pop" : ""), onclick: ev => like(ev.currentTarget) }, K.icon("activity"), String(e.likes ?? 0)),
      kp && K.el("button", { class: w_ ? "on" : "", "aria-label": x.watch, onclick: () => { kp.watch(e, !w_); toast(!w_ ? x.watching : x.unwatch); drawActs(); } }, K.icon("bell"), w_ ? x.watching : ""),
      kp && K.el("button", { class: sv ? "on" : "", "aria-label": x.save, onclick: () => { kp.save(e, cur.threads, !sv); toast(!sv ? x.saved : x.unsave); drawActs(); } }, K.icon("save")),
      K.el("button", { "aria-label": "share", onclick: () => share() }, K.icon("share")),
      K.el("button", { "aria-label": x.site, onclick: () => giveBack() }, K.icon("layouts")));
  }
  async function share() {
    const url = location.origin + location.pathname.replace(/\/comments\/?$/, "");
    try { if (navigator.share) return await navigator.share({ title: cur.e.title || "spaceten", url }); } catch { return; }
    try { await navigator.clipboard.writeText(url); toast(t().copied); } catch {}
  }
  function draw() {
    const x = t();
    if (!cur) return;
    if (cur.wait) return box.replaceChildren(K.el("div", { class: "wait" }, "…"));
    const e = cur.e;
    cur.by = K.el("div", { class: "by" });
    cur.acts = K.el("div", { class: "acts" });
    cur.list = K.el("div", { id: "stm-comments" });
    cur.form = K.el("div");
    box.replaceChildren(...[
      cur.offline ? K.el("div", { class: "warn" }, x.offline) : null,
      cur.by,
      e.title ? K.el("h1", {}, e.title) : null,
      K.el("div", { class: "body" }, text(e.body)),
      pics(e.media),
      cur.acts,
      K.el("div", { class: "gt" }, x.answers, e.comment_count ? K.el("span", {}, " · " + e.comment_count) : null),
      cur.list, cur.form].filter(Boolean));
    drawBy();
    drawActs();
    drawComments();
    drawForm();
    if (cur.kind === "blog" && !cur.sub && !cur.offline) K.api(`/people/${e.author_id}/blog-subscription`).then(r => { if (cur?.e === e) { cur.sub = r; drawBy(); } }).catch(() => {});
  }
  function comment(c, sub, has) {
    const x = t(), who = c.display_name || c.username, prof = "/profile/" + encodeURIComponent(c.username);
    const reacts = Object.entries(c.reactions ?? {}).filter(([, n]) => n > 0);
    return K.el("div", { class: "c" + (sub ? " sub" : "") + (has ? " has" : "") },
      K.el("button", { class: "l", onclick: () => K.go(prof) }, K.media(c.avatar_id, who, sub ? 28 : 36)),
      K.el("div", { class: "s" },
        K.el("div", { class: "who" }, K.el("b", { onclick: () => K.go(prof) }, who),
          K.el("span", {}, K.ago(c.created_at)), c.pinned ? K.el("span", {}, "· " + x.pinned) : null, c.edited_at ? K.el("span", {}, "· " + x.edited) : null),
        c.reply_to_name && sub ? K.el("div", { class: "who" }, K.el("span", {}, `${x.to} ${c.reply_to_name}`)) : null,
        c.body ? K.el("div", { class: "txt" }, text(c.body)) : null,
        pics(c.media),
        K.el("div", { class: "row" },
          open() && K.el("button", { onclick: () => { cur.reply = c; drawForm(true); } }, K.icon("reply"), x.reply),
          reacts.map(([r, n]) => K.el("button", { class: "re" + (c.my_reaction === r ? " mine" : ""), onclick: () => react(c, r) }, `${r} ${n}`)),
          K.el("button", { "aria-label": "react", onclick: ev => pick(c, ev.currentTarget) }, K.icon("smile")))));
  }
  function pick(c, btn) {
    const row = btn.parentElement, had = row.nextElementSibling?.classList.contains("pick");
    row.parentElement.querySelectorAll(".pick").forEach(p => p.remove());
    if (had) return;
    row.after(K.el("div", { class: "pick" }, REACT.map(r => K.el("button", { onclick: () => react(c, r) }, r))));
  }
  async function react(c, r) {
    try {
      const res = await send(`/comments/${c.id}/reaction`, "PATCH", { reaction: c.my_reaction === r ? null : r });
      if (res) { c.reactions = res.reactions ?? {}; c.my_reaction = res.my_reaction ?? null; }
    } catch {}
    drawComments();
  }
  function drawComments() {
    const x = t();
    if (!cur?.list) return;
    const kids = [];
    for (const th of cur.threads) {
      const reps = th.replies ?? [], rest = (th.reply_count ?? 0) - reps.length;
      kids.push(comment(th.root, false, reps.length > 0));
      reps.forEach((r, i) => kids.push(comment(r, true, false)));
      if (rest > 0) kids.push(K.el("button", { class: "moreb", onclick: () => thread(th) }, `${x.morerep} ${rest} ${K.many(rest, x.replies)}`));
      kids.push(K.el("div", { class: "sep" }));
    }
    if (!cur.threads.length) kids.push(K.el("div", { class: "empty" }, x.nocom));
    if (cur.more) kids.push(K.el("button", { class: "moreb top", onclick: () => page() }, x.more));
    cur.list.replaceChildren(...kids);
  }
  const open = () => cur?.e && !cur.e.closed && cur.e.allow_comments !== false;
  function drawForm(focus) {
    const x = t();
    if (!cur?.form) return;
    if (cur.offline) return cur.form.replaceChildren();
    if (!open()) return cur.form.replaceChildren(K.el("div", { class: "note" }, cur.e.closed ? x.closed : x.off));
    // what you type is kept on the phone until it's sent: leave, come back, it's still there
    const area = K.el("textarea", { rows: 1, maxLength: 10000, placeholder: cur.reply ? `${x.to} ${cur.reply.display_name || cur.reply.username}…` : cur.kind === "forum" ? x.writef : x.write, value: cur.draft,
      oninput: ev => { cur.draft = ev.target.value; KEEP()?.draft(cur.id, cur.draft); fit(ev.target); go.disabled = !cur.draft.trim(); } });
    const go = K.el("button", { class: "go", "aria-label": x.send, disabled: !cur.draft.trim(), onclick: () => post(area, go) }, K.icon("send"));
    const fit = a => { a.style.height = "auto"; a.style.height = Math.min(160, a.scrollHeight) + "px"; };
    cur.form.replaceChildren(K.el("div", { class: "say" },
      cur.reply ? K.el("div", { class: "to" }, K.el("span", {}, `${x.to} ${cur.reply.display_name || cur.reply.username}`),
        K.el("button", { onclick: () => { cur.reply = null; drawForm(); } }, x.cancel)) : null,
      K.el("div", { class: "ln" }, area, go),
      cur.draft && !focus ? K.el("div", { class: "hint" }, x.draft) : null));
    if (cur.draft) setTimeout(() => fit(area));
    if (focus) setTimeout(() => area.focus(), 30);
  }
  async function post(area, btn) {
    const body = cur.draft.trim();
    if (!body) return;
    btn.disabled = true;
    const c = cur;
    try {
      // the site sends forum replies as just the text
      await send(`/entries/${c.id}/comments`, "POST", c.kind === "forum" && !c.reply ? { body } : { body, media: [], parent_id: c.reply?.id ?? null });
      if (cur !== c) return;
      c.draft = "";
      KEEP()?.draft(c.id, "");
      c.reply = null;
      c.threads = [];
      c.page = 0;
      c.e.comment_count = (c.e.comment_count ?? 0) + 1;
      dispatchEvent(new Event("spaceten:comment-posted"));
      draw();
      await page();
      c.list?.lastElementChild?.scrollIntoView({ block: "end", behavior: "smooth" });
    } catch (err) {
      btn.disabled = false;
      alert(`${t().fail}${/^\d+$/.test(err?.message) && err.message === "401" ? " — " + t().login : ""}`);
    }
  }

  // ---------- following the address ----------
  function show(on) {
    document.documentElement.toggleAttribute("data-stm-entry", on);
  }
  function check() {
    if (!K) K = window.__stmKit;
    if (!K || !document.body) return;
    if (!box) {
      box = K.el("div", { id: "stm-entry" });
      const root = document.getElementById("root");
      root ? root.before(box) : document.body.append(box);
      if (!document.adoptedStyleSheets.includes(css)) document.adoptedStyleSheets = [...document.adoptedStyleSheets, css];
    }
    const p = location.pathname;
    if (p === at) return;
    at = p;
    const m = ROUTE.exec(p);
    // "as on the site" holds for this page until you go somewhere else
    if (!m || siteFor === p.replace(/\/comments\/?$/, "") || siteFor === p) {
      if (!m) siteFor = "";
      cur = null;
      return show(false);
    }
    const same = cur && cur.id === m[2].toLowerCase();
    show(true);
    if (same) {
      if (m[3]) cur.list?.scrollIntoView({ block: "start" });
      return;
    }
    scrollTo(0, 0);
    load(m[1].toLowerCase(), m[2].toLowerCase(), !!m[3]);
  }
  const later = () => setTimeout(check);
  window.navigation?.addEventListener("currententrychange", later);
  addEventListener("popstate", later);
  addEventListener("DOMContentLoaded", later);
  setInterval(check, 400);
  check();
})();
