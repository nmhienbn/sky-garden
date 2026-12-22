"""Browser smoke for the real profile gate, Demo path and arena controls."""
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

    # No injected profile: exercise the actual Offline/Demo/Google gate.
    p.set_content(inline_document(html, profile=None), wait_until="load", timeout=20000)
    p.wait_for_function("typeof AUTH!=='undefined'&&!document.getElementById('auth-screen').classList.contains('hidden')")
    assert p.locator("#btn-auth-demo").is_enabled()
    assert p.locator("#btn-auth-local").is_enabled()
    assert p.locator("#btn-auth-google").is_disabled()
    assert "Client ID" in (p.locator("#auth-google-note").text_content() or "")
    print("PASS profile gate, graceful unconfigured Google state", flush=True)

    p.evaluate("localStorage.setItem('kvtm_save_v13','offline-sentinel')")
    p.locator("#btn-auth-demo").click()
    wait_until_ready(p, 20000)
    assert p.evaluate("AUTH.profile.provider==='demo'&&SAVE_KEY==='kvtm_save_v13__demo'")
    assert p.evaluate("STATE.level===500&&STATE.gold===999999999&&STATE.cloudProgress.highest===20&&STATE.cloudProgress.rainbow===5")
    assert p.evaluate("localStorage.getItem('kvtm_save_v13')==='offline-sentinel'")
    assert p.evaluate("validSave(JSON.parse(localStorage.getItem('kvtm_save_v13__demo')))")
    print("PASS Demo gate, full fixture and Offline isolation", flush=True)

    p.evaluate("openProfileModal()")
    assert p.locator("#account-reset").count() == 1
    p.locator("#account-arena").click()
    p.wait_for_function("STATE.map==='arena'&&!document.getElementById('arena-overlay').classList.contains('hidden')")
    assert p.locator("#btn-start-battle").is_enabled()
    assert "0/3" in (p.locator("#lbl-arena-attempts").text_content() or "")
    screenshot(p, "KVTM_R14_Arena_Entry.png")

    p.evaluate("STATE.battle.enemies.forEach(e=>{e.maxHp=1;e.hp=1;e.atk=1});Math.random=()=>0")
    before = p.evaluate("({gold:STATE.gold,score:STATE.arenaScore,wins:STATE.stats.arenaWins,vials:STATE.inventory.item_vial_orange||0})")
    p.locator("#btn-start-battle").click()
    p.wait_for_function("STATE.battle.result&&STATE.daily.arenaAttempts===1")
    assert p.locator("#btn-start-battle").is_disabled()
    after_start = p.evaluate("({gold:STATE.gold,score:STATE.arenaScore,wins:STATE.stats.arenaWins,vials:STATE.inventory.item_vial_orange||0})")
    assert after_start["score"] == before["score"] + 12
    assert after_start["gold"] == before["gold"] + 6000
    assert after_start["wins"] == before["wins"] + 1
    assert after_start["vials"] == before["vials"] + 1
    assert p.evaluate("JSON.parse(localStorage.getItem(SAVE_KEY)).payload.state.daily.arenaAttempts===1")
    assert p.evaluate("JSON.parse(localStorage.getItem(SAVE_KEY)).payload.state.gold===STATE.gold")
    p.evaluate("for(let i=0;i<200&&STATE.battle.active;i++)updateBattle(.72)")
    p.wait_for_function("!STATE.battle.active")
    after = p.evaluate("({gold:STATE.gold,score:STATE.arenaScore,wins:STATE.stats.arenaWins,vials:STATE.inventory.item_vial_orange})")
    assert after == after_start
    assert p.locator("#btn-start-battle").is_enabled()
    assert "1/3" in (p.locator("#lbl-arena-attempts").text_content() or "")
    screenshot(p, "KVTM_R14_Arena_Result.png")
    print("PASS arena entry, click-to-fight, reward and persisted attempt", flush=True)

    assert not errors, errors
    print("PASS no page errors", flush=True)
    context.close()
    browser.close()