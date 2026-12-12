# packs web/ into one bundle the app runs and updates by itself.
#   python tools/pack.py            -> app/web-bundle.json (the copy inside the ipa) + dist/web-bundle.json + dist/web.json
#   python tools/pack.py 1.0.3      -> same, but stamps that version (the release does this from the tag)
# themes and plugins come from spaceten-web-desktop next door (or SPACETEN_DESKTOP), same market for both apps
import base64, hashlib, json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = os.environ.get("SPACETEN_SITE", "https://144.31.192.138")
DESK = os.environ.get("SPACETEN_DESKTOP", os.path.join(ROOT, "..", "spaceten-web-desktop"))


def read(*p):
    with open(os.path.join(*p), encoding="utf-8") as f:
        return f.read()


def main():
    man = json.loads(read(ROOT, "web", "bundle.json"))
    version = sys.argv[1].lstrip("v") if len(sys.argv) > 1 else man["version"]
    if not re.fullmatch(r"\d+\.\d+\.\d+", version):
        sys.exit("odd version: " + version)
    with open(os.path.join(ROOT, "docs", "icon.png"), "rb") as f:
        icon = "data:image/png;base64," + base64.b64encode(f.read()).decode()
    files = {name: read(ROOT, "web", name).replace("{SITE}", SITE).replace("{ICON}", icon) for name in man["scripts"]}
    # theme.js comes from the desktop app as is. on old iphones ios.js writes the site's @scope css out into <style data-stm-flat>,
    # and those need repainting like the site's own sheets
    dress = 'document.querySelectorAll("link[rel=stylesheet]").forEach(dress);'
    if dress not in files["theme.js"]:
        sys.exit("theme.js changed, check the @scope patch in pack.py")
    files["theme.js"] = files["theme.js"].replace(dress, 'document.querySelectorAll("link[rel=stylesheet],style[data-stm-flat]").forEach(dress);')

    # the market: the index plus the code of every plugin, so a fresh install has them all without asking github
    index = json.loads(read(DESK, "extras", "index.json"))
    plugins = {}
    for p in index["plugins"]:
        code = read(DESK, "extras", "plugins", p["id"] + ".js")
        if hashlib.sha256(code.encode("utf-8")).hexdigest() != p["sha256"]:
            sys.exit("plugin doesn't match the index: " + p["id"])
        plugins[p["id"]] = code

    app = re.search(r'MARKETING_VERSION:\s*"?([\d.]+)', read(ROOT, "project.yml")).group(1)
    bundle = {
        "format": 1,
        "version": version,
        "shell": man["shell"],
        "scripts": man["scripts"],
        "files": files,
        "changes": json.loads(read(ROOT, "web", "changes.json")),
        "extras": {"index": index, "plugins": plugins},
    }
    body = json.dumps(bundle, ensure_ascii=False, separators=(",", ":")).encode("utf-8")
    os.makedirs(os.path.join(ROOT, "dist"), exist_ok=True)
    for path in (os.path.join(ROOT, "app", "web-bundle.json"), os.path.join(ROOT, "dist", "web-bundle.json")):
        with open(path, "wb") as f:
            f.write(body)
    info = {"format": 1, "version": version, "shell": man["shell"], "app": app, "sha256": hashlib.sha256(body).hexdigest(), "size": len(body)}
    with open(os.path.join(ROOT, "dist", "web.json"), "w", encoding="utf-8") as f:
        json.dump(info, f)
    print(f"bundle {version} (shell {man['shell']}, app {app}): {len(body)} bytes, {len(plugins)} plugins, {len(index['themes'])} themes")


if __name__ == "__main__":
    main()
