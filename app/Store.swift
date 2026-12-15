// the small stuff everything else leans on: where the site is, files on disk, settings, the log, plain downloads
import CryptoKit
import Foundation
import UIKit

enum Site {
    static let origin = "https://144.31.192.138"
    static let host = "144.31.192.138"
    static let url = URL(string: origin)!

    static func owns(_ u: URL?) -> Bool {
        guard let u, u.scheme == "https", u.host == host else { return false }
        return u.port == nil || u.port == 443
    }

    static func page(_ path: String) -> URL? {
        // paths come from the page and from notifications. only ever a page of this site
        guard let u = URL(string: path, relativeTo: url)?.absoluteURL, owns(u) else { return nil }
        return u
    }
}

enum Links {
    static let releases = "https://github.com/fucksynth/spaceten-ios/releases/latest/download/"
    // the same market as the windows app. a plugin sees your account, so it only ever comes from here
    static let extras = "https://raw.githubusercontent.com/fucksynth/spaceten-web-desktop/main/extras/"
    // shared sticker packs, the same server as the windows app
    static let stickers = "https://stickers.fxck.cc"
}

enum Shell {
    /// goes up whenever the swift side changes in a way a bundle may need. a bundle that wants more waits for a new ipa
    /// 2: "net", the way to the sticker server
    static let level = 2
    static var version: String { Bundle.main.object(forInfoDictionaryKey: "CFBundleShortVersionString") as? String ?? "0" }
}

enum Files {
    static let root: URL = {
        let u = FileManager.default.urls(for: .applicationSupportDirectory, in: .userDomainMask)[0].appendingPathComponent("spaceten", isDirectory: true)
        try? FileManager.default.createDirectory(at: u, withIntermediateDirectories: true)
        return u
    }()

    static func url(_ name: String) -> URL { root.appendingPathComponent(name) }
    static func read(_ name: String) -> Data? { try? Data(contentsOf: url(name)) }

    /// written next to it first and swapped in, so a crash never leaves half a file
    static func write(_ name: String, _ d: Data) {
        let u = url(name)
        try? FileManager.default.createDirectory(at: u.deletingLastPathComponent(), withIntermediateDirectories: true)
        try? d.write(to: u, options: .atomic)
    }

    static func remove(_ name: String) { try? FileManager.default.removeItem(at: url(name)) }
    static func json(_ name: String) -> [String: Any]? { read(name).flatMap { try? JSONSerialization.jsonObject(with: $0) as? [String: Any] } }

    static func save(_ name: String, json v: Any) {
        if let d = try? JSONSerialization.data(withJSONObject: v) { write(name, d) }
    }
}

/// js source for any json value. line separators are fine in json but not in a js string
func js(_ v: Any) -> String {
    guard let d = try? JSONSerialization.data(withJSONObject: v, options: [.fragmentsAllowed]), let s = String(data: d, encoding: .utf8) else { return "null" }
    return s.replacingOccurrences(of: "\u{2028}", with: "\\u2028").replacingOccurrences(of: "\u{2029}", with: "\\u2029")
}

func sha256(_ d: Data) -> String { SHA256.hash(data: d).map { String(format: "%02x", $0) }.joined() }

/// 1.10.0 is newer than 1.9.3
func newer(_ a: String, than b: String) -> Bool {
    let x = a.split(separator: ".").map { Int($0) ?? 0 }, y = b.split(separator: ".").map { Int($0) ?? 0 }
    for i in 0..<max(x.count, y.count) {
        let p = i < x.count ? x[i] : 0, q = i < y.count ? y[i] : 0
        if p != q { return p > q }
    }
    return false
}

/// ids end up in file names and urls: letters, digits and dashes only
func clean(_ s: String) -> Bool {
    !s.isEmpty && s.count <= 64 && s.allSatisfy { ($0.isASCII && ($0.isLetter || $0.isNumber)) || $0 == "-" }
}

final class Settings {
    static let shared = Settings()
    /// the page owns the shape of this. we only read a few things out of it
    private(set) var all: [String: Any]

    private init() { all = Files.json("settings.json") ?? [:] }

    func replace(_ v: [String: Any]) {
        all = v
        Files.save("settings.json", json: v)
    }

    var ru: Bool {
        if let l = all["lang"] as? String { return l == "ru" }
        return Locale.preferredLanguages.first?.hasPrefix("ru") == true
    }

    /// messages, activity, follow, background. on unless you turned it off
    func notify(_ k: String) -> Bool { ((all["notify"] as? [String: Any])?[k] as? Bool) ?? true }
}

func tr(_ ru: String, _ en: String) -> String { Settings.shared.ru ? ru : en }

/// what happened, for the report button. no names, no addresses, no message text
enum Log {
    private static let q = DispatchQueue(label: "log")
    private static let file = Files.url("log.txt")
    private static let stamp: DateFormatter = {
        let f = DateFormatter()
        f.locale = Locale(identifier: "en_US_POSIX")
        f.dateFormat = "MM-dd HH:mm:ss"
        return f
    }()

    static func add(_ s: String) {
        let line = "\(stamp.string(from: Date())) \(s.prefix(400))\n"
        q.async {
            guard let d = line.data(using: .utf8) else { return }
            if let h = try? FileHandle(forWritingTo: file) {
                h.seekToEndOfFile()
                h.write(d)
                let size = h.offsetInFile
                try? h.close()
                // keep the newest half once it gets big
                if size > 300_000, let all = try? Data(contentsOf: file) { try? all.suffix(150_000).write(to: file, options: .atomic) }
            } else {
                try? d.write(to: file, options: .atomic)
            }
        }
    }

    static func text() -> String { q.sync { (try? String(contentsOf: file, encoding: .utf8)) ?? "" } }
}

enum Net {
    /// a plain get, answer on the main thread. nil if anything's off
    static func get(_ address: String, limit: Int = 8_000_000, done: @escaping (Data?) -> Void) {
        guard let u = URL(string: address) else { return done(nil) }
        var r = URLRequest(url: u, cachePolicy: .reloadIgnoringLocalCacheData, timeoutInterval: 40)
        r.setValue("spaceten-ios/\(Shell.version)", forHTTPHeaderField: "User-Agent")
        URLSession.shared.dataTask(with: r) { d, resp, _ in
            let ok = (resp as? HTTPURLResponse).map { (200..<300).contains($0.statusCode) } ?? false
            let body = ok && (d?.count ?? 0) <= limit ? d : nil
            DispatchQueue.main.async { done(body) }
        }.resume()
    }
}
