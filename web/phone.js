// the site's own pages, reworked for a phone: readable text, fingers-sized fields and buttons,
// side menus turned into chips, no desktop footer. the site's layout stays, we only bend it
(() => {
  if (window.__stmPhone || window !== window.top) return;
  window.__stmPhone = true;

  const css = `
#root .container>footer,#root footer:has(.footer-links){display:none!important}
#root main{box-sizing:border-box;max-width:100%}
#root .messenger-filter-option{display:inline-flex!important;align-items:center;gap:8px;padding:6px 12px!important;min-width:0;max-width:100%;word-break:normal!important;overflow-wrap:normal!important;white-space:nowrap}
#root .messenger-filter-option svg{width:30px!important;height:30px!important;flex:none}
#root main.main-content,#root main.layouts-shell,#root main.legacy-settings{padding:14px 14px 28px!important;margin:0!important;width:auto!important}
#root img,#root video,#root iframe{max-width:100%}
#root table{max-width:100%}
#root :is(h1,h2){line-height:1.2;overflow-wrap:anywhere}
#root :is(p,li,td,div,span,a){overflow-wrap:anywhere}

/* fields and buttons you can hit with a thumb. the messenger has its own compact controls, leave it be */
#root :is(input:not([type]),input[type=text],input[type=email],input[type=password],input[type=search],input[type=url],input[type=tel],input[type=number],select):not(.legacy-messenger *){
  width:100%!important;max-width:100%!important;min-height:44px;padding:8px 12px!important;border-radius:10px!important;box-sizing:border-box!important}
#root textarea:not(.legacy-messenger *){width:100%!important;max-width:100%!important;min-height:120px;padding:10px 12px!important;border-radius:10px!important;box-sizing:border-box!important}
#root :is(button,input[type=submit],input[type=button],.legacy-button):not(.legacy-messenger *):not(.settings-tab):not(.search-aero-submit):not(.st-comment-reaction-trigger){
  min-height:40px;padding:8px 16px!important;border-radius:10px!important;box-sizing:border-box}
#root input[type=file]{max-width:100%;font-size:14px!important}
#root input[type=file]::file-selector-button{min-height:40px;padding:8px 14px;border-radius:10px;margin-right:10px}
#root :is(input[type=checkbox],input[type=radio]){width:20px;height:20px;vertical-align:middle}
#root label:has(>:is(input[type=checkbox],input[type=radio])){display:inline-flex;align-items:center;gap:8px;min-height:36px}
#root .st-field-limit{opacity:.65}
#root main small:not([class]){font-size:13px}
#root .st-comment-reaction-trigger{background:transparent!important;border:1px solid var(--stm-line)!important;color:inherit!important;border-radius:16px!important;min-height:32px!important;padding:4px 12px!important;font-size:13px!important}

/* "view:" side menus become a row of chips you scroll sideways */
#root :is(main.legacy-archive,main.layouts-shell){display:block!important}
#root :is(.legacy-archive-content,.layouts-main){width:auto!important;min-width:0!important;max-width:100%!important;float:none!important;margin:0!important}
#root :is(aside.legacy-archive-sidebar,aside.layouts-side){display:block!important;float:none!important;width:auto!important;min-width:0!important;max-width:100%!important;margin:0 0 14px!important;padding:0!important;border:0!important;background:none!important;box-shadow:none!important}
#root aside.legacy-archive-sidebar>b,#root aside.layouts-side .layout-box-header{display:block;margin:12px 0 8px;padding:0!important;background:none!important;border:0!important;opacity:.7;font-weight:600}
#root aside.legacy-archive-sidebar>ul,#root aside.layouts-side .layout-box-body{display:flex!important;gap:8px;overflow-x:auto;margin:0!important;padding:0 0 4px!important;list-style:none;scrollbar-width:none;border:0!important;background:none!important}
#root aside.layouts-side .layout-box{margin:0!important;border:0!important;background:none!important}
#root aside.layouts-side .tag-cloud{flex-wrap:wrap;overflow:visible}
#root aside.legacy-archive-sidebar>ul>li,#root aside.layouts-side .layout-box-body>a{flex:none;display:inline-flex!important;align-items:center;gap:6px;margin:0!important;padding:8px 14px!important;border:1px solid var(--stm-line);border-radius:18px;background:var(--stm-card);white-space:nowrap;text-decoration:none}
#root aside.legacy-archive-sidebar>ul>li>a{text-decoration:none}
#root aside.legacy-archive-sidebar>.legacy-archive-create{display:flex!important;justify-content:center;align-items:center;gap:8px;width:100%;margin:0 0 4px!important}
#root aside.legacy-archive-sidebar .edit-sidebar{margin-top:12px!important;border-radius:10px}

/* posts, topics and boxes: breathing room and round corners */
#root :is(.blog-entry-box,.legacy-forum-topic){padding:12px 14px!important;margin:0 0 10px!important;border-radius:12px;overflow:hidden}
#root .blog-entry-title{display:block;margin:6px 0 4px;line-height:1.25}
#root .section-header{border-radius:8px 8px 0 0}

/* home: one column, the left menu as big tappable rows */
#root main.legacy-home{display:block!important}
#root main.legacy-home>section{width:auto!important;float:none!important;margin:0 0 14px!important}
#root .user-menu-list a{display:inline-block;padding:5px 0}
#root .view-my-links{line-height:2}
#root .friends-grid{display:grid!important;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:10px}

/* settings: tabs scroll sideways instead of a cramped grid */
#root .settings-tabs{display:flex!important;overflow-x:auto;gap:6px;padding:8px!important;scrollbar-width:none}
#root .settings-tab{flex:none;min-height:38px;padding:8px 14px!important;border-radius:18px!important;white-space:nowrap;background:var(--stm-card)!important;border:1px solid var(--stm-line)!important;color:var(--stm-text)!important}
#root .settings-tab.is-active{background:var(--stm-accent)!important;border-color:var(--stm-accent)!important;color:#fff!important}
#root .settings-shell{display:block!important}

/* comments: avatar column narrower so the text gets the width */
#root :is(.comment-row,.comments-table) img{max-width:72px;height:auto}
`;
  const base = new CSSStyleSheet();
  base.replaceSync(css);

  // text: the site sizes a lot of it at 8-11px, fine on a monitor, tiny on a phone.
  // bump the small sizes right inside the site's own rules: the cascade order stays exactly as the site made it,
  // and we follow the site when it changes. only the site's files: people's profile layouts (inline <style>) are theirs
  const bump = px => !px ? 0 : px <= 9 ? 12 : px <= 10 ? 12.5 : px <= 11 ? 13 : px < 12.5 ? 14 : 0;
  const size = v => {
    const m = /^([\d.]+)(px|pt)$/.exec(v || "");
    return m ? parseFloat(m[1]) * (m[2] === "pt" ? 4 / 3 : 1) : 0;
  };
  const fixed = new WeakSet();
  const read = rules => {
    for (const r of rules) {
      if (r instanceof CSSStyleRule) {
        if (fixed.has(r)) continue;
        fixed.add(r);
        const n = bump(size(r.style.fontSize));
        if (n) r.style.setProperty("font-size", n + "px", r.style.getPropertyPriority("font-size"));
        if (r.cssRules?.length) read(r.cssRules);
      } else if (r.cssRules && !(r instanceof CSSKeyframesRule)) {
        read(r.cssRules);
      }
    }
  };
  const ours = s => {
    const n = s.ownerNode;
    if (!n) return false;
    if (n.dataset?.stmFlat !== undefined) return true;
    if (n.tagName !== "LINK" || !s.href) return false;
    try { return new URL(s.href).origin === location.origin; } catch { return false; }
  };
  const redo = () => {
    for (const s of document.styleSheets) {
      if (!ours(s)) continue;
      try { read(s.cssRules); } catch {}
    }
  };
  let t = 0;
  const later = () => { clearTimeout(t); t = setTimeout(redo, 30); };

  const attach = () => {
    const have = document.adoptedStyleSheets;
    if (!have.includes(base)) document.adoptedStyleSheets = [...have, base];
  };
  attach();
  new MutationObserver(list => {
    for (const r of list) for (const n of r.addedNodes) {
      if (n.nodeType !== 1) continue;
      if (n.matches("link[rel=stylesheet],style")) {
        later();
        n.addEventListener?.("load", later, { once: true });
      }
    }
    // other scripts sometimes replace the list (themes): put ours back at the end
    if (!document.adoptedStyleSheets.includes(base)) attach();
  }).observe(document, { childList: true, subtree: true });
  addEventListener("DOMContentLoaded", later);
  addEventListener("load", later);
  later();
})();
