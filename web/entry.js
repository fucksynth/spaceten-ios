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
    },
    en: {
      site: "as on the site", blog: "blog", bulletin: "bulletin", forum: "forum", gone: "disappears in", d: "d", h: "h",
      comments: ["comment", "comments", "comments"], replies: ["reply", "replies", "replies"],
      nocom: "no comments yet", more: "show more", morerep: "more", reply: "reply", to: "reply to",
      write: "write a comment…", writef: "write a reply…", send: "send", cancel: "cancel", closed: "topic closed",
      off: "comments are off", fail: "couldn't send", pinned: "pinned", edited: "edited",
      authorblog: "author's blog", allbull: "all bulletins", cat: "section", login: "log in to write", pics: "with pictures — as on the site",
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
#stm-entry *{box-sizing:border-box;margin:0;font:inherit;color:inherit;letter-spacing:0;text-transform:none}
#stm-entry button{background:none;border:0;padding:0;border-radius:0;cursor:pointer;text-align:left;min-height:0;width:auto;box-shadow:none}
#stm-entry .stm-ava{border-radius:50%}
#stm-entry .by{display:flex;align-items:center;gap:10px;padding:0 16px}
#stm-entry .by .s{flex:1;min-width:0}
#stm-entry .by b{display:block;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#stm-entry .by small{display:block;color:var(--stm-muted);font-size:13px}
#stm-entry .by small button{color:var(--stm-link)}
#stm-entry h1{font-size:24px;font-weight:800;line-height:1.2;margin:14px 16px 10px;overflow-wrap:anywhere}
#stm-entry .body{padding:0 16px;font-size:16px;line-height:1.5;white-space:pre-wrap;overflow-wrap:anywhere;-webkit-user-select:text;user-select:text}
#stm-entry .body a,#stm-entry .c .txt a{color:var(--stm-link);text-decoration:underline}
#stm-entry .pics{display:grid;gap:6px;padding:12px 16px 0}
#stm-entry .pics img{width:100%;border-radius:10px;background:var(--stm-raised);display:block}
#stm-entry .tools{display:flex;gap:8px;padding:16px 16px 0;overflow-x:auto;scrollbar-width:none}
#stm-entry .pill{display:inline-flex;align-items:center;gap:6px;padding:7px 13px;border-radius:18px;background:var(--stm-card);border:1px solid var(--stm-line);font-size:13px;white-space:nowrap;flex:none}
#stm-entry .pill .stm-i{width:15px;height:15px;color:var(--stm-link)}
#stm-entry .gt{margin:24px 16px 8px;color:var(--stm-muted);font-size:13px}
#stm-entry .card{margin:0 16px;background:var(--stm-card);border:1px solid var(--stm-line);border-radius:14px;overflow:hidden}
#stm-entry .c{display:flex;gap:10px;padding:12px 14px;border-top:1px solid var(--stm-line)}
#stm-entry .c:first-child{border-top:0}
#stm-entry .c.sub{padding-left:44px;border-top:0;padding-top:4px}
#stm-entry .c .s{flex:1;min-width:0}
#stm-entry .c .who{display:flex;align-items:baseline;gap:6px;font-size:13px;color:var(--stm-muted);flex-wrap:wrap}
#stm-entry .c .who b{color:var(--stm-text);font-weight:600}
#stm-entry .c .txt{margin-top:2px;white-space:pre-wrap;overflow-wrap:anywhere;-webkit-user-select:text;user-select:text}
#stm-entry .c .pics{padding:8px 0 0}
#stm-entry .c .row{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-top:6px}
#stm-entry .c .row button{font-size:13px;color:var(--stm-muted);padding:3px 0;margin-right:6px}
#stm-entry .c .re{padding:2px 8px!important;margin:0!important;border:1px solid var(--stm-line)!important;border-radius:12px!important;color:var(--stm-text)!important}
#stm-entry .c .re.mine{border-color:var(--stm-accent)!important;background:color-mix(in srgb,var(--stm-accent) 18%,transparent)!important}
#stm-entry .pick{display:flex;gap:4px;margin-top:6px;padding:4px;border:1px solid var(--stm-line);border-radius:18px;background:var(--stm-raised);width:max-content;max-width:100%;overflow-x:auto}
#stm-entry .pick button{font-size:20px;padding:2px 5px}
#stm-entry .moreb{display:block;width:100%;padding:12px 14px;color:var(--stm-link);font-size:14px;border-top:1px solid var(--stm-line)}
#stm-entry .c.sub+.moreb,#stm-entry .moreb.sub{padding-left:58px;border-top:0;padding-top:2px}
#stm-entry .empty{padding:18px 14px;color:var(--stm-muted);text-align:center;font-size:14px}
#stm-entry .say{position:sticky;bottom:calc(var(--stm-bot) + 8px);margin:14px 16px 0;padding:8px;display:flex;flex-direction:column;gap:6px;background:var(--stm-card);border:1px solid var(--stm-line);border-radius:16px;box-shadow:0 6px 24px #0005}
#stm-entry .say .to{display:flex;justify-content:space-between;font-size:13px;color:var(--stm-muted);padding:0 6px}
#stm-entry .say .to button{color:var(--stm-link)}
#stm-entry .say .ln{display:flex;gap:8px;align-items:flex-end}
#stm-entry .say textarea{flex:1;min-height:40px!important;max-height:160px;resize:none;padding:9px 12px!important;border-radius:12px!important;border:1px solid var(--stm-line)!important;background:var(--stm-raised)!important;color:var(--stm-text)!important;font-size:16px!important;line-height:1.35;-webkit-user-select:text;user-select:text}
#stm-entry .say .go{flex:none;height:40px;padding:0 16px!important;border-radius:12px!important;background:var(--stm-accent)!important;color:#fff!important;font-weight:600}
#stm-entry .say .go:disabled{opacity:.5}
#stm-entry .note{margin:14px 16px 0;color:var(--stm-muted);font-size:13px;text-align:center}
#stm-entry .wait{padding:40px 16px;color:var(--stm-muted);text-align:center}
`);

  let K = null, box = null, cur = null, siteFor = "", at = "";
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
    cur = { kind: want, id, wait: true, toComments: comments, threads: [], page: 0, more: false, total: 0, reply: null, draft: "" };
    draw();
    try {
      const e = await K.api(`/entries/${id}?kind=${want}`);
      if (cur?.id !== id) return;
      // a blog post dressed up with its own css: that's the author's look, show the site's page
      if (e.theme_css && e.theme_css.trim()) return giveBack();
      cur.e = e;
      cur.wait = false;
      draw();
      await page();
      if (cur?.id === id && comments) cur.list?.scrollIntoView({ block: "start" });
    } catch {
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
  function draw() {
    const x = t();
    if (!cur) return;
    if (cur.wait) return box.replaceChildren(K.el("div", { class: "wait" }, "…"));
    const e = cur.e, who = e.display_name || e.username, prof = "/profile/" + encodeURIComponent(e.username);
    const where = cur.kind === "forum"
      ? K.el("button", { onclick: () => K.go("/forum/category/" + encodeURIComponent(e.category_slug || "")) }, e.category_name || x.forum)
      : x[cur.kind];
    const gone = cur.kind === "bulletin" && e.expires_at && left(e.expires_at);
    const tools = [
      cur.kind === "blog" && K.el("button", { class: "pill", onclick: () => K.go("/blog/user/" + e.author_id) }, K.icon("blog"), x.authorblog),
      cur.kind === "bulletin" && K.el("button", { class: "pill", onclick: () => K.go("/bulletins") }, K.icon("bulletins"), x.allbull),
      K.el("button", { class: "pill", onclick: () => giveBack() }, K.icon("layouts"), x.site),
    ];
    cur.list = K.el("div", { class: "card" });
    cur.form = K.el("div");
    box.replaceChildren(...[
      K.el("div", { class: "by" }, K.el("button", { onclick: () => K.go(prof) }, K.media(e.avatar_id, who, 40)),
        K.el("div", { class: "s" }, K.el("b", { onclick: () => K.go(prof) }, who),
          K.el("small", {}, where, " · ", K.ago(e.created_at), gone ? ` · ${x.gone} ${gone}` : ""))),
      K.el("h1", {}, e.title || "…"),
      K.el("div", { class: "body" }, text(e.body)),
      pics(e.media),
      K.el("div", { class: "tools" }, tools),
      K.el("div", { class: "gt", id: "stm-comments" }, e.comment_count ? `${e.comment_count} ${K.many(e.comment_count, x.comments)}` : x.comments[2]),
      cur.list, cur.form].filter(Boolean));
    drawComments();
    drawForm();
  }
  function comment(c, sub) {
    const x = t(), who = c.display_name || c.username, prof = "/profile/" + encodeURIComponent(c.username);
    const reacts = Object.entries(c.reactions ?? {}).filter(([, n]) => n > 0);
    const node = K.el("div", { class: "c" + (sub ? " sub" : "") },
      K.el("button", { onclick: () => K.go(prof) }, K.media(c.avatar_id, who, sub ? 24 : 32)),
      K.el("div", { class: "s" },
        K.el("div", { class: "who" }, K.el("b", { onclick: () => K.go(prof) }, who),
          c.reply_to_name ? K.el("span", {}, `${x.to} ${c.reply_to_name}`) : null,
          K.el("span", {}, K.ago(c.created_at)), c.pinned ? K.el("span", {}, "📌 " + x.pinned) : null, c.edited_at ? K.el("span", {}, x.edited) : null),
        c.body ? K.el("div", { class: "txt" }, text(c.body)) : null,
        pics(c.media),
        K.el("div", { class: "row" },
          reacts.map(([r, n]) => K.el("button", { class: "re" + (c.my_reaction === r ? " mine" : ""), onclick: () => react(c, r) }, `${r} ${n}`)),
          open() && K.el("button", { onclick: () => { cur.reply = c; drawForm(true); } }, x.reply),
          K.el("button", { onclick: ev => pick(c, ev.currentTarget) }, reacts.length ? "+" : "☺"))));
    return node;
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
      kids.push(comment(th.root, false));
      for (const r of th.replies ?? []) kids.push(comment(r, true));
      const rest = (th.reply_count ?? 0) - (th.replies?.length ?? 0);
      if (rest > 0) kids.push(K.el("button", { class: "moreb sub", onclick: () => thread(th) }, `${x.morerep} ${rest} ${K.many(rest, x.replies)}`));
    }
    if (!kids.length) kids.push(K.el("div", { class: "empty" }, x.nocom));
    if (cur.more) kids.push(K.el("button", { class: "moreb", onclick: () => page() }, x.more));
    cur.list.replaceChildren(...kids);
  }
  const open = () => cur?.e && !cur.e.closed && cur.e.allow_comments !== false;
  function drawForm(focus) {
    const x = t();
    if (!cur?.form) return;
    if (!open()) return cur.form.replaceChildren(K.el("div", { class: "note" }, cur.e.closed ? x.closed : x.off));
    const area = K.el("textarea", { rows: 1, maxLength: 10000, placeholder: cur.kind === "forum" ? x.writef : x.write, value: cur.draft,
      oninput: ev => { cur.draft = ev.target.value; fit(ev.target); go.disabled = !cur.draft.trim(); } });
    const go = K.el("button", { class: "go", disabled: !cur.draft.trim(), onclick: () => post(area, go) }, x.send);
    const fit = a => { a.style.height = "auto"; a.style.height = Math.min(160, a.scrollHeight) + "px"; };
    cur.form.replaceChildren(K.el("div", { class: "say" },
      cur.reply ? K.el("div", { class: "to" }, K.el("span", {}, `${x.to} ${cur.reply.display_name || cur.reply.username}`),
        K.el("button", { onclick: () => { cur.reply = null; drawForm(); } }, x.cancel)) : null,
      K.el("div", { class: "ln" }, area, go)),
      K.el("div", { class: "note" }, K.el("button", { onclick: () => giveBack(), style: "color:var(--stm-link)" }, x.pics)));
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
