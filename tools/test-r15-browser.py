"""DPR/quality, pointer-space and loader smoke in real Chromium."""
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
    for dpr in (1, 1.5, 2):
        context, p = new_page(browser, device_scale_factor=dpr)
        errors = []
        p.on("pageerror", lambda e: errors.append(str(e)))
        p.set_content(inline_document(html), wait_until="load", timeout=20000)
        wait_until_ready(p, 20000)

        stats = p.evaluate("({keys:assetKeys.length,unique:imageLoadStats.uniqueUrls,dup:imageLoadStats.duplicateKeys,loaded:imageLoadStats.loadedKeys,failed:imageLoadStats.failedKeys,finished:imageLoadStats.finished})")
        assert stats == {"keys": 417, "unique": 406, "dup": 11, "loaded": 417, "failed": 0, "finished": True}, stats
        assert p.evaluate("assetKeys.every(k=>imageReady(IMAGES[k]))")

        high = p.evaluate("""()=>{
          STATE.autoCtrl.quality='high';applyRenderScale(true);
          const scale=computeRenderScale({dpr:devicePixelRatio,stageScale:currentStageScale,quality:'high'});
          return {dpr:devicePixelRatio,scale,width:canvas.width,height:canvas.height,
                  expectedW:Math.round(972*scale),expectedH:Math.round(594*scale),
                  cssW:gameShell.getBoundingClientRect().width,cssH:gameShell.getBoundingClientRect().height};
        }""")
        assert high["width"] == high["expectedW"] and high["height"] == high["expectedH"], high
        assert high["scale"] <= 2
        screenshot(p, f"KVTM_R15_DPR{str(dpr).replace('.', '_')}_High.png")

        low = p.evaluate("""()=>{
          const before=gameShell.getBoundingClientRect();
          STATE.autoCtrl.quality='low';applyRenderScale(true);
          const after=gameShell.getBoundingClientRect();
          return {width:canvas.width,height:canvas.height,scale:renderScale,
                  cssStable:Math.abs(before.width-after.width)<.01&&Math.abs(before.height-after.height)<.01,
                  centre:getShellPos({clientX:after.left+after.width/2,clientY:after.top+after.height/2})};
        }""")
        assert low["width"] == 972 and low["height"] == 594 and low["scale"] == 1, low
        assert low["cssStable"], low
        assert abs(low["centre"]["x"] - 486) < 0.01 and abs(low["centre"]["y"] - 297) < 0.01, low

        auto = p.evaluate("""()=>{
          STATE.autoCtrl.quality='auto';applyRenderScale(true);
          adaptiveQuality.factor=.75;applyRenderScale(true);
          return {width:canvas.width,height:canvas.height,scale:renderScale,active:renderQualityActive,
                  expected:computeRenderScale({dpr:devicePixelRatio,stageScale:currentStageScale,quality:'auto',autoFactor:.75})};
        }""")
        assert abs(auto["scale"] - auto["expected"]) < 0.001, auto
        assert auto["width"] == int(972 * auto["expected"] + 0.5) and auto["height"] == int(594 * auto["expected"] + 0.5), auto
        assert auto["active"] == "low", auto
        print(f"PASS DPR {dpr}: high={high['width']}x{high['height']} low=972x594 auto={auto['width']}x{auto['height']} pointer=486,297", flush=True)

        assert not errors, errors
        context.close()

    # The settings surface exposes Tự động, applies immediately and defaults back to it.
    context, p = new_page(browser)
    errors = []
    p.on("pageerror", lambda e: errors.append(str(e)))
    p.set_content(inline_document(html), wait_until="load", timeout=20000)
    wait_until_ready(p, 20000)
    p.evaluate("openAutoControlModal()")
    assert p.locator('[data-ac-radio="quality:auto"]').count() == 1
    p.locator('[data-ac-radio="quality:low"]').click()
    assert p.evaluate("STATE.autoCtrl.quality==='low'&&canvas.width===972&&canvas.height===594")
    p.locator("#btn-ac-default").click()
    assert p.evaluate("STATE.autoCtrl.quality==='auto'")
    assert p.evaluate("Math.abs(renderScale-computeRenderScale({dpr:devicePixelRatio,stageScale:currentStageScale,quality:'auto',autoFactor:adaptiveQuality.factor}))<.001")
    print("PASS quality settings Tự động/Cao/Thấp and default reset", flush=True)

    cadence = p.evaluate("""()=>new Promise(resolve=>{
      const samples=[];let previous=0,count=0;
      function frame(now){if(previous)samples.push(now-previous);previous=now;
        if(++count<90)requestAnimationFrame(frame);
        else{samples.sort((a,b)=>a-b);const avg=samples.reduce((a,b)=>a+b,0)/samples.length;
          resolve({frames:samples.length,averageMs:+avg.toFixed(3),p95Ms:+samples[Math.floor(samples.length*.95)].toFixed(3)});}
      }requestAnimationFrame(frame);
    })""")
    print("HEADLESS RAF CADENCE " + str(cadence), flush=True)
    assert not errors, errors
    print("PASS no page errors", flush=True)
    context.close()
    browser.close()