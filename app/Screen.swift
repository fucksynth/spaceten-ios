// the one screen: the site in a web view, with the bundle's scripts in it. everything the page asks for comes through here
import UIKit
import WebKit

/// the content controller holds its handlers forever, this keeps it from holding the screen
final class Weak: NSObject, WKScriptMessageHandler {
    weak var to: WKScriptMessageHandler?
    init(_ to: WKScriptMessageHandler) { self.to = to }
    func userContentController(_ c: WKUserContentController, didReceive m: WKScriptMessage) { to?.userContentController(c, didReceive: m) }
}

final class Main: UIViewController, WKScriptMessageHandler, WKNavigationDelegate, WKUIDelegate, WKDownloadDelegate {
    static let shared = Main()

    private(set) var web: WKWebView!
    private var dark = UserDefaults.standard.bool(forKey: "dark")
    private var awayAt: Date?
    private var pending: String?
    private var said = false
    private var bootTimer: Timer?
    private var downloads: [WKDownload: URL] = [:]

    override var preferredStatusBarStyle: UIStatusBarStyle { dark ? .lightContent : .darkContent }

    /// on someone's profile you can turn the phone sideways and see the whole thing, the way it looks on a computer
    private var wide = false
    override var supportedInterfaceOrientations: UIInterfaceOrientationMask { wide ? .allButUpsideDown : .portrait }

    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = color(UserDefaults.standard.string(forKey: "bg") ?? "#f3f3f3")
        let cfg = WKWebViewConfiguration()
        cfg.websiteDataStore = .default()
        cfg.allowsInlineMediaPlayback = true
        cfg.userContentController.add(Weak(self), name: "st")
        let w = WKWebView(frame: .zero, configuration: cfg)
        w.navigationDelegate = self
        w.uiDelegate = self
        w.allowsBackForwardNavigationGestures = true
        w.isOpaque = false
        w.backgroundColor = .clear
        w.scrollView.backgroundColor = .clear
        w.scrollView.contentInsetAdjustmentBehavior = .never
        if #available(iOS 16.4, *) { w.isInspectable = true }
        w.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(w)
        // the page's own bars sit inside the safe area, the strips above and below take the theme's background
        let g = view.safeAreaLayoutGuide
        NSLayoutConstraint.activate([
            w.topAnchor.constraint(equalTo: g.topAnchor),
            w.bottomAnchor.constraint(equalTo: g.bottomAnchor),
            w.leadingAnchor.constraint(equalTo: g.leadingAnchor),
            w.trailingAnchor.constraint(equalTo: g.trailingAnchor),
        ])
        web = w
        scripts()
        w.load(URLRequest(url: Site.page(pending ?? "/home") ?? Site.url))
        pending = nil
    }

    // MARK: state for the page

    func state() -> [String: Any] {
        let b = Bundles.shared
        var update: [String: Any] = ["status": b.status.rawValue]
        if let n = b.next { update["next"] = n }
        if let c = b.checkedAt { update["at"] = Int(c.timeIntervalSince1970 * 1000) }
        var s: [String: Any] = [
            "settings": Settings.shared.all,
            "index": Extras.shared.index,
            "plugins": Extras.shared.on,
            "busy": Extras.shared.busy,
            "shell": Shell.version,
            "level": Shell.level,
            "bundle": ["version": b.pack.version, "changes": b.pack.changes] as [String: Any],
            "update": update,
            "perm": Alerts.shared.perm,
            "bg": UIApplication.shared.backgroundRefreshStatus == .available,
        ]
        if let a = b.latestApp { s["app"] = a }
        return s
    }

    /// what goes into the page before it starts: the state, the bundle's scripts, your plugins
    private func scripts() {
        let c = web.configuration.userContentController
        c.removeAllUserScripts()
        let p = Bundles.shared.pack
        let all = ["window.__stios=\(js(state()));"] + p.scripts.compactMap { p.files[$0] } + Extras.shared.scripts()
        for s in all { c.addUserScript(WKUserScript(source: s, injectionTime: .atDocumentStart, forMainFrameOnly: true)) }
    }

    /// fresh state for the page that's open now, and for the next load
    func push() {
        guard web != nil else { return }
        scripts()
        web.evaluateJavaScript("window.__stm&&__stm.state(\(js(state())))")
    }

    // MARK: the page talks

    func userContentController(_ c: WKUserContentController, didReceive m: WKScriptMessage) {
        let o = m.frameInfo.securityOrigin
        guard m.frameInfo.isMainFrame, o.protocol == "https", o.host == Site.host,
              let text = m.body as? String, text.utf8.count < 4_000_000,
              let v = (try? JSONSerialization.jsonObject(with: Data(text.utf8))) as? [String: Any], let t = v["t"] as? String
        else { return }
        switch t {
        case "ready":
            said = true
            bootTimer?.invalidate()
            Bundles.shared.booted(v["v"] as? String ?? "")
        case "at":
            let w = (v["path"] as? String ?? "").hasPrefix("/profile/")
            if w != wide {
                wide = w
                // leaving a profile sideways turns the screen back upright
                setNeedsUpdateOfSupportedInterfaceOrientations()
            }
        case "log":
            Log.add("page: " + (v["text"] as? String ?? ""))
        case "counts":
            Alerts.shared.badge((v["messages"] as? Int ?? 0) + (v["other"] as? Int ?? 0))
        case "toast", "many":
            Alerts.shared.show(v)
        case "gone":
            Alerts.shared.gone(v)
        case "set":
            guard let s = v["settings"] as? [String: Any] else { return }
            Settings.shared.replace(s)
            scripts()
            if Settings.shared.notify("background") { Background.schedule() } else { Background.cancel() }
        case "theme":
            paint(v["bg"] as? String ?? "#f3f3f3", v["dark"] as? Bool ?? false)
        case "plugin":
            plugin(v["do"] as? String ?? "", v["id"] as? String ?? "")
        case "update":
            Bundles.shared.check(force: true) { [weak self] in self?.push() }
            Extras.shared.refresh(force: true) { [weak self] in self?.push() }
        case "apply":
            apply()
        case "ask":
            Alerts.shared.ask { [weak self] in self?.push() }
        case "open":
            open(v["url"] as? String ?? "")
        case "net":
            stickers(v)
        case "report":
            Report.share(from: self)
        case "free":
            if v["ok"] as? Bool == true, Bundles.shared.ready { apply() }
        default:
            break
        }
    }

    private func plugin(_ what: String, _ id: String) {
        guard clean(id) else { return }
        if what == "on" {
            Extras.shared.turnOn(id) { [weak self] script in
                guard let self else { return }
                if let script { self.web.evaluateJavaScript(script) }
                self.push()
                self.web.evaluateJavaScript("window.__stm&&__stm.run(\(js(id)))")
            }
            push()
        } else {
            Extras.shared.turnOff(id)
            push()
        }
    }

    /// the site's page may only talk to the site, so it asks us for shared sticker packs. one server, a handful of paths,
    /// no cookies, nothing from your account goes along
    private static let plain: URLSession = {
        let c = URLSessionConfiguration.ephemeral
        c.httpShouldSetCookies = false
        c.httpCookieAcceptPolicy = .never
        c.timeoutIntervalForRequest = 45
        return URLSession(configuration: c)
    }()

    private func stickers(_ v: [String: Any]) {
        guard let n = v["n"] as? Int else { return }
        let answer: (Int, Data) -> Void = { [weak self] status, d in
            DispatchQueue.main.async { self?.web.evaluateJavaScript("window.__stmNet&&__stmNet(\(n),\(status),\"\(d.base64EncodedString())\")") }
        }
        guard let method = v["method"] as? String, ["GET", "POST", "DELETE"].contains(method), let path = v["path"] as? String,
              path.range(of: #"^/v[12]/(packs|media|lookup)(/[A-Za-z0-9]{1,24}){0,2}(\?from=[0-9]{1,4})?$"#, options: .regularExpression) != nil,
              let u = URL(string: Links.stickers + path)
        else { return answer(0, Data()) }
        var r = URLRequest(url: u)
        r.httpMethod = method
        if let b = v["body"] as? String {
            r.httpBody = Data(b.utf8)
            r.setValue("application/json", forHTTPHeaderField: "Content-Type")
        }
        if let k = v["key"] as? String, clean(k) { r.setValue(k, forHTTPHeaderField: "X-Key") }
        Main.plain.dataTask(with: r) { d, res, _ in
            let d = d ?? Data()
            answer(d.count > 14 << 20 ? 0 : (res as? HTTPURLResponse)?.statusCode ?? 0, d.count > 14 << 20 ? Data() : d)
        }.resume()
    }

    private func paint(_ hex: String, _ isDark: Bool) {
        view.backgroundColor = color(hex)
        UserDefaults.standard.set(hex, forKey: "bg")
        UserDefaults.standard.set(isDark, forKey: "dark")
        if isDark != dark {
            dark = isDark
            setNeedsStatusBarAppearanceUpdate()
        }
    }

    private func color(_ hex: String) -> UIColor {
        let h = hex.hasPrefix("#") ? String(hex.dropFirst()) : hex
        guard h.count == 6, let n = UInt32(h, radix: 16) else { return .systemBackground }
        return UIColor(red: CGFloat(n >> 16 & 255) / 255, green: CGFloat(n >> 8 & 255) / 255, blue: CGFloat(n & 255) / 255, alpha: 1)
    }

    private func apply() {
        guard Bundles.shared.apply() else { return }
        Extras.shared.reload()
        scripts()
        web.reload()
    }

    /// outside links go to safari, store links to their apps. only these kinds
    func open(_ address: String) {
        if address == "app-settings:" {
            if let u = URL(string: UIApplication.openSettingsURLString) { UIApplication.shared.open(u) }
            return
        }
        guard let u = URL(string: address), let s = u.scheme?.lowercased(), ["https", "http", "altstore", "sidestore", "tg", "mailto"].contains(s) else { return }
        UIApplication.shared.open(u) { ok in
            if !ok { Log.add("couldn't open a \(s) link") }
        }
    }

    /// a page of the site, without reloading if the page is up
    func go(_ path: String) {
        guard let u = Site.page(path) else { return }
        let p = u.path + (u.query.map { "?" + $0 } ?? "")
        guard let web else { pending = p; return }
        guard Site.owns(web.url) else {
            web.load(URLRequest(url: u))
            return
        }
        web.evaluateJavaScript("window.__stm?__stm.go(\(js(p))):window.__go?__go(\(js(p))):(location.href=\(js(u.absoluteString)))")
    }

    // MARK: coming and going

    func active() {
        Alerts.shared.resumed()
        let away = awayAt.map { Date().timeIntervalSince($0) } ?? 0
        awayAt = nil
        Bundles.shared.check(force: false) { [weak self] in self?.push() }
        Extras.shared.refresh(force: false) { [weak self] in self?.push() }
        Alerts.shared.refreshPerm { [weak self] in self?.push() }
        guard let web else { return }
        // the offline page, or the system threw the page away while we were out
        if !Site.owns(web.url) { web.load(URLRequest(url: Site.page("/home")!)) }
        // a new interface is waiting: put it in if you've been gone a while and nothing's half typed
        else if Bundles.shared.ready, away > 5 * 60 { web.evaluateJavaScript("window.__st&&__st.free()") }
    }

    func away() {
        awayAt = Date()
        Background.schedule()
        Poll.baseline()
    }

    // MARK: loading

    func webView(_ w: WKWebView, decidePolicyFor a: WKNavigationAction, decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        if a.shouldPerformDownload { return decisionHandler(.download) }
        guard let u = a.request.url else { return decisionHandler(.cancel) }
        // youtube, soundcloud and friends inside posts
        if a.targetFrame?.isMainFrame == false { return decisionHandler(.allow) }
        if ["about", "blob", "data"].contains(u.scheme ?? "") || Site.owns(u) { return decisionHandler(.allow) }
        decisionHandler(.cancel)
        open(u.absoluteString)
    }

    func webView(_ w: WKWebView, decidePolicyFor r: WKNavigationResponse, decisionHandler: @escaping (WKNavigationResponsePolicy) -> Void) {
        decisionHandler(r.canShowMIMEType ? .allow : .download)
    }

    func webView(_ w: WKWebView, didCommit n: WKNavigation!) {
        said = false
        bootTimer?.invalidate()
    }

    func webView(_ w: WKWebView, didFinish n: WKNavigation!) {
        guard Site.owns(w.url) else { return }
        // our scripts say hi right after the page is built. silence means this bundle is broken
        bootTimer?.invalidate()
        bootTimer = Timer.scheduledTimer(withTimeInterval: 15, repeats: false) { [weak self] _ in
            guard let self, !self.said, Site.owns(self.web.url) else { return }
            if Bundles.shared.didNotBoot() {
                Extras.shared.reload()
                self.scripts()
            }
            self.web.reload()
        }
    }

    func webView(_ w: WKWebView, didFailProvisionalNavigation n: WKNavigation!, withError e: Error) { failed(e) }
    func webView(_ w: WKWebView, didFail n: WKNavigation!, withError e: Error) { failed(e) }

    private func failed(_ e: Error) {
        let ns = e as NSError
        // cancelled on purpose, or turned into a download
        if ns.code == NSURLErrorCancelled || (ns.domain == "WebKitErrorDomain" && ns.code == 102) { return }
        Log.add("load failed: \(ns.domain) \(ns.code)")
        guard ns.domain == NSURLErrorDomain else { return }
        let bg = UserDefaults.standard.string(forKey: "bg") ?? "#f3f3f3", fg = dark ? "#e3e4e6" : "#151515"
        let html = """
        <!doctype html><meta name=viewport content="width=device-width,initial-scale=1"><body style="margin:0;height:100vh;display:grid;place-items:center;background:\(bg);color:\(fg);font:14px/1.5 Verdana,sans-serif;text-align:center">
        <div><p>\(tr("сайт не отвечает", "the site isn't answering"))</p><p style="opacity:.6;font-size:12px">\(tr("нет сети или spaceten прилёг", "no network, or spaceten is down"))</p>
        <p><a href="\(Site.origin)/home" style="color:#3b78e7;font-weight:bold;text-decoration:none">\(tr("ещё раз", "try again"))</a></p></div>
        """
        web.loadHTMLString(html, baseURL: nil)
    }

    func webViewWebContentProcessDidTerminate(_ w: WKWebView) {
        // ios kills it to free memory while we're in the background. nothing wrong with the bundle
        Log.add("web process died, reloading")
        w.reload()
    }

    // MARK: new windows, dialogs, downloads

    func webView(_ w: WKWebView, createWebViewWith c: WKWebViewConfiguration, for a: WKNavigationAction, windowFeatures f: WKWindowFeatures) -> WKWebView? {
        guard let u = a.request.url else { return nil }
        if Site.owns(u) {
            // a picture the site opens in a new window shows right over the page instead
            if u.path.hasPrefix("/api/v1/media/") { w.evaluateJavaScript("window.__st&&__st.view&&__st.view(\(js(u.path)))") } else { go(u.absoluteString) }
        } else {
            open(u.absoluteString)
        }
        return nil
    }

    private var busy: Bool { presentedViewController != nil || view.window == nil }

    func webView(_ w: WKWebView, runJavaScriptAlertPanelWithMessage m: String, initiatedByFrame f: WKFrameInfo, completionHandler done: @escaping () -> Void) {
        if busy { return done() }
        let a = UIAlertController(title: nil, message: m, preferredStyle: .alert)
        a.addAction(UIAlertAction(title: "OK", style: .default) { _ in done() })
        present(a, animated: true)
    }

    func webView(_ w: WKWebView, runJavaScriptConfirmPanelWithMessage m: String, initiatedByFrame f: WKFrameInfo, completionHandler done: @escaping (Bool) -> Void) {
        if busy { return done(false) }
        let a = UIAlertController(title: nil, message: m, preferredStyle: .alert)
        a.addAction(UIAlertAction(title: tr("отмена", "cancel"), style: .cancel) { _ in done(false) })
        a.addAction(UIAlertAction(title: "OK", style: .default) { _ in done(true) })
        present(a, animated: true)
    }

    func webView(_ w: WKWebView, runJavaScriptTextInputPanelWithPrompt p: String, defaultText: String?, initiatedByFrame f: WKFrameInfo, completionHandler done: @escaping (String?) -> Void) {
        if busy { return done(nil) }
        let a = UIAlertController(title: nil, message: p, preferredStyle: .alert)
        a.addTextField { $0.text = defaultText }
        a.addAction(UIAlertAction(title: tr("отмена", "cancel"), style: .cancel) { _ in done(nil) })
        a.addAction(UIAlertAction(title: "OK", style: .default) { [weak a] _ in done(a?.textFields?.first?.text ?? "") })
        present(a, animated: true)
    }

    func webView(_ w: WKWebView, navigationAction a: WKNavigationAction, didBecome d: WKDownload) { d.delegate = self }
    func webView(_ w: WKWebView, navigationResponse r: WKNavigationResponse, didBecome d: WKDownload) { d.delegate = self }

    func download(_ d: WKDownload, decideDestinationUsing response: URLResponse, suggestedFilename name: String, completionHandler done: @escaping (URL?) -> Void) {
        let dir = FileManager.default.temporaryDirectory.appendingPathComponent("dl-" + UUID().uuidString)
        try? FileManager.default.createDirectory(at: dir, withIntermediateDirectories: true)
        let safe = name.replacingOccurrences(of: "/", with: "-")
        let u = dir.appendingPathComponent(safe.isEmpty ? "spaceten" : safe)
        downloads[d] = u
        done(u)
    }

    func downloadDidFinish(_ d: WKDownload) {
        guard let u = downloads.removeValue(forKey: d) else { return }
        // the share sheet has "save image" and "save to files"
        share([u])
    }

    func download(_ d: WKDownload, didFailWithError e: Error, resumeData: Data?) {
        downloads[d] = nil
        Log.add("download failed: \((e as NSError).code)")
    }

    func share(_ items: [Any]) {
        guard !busy else { return }
        let a = UIActivityViewController(activityItems: items, applicationActivities: nil)
        a.popoverPresentationController?.sourceView = view
        present(a, animated: true)
    }
}

/// the report button: what the app knows about itself, as a file to send
enum Report {
    static func share(from main: Main) {
        var u = utsname()
        uname(&u)
        let model = String(Mirror(reflecting: u.machine).children.compactMap { $0.value as? Int8 }.filter { $0 > 0 }.map { Character(UnicodeScalar(UInt8($0))) })
        let b = Bundles.shared
        let head = """
        spaceten for iphone, report
        app \(Shell.version) (level \(Shell.level)), interface \(b.pack.version), update \(b.status.rawValue)\(b.next.map { " -> " + $0 } ?? "")
        \(model), ios \(UIDevice.current.systemVersion)
        notifications \(Alerts.shared.perm), background refresh \(UIApplication.shared.backgroundRefreshStatus.rawValue), checks in background \(Settings.shared.notify("background"))
        plugins: \(Extras.shared.on.keys.sorted().joined(separator: ", "))
        theme: \(Settings.shared.all["theme"] as? String ?? "-"), language: \(Settings.shared.ru ? "ru" : "en")
        ---
        """
        let f = FileManager.default.temporaryDirectory.appendingPathComponent("spaceten-report.txt")
        try? (head + "\n" + Log.text()).data(using: .utf8)?.write(to: f, options: .atomic)
        main.share([f])
    }
}
