// the phone app's own bits, right on the site's page: the bar on top, tabs at the bottom, who wrote, friends online,
// and our pages (more, themes, plugins, settings, about, search). all of this comes with the bundle and updates by itself
(() => {
  if (window !== top || location.origin !== "{SITE}") return;
  const st = window.__st;
  if (!st || !window.__stios) return;
  let S = window.__stios;
  // the app icon for the hello page, 256px pixel art
  const ICON = "{ICON}";
  // the bars, once they're on the page
  let built = false, top_, tabs, friends, newsBox, homeBox;
  const say = m => { try { window.webkit?.messageHandlers?.st?.postMessage(JSON.stringify(m)); } catch {} };

  // ---------- words ----------
  const W = {
    ru: {
      arrange: "вкладки снизу", position: "место",
      home: "домой", messages: "сообщения", activity: "активность", people: "люди", more: "ещё",
      search: "люди и переписки", cancel: "отмена", back: "назад", reload: "обновить",
      wrote1: "новое сообщение", wroteN: "написали тебе", and: "и", andmore: "и ещё", online: "в сети",
      me: "мой профиль", login: "войти", blog: "блог", bulletins: "бюллетени", forum: "форум", layouts: "лейауты", favs: "избранное",
      account: "настройки аккаунта", help: "помощь", support: "поддержать сайт", logout: "выйти",
      site: "сайт", sitelinks: [["о сайте", "/about"], ["правила", "/rules"], ["условия", "/tos"], ["конфиденциальность", "/privacy"], ["безопасность", "/csae"], ["пригласить", "/invite"], ["пожаловаться", "/report_abuse"]],
      app: "программа", themes: "темы", plugins: "плагины", general: "общее", about: "о программе",
      on: "включено", inmarket: "в маркете", all: "все", dark: "тёмные", light: "светлые", mine: "мои",
      by: "от", own: "своя тема", own2: "8 цветов, видно сразу на сайте", newtheme: "новая тема", name: "название",
      save: "сохранить", del: "удалить", findplugin: "найти плагин", installed: "установлены", install: "поставить",
      loading: "качается…", failed: "не скачалось, ещё раз", nothing: "ничего не нашлось",
      lang: "язык", friends: "друзья в сети", friends2: "ряд лиц на главной", keepup: "новое появляется само", keepup2: "списки на экране обновляются без перезагрузки",
      notif: "уведомления", n_messages: "сообщения", n_activity: "лайки, комменты, заявки", n_follow: "записи тех, за кем следишь", n_bg: "проверять в фоне",
      n_bg2: "iphone сам решает, когда: от ~15 минут до нескольких часов. уведомления могут приходить с опозданием",
      n_off: "уведомления выключены в настройках iphone", n_open: "открыть настройки", n_ask: "разрешить уведомления",
      n_nobg: "фоновое обновление выключено в настройках iphone, в фоне проверять не получится",
      shell: "программа", bundle: "интерфейс", extras: "темы и плагины",
      st_idle: "", st_checking: "проверяю…", st_fresh: "всё свежее. новое ставится само, когда ты ничего не печатаешь", st_ready: "новая версия скачана, встанет сама",
      st_failed: "не получилось проверить, попробую позже", st_shell: "для нового интерфейса нужна новая версия программы",
      check: "проверить сейчас", apply: "поставить сейчас",
      newapp: "вышла программа", newapp2: "её нельзя поставить изнутри — обнови через altstore или sidestore, настройки и вход останутся",
      altstore: "открыть altstore", sidestore: "открыть sidestore", page: "страница релиза",
      whatsnew: "что нового", github: "github", channel: "канал в телеграме", donate: "поддержать", report: "отправить отчёт",
      report2: "журнал ошибок файлом, перешли его в личку t.me/fucksynth", ok: "понятно",
      hi: "привет!", hi1: "это spaceten в своём приложении: темы, плагины и строка «кто написал» прямо над сайтом.",
      hi2: "новое прилетает само, переустанавливать почти никогда не надо.",
      hibug: "клиент сделан одним человеком, баги бывают. нашёл — напиши", next: "дальше",
      people_h: "люди", chats_h: "в переписках", short: "ещё пару букв", typing: "ищу…",
      h_friends: ["друг", "друга", "друзей"], h_views: ["просмотр", "просмотра", "просмотров"], h_days: ["день с нами", "дня с нами", "дней с нами"],
      h_status: "добавить статус", h_req1: "новая заявка в друзья", h_reqN: "заявки в друзья", h_wants: "хочет дружить", h_and: "и ещё",
      h_accept: "принять", h_decline: "отклонить", h_open: "открыть", h_blog: "запись в блог", h_bull: "бюллетень", h_write: "написать",
      h_new: "новые интересные люди", h_online: "друзья в сети", h_feed: "что нового у друзей", h_fresh: "свежее на сайте", h_all: "все",
      h_kind: { blog: "блог", bulletin: "бюллетень", forum: "форум" }, h_now: "только что", h_min: "мин", h_hour: "ч", h_day: "дн",
      h_empty: "друзья пока ничего не писали", h_support: "помогите оплатить работу сайта", h_fail: "не получилось, попробуй ещё раз",
      k_watch: "слежу за обсуждениями", k_watch2: "нажми колокольчик в записи или теме — новые ответы будут видны здесь, а приложение напомнит о них уведомлением", k_none: "пока ни за чем не следишь", k_new: ["новый ответ", "новых ответа", "новых ответов"], k_rep: ["ответ", "ответа", "ответов"],
      k_saved: "сохранённое", k_saved2: "записи, которые читаются даже без сети. сохранить — закладка под записью", k_none2: "пока ничего не сохранено",
      k_blog: "блог", s_online: "в сети", s_new: "новые", s_all: "все", s_mood: "настроение", s_add: "добавить статус", s_status: "статус", s_title: "статус и настроение", b_title: "перенос", b_out: "сохранить всё в файл", b_in: "загрузить из файла", b_note: "настройки, темы, плагины, заметки, закладки и стикеры. файл подходит и для версии на компьютере. входа в аккаунт в нём нет, но есть твои заметки, так что чужим его не отдавай", p_phone: "профили под телефон", p_phone2: "выключи — профили всегда будут открываться как на сайте, со своим оформлением",
      search_t: "поиск", me_t: "ты", f_friends: "друзья", f_all: "всё", f_blog: "блоги", f_forum: "форум", f_wait: "загружаю…",
      f_nofriends: "друзья пока ничего не писали", f_seeall: "смотреть всё", f_fail: "не загрузилось, потяни ещё раз",
      c_title: "создать", c_blog: "запись в блог", c_blog2: "длинный текст, остаётся навсегда", c_bull: "бюллетень", c_bull2: "видят друзья, исчезнет через 10 дней",
      c_topic: "тема на форуме", c_topic2: "обсудить с кем угодно", c_msg: "сообщение", c_msg2: "написать человеку",
      me_edit: "изменить", me_friends: "друзья", me_topics: "мои темы", me_account: "настройки аккаунта", me_mine: "моё", me_app: "приложение",
      ttl: { messenger: "сообщения", activity: "активность", browse: "люди", search: "поиск", friends: "друзья", requests: "заявки", profile: "профиль",
        blog: "блоги", entry_blog: "запись", bulletins: "бюллетени", entry_bulletin: "бюллетень", forum: "форум", entry_forum: "тема", layouts: "лейауты",
        settings: "настройки", edit: "профиль", create_blog: "новая запись", create_bulletin: "новый бюллетень", new_topic: "новая тема", favs: "избранное",
        blocks: "блокировки", invite: "пригласить", support: "поддержать", donate: "поддержать", relationships: "связи", report: "жалоба", help: "помощь" },
    },
    en: {
      arrange: "tabs at the bottom", position: "position",
      home: "home", messages: "messages", activity: "activity", people: "people", more: "more",
      search: "search people and chats", cancel: "cancel", back: "back", reload: "reload",
      wrote1: "new message", wroteN: "wrote to you", and: "and", andmore: "and", online: "online",
      me: "my profile", login: "log in", blog: "blog", bulletins: "bulletins", forum: "forum", layouts: "layouts", favs: "favorites",
      account: "account settings", help: "help", support: "support the site", logout: "log out",
      site: "site", sitelinks: [["about", "/about"], ["rules", "/rules"], ["terms", "/tos"], ["privacy", "/privacy"], ["safety", "/csae"], ["invite", "/invite"], ["report", "/report_abuse"]],
      app: "app", themes: "themes", plugins: "plugins", general: "general", about: "about",
      on: "on", inmarket: "in the market", all: "all", dark: "dark", light: "light", mine: "mine",
      by: "by", own: "your own theme", own2: "8 colors, you see it on the site right away", newtheme: "new theme", name: "name",
      save: "save", del: "delete", findplugin: "find a plugin", installed: "installed", install: "install",
      loading: "downloading…", failed: "didn't download, try again", nothing: "nothing found",
      lang: "language", friends: "friends online", friends2: "a row of faces on the home page", keepup: "new stuff shows up by itself", keepup2: "lists on screen refresh without reloading",
      notif: "notifications", n_messages: "messages", n_activity: "likes, comments, requests", n_follow: "posts from people you follow", n_bg: "check in the background",
      n_bg2: "the iphone decides when: from ~15 minutes to a few hours. notifications may come late",
      n_off: "notifications are off in the iphone settings", n_open: "open settings", n_ask: "allow notifications",
      n_nobg: "background refresh is off in the iphone settings, background checks won't work",
      shell: "app", bundle: "interface", extras: "themes and plugins",
      st_idle: "", st_checking: "checking…", st_fresh: "all fresh. new stuff installs by itself when you're not typing", st_ready: "a new version is downloaded, it'll go in by itself",
      st_failed: "couldn't check, will try later", st_shell: "the new interface needs a new version of the app",
      check: "check now", apply: "install now",
      newapp: "new app version", newapp2: "it can't install itself — update through altstore or sidestore, your settings and login stay",
      altstore: "open altstore", sidestore: "open sidestore", page: "release page",
      whatsnew: "what's new", github: "github", channel: "telegram channel", donate: "support", report: "send a report",
      report2: "the error log as a file, send it to t.me/fucksynth", ok: "got it",
      hi: "hi!", hi1: "this is spaceten in its own app: themes, plugins and \"who wrote\" right above the site.",
      hi2: "new stuff arrives by itself, you almost never need to reinstall.",
      hibug: "one person made this, bugs happen. found one? write to", next: "next",
      people_h: "people", chats_h: "in chats", short: "a couple more letters", typing: "searching…",
      h_friends: ["friend", "friends", "friends"], h_views: ["view", "views", "views"], h_days: ["day with us", "days with us", "days with us"],
      h_status: "add a status", h_req1: "new friend request", h_reqN: "friend requests", h_wants: "wants to be friends", h_and: "and",
      h_accept: "accept", h_decline: "decline", h_open: "open", h_blog: "blog post", h_bull: "bulletin", h_write: "write",
      h_new: "cool new people", h_online: "friends online", h_feed: "what's new with friends", h_fresh: "fresh on the site", h_all: "all",
      h_kind: { blog: "blog", bulletin: "bulletin", forum: "forum" }, h_now: "just now", h_min: "min", h_hour: "h", h_day: "d",
      h_empty: "your friends haven't posted yet", h_support: "help pay for the site", h_fail: "didn't work, try again",
      k_watch: "threads i watch", k_watch2: "tap the bell under a post or topic — new replies show up here, and the app tells you with a notification", k_none: "not watching anything yet", k_new: ["new reply", "new replies", "new replies"], k_rep: ["reply", "replies", "replies"],
      k_saved: "saved", k_saved2: "posts you can read without a connection. save one with the bookmark under it", k_none2: "nothing saved yet",
      k_blog: "blog", s_online: "online", s_new: "new", s_all: "everyone", s_mood: "mood", s_add: "add a status", s_status: "status", s_title: "status and mood", b_title: "moving", b_out: "save everything to a file", b_in: "load from a file", b_note: "settings, themes, plugins, notes, bookmarks and stickers. the file fits the windows app too. your login isn't in it, but your notes are, so don't hand it to anyone", p_phone: "phone-friendly profiles", p_phone2: "turn off to always open profiles as on the site, with their own look",
      search_t: "search", me_t: "you", f_friends: "friends", f_all: "all", f_blog: "blogs", f_forum: "forum", f_wait: "loading…",
      f_nofriends: "your friends haven't posted yet", f_seeall: "see everything", f_fail: "didn't load, try again",
      c_title: "create", c_blog: "blog post", c_blog2: "long text, stays forever", c_bull: "bulletin", c_bull2: "friends see it, gone in 10 days",
      c_topic: "forum topic", c_topic2: "talk it over with anyone", c_msg: "message", c_msg2: "write to someone",
      me_edit: "edit", me_friends: "friends", me_topics: "my topics", me_account: "account settings", me_mine: "mine", me_app: "app",
      ttl: { messenger: "messages", activity: "activity", browse: "people", search: "search", friends: "friends", requests: "requests", profile: "profile",
        blog: "blogs", entry_blog: "post", bulletins: "bulletins", entry_bulletin: "bulletin", forum: "forum", entry_forum: "topic", layouts: "layouts",
        settings: "settings", edit: "profile", create_blog: "new post", create_bulletin: "new bulletin", new_topic: "new topic", favs: "favorites",
        blocks: "blocks", invite: "invite", support: "support", donate: "support", relationships: "relationships", report: "report", help: "help" },
    },
  };
  const lang = () => S.settings?.lang || (/^ru/i.test(navigator.language) ? "ru" : "en");
  const w = () => W[lang()] ?? W.en;
  const loc = x => typeof x === "string" ? x : x?.[lang()] ?? x?.en ?? "";

  const LINKS = {
    github: "https://github.com/fucksynth/spaceten-ios",
    releases: "https://github.com/fucksynth/spaceten-ios/releases/latest",
    channel: "https://t.me/fucksynths",
    donate: "https://new.donatepay.ru/donate/fucksynth",
    bugs: "https://t.me/fucksynth",
    altstore: "altstore://source?url=" + encodeURIComponent("https://github.com/fucksynth/spaceten-ios/releases/latest/download/altstore.json"),
    sidestore: "sidestore://source?url=" + encodeURIComponent("https://github.com/fucksynth/spaceten-ios/releases/latest/download/altstore.json"),
  };
  // these make no sense without a keyboard and a big screen
  const NOPE = new Set(["hotkeys", "wide"]);

  // ---------- settings ----------
  const set = () => (S.settings ??= {});
  const save = () => say({ t: "set", settings: S.settings });
  const notify = k => set().notify?.[k] !== false;

  // ---------- themes ----------
  const KEYS = ["bg", "card", "raised", "line", "text", "muted", "accent", "link"];
  const DAY = { id: "day", name: { ru: "день", en: "day" }, author: "spaceten", bg: "#f3f3f3", card: "#ffffff", raised: "#ebebeb", line: "#d9d9d9", text: "#151515", muted: "#666666", accent: "#1751d5", link: "#1751d5", dark: false };
  const HEX = /^#[0-9a-f]{6}$/i;
  const themes = () => [DAY, ...(S.index?.themes ?? []), ...(set().own ?? [])].filter(t => t?.id && KEYS.every(k => HEX.test(t[k] ?? "")));
  const themeId = () => set().theme || (matchMedia("(prefers-color-scheme: dark)").matches ? "night" : "day");
  const current = () => themes().find(t => t.id === themeId()) ?? DAY;
  const lum = h => {
    const v = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
    return v[0] * 0.3 + v[1] * 0.59 + v[2] * 0.11;
  };
  let painted = "";
  const colors = new CSSStyleSheet();
  function paint(t = current()) {
    // "day" is the site's own look, nothing to repaint
    const p = t.id === "day" ? null : { ...t, dark: t.dark ?? lum(t.bg) < 0.5 };
    st.theme(p);
    const c = p ?? DAY;
    // a sheet of its own: at document start there may be no <html> to hang the colors on yet
    colors.replaceSync(":root{" + KEYS.map(k => `--stm-${k}:${c[k]}`).join(";") + `;--stm-on:${lum(c.accent) > .6 ? "#111" : "#fff"}}`);
    const key = c.bg + (p?.dark ? 1 : 0);
    if (key !== painted) say({ t: "theme", bg: c.bg, dark: !!p?.dark });
    painted = key;
  }

  // ---------- tiny dom helper ----------
  function el(tag, props = {}, ...kids) {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) {
      if (v == null || v === false) continue;
      if (k === "class") e.className = v;
      else if (k === "style") e.setAttribute("style", v);
      else if (k.startsWith("on")) e.addEventListener(k.slice(2), v);
      else if (k in e && typeof v !== "string") e[k] = v;
      else e.setAttribute(k, v === true ? "" : v);
    }
    for (const k of kids.flat(9)) if (k != null && k !== false) e.append(k.nodeType ? k : document.createTextNode(String(k)));
    return e;
  }
  // one rounded family on a 24 grid: round caps and joins, same weight everywhere
  const P = {
    home: "M4 10.5 12 4l8 6.5V19a1.5 1.5 0 0 1-1.5 1.5H15v-5.5H9v5.5H5.5A1.5 1.5 0 0 1 4 19z",
    messages: "M20 11.5c0 4.1-3.6 7.5-8 7.5-1.2 0-2.3-.2-3.3-.6L4 20l1.3-3.7A7.2 7.2 0 0 1 4 11.5C4 7.4 7.6 4 12 4s8 3.4 8 7.5z",
    activity: "M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.2a4.3 4.3 0 0 1 7.5 2.6C19.5 15.4 12 20 12 20z",
    people: "M9.5 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM3.5 20a6 6 0 0 1 12 0M16 4.5a3.3 3.3 0 0 1 0 6.3M18 14.5a5.5 5.5 0 0 1 3 5.5",
    more: "M5.5 12h.01M12 12h.01M18.5 12h.01",
    blog: "M5 19l1-4 9.5-9.5a2.1 2.1 0 0 1 3 3L9 18zM13.5 7.5l3 3",
    bulletins: "M4 10v4a1 1 0 0 0 1 1h2l7 4V5L7 9H5a1 1 0 0 0-1 1zM18 9.5a3.5 3.5 0 0 1 0 5",
    forum: "M5 6h14M5 12h14M5 18h9",
    layouts: "M7 4h10a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3zM4 9.5h16M10 9.5V20",
    favs: "M12 4l2.4 5 5.3.6-4 3.7 1.1 5.3L12 16l-4.8 2.6 1.1-5.3-4-3.7 5.3-.6z",
    find: "M11 17.5a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13zM16 16l4 4",
    again: "M19.5 12a7.5 7.5 0 1 1-2.2-5.3M19.5 4.5v4h-4",
    back: "M15 5l-7 7 7 7",
    brush: "M14.5 4.5l5 5-7.5 7.5-5-5zM7 12.5c-2 0-3 1.5-3 3.5v3.5h3.5c2 0 3.5-1 3.5-3",
    plug: "M9 3.5v4M15 3.5v4M6.5 7.5h11V11a5.5 5.5 0 0 1-11 0zM12 16.5v4",
    gear: "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM12 3.5v2M12 18.5v2M3.5 12h2M18.5 12h2M6 6l1.4 1.4M16.6 16.6 18 18M6 18l1.4-1.4M16.6 7.4 18 6",
    info: "M12 20a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM12 11v5M12 8h.01",
    right: "M9.5 6l6 6-6 6",
    account: "M12 12.3a3.8 3.8 0 1 0 0-7.6 3.8 3.8 0 0 0 0 7.6zM5 20a7 7 0 0 1 14 0",
    help: "M12 20a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM9.6 9.6a2.5 2.5 0 1 1 3.6 2.3c-.7.3-1.2.9-1.2 1.6v.4M12 16.8h.01",
    support: "M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.2a4.3 4.3 0 0 1 7.5 2.6C19.5 15.4 12 20 12 20z",
    logout: "M14 4.5H7a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h7M15 8l4 4-4 4M19 12H10",
    plus: "M12 5v14M5 12h14",
    reply: "M20 11.5c0 4.1-3.6 7.5-8 7.5-1.2 0-2.3-.2-3.3-.6L4 20l1.3-3.7A7.2 7.2 0 0 1 4 11.5C4 7.4 7.6 4 12 4s8 3.4 8 7.5z",
    smile: "M12 20a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM8.8 14.2a4 4 0 0 0 6.4 0M9.5 9.8h.01M14.5 9.8h.01",
    share: "M12 4v11M7.5 8.5 12 4l4.5 4.5M5 13v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5",
    bell: "M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2h-15zM10 20.5a2.2 2.2 0 0 0 4 0",
    save: "M7 4h10a1 1 0 0 1 1 1v15l-6-4-6 4V5a1 1 0 0 1 1-1z",
    close: "M6 6l12 12M18 6 6 18",
    check: "M5 12.5l4.5 4.5L19 7.5",
    edit: "M5 19l1-4 9.5-9.5a2.1 2.1 0 0 1 3 3L9 18z",
    draft: "M7 3.5h7l4 4V19a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 6 19V5a1.5 1.5 0 0 1 1-1.5zM13.5 3.5V8H18M9 12.5h6M9 16h4",
    image: "M7 5h10a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3zM9 11.6a1.6 1.6 0 1 0 0-3.2 1.6 1.6 0 0 0 0 3.2zM4.5 17 9 12.5l3.5 3.5 2.5-2.5 4.5 4.5",
    send: "M5 12 19.5 5 15 19.5l-3.2-5.8zM11.8 13.7 19.5 5",
    bookmark: "M7 4h10a1 1 0 0 1 1 1v15l-6-4-6 4V5a1 1 0 0 1 1-1z",
    friends: "M9.5 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM3.5 20a6 6 0 0 1 12 0M18.5 8v6M15.5 11h6",
  };
  const icon = k => {
    const s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    s.setAttribute("viewBox", "0 0 24 24");
    s.setAttribute("class", "stm-i");
    const p = document.createElementNS("http://www.w3.org/2000/svg", "path");
    p.setAttribute("d", P[k] ?? "");
    s.append(p);
    return s;
  };
  const face = (image, name, size = 28) => image
    ? el("img", { class: "stm-ava", src: "data:image/png;base64," + image, alt: "", style: `width:${size}px;height:${size}px` })
    : el("span", { class: "stm-ava", style: `width:${size}px;height:${size}px;font-size:${Math.round(size / 2.4)}px` }, (name || "?").trim().charAt(0).toUpperCase());
  const media = (id, name, size = 34) => id && /^[0-9a-f-]{36}$/i.test(id)
    ? el("img", { class: "stm-ava", src: "/api/v1/media/" + id, alt: "", loading: "lazy", style: `width:${size}px;height:${size}px` })
    : face("", name, size);

  // ---------- css ----------
  const sheet = new CSSStyleSheet();
  sheet.replaceSync(`
:root{--stm-top:49px;--stm-bot:56px;--stm-bg:#f3f3f3;--stm-card:#fff;--stm-raised:#ebebeb;--stm-line:#d9d9d9;--stm-text:#151515;--stm-muted:#666;--stm-accent:#1751d5;--stm-link:#1751d5;-webkit-tap-highlight-color:transparent}
html[data-stm-typing]{--stm-bot:0px}
html{touch-action:manipulation;-webkit-text-size-adjust:100%;overscroll-behavior-y:none}
/* no scrollbars anywhere: a phone shows none */
html,body,*{scrollbar-width:none!important}
::-webkit-scrollbar{display:none!important;width:0!important;height:0!important}
*{touch-action:manipulation}
input,textarea,select,[contenteditable]{font-size:max(16px,1em)!important}
@media (orientation:landscape) and (max-height:500px){:root{--stm-top:0px!important;--stm-bot:0px!important}#stm-top,#stm-tabs,#stm-friends{display:none!important}}
.site-navigation:not(:has(.has-theme-view)),.legacy-messenger>.messenger-topbar{display:none!important}
body{padding-top:var(--stm-top)!important;padding-bottom:var(--stm-bot)!important}
.messenger-wrapper{height:calc(100dvh - var(--stm-top) - var(--stm-bot))!important}
html[data-stm-page] #root{display:none!important}
#stm-top,#stm-tabs,#stm-page,#stm-friends{font:15px/1.35 -apple-system,system-ui,"SF Pro Text",Verdana,sans-serif;color:var(--stm-text);text-align:left;letter-spacing:0;-webkit-user-select:none;user-select:none}
#stm-top *,#stm-tabs *,#stm-page *,#stm-friends *{box-sizing:border-box;font:inherit;color:inherit;margin:0;letter-spacing:inherit;text-transform:none}
#stm-top button,#stm-tabs button,#stm-page button,#stm-friends button{background:none;border:0;padding:0;border-radius:0;cursor:pointer;text-align:left;box-shadow:none;min-height:0;width:auto}
#stm-page input{-webkit-user-select:text;user-select:text}
.stm-i{width:22px;height:22px;flex:none;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.stm-ava{display:inline-grid;place-items:center;flex:none;object-fit:cover;background:var(--stm-raised);color:var(--stm-muted);font-weight:bold}
#stm-top{position:fixed;left:0;right:0;top:0;z-index:2147483000;background:color-mix(in srgb,var(--stm-bg) 94%,transparent);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);border-bottom:1px solid color-mix(in srgb,var(--stm-line) 70%,transparent)}
#stm-top .bar{display:flex;align-items:center;gap:2px;height:52px;padding:0 6px 0 4px;position:relative}
#stm-top .back:not([hidden])+.ttl{padding-left:4px}
#stm-top .ib{width:40px;height:40px;display:grid;place-items:center;color:var(--stm-text);border-radius:50%}
#stm-top .ib.m{color:var(--stm-muted)}
#stm-top .ib[hidden]{display:none}
#stm-top .ttl{flex:1;min-width:0;padding:0 8px 0 12px;font-size:20px;font-weight:800;letter-spacing:-.3px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#stm-top .ttl .logo{font-weight:900;letter-spacing:-.6px}
#stm-top .ttl .logo i{font-style:normal;color:var(--stm-accent)}
#stm-top .news{display:flex;align-items:center;gap:10px;width:100%;padding:9px 14px;border-top:1px solid var(--stm-line)}
#stm-top .news[hidden]{display:none}
#stm-top .news .faces{display:flex}
#stm-top .news .faces .stm-ava{margin-left:-7px;border:2px solid var(--stm-bg);border-radius:50%}
#stm-top .news .faces .stm-ava:first-child{margin-left:0}
#stm-top .news .t{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:14px}
#stm-top .news b{font-weight:700}
#stm-top .news .stm-i{color:var(--stm-muted);width:18px;height:18px}
#stm-tabs{position:fixed;left:0;right:0;bottom:0;z-index:2147483000;display:flex;justify-content:space-around;align-items:center;height:56px;padding:0 4px;background:color-mix(in srgb,var(--stm-bg) 94%,transparent);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);border-top:1px solid color-mix(in srgb,var(--stm-line) 70%,transparent)}
html[data-stm-typing] #stm-tabs{display:none}
#stm-tabs button{width:56px;height:46px;display:grid;place-items:center;color:var(--stm-muted);position:relative;border-radius:14px}
#stm-tabs button .stm-i{width:26px;height:26px}
#stm-tabs button[aria-current=true]{color:var(--stm-text)}
#stm-tabs button[aria-current=true] .stm-i{stroke-width:2.2}
#stm-tabs button[aria-current=true]:is([data-k=home],[data-k=messages],[data-k=activity]) .stm-i{fill:currentColor}
#stm-tabs button:active{background:var(--stm-raised)}
#stm-tabs .me .stm-ava{width:28px!important;height:28px!important;border-radius:50%;font-size:12px!important}
#stm-tabs button[aria-current=true] .me .stm-ava{box-shadow:0 0 0 2px var(--stm-bg),0 0 0 3.5px var(--stm-text)}
#stm-tabs .dot{position:absolute;top:4px;left:50%;margin-left:4px;min-width:18px;height:18px;padding:0 5px;border-radius:9px;background:#f0506e;color:#fff!important;font:700 11px/18px -apple-system,system-ui,sans-serif;text-align:center;border:2px solid var(--stm-bg);box-sizing:content-box}
#stm-tabs .dot[hidden]{display:none}
#stm-friends{display:flex;gap:12px;padding:10px 12px 8px;overflow-x:auto;background:var(--stm-bg);border-bottom:1px solid var(--stm-line);scrollbar-width:none}
#stm-friends[hidden]{display:none}
#stm-friends button{display:flex;flex-direction:column;align-items:center;gap:4px;width:56px;font-size:11px;color:var(--stm-muted);flex:none}
#stm-friends button span:last-child{max-width:52px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#stm-friends .pic{position:relative}
#stm-friends .pic::after{content:"";position:absolute;right:-3px;bottom:-3px;width:11px;height:11px;border-radius:50%;background:#43a047;border:2px solid var(--stm-bg)}
#stm-friends .lbl{align-self:center;color:var(--stm-muted);font-size:10px;flex:none;writing-mode:vertical-rl;transform:rotate(180deg)}
#stm-page{display:none;background:var(--stm-bg);min-height:calc(100dvh - var(--stm-top) - var(--stm-bot));padding-bottom:20px}
html[data-stm-page] #stm-page{display:block}
#stm-page h1{font-weight:700;font-size:28px;line-height:1.15;padding:14px 16px 10px}
#stm-page .brow,#stm-page .brow+h1{display:none!important}
#stm-page>.note:nth-child(3){padding-top:12px}
#stm-page .grp{margin:0 16px 16px;border-radius:16px;overflow:hidden;background:var(--stm-card)}
#stm-page .gt{padding:14px 16px 4px;font-weight:800;font-size:16px}
#stm-page .row{display:flex;align-items:center;gap:14px;min-height:52px;padding:10px 16px;border-top:1px solid var(--stm-line);width:100%}
#stm-page .grp>.row:first-child,#stm-page .gt+.row{border-top:0}
#stm-page .row>.s{flex:1;min-width:0}
#stm-page .row small,#stm-page .note{display:block;color:var(--stm-muted);font-size:13px;margin-top:2px;line-height:1.4}
#stm-page .row>.stm-i{color:var(--stm-text)}
#stm-page .row .new{flex:none;padding:2px 8px;border-radius:10px;background:var(--stm-accent);color:#fff;font-size:13px;font-weight:700}
#stm-page .row>.stm-i:last-child{color:var(--stm-muted);width:18px;height:18px}
#stm-page .note{padding:0 16px 10px}
#stm-page .me{display:flex;align-items:center;gap:14px;padding:16px 16px 18px;width:100%}
#stm-page .me .stm-ava{border-radius:50%}
#stm-page .me .s{flex:1;min-width:0}
#stm-page .stline{display:flex;align-items:center;gap:10px;width:calc(100% - 32px);margin:-6px 16px 16px;padding:11px 14px;border-radius:14px;background:var(--stm-raised);font-size:15px;overflow-wrap:anywhere}
#stm-page .stline span{flex:1;min-width:0}
#stm-page .stline .stm-i{width:18px;height:18px;color:var(--stm-muted)}
#stm-page .me b{font-size:20px;font-weight:800;display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#stm-page .me small{color:var(--stm-muted)}
#stm-page .secs{display:grid;grid-template-columns:repeat(3,1fr);margin:6px 16px 18px;border:1px solid var(--stm-line);border-radius:12px;overflow:hidden;background:var(--stm-card)}
#stm-page .secs button{display:flex;flex-direction:column;align-items:center;gap:6px;padding:14px 4px;font-size:12px;text-align:center;border-right:1px solid var(--stm-line);border-bottom:1px solid var(--stm-line)}
#stm-page .secs button:nth-child(3n){border-right:0}
#stm-page .secs .stm-i{color:var(--stm-link)}
#stm-page .sw{position:relative;width:46px;height:28px;border-radius:14px;background:var(--stm-line);flex:none;transition:background .15s}
#stm-page .sw::after{content:"";position:absolute;left:3px;top:3px;width:22px;height:22px;border-radius:50%;background:#fff;box-shadow:0 1px 2px rgba(0,0,0,.3);transition:left .15s}
#stm-page .sw[aria-checked=true]{background:var(--stm-accent)}
#stm-page .sw[aria-checked=true]::after{left:21px}
#stm-page .btn{display:inline-block;padding:8px 13px;border:1px solid var(--stm-link);border-radius:8px;color:var(--stm-link);font-size:14px;flex:none;text-align:center}
#stm-page .btn.fill{background:var(--stm-accent);border-color:var(--stm-accent);color:#fff}
#stm-page .btn.big{display:block;width:calc(100% - 32px);margin:0 16px;padding:14px;font-size:16px;font-weight:600;border-radius:12px}
#stm-page .btn:disabled{opacity:.5}
#stm-page .chips{display:flex;gap:6px;padding:0 12px 8px;flex-wrap:wrap}
#stm-page .chips button{padding:6px 12px;border:1px solid var(--stm-line);border-radius:16px;color:var(--stm-muted);font-size:13px}
#stm-page .chips button[aria-pressed=true]{border-color:var(--stm-link);color:var(--stm-link)}
#stm-page .field{display:flex;align-items:center;gap:8px;margin:4px 16px 6px;height:42px;padding:0 14px;background:var(--stm-raised);border-radius:21px;color:var(--stm-muted)}
#stm-page .field input{flex:1;min-width:0;border:0;outline:0;background:none;color:var(--stm-text);font-size:16px;padding:0;height:38px;-webkit-appearance:none}
#stm-page .field .stm-i{width:19px;height:19px}
#stm-page .chips{display:flex;gap:8px;padding:10px 16px 8px;overflow-x:auto;scrollbar-width:none}
#stm-page .chips button{flex:none;height:34px;padding:0 15px;border-radius:17px;border:1px solid var(--stm-line);font-weight:600;font-size:14px}
#stm-page .chips button[aria-current=true]{background:var(--stm-text);color:var(--stm-bg);border-color:var(--stm-text)}
#stm-page .hit .pic{position:relative;flex:none}
#stm-page .hit .pic.on::after{content:"";position:absolute;right:0;bottom:0;width:12px;height:12px;border-radius:50%;background:#3ec46d;border:2.5px solid var(--stm-bg)}
#stm-page .hit .stm-ava{border-radius:50%}
#stm-page .hit>.stm-i{color:var(--stm-muted);width:18px;height:18px}
#stm-page .pal{display:grid;grid-template-columns:repeat(4,12px);grid-template-rows:12px 12px;border:1px solid var(--stm-line);flex:none}
#stm-page .pal i{display:block}
#stm-page .tick{color:var(--stm-link);font-weight:bold}
#stm-page .plg{align-items:flex-start}
#stm-page .plg b{font-weight:bold}
#stm-page .plg .by{color:var(--stm-muted);font-size:12px;margin-top:4px}
#stm-page .plg .err{color:#e0435a;font-size:13px;margin-top:4px}
#stm-page .ver{display:flex;justify-content:space-between;padding:10px 14px;border-top:1px solid var(--stm-line)}
#stm-page .ver:first-child{border-top:0}
#stm-page .ver span{color:var(--stm-muted)}
#stm-page .state{display:flex;gap:8px;align-items:flex-start;padding:10px 14px;border-top:1px solid var(--stm-line);color:var(--stm-muted);font-size:13px}
#stm-page .state::before{content:"";width:8px;height:8px;border-radius:50%;background:#43a047;flex:none;margin-top:3px}
#stm-page .state.warn::before{background:#e0a82e}
#stm-page .acts{display:flex;gap:8px;padding:0 14px 12px;flex-wrap:wrap}
#stm-page .newapp{margin:0 12px 14px;padding:12px 14px;border:1px solid var(--stm-link);background:var(--stm-card)}
#stm-page .newapp b{display:block;font-weight:bold;margin-bottom:4px}
#stm-page .newapp small{display:block;color:var(--stm-muted);margin-bottom:10px;font-size:13px}
#stm-page .newapp .acts{padding:0}
#stm-page ul.log{margin:0;padding:8px 14px 12px 30px;list-style:disc;color:var(--stm-muted)}
#stm-page ul.log li{margin:3px 0}
#stm-page .colors{display:grid;grid-template-columns:1fr 1fr;gap:8px;padding:12px 14px}
#stm-page .colors label{display:flex;align-items:center;gap:8px;font-size:14px}
#stm-page .colors input{width:34px;height:28px;border:1px solid var(--stm-line);padding:0;background:none}
#stm-page .hello{display:flex;flex-direction:column;min-height:calc(100dvh - var(--stm-top) - var(--stm-bot) - 20px);padding:24px 0}
#stm-page .hello img{width:84px;height:84px;margin:24px auto 18px;image-rendering:pixelated}
#stm-page .hello h1{text-align:center;font-size:20px;padding:0 0 8px}
#stm-page .hello p{color:var(--stm-muted);text-align:center;padding:0 24px 6px;line-height:1.5}
#stm-page .seg{display:flex;margin:20px auto 0;border:1px solid var(--stm-line)}
#stm-page .seg button{padding:8px 18px}
#stm-page .seg button[aria-pressed=true]{background:var(--stm-accent);color:#fff}
#stm-page .bug{margin:auto 16px 16px;padding:12px 14px;border:1px solid var(--stm-line);background:var(--stm-card);border-radius:12px;font-size:13px;color:var(--stm-muted)}
#stm-page .bug a{color:var(--stm-link);font-weight:bold;text-decoration:none}
#stm-page .hit{display:flex;gap:12px;align-items:center;padding:9px 16px;width:100%}
#stm-page .hit .s{flex:1;min-width:0}
#stm-page .hit b{font-weight:bold}
#stm-page .hit small{display:block;color:var(--stm-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#stm-page .hit mark{background:color-mix(in srgb,var(--stm-accent) 35%,transparent);color:inherit}
html[data-stm-home] #root main.legacy-home,html[data-stm-home] #stm-friends{display:none!important}
html[data-stm-home] #root .container{min-height:0!important}
#stm-home{display:none;font:15px/1.4 -apple-system,system-ui,"SF Pro Text",Verdana,sans-serif;color:var(--stm-text);text-align:left;background:var(--stm-bg);-webkit-user-select:none;user-select:none;min-height:calc(100dvh - var(--stm-top) - var(--stm-bot))}
html[data-stm-home] #stm-home{display:block}
html[data-stm-page] #stm-home,html[data-stm-page] .stm-fab{display:none!important}
#stm-home *{box-sizing:border-box;margin:0;font:inherit;color:inherit;letter-spacing:0;text-transform:none}
#stm-home button{background:none;border:0;padding:0;border-radius:0;cursor:pointer;text-align:left;min-height:0;width:auto;box-shadow:none}
#stm-home .stm-ava{border-radius:50%}
.stm-seg{display:flex;position:sticky;top:var(--stm-top);z-index:5;background:color-mix(in srgb,var(--stm-bg) 94%,transparent);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);border-bottom:1px solid var(--stm-line)}
.stm-seg button{flex:1;text-align:center!important;padding:12px 0 11px!important;font-weight:600!important;color:var(--stm-muted)!important;position:relative}
.stm-seg button[aria-current=true]{color:var(--stm-text)!important}
.stm-seg button[aria-current=true]::after{content:"";position:absolute;left:50%;bottom:-1px;width:40px;margin-left:-20px;height:3px;border-radius:3px;background:var(--stm-accent)}
#stm-home .req{display:flex;align-items:center;gap:10px;padding:10px 12px 10px 16px;border-bottom:1px solid var(--stm-line)}
#stm-home .req .s{flex:1;min-width:0;font-size:14px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#stm-home .req .s b{font-weight:700}
#stm-home .req .s span{color:var(--stm-muted)}
.stm-btn{display:inline-flex!important;align-items:center;justify-content:center;gap:6px;height:32px;padding:0 15px!important;border-radius:16px!important;font-weight:700!important;font-size:14px!important;background:var(--stm-text)!important;color:var(--stm-bg)!important;white-space:nowrap;flex:none}
.stm-btn.o{background:none!important;color:var(--stm-text)!important;border:1px solid var(--stm-line)!important}
.stm-btn.b{background:var(--stm-accent)!important;color:#fff!important}
.stm-btn:disabled{opacity:.5}
#stm-home .x{width:30px;height:30px;display:grid;place-items:center;color:var(--stm-muted);flex:none}
#stm-home .x .stm-i{width:18px;height:18px}
#stm-home .online{display:flex;gap:12px;overflow-x:auto;padding:12px 16px;border-bottom:1px solid var(--stm-line);scrollbar-width:none}
#stm-home .online button{display:flex;flex-direction:column;align-items:center;gap:4px;width:58px;flex:none;font-size:12px;text-align:center}
#stm-home .online button span:last-child{max-width:58px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#stm-home .online .pic{position:relative}
#stm-home .online .pic::after{content:"";position:absolute;right:0;bottom:0;width:13px;height:13px;border-radius:50%;background:#3ec46d;border:2.5px solid var(--stm-bg)}
:is(#stm-home,#stm-scr) .stm-feed .post{display:flex;gap:12px;width:100%;padding:14px 16px 12px;border-bottom:1px solid var(--stm-line)}
:is(#stm-home,#stm-scr) .stm-feed .post .l{flex:none}
:is(#stm-home,#stm-scr) .stm-feed .post .r{flex:1;min-width:0}
:is(#stm-home,#stm-scr) .stm-feed .post .h{display:flex;align-items:center;gap:5px;font-size:15px;min-width:0}
:is(#stm-home,#stm-scr) .stm-feed .post .h b{font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:60%}
:is(#stm-home,#stm-scr) .stm-feed .post .h span{color:var(--stm-muted);font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}
:is(#stm-home,#stm-scr) .stm-feed .post .h b{flex:none}
#stm-page .val{display:flex;align-items:center;gap:6px;color:var(--stm-muted);font-size:15px;flex:none}
#stm-page .val .stm-i{width:18px;height:18px}
#stm-page .val .new{color:#fff}
:is(#stm-home,#stm-scr) .stm-feed .post .k{display:block;font-size:12.5px;color:var(--stm-muted);margin-top:1px}
:is(#stm-home,#stm-scr) .stm-feed .post .ti{display:block;font-weight:700;font-size:15.5px;margin-top:5px;overflow-wrap:anywhere}
:is(#stm-home,#stm-scr) .stm-feed .post .tx{display:-webkit-box;-webkit-line-clamp:4;-webkit-box-orient:vertical;overflow:hidden;margin-top:2px;color:color-mix(in srgb,var(--stm-text) 86%,var(--stm-bg));overflow-wrap:anywhere}
:is(#stm-home,#stm-scr) .stm-feed .post .pic{display:block;margin-top:9px;width:100%;max-height:300px;object-fit:cover;border-radius:14px;border:1px solid var(--stm-line);background:var(--stm-raised)}
:is(#stm-home,#stm-scr) .stm-feed .post .acts{display:flex;gap:20px;margin-top:9px;color:var(--stm-muted);font-size:13px}
:is(#stm-home,#stm-scr) .stm-feed .post .acts span{display:inline-flex;align-items:center;gap:5px}
:is(#stm-home,#stm-scr) .stm-feed .post .acts .stm-i{width:18px;height:18px}
:is(#stm-home,#stm-scr) .stm-feed .post .acts .on{color:var(--stm-accent)}
:is(#stm-home,#stm-scr) .stm-feed .tail{padding:22px 14px 30px;text-align:center;color:var(--stm-muted);font-size:14px}
:is(#stm-home,#stm-scr) .stm-feed .empty{padding:40px 24px 20px;text-align:center;color:var(--stm-muted)}
:is(#stm-home,#stm-scr) .stm-feed .empty>div{margin-top:16px}
.stm-fab{position:fixed;right:16px;bottom:calc(var(--stm-bot) + 16px);z-index:2147482900;width:56px;height:56px;border-radius:18px;background:var(--stm-text);color:var(--stm-bg);display:none;place-items:center;box-shadow:0 8px 24px #0007;border:0}
.stm-fab .stm-i{width:26px;height:26px;stroke-width:2.2}
html[data-stm-home]:not([data-stm-typing]) .stm-fab{display:grid}
.stm-sheet{position:fixed;inset:0;z-index:2147483100;display:flex;flex-direction:column;justify-content:flex-end;font:15px/1.35 -apple-system,system-ui,sans-serif;color:var(--stm-text)}
.stm-sheet .dim{position:absolute;inset:0;background:#000a;animation:stm-fade .18s ease}
.stm-sheet .box{position:relative;background:var(--stm-card);border-radius:22px 22px 0 0;padding:8px 0 calc(18px + env(safe-area-inset-bottom));animation:stm-up .22s cubic-bezier(.2,.8,.2,1)}
.stm-sheet .grab{width:38px;height:5px;border-radius:3px;background:var(--stm-line);margin:0 auto 8px}
[data-stm-person],#stm-tabs button{-webkit-touch-callout:none;-webkit-user-select:none;user-select:none}
.stm-sheet .ttl{font-weight:800;font-size:17px;padding:4px 20px 8px}
.stm-sheet button{display:flex;align-items:center;gap:14px;width:100%;padding:11px 20px;background:none;border:0;color:inherit;text-align:left;font:inherit}
.stm-sheet button b{display:block;font-weight:600;font-size:16px}
.stm-sheet button small{display:block;color:var(--stm-muted);font-size:13px}
.stm-sheet .ic{width:44px;height:44px;border-radius:14px;background:var(--stm-raised);display:grid;place-items:center;flex:none}
@keyframes stm-up{from{transform:translateY(100%)}}
@keyframes stm-fade{from{opacity:0}}
@keyframes stm-in{from{opacity:0;transform:translateY(8px)}}
@keyframes stm-grow{from{transform:scaleX(.2);opacity:0}}
@keyframes stm-beat{40%{transform:scale(1.28)}}
@keyframes stm-pop{from{transform:scale(.6);opacity:0}}
/* motion: a screen slides in when you go somewhere, things you press give a little, pictures fade in */
html[data-stm-go] :is(#stm-home,#stm-entry,#stm-scr,#stm-page){animation:stm-in .26s cubic-bezier(.2,.8,.2,1)}
html[data-stm-go]:not([data-stm-home]):not([data-stm-entry]):not([data-stm-scr]):not([data-stm-page]) #root{animation:stm-in .26s cubic-bezier(.2,.8,.2,1)}
:is(#stm-home,#stm-entry,#stm-scr,#stm-page,#stm-tabs,#stm-top,.stm-sheet) button{transition:transform .16s cubic-bezier(.2,.8,.2,1),background-color .18s,color .18s,opacity .18s,box-shadow .18s}
:is(.stm-btn,.stm-fab,#stm-tabs button,#stm-top .ib,.chips button,.stm-seg button,#stm-entry .acts button,#stm-entry .c .row>button,#stm-scr .newc,#stm-scr .tabs button,.say .go):active{transform:scale(.92)}
:is(#stm-home .stm-feed .post,#stm-scr .stm-feed .post,#stm-page .row,#stm-page .hit,#stm-scr .ch,#stm-scr .n,#stm-scr .grid button,#stm-scr .ons button,#stm-home .online button,.stm-sheet button):active{background-color:color-mix(in srgb,var(--stm-text) 6%,transparent)}
.stm-seg button[aria-current=true]::after,#stm-scr .tabs button[aria-current=true]::after{animation:stm-grow .28s cubic-bezier(.2,.8,.2,1)}
#stm-tabs .dot:not([hidden]){animation:stm-pop .25s cubic-bezier(.3,1.5,.5,1)}
#stm-tabs button[aria-current=true] .stm-i{animation:stm-beat .3s ease}
.stm-fab{transition:transform .2s cubic-bezier(.2,.8,.2,1),opacity .2s}
html[data-stm-scrolling] .stm-fab{transform:translateY(calc(100% + 30px));opacity:0}
:is(#stm-home,#stm-entry,#stm-scr,#stm-page) img{transition:opacity .3s ease}
:is(#stm-home,#stm-entry,#stm-scr,#stm-page) img:not([data-ld]){opacity:0}
.stm-sheet.out .dim{opacity:0;transition:opacity .18s}
.stm-sheet.out .box{transform:translateY(100%);transition:transform .2s cubic-bezier(.4,0,1,1)}
.stm-sheet .box button{animation:stm-in .3s cubic-bezier(.2,.8,.2,1) backwards}
.stm-sheet .box button:nth-of-type(2){animation-delay:.03s}.stm-sheet .box button:nth-of-type(3){animation-delay:.06s}.stm-sheet .box button:nth-of-type(4){animation-delay:.09s}
#stm-top .ttl{transition:opacity .15s}
@media (prefers-reduced-motion:reduce){*,::before,::after{animation:none!important;transition:none!important}}
#stm-page .foot{display:flex;flex-wrap:wrap;justify-content:center;gap:4px 14px;padding:4px 24px 10px;color:var(--stm-muted);font-size:13px}
#stm-page .foot button{padding:4px 0;color:var(--stm-muted)}
#stm-page .msg{padding:6px 16px;color:var(--stm-muted);font-size:14px}
`);
  document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet, colors];

  // ---------- what the site told us ----------
  const news = { who: { list: [], n: 0 }, online: { list: [], n: 0 }, counts: { messages: 0, other: 0 }, me: null, at: location.pathname };
  const hear = m => {
    if (m.t === "who") news.who = m;
    else if (m.t === "online") news.online = m;
    else if (m.t === "counts") news.counts = m;
    else if (m.t === "me") news.me = m.name ? m : null;
    else if (m.t === "at") { news.at = m.path; }
    else return;
    if (built) bars();
  };
  for (const m of Object.values(window.__stmlast ?? {})) hear(m);
  addEventListener("stm:say", e => hear(e.detail));

  // ---------- going places ----------
  const go = path => {
    const done = () => window.__go?.(path);
    if (page) leave(done);
    else done();
  };
  const TABS = [["home", "/home"], ["find", null], ["messages", "/messenger"], ["activity", "/activity"], ["me", null]];
  const tabName = k => k === "find" ? w().search_t : k === "me" ? w().me_t : w()[k];
  const tabOrder = () => {
    const all = TABS.map(([k]) => k), order = set().tabOrder;
    return Array.isArray(order) && order.length === all.length && all.every(k => order.includes(k)) ? [...order] : all;
  };
  function arrangeTabs() {
    const U = window.__stmUi, order = tabOrder();
    const choose = (i, close) => {
      close(true);
      U.sheet(done => order.map((key,j) => U.row(key === "me" ? "people" : key, tabName(key), () => {
        [order[i],order[j]] = [order[j],order[i]];
        set().tabOrder = order;
        save();
        bars();
        done(true);
        arrangeTabs();
      })), w().position + " " + (i+1));
    };
    U.sheet(close => order.map((key,i) => U.row(key === "me" ? "people" : key, (i+1) + ". " + tabName(key), () => choose(i, close))), w().arrange);
  }
  const tabOf = p => /^\/(home)?$/.test(p) ? "home" : /^\/messenger/.test(p) ? "messages" : /^\/activity/.test(p) ? "activity" : /^\/(browse|search|friends)/.test(p) ? "find" : null;
  // the header names where you are
  const titleOf = (p, pg) => {
    const t = w(), T = t.ttl;
    if (pg) return { search: t.search_t, more: t.me_t, watched: t.k_watch, saved: t.k_saved, edit: t.own, news: t.whatsnew }[pg] ?? (typeof t[pg] === "string" ? t[pg] : "spaceten");
    const m = [[/^\/messenger/, "messenger"], [/^\/activity|^\/settings\/notifications/, "activity"], [/^\/browse/, "browse"], [/^\/search/, "search"], [/^\/friends/, "friends"],
      [/^\/requests/, "requests"], [/^\/profile/, "profile"], [/^\/blog\/[0-9a-f-]{36}/i, "entry_blog"], [/^\/(blog|manage_blog)/, "blog"], [/^\/create_blog|^\/edit_blog/, "create_blog"],
      [/^\/bulletin\/[0-9a-f-]{36}/i, "entry_bulletin"], [/^\/(bulletins|user_bulletins)/, "bulletins"], [/^\/create_bulletin|^\/edit_bulletin/, "create_bulletin"],
      [/^\/forum\/topic/, "entry_forum"], [/^\/forum\/(new_topic|edit_topic|reply)/, "new_topic"], [/^\/forum/, "forum"], [/^\/layouts/, "layouts"], [/^\/settings/, "settings"],
      [/^\/edit_/, "edit"], [/^\/favs/, "favs"], [/^\/blocks/, "blocks"], [/^\/invite/, "invite"], [/^\/(support|donate)/, "support"], [/^\/relationships/, "relationships"],
      [/^\/(report|report_abuse)/, "report"], [/^\/help/, "help"]].find(([r]) => r.test(p));
    return m ? T[m[1]] : "spaceten";
  };
  const ROOTS = /^\/(home|messenger|activity|browse)?\/?$/;

  // ---------- our pages ----------
  // a page sits right where the site's content is. it gets its own history step, so swiping back closes it
  let page = null, pageArg = null;
  const host = () => document.getElementById("stm-page");
  function open(name, arg) {
    const fresh = page === null;
    page = name;
    pageArg = arg;
    document.documentElement.setAttribute("data-stm-page", name);
    if (fresh && !history.state?.stm) history.pushState({ ...(history.state ?? {}), stm: 1 }, "");
    render();
    scrollTo(0, 0);
    bars();
  }
  function hide() {
    page = null;
    document.documentElement.removeAttribute("data-stm-page");
    host()?.replaceChildren();
    bars();
  }
  // leave the page the way you came: back through its history step
  function leave(then) {
    if (!page) return then?.();
    if (!history.state?.stm) { hide(); return then?.(); }
    let left = false;
    const out = () => {
      if (left) return;
      left = true;
      hide();
      setTimeout(() => then?.(), 0);
    };
    addEventListener("popstate", out, { once: true });
    setTimeout(out, 400);
    history.back();
  }
  addEventListener("popstate", () => {
    if (page && !history.state?.stm) hide();
    else if (!page && history.state?.stm) open("more");
  });
  const sub = name => {
    page = name;
    pageArg = null;
    document.documentElement.setAttribute("data-stm-page", name);
    render();
    scrollTo(0, 0);
    bars();
  };

  // a theme of your own: a fresh one starts from the colors you have now
  function edit(x) {
    const c = current();
    pageArg = x ? { ...x } : { id: "my-" + Date.now().toString(36), name: "", ...Object.fromEntries(KEYS.map(k => [k, c[k]])) };
    page = "edit";
    document.documentElement.setAttribute("data-stm-page", "edit");
    render();
    scrollTo(0, 0);
    bars();
  }

  const sw = (on, f) => el("button", { class: "sw", role: "switch", "aria-checked": String(!!on), onclick: e => { const v = e.currentTarget.getAttribute("aria-checked") !== "true"; e.currentTarget.setAttribute("aria-checked", String(v)); f(v); } });
  const val = v => el("span", { class: "val" }, v, icon("right"));
  const row = (k, title, sub_, after, click) => el(click ? "button" : "div", { class: "row", onclick: click }, k && icon(k), el("div", { class: "s" }, title, sub_ && el("small", {}, sub_)), after ?? (click && icon("right")));
  // the header's back arrow does this now; the row stays for old layouts that look for it
  const backRow = to => el("button", { class: "row brow", style: "border-top:0;min-height:40px", onclick: () => sub(to) }, icon("back"), el("div", { class: "s" }, w().back));
  const PARENT = { themes: "more", plugins: "more", general: "more", about: "more", watched: "more", saved: "more", edit: "themes" };

  function render() {
    const h = host();
    if (!h) return;
    const f = PAGES[page];
    h.replaceChildren(...(f ? [f()].flat().filter(x => x && x.nodeType) : []));
  }

  const PAGES = {
    more() {
      const t = w(), me = news.me ?? (H ? { name: H.prof?.display_name || H.nick, path: "/profile/" + encodeURIComponent(H.nick) } : null), on = Object.keys(S.plugins ?? {}).length;
      const all = (S.index?.plugins ?? []).filter(p => !NOPE.has(p.id)).length;
      const pr = H?.prof, name = pr?.display_name || me?.name || t.login;
      const nums = pr ? `${pr.friend_count ?? 0} ${many(pr.friend_count ?? 0, t.h_friends)} · ${pr.views_count ?? 0} ${many(pr.views_count ?? 0, t.h_views)}` : me ? t.me : "";
      const uid = H?.id, nick = H?.nick ?? me?.path?.split("/").pop();
      return [
        el("div", { class: "me" },
          el("button", { onclick: () => go(me?.path || "/login") }, pr ? media(pr.avatar_id, name, 64) : face(me?.image, name, 64)),
          el("button", { class: "s", onclick: () => go(me?.path || "/login") }, el("b", {}, name), nums && el("small", {}, nums)),
          me && el("button", { class: "stm-btn o", onclick: () => go("/edit_profile") }, t.me_edit)),
        me && H && window.__stmUi && el("button", { class: "stline", onclick: () => status() },
          el("span", {}, [pr?.status, pr?.mood && `${t.s_mood}: ${pr.mood}`].filter(Boolean).join(" · ") || t.s_add), icon("edit")),
        me && el("div", { class: "grp" },
          row("blog", t.blog, null, null, () => go(uid ? "/blog/user/" + uid : "/manage_blog")),
          row("bulletins", t.bulletins, null, null, () => go(uid ? "/bulletins/user/" + uid : "/bulletins")),
          row("forum", t.me_topics, null, null, () => go("/forum/my_topics")),
          row("friends", t.me_friends, null, null, () => go(nick ? "/friends/" + encodeURIComponent(nick) : "/friends")),
          row("layouts", t.layouts, null, null, () => go("/layouts/mine")),
          row("favs", t.favs, null, null, () => go("/favs")),
          window.__stmKeep && row("bell", t.k_watch, null, val((n => n ? el("span", { class: "new" }, "+" + n) : String(window.__stmKeep.list().length || ""))(window.__stmKeep.fresh())), () => sub("watched")),
          window.__stmKeep && row("save", t.k_saved, null, val(String(window.__stmKeep.savedList().length || "")), () => sub("saved"))),
        el("div", { class: "grp" },
          row("brush", t.themes, null, val(loc(current().name)), () => sub("themes")),
          row("plug", t.plugins, null, val(on ? String(on) : ""), () => sub("plugins")),
          row("gear", t.general, null, null, () => sub("general")),
          me && row("account", t.me_account, null, null, () => go("/settings")),
          row("info", t.about, null, val(S.bundle?.version ?? ""), () => sub("about"))),
        el("div", { class: "grp" },
          row("help", t.help, null, null, () => go("/help")),
          row("support", t.support, null, null, () => go("/support")),
          me && row("logout", t.logout, null, null, () => { leave(() => { location.href = "/logout"; }); })),
        // the site's footer is hidden on the phone, its links live here
        el("div", { class: "foot" }, ...t.sitelinks.map(([k, p]) => el("button", { onclick: () => go(p) }, k))),
      ];
    },

    themes() {
      const t = w(), id = themeId();
      const kind = pageArg ?? "all";
      const list = themes().filter(x => kind === "all" || (kind === "mine" ? x.id.startsWith("my-") : kind === "dark" ? (x.dark ?? lum(x.bg) < 0.5) : !(x.dark ?? lum(x.bg) < 0.5)));
      const pal = x => el("span", { class: "pal" }, KEYS.map(k => el("i", { style: "background:" + x[k] })));
      return [
        backRow("more"), el("h1", {}, t.themes),
        el("div", { class: "chips" }, ["all", "dark", "light", "mine"].map(k => el("button", { "aria-pressed": String(k === kind), onclick: () => { pageArg = k; render(); } }, t[k]))),
        el("div", { class: "grp" }, list.map(x => el("button", {
          class: "row", onclick: () => { set().theme = x.id; save(); paint(); render(); },
        }, pal(x), el("div", { class: "s" }, loc(x.name), el("small", {}, x.id.startsWith("my-") ? t.mine : `${t.by} ${x.author || "fucksynth"}`)),
        x.id === id ? el("span", { class: "tick" }, "✓") : x.id.startsWith("my-") ? el("span", { class: "btn", onclick: e => { e.stopPropagation(); edit(x); } }, "✎") : null))),
        el("div", { class: "grp" }, row("brush", t.own, t.own2, null, () => edit(null))),
      ];
    },

    edit() {
      const t = w(), x = pageArg;
      const box = el("input", { value: x.name, maxLength: 40, oninput: e => { x.name = e.target.value; } });
      const live = () => paint({ ...x, dark: lum(x.bg) < 0.5 });
      return [
        el("button", { class: "row", style: "border-top:0;min-height:40px", onclick: () => { paint(); sub("themes"); } }, icon("back"), el("div", { class: "s" }, w().back)),
        el("h1", {}, x.id.startsWith("my-") && (set().own ?? []).some(o => o.id === x.id) ? x.name : t.newtheme),
        el("div", { class: "field" }, el("span", {}, t.name), box),
        el("div", { class: "grp" }, el("div", { class: "colors" }, KEYS.map(k => el("label", {},
          el("input", { type: "color", value: x[k], oninput: e => { x[k] = e.target.value.toLowerCase(); live(); } }), k)))),
        el("div", { class: "acts" },
          el("button", { class: "btn fill", onclick: () => {
            const own = (set().own ?? []).filter(o => o.id !== x.id);
            own.push({ id: x.id, name: (x.name || t.own).trim().slice(0, 40), ...Object.fromEntries(KEYS.map(k => [k, x[k]])), dark: lum(x.bg) < 0.5 });
            set().own = own;
            set().theme = x.id;
            save(); paint(); sub("themes");
          } }, t.save),
          (set().own ?? []).some(o => o.id === x.id) && el("button", { class: "btn", onclick: () => {
            set().own = (set().own ?? []).filter(o => o.id !== x.id);
            if (set().theme === x.id) delete set().theme;
            save(); paint(); sub("themes");
          } }, t.del)),
      ];
    },

    plugins() {
      const t = w(), q = (pageArg?.q ?? "").toLowerCase(), tag = pageArg?.tag ?? "";
      const all = (S.index?.plugins ?? []).filter(p => !NOPE.has(p.id));
      const tags = [...new Set(all.flatMap(p => p.tags?.[lang()] ?? p.tags?.en ?? []))].slice(0, 6);
      const on = S.plugins ?? {}, busy = S.busy ?? {};
      const list = all.filter(p => (!tag || (tag === "_on" ? on[p.id] : (p.tags?.[lang()] ?? p.tags?.en ?? []).includes(tag)))
        && (!q || (loc(p.name) + " " + loc(p.about)).toLowerCase().includes(q)));
      const field = el("input", { type: "search", placeholder: t.findplugin, value: pageArg?.q ?? "", oninput: e => { pageArg = { ...pageArg, q: e.target.value }; list2(); } });
      const box = el("div", { class: "grp" });
      const list2 = () => {
        const q2 = (pageArg?.q ?? "").toLowerCase();
        const l = list.filter(p => !q2 || (loc(p.name) + " " + loc(p.about) + " " + loc(p.more)).toLowerCase().includes(q2));
        box.replaceChildren(...(l.length ? l : [null]).map(p => p ? el("div", { class: "row plg" },
          el("div", { class: "s" }, el("b", {}, loc(p.name)), el("small", {}, loc(p.about)),
            el("div", { class: "by" }, [p.author || "fucksynth", p.version].filter(Boolean).join(" · ")),
            busy[p.id] === "failed" && el("div", { class: "err" }, t.failed)),
          busy[p.id] === "loading" ? el("span", { class: "btn" }, t.loading)
            : on[p.id] ? sw(true, v => plugin(p.id, v))
            : el("button", { class: "btn", onclick: () => plugin(p.id, true) }, t.install))
          : el("div", { class: "msg" }, t.nothing)));
      };
      list2();
      return [
        backRow("more"), el("h1", {}, t.plugins),
        el("div", { class: "field" }, icon("find"), field),
        el("div", { class: "chips" }, [["", t.all], ["_on", t.installed], ...tags.map(x => [x, x])].map(([k, n]) => el("button", { "aria-pressed": String(k === tag), onclick: () => { pageArg = { ...pageArg, tag: k }; render(); } }, n))),
        box,
      ];
    },

    general() {
      const t = w(), s = set(), B = window.__stmBackup;
      const n = k => sw(notify(k), v => {
        s.notify = { ...s.notify, [k]: v };
        save();
        if (v && S.perm !== "granted") say({ t: "ask" });
      });
      return [
        backRow("more"), el("h1", {}, t.general),
        el("div", { class: "grp" }, row(null, t.lang, null, el("div", { class: "seg", style: "margin:0" }, ["ru", "en"].map(l => el("button", {
          "aria-pressed": String(lang() === l), onclick: () => { s.lang = l; save(); window.__sttr_set?.(l); render(); bars(); },
        }, l === "ru" ? "русский" : "english"))))),
        el("div", { class: "grp" },
          row(null, t.arrange, null, null, arrangeTabs),
          row(null, t.friends, t.friends2, sw(s.friends !== false, v => { s.friends = v; st.friends = v; save(); if (v) st.friendsNow?.(); bars(); })),
          row(null, t.keepup, t.keepup2, sw(s.keepup !== false, v => { s.keepup = v; st.keepup = v; save(); })),
          row(null, t.p_phone, t.p_phone2, sw(s.profiles !== "site", v => { s.profiles = v ? "phone" : "site"; save(); }))),
        el("div", { class: "gt", style: "padding:4px 16px" }, t.notif),
        S.perm === "denied" && el("div", { class: "grp" }, row(null, t.n_off, null, el("button", { class: "btn", onclick: () => say({ t: "open", url: "app-settings:" }) }, t.n_open))),
        S.perm === "unknown" && el("div", { class: "grp" }, row(null, t.n_ask, null, el("button", { class: "btn fill", onclick: () => say({ t: "ask" }) }, t.n_ask))),
        el("div", { class: "grp" },
          row(null, t.n_messages, null, n("messages")),
          row(null, t.n_activity, null, n("activity")),
          row(null, t.n_follow, null, n("follow")),
          row(null, t.n_bg, t.n_bg2, n("background"))),
        S.bg === false && el("p", { class: "note" }, t.n_nobg),
        B && el("div", { class: "gt", style: "padding:4px 16px" }, t.b_title),
        B && el("div", { class: "grp" }, row(null, t.b_out, null, null, () => B.out()), row(null, t.b_in, null, null, () => B.pick())),
        B && el("p", { class: "note" }, t.b_note),
      ];
    },

    about() {
      const t = w(), u = S.update ?? {}, b = S.bundle ?? {};
      const status = u.status && t["st_" + u.status];
      const notes = b.changes?.[b.version]?.[lang()] ?? b.changes?.[b.version]?.en ?? [];
      return [
        backRow("more"), el("h1", {}, t.about),
        el("div", { class: "grp" },
          el("div", { class: "ver" }, t.shell, el("span", {}, S.shell)),
          el("div", { class: "ver" }, t.bundle, el("span", {}, b.version ?? "")),
          el("div", { class: "ver" }, t.extras, el("span", {}, "github · " + (S.index?.rev ? new Date(S.index.rev * 1000).toLocaleDateString(lang()) : ""))),
          status && el("div", { class: "state" + (["failed", "shell", "ready"].includes(u.status) ? " warn" : "") }, status + (u.next && u.status !== "fresh" ? ` (${u.next})` : "")),
          el("div", { class: "acts" },
            el("button", { class: "btn", disabled: u.status === "checking", onclick: () => say({ t: "update" }) }, t.check),
            u.status === "ready" && el("button", { class: "btn fill", onclick: () => say({ t: "apply" }) }, t.apply))),
        S.app && S.app !== S.shell && el("div", { class: "newapp" }, el("b", {}, `${t.newapp} ${S.app}`), el("small", {}, t.newapp2),
          el("div", { class: "acts" },
            el("button", { class: "btn fill", onclick: () => say({ t: "open", url: LINKS.altstore }) }, t.altstore),
            el("button", { class: "btn", onclick: () => say({ t: "open", url: LINKS.sidestore }) }, t.sidestore),
            el("button", { class: "btn", onclick: () => say({ t: "open", url: LINKS.releases }) }, t.page))),
        notes.length && el("div", { class: "grp" }, el("div", { class: "gt" }, `${t.whatsnew} · ${b.version}`), el("ul", { class: "log" }, notes.map(x => el("li", {}, x)))),
        el("div", { class: "grp" },
          row(null, t.report, t.report2, null, () => say({ t: "report" })),
          row(null, t.github, null, null, () => say({ t: "open", url: LINKS.github })),
          row(null, t.channel, null, null, () => say({ t: "open", url: LINKS.channel })),
          row(null, t.donate, null, null, () => say({ t: "open", url: LINKS.donate }))),
      ];
    },

    news() {
      const t = w(), b = S.bundle ?? {};
      const notes = b.changes?.[b.version]?.[lang()] ?? b.changes?.[b.version]?.en ?? [];
      return [
        el("h1", {}, `${t.whatsnew} · ${b.version}`),
        el("div", { class: "grp" }, el("ul", { class: "log" }, notes.map(x => el("li", {}, x)))),
        el("button", { class: "btn fill big", onclick: () => { set().seen = b.version; save(); leave(); } }, t.ok),
      ];
    },

    hello() {
      const t = w(), s = set();
      return el("div", { class: "hello" },
        el("img", { src: ICON, alt: "" }),
        el("h1", {}, t.hi), el("p", {}, t.hi1), el("p", {}, t.hi2),
        el("div", { class: "seg" }, ["ru", "en"].map(l => el("button", {
          "aria-pressed": String(lang() === l), onclick: () => { s.lang = l; save(); window.__sttr_set?.(l); render(); bars(); },
        }, l === "ru" ? "русский" : "english"))),
        S.perm === "unknown" && el("button", { class: "btn", style: "margin:16px auto 0", onclick: () => say({ t: "ask" }) }, t.n_ask),
        el("div", { class: "bug" }, t.hibug + " ", el("a", { href: "#", onclick: e => { e.preventDefault(); say({ t: "open", url: LINKS.bugs }); } }, "t.me/fucksynth")),
        el("button", { class: "btn fill big", onclick: () => { s.hello = true; s.seen = S.bundle?.version; save(); leave(); } }, t.next));
    },

    watched() {
      const t = w(), kp = window.__stmKeep, list = kp?.list() ?? [];
      return [backRow("more"), el("h1", {}, t.k_watch), el("div", { class: "note" }, t.k_watch2),
        list.length ? el("div", { class: "grp" }, list.map(x => {
          const n = Math.max(0, (x.now ?? 0) - (x.n ?? 0));
          return el("button", { class: "row", onclick: () => go(kp.pathOf(x)) }, icon(x.kind === "forum" ? "forum" : x.kind === "blog" ? "blog" : "bulletins"),
            el("div", { class: "s" }, x.title || "…", el("small", {}, `${x.who} · ${x.now ?? 0} ${many(x.now ?? 0, t.k_rep)}`)),
            n ? el("span", { class: "new" }, "+" + n) : icon("right"));
        })) : el("div", { class: "note" }, t.k_none)];
    },
    saved() {
      const t = w(), kp = window.__stmKeep, list = kp?.savedList() ?? [];
      return [backRow("more"), el("h1", {}, t.k_saved), el("div", { class: "note" }, t.k_saved2),
        list.length ? el("div", { class: "grp" }, list.map(x => el("button", { class: "row", onclick: () => go(kp.pathOf({ id: x.e.id, kind: x.e.kind })) }, icon("save"),
          el("div", { class: "s" }, x.e.title || (x.e.body || "").slice(0, 60) || "…", el("small", {}, `${x.e.display_name || x.e.username} · ${ago(x.e.created_at)}`)), icon("right"))))
          : el("div", { class: "note" }, t.k_none2)];
    },
    search() {
      const t = w();
      const box = el("input", { type: "search", placeholder: t.search, enterkeyhint: "search", autocomplete: "off", oninput: e => { const q = e.target.value.trim(); q ? hunt(q) : browse(); } });
      const out = el("div", {});
      found = out;
      setTimeout(browse);
      return [el("div", { class: "field", style: "margin-top:10px" }, icon("find"), box), out];
    },
  };

  // ---------- search: people by name, and your chats by text ----------
  let found = null, asked = 0, convs = null, convsAt = 0;
  const mark = (text, q) => {
    const i = text.toLowerCase().indexOf(q.toLowerCase());
    if (i < 0) return text;
    const from = Math.max(0, i - 24);
    return [from ? "…" : "", text.slice(from, i), el("mark", {}, text.slice(i, i + q.length)), text.slice(i + q.length, i + q.length + 60)];
  };
  // nothing typed yet: who's around
  let pview = "online";
  const PEOPLE = {};
  async function browse() {
    const turn = ++asked, t = w();
    if (!found) return;
    const chips = el("div", { class: "chips" }, [["online", t.s_online], ["new", t.s_new], ["all", t.s_all]].map(([k, n]) =>
      el("button", { "aria-current": String(k === pview), onclick: () => { pview = k; browse(); } }, n)));
    const draw = list => found.replaceChildren(chips, ...(list ? list.length ? list.map(p => el("button", { class: "hit", onclick: () => go("/profile/" + encodeURIComponent(p.username)) },
      el("span", { class: "pic" + (p.online ? " on" : "") }, media(p.avatar_id, p.display_name || p.username, 46)),
      el("div", { class: "s" }, el("b", {}, p.display_name || p.username), el("small", {}, p.status || "@" + p.username)), icon("right")))
      : [el("div", { class: "msg" }, t.nothing)] : [el("div", { class: "msg" }, t.typing)]));
    draw(PEOPLE[pview]);
    try {
      const list = await st.get("/people?" + new URLSearchParams({ view: pview, limit: 40 }));
      PEOPLE[pview] = Array.isArray(list) ? list.filter(p => p.id !== H?.id) : [];
    } catch { PEOPLE[pview] ??= []; }
    if (turn === asked) draw(PEOPLE[pview]);
  }
  async function hunt(q) {
    const turn = ++asked, t = w();
    if (!found) return;
    if (q.length < 2) return found.replaceChildren(q ? el("div", { class: "msg" }, t.short) : "");
    found.replaceChildren(el("div", { class: "msg" }, t.typing));
    await new Promise(r => setTimeout(r, 300));
    if (turn !== asked) return;
    let people = [];
    try { people = await st.get("/people?" + new URLSearchParams({ q, limit: 12 })); } catch {}
    if (turn !== asked) return;
    const hits = [];
    const show = () => {
      if (turn !== asked || !found) return;
      found.replaceChildren(
        el("div", { class: "gt" }, t.people_h),
        ...(Array.isArray(people) && people.length ? people.map(p => el("button", { class: "hit", onclick: () => go("/profile/" + encodeURIComponent(p.username)) },
          media(p.avatar_id, p.display_name || p.username), el("div", { class: "s" }, el("b", {}, p.display_name || p.username), el("small", {}, "@" + p.username))))
          : [el("div", { class: "msg" }, t.nothing)]),
        el("div", { class: "gt" }, t.chats_h),
        ...(hits.length ? hits.map(([c, m]) => el("button", { class: "hit", onclick: () => go("/messenger/" + c.id) },
          media(c.avatar_id, c.display_name || c.username), el("div", { class: "s" }, el("b", {}, c.display_name || c.username), el("small", {}, mark(m.body, q)))))
          : [el("div", { class: "msg" }, t.nothing)]));
    };
    show();
    // the chat list barely changes while you type
    if (!convs || Date.now() - convsAt > 60000) {
      try { convs = (await st.get("/chat/conversations")).slice(0, 60); convsAt = Date.now(); } catch { convs = []; }
    }
    let next = 0;
    const one = async () => {
      while (next < convs.length && turn === asked) {
        const c = convs[next++];
        try {
          const d = await st.get("/chat/conversations/" + c.id + "/messages?" + new URLSearchParams({ q }));
          for (const m of (d.messages ?? []).filter(m => !m.deleted_at && m.body).slice(-2).reverse()) hits.push([c, m]);
          show();
        } catch {}
      }
    };
    await Promise.all([one(), one(), one()]);
  }

  function plugin(id, on) {
    if (on) {
      S.busy = { ...S.busy, [id]: "loading" };
      say({ t: "plugin", do: "on", id });
    } else {
      st.off(id);
      const p = { ...S.plugins };
      delete p[id];
      S.plugins = p;
      say({ t: "plugin", do: "off", id });
    }
    if (page === "plugins") render();
  }

  // ---------- the bars ----------
  function build() {
    if (built || !document.body) return;
    built = true;
    const t = w();
    newsBox = el("button", { class: "news", hidden: true, onclick: () => go(news.who.n === 1 && news.who.list[0]?.path || "/messenger") });
    top_ = el("div", { id: "stm-top" },
      el("div", { class: "bar" },
        el("button", { class: "ib back", "aria-label": t.back, onclick: () => PARENT[page] ? sub(PARENT[page]) : page ? leave() : window.__nav?.(-1) }, icon("back")),
        el("div", { class: "ttl" }),
        el("button", { class: "ib m find", "aria-label": t.search_t, onclick: () => open("search") }, icon("find")),
        el("button", { class: "ib m again", "aria-label": t.reload, onclick: () => page ? render() : location.pathname === "/home" || location.pathname === "/" ? homeLoad(true) : window.__nav?.(0) }, icon("again"))),
      newsBox);
    tabs = el("nav", { id: "stm-tabs" }, TABS.map(([k, p]) => el("button", {
      "data-k": k,
      "aria-label": k === "find" ? t.search_t : k === "me" ? t.me_t : t[k],
      onclick: () => {
        if (!p) {
          const want = k === "find" ? "search" : "more";
          return page === want ? scrollTo({ top: 0, behavior: "smooth" }) : page ? (want === "search" ? open("search") : sub("more")) : open(want);
        }
        if (page) return leave(() => { if (location.pathname !== p) window.__go?.(p); });
        if (location.pathname === p) return scrollTo({ top: 0, behavior: "smooth" });
        window.__go?.(p);
      },
    }, k === "me" ? el("span", { class: "me" }, face("", "?", 28)) : icon(k), el("span", { class: "dot", hidden: true }))));
    document.body.append(el("button", { class: "stm-fab", "aria-label": t.c_title, onclick: () => create() }, icon("plus")));
    friends = el("div", { id: "stm-friends", hidden: true });
    homeBox = el("div", { id: "stm-home" });
    document.body.append(top_, tabs, el("div", { id: "stm-page" }));
    const root = document.getElementById("root");
    root ? root.before(friends, homeBox) : document.body.prepend(friends, homeBox);
    // the bar on top grows when "who wrote" shows up, the page moves down with it
    new ResizeObserver(() => document.documentElement.style.setProperty("--stm-top", top_.offsetHeight + "px")).observe(top_);
    bars();
    if (!set().hello) open("hello");
    else if (S.bundle?.version && set().seen !== S.bundle.version) {
      if ((S.bundle.changes?.[S.bundle.version]?.[lang()] ?? []).length) open("news");
      else { set().seen = S.bundle.version; save(); }
    }
    // who you are, for every screen of ours (not just the home)
    if (!H) homeLoad();
    say({ t: "ready", v: S.bundle?.version });
  }

  function bars() {
    if (!built) return;
    // the address bar is the truth: a missed "at" must never leave the home (or a tab) showing over another page
    const t = w(), path = location.pathname, here = page ? (page === "search" ? "find" : "me") : tabOf(path);
    const order = tabOrder();
    for (const b of tabs.children) {
      const k = b.dataset.k;
      b.style.order = order.indexOf(k);
      b.setAttribute("aria-current", String(k === here));
      const n = k === "messages" ? news.counts.messages : k === "activity" ? news.counts.other : k === "me" ? window.__stmKeep?.fresh() ?? 0 : 0;
      const dot = b.querySelector(".dot");
      dot.hidden = !n;
      dot.textContent = n > 99 ? "99+" : String(n);
    }
    // your face on the last tab
    const av = H?.prof?.avatar_id, meKey = (av || "") + (news.me ? news.me.name + (news.me.image ?? "").length : H?.nick ?? "");
    const meBox = tabs.querySelector(".me");
    if (meBox && meBox.dataset.key !== meKey) { meBox.dataset.key = meKey; meBox.replaceChildren(av ? media(av, H.nick, 28) : face(news.me?.image, news.me?.name || H?.nick || "?", 28)); }
    // the header: the section's name, a back arrow where there's somewhere to go back to
    const home_ = !page && /^\/(home)?\/?$/.test(path);
    const ttl = top_.querySelector(".ttl");
    const tkey = home_ ? "logo" : titleOf(path, page);
    if (ttl.dataset.k !== tkey) {
      ttl.dataset.k = tkey;
      ttl.replaceChildren(home_ ? el("span", { class: "logo" }, "space", el("i", {}, "ten")) : tkey);
    }
    top_.querySelector(".back").hidden = page ? !PARENT[page] && page !== "news" : ROOTS.test(path);
    top_.querySelector(".find").hidden = !home_;
    top_.querySelector(".again").hidden = home_ || !!page;
    // who wrote: not when you're in the messenger already
    const who = news.who, show = who.n > 0 && !/^\/messenger/.test(path) && page !== "hello";
    newsBox.hidden = !show;
    if (show) {
      const names = who.list.map(x => x.name), rest = Math.max(0, who.n - names.length);
      const text = names.length === 1 ? (rest ? `${names[0]} ${t.andmore} ${rest}` : names[0])
        : rest ? `${names[0]}, ${names[1]} ${t.andmore} ${rest}` : `${names[0]} ${t.and} ${names[1]}`;
      newsBox.replaceChildren(el("span", { class: "faces" }, who.list.map(x => face(x.image, x.name, 26))),
        el("span", { class: "t" }, el("b", {}, text), " ", who.n > 1 ? t.wroteN : t.wrote1), icon("right"));
    }
    homeView(/^\/(home)?$/.test(path) && !page);
    // friends online, on the home page only
    const on = news.online, home = /^\/(home)?$/.test(path) && !page && set().friends !== false && on.list.length > 0;
    friends.hidden = !home;
    if (home) {
      friends.replaceChildren(el("span", { class: "lbl" }, `${t.online}: ${on.n}`), ...on.list.map(p => el("button", { onclick: () => go(p.path) },
        el("span", { class: "pic" }, face(p.image, p.name, 44)), el("span", {}, p.name))));
    }
  }

  // ---------- home: you on top, what needs you, what's new ----------
  // all of it comes from the site's own api, the site's home stays underneath for when we can't (logged out, api down)
  const api = async (path, method = "GET") => {
    const r = await fetch("/api/v1" + path, method === "GET" ? { credentials: "same-origin", cache: "no-store" }
      : { method, credentials: "same-origin", headers: { "X-SpaceTen-Request": "1" } });
    if (!r.ok) throw Error(r.status);
    return method === "GET" ? r.json() : null;
  };
  const many = (n, forms) => {
    if (lang() !== "ru") return forms[n === 1 ? 0 : 1];
    const a = n % 10, b = n % 100;
    return forms[a === 1 && b !== 11 ? 0 : a >= 2 && a <= 4 && (b < 12 || b > 14) ? 1 : 2];
  };
  const ago = iso => {
    const t = w(), m = Math.max(0, (Date.now() - Date.parse(iso)) / 60000);
    return m < 1 ? t.h_now : m < 60 ? `${Math.floor(m)} ${t.h_min}` : m < 1440 ? `${Math.floor(m / 60)} ${t.h_hour}` : `${Math.floor(m / 1440)} ${t.h_day}`;
  };
  // ---------- home: a feed, like a social app should have ----------
  // friends / all / blogs / forum, straight from the site's api. the site's own home stays underneath for when we can't
  const SRC = {
    friends: [["bulletin", "&friends_only=true"], ["blog", "&subscribed_only=true"]],
    all: [["bulletin", ""], ["blog", ""], ["forum", ""]],
    blog: [["blog", ""]],
    forum: [["forum", ""]],
  };
  const pathOf = e => e.kind === "blog" ? "/blog/" + e.id : e.kind === "forum" ? "/forum/topic/" + e.id : "/bulletin/" + e.id;
  let H = null, hAt = 0, hBusy = false, hKey = "", feedBox = null, hObs = null;
  try { H = JSON.parse(sessionStorage.getItem("stm-home2") || "null"); } catch {}
  // no friends yet: start on everything, an empty "friends" is a sad first screen
  const feedTab = () => SRC[set().feed] ? set().feed : (H?.prof?.friend_count ?? 0) > 0 ? "friends" : "all";
  const keep = () => { try { sessionStorage.setItem("stm-home2", JSON.stringify(H)); } catch {} };
  // who you are and what's waiting for you: once on the way in, then every 30 s at most
  async function homeLoad(force) {
    if (hBusy) return;
    hBusy = true;
    try {
      const me = await api("/auth/me");
      const id = me.id ?? me.user?.id, nick = me.username ?? me.user?.username;
      if (!id || !nick) throw Error("me");
      const safe = p => p.catch(() => null);
      const [prof, req] = await Promise.all([safe(api("/people/" + encodeURIComponent(nick))), safe(api("/me/requests?direction=incoming&page=1"))]);
      const old = H?.id === id ? H : null;
      H = { id, nick, prof: prof ?? old?.prof ?? { username: nick, display_name: me.display_name ?? nick }, req: req?.items ?? [], reqN: req?.total ?? req?.items?.length ?? 0,
        feeds: old?.feeds ?? {}, hidden: old?.hidden ?? [] };
      hAt = Date.now();
      if (force) H.feeds = {};
      keep();
    } catch {
      // logged out or the api said no: give the page back to the site
      H = null;
    } finally {
      hBusy = false;
    }
    if (built) bars();
    if (H) feed(feedTab(), false);
  }
  // one page more of a feed: the next page of every source, merged by time
  async function feed(tab, more) {
    if (!H) return;
    const f = H.feeds[tab] ??= { items: [], page: 0, more: true, busy: false, at: 0 };
    if (f.busy || (more && !f.more)) return;
    if (!more && f.items.length && Date.now() - f.at < 30000) return drawFeed();
    f.busy = true;
    f.fail = false;
    drawFeed();
    const pg = more ? f.page + 1 : 1;
    try {
      const got = await Promise.all(SRC[tab].map(([k, q]) => api(`/entries?kind=${k}&compact=true&page=${pg}${q}`).catch(() => null)));
      if (got.every(x => !x)) throw Error("feed");
      const list = got.flat().filter(Boolean).filter(e => tab !== "friends" || e.author_id !== H.id);
      const seen = new Set(more ? f.items.map(e => e.id) : []);
      const items = (more ? f.items : []).concat(list.filter(e => !seen.has(e.id)));
      items.sort((a, b) => (b.pinned_until && Date.parse(b.pinned_until) > Date.now()) - (a.pinned_until && Date.parse(a.pinned_until) > Date.now()) || Date.parse(b.created_at) - Date.parse(a.created_at));
      f.items = items.slice(0, 200);
      f.page = pg;
      f.more = got.some(x => Array.isArray(x) && x.length >= 20);
      f.at = Date.now();
    } catch {
      f.fail = true;
    }
    f.busy = false;
    keep();
    if (feedTab() === tab) drawFeed();
  }
  async function answer(who, yes, btn) {
    btn.disabled = true;
    try {
      await api("/me/friends/" + encodeURIComponent(who), yes ? "PUT" : "DELETE");
      H.req = H.req.filter(r => r.id !== who);
      H.reqN = Math.max(0, H.reqN - 1);
      hKey = "";
      bars();
    } catch {
      btn.disabled = false;
      alert(w().h_fail);
    }
  }
  // one post in a feed: face on the left, the rest on the right
  const postRow = e => {
    const t = w(), who = e.display_name || e.username, prof = "/profile/" + encodeURIComponent(e.username);
    const where = e.kind === "forum" ? (e.category_name || t.f_forum) : e.kind === "blog" ? t.k_blog : t.c_bull;
    const pic = (e.media ?? []).find(id => /^[0-9a-f-]{36}$/i.test(id));
    const mine = e.my_marks?.includes("like");
    return el("button", { class: "post", onclick: () => go(pathOf(e)) },
      el("span", { class: "l", "data-stm-person": e.username, onclick: ev => { ev.stopPropagation(); go(prof); } }, media(e.avatar_id, who, 40)),
      el("span", { class: "r" },
        el("span", { class: "h" }, el("b", {}, who), el("span", {}, `· ${where.replace(/ · $/, "")} · ${ago(e.created_at)}`)),
        e.title ? el("span", { class: "ti" }, e.title) : null,
        (tx => tx ? el("span", { class: "tx" }, tx) : null)((e.preview || "").startsWith(e.title || "\u0000") ? e.preview.slice(e.title.length).replace(/^[\s.…]+/, "") : e.preview),
        pic ? el("img", { class: "pic", src: "/api/v1/media/" + pic, alt: "", loading: "lazy" }) : null,
        el("span", { class: "acts" },
          el("span", {}, icon("reply"), String(e.comment_count ?? 0)),
          e.likes ? el("span", { class: mine ? "on" : "" }, icon("activity"), String(e.likes)) : null,
          (window.__stmWatch?.has?.(e.id)) ? el("span", { class: "on" }, icon("bell")) : null)));
  };
  function drawFeed() {
    if (!feedBox || !H) return;
    const t = w(), tab = feedTab(), f = H.feeds[tab];
    const kids = [];
    if (f?.items.length) kids.push(...f.items.map(postRow));
    if (!f || (f.busy && !f.items.length)) kids.push(el("div", { class: "tail" }, t.f_wait));
    else if (f.fail && !f.items.length) kids.push(el("div", { class: "empty" }, t.f_fail));
    else if (!f.items.length) kids.push(el("div", { class: "empty" }, tab === "friends" ? t.f_nofriends : t.nothing,
      tab === "friends" ? el("div", {}, el("button", { class: "stm-btn", onclick: () => { set().feed = "all"; save(); hKey = ""; bars(); } }, t.f_seeall)) : null));
    else kids.push(el("div", { class: "tail" }, f.busy ? t.f_wait : f.more ? "" : "·"));
    feedBox.replaceChildren(...kids);
    // the end of the list loads the next page by itself
    const tail = feedBox.lastElementChild;
    hObs?.disconnect();
    if (tail && f?.more && f.items.length) {
      hObs = new IntersectionObserver(es => { if (es.some(x => x.isIntersecting)) feed(tab, true); }, { rootMargin: "600px" });
      hObs.observe(tail);
    }
  }
  function drawHome() {
    if (!H) return;
    const t = w(), tab = feedTab();
    const kids = [el("div", { class: "stm-seg" }, [["friends", t.f_friends], ["all", t.f_all], ["blog", t.f_blog], ["forum", t.f_forum]].map(([k, n]) =>
      el("button", { "aria-current": String(k === tab), onclick: () => { if (k === tab) return scrollTo({ top: 0, behavior: "smooth" }); set().feed = k; save(); hKey = ""; bars(); scrollTo(0, 0); } }, n)))];
    // a friend request: one thin line, accept right there
    const r = H.req.find(x => !H.hidden.includes(x.id));
    if (r) {
      const who = r.display_name || r.username;
      kids.push(el("div", { class: "req" },
        el("button", { onclick: () => go("/profile/" + encodeURIComponent(r.username)) }, media(r.avatar_id, who, 34)),
        el("button", { class: "s", onclick: () => go("/requests") }, el("b", {}, who), " ", el("span", {}, t.h_wants), H.reqN > 1 ? el("span", {}, ` · ${t.h_and} ${H.reqN - 1}`) : null),
        el("button", { class: "stm-btn", onclick: e => answer(r.id, true, e.currentTarget) }, t.h_accept),
        el("button", { class: "x", "aria-label": t.h_decline, onclick: e => answer(r.id, false, e.currentTarget) }, icon("close"))));
    }
    const on = news.online;
    if (tab === "friends" && set().friends !== false && on.list.length) {
      kids.push(el("div", { class: "online" }, on.list.map(x => el("button", { onclick: () => go(x.path) }, el("span", { class: "pic" }, face(x.image, x.name, 52)), el("span", {}, x.name)))));
    }
    feedBox = el("div", { class: "stm-feed" });
    kids.push(feedBox);
    homeBox.replaceChildren(...kids);
    drawFeed();
  }
  function homeView(here) {
    const show = here && !!H;
    document.documentElement.toggleAttribute("data-stm-home", show);
    // bars() runs on every bit of news: redraw only when something we show changed, so the feed stays put
    const key = show ? JSON.stringify([H.req, H.reqN, news.online, lang(), set().friends, feedTab()]) : "";
    if (show && key !== hKey) drawHome();
    hKey = key;
    if (here && !hBusy && Date.now() - hAt > 30000) homeLoad();
    else if (show) feed(feedTab(), false);
  }
  // status and mood in two taps, no site form
  function status() {
    const t = w(), U = window.__stmUi, p = H?.prof ?? {};
    U.sheet(close => {
      const a = el("textarea", { rows: 2, maxLength: 280 }), b = el("input", { type: "text", maxLength: 60 }), no = el("div", { class: "say" });
      a.value = p.status ?? "";
      b.value = p.mood ?? "";
      const ok = el("button", { class: "ok", onclick: async () => {
        ok.disabled = true;
        const next = { status: a.value.trim(), mood: b.value.trim() };
        try { await U.send("/me/profile", "PATCH", next); window.__stmKit.refreshMe(next); close(); } catch (e) { ok.disabled = false; no.textContent = /^\d+$/.test(e.message) ? t.h_fail : e.message; }
      } }, t.save);
      return [el("div", { class: "fld" }, el("label", {}, t.s_status), a), el("div", { class: "fld" }, el("label", {}, t.s_mood), b), no,
        el("div", { class: "end" }, el("button", { onclick: () => close() }, t.cancel), ok)];
    }, t.s_title);
  }
  // the + button: what do you want to make
  function create() {
    const t = w();
    const box = el("div", { class: "stm-sheet" });
    const close = () => { box.classList.add("out"); setTimeout(() => box.remove(), 200); };
    const item = (k, b, s_, to) => el("button", { onclick: () => { close(); go(to); } }, el("span", { class: "ic" }, icon(k)), el("span", {}, el("b", {}, b)));
    box.append(el("div", { class: "dim", onclick: close }), el("div", { class: "box" }, el("div", { class: "grab" }), el("div", { class: "ttl" }, t.c_title),
      item("blog", t.c_blog, t.c_blog2, "/create_blog"), item("bulletins", t.c_bull, t.c_bull2, "/create_bulletin"),
      item("forum", t.c_topic, t.c_topic2, "/forum/new_topic"), item("messages", t.c_msg, t.c_msg2, "/messenger/new")));
    document.body.append(box);
  }

  // a new screen: let it slide in once
  let goT = 0, goKey = "";
  const went = () => {
    const k = location.pathname + "|" + (page ?? "");
    if (k === goKey) return;
    goKey = k;
    const h = document.documentElement;
    h.removeAttribute("data-stm-go");
    void h.offsetWidth;
    h.setAttribute("data-stm-go", "");
    clearTimeout(goT);
    goT = setTimeout(() => h.removeAttribute("data-stm-go"), 400);
  };
  setInterval(went, 120);
  addEventListener("load", e => { if (e.target?.tagName === "IMG") e.target.setAttribute("data-ld", ""); }, true);
  addEventListener("error", e => { if (e.target?.tagName === "IMG") e.target.setAttribute("data-ld", ""); }, true);
  // pictures already in the cache may finish before we look
  setInterval(() => { for (const i of document.querySelectorAll(":is(#stm-home,#stm-entry,#stm-scr,#stm-page) img:not([data-ld])")) if (i.complete) i.setAttribute("data-ld", ""); }, 250);
  let lastY = 0, scrT = 0;
  addEventListener("scroll", () => {
    const y = scrollY, h = document.documentElement;
    if (y > lastY + 6 && y > 120) h.setAttribute("data-stm-scrolling", "");
    else if (y < lastY - 6) h.removeAttribute("data-stm-scrolling");
    lastY = y;
    clearTimeout(scrT);
    scrT = setTimeout(() => h.removeAttribute("data-stm-scrolling"), 900);
  }, { passive: true });
  addEventListener("stm:refresh", e => { if (document.documentElement.hasAttribute("data-stm-home")) e.detail(homeLoad(true)); });
  addEventListener("stm:keep", () => { bars(); if (page === "more" || page === "watched" || page === "saved") render(); });
  // the pieces other parts of the phone ui (our own pages for posts and topics) build with
  window.__stmKit = { el, icon, face, media, go, w, lang, many, ago, api, set, save, postRow, create, me: () => H, online: () => news.online, search: () => open("search"), say, level: () => S.level ?? 1, state: () => S, reload: () => homeLoad(true), plugin, refreshMe: p => { if (H && p) { H.prof = { ...H.prof, ...p }; keep(); bars(); if (page === "more") render(); } } };

  // the site moves between pages without reloading: watch the address ourselves too
  let lastPath = location.pathname;
  const moved = () => { if (location.pathname !== lastPath) { lastPath = location.pathname; bars(); } };
  window.navigation?.addEventListener("currententrychange", () => setTimeout(moved));
  addEventListener("popstate", () => setTimeout(moved));
  setInterval(moved, 400);

  // the keyboard is up: the tabs step aside, there's no room for them
  const typing = n => n && (n.isContentEditable || n.tagName === "TEXTAREA" || (n.tagName === "INPUT" && !/^(checkbox|radio|range|color|file|button|submit)$/.test(n.type)));
  addEventListener("focusin", e => { if (typing(e.target)) document.documentElement.setAttribute("data-stm-typing", ""); });
  addEventListener("focusout", () => setTimeout(() => { if (!typing(document.activeElement)) document.documentElement.removeAttribute("data-stm-typing"); }, 50));

  // ---------- talking to the app ----------
  Object.defineProperty(window, "__stm", {
    value: {
      // fresh state from the app: settings, market, update status
      state(next) {
        S = { ...S, ...next };
        paint();
        if (page) render();
        bars();
      },
      go: p => go(p),
      // run a plugin the app just downloaded
      run(id) {
        S.busy = { ...S.busy };
        delete S.busy[id];
        if (page === "plugins") render();
      },
    },
  });

  st.keepup = set().keepup !== false;
  st.friends = set().friends !== false;
  paint();
  const ready = () => { if (document.body) build(); };
  if (document.body) build();
  else addEventListener("DOMContentLoaded", ready, { once: true });
})();
