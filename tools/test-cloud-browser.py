import json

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
    p.set_default_timeout(5000)
    errors = []
    p.on("pageerror", lambda e: errors.append(str(e)))
    store = {}

    def boot(current_store):
        p.set_content(
            inline_document(html, initial_json=json.dumps(current_store)),
            wait_until="load",
            timeout=20000,
        )

    boot(store)
    wait_until_ready(p, 20000)
    print("boot", p.evaluate("({loaded:assetsLoaded,good:assetKeys.filter(k=>imageReady(IMAGES[k])).length,highest:maxCloudFloor()})"), flush=True)
    assert p.evaluate("assetKeys.length===417&&assetKeys.every(k=>imageReady(IMAGES[k]))")

    p.evaluate('STATE.gold=270000;STATE.xu=400;STATE.level=3;openBuyModal("item_vial_pink","gems")')
    assert p.locator("#qty-plus").is_disabled()
    p.locator("#do-buy-confirm").click()
    assert p.evaluate('STATE.gold===0&&cloudCount("item_vial_pink")===1')
    p.evaluate("openCloudUnlockModal()")
    p.locator("#cloud-unlock").click()
    assert p.evaluate('maxCloudFloor()===2&&cloudCount("item_vial_pink")===0')
    p.evaluate('openBuyModal("item_vial_orange","gems")')
    assert p.locator("#do-buy-confirm").is_disabled()
    p.locator('[data-pay-mode="xu"]').click()
    p.locator("#qty-plus").click()
    p.locator("#do-buy-confirm").click()
    assert p.evaluate('STATE.xu===0&&cloudCount("item_vial_orange")===2')
    print("PASS purchases and floor 2", flush=True)

    p.evaluate('STATE.activeTab="crate";renderDock()')
    assert p.locator('[data-item-id="item_vial_orange"] .dock-count').inner_text() == "2"
    assert p.locator('[data-item-id="item_vial_orange"] img').evaluate("(el)=>el.naturalWidth>0")
    print("PASS gem in warehouse dock", flush=True)

    p.evaluate('STATE.level=450;STATE.cloudProgress.highest=19;STATE.inventory.item_vial_pink=1;STATE.inventory.item_vial_orange=119;openCloudUnlockModal()')
    assert p.locator("#cloud-unlock").is_disabled()
    p.evaluate("STATE.inventory.item_vial_orange=120;openCloudUnlockModal()")
    p.wait_for_timeout(250)
    screenshot(p, "KVTM_R15_Floor20.png")
    p.locator("#cloud-unlock").click()
    assert p.evaluate('maxCloudFloor()===20&&cloudCount("item_vial_orange")===0&&cloudCount("item_vial_pink")===0')

    p.evaluate("STATE.level=500;STATE.stats.harvested+=100;STATE.stats.cropHarvested=(STATE.stats.cropHarvested||0)+100;openRainbowModal()")
    p.locator("#rainbow-claim").click()
    p.locator("#rainbow-up").click()
    assert p.evaluate("STATE.cloudProgress.rainbow===1")
    p.wait_for_timeout(200)
    screenshot(p, "KVTM_R15_Rainbow.png")
    p.evaluate('STATE.map="clouds";STATE.floorBottom=1;STATE.inventory.gem_moonstone=7;openCloudWishModal()')
    p.locator("#wish-redeem").click()
    assert p.evaluate('cloudCount("gem_moonstone")===2')
    p.evaluate("writeProgress()")
    print("PASS floor20, rainbow, wish", flush=True)

    store = p.evaluate("__store")
    p.close()
    p = context.new_page()
    p.on("pageerror", lambda e: errors.append(str(e)))
    boot(store)
    wait_until_ready(p, 20000)
    assert p.evaluate("maxCloudFloor()===20&&STATE.cloudProgress.rainbow===1&&cloudCount('gem_moonstone')===2")
    print("PASS simulated storage restore", flush=True)
    assert not errors, errors
    print("PASS no JS errors", flush=True)
    context.close()
    browser.close()