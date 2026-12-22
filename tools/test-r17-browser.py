"""R17 content smoke against dist/KVTM.html (rebuild first)."""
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
assert "flw_marigold" in html and "pot_artemis_classic" in html, "dist/KVTM.html predates R17: run tools/build.py"

with sync_playwright() as w:
    browser = launch_browser(w)
    context, p = new_page(browser)
    errors = []
    p.on("pageerror", lambda e: errors.append(str(e)))
    p.set_content(inline_document(html), wait_until="load", timeout=20000)
    wait_until_ready(p, 20000)

    assert p.evaluate("assetKeys.length===418&&assetKeys.every(k=>imageReady(IMAGES[k]))")
    assert p.evaluate('["flw_marigold","flw_radish","pot_square_gold","pot_artemis_classic"].every(k=>imageReady(IMAGES[k]))')
    print("PASS R17 catalog sprites are registered and decoded", flush=True)

    p.evaluate("STATE.level=140;STATE.gold=5000000;STATE.xu=1000;openShopModal('seeds',1)")
    assert p.locator('[data-buy-id="flw_marigold"]').count() == 1
    assert p.locator('[data-buy-id="flw_radish"]').count() == 1
    p.locator('[data-buy-id="flw_marigold"]').click()
    assert "Cúc Vạn Thọ" in p.locator("#modal-box").inner_text()
    assert "5400" not in p.locator("#modal-box").inner_text()
    p.locator("#do-buy-confirm").click()
    assert p.evaluate("STATE.inventory.flw_marigold===1")
    p.evaluate("openShopModal('seeds',1)")
    p.locator('[data-buy-id="flw_radish"]').click()
    assert "Củ Cải Tinh Nghịch" in p.locator("#modal-box").inner_text()
    p.locator("#do-buy-confirm").click()
    assert p.evaluate("STATE.inventory.flw_radish===1")

    p.evaluate("openShopModal('pots',2)")
    assert p.locator('[data-buy-id="pot_square_gold"]').count() == 1
    assert p.locator('[data-buy-id="pot_artemis_classic"]').count() == 1
    p.locator('[data-buy-id="pot_square_gold"]').click()
    assert "Chậu Hoàng Kim Thạch 5★" in p.locator("#modal-box").inner_text()
    p.locator("#do-buy-confirm").click()
    assert p.evaluate("STATE.inventory.pot_square_gold===1")
    p.evaluate("openShopModal('pots',2)")
    p.locator('[data-buy-id="pot_artemis_classic"]').click()
    assert "Chậu Artemis Cổ Điển 5★" in p.locator("#modal-box").inner_text()
    p.locator("#do-buy-confirm").click()
    assert p.evaluate("STATE.inventory.pot_artemis_classic===1")
    print("PASS R17 seed/pot shop cards and purchases", flush=True)

    p.evaluate("""()=>{
      closeModal();STATE.map='clouds';STATE.floorBottom=1;
      const setup=[
        ['pot_square_gold','flw_marigold'],
        ['pot_artemis_classic','flw_radish'],
        ['pot_square_gold','flw_radish'],
        ['pot_artemis_classic','flw_marigold']
      ];
      for(let i=0;i<setup.length;i++){
        const s=STATE.floors[1][i];
        s.pot=setup[i][0];s.seed=setup[i][1];s.plantedAt=0;s.watered=true;s.fertBoost=1;s.bug=null;
        s.growthEpoch=undefined;s.growthAt=undefined;s.growthRate=undefined;s.growthBase=undefined;
      }
      updateHUD();renderDock();
    }""")
    p.wait_for_timeout(900)
    assert p.evaluate("getGrowthProgress(STATE.floors[1][0])===1&&getGrowthProgress(STATE.floors[1][1])===1")
    screenshot(p, "KVTM_R17_New_Content_Gameplay.png")
    p.evaluate("openCropInfoModal(STATE.floors[1][0])")
    crop_text = p.locator("#modal-box").inner_text()
    assert "Cúc Vạn Thọ" in crop_text and "Chậu Hoàng Kim Thạch" in crop_text
    screenshot(p, "KVTM_R17_Crop_Info.png")
    print("PASS R17 plants render in gameplay and crop info", flush=True)

    p.evaluate("closeModal();STATE.map='mushroom';STATE.mushroomFloor=4;updateHUD();renderDock()")
    p.wait_for_timeout(700)
    assert p.evaluate("typeof STATE.greenhouseSlots==='undefined'&&typeof STATE.alchemyFlowers==='undefined'&&typeof GREENHOUSE_ALCHEMY==='undefined'")
    assert p.evaluate("MUSH_FLOOR_LEVELS.join(',')==='0,5,10,20,40'&&maxMushroomFloor()===4")
    assert p.evaluate("document.querySelectorAll('.mush-zbtn').length===4&&document.querySelector('[data-mfloor=\"4\"]').textContent.includes('Nhà Đom Đóm')")
    assert p.evaluate("imageReady(IMAGES.bg_firefly_house)")
    screenshot(p, "KVTM_R17_Firefly_Floor4.png")
    print("PASS R17 greenhouse extraction and four-zone mushroom navigation", flush=True)

    p.evaluate("openFarmBookModal('flowers',2)")
    flower_text = p.locator("#modal-box").inner_text()
    assert "Cúc Vạn Thọ" in flower_text and "Củ Cải Tinh Nghịch" in flower_text
    flower_fit = p.evaluate("""()=>{
      const c=document.querySelector('#modal-box .kvtm-modal-content');
      const b=document.getElementById('book-profile').getBoundingClientRect();
      const r=c.getBoundingClientRect();
      return {fits:c.scrollHeight<=c.clientHeight+1,visible:b.top>=r.top&&b.bottom<=r.bottom+1};
    }""")
    assert flower_fit == {"fits": True, "visible": True}, flower_fit
    screenshot(p, "KVTM_R17_Farm_Book_Seeds.png")
    p.evaluate("openFarmBookModal('pots',5)")
    pot_text = p.locator("#modal-box").inner_text()
    assert "Chậu Hoàng Kim Thạch" in pot_text and "Chậu Artemis Cổ Điển" in pot_text
    pot_fit = p.evaluate("""()=>{
      const c=document.querySelector('#modal-box .kvtm-modal-content');
      const b=document.getElementById('book-profile').getBoundingClientRect();
      const r=c.getBoundingClientRect();
      return {fits:c.scrollHeight<=c.clientHeight+1,visible:b.top>=r.top&&b.bottom<=r.bottom+1};
    }""")
    assert pot_fit == {"fits": True, "visible": True}, pot_fit
    screenshot(p, "KVTM_R17_Farm_Book_Pots.png")
    assert p.evaluate("document.getElementById('modal-box').classList.contains('farm-book-modal')")
    assert p.evaluate("document.getElementById('modal-box').classList.contains('compact')")
    p.evaluate("showConfirmModal({title:'Kiểm tra',message:'Không rò class farm book.',onYes:closeModal})")
    assert not p.evaluate("document.getElementById('modal-box').classList.contains('farm-book-modal')")
    p.evaluate("closeModal();openFarmBookModal('flowers',2)")
    assert p.evaluate("document.getElementById('modal-box').classList.contains('farm-book-modal')")
    p.evaluate("closeModal()")
    assert not p.evaluate("document.getElementById('modal-box').classList.contains('farm-book-modal')")
    print("PASS R17 farm-book seed/pot pages, visible actions and modal-class lifecycle", flush=True)

    assert not errors, errors
    print("PASS no page errors", flush=True)
    context.close()
    browser.close()