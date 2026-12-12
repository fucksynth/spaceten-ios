// the interface bundle: everything you see on top of the site comes in one json from the latest github release.
// a copy ships inside the ipa, newer ones download by themselves, and a bundle that doesn't start is dropped and never tried again
import Foundation

struct Pack {
    let version: String
    let shell: Int
    let scripts: [String]
    let files: [String: String]
    let changes: Any
    let extras: [String: Any]

    init?(_ d: Data) {
        guard let v = try? JSONSerialization.jsonObject(with: d) as? [String: Any], v["format"] as? Int == 1,
              let version = v["version"] as? String, let shell = v["shell"] as? Int,
              let scripts = v["scripts"] as? [String], let files = v["files"] as? [String: String],
              !scripts.isEmpty, scripts.allSatisfy({ files[$0] != nil })
        else { return nil }
        self.version = version
        self.shell = shell
        self.scripts = scripts
        self.files = files
        changes = v["changes"] ?? NSNull()
        extras = v["extras"] as? [String: Any] ?? [:]
    }
}

final class Bundles {
    static let shared = Bundles()

    enum Status: String { case idle, checking, fresh, ready, failed, shell }

    private(set) var pack: Pack
    private(set) var status = Status.idle
    /// the version that's downloaded and waiting, or the one that needs a newer app
    private(set) var next: String?
    /// the newest ipa on github
    private(set) var latestApp: String?
    private(set) var checkedAt: Date?
    private var waiting: (Pack, Data)?
    private var bad: Set<String>
    private var fails = 0
    private let builtin: Pack

    private init() {
        // pack.py puts it there before every build
        let inside = Bundle.main.url(forResource: "web-bundle", withExtension: "json").flatMap { try? Data(contentsOf: $0) }.flatMap(Pack.init)
        builtin = inside ?? Pack(Data(#"{"format":1,"version":"0.0.0","shell":1,"scripts":["x.js"],"files":{"x.js":""}}"#.utf8))!
        bad = Set(Files.json("bundle/bad.json")?["list"] as? [String] ?? [])
        pack = builtin

        // a bundle that finished downloading last time goes in now, on a cold start nobody's typing anything
        if let d = Files.read("bundle/next.json"), let n = Pack(d), usable(n) {
            if let a = Files.read("bundle/active.json") { Files.write("bundle/prev.json", a) }
            Files.write("bundle/active.json", d)
            Log.add("bundle: \(n.version) went in on start")
        }
        Files.remove("bundle/next.json")
        if let a = Files.read("bundle/active.json").flatMap(Pack.init), usable(a), !newer(builtin.version, than: a.version) {
            pack = a
        }
        Log.add("bundle: running \(pack.version)\(pack.version == builtin.version ? " (inside)" : "")")
    }

    private func usable(_ p: Pack) -> Bool { p.shell <= Shell.level && !bad.contains(p.version) }

    /// the page came up and said hi: this bundle works
    func booted(_ v: String) {
        fails = 0
        if v == pack.version { Log.add("bundle: \(v) is up") }
    }

    /// the page loaded but our scripts never said hi. twice in a row and this bundle is out
    func didNotBoot() -> Bool {
        fails += 1
        Log.add("bundle: \(pack.version) didn't start (\(fails))")
        guard fails >= 2, pack.version != builtin.version else { return false }
        bad.insert(pack.version)
        Files.save("bundle/bad.json", json: ["list": Array(bad)])
        var prev = Files.read("bundle/prev.json").flatMap(Pack.init)
        if let p = prev, !usable(p) { prev = nil }
        pack = prev ?? builtin
        if prev != nil, let d = Files.read("bundle/prev.json") { Files.write("bundle/active.json", d) } else { Files.remove("bundle/active.json") }
        fails = 0
        Log.add("bundle: back to \(pack.version)")
        return true
    }

    /// asks github if there's something newer. at most every 20 minutes unless you push the button
    func check(force: Bool, changed: @escaping () -> Void) {
        if status == .checking { return }
        if !force, let c = checkedAt, Date().timeIntervalSince(c) < 20 * 60 { return }
        status = .checking
        changed()
        Net.get(Links.releases + "web.json", limit: 100_000) { [self] d in
            checkedAt = Date()
            guard let d, let v = try? JSONSerialization.jsonObject(with: d) as? [String: Any], v["format"] as? Int == 1,
                  let version = v["version"] as? String, let shell = v["shell"] as? Int, let sum = v["sha256"] as? String
            else {
                status = .failed
                Log.add("update: couldn't read web.json")
                return changed()
            }
            if let app = v["app"] as? String, newer(app, than: Shell.version) { latestApp = app } else { latestApp = nil }
            if !newer(version, than: pack.version) || bad.contains(version) {
                status = .fresh
                next = nil
                return changed()
            }
            if shell > Shell.level {
                status = .shell
                next = version
                return changed()
            }
            if waiting?.0.version == version {
                status = .ready
                return changed()
            }
            Net.get(Links.releases + "web-bundle.json", limit: 20_000_000) { [self] body in
                guard let body, sha256(body) == sum, let p = Pack(body), p.version == version, usable(p) else {
                    status = .failed
                    Log.add("update: bundle \(version) didn't check out")
                    return changed()
                }
                Files.write("bundle/next.json", body)
                waiting = (p, body)
                next = version
                status = .ready
                Log.add("update: bundle \(version) is waiting")
                changed()
            }
        }
    }

    var ready: Bool { waiting != nil }

    /// swaps the waiting bundle in. the page has to be reloaded after this
    func apply() -> Bool {
        guard let w = waiting else { return false }
        let (p, body) = w
        if let a = Files.read("bundle/active.json") { Files.write("bundle/prev.json", a) }
        Files.write("bundle/active.json", body)
        Files.remove("bundle/next.json")
        pack = p
        waiting = nil
        next = nil
        status = .fresh
        fails = 0
        Log.add("update: now running \(p.version)")
        return true
    }
}
