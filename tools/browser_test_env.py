"""Shared Playwright environment for KVTM browser fixtures.

The profile-gate bypass is test-only and deterministic; fixtures remain on the
historical Offline career unless a test explicitly exercises Demo.
"""
import json
import os
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
BROWSER = os.environ.get("KVTM_CHROMIUM") or (
    r"C:\Users\Hi\AppData\Local\ms-playwright\chromium-1140\chrome-win\chrome.exe"
    if os.name == "nt" else "/usr/bin/chromium"
)
SHOT_DIR = Path(os.environ.get("KVTM_SCREENSHOT_DIR", Path(tempfile.gettempdir()) / "kvtm-browser-shots"))
SHOT_DIR.mkdir(parents=True, exist_ok=True)

LOCAL_PROFILE = {"provider": "local", "id": "local", "name": "Nh\u00e0 V\u01b0\u1eddn Offline"}
DEMO_PROFILE = {"provider": "demo", "id": "demo", "name": "Nh\u00e0 V\u01b0\u1eddn Demo"}

_SHIM = """<script>
const __STORE__=__INIT__;
Object.defineProperty(window,'localStorage',{value:{
  getItem:k=>__STORE__[k]??null,
  setItem:(k,v)=>__STORE__[k]=String(v),
  removeItem:k=>delete __STORE__[k]
}});
window.__KVTM_TEST_PROFILE__=__PROFILE__;
</script>"""


def simulated_storage_shim(initial_json="{}", store_name="__store", profile=LOCAL_PROFILE):
    """Return a pre-head script with isolated storage and a test profile.

    Pass profile=None when a test needs to exercise the real profile gate.
    """
    return (_SHIM
            .replace("__STORE__", store_name)
            .replace("__INIT__", initial_json)
            .replace("__PROFILE__", json.dumps(profile, ensure_ascii=False) if profile else "null"))


def launch_browser(playwright, **overrides):
    options = {
        "headless": True,
        "args": ["--no-sandbox", "--disable-dev-shm-usage", "--no-proxy-server"],
    }
    if BROWSER and Path(BROWSER).is_file():
        options["executable_path"] = BROWSER
    options.update(overrides)
    return playwright.chromium.launch(**options)


def new_page(browser, width=1200, height=768, device_scale_factor=1):
    context = browser.new_context(
        viewport={"width": width, "height": height},
        device_scale_factor=device_scale_factor,
    )
    context.route("https://**/*", lambda route: route.abort())
    page = context.new_page()
    return context, page


def inject_profile(context, profile=LOCAL_PROFILE):
    script = "window.__KVTM_TEST_PROFILE__=" + json.dumps(profile, ensure_ascii=False) + ";"
    context.add_init_script(script)


def inline_document(html, initial_json="{}", profile=LOCAL_PROFILE):
    return html.replace("<head>", "<head>" + simulated_storage_shim(initial_json, profile=profile), 1)


def wait_until_ready(page, timeout=15000):
    page.wait_for_function(
        "typeof saveReady!=='undefined' && saveReady && "
        "typeof imageLoadStats!=='undefined' && imageLoadStats.finished",
        timeout=timeout,
    )


def screenshot(page, name):
    path = SHOT_DIR / name
    page.screenshot(path=str(path), timeout=5000)
    return path