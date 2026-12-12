// themes and plugins: the same market as the windows app. the list and every plugin ship inside the bundle,
// fresher ones come from github. a plugin runs only if its code matches the list byte for byte
import Foundation

final class Extras {
    static let shared = Extras()

    private(set) var index: [String: Any] = [:]
    /// plugins you turned on: id -> the sha256 we run
    private(set) var on: [String: String]
    /// id -> "loading" | "failed", for the market page
    private(set) var busy: [String: String] = [:]
    private var fetchedAt: Date?

    private init() {
        on = (Files.json("plugins.json") as? [String: String]) ?? [:]
        index = best()
    }

    private var inside: [String: Any]? { Bundles.shared.pack.extras["index"] as? [String: Any] }
    private var insideCode: [String: String] { Bundles.shared.pack.extras["plugins"] as? [String: String] ?? [:] }

    private static func good(_ v: [String: Any]) -> Bool {
        guard v["format"] as? Int == 1, let themes = v["themes"] as? [[String: Any]], let plugins = v["plugins"] as? [[String: Any]] else { return false }
        let hex = { (x: Any?) -> Bool in (x as? String).map { $0.count == 7 && $0.hasPrefix("#") && $0.dropFirst().allSatisfy(\.isHexDigit) } ?? false }
        return themes.allSatisfy { t in (t["id"] as? String).map(clean) == true && ["bg", "card", "raised", "line", "text", "muted", "accent", "link"].allSatisfy { hex(t[$0]) } }
            && plugins.allSatisfy { p in (p["id"] as? String).map(clean) == true && (p["sha256"] as? String)?.count == 64 }
    }

    private static func rev(_ v: [String: Any]?) -> Int { v?["rev"] as? Int ?? 0 }

    /// whichever list is newer: the one we downloaded or the one in the bundle
    private func best() -> [String: Any] {
        let saved = Files.json("extras/index.json").flatMap { Extras.good($0) ? $0 : nil }
        if let s = saved, Extras.rev(s) > Extras.rev(inside) { return s }
        return inside ?? ["format": 1, "themes": [Any](), "plugins": [Any]()]
    }

    /// a new bundle may carry a newer list
    func reload() { index = best() }

    private func item(_ id: String) -> [String: Any]? {
        (index["plugins"] as? [[String: Any]])?.first { $0["id"] as? String == id }
    }

    func code(_ id: String, _ sha: String) -> String? {
        guard clean(id) else { return nil }
        if let c = insideCode[id], sha256(Data(c.utf8)) == sha { return c }
        if let d = Files.read("extras/\(id).js"), sha256(d) == sha { return String(data: d, encoding: .utf8) }
        return nil
    }

    private func wrap(_ id: String, _ code: String) -> String { "window.__st&&__st.plugin(\(js(id)),spaceten=>{\n\(code)\n})" }

    /// every plugin you have on, ready to go into the page before it starts
    func scripts() -> [String] {
        on.keys.sorted().compactMap { id in code(id, on[id]!).map { wrap(id, $0) } }
    }

    private func save() { Files.save("plugins.json", json: on) }

    /// turn one on. `done` gets the script to run on the page right now, or nil if it didn't work out
    func turnOn(_ id: String, done: @escaping (String?) -> Void) {
        guard let p = item(id), let sha = p["sha256"] as? String else { return done(nil) }
        if let c = code(id, sha) {
            on[id] = sha
            busy[id] = nil
            save()
            return done(wrap(id, c))
        }
        busy[id] = "loading"
        Net.get(Links.extras + "plugins/\(id).js", limit: 2_000_000) { [self] d in
            guard let d, sha256(d) == sha, let c = String(data: d, encoding: .utf8) else {
                busy[id] = "failed"
                Log.add("plugin \(id): download didn't check out")
                return done(nil)
            }
            Files.write("extras/\(id).js", d)
            on[id] = sha
            busy[id] = nil
            save()
            done(wrap(id, c))
        }
    }

    func turnOff(_ id: String) {
        on[id] = nil
        busy[id] = nil
        save()
    }

    /// a fresh list from github, at most every 6 hours. plugins that changed update by themselves, ones that left the list are switched off
    func refresh(force: Bool, changed: @escaping () -> Void) {
        if !force, let f = fetchedAt, Date().timeIntervalSince(f) < 6 * 3600 { return }
        fetchedAt = Date()
        Net.get(Links.extras + "index.json", limit: 2_000_000) { [self] d in
            if let d, let v = try? JSONSerialization.jsonObject(with: d) as? [String: Any], Extras.good(v), Extras.rev(v) >= Extras.rev(index) {
                Files.write("extras/index.json", d)
                index = v
            }
            for id in on.keys where item(id) == nil {
                on[id] = nil
                Log.add("plugin \(id): gone from the list, switched off")
            }
            save()
            let stale = on.filter { id, sha in (item(id)?["sha256"] as? String).map { $0 != sha } ?? false }.map(\.key)
            if stale.isEmpty { return changed() }
            var left = stale.count
            for id in stale {
                // keep the old one running until the new one checks out
                let old = on[id]
                turnOn(id) { [self] script in
                    if script == nil { on[id] = old; save() }
                    left -= 1
                    if left == 0 { changed() }
                }
            }
        }
    }
}
