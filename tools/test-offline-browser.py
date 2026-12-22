import subprocess
import sys
import tempfile
import time
from pathlib import Path

from playwright.sync_api import sync_playwright

from browser_test_env import BROWSER, ROOT, inject_profile, wait_until_ready

server = subprocess.Popen(
    [sys.executable, "-m", "http.server", "18788", "--bind", "127.0.0.1"],
    cwd=ROOT,
    stdout=subprocess.DEVNULL,
    stderr=subprocess.DEVNULL,
)
try:
    time.sleep(0.5)
    with sync_playwright() as w, tempfile.TemporaryDirectory() as profile:
        def launch():
            options = {
                "headless": True,
                "args": ["--no-sandbox", "--disable-dev-shm-usage", "--no-proxy-server"],
                "viewport": {"width": 1200, "height": 768},
            }
            if BROWSER and Path(BROWSER).is_file():
                options["executable_path"] = BROWSER
            context = w.chromium.launch_persistent_context(profile, **options)
            context.route("https://**/*", lambda route: route.abort())
            inject_profile(context)
            return context

        context = launch()
        p = context.pages[0]
        errors = []
        p.on("pageerror", lambda e: errors.append(str(e)))

        def boot(reload=False):
            if reload:
                p.reload(wait_until="load", timeout=15000)
            else:
                p.goto("http://127.0.0.1:18788/index.html", wait_until="load", timeout=15000)
            wait_until_ready(p, 20000)
            assert p.evaluate("assetKeys.length===418&&assetKeys.every(k=>imageReady(IMAGES[k]))")

        boot()
        print("PASS native HTTP, 418 images", flush=True)
        assert p.evaluate("STATE.level===1&&maxCloudFloor()===1&&!!localStorage.getItem(SAVE_KEY)")
        p.evaluate('''()=>{
          STATE.level=15;STATE.expNext=expRequired(15);STATE.gold=900000;
          STATE.inventory.item_vial_pink=2;unlockCloudFloor(2);STATE.inventory.flw_purple=17;
          STATE.floors[1][0].watered=true;STATE.floors[1][0].plantedAt=Date.now()-3600000;
          STATE.mushMachines[1].level=2;STATE.mushMachines[1].x=333;STATE.ores.gold=9;
          WAREHOUSE_ITEMS[0].count=12;STATE.autoCtrl.autoWater=true;
          STATE.battle.allies[0].lvl=4;STATE.battle.allies[0].gear.helm=makeGear('helm',2);
          STATE.inventory.gem_moonstone=3;STATE.stats.planted=10;STATE.questRound=2;
          STATE.career.questBaseline={...STATE.stats};STATE.career.wheelPaid=2;
          STATE.expedition.cleared[301]=4;STATE.map="ground";writeProgress();
        }''')
        boot(True)
        assert p.evaluate('STATE.level===15&&STATE.gold===900000&&maxCloudFloor()===2&&STATE.inventory.item_vial_pink===1&&STATE.inventory.flw_purple===17&&STATE.floors[1][0].watered&&getGrowthProgress(STATE.floors[1][0])===1&&STATE.mushMachines[1].level===2&&STATE.mushMachines[1].x===333&&STATE.ores.gold===9&&WAREHOUSE_ITEMS[0].count===12&&STATE.autoCtrl.autoWater&&STATE.battle.allies[0].lvl===4&&STATE.battle.allies[0].gear.helm.stars===2&&STATE.inventory.gem_moonstone===3&&STATE.questRound===2&&STATE.career.wheelPaid===2&&STATE.expedition.cleared[301]===4')
        print("PASS real browser reload, garden, resources, gear, quests, cloud, machines", flush=True)

        p.evaluate("openProfileModal()")
        assert p.locator("#save-export").count() == 1
        with p.expect_download(timeout=5000) as dl:
            p.locator("#save-export").click()
        assert dl.value.suggested_filename.endswith(".json")
        print("PASS export save UI", flush=True)

        p.evaluate('STATE.gold+=123;writeProgress();STATE.gold+=456;writeProgress();localStorage.setItem(SAVE_KEY,"broken")')
        boot(True)
        assert p.evaluate("STATE.gold===900123&&!saveBlocked&&validSave(JSON.parse(localStorage.getItem(SAVE_KEY)))&&validSave(JSON.parse(localStorage.getItem(BACKUP_KEY)))")
        print("PASS corrupt-primary fallback", flush=True)

        p.evaluate("STATE.gold=987654;writeProgress()")
        context.close()
        context = launch()
        p = context.pages[0]
        p.on("pageerror", lambda e: errors.append(str(e)))
        boot()
        assert p.evaluate("STATE.gold===987654&&STATE.expedition.cleared[301]===4")
        print("PASS browser close/reopen with native disk profile", flush=True)
        assert not errors, errors
        context.close()
finally:
    server.terminate()
    server.wait()