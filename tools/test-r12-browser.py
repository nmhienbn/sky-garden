from playwright.sync_api import sync_playwright

from browser_test_env import (
    ROOT,
    inline_document,
    launch_browser,
    new_page,
    screenshot,
    wait_until_ready,
)

html = (ROOT / "dist/KVTM.html").read_text(encoding="utf-8")

with sync_playwright() as w:
    browser = launch_browser(w)
    context, p = new_page(browser)
    errors = []
    p.on("pageerror", lambda e: errors.append(str(e)))
    p.set_content(inline_document(html), wait_until="load", timeout=20000)
    wait_until_ready(p, 20000)
    assert p.evaluate("assetKeys.length===417&&assetKeys.every(k=>imageReady(IMAGES[k]))")
    print("PASS 417/417 assets", flush=True)

    p.evaluate("openProfileModal()")
    assert p.locator("#save-status").count() == 1
    p.locator("#save-now").click(timeout=3000)
    p.locator("#garden-log").click(timeout=3000)
    assert p.locator(".r12-garden-row").count() == 1
    assert p.locator("#log-next").is_disabled()
    screenshot(p, "KVTM_R12_Garden_Log.png")
    p.locator("[data-log-row]").first.click(timeout=3000)
    assert p.evaluate('STATE.map==="clouds"')
    print("PASS journal navigation + profile save UI", flush=True)

    p.evaluate('openBuyModal("flw_purple","seeds")')
    p.locator("#do-buy-confirm").click(timeout=3000)
    assert p.evaluate("STATE.inventory.flw_purple===9&&STATE.gold===5750")
    p.evaluate('openBuyModal("pot_hermes","pots")')
    assert p.locator("#do-buy-confirm").is_disabled()
    print("PASS purchase and lock UI", flush=True)

    p.evaluate("closeModal()")
    p.locator("#btn-sound").click(timeout=3000)
    assert p.evaluate("STATE.autoCtrl.sound===false&&JSON.parse(localStorage.getItem(SAVE_KEY)).payload.state.autoCtrl.sound===false")
    print("PASS audio preference saved", flush=True)
    assert not errors, errors
    print("PASS no page errors", flush=True)
    context.close()
    browser.close()