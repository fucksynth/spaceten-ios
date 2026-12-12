# the site scripts are shared with spaceten-web-desktop. fix them there, then run this to pull them over
import os, shutil

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DESK = os.environ.get("SPACETEN_DESKTOP", os.path.join(ROOT, "..", "spaceten-web-desktop"))
for name in ("core.js", "site.js", "theme.js", "tr.js"):
    shutil.copyfile(os.path.join(DESK, "web", name), os.path.join(ROOT, "web", name))
    print("synced", name)
