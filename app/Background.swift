// the check while the app is closed. ios wakes us when it feels like it (from ~15 minutes to hours),
// we ask the site what's new with your login from the web view and say it as notifications
import BackgroundTasks
import UIKit
import WebKit

enum Background {
    static let id = "io.github.fucksynth.spaceten.refresh"

    static func register() {
        BGTaskScheduler.shared.register(forTaskWithIdentifier: id, using: nil) { task in
            guard let task = task as? BGAppRefreshTask else { return task.setTaskCompleted(success: false) }
            run(task)
        }
    }

    static func schedule() {
        guard Settings.shared.notify("background"), Alerts.shared.perm == "granted" else { return }
        let r = BGAppRefreshTaskRequest(identifier: id)
        r.earliestBeginDate = Date(timeIntervalSinceNow: 15 * 60)
        do { try BGTaskScheduler.shared.submit(r) } catch { Log.add("bg: can't schedule (\((error as NSError).code))") }
    }

    static func cancel() { BGTaskScheduler.shared.cancel(taskRequestWithIdentifier: id) }

    private static func run(_ task: BGAppRefreshTask) {
        // the next one goes in first, whatever happens with this one
        DispatchQueue.main.async { schedule() }
        let lock = NSLock()
        var finished = false
        let finish: (Bool) -> Void = { ok in
            lock.lock()
            defer { lock.unlock() }
            if finished { return }
            finished = true
            task.setTaskCompleted(success: ok)
        }
        let job = Task {
            let n = await Poll.run(quiet: false)
            Log.add("bg: checked, \(n) new")
            finish(true)
        }
        task.expirationHandler = {
            job.cancel()
            Log.add("bg: out of time")
            finish(false)
        }
    }
}

/// the site's api with the login the web view keeps
enum Api {
    @MainActor private static func cookies() async -> [HTTPCookie] {
        await withCheckedContinuation { k in
            WKWebsiteDataStore.default().httpCookieStore.getAllCookies { k.resume(returning: $0) }
        }
    }

    static func session() async -> URLSession {
        let all = await cookies()
        let cfg = URLSessionConfiguration.ephemeral
        cfg.timeoutIntervalForRequest = 15
        cfg.httpAdditionalHeaders = ["Accept": "application/json"]
        for c in all where c.domain.hasSuffix(Site.host) { cfg.httpCookieStorage?.setCookie(c) }
        return URLSession(configuration: cfg)
    }

    static func get(_ s: URLSession, _ path: String) async throws -> Any {
        guard let u = URL(string: Site.origin + "/api/v1" + path) else { throw URLError(.badURL) }
        let (d, r) = try await s.data(from: u)
        guard (r as? HTTPURLResponse)?.statusCode == 200 else { throw URLError(.badServerResponse) }
        return try JSONSerialization.jsonObject(with: d)
    }

    /// an answer typed right into a notification. goes out exactly like the site sends it
    static func reply(chat: String, text: String, done: @escaping (Bool) -> Void) {
        Task {
            let s = await session()
            var ok = false
            if let u = URL(string: "\(Site.origin)/api/v1/chat/conversations/\(chat)/messages") {
                var r = URLRequest(url: u)
                r.httpMethod = "POST"
                r.setValue("application/json", forHTTPHeaderField: "Content-Type")
                r.setValue("1", forHTTPHeaderField: "X-SpaceTen-Request")
                r.setValue(Site.origin, forHTTPHeaderField: "Origin")
                r.setValue(Site.origin + "/messenger/" + chat, forHTTPHeaderField: "Referer")
                let body: [String: Any] = ["client_id": UUID().uuidString.lowercased(), "body": text, "reply_to": NSNull(), "media": [Any]()]
                r.httpBody = try? JSONSerialization.data(withJSONObject: body)
                if let res = try? await s.data(for: r), let h = res.1 as? HTTPURLResponse { ok = (200..<300).contains(h.statusCode) }
            }
            Log.add("reply from a notification: \(ok ? "sent" : "failed")")
            await MainActor.run { [ok] in done(ok) }
        }
    }
}

enum Poll {
    private static func none(_ x: Any?) -> Bool { x == nil || x is NSNull }

    /// "2026-12-09T10:05:40.278982+00:00" -> seconds. the fraction goes, the formatter chokes on six digits
    private static func time(_ x: Any?) -> Double {
        guard var s = x as? String else { return 0 }
        if let r = s.range(of: #"\.\d+"#, options: .regularExpression) { s.removeSubrange(r) }
        let f = ISO8601DateFormatter()
        f.formatOptions = [.withInternetDateTime]
        return f.date(from: s)?.timeIntervalSince1970 ?? 0
    }

    /// when you leave the app: write down how things are, so the background check only speaks about what comes after
    static func baseline() {
        var bt = UIBackgroundTaskIdentifier.invalid
        bt = UIApplication.shared.beginBackgroundTask { UIApplication.shared.endBackgroundTask(bt) }
        let task = bt
        Task {
            _ = await run(quiet: true)
            await MainActor.run { UIApplication.shared.endBackgroundTask(task) }
        }
    }

    /// asks the site what's new. quiet: only take notes. returns how many notifications went out
    static func run(quiet: Bool) async -> Int {
        let (granted, want) = await MainActor.run { (Alerts.shared.perm == "granted", (Settings.shared.notify("messages"), Settings.shared.notify("activity"))) }
        let s = await Api.session()
        var said = 0
        do {
            guard let counts = try await Api.get(s, "/notifications/summary") as? [String: Any] else { return 0 }
            let num = { (k: String) in counts[k] as? Int ?? 0 }
            let total = num("messages") + num("activity") + num("friends") + num("relationships")
            if !quiet { await MainActor.run { Alerts.shared.badge(total) } }

            let old = UserDefaults.standard.dictionary(forKey: "poll") ?? [:]
            let notes = quiet || old.isEmpty || !granted
            var chats = old["chats"] as? [String: Int] ?? [:]
            var at = old["at"] as? [String: Double] ?? [:]

            if num("messages") > 0 || !chats.isEmpty {
                let me = ((try? await Api.get(s, "/auth/me")) as? [String: Any])?["id"] as? String
                let list = try await Api.get(s, "/chat/conversations") as? [[String: Any]] ?? []
                var next: [String: Int] = [:]
                var fresh: [([String: Any], Int)] = []
                for c in list {
                    guard let id = c["id"] as? String, clean(id) else { continue }
                    let n = c["unread"] as? Int ?? 0
                    if n > 0 { next[id] = n }
                    if !notes, want.0, n > (chats[id] ?? 0), c["muted"] as? Bool != true { fresh.append((c, n - (chats[id] ?? 0))) }
                }
                chats = next
                if fresh.count > 3 {
                    await say(["t": "many", "group": "messages", "n": fresh.count, "path": "/messenger"])
                    said += 1
                } else {
                    for (c, n) in fresh {
                        let id = c["id"] as? String ?? ""
                        var text: [Any] = []
                        if let d = try? await Api.get(s, "/chat/conversations/\(id)/messages") as? [String: Any], let ms = d["messages"] as? [[String: Any]] {
                            text = ms.filter { $0["sender_id"] as? String != me && none($0["deleted_at"]) }.suffix(min(n, 3)).map { m -> Any in
                                let body = (m["body"] as? String ?? "").trimmingCharacters(in: .whitespacesAndNewlines)
                                return body.isEmpty ? NSNull() : String(body.prefix(300))
                            }
                        }
                        await say(["t": "toast", "group": "messages", "tag": id, "name": c["display_name"] as? String ?? c["username"] as? String ?? "", "text": text, "n": n, "path": "/messenger/" + id])
                        said += 1
                    }
                }
            }

            for g in ["activity", "friends", "relationships"] where num(g) > 0 || at[g] == nil {
                guard let d = try? await Api.get(s, "/notifications?category=\(g)") as? [String: Any], let items = d["items"] as? [[String: Any]] else { continue }
                let first = at[g] == nil, was = at[g] ?? 0
                at[g] = max(was, items.map { time($0["created_at"]) }.max() ?? 0)
                if notes || first || !want.1 { continue }
                let fresh = items.filter { none($0["read_at"]) && none($0["seen_at"]) && time($0["created_at"]) > was }
                if fresh.count > 3 {
                    await say(["t": "many", "group": g, "n": fresh.count, "path": g == "activity" ? "/activity" : "/activity?category=" + g])
                    said += 1
                    continue
                }
                for x in fresh.reversed() {
                    let id = (x["id"] as? String) ?? (x["id"] as? Int).map { String($0) } ?? ""
                    await say(["t": "toast", "group": g, "tag": id, "name": x["display_name"] as? String ?? x["username"] as? String ?? "", "kind": x["kind"] as? String ?? "", "path": x["path"] as? String ?? "/activity"])
                    said += 1
                }
            }
            // threads you watch (the bell under a post): new replies since you last looked
            let watch = await MainActor.run { (Settings.shared.all["watch"] as? [[String: Any]]) ?? [] }
            var told = old["watch"] as? [String: Int] ?? [:]
            var nextTold: [String: Int] = [:]
            for w in watch.prefix(20) {
                guard let id = w["id"] as? String, clean(id), let kind = w["kind"] as? String, ["blog", "bulletin", "forum"].contains(kind) else { continue }
                let seen = w["n"] as? Int ?? 0
                guard let e = try? await Api.get(s, "/entries/\(id)?kind=\(kind)") as? [String: Any] else { if let v = told[id] { nextTold[id] = v }; continue }
                let n = e["comment_count"] as? Int ?? 0
                let before = max(seen, told[id] ?? seen)
                nextTold[id] = max(n, before)
                if notes || !want.1 || n <= before { continue }
                let path = kind == "blog" ? "/blog/" + id : kind == "forum" ? "/forum/topic/" + id : "/bulletin/" + id
                await say(["t": "toast", "group": "activity", "tag": "w-" + id, "name": w["title"] as? String ?? "spaceten", "kind": "watch", "n": n - before, "path": path])
                said += 1
            }
            told = nextTold
            UserDefaults.standard.set(["chats": chats, "at": at, "watch": told] as [String: Any], forKey: "poll")
        } catch {
            Log.add("bg: the site didn't answer (\((error as NSError).code))")
        }
        return said
    }

    private static func say(_ v: [String: Any]) async {
        await MainActor.run { Alerts.shared.show(v, background: true) }
    }
}
