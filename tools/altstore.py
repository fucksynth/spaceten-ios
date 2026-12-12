# the source altstore and sidestore read: python tools/altstore.py v1.0.3 dist/spaceten.ipa > dist/altstore.json
# it sits next to the ipa in every release, so .../releases/latest/download/altstore.json is always the newest
import datetime, json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.stdout.reconfigure(encoding="utf-8")
REPO = "https://github.com/fucksynth/spaceten-ios"
tag, ipa = sys.argv[1], sys.argv[2]
app = re.search(r'MARKETING_VERSION:\s*"?([\d.]+)', open(os.path.join(ROOT, "project.yml"), encoding="utf-8").read()).group(1)
icon = "https://raw.githubusercontent.com/fucksynth/spaceten-ios/main/docs/icon.png"
about = ("spaceten in its own app: tabs at the bottom, who wrote, friends online, themes and plugins. "
         "the interface updates by itself.\n\n"
         "spaceten в своём приложении: вкладки снизу, кто написал, друзья в сети, темы и плагины. интерфейс обновляется сам.")
print(json.dumps({
    "name": "spaceten",
    "identifier": "io.github.fucksynth.spaceten.source",
    "subtitle": "spaceten for iphone",
    "iconURL": icon,
    "website": REPO,
    "apps": [{
        "name": "spaceten",
        "bundleIdentifier": "io.github.fucksynth.spaceten",
        "developerName": "fucksynth",
        "subtitle": "spaceten in its own app",
        "localizedDescription": about,
        "iconURL": icon,
        "tintColor": "1751d5",
        "category": "social",
        "versions": [{
            "version": app,
            "buildVersion": "1",
            "date": datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
            "localizedDescription": "interface " + tag.lstrip("v"),
            "downloadURL": f"{REPO}/releases/download/{tag}/spaceten.ipa",
            "size": os.path.getsize(ipa),
            "minOSVersion": "16.4",
        }],
        "appPermissions": {
            "entitlements": [],
            "privacy": {
                "NSCameraUsageDescription": "to take a photo for a post, a message or your profile picture",
                "NSPhotoLibraryUsageDescription": "to pick a picture for a post, a message or your profile picture",
            },
        },
    }],
    "news": [],
}, ensure_ascii=False, indent=1))
