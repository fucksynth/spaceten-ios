// our own screens for activity and profiles: built from the site's api, made for a phone.
// other people's words only ever go in as text. a profile's own look is one tap away ("as on the site")
(() => {
  if (window.__stmScreens || window !== window.top) return;
  window.__stmScreens = true;

  const T = {
    ru: {
      all: "всё", replies: "ответы", friends: "друзья", likes: "реакции", today: "сегодня", week: "на этой неделе", earlier: "раньше",
      none: "здесь пока тихо", more: "показать ещё", accept: "принять", fail: "не получилось, попробуй ещё раз",
      k: {
        "friend.request": "хочет дружить", "friend.accepted": "теперь у тебя в друзьях", "relationship.request": "предлагает отношения",
        "relationship.accepted": "принимает отношения", "relationship.declined": "отклоняет отношения", mention: "упоминает тебя", "blog.subscribed": "подписывается на твой блог",
      },
      thing: { blog: "твою запись", bulletin: "твой бюллетень", forum: "твою тему", layout: "твой лейаут", profile: "твой профиль", feed: "твой пост" },
      liked: "лайкает", commented: "комментирует", replied: "отвечает на твой комментарий",
      site: "как на сайте", own: "у профиля своё оформление", ownopen: "открыть как на сайте", since: "с нами",
      add: "добавить в друзья", sent: "заявка отправлена", acceptf: "принять заявку", isfriend: "в друзьях", write: "написать",
      about: "о себе", posts: "записи", wall: "стена", fav: "в избранное", unfav: "убрать из избранного", unfriend: "убрать из друзей",
      f_status: "статус", f_mood: "настроение", f_intro: "о себе", f_about: "обо мне", f_meet: "кого хочу встретить", f_general: "интересы", f_music: "музыка",
      f_movies: "фильмы", f_television: "сериалы", f_books: "книги", f_heroes: "герои", f_identity: "кто я",
      empty_about: "человек пока ничего о себе не написал", empty_posts: "записей пока нет", empty_friends: "друзей пока нет", empty_wall: "на стене пока пусто",
      private: "профиль закрыт — видят только друзья", sure: "точно убрать из друзей?", wallsite: "написать на стене — как на сайте",
      accepted: "принято", faved: "в избранном", unfaved: "убрано из избранного",
      c_find: "поиск по перепискам", c_new: "новая переписка", c_none: "переписок пока нет", c_none2: "найди человека и нажми «написать»", c_photo: "фото", c_you: "ты: ", c_online: "в сети",
      friendsN: ["друг", "друга", "друзей"], viewsN: ["просмотр", "просмотра", "просмотров"], days: ["день", "дня", "дней"], mon: ["месяц", "месяца", "месяцев"], yr: ["год", "года", "лет"],
    },
    en: {
      all: "all", replies: "replies", friends: "friends", likes: "reactions", today: "today", week: "this week", earlier: "earlier",
      none: "quiet here for now", more: "show more", accept: "accept", fail: "didn't work, try again",
      k: {
        "friend.request": "wants to be friends", "friend.accepted": "is your friend now", "relationship.request": "sent a relationship request",
        "relationship.accepted": "accepted the relationship", "relationship.declined": "declined the relationship", mention: "mentioned you", "blog.subscribed": "subscribed to your blog",
      },
      thing: { blog: "your post", bulletin: "your bulletin", forum: "your topic", layout: "your layout", profile: "your profile", feed: "your post" },
      liked: "liked", commented: "commented on", replied: "replied to your comment",
      site: "as on the site", own: "this profile has its own look", ownopen: "open as on the site", since: "here for",
      add: "add friend", sent: "request sent", acceptf: "accept request", isfriend: "friends", write: "message",
      about: "about", posts: "posts", wall: "wall", fav: "add to favorites", unfav: "remove from favorites", unfriend: "remove friend",
      f_status: "status", f_mood: "mood", f_intro: "about", f_about: "about me", f_meet: "who i'd like to meet", f_general: "interests", f_music: "music",
      f_movies: "movies", f_television: "tv", f_books: "books", f_heroes: "heroes", f_identity: "identity",
      empty_about: "nothing here yet", empty_posts: "no posts yet", empty_friends: "no friends yet", empty_wall: "the wall is empty",
      private: "private profile — friends only", sure: "remove from friends?", wallsite: "write on the wall — as on the site",
      accepted: "accepted", faved: "added to favorites", unfaved: "removed from favorites",
      c_find: "search chats", c_new: "new chat", c_none: "no chats yet", c_none2: "find someone and tap «message»", c_photo: "photo", c_you: "you: ", c_online: "online",
      friendsN: ["friend", "friends", "friends"], viewsN: ["view", "views", "views"], days: ["day", "days", "days"], mon: ["month", "months", "months"], yr: ["year", "years", "years"],
    },
  };

  const css = new CSSStyleSheet();
  css.replaceSync(`
html[data-stm-scr] #root,html[data-stm-scr] #stm-home,html[data-stm-scr] #stm-friends,html[data-stm-scr] #stm-entry{display:none!important}
html[data-stm-page] #stm-scr{display:none!important}
#stm-scr{display:none;font:15px/1.4 -apple-system,system-ui,"SF Pro Text",Verdana,sans-serif;color:var(--stm-text);background:var(--stm-bg);text-align:left;min-height:calc(100dvh - var(--stm-top) - var(--stm-bot));padding-bottom:24px;-webkit-user-select:none;user-select:none}
html[data-stm-scr] #stm-scr{display:block}
#stm-scr *{box-sizing:border-box;margin:0;font:inherit;color:inherit;letter-spacing:0;text-transform:none}
#stm-scr button{background:none;border:0;padding:0;border-radius:0;cursor:pointer;text-align:left;min-height:0;width:auto;box-shadow:none}
#stm-scr .stm-ava{border-radius:50%}
#stm-scr .chips{display:flex;gap:8px;padding:12px 16px;overflow-x:auto;scrollbar-width:none;position:sticky;top:var(--stm-top);z-index:4;background:color-mix(in srgb,var(--stm-bg) 94%,transparent);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px)}
#stm-scr .chips button{flex:none;height:34px;padding:0 15px;border-radius:17px;border:1px solid var(--stm-line);font-weight:600;font-size:14px}
#stm-scr .chips button[aria-current=true]{background:var(--stm-text);color:var(--stm-bg);border-color:var(--stm-text)}
#stm-scr .gh{padding:16px 16px 6px;font-weight:800;font-size:16px}
#stm-scr .n{display:flex;align-items:flex-start;gap:12px;width:100%;padding:10px 16px}
#stm-scr .n.new{background:color-mix(in srgb,var(--stm-accent) 9%,transparent)}
#stm-scr .n .pic{position:relative;flex:none}
#stm-scr .n .badge{position:absolute;right:-3px;bottom:-3px;width:20px;height:20px;border-radius:50%;display:grid;place-items:center;border:2px solid var(--stm-bg);color:var(--stm-bg)}
#stm-scr .n .badge[style*="#f0506e"]{color:#fff}
#stm-scr .n,#stm-scr .ch,#stm-scr .wc,#stm-scr .grid button{animation:stm-fade .25s ease}
#stm-scr .n .badge .stm-i{width:11px;height:11px;stroke-width:2.6}
#stm-scr .n .s{flex:1;min-width:0;padding-top:2px;line-height:1.35}
#stm-scr .n .s b{font-weight:700}
#stm-scr .n .s span{color:var(--stm-muted)}
#stm-scr .empty{padding:50px 24px;text-align:center;color:var(--stm-muted)}
#stm-scr .moreb{display:block;width:100%;padding:14px;text-align:center!important;color:var(--stm-link);font-weight:600}
.stm-btn{display:inline-flex!important;align-items:center;justify-content:center;gap:6px;height:32px;padding:0 15px!important;border-radius:16px!important;font-weight:700!important;font-size:14px!important;background:var(--stm-text)!important;color:var(--stm-bg)!important;white-space:nowrap;flex:none}
.stm-btn.o{background:none!important;color:var(--stm-text)!important;border:1px solid var(--stm-line)!important}
.stm-btn.b{background:var(--stm-accent)!important;color:#fff!important}
.stm-btn:disabled{opacity:.5}
#stm-scr .pf{padding:16px 16px 4px}
#stm-scr .pf .top{display:flex;gap:14px;align-items:flex-start}
#stm-scr .pf .top .s{flex:1;min-width:0}
#stm-scr .pf h1{font-size:25px;font-weight:800;line-height:1.15;letter-spacing:-.3px;overflow-wrap:anywhere}
#stm-scr .pf .nick{color:var(--stm-muted);font-size:14px;margin-top:2px}
#stm-scr .pf .on{display:inline-block;width:9px;height:9px;border-radius:50%;background:#3ec46d;margin-left:6px;vertical-align:middle}
#stm-scr .pf .line{margin-top:12px;font-size:15.5px;line-height:1.42;overflow-wrap:anywhere;-webkit-user-select:text;user-select:text}
#stm-scr .pf .nums{display:flex;gap:16px;margin-top:10px;color:var(--stm-muted);font-size:14px}
#stm-scr .pf .nums b{color:var(--stm-text);font-weight:700}
#stm-scr .pf .btns{display:flex;gap:8px;margin-top:14px}
#stm-scr .pf .btns .stm-btn{flex:1;height:36px;border-radius:18px!important}
#stm-scr .pf .btns .dots{flex:none;width:36px;padding:0!important}
#stm-scr .own{display:flex;align-items:center;gap:8px;margin:12px 16px 0;padding:10px 12px;border-radius:12px;background:var(--stm-raised);font-size:13px;color:var(--stm-muted);width:calc(100% - 32px)}
#stm-scr .own b{color:var(--stm-link);font-weight:600;margin-left:auto;white-space:nowrap}
#stm-scr .own .stm-i{width:18px;height:18px}
#stm-scr .tabs{display:flex;margin-top:12px;border-bottom:1px solid var(--stm-line);position:sticky;top:var(--stm-top);z-index:4;background:color-mix(in srgb,var(--stm-bg) 94%,transparent);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px)}
#stm-scr .tabs button{flex:1;text-align:center!important;padding:12px 0 11px;font-weight:600;color:var(--stm-muted);position:relative}
#stm-scr .tabs button[aria-current=true]{color:var(--stm-text)}
#stm-scr .tabs button[aria-current=true]::after{content:"";position:absolute;left:50%;bottom:-1px;width:36px;margin-left:-18px;height:3px;border-radius:3px;background:var(--stm-accent)}
#stm-scr .fld{padding:12px 16px 0}
#stm-scr .fld small{display:block;color:var(--stm-muted);font-size:13px}
#stm-scr .fld div{margin-top:2px;white-space:pre-wrap;overflow-wrap:anywhere;-webkit-user-select:text;user-select:text}
#stm-scr .links{display:flex;flex-wrap:wrap;gap:8px;padding:14px 16px 0}
#stm-scr .links a{padding:6px 12px;border-radius:14px;background:var(--stm-raised);color:var(--stm-link);font-size:14px;text-decoration:none}
#stm-scr .grid{display:grid;grid-template-columns:repeat(3,1fr);gap:16px 8px;padding:16px}
#stm-scr .grid button{display:flex;flex-direction:column;align-items:center;gap:6px;font-size:13px;text-align:center!important;min-width:0}
#stm-scr .grid button span{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#stm-scr .wc{display:flex;gap:11px;padding:10px 16px;border-bottom:1px solid var(--stm-line)}
#stm-scr .wc .s{flex:1;min-width:0}
#stm-scr .wc .s b{font-weight:700}
#stm-scr .wc .s span{color:var(--stm-muted);font-size:13px}
#stm-scr .wc .s div{margin-top:2px;white-space:pre-wrap;overflow-wrap:anywhere;-webkit-user-select:text;user-select:text}
#stm-scr .find{display:flex;align-items:center;gap:8px;margin:10px 16px 4px;height:42px;padding:0 14px;background:var(--stm-raised);border-radius:21px;color:var(--stm-muted);width:calc(100% - 32px)}
#stm-scr .find .stm-i{width:19px;height:19px}
#stm-scr .ons{display:flex;gap:14px;overflow-x:auto;padding:12px 16px 6px;scrollbar-width:none}
#stm-scr .ons button{display:flex;flex-direction:column;align-items:center;gap:5px;width:60px;flex:none;font-size:12px;text-align:center!important}
#stm-scr .ons button span:last-child{max-width:60px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#stm-scr .ons .pic,#stm-scr .ch .pic{position:relative;flex:none}
#stm-scr .ons .pic::after{content:"";position:absolute;right:1px;bottom:1px;width:13px;height:13px;border-radius:50%;background:#3ec46d;border:2.5px solid var(--stm-bg)}
#stm-scr .ch{display:flex;align-items:center;gap:12px;width:100%;padding:10px 16px}
#stm-scr .ch:active{background:var(--stm-raised)}
#stm-scr .ch .s{flex:1;min-width:0}
#stm-scr .ch .s b{display:block;font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#stm-scr .ch .s small{display:block;color:var(--stm-muted);font-size:14px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;margin-top:1px}
#stm-scr .ch .s b .stm-i{width:14px;height:14px;margin-left:5px;vertical-align:-2px;color:var(--stm-muted)}
#stm-scr .ch .s b i{margin-left:7px;font-weight:400;font-size:12.5px;color:var(--stm-muted)}
#stm-scr .ch.un .s small{color:var(--stm-text);font-weight:600}
#stm-scr .ch .r{display:flex;flex-direction:column;align-items:flex-end;gap:6px;flex:none;font-size:12.5px;color:var(--stm-muted)}
#stm-scr .ch .cnt{min-width:20px;height:20px;padding:0 6px;border-radius:10px;background:var(--stm-accent);color:#fff;font-weight:700;font-size:12px;line-height:20px;text-align:center}
#stm-scr .ch .mute{opacity:.6}
#stm-scr .newc{position:fixed;right:16px;bottom:calc(var(--stm-bot) + 16px);z-index:2147482900;width:56px;height:56px;border-radius:18px;background:var(--stm-text);color:var(--stm-bg);display:grid;place-items:center;box-shadow:0 8px 24px #0007}
#stm-scr .newc .stm-i{width:24px;height:24px}
#stm-scr .wait{padding:60px 16px;color:var(--stm-muted);text-align:center}
#stm-scr .menu{margin:10px 16px 0;border-radius:14px;background:var(--stm-card);overflow:hidden}
#stm-scr .menu button{display:block;width:100%;padding:13px 16px;border-top:1px solid var(--stm-line)}
#stm-scr .menu button:first-child{border-top:0}
#stm-scr .menu button.red{color:#e5484d}
`);

  let K = null, box = null, at = "", siteFor = "", cur = null;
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
  // the site keeps html in some profile fields: we only ever take the words out of it
  const words = html => {
    if (!html) return "";
    if (!/[<&]/.test(html)) return html.trim();
    const d = new DOMParser().parseFromString("<body>" + String(html).replace(/<br\s*\/?>/gi, "\n").replace(/<\/(p|div|li|h\d)>/gi, "\n") + "</body>", "text/html");
    d.querySelectorAll("style,script,template,noscript").forEach(n => n.remove());
    return (d.body.textContent || "").replace(/\n{3,}/g, "\n\n").trim();
  };
  const ava = (id, name, size) => K.media(id, name, size);
  const toast = msg => {
    document.querySelectorAll(".stm-toast").forEach(x => x.remove());
    const n = K.el("div", { class: "stm-toast" }, msg);
    document.body.append(n);
    setTimeout(() => n.remove(), 1800);
  };

  // ---------- activity ----------
  const KINDCOLOR = { reply: "var(--stm-text)", like: "#f0506e", friend: "var(--stm-text)", other: "var(--stm-text)" };
  const sort = it => {
    const k = it.kind || "";
    if (/^(friend|relationship)\./.test(k) || it.category !== "activity") return "friend";
    if (/\.liked$/.test(k)) return "like";
    if (/\.(comment|reply)$/.test(k) || k === "mention") return "reply";
    return "other";
  };
  const what = it => {
    const x = t(), k = it.kind || "";
    if (it.service_message) return it.service_message;
    if (x.k[k]) return x.k[k];
    const [a, b] = k.split(".");
    if (b === "reply") return x.replied;
    if (b === "liked") return `${x.liked} ${x.thing[a] ?? x.thing.feed}`;
    return `${x.commented} ${x.thing[a] ?? x.thing.feed}`;
  };
  async function actLoad(more) {
    const c = cur;
    c.busy = true;
    try {
      const cats = more ? Object.keys(c.next).filter(k => c.next[k]) : ["activity", "friends", "relationships"];
      const got = await Promise.all(cats.map(k => K.api(`/notifications?category=${k}${more ? "&before=" + encodeURIComponent(c.next[k]) : ""}`).then(r => [k, r]).catch(() => [k, null])));
      if (cur !== c) return;
      if (!more && got.every(([, r]) => !r)) throw Error("act");
      for (const [k, r] of got) {
        if (!r) continue;
        c.next[k] = r.next_before ?? null;
        const ids = new Set(c.items.map(i => i.id + i.category));
        c.items.push(...(r.items ?? []).map(i => ({ ...i, category: i.category ?? k })).filter(i => !ids.has(i.id + i.category)));
      }
      c.items.sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at));
      c.fail = false;
      faces(c);
      // shown = seen, like the site does
      const unseen = c.items.filter(i => !i.seen_at).map(i => String(i.id));
      if (unseen.length) send("/notifications/ack", "POST", { ids: unseen.slice(0, 100), state: "seen" }).catch(() => {});
    } catch {
      c.fail = true;
    }
    c.busy = false;
    if (cur === c) drawAct();
  }
  // notifications don't carry faces: look them up once per person (without counting a profile view)
  const FACES = new Map();
  async function faces(c) {
    const want = [...new Set(c.items.filter(i => !i.avatar_id && i.username).map(i => i.username))].filter(n => !FACES.has(n)).slice(0, 16);
    for (const r of K.me?.()?.req ?? []) FACES.set(r.username, r.avatar_id ?? null);
    await Promise.all(want.filter(n => !FACES.has(n)).map(n => K.api("/people/" + encodeURIComponent(n)).then(p => FACES.set(n, p.avatar_id ?? null)).catch(() => FACES.set(n, null))));
    if (cur === c) drawAct();
  }
  function drawAct() {
    const x = t(), c = cur, me = K.me?.();
    const tabs = [["all", x.all], ["reply", x.replies], ["friend", x.friends], ["like", x.likes]];
    const list = c.items.filter(i => c.tab === "all" || sort(i) === c.tab);
    const kids = [K.el("div", { class: "chips" }, tabs.map(([k, n]) => K.el("button", { "aria-current": String(k === c.tab), onclick: () => { c.tab = k; drawAct(); scrollTo(0, 0); } }, n)))];
    if (c.busy && !c.items.length) kids.push(K.el("div", { class: "wait" }, "…"));
    else if (c.fail && !c.items.length) return giveBack();
    else if (!list.length) kids.push(K.el("div", { class: "empty" }, x.none));
    let last = "";
    const day = new Date(); day.setHours(0, 0, 0, 0);
    for (const it of list) {
      const ts = Date.parse(it.created_at), g = ts >= +day ? x.today : ts >= +day - 6 * 864e5 ? x.week : x.earlier;
      if (g !== last) { kids.push(K.el("div", { class: "gh" }, g)); last = g; }
      const s = sort(it), who = it.display_name || it.username || "spaceten";
      const icon = s === "like" ? "activity" : s === "reply" ? "reply" : s === "friend" ? "friends" : "bell";
      const req = it.kind === "friend.request" && me?.req?.find(r => r.id === it.actor_id);
      kids.push(K.el("button", { class: "n" + (it.read_at ? "" : " new"), onclick: () => {
        send("/notifications/ack", "POST", { ids: [String(it.id)], state: "read" }).catch(() => {});
        it.read_at = new Date().toISOString();
        K.go(it.path || (it.username ? "/profile/" + encodeURIComponent(it.username) : "/activity"));
      } },
        K.el("span", { class: "pic" }, ava(it.avatar_id ?? FACES.get(it.username), who, 44), K.el("span", { class: "badge", style: `background:${KINDCOLOR[s]}` }, K.icon(icon))),
        K.el("span", { class: "s" }, K.el("b", {}, who), " ", what(it), " ", K.el("span", {}, K.ago(it.created_at))),
        req ? K.el("span", { class: "stm-btn", onclick: async ev => {
          ev.stopPropagation();
          const b = ev.currentTarget;
          b.style.opacity = ".5";
          try { await send("/me/friends/" + encodeURIComponent(it.actor_id), "PUT"); me.req = me.req.filter(r => r.id !== it.actor_id); b.textContent = x.accepted; }
          catch { b.style.opacity = ""; alert(x.fail); }
        } }, x.accept) : null));
    }
    if (Object.values(c.next).some(Boolean) && c.items.length) kids.push(K.el("button", { class: "moreb", onclick: () => actLoad(true) }, c.busy ? "…" : x.more));
    box.replaceChildren(...kids);
  }

  // ---------- profile ----------
  const since = iso => {
    const x = t(), d = Math.max(1, Math.round((Date.now() - Date.parse(iso)) / 864e5));
    if (d < 31) return `${d} ${K.many(d, x.days)}`;
    if (d < 365) { const m = Math.round(d / 30.4); return `${m} ${K.many(m, x.mon)}`; }
    const y = Math.floor(d / 365); return `${y} ${K.many(y, x.yr)}`;
  };
  const styled = p => !!(p.html_css_code && p.html_css_code.trim()) || ["about", "meet", "interests_general", "interests_music", "interests_movies", "interests_television", "interests_books", "interests_heroes"]
    .some(k => /<style|<iframe|\s(style|id|class)\s*=/i.test(p[k] || ""));
  async function profLoad(nick) {
    const c = cur;
    try {
      const me = K.me?.();
      const mine = me && me.nick?.toLowerCase() === nick.toLowerCase();
      const p = await K.api(`/people/${encodeURIComponent(nick)}${mine ? "" : "?count_view=true"}`);
      if (cur !== c) return;
      c.p = p;
      c.mine = mine;
      c.wait = false;
      drawProf();
    } catch {
      if (cur === c) giveBack();
    }
  }
  async function tabLoad() {
    const c = cur, p = c.p;
    if (c.tab === "posts" && !c.posts) {
      const got = await Promise.all(["blog", "bulletin"].map(k => K.api(`/entries?kind=${k}&compact=true&author=${p.id}`).catch(() => [])));
      c.posts = got.flat().sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at));
    }
    if (c.tab === "friends" && !c.friends) c.friends = await K.api(`/people/${p.id}/friends?limit=48`).catch(() => []);
    if (c.tab === "wall" && !c.wall) c.wall = await K.api(`/people/${p.id}/comments?threaded=true&page=1`).then(r => r.threads ?? []).catch(() => []);
    if (cur === c) drawTab();
  }
  async function friendAct(btn) {
    const x = t(), c = cur, p = c.p;
    if (p.friendship === "accepted" && !confirm(x.sure)) return;
    btn.disabled = true;
    const del = p.friendship === "accepted" || p.friendship === "outgoing";
    try {
      await send("/me/friends/" + p.id, del ? "DELETE" : "PUT");
      p.friendship = del ? null : p.friendship === "incoming" ? "accepted" : "outgoing";
      if (p.friendship === "accepted") p.friend_count = (p.friend_count ?? 0) + 1;
    } catch { alert(x.fail); }
    drawProf();
  }
  async function write(btn) {
    btn.disabled = true;
    try {
      const conv = await send("/chat/conversations", "POST", { user_id: cur.p.id });
      if (conv?.id) return K.go("/messenger/" + conv.id);
    } catch {}
    K.go("/messenger?user=" + encodeURIComponent(cur.p.username));
  }
  function drawProf() {
    const x = t(), c = cur;
    if (c.wait) return box.replaceChildren(K.el("div", { class: "wait" }, "…"));
    const p = c.p, name = p.display_name || p.username;
    const line = [p.status, p.mood && (K.lang() === "ru" ? "настроение: " : "mood: ") + p.mood].filter(Boolean).join(" · ") || p.intro || "";
    const fr = p.friendship;
    const main = c.mine ? K.el("button", { class: "stm-btn o", onclick: () => K.go("/edit_profile") }, K.lang() === "ru" ? "изменить профиль" : "edit profile")
      : K.el("button", { class: "stm-btn" + (fr === "accepted" || fr === "outgoing" ? " o" : " b"), onclick: ev => friendAct(ev.currentTarget) },
        fr === "accepted" ? x.isfriend : fr === "outgoing" ? x.sent : fr === "incoming" ? x.acceptf : x.add);
    const kids = [
      K.el("div", { class: "pf" },
        K.el("div", { class: "top" },
          K.el("div", { class: "s" }, K.el("h1", {}, name), K.el("div", { class: "nick" }, "@" + p.username, " · ", `${x.since} ${since(p.created_at)}`)),
          ava(p.avatar_id, name, 76)),
        line ? K.el("div", { class: "line" }, line) : null,
        K.el("div", { class: "nums" },
          K.el("button", { onclick: () => { c.tab = "friends"; drawProf(); tabLoad(); } }, K.el("b", {}, String(p.friend_count ?? 0)), " ", K.many(p.friend_count ?? 0, x.friendsN)),
          K.el("span", {}, K.el("b", {}, String(p.views_count ?? 0)), " ", K.many(p.views_count ?? 0, x.viewsN))),
        K.el("div", { class: "btns" }, main,
          !c.mine && K.el("button", { class: "stm-btn o", onclick: ev => write(ev.currentTarget) }, x.write),
          !c.mine && K.el("button", { class: "stm-btn o dots", "aria-label": "…", onclick: () => { c.menu = !c.menu; drawProf(); } }, K.icon("more")))),
      c.menu ? K.el("div", { class: "menu" },
        K.el("button", { onclick: async () => { try { await send("/me/favorites/" + p.id, p.favorite ? "DELETE" : "PUT"); p.favorite = !p.favorite; toast(p.favorite ? x.faved : x.unfaved); } catch {} c.menu = false; drawProf(); } }, p.favorite ? x.unfav : x.fav),
        K.el("button", { onclick: () => giveBack() }, x.site),
        fr === "accepted" ? K.el("button", { class: "red", onclick: ev => { c.menu = false; friendAct(ev.currentTarget); } }, x.unfriend) : null) : null,
      styled(p) ? K.el("button", { class: "own", onclick: () => giveBack() }, K.icon("layouts"), x.own, K.el("b", {}, x.ownopen)) : null,
      K.el("div", { class: "tabs" }, [["about", x.about], ["posts", x.posts], ["friends", x.friends], ["wall", x.wall]].map(([k, n]) =>
        K.el("button", { "aria-current": String(c.tab === k), onclick: () => { c.tab = k; drawProf(); tabLoad(); } }, n))),
      c.tabBox = K.el("div"),
    ];
    box.replaceChildren(...kids.filter(Boolean));
    drawTab();
  }
  function drawTab() {
    const x = t(), c = cur, p = c.p, b = c.tabBox;
    if (!b) return;
    if (c.tab === "about") {
      const f = [["f_identity", p.identity_label], ["f_intro", p.intro !== (p.status || "") && p.status ? p.intro : ""], ["f_about", p.about], ["f_meet", p.meet], ["f_general", p.interests_general || p.interests],
        ["f_music", p.interests_music], ["f_movies", p.interests_movies], ["f_television", p.interests_television], ["f_books", p.interests_books], ["f_heroes", p.interests_heroes]]
        .map(([k, v]) => [x[k], words(v)]).filter(([, v]) => v);
      const links = (p.links ?? []).filter(l => /^https?:\/\//i.test(l.url));
      b.replaceChildren(...(f.length || links.length ? [
        ...f.map(([k, v]) => K.el("div", { class: "fld" }, K.el("small", {}, k), K.el("div", {}, v.length > 1500 ? v.slice(0, 1500) + "…" : v))),
        links.length ? K.el("div", { class: "links" }, links.map(l => K.el("a", { href: l.url, target: "_blank", rel: "noopener" }, l.label || new URL(l.url).host))) : null,
      ].filter(Boolean) : [K.el("div", { class: "empty" }, x.empty_about)]));
      return;
    }
    if (c.tab === "posts") {
      if (!c.posts) return b.replaceChildren(K.el("div", { class: "wait" }, "…"));
      if (!c.posts.length) return b.replaceChildren(K.el("div", { class: "empty" }, x.empty_posts));
      const feed = K.el("div", { class: "stm-feed" });
      feed.append(...c.posts.map(K.postRow));
      return b.replaceChildren(feed);
    }
    if (c.tab === "friends") {
      if (!c.friends) return b.replaceChildren(K.el("div", { class: "wait" }, "…"));
      if (!c.friends.length) return b.replaceChildren(K.el("div", { class: "empty" }, x.empty_friends));
      return b.replaceChildren(K.el("div", { class: "grid" }, c.friends.map(f => K.el("button", { onclick: () => K.go("/profile/" + encodeURIComponent(f.username)) },
        ava(f.avatar_id, f.display_name || f.username, 68), K.el("span", {}, f.display_name || f.username)))));
    }
    if (c.tab === "wall") {
      if (!c.wall) return b.replaceChildren(K.el("div", { class: "wait" }, "…"));
      const rows = c.wall.flatMap(th => [th.root, ...(th.replies ?? [])]).map(m => K.el("div", { class: "wc" },
        K.el("button", { onclick: () => K.go("/profile/" + encodeURIComponent(m.username)) }, ava(m.avatar_id, m.display_name || m.username, 36)),
        K.el("div", { class: "s" }, K.el("b", {}, m.display_name || m.username), " ", K.el("span", {}, K.ago(m.created_at)), K.el("div", {}, m.body || ""))));
      return b.replaceChildren(...(rows.length ? rows : [K.el("div", { class: "empty" }, x.empty_wall)]),
        ...(p.can_comment ? [K.el("button", { class: "moreb", onclick: () => giveBack() }, x.wallsite)] : []));
    }
  }

  // ---------- chats: the list is ours, a conversation opens the site's own chat ----------
  async function chatsLoad() {
    const c = cur;
    try {
      const list = await K.api("/chat/conversations");
      if (cur !== c) return;
      c.list = (Array.isArray(list) ? list : []).sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0));
      drawChats();
      // the list has no last lines: fetch them for the top of it, three at a time
      let next = 0;
      const one = async () => {
        while (next < Math.min(c.list.length, 25) && cur === c) {
          const x = c.list[next++];
          try {
            const d = await K.api(`/chat/conversations/${x.id}/messages`);
            const ms = (d.messages ?? []).filter(m => !m.deleted_at);
            x.last = ms[ms.length - 1] ?? null;
          } catch {}
          if (cur === c) drawChats();
        }
      };
      await Promise.all([one(), one(), one()]);
    } catch {
      if (cur === c) giveBack();
    }
  }
  function drawChats() {
    const x = t(), c = cur, me = K.me?.(), on = K.online?.() ?? { list: [] };
    const kids = [K.el("button", { class: "find", onclick: () => K.search() }, K.icon("find"), x.c_find)];
    if (on.list.length) kids.push(K.el("div", { class: "ons" }, on.list.map(p => K.el("button", { onclick: () => K.go(p.path) }, K.el("span", { class: "pic" }, K.face(p.image, p.name, 56)), K.el("span", {}, p.name)))));
    if (!c.list) kids.push(K.el("div", { class: "wait" }, "…"));
    else if (!c.list.length) kids.push(K.el("div", { class: "empty" }, x.c_none, K.el("br"), K.el("span", { style: "font-size:13px" }, x.c_none2)));
    else for (const ch of c.list) {
      const who = ch.display_name || ch.username, l = ch.last;
      const text = l ? (l.sender_id === me?.id ? x.c_you : "") + ((l.body || "").replace(/\s+/g, " ").trim() || (l.media?.length ? x.c_photo : "…")) : "";
      kids.push(hold(K.el("button", { class: "ch" + (ch.unread ? " un" : ""), onclick: () => K.go("/messenger/" + ch.id) },
        K.el("span", { class: "pic" }, ava(ch.avatar_id, who, 52)),
        K.el("span", { class: "s" }, K.el("b", {}, who, ch.pinned ? K.icon("save") : null, ch.muted ? K.el("i", {}, K.lang() === "ru" ? "без звука" : "muted") : null), K.el("small", {}, text || "\u00a0")),
        K.el("span", { class: "r" }, l ? K.ago(l.created_at) : "", ch.unread ? K.el("span", { class: "cnt" + (ch.muted ? " mute" : "") }, String(ch.unread)) : null)), () => chatRow(ch, who)));
    }
    kids.push(K.el("button", { class: "newc", "aria-label": x.c_new, onclick: () => K.go("/messenger/new") }, K.icon("edit")));
    box.replaceChildren(...kids);
  }

  // a long press on a chat: keep it on top, or keep it quiet
  function chatRow(ch, who) {
    const U = window.__stmUi, ru = K.lang() === "ru";
    const pref = async k => {
      try { await send("/chat/conversations/" + ch.id + "/preferences", "PATCH", { [k]: !ch[k] }); ch[k] = !ch[k]; cur?.list?.sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0)); if (cur?.kind === "chats") drawChats(); } catch { toast(t().fail); }
    };
    U?.sheet(close => [
      U.row("save", ch.pinned ? (ru ? "открепить" : "unpin") : (ru ? "закрепить сверху" : "pin on top"), () => { close(); pref("pinned"); }),
      U.row("bell", ch.muted ? (ru ? "включить уведомления" : "turn notifications on") : (ru ? "без уведомлений" : "mute"), () => { close(); pref("muted"); }),
    ], who);
  }
  // hold a face or the activity tab without leaving the page
  function preview(nick) {
    const U = window.__stmUi, x = t(), ru = K.lang() === "ru";
    const body = K.el("div", {}, K.el("div", { class: "ttl" }, "…"));
    const close = U.sheet(() => body, nick ? "@" + nick : K.w().activity);
    const visit = path => { close(); K.go(path); };
    const note = text => K.el("div", { style: "padding:8px 20px;overflow-wrap:anywhere" }, text);
    const failed = () => body.replaceChildren(note(x.fail));
    if (!nick) {
      const full = U.row("activity", ru ? "вся активность" : "all activity", () => visit("/activity"));
      Promise.all(["activity","friends","relationships"].map(category =>
        K.api("/notifications?category=" + category).then(d => d.items || []).catch(() => null)
      )).then(groups => {
        if (!body.isConnected) return;
        const items = groups.flat().filter(Boolean).sort((a,b) => Date.parse(b.created_at) - Date.parse(a.created_at)).slice(0,6);
        const rows = items.map(it => K.el("button", { onclick: () => {
          send("/notifications/ack", "POST", { ids: [String(it.id)], state: "read" }).catch(() => {});
          visit(it.path || (it.username ? "/profile/" + encodeURIComponent(it.username) : "/activity"));
        } }, K.icon(it.read_at ? "activity" : "bell"), K.el("span", {},
          K.el("b", {}, it.display_name || it.username || "spaceten"), K.el("small", {}, what(it)))));
        body.replaceChildren(...(rows.length ? rows : [note(groups.some(Boolean) ? x.none : x.fail)]), full);
      }).catch(failed);
      return;
    }
    const path = encodeURIComponent(nick);
    K.api("/people/" + path).then(p => {
      if (!body.isConnected) return;
      const name = p.display_name || nick;
      const info = [p.online && (ru ? "в сети" : "online"), p.friend_count != null && (ru ? "друзей: " : "friends: ") + p.friend_count].filter(Boolean).join(" · ");
      body.replaceChildren(K.el("button", { onclick: () => visit("/profile/" + path) },
        ava(p.avatar_id, name, 52), K.el("span", {}, K.el("b", {}, name), K.el("small", {}, info))));
      const status = p.status || p.mood || p.intro;
      if (status) body.append(note(status));
      const me = K.me();
      if (!p.id || !me || me.nick?.toLowerCase() === nick.toLowerCase() || p.blocked) return;
      body.append(U.row("messages", x.write, async b => {
        b.disabled = true;
        try {
          const c = await send("/chat/conversations", "POST", {user_id:p.id});
          if (!c?.id) throw Error();
          if (b.isConnected) visit("/messenger/" + c.id);
        } catch { b.disabled = false; U.toast(x.fail); }
      }));
      if (p.friendship && p.friendship !== "incoming") return;
      const incoming = p.friendship === "incoming";
      body.append(U.row("friends", incoming ? x.acceptf : x.add, async b => {
        b.disabled = true;
        try {
          await send("/me/friends/" + encodeURIComponent(p.id), "PUT");
          b.lastElementChild.textContent = incoming ? x.accepted : x.sent;
        } catch { b.disabled = false; U.toast(x.fail); }
      }));
    }).catch(failed);
  }
  let pending, held, finger;
  const stopPreview = () => { clearTimeout(pending); finger = null; };
  document.addEventListener("touchstart", e => {
    stopPreview();
    held = null;
    const node = e.target.closest?.("[data-stm-person],#stm-tabs [data-k=activity]");
    if (!node || !K || !window.__stmUi || e.touches.length !== 1) return;
    finger = e.touches[0];
    pending = setTimeout(() => {
      if (!node.isConnected) return;
      held = node;
      preview(node.dataset.stmPerson);
    }, 450);
  }, {passive:true,capture:true});
  document.addEventListener("touchmove", e => {
    if (finger && Math.hypot(e.touches[0].clientX-finger.clientX,e.touches[0].clientY-finger.clientY)>9) stopPreview();
  }, {passive:true,capture:true});
  for (const event of ["touchend","touchcancel","scroll","pagehide"]) addEventListener(event,stopPreview,true);
  document.addEventListener("click", e => {
    if (held?.contains(e.target)) { e.preventDefault(); e.stopImmediatePropagation(); held = null; }
  }, true);

  function hold(node, f) {
    let timer = 0, done = false, x = 0, y = 0;
    node.addEventListener("touchstart", e => { done = false; x = e.touches[0].clientX; y = e.touches[0].clientY; timer = setTimeout(() => { done = true; navigator.vibrate?.(8); f(); }, 450); }, { passive: true });
    node.addEventListener("touchmove", e => { if (Math.hypot(e.touches[0].clientX - x, e.touches[0].clientY - y) > 9) clearTimeout(timer); }, { passive: true });
    for (const k of ["touchend", "touchcancel"]) node.addEventListener(k, () => clearTimeout(timer), { passive: true });
    node.addEventListener("click", e => { if (done) { done = false; e.preventDefault(); e.stopImmediatePropagation(); } }, true);
    node.addEventListener("contextmenu", e => { e.preventDefault(); if (!done) f(); done = false; });
    return node;
  }
  addEventListener("stm:refresh", e => {
    if (!cur || !document.documentElement.hasAttribute("data-stm-scr")) return;
    if (cur.kind === "chats") e.detail(chatsLoad());
    if (cur.kind === "act") { const tab = cur.tab; cur = { kind: "act", items: [], next: {}, tab, busy: true }; e.detail(actLoad(false)); }
    if (cur.kind === "prof") { cur.posts = cur.friends = cur.wall = null; e.detail(Promise.all([profLoad(cur.nick).then(() => tabLoad())])); }
  });

  // ---------- following the address ----------
  const giveBack = () => { siteFor = location.pathname; cur = null; show(false); };
  const show = on => document.documentElement.toggleAttribute("data-stm-scr", on);
  function check() {
    if (!K) K = window.__stmKit;
    if (!K || !document.body) return;
    if (!box) {
      box = K.el("div", { id: "stm-scr" });
      const root = document.getElementById("root");
      root ? root.before(box) : document.body.append(box);
      if (!document.adoptedStyleSheets.includes(css)) document.adoptedStyleSheets = [...document.adoptedStyleSheets, css];
    }
    const p = location.pathname + location.search;
    if (p === at) return;
    at = p;
    if (siteFor && siteFor !== location.pathname) siteFor = "";
    if (siteFor) { cur = null; return show(false); }
    const prof = /^\/profile\/([^/?#]+)\/?$/.exec(location.pathname);
    const act = /^\/activity\/?$/.test(location.pathname) && !/category=/.test(location.search);
    if (/^\/messenger\/?$/.test(location.pathname) && !location.search && K.me?.()) {
      if (cur?.kind !== "chats") { cur = { kind: "chats" }; scrollTo(0, 0); drawChats(); chatsLoad(); }
      else if (Date.now() - (cur.at ?? 0) > 15000) chatsLoad();
      cur.at = Date.now();
      return show(true);
    }
    if (act && K.me?.()) {
      if (cur?.kind !== "act") { cur = { kind: "act", items: [], next: {}, tab: "all", busy: true }; scrollTo(0, 0); show(true); drawAct(); actLoad(false); }
      return show(true);
    }
    if (prof && K.set().profiles !== "site") {
      const nick = decodeURIComponent(prof[1]);
      if (cur?.kind === "prof" && cur.nick === nick) return show(true);
      cur = { kind: "prof", nick, wait: true, tab: "about" };
      scrollTo(0, 0);
      show(true);
      drawProf();
      profLoad(nick);
      return;
    }
    cur = null;
    show(false);
  }
  const later = () => setTimeout(check);
  window.navigation?.addEventListener("currententrychange", later);
  addEventListener("popstate", later);
  addEventListener("DOMContentLoaded", later);
  setInterval(check, 400);
  check();
})();
