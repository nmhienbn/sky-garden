"""R17b browser smoke: gear UI, refusal paths and arena reload safety.

Run against dist/KVTM.html after the parent rebuilds it. Uses the real
static file over HTTP so a mid-playback reload exercises real localStorage.
"""
import functools
import threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

from playwright.sync_api import sync_playwright

from browser_test_env import (
    ROOT,
    inject_profile,
    launch_browser,
    new_page,
    wait_until_ready,
)

html = (ROOT / "dist/KVTM.html").read_text(encoding="utf-8")
for marker in ("gearStats", "resolveBattle", "simulateExpeditionBattle", "data-unequip-slot"):
    assert marker in html, f"dist/KVTM.html predates R17b ({marker}): run tools/build.py"
for marker in ("pot_kirin", "pot_diamond", "pot_cloud_sea", "pot_aries"):
    assert marker in html, f"dist/KVTM.html predates R17b Part B ({marker}): run tools/build.py"


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


handler = functools.partial(QuietHandler, directory=str(ROOT))
server = ThreadingHTTPServer(("127.0.0.1", 0), handler)
port = server.server_address[1]
threading.Thread(target=server.serve_forever, daemon=True).start()

try:
    with sync_playwright() as w:
        browser = launch_browser(w)
        context, p = new_page(browser)
        inject_profile(context)
        errors = []
        dialogs = []
        p.on("pageerror", lambda e: errors.append(str(e)))
        def on_dialog(dialog):
            dialogs.append(dialog.message)
            dialog.dismiss()
        p.on("dialog", on_dialog)
        p.goto(f"http://127.0.0.1:{port}/dist/KVTM.html", wait_until="load", timeout=20000)
        wait_until_ready(p, 20000)

        # --- Gear window: tier labels, derived stats and power. ---
        p.evaluate("""()=>{
          STATE.level=50;STATE.gold=1000000;
          const w=STATE.battle.allies[0];w.lvl=20;
          w.gear={
            helm:makeGear('helm',5), armor:makeGear('armor',4), weapon:makeGear('weapon',3),
            gem1:makeGear('gem1',2), gem2:makeGear('gem2',1),
            gem3:makeGear('gem3',5), gem4:makeGear('gem4',4)
          };
          STATE.battle.bag=[makeGear('helm',1),makeGear('gem1',2)];
          openWarriorUpgradeModal(0);
        }""")
        tiers = p.locator("#modal-box .eq-tier").all_inner_texts()
        assert {"Xanh", "Bạc", "Tím", "Vàng"}.issubset(set(tiers)), tiers
        expected = p.evaluate("""()=>{
          const w=STATE.battle.allies[0],s=warriorCombatStats(w);
          return {
            power:Math.floor(1.05*(s.hp+5*s.atk)),
            team:STATE.battle.allies.reduce((sum,a)=>{
              const x=warriorCombatStats(a);return sum+Math.floor(1.05*(x.hp+5*x.atk));
            },0),
            helm:gearStats('helm',5),
            bag:gearStats('helm',1)
          };
        }""")
        assert p.locator("#eq-warrior-power").inner_text() == str(expected["power"])
        assert p.locator("#eq-team-power").inner_text() == str(expected["team"])
        helm_title = p.locator('[data-up-slot="helm"]').get_attribute("title") or ""
        assert "Nón" in helm_title and "Vàng" in helm_title, helm_title
        assert f"+{expected['helm']['hp']} HP" in helm_title, helm_title
        assert f"+{expected['helm']['atk']} ATK" in helm_title, helm_title
        bag_title = p.locator('[data-equip-bag="0"]').get_attribute("title") or ""
        assert "Xanh" in bag_title and f"+{expected['bag']['hp']} HP" in bag_title, bag_title
        print("PASS gear tiers, derived stats and warrior/team power", flush=True)

        # --- Equip swap with a full bag returns the old item; weaker swap works. ---
        ids = p.evaluate("""()=>{
          const w=STATE.battle.allies[0];
          w.gear={helm:makeGear('helm',5),armor:null,weapon:null,gem1:null,gem2:null,gem3:null,gem4:null};
          STATE.battle.bag=Array.from({length:16},(_,i)=>makeGear(i===0?'helm':'armor',i===0?2:1));
          const oldId=w.gear.helm.id,targetId=STATE.battle.bag[0].id;
          openWarriorUpgradeModal(0);
          return {oldId,targetId};
        }""")
        p.locator('[data-equip-bag="0"]').click()
        p.wait_for_function("STATE.battle.allies[0].gear.helm&&STATE.battle.allies[0].gear.helm.stars===2")
        swapped = p.evaluate("({bag:STATE.battle.bag.length,ids:STATE.battle.bag.map(x=>x.id),equipped:STATE.battle.allies[0].gear.helm.id})")
        assert swapped["bag"] == 16, swapped
        assert ids["oldId"] in swapped["ids"] and ids["targetId"] == swapped["equipped"], swapped

        p.evaluate("""()=>{
          const w=STATE.battle.allies[0];
          w.gear={helm:makeGear('helm',5),armor:null,weapon:null,gem1:null,gem2:null,gem3:null,gem4:null};
          STATE.battle.bag=[makeGear('helm',1)];
          openWarriorUpgradeModal(0);
        }""")
        p.locator('[data-equip-bag="0"]').click()
        p.wait_for_function("STATE.battle.allies[0].gear.helm&&STATE.battle.allies[0].gear.helm.stars===1")
        print("PASS full-bag swap returns old item and weaker swap is allowed", flush=True)

        # --- A bag gem can target a different empty gem slot. ---
        gem_ids = p.evaluate("""()=>{
          const w=STATE.battle.allies[0];
          const oldGem=makeGear('gem1',5);
          w.gear={helm:null,armor:null,weapon:null,gem1:oldGem,gem2:null,
                  gem3:makeGear('gem3',4),gem4:makeGear('gem4',3)};
          const moving=makeGear('gem1',2);
          STATE.battle.bag=[moving];
          openWarriorUpgradeModal(0);
          return {oldGem:oldGem.id,moving:moving.id};
        }""")
        p.locator('[data-equip-bag="0"]').click()
        p.wait_for_selector('[data-gem-target="gem2"]', state="visible")
        p.locator('[data-gem-target="gem2"]').click()
        p.wait_for_function("STATE.battle.allies[0].gear.gem2&&STATE.battle.allies[0].gear.gem2.id===" + repr(gem_ids["moving"]))
        gem_state = p.evaluate("({gem1:STATE.battle.allies[0].gear.gem1.id,gem2:STATE.battle.allies[0].gear.gem2.id,bag:STATE.battle.bag.length})")
        assert gem_state == {"gem1": gem_ids["oldGem"], "gem2": gem_ids["moving"], "bag": 0}, gem_state
        print("PASS bag gem target picker equips a different empty slot", flush=True)

        # --- Unequip works with space, refused at a full bag. ---
        p.evaluate("""()=>{
          const w=STATE.battle.allies[0];
          w.gear={helm:makeGear('helm',3),armor:null,weapon:null,gem1:null,gem2:null,gem3:null,gem4:null};
          STATE.battle.bag=Array.from({length:15},()=>makeGear('armor',1));
          STATE.gold=123456;
          openWarriorUpgradeModal(0);
        }""")
        p.locator('[data-unequip-slot="helm"]').click()
        p.wait_for_function("STATE.battle.allies[0].gear.helm===null")
        assert p.evaluate("STATE.battle.bag.length===16&&STATE.gold===123456")

        p.evaluate("""()=>{
          const w=STATE.battle.allies[0];
          w.gear={helm:makeGear('helm',3),armor:null,weapon:null,gem1:null,gem2:null,gem3:null,gem4:null};
          STATE.battle.bag=Array.from({length:16},()=>makeGear('armor',1));
          STATE.gold=123456;
          openWarriorUpgradeModal(0);
        }""")
        p.locator('[data-unequip-slot="helm"]').click()
        p.wait_for_timeout(150)
        assert p.evaluate("STATE.battle.allies[0].gear.helm!==null&&STATE.battle.bag.length===16&&STATE.gold===123456")
        print("PASS unequip and full-bag refusal", flush=True)

        # --- Fuse/lucky refusal paths and successful bag-only gem fuse. ---
        p.evaluate("""()=>{
          STATE.gold=0;STATE.battle.bag=[makeGear('helm',2),makeGear('helm',2)];
          openWarriorUpgradeModal(0);
        }""")
        before_ids = p.evaluate("STATE.battle.bag.map(x=>x.id).join(',')")
        p.locator("#btn-eq-fuse").click()
        p.wait_for_timeout(150)
        assert p.evaluate("STATE.gold===0&&STATE.battle.bag.map(x=>x.id).join(',')===" + repr(before_ids))

        p.evaluate("""()=>{
          STATE.gold=60000;STATE.battle.bag=[makeGear('helm',1),makeGear('armor',2)];
          openWarriorUpgradeModal(0);
        }""")
        before_ids = p.evaluate("STATE.battle.bag.map(x=>x.id).join(',')")
        p.locator("#btn-eq-fuse").click()
        p.wait_for_timeout(150)
        assert p.evaluate("STATE.gold===60000&&STATE.battle.bag.map(x=>x.id).join(',')===" + repr(before_ids))

        p.evaluate("""()=>{
          STATE.gold=60000;STATE.battle.bag=[makeGear('gem1',2),makeGear('gem3',2)];
          openWarriorUpgradeModal(0);
        }""")
        p.locator("#btn-eq-fuse").click()
        p.wait_for_function("STATE.battle.bag.length===1&&STATE.battle.bag[0].stars===3")
        assert p.evaluate("STATE.gold===0&&STATE.battle.bag[0].slot==='gem1'")

        p.evaluate("""()=>{
          STATE.gold=50000;STATE.battle.bag=Array.from({length:16},()=>makeGear('armor',1));
          openWarriorUpgradeModal(0);
        }""")
        p.locator("#btn-eq-lucky").click()
        p.wait_for_timeout(150)
        assert p.evaluate("STATE.gold===50000&&STATE.battle.bag.length===16")

        p.evaluate("""()=>{
          STATE.gold=49999;STATE.battle.bag=[];openWarriorUpgradeModal(0);
        }""")
        p.locator("#btn-eq-lucky").click()
        p.wait_for_timeout(150)
        assert p.evaluate("STATE.gold===49999&&STATE.battle.bag.length===0")

        p.evaluate("""()=>{
          STATE.gold=50000;STATE.battle.bag=[];openWarriorUpgradeModal(0);
        }""")
        p.locator("#btn-eq-lucky").click()
        p.wait_for_function("STATE.battle.bag.length===1")
        assert p.evaluate("STATE.gold===0&&STATE.battle.bag[0].stars>=1&&STATE.battle.bag[0].stars<=5")
        print("PASS fuse/lucky refusal paths, gem cross-fuse and lucky cost", flush=True)

        # --- Enhance toast reports the new star count, not an extra star. ---
        p.evaluate("""()=>{
          STATE.gold=108000;STATE.battle.active=false;STATE.forestBoss.active=false;STATE.visitingFriend=null;
          const w=STATE.battle.allies[0];
          w.gear={helm:makeGear('helm',2),armor:null,weapon:null,gem1:null,gem2:null,gem3:null,gem4:null};
          STATE.battle.bag=[];
          openWarriorUpgradeModal(0);
        }""")
        p.locator('[data-up-slot="helm"]').click()
        p.wait_for_function("STATE.battle.allies[0].gear.helm.stars===3")
        toast = p.locator("#toast").inner_text()
        assert toast == "Cường hóa thành công lên ★★★!", toast
        print("PASS enhance success toast shows the new star count", flush=True)

        # --- Expedition playback: overkill cannot zero HP while allies remain. ---
        battle = p.evaluate("""()=>{
          STATE.level=50;STATE.battle.active=false;STATE.forestBoss.active=false;STATE.visitingFriend=null;
          for(const w of STATE.battle.allies){
            w.lvl=1;
            w.gear={helm:null,armor:null,weapon:null,gem1:null,gem2:null,gem3:null,gem4:null};
            const hp=warriorCombatStats(w).hp;
            w.maxHp=hp;w.hp=hp;w.lunge=0;
          }
          const a=STATE.battle.allies[0],b=STATE.battle.allies[1];
          const maxHp=STATE.battle.allies.reduce((sum,w)=>sum+warriorCombatStats(w).hp,0);
          const bossMax=12345;
          window.__syntheticExpedition={
            won:true,rounds:2,maxHp,bossMax,
            turns:[
              {round:1,side:'enemy',attacker:'expedition_boss',attackerName:'Boss',target:a.id,targetName:a.name,damage:a.maxHp-10,hp:10,targetHp:10},
              {round:1,side:'enemy',attacker:'expedition_boss',attackerName:'Boss',target:a.id,targetName:a.name,damage:99999,hp:0,targetHp:0},
              {round:2,side:'ally',attacker:b.id,attackerName:b.name,target:'expedition_boss',targetName:'Boss',damage:1,hp:bossMax-1,targetHp:bossMax-1}
            ]
          };
          window.__realResolveExpedition=window.resolveExpedition;
          window.resolveExpedition=()=>window.__syntheticExpedition;
          window.__realSetInterval=window.setInterval;
          window.__vsTicks=[];
          window.setInterval=(fn,ms)=>{window.__vsTicks.push(fn);return 987654321;};
          const st=EXPEDITION_STAGES.find(s=>s.id===304);
          startExpeditionBattle(st,1);
          window.setInterval=window.__realSetInterval;
          return {maxHp,remaining:maxHp-a.maxHp,bossSprite:st.bossSprite,cucumber:ASSET_DATA.war_cucumber};
        }""")
        assert battle["bossSprite"] == "war_cucumber", battle
        assert battle["cucumber"] and not p.evaluate("Object.hasOwn(ASSET_DATA,'war_cuke')"), battle
        assert p.locator("#vs-ally-1").get_attribute("src") == battle["cucumber"]
        assert p.locator("#vs-boss-unit").get_attribute("src") == battle["cucumber"]
        p.evaluate("window.__vsTicks[window.__vsTicks.length-1]()")
        p.evaluate("window.__vsTicks[window.__vsTicks.length-1]()")
        hp_text = p.locator("#vs-hpt-l").inner_text()
        shown_hp = int(hp_text.split("/")[0].strip().replace(".", ""))
        assert shown_hp == battle["remaining"] > 0, (hp_text, battle)
        p.evaluate("""()=>{
          if(_vsBattleTimer){clearInterval(_vsBattleTimer);_vsBattleTimer=null;}
          window.resolveExpedition=window.__realResolveExpedition;
          closeModal();
        }""")
        print("PASS expedition overkill keeps remaining team HP and cucumber sprites", flush=True)

        # --- Arena: attempt and reward saved together; reload cannot repay. ---
        p.evaluate("closeModal()")
        p.evaluate("""()=>{
          STATE.level=20;STATE.exp=0;STATE.expNext=expRequired(20);
          STATE.gold=100000;STATE.clover=0;STATE.arenaScore=0;
          STATE.stats.arenaWins=0;STATE.inventory.item_vial_orange=0;
          STATE.map='arena';STATE.visitingFriend=null;STATE.forestBoss.active=false;
          syncDaily();STATE.daily.arenaAttempts=0;
          STATE.battle.active=false;STATE.battle.result=null;
          STATE.battle.rewardApplied=false;STATE.battle.turn=0;STATE.battle.timer=0;
          STATE.battle.allies.forEach(w=>{
            w.lvl=100;w.gear={};
            for(const s of ['helm','armor','weapon','gem1','gem2','gem3','gem4'])w.gear[s]=makeGear(s,5);
          });
          STATE.battle.enemies.forEach(e=>{e.maxHp=20000;e.hp=20000;e.atk=1;});
          window.__testRandom=Math.random;Math.random=()=>0.5;
          updateHUD();
        }""")
        p.wait_for_function("!document.getElementById('btn-start-battle').disabled")
        before = p.evaluate("({gold:STATE.gold,score:STATE.arenaScore,wins:STATE.stats.arenaWins,vials:STATE.inventory.item_vial_orange||0,clover:STATE.clover,attempts:STATE.daily.arenaAttempts})")
        p.locator("#btn-start-battle").click()
        p.wait_for_function("STATE.battle.active&&STATE.battle.result&&STATE.daily.arenaAttempts===1")
        p.evaluate("Math.random=window.__testRandom")
        after = p.evaluate("({gold:STATE.gold,score:STATE.arenaScore,wins:STATE.stats.arenaWins,vials:STATE.inventory.item_vial_orange||0,clover:STATE.clover,attempts:STATE.daily.arenaAttempts,won:STATE.battle.result.won,turns:STATE.battle.result.turns.length})")
        assert after["won"] is True and after["turns"] > 2, after
        assert after["attempts"] == before["attempts"] + 1, after
        assert after["gold"] == before["gold"] + 6000, after
        assert after["score"] == before["score"] + 12, after
        assert after["wins"] == before["wins"] + 1, after
        assert after["vials"] == before["vials"] + 1, after
        assert after["clover"] == before["clover"] + 10, after
        saved = p.evaluate("JSON.parse(localStorage.getItem(SAVE_KEY)).payload.state")
        assert saved["daily"]["arenaAttempts"] == 1, saved["daily"]
        assert saved["gold"] == after["gold"] and saved["arenaScore"] == after["score"], saved
        assert saved["battle"]["result"]["turns"], "result must be saved for playback"

        p.evaluate("updateBattle(0.72)")
        assert p.evaluate("STATE.battle.turn>=1")
        mid = p.evaluate("({gold:STATE.gold,score:STATE.arenaScore,wins:STATE.stats.arenaWins,vials:STATE.inventory.item_vial_orange||0,clover:STATE.clover,attempts:STATE.daily.arenaAttempts,result:JSON.stringify(STATE.battle.result)})")

        p.reload(wait_until="load", timeout=20000)
        wait_until_ready(p, 20000)
        reloaded = p.evaluate("({gold:STATE.gold,score:STATE.arenaScore,wins:STATE.stats.arenaWins,vials:STATE.inventory.item_vial_orange||0,clover:STATE.clover,attempts:STATE.daily.arenaAttempts,result:JSON.stringify(STATE.battle.result)})")
        assert reloaded == mid, (reloaded, mid)
        p.evaluate("for(let i=0;i<1000&&STATE.battle.active;i++)updateBattle(.72);")
        p.wait_for_function("!STATE.battle.active")
        final = p.evaluate("({gold:STATE.gold,score:STATE.arenaScore,wins:STATE.stats.arenaWins,vials:STATE.inventory.item_vial_orange||0,clover:STATE.clover,attempts:STATE.daily.arenaAttempts,result:JSON.stringify(STATE.battle.result)})")
        assert final == mid, (final, mid)
        final_saved = p.evaluate("JSON.parse(localStorage.getItem(SAVE_KEY)).payload.state")
        assert final_saved["gold"] == mid["gold"] and final_saved["daily"]["arenaAttempts"] == 1, final_saved
        print("PASS arena resolves once, saves attempt+reward, reload pays once", flush=True)

        # --- Part B: registry, shop cards, gameplay sprites and non-chain pot UI. ---
        p.evaluate("""()=>{closeModal();
          STATE.level=200;STATE.gold=20000000;STATE.clover=10000;STATE.xu=10000;
          STATE.visitingFriend=null;STATE.map='clouds';STATE.floorBottom=1;
          if(STATE.cloudProgress)STATE.cloudProgress.highest=Math.max(STATE.cloudProgress.highest||1,2);
          updateHUD();renderDock();
        }""")
        assert p.evaluate("assetKeys.length===417&&assetKeys.every(k=>imageReady(IMAGES[k]))")
        part_b_keys = ["pot_kirin", "pot_diamond", "pot_cloud_sea", "pot_aries"]
        assert p.evaluate("""keys=>keys.every(k=>assetKeys.includes(k)&&imageReady(IMAGES[k]))""", part_b_keys)
        print("PASS all 417 registry images decode, including four Part B sprites", flush=True)

        def shop_cards(category, wanted):
            found = {}
            for page in range(8):
                p.evaluate("([cat,pageNo])=>openShopModal(cat,pageNo)", [category, page])
                for item_id in wanted:
                    if item_id in found:
                        continue
                    card = p.locator(f'[data-buy-id="{item_id}"]')
                    if card.count():
                        assert card.count() == 1, (item_id, card.count())
                        assert card.locator("img.sun-item-pic").evaluate(
                            "(el)=>el.complete&&el.naturalWidth>0"
                        ), item_id
                        found[item_id] = card.inner_text()
                if len(found) == len(wanted):
                    break
            assert set(found) == set(wanted), (category, found)
            return found

        pot_cards = shop_cards("pots", part_b_keys)
        for pot_id, name in [
            ("pot_kirin", "Chậu Kì Lân"),
            ("pot_diamond", "Chậu Kim Cương"),
            ("pot_cloud_sea", "Chậu Biển Mây"),
            ("pot_aries", "Chậu Bạch Dương"),
        ]:
            assert name in pot_cards[pot_id], (pot_id, pot_cards[pot_id])
        print("PASS shop pages contain all four new pots", flush=True)

        rendered = p.evaluate("""keys=>{
          closeModal();
          STATE.level=200;STATE.gold=20000000;STATE.visitingFriend=null;
          STATE.map='clouds';STATE.floorBottom=1;
          STATE.battle.active=false;STATE.forestBoss.active=false;
          if(STATE.cloudProgress)STATE.cloudProgress.highest=Math.max(STATE.cloudProgress.highest||1,2);
          for(let i=0;i<4;i++){
            const s=STATE.floors[1][i];
            s.pot=keys[i];s.seed=null;s.plantedAt=0;s.watered=true;
            s.fertBoost=1;s.bug=null;s.decor=null;
            s.growthEpoch=undefined;s.growthAt=undefined;s.growthRate=undefined;s.growthBase=undefined;
          }
          updateHUD();renderDock();
          const drawn=new Set(),proto=CanvasRenderingContext2D.prototype,original=proto.drawImage;
          proto.drawImage=function(img,...args){
            for(const key of keys)if(img===IMAGES[key])drawn.add(key);
            return original.call(this,img,...args);
          };
          try{
            for(let i=0;i<4;i++)drawAnimatedPot(keys[i],100+i*70,220,52,50,0,i);
          }finally{
            proto.drawImage=original;
          }
          return {
            drawn:[...drawn],
            missing:keys.filter(k=>!drawn.has(k)),
            sizes:Object.fromEntries(keys.map(k=>[k,{
              complete:!!IMAGES[k]?.complete,
              width:IMAGES[k]?.naturalWidth||0,
              height:IMAGES[k]?.naturalHeight||0
            }]))
          };
        }""", part_b_keys)
        assert rendered["missing"] == [], rendered
        assert set(rendered["drawn"]) == set(part_b_keys), rendered
        assert all(v["complete"] and v["width"] > 0 and v["height"] > 0 for v in rendered["sizes"].values()), rendered
        print("PASS cloud renderer draws all four new pots", flush=True)

        p.evaluate("""()=>{
          closeModal();STATE.level=200;STATE.gold=20000000;STATE.visitingFriend=null;
          const s=STATE.floors[1][0];
          s.pot='pot_kirin';s.seed='crop_tomato';s.plantedAt=0;s.watered=true;
          s.fertBoost=1;s.bug=null;
          openUpgradePotModal(s,1,0);
        }""")
        upgrade_text = p.locator("#modal-box").inner_text()
        assert "Chậu cửa hàng không thể nâng cấp." in upgrade_text, upgrade_text
        assert "đã đạt cấp tối đa" not in upgrade_text, upgrade_text

        p.evaluate("openCropInfoModal(STATE.floors[1][0])")
        crop_text = p.locator("#modal-box").inner_text()
        assert "Cà Chua Vương Quốc" in crop_text and "Chậu Kì Lân" in crop_text, crop_text
        assert p.locator("#farm-pot").count() == 0
        for selector in ("#farm-water", "#farm-fert", "#farm-harvest"):
            assert p.locator(selector).count() == 1, selector
        print("PASS non-chain pot refusal and crop-info care buttons", flush=True)

        # --- Schema-2 item and ally names are data, never executable modal markup. ---
        evil_name = """Pwn\"><img id="kvtm-xss-marker" src=x onerror="window.__kvtmXss=1;alert('KVTM_XSS')">"""
        evil_ally_name = """Pwn\"><img id="kvtm-xss-ally-marker" src=x onerror="window.__kvtmAllyXss=1;alert('KVTM_ALLY_XSS')">"""
        saved = p.evaluate("""({itemName,allyName})=>{
          STATE.battle.active=false;STATE.forestBoss.active=false;STATE.visitingFriend=null;
          const w=STATE.battle.allies[0];
          w.name=allyName;
          w.gear={helm:makeGear('helm',2,itemName,'gear_helm'),armor:null,weapon:null,gem1:null,gem2:null,gem3:null,gem4:null};
          STATE.battle.bag=[makeGear('gem1',2,itemName,'gear_gem')];
          const env={version:13,savedAt:Date.now(),payload:JSON.parse(JSON.stringify(snapshotProgress()))};
          const valid=validSave(env);
          if(valid)localStorage.setItem(SAVE_KEY,JSON.stringify(env));
          return {valid,name:STATE.battle.bag[0].name,allyName:w.name};
        }""", {"itemName": evil_name, "allyName": evil_ally_name})
        assert saved["valid"] is True, saved
        p.reload(wait_until="load", timeout=20000)
        wait_until_ready(p, 20000)
        assert p.evaluate("STATE.battle.bag[0].name") == evil_name
        assert p.evaluate("STATE.battle.allies[0].name") == evil_ally_name
        p.evaluate("openWarriorUpgradeModal(0)")
        p.wait_for_timeout(300)
        assert p.locator("#kvtm-xss-marker").count() == 0
        assert p.evaluate("typeof window.__kvtmXss") == "undefined"
        assert p.locator("#kvtm-xss-ally-marker").count() == 0
        assert p.evaluate("typeof window.__kvtmAllyXss") == "undefined"
        assert dialogs == [], dialogs
        print("PASS schema-2 item and ally name markup stays inert in gear modal", flush=True)
        p.evaluate("closeModal();document.getElementById('btn-chest-formation').click()")
        p.wait_for_timeout(300)
        assert "Đội Hình Chiến Binh" in p.locator("#modal-box").inner_text()
        assert p.locator("#modal-box [data-form-eq]").count() == 5
        assert p.locator("#kvtm-xss-ally-marker").count() == 0
        assert p.evaluate("typeof window.__kvtmAllyXss") == "undefined"
        assert dialogs == [], dialogs
        print("PASS ally name markup stays inert in formation modal", flush=True)

        assert not errors, errors
        print("PASS no page errors", flush=True)
        context.close()
        browser.close()
finally:
    server.shutdown()
    server.server_close()