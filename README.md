# spaceten for iphone

<img src="docs/icon.png" width="96" align="right" alt="spaceten icon">

[ english | [русский](README-RU.md) ]

[spaceten](https://144.31.192.138/) in its own iphone app. not from the app store: it's an ipa you put on
yourself. same brains as [spaceten web desktop](https://github.com/fucksynth/spaceten-web-desktop),
squeezed into a phone.

| | | | |
| --- | --- | --- | --- |
| ![home](docs/home-en.png) | ![chat with stickers](docs/chat-en.png) | ![themes](docs/themes-en.png) | ![plugins](docs/plugins-en.png) |

## how to get it

needs ios 16.4 or newer.

- **altstore or sidestore** (easiest): add the source
  `https://github.com/fucksynth/spaceten-ios/releases/latest/download/altstore.json`
  and install spaceten from it. they re-sign it every 7 days with your own free apple id and tell you
  when a new version of the app is out
- or grab `spaceten.ipa` from [releases](https://github.com/fucksynth/spaceten-ios/releases)
  and sideload it whichever way you like

sign in once, same as on the site, and it remembers you. on the first start it says hi and lets you pick
the language.

## what it does

- **tabs at the bottom**: home, search, messages, activity, you. the badges count what's new
- **you → general → tabs at the bottom**: pick a position, then a tab. the two swap places
- hold the heart at the bottom to see recent notifications without leaving the page
- **mini profile**: hold a picture next to a post or comment. message them or add them as a friend right there
- **home is a feed**: friends, all, blogs, forum. «+» to post something, pull down to refresh
- **our own chat**: swipe to reply, long press for reactions, editing and deleting. drafts, pictures, search in a chat
- **stickers**: your own packs from pictures and packs by link, shared with spaceten web desktop (links need app 1.2.0)
- **posts and comments** made for a phone: threads, reactions, pictures, editing your own comments
- **watch a thread**: the bell under a post, the app tells you when someone replies
- **saved posts** open without internet too, and unfinished text doesn't get lost
- **status and mood** change right on the «you» tab
- **who wrote**: a strip on top with the faces of whoever just messaged you, tap it and you're in the chat
- **friends online**: a row of faces on the friends tab of the home page. off in settings
- **search** people by name and your chats by text. nothing typed yet: who's online now
- **themes**: the same ones as on windows, 20 of them, plus your own (8 colors, you see it on the site right away)
- **plugin market**: the same one as on windows. bigger text, videos from links, quick phrases, blurred pictures and the rest
- the site speaks the app's language: menus, buttons, labels. people's posts stay as they are
- **notifications** while the app is open, with the name, text and avatar. answer right from the notification
- **when it's closed** the iphone wakes the app now and then (from ~15 minutes to a few hours, it decides)
  and it checks for new stuff. so those can come late. switch it off in you → general
- **the interface updates by itself**: new screens and fixes come straight from github, no reinstalling.
  only the app itself (rarely) goes through altstore
- **everything in one file**: you → general → moving. settings, themes, plugins, notes and stickers, fits the computer too
- **send a report**: you → about → send a report. a file with the error log, send it to
  [t.me/fucksynth](https://t.me/fucksynth)

## what it can't do

- instant notifications when the app is closed. only the site's own server could push them, and it doesn't
- music in your mood, the player: the iphone doesn't let apps see what other apps play
- hotkeys and the profile designer. maybe later

## how it's built

- `app/` — the swift shell: a web view with the site, notifications, the background check, the updater
- `web/` — the interface bundle. `core.js`, `site.js`, `theme.js` and `tr.js` are shared with
  spaceten web desktop (`python tools/sync.py` pulls them over), the rest is the phone part
- `python tools/pack.py` packs `web/` plus the themes and plugins into one `web-bundle.json`
- a tag `vX.Y.Z` builds the ipa on github actions and makes a draft release with `spaceten.ipa`,
  `web.json`, `web-bundle.json` and `altstore.json`. publishing it updates everyone's interface

---

one person made this, bugs happen. found one? [t.me/fucksynth](https://t.me/fucksynth) ·
channel [t.me/fucksynths](https://t.me/fucksynths) ·
[support](https://new.donatepay.ru/donate/fucksynth)

this is a fan app, it has nothing to do with the people behind spaceten.
