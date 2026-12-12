// start here: one window, the site in it, notifications and the background check hooked up before anything else
import UIKit

@main
final class AppDelegate: UIResponder, UIApplicationDelegate {
    func application(_ application: UIApplication, didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]?) -> Bool {
        Log.add("start: app \(Shell.version), ios \(UIDevice.current.systemVersion)")
        Alerts.shared.setup()
        // has to be in before launching ends, or ios never wakes us
        Background.register()
        _ = Bundles.shared
        _ = Extras.shared
        return true
    }
}

final class SceneDelegate: UIResponder, UIWindowSceneDelegate {
    var window: UIWindow?

    func scene(_ scene: UIScene, willConnectTo session: UISceneSession, options connectionOptions: UIScene.ConnectionOptions) {
        guard let ws = scene as? UIWindowScene else { return }
        let w = UIWindow(windowScene: ws)
        w.rootViewController = Main.shared
        w.makeKeyAndVisible()
        window = w
    }

    func sceneDidBecomeActive(_ scene: UIScene) { Main.shared.active() }
    func sceneDidEnterBackground(_ scene: UIScene) { Main.shared.away() }
}
