from playwright.sync_api import sync_playwright

from browser_test_env import ROOT, inline_document, launch_browser, new_page, wait_until_ready

html = (ROOT / "dist/KVTM.html").read_text(encoding="utf-8")

with sync_playwright() as w:
    browser = launch_browser(w)
    context, p = new_page(browser)
    errors = []
    p.on("pageerror", lambda e: errors.append(str(e)))
    p.set_content(inline_document(html), wait_until="load", timeout=20000)
    wait_until_ready(p, 20000)
    assert p.evaluate("assetKeys.length===417&&assetKeys.every(k=>imageReady(IMAGES[k]))")
    print("PASS 417/417 images; inline Chromium with simulated storage", flush=True)

    p.evaluate("openProfileModal()")
    assert p.locator("#save-export").count() == 1
    assert p.locator("#save-now").count() == 1
    print("PASS save controls present", flush=True)
    p.locator("#save-now").click(timeout=4000)
    assert p.evaluate("validSave(JSON.parse(localStorage.getItem(SAVE_KEY)))")

    p.evaluate("openQuestsModal()")
    assert p.locator("#btn-dq-claim").is_disabled()
    p.evaluate("for(const q of dailyRoundQuests())STATE.stats[q.stat]=STATE.career.questBaseline[q.stat]+q.target;openQuestsModal()")
    p.locator("#btn-dq-claim").click(timeout=4000)
    assert p.evaluate("STATE.questRound===2")
    print("PASS quest UI, next round", flush=True)

    p.evaluate('STATE.level=15;STATE.gold=1000000;STATE.battle.bag=[{id:"x",slot:"helm",stars:2,name:"Mũ 2★",sprite:"gear_helm",hp:100,atk:10},{id:"y",slot:"helm",stars:2,name:"Mũ 2★",sprite:"gear_helm",hp:100,atk:10}];openWarriorUpgradeModal()')
    p.locator("#btn-eq-fuse").click(timeout=4000)
    assert p.evaluate("STATE.battle.bag.length===1&&STATE.battle.bag[0].stars===3")
    print("PASS gear forge UI", flush=True)

    p.evaluate("openQuestsModal()")
    p.locator("#open-story").click(timeout=4000)
    assert p.locator("#story-claim").is_disabled()
    p.evaluate("STATE.stats.watered=(STATE.career.story.base.watered||0)+3;openStoryModal()")
    p.locator("#story-claim").click(timeout=4000)
    assert p.evaluate("STATE.career.story.chapter===1")
    print("PASS story UI, claim and next chapter", flush=True)

    p.evaluate('STATE.level=1;openBuyModal("pot_hermes","pots")')
    assert p.locator("#do-buy-confirm").is_disabled()
    print("PASS locked pot purchase UI", flush=True)

    p.evaluate("STATE.level=15;STATE.gold=10000;STATE.clover=20;openKingdomStarModal(STATE.kingdomStars[0])")
    p.locator("#star-up").click(timeout=4000)
    assert p.evaluate("STATE.kingdomStars[0].level===1&&STATE.gold===5000&&STATE.clover===10")
    print("PASS constellation UI, resource deduction", flush=True)

    assert not errors, errors
    print("PASS no page errors", flush=True)
    context.close()
    browser.close()