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
    print("PASS 417 assets", flush=True)

    p.evaluate("openProfileModal()")
    p.locator("#farm-book").click(timeout=3000)
    assert p.locator(".farm-row").count() == 5
    p.locator("#book-pots").click(timeout=3000)
    assert p.locator(".farm-note").inner_text().startswith("1/" + str(p.evaluate("Object.keys(POTS).length"))), "farm book total must match POTS catalog"
    p.locator("#book-next").click(timeout=3000)
    assert p.locator(".farm-row").count() == 5
    screenshot(p, "KVTM_R13_Collection.png")
    print("PASS collection and pagination", flush=True)

    p.evaluate('STATE.map="clouds";openCropInfoModal(STATE.floors[1][0])')
    assert p.locator("#farm-harvest").is_disabled()
    p.locator("#farm-water").click(timeout=3000)
    assert p.evaluate("STATE.floors[1][0].watered")
    assert p.locator("#farm-water").is_disabled()
    screenshot(p, "KVTM_R13_Crop_Info.png")
    print("PASS crop care UI", flush=True)

    p.locator("#farm-fert").click(timeout=3000)
    p.locator('[data-farm-fert="fert_1"]').click(timeout=3000)
    assert p.evaluate("STATE.floors[1][0].fertilized&&STATE.inventory.fert_1===0")
    assert p.locator("#farm-fert").is_disabled()
    print("PASS fertilizer UI", flush=True)

    p.evaluate("openPotForgeModal()")
    assert p.locator("[data-forge-pot]").first.is_disabled()
    p.evaluate('STATE.level=12;STATE.gold=60000;WAREHOUSE_ITEMS.find(w=>w.id==="wh_log").count=4;STATE.ores.copper=4;openPotForgeModal()')
    screenshot(p, "KVTM_R13_Pot_Forge.png")
    p.locator('[data-forge-pot="pot_porcelain"]').click(timeout=3000)
    assert p.evaluate("STATE.gold===28000&&STATE.inventory.pot_porcelain===1&&STATE.ores.copper===0")
    assert p.locator('[data-forge-pot="pot_porcelain"]').is_disabled()
    print("PASS forge purchase", flush=True)

    p.evaluate('STATE.monkeys[1].petId="pet_monkey";openGuardianInfoModal(1,220,430)')
    p.locator("#farm-feed").click(timeout=3000)
    assert p.evaluate("guardianStatus(1).active&&STATE.inventory.item_banana===0")
    assert p.locator("#farm-feed").is_disabled()
    screenshot(p, "KVTM_R13_Guardian.png")
    assert p.evaluate('JSON.parse(localStorage.getItem(SAVE_KEY)).payload.state.career.farming.forged.pot_porcelain===1')
    print("PASS guardian and save", flush=True)
    assert not errors, errors
    print("PASS no page errors", flush=True)
    context.close()
    browser.close()