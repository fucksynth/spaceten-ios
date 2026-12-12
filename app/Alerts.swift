// notifications: what site.js hears while the page is up, and what the background check finds while it isn't.
// the wording is the same as on windows
import UIKit
import UserNotifications

final class Alerts: NSObject, UNUserNotificationCenterDelegate {
    static let shared = Alerts()

    private let center = UNUserNotificationCenter.current()
    /// granted, denied or unknown (never asked)
    private(set) var perm = "unknown"
    private var resumedAt = Date.distantPast

    func setup() {
        center.delegate = self
        let reply = UNTextInputNotificationAction(identifier: "reply", title: tr("ответить", "reply"), options: [], textInputButtonTitle: tr("отправить", "send"), textInputPlaceholder: tr("сообщение", "message"))
        center.setNotificationCategories([UNNotificationCategory(identifier: "msg", actions: [reply], intentIdentifiers: [], options: [])])
        refreshPerm {}
    }

    func refreshPerm(_ done: @escaping () -> Void) {
        center.getNotificationSettings { s in
            let p: String
            switch s.authorizationStatus {
            case .authorized, .provisional, .ephemeral: p = "granted"
            case .denied: p = "denied"
            default: p = "unknown"
            }
            DispatchQueue.main.async {
                self.perm = p
                done()
            }
        }
    }

    func ask(_ done: @escaping () -> Void) {
        center.requestAuthorization(options: [.alert, .badge, .sound]) { ok, _ in
            Log.add("notifications: \(ok ? "allowed" : "not allowed")")
            DispatchQueue.main.async {
                self.refreshPerm(done)
                if ok, Settings.shared.notify("background") { Background.schedule() }
            }
        }
    }

    func resumed() { resumedAt = Date() }

    private func wanted(_ group: String) -> Bool {
        switch group {
        case "messages": return Settings.shared.notify("messages")
        case "follow": return Settings.shared.notify("follow")
        default: return Settings.shared.notify("activity")
        }
    }

    /// the background check said this one already. ids it used, and when
    private var fromBackground: [String: Double] {
        get { UserDefaults.standard.dictionary(forKey: "bgSent") as? [String: Double] ?? [:] }
        set { UserDefaults.standard.set(newValue, forKey: "bgSent") }
    }

    /// a toast or "many" from site.js, or the same shape from the background check
    func show(_ v: [String: Any], background: Bool = false) {
        guard perm == "granted" else { return }
        let group = (v["group"] as? String).flatMap { clean($0) ? $0 : nil } ?? "activity"
        guard wanted(group) else { return }
        let many = v["t"] as? String == "many"
        let tag = many ? "many" : v["tag"] as? String ?? ""
        guard clean(tag) else { return }
        let id = group + ":" + tag
        let now = Date().timeIntervalSince1970
        if background {
            var b = fromBackground.filter { now - $0.value < 86400 }
            b[id] = now
            fromBackground = b
        } else if !many, fromBackground[id] != nil, Date().timeIntervalSince(resumedAt) < 90 {
            // you just came back and the page is catching up on what the background check already told you
            return
        }
        let c = UNMutableNotificationContent()
        if many {
            c.title = "spaceten"
            let what = group == "messages" ? tr("чатов с новыми сообщениями", "chats with new messages") : tr("новых уведомлений", "new notifications")
            c.body = (v["n"] as? Int).map { "\(what): \($0)" } ?? what
        } else {
            let name = v["name"] as? String ?? ""
            c.title = name.isEmpty ? "spaceten" : name
            c.body = Alerts.words(v, group: group)
        }
        c.threadIdentifier = group
        c.userInfo = ["path": v["path"] as? String ?? "", "chat": group == "messages" && !many ? tag : ""]
        if group == "messages" && !many { c.categoryIdentifier = "msg" }
        if v["quiet"] as? Bool != true { c.sound = .default }
        if let b64 = v["image"] as? String, !b64.isEmpty, let d = Data(base64Encoded: b64), let a = Alerts.picture(d) { c.attachments = [a] }
        center.add(UNNotificationRequest(identifier: id, content: c, trigger: nil)) { e in
            if let e { Log.add("notification failed: \((e as NSError).code)") }
        }
    }

    /// read somewhere else: take them off the screen
    func gone(_ v: [String: Any]) {
        guard let group = v["group"] as? String, clean(group) else { return }
        if let tags = v["tags"] as? [String] {
            center.removeDeliveredNotifications(withIdentifiers: tags.filter(clean).map { group + ":" + $0 } + [group + ":many"])
            return
        }
        center.getDeliveredNotifications { list in
            let ids = list.map(\.request.identifier).filter { $0.hasPrefix(group + ":") }
            if !ids.isEmpty { self.center.removeDeliveredNotifications(withIdentifiers: ids) }
        }
    }

    func badge(_ n: Int) {
        guard perm == "granted" else { return }
        if #available(iOS 16.0, *) {
            center.setBadgeCount(max(0, n), withCompletionHandler: nil)
        } else {
            UIApplication.shared.applicationIconBadgeNumber = max(0, n)
        }
    }

    private static func picture(_ d: Data) -> UNNotificationAttachment? {
        let u = FileManager.default.temporaryDirectory.appendingPathComponent("face-" + UUID().uuidString + ".png")
        guard (try? d.write(to: u)) != nil else { return nil }
        return try? UNNotificationAttachment(identifier: "face", url: u, options: nil)
    }

    /// what the person did. russian wording is genderless on purpose, the site doesn't tell us
    static func words(_ v: [String: Any], group: String) -> String {
        let kind = v["kind"] as? String ?? ""
        if group == "messages" {
            let lines = (v["text"] as? [Any] ?? []).map { ($0 as? String) ?? tr("фото", "photo") }.filter { !$0.isEmpty }
            if !lines.isEmpty { return lines.joined(separator: "\n") }
            let n = v["n"] as? Int ?? 1
            return n > 1 ? tr("новых сообщений: \(n)", "\(n) new messages") : tr("новое сообщение", "new message")
        }
        if kind.hasPrefix("follow.") {
            let what: String
            switch kind.dropFirst(7) {
            case "blog": what = tr("новая запись в блоге", "new blog entry")
            case "bulletin": what = tr("новый бюллетень", "new bulletin")
            case "forum": what = tr("новая тема на форуме", "new forum topic")
            default: what = tr("что-то новое", "something new")
            }
            let title = String((v["title"] as? String ?? "").filter { !$0.isNewline }.prefix(120)).trimmingCharacters(in: .whitespaces)
            return title.isEmpty ? what : "\(what): \(title)"
        }
        if kind == "watch" {
            let n = v["n"] as? Int ?? 1
            return n > 1 ? tr("новых ответов в обсуждении: \(n)", "\(n) new replies in a thread you watch") : tr("новый ответ в обсуждении", "a new reply in a thread you watch")
        }
        switch kind {
        case "friend.request": return tr("зовёт тебя в друзья", "wants to be friends")
        case "friend.accepted": return tr("теперь у тебя в друзьях", "accepted your friend request")
        case "relationship.request": return tr("предлагает отношения", "sent you a relationship request")
        case "relationship.accepted": return tr("теперь с тобой в отношениях", "accepted your relationship request")
        case "relationship.declined": return tr("отклоняет запрос на отношения", "declined your relationship request")
        case "mention": return tr("упоминает тебя", "mentioned you")
        default: break
        }
        let parts = kind.split(separator: ".", maxSplits: 1).map(String.init)
        let what = parts.first ?? "", act = parts.count > 1 ? parts[1] : ""
        if act == "reply" { return tr("отвечает на твой комментарий", "replied to your comment") }
        let thing: String
        switch what {
        case "blog": thing = tr("твою запись в блоге", "your blog entry")
        case "bulletin": thing = tr("твой бюллетень", "your bulletin")
        case "forum": thing = tr("твою тему на форуме", "your forum topic")
        case "layout": thing = tr("твой лейаут", "your layout")
        case "profile": thing = tr("твой профиль", "your profile")
        default: thing = tr("твой пост", "your post")
        }
        switch act {
        case "liked": return tr("лайкает", "liked") + " " + thing
        case "": return tr("что-то новое в активности", "something new in your activity")
        default: return tr("комментирует", "commented on") + " " + thing
        }
    }

    // MARK: the system asks

    func userNotificationCenter(_ c: UNUserNotificationCenter, willPresent n: UNNotification, withCompletionHandler done: @escaping (UNNotificationPresentationOptions) -> Void) {
        done([.banner, .list, .sound])
    }

    func userNotificationCenter(_ c: UNUserNotificationCenter, didReceive r: UNNotificationResponse, withCompletionHandler done: @escaping () -> Void) {
        let info = r.notification.request.content.userInfo
        if r.actionIdentifier == "reply", let t = r as? UNTextInputNotificationResponse, let chat = info["chat"] as? String, clean(chat) {
            let text = t.userText.trimmingCharacters(in: .whitespacesAndNewlines)
            guard !text.isEmpty else { return done() }
            Api.reply(chat: chat, text: text) { ok in
                if !ok {
                    let c = UNMutableNotificationContent()
                    c.title = "spaceten"
                    c.body = tr("сообщение не ушло: ", "message didn't go through: ") + String(text.prefix(200))
                    c.userInfo = ["path": "/messenger/" + chat]
                    self.center.add(UNNotificationRequest(identifier: "failed:" + chat, content: c, trigger: nil))
                }
                done()
            }
            return
        }
        if r.actionIdentifier == UNNotificationDefaultActionIdentifier, let p = info["path"] as? String, !p.isEmpty {
            DispatchQueue.main.async { Main.shared.go(p) }
        }
        done()
    }
}
