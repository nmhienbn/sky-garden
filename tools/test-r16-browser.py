"""Browser smoke for the R16a screens, run against dist/KVTM.html (rebuild it first)."""
from playwright.sync_api import sync_playwright

from browser_test_env import DEMO_PROFILE, ROOT, inline_document, launch_browser, new_page, screenshot, wait_until_ready

html = (ROOT / "dist/KVTM.html").read_text(encoding="utf-8")
assert "friendGardenRng" in html, "dist/KVTM.html predates R16: run tools/build.py"

with sync_playwright() as w:
    browser = launch_browser(w)
    context, p = new_page(browser)
    errors = []
    p.on("pageerror", lambda e: errors.append(str(e)))
    p.set_content(inline_document(html, profile=DEMO_PROFILE), wait_until="load", timeout=20000)
    wait_until_ready(p, 20000)

    p.evaluate("openLeaderboardModal()")
    text = p.locator("body").inner_text()
    for level in p.evaluate("FRIENDS.map(f=>f.lvl)"):
        assert f"Cấp {level}" in text, level
    assert "mô phỏng" in text and "undefined" not in text
    screenshot(p, "KVTM_R16_Leaderboard.png")
    print("PASS leaderboard shows real friend levels and the offline label", flush=True)

    p.evaluate("closeModal();enterFriendGarden(FRIENDS[0])")
    p.wait_for_timeout(700)
    first = p.evaluate("JSON.stringify(STATE.friendGardens[1].floors)")
    assert p.evaluate("!!STATE.visitingFriend&&STATE.friendGardens[1].day===dayKey()")
    screenshot(p, "KVTM_R16_Friend_Garden.png")
    before = p.evaluate("[STATE.gold,STATE.clover,STATE.daily.photoClaims]")
    p.evaluate("document.getElementById('btn-camera').click();document.getElementById('btn-snap-share').click()")
    assert p.evaluate("[STATE.gold,STATE.clover,STATE.daily.photoClaims]") == before
    p.evaluate("closeModal();enterFriendGarden(FRIENDS[0])")
    assert p.evaluate("JSON.stringify(STATE.friendGardens[1].floors)") == first
    print("PASS friend garden is stable today; no photo reward while visiting", flush=True)

    assert p.evaluate("chooseProfile({provider:'local',id:'local',name:'x'})===false&&AUTH.profile.provider==='demo'")
    print("PASS late profile choice refused", flush=True)
    assert not errors, errors
    print("PASS no page errors", flush=True)
    browser.close()
