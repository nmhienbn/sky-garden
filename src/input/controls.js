// ===== BIND CONTROLS =====

window.addEventListener("keydown", e => { if (e.key === "Escape") { if (STATE.potMenu) closePotActionMenu(); if (STATE.movingMachine) { STATE.movingMachine = null; updateHUD(); showToast("Đã hủy di chuyển Lò Luyện Nấm."); } if (STATE.movingPot) { STATE.movingPot = null; updateHUD(); showToast("Đã hủy di chuyển chậu."); } if (STATE.movingDecor) { STATE.movingDecor = null; updateHUD(); showToast("Đã hủy di chuyển vật trang trí."); } } });

function bindControls() {
  document.getElementById("btn-leave-friend").addEventListener("click", leaveFriendGarden);
  document.getElementById("nav-btn-ground").addEventListener("click", () => { STATE.visitingFriend = null; STATE.map = "ground"; if (STATE.selectedTool?.type === "wood_axe" || STATE.selectedTool?.type === "pickaxe") STATE.selectedTool = null; SFX.click(); updateHUD(); });
  document.getElementById("nav-btn-clouds").addEventListener("click", () => { STATE.visitingFriend = null; STATE.map = "clouds"; STATE.floorBottom = 1; if (STATE.selectedTool?.type === "wood_axe" || STATE.selectedTool?.type === "pickaxe") STATE.selectedTool = null; SFX.click(); updateHUD(); });
  document.getElementById("nav-btn-twilight").addEventListener("click", () => openKingdomModal());
  document.getElementById("nav-btn-arena").addEventListener("click", () => { if(!canEnterMap("arena"))return; STATE.map = "arena"; SFX.click(); updateHUD(); });
  document.getElementById("nav-btn-mushroom").addEventListener("click", () => { if(!canEnterMap("mushroom"))return; STATE.map = "mushroom"; SFX.click(); updateHUD(); });
  document.getElementById("btn-cauldron").addEventListener("click", () => openUpgradePotModal());

  document.getElementById("btn-shovel-tool").addEventListener("click", () => {
    SFX.click();
    closePotActionMenu(); STATE.movingPot = null; STATE.movingDecor = null; STATE.movingMachine = null;
    STATE.selectedTool = (STATE.selectedTool && STATE.selectedTool.type === "shovel") ? null : { type: "shovel", id: "shovel" };
    updateHUD();
  });

  window.stepFloorUp = function() {
    SFX.click();
    if (STATE.map === "ground") { STATE.map = "clouds"; STATE.floorBottom = 1; }
    else if (STATE.map === "clouds") {
      if (STATE.visitingFriend) {if(STATE.floorBottom<1)STATE.floorBottom=1;else showToast("Đã hết tầng vườn bạn.");}
      else if (STATE.floorBottom<Math.min(19,maxCloudFloor())) STATE.floorBottom++;
      else if(maxCloudFloor()===20&&STATE.floorBottom<20)STATE.floorBottom=20;
      else openCloudUnlockModal();
    } else if (STATE.map === "mushroom") {
      if (STATE.mushroomFloor > 1) STATE.mushroomFloor--;
      else showToast("Rừng Nấm Đêm đi xuống dưới — hãy lăn xuống để khám phá các khu sâu hơn!");
    }
    updateHUD();
  };
  window.stepFloorDown = function() {
    SFX.click();
    if (STATE.map === "clouds") {
      if (STATE.floorBottom === 20) STATE.floorBottom = 18;
      else if (STATE.floorBottom > 1) STATE.floorBottom--;
      else STATE.map = "ground";
    } else if (STATE.map === "twilight") {
      STATE.map = "clouds"; STATE.floorBottom = Math.max(1,Math.min(19,maxCloudFloor()-1));
    } else if (STATE.map === "mushroom") {
      if (STATE.mushroomFloor < 4) {if(canEnterMushroomFloor(STATE.mushroomFloor+1))STATE.mushroomFloor++;}
      else showToast("Bạn đang ở khu sâu nhất của Rừng Nấm Đêm (Khu 4)!");
    }
    updateHUD();
  };
  document.querySelectorAll(".mush-zbtn").forEach(btn => {
    btn.addEventListener("click", () => {
      SFX.click();
      const f=parseInt(btn.dataset.mfloor,10);if(!canEnterMushroomFloor(f))return;STATE.mushroomFloor=f;
      updateHUD();
    });
  });
  document.getElementById("nav-btn-up").addEventListener("click", window.stepFloorUp);
  document.getElementById("nav-btn-down").addEventListener("click", window.stepFloorDown);

  document.getElementById("farmer-npc-btn").addEventListener("click", harvestAllCurrentMap);
  document.getElementById("btn-open-shop").addEventListener("click", () => openShopModal("pots"));
  document.getElementById("btn-open-house").addEventListener("click", openHouseModal);
  document.getElementById("btn-xmas-gift").addEventListener("click", openChristmasModal);
  document.getElementById("btn-lucky-cat").addEventListener("click", openLuckyWheelModal);
  document.getElementById("btn-camera").addEventListener("click", () => {
    SFX.click();
    let snapUrl = "";
    try { snapUrl = canvas.toDataURL("image/png"); } catch (e) {}
    showModal(`
      <div class="kvtm-modal-header">Chụp Hình</div>
      <div style="display:flex;gap:16px;align-items:center;padding:8px 6px;">
        <div style="flex:0 0 235px;border:3px solid #ffe885;border-radius:10px;overflow:hidden;box-shadow:0 4px 12px rgba(0,0,0,0.45);background:#1b3b6f;">
          ${snapUrl ? `<img src="${snapUrl}" style="width:100%;height:144px;object-fit:cover;display:block;" alt="Ảnh khu vườn" />` : `<div style="height:144px;display:flex;align-items:center;justify-content:center;color:#fff;">Ảnh Khu Vườn</div>`}
        </div>
        <div style="flex:1;min-width:0;font-size:12.5px;line-height:1.55;color:#fff8dc;font-weight:600;text-shadow:0 1px 2px #000;">
          Chụp ảnh offline để nhận <span style="color:#ffe45e;font-weight:800;">Tiền Vàng</span>, <span style="color:#8dff70;font-weight:800;">Điểm Kinh Nghiệm</span> và <span style="color:#7ef4ff;font-weight:800;">Cỏ 4 Lá</span>. Mỗi ngày nhận quà 1 lần chia sẻ cùng bạn bè!
          <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:14px;">
            <button type="button" class="kvtm-btn green" id="btn-snap-share">Đồng ý</button>
            <button type="button" class="kvtm-btn blue" id="btn-snap-dl">Tải ảnh PNG</button>
          </div>
        </div>
      </div>
    `, false);
    document.getElementById("btn-snap-dl").addEventListener("click", () => {
      if (!snapUrl) return;
      const a = document.createElement("a");
      a.download = "khu_vuon_tren_may.png"; a.href = snapUrl; a.click();
      showToast("Đã tải ảnh khu vườn PNG về máy!");
    });
    document.getElementById("btn-snap-share").addEventListener("click", () => {
      if (STATE.visitingFriend) { showToast("Không thể nhận quà chụp ảnh khi đang thăm vườn bạn."); return; }
      syncDaily();
      if(STATE.daily.photoClaims>=1){showToast("Đã nhận quà chụp ảnh hôm nay.");return;}
      STATE.daily.photoClaims++; STATE.gold += 100; STATE.clover += 1;
      SFX.levelUp(); updateHUD();
      showModal(`
        <div class="kvtm-modal-header">Quà Tặng Chụp Hình</div>
        <div style="text-align:center;padding:8px 10px;color:#fff8dc;font-weight:700;">
          <div style="margin-bottom:8px;">Chúc mừng bạn đã nhận được phần thưởng chụp ảnh khu vườn!</div>
          <div style="font-size:14px;color:#ffe66d;font-weight:900;margin-bottom:12px;">+100 Vàng • +1 Cỏ 4 Lá</div>
          <button type="button" class="kvtm-btn green" id="btn-snap-ok">Nhận</button>
        </div>
      `, true);
      document.getElementById("btn-snap-ok").addEventListener("click", () => { SFX.click(); closeModal(); });
    });
  });
  document.getElementById("btn-trophy-info").addEventListener("click", openLeaderboardModal);
  const btnDQ = document.getElementById("btn-daily-quests");
  if (btnDQ) btnDQ.addEventListener("click", openQuestsModal);
  document.getElementById("btn-sound").addEventListener("click", () => {
    const nextMuted = !SFX.muted;
    SFX.muted = nextMuted;
    STATE.autoCtrl.sound=!nextMuted;
    scheduleProgress();
    BGM.setMuted(nextMuted);
    showToast(nextMuted ? "Đã tắt nhạc nền & âm thanh" : "Đã bật nhạc nền & âm thanh");
  });
  BGM.init();
  const btnPS = document.getElementById("btn-personal-skills");
  if (btnPS) btnPS.addEventListener("click", openPersonalSkillsModal);
  const btnExp = document.getElementById("btn-expedition-map");
  if (btnExp) btnExp.addEventListener("click", openExpeditionMapModal);
  // Live Auto-Control Bot loop (runs when options in "Điều khiển tự động" are checked)
  setInterval(() => {
    const ac = STATE.autoCtrl;
    if(!ac||STATE.visitingFriend)return;
    if(STATE.map==="twilight"&&ac.butterflyHarvest&&STATE.netEnergy>0){const b=STATE.butterflies.find(b=>b.alive);if(b)catchButterfly(b);}
    if(STATE.map!=="clouds")return;
    let changed = false;
    for (let f = 1; f <= maxCloudFloor(); f++) {
      const slots = STATE.floors[f];
      if (!slots) continue;
      if(ac.autoFeed)changed=feedGuardian(f)||changed;
      for (let i = 0; i < slots.length; i++) {
        const s = slots[i];
        if (!s || !s.pot) continue;
        if (ac.autoCatchBug && s.bug) {
          catchBugOnSlot(s,278+i*66,430); changed = true;
        }
        if (ac.autoWater && s.seed && !s.watered && getGrowthProgress(s) < 1) {
          changed=waterCrop(s)||changed;
        }
        if(ac.autoFert && FERTILIZERS[ac.autoFert] && s.seed && !s.fertilized && (STATE.inventory[ac.autoFert]||0)>0 && getGrowthProgress(s)<1){changed=fertilizeCrop(s,ac.autoFert)||changed;}
        if (ac.autoHarvest && s.seed && SEEDS[s.seed] && getGrowthProgress(s) >= 1) {
          harvestSlot(s,278+i*66,430,f,true);
          changed = true;
        }
        if (ac.autoSeed && SEEDS[ac.autoSeed] && canUseSeed(ac.autoSeed) && !s.seed && (STATE.inventory[ac.autoSeed] || 0) > 0) {
          if(plantCrop(s,ac.autoSeed,"clouds")){if(ac.autoWater)waterCrop(s);changed=true;}
        }
      }
    }
    changed=guardianCareTick()||changed;
    if (changed) updateHUD();
  }, 1800);


  // ===== RỪNG NẤM ĐÊM: TỰ DO SẮP XẾP & TRANG TRÍ =====
  function syncMushDecoUI() {
    document.getElementById("mush-btn-move")?.classList.toggle("active", STATE.mushEditMode);
    document.getElementById("mush-btn-erase")?.classList.toggle("active", STATE.mushEraseMode);
    document.querySelectorAll(".mush-place-btn").forEach(b => {
      b.classList.toggle("active", STATE.mushPlaceDecor === b.dataset.mdec);
    });
  }
  function applyMushPreset(mode) {
    const mf = STATE.mushroomFloor === 2 ? 2 : 1;
    const list = mf === 1 ? STATE.mushroomSlots : STATE.mushroomFloor2;
    const decs = [];
    if (mode === "heart") {
      // Classic glowing Heart formation (1:1 inspired by user screenshot!)
      const heartPts = [
        [330, 210], [425, 210], [555, 210], [650, 210],
        [255, 265], [490, 255], [725, 265],
        [295, 330], [685, 330],
        [385, 390], [595, 390],
        [490, 442]
      ];
      list.forEach((s, i) => {
        const pt = heartPts[i % heartPts.length];
        s.x = pt[0] + (i >= heartPts.length ? 30 : 0);
        s.y = pt[1];
      });
      // Glowing purple & orange mushrooms flanking left & right + neon ferns inside the heart
      [
        ["mush_dec_purple", 128, 308, 1.05], ["mush_dec_orange", 168, 322, 0.86],
        ["mush_dec_glowflower", 136, 360, 0.85], ["mush_dec_purple", 128, 412, 1.08], ["mush_dec_orange", 172, 422, 0.88],
        ["mush_dec_glowflower", 418, 295, 0.88], ["mush_dec_glowflower", 562, 295, 0.88],
        ["mush_dec_glowflower", 490, 345, 0.92], ["mush_dec_bush", 425, 355, 0.82], ["mush_dec_bush", 555, 355, 0.82],
        ["mush_dec_orange", 815, 328, 0.92], ["mush_dec_purple", 856, 365, 0.98],
        ["mush_dec_orange", 828, 416, 0.92], ["mush_dec_glowflower", 872, 412, 0.9]
      ].forEach(([id, x, y, s]) => decs.push({ id, x, y, s }));
      showToast("Đã xếp đội hình Trái Tim phát sáng! Bật 'Xếp Tự Do' để kéo chỉnh thêm nhé.");
    } else if (mode === "word") {
      // Artistic "SIN" formation with glowing bushes (S), pots (I + N), and purple mushrooms!
      const sinPots = [
        [345, 225], [345, 275], [345, 325], [345, 375], [345, 425],
        [435, 315], [475, 360], [515, 405],
        [495, 255], [565, 225], [565, 425], [435, 260]
      ];
      list.forEach((s, i) => {
        const pt = sinPots[i % sinPots.length];
        s.x = pt[0]; s.y = pt[1];
      });
      // Letter "S" on left made of glowing green bushes
      [
        [240, 248], [195, 248], [160, 275], [195, 310], [238, 338], [248, 378], [210, 406], [162, 402]
      ].forEach(([x, y]) => decs.push({ id: "mush_dec_bush", x, y, s: 0.94 }));
      // Glowing purple mushrooms & orange cluster on the right
      [
        ["mush_dec_purple", 650, 248, 1.02], ["mush_dec_purple", 688, 298, 0.98],
        ["mush_dec_purple", 730, 345, 1.04], ["mush_dec_purple", 675, 398, 1.0],
        ["mush_dec_purple", 795, 260, 0.96], ["mush_dec_purple", 765, 300, 0.96],
        ["mush_dec_orange", 762, 420, 0.92], ["mush_dec_bush", 815, 420, 1.02], ["mush_dec_orange", 865, 418, 0.92],
        ["mush_dec_glowflower", 108, 348, 0.95]
      ].forEach(([id, x, y, s]) => decs.push({ id, x, y, s }));
      showToast("Đã xếp nghệ thuật Rừng Nấm Đêm phong cách xếp chữ phát sáng!");
    } else {
      // Classic 2-row glowing arc
      const arcPts = [
        [205, 255], [315, 232], [435, 222], [555, 222], [675, 232], [785, 255],
        [190, 385], [308, 408], [432, 420], [558, 420], [682, 408], [800, 385]
      ];
      list.forEach((s, i) => {
        const pt = arcPts[i % arcPts.length];
        s.x = pt[0]; s.y = pt[1];
      });
      [
        ["mush_dec_purple", 118, 270, 1.0], ["mush_dec_orange", 156, 316, 0.88],
        ["mush_dec_bush", 132, 392, 1.05], ["mush_dec_glowflower", 830, 295, 0.98],
        ["mush_dec_purple", 852, 356, 0.96], ["mush_dec_orange", 805, 405, 0.92]
      ].forEach(([id, x, y, s]) => decs.push({ id, x, y, s }));
      showToast("Đã xếp lại đội hình Vòng Cung cổ điển!");
    }
    STATE.mushroomDecors[mf] = arrangeOwnedDecorations(STATE.mushroomDecors[mf]||[],decs);
    SFX.levelUp();updateHUD();
  }

  document.getElementById("mush-btn-move")?.addEventListener("click", () => {
    SFX.click();
    STATE.mushEditMode = !STATE.mushEditMode;
    if (STATE.mushEditMode) { STATE.mushPlaceDecor = null; STATE.mushEraseMode = false; setTool(null); showToast("Chế độ Xếp Tự Do: Kéo thả bất kỳ chậu hoặc đồ trang trí nào!"); }
    syncMushDecoUI();
  });
  document.querySelectorAll(".mush-place-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      SFX.click();
      const id = btn.dataset.mdec;
      STATE.mushPlaceDecor = STATE.mushPlaceDecor === id ? null : id;
      if (STATE.mushPlaceDecor) { STATE.mushEditMode = false; STATE.mushEraseMode = false; setTool(null); updateHUD(); showToast("Bấm vào bãi cỏ Rừng Nấm để đặt vật phẩm trang trí phát sáng!"); }
      syncMushDecoUI();
    });
  });
  document.getElementById("mush-btn-erase")?.addEventListener("click", () => {
    SFX.click();
    STATE.mushEraseMode = !STATE.mushEraseMode;
    if (STATE.mushEraseMode) { STATE.mushEditMode = false; STATE.mushPlaceDecor = null; setTool(null); updateHUD(); showToast("Bấm vào đồ trang trí trên bãi cỏ để gỡ bỏ."); }
    syncMushDecoUI();
  });
  document.getElementById("mush-preset-heart")?.addEventListener("click", () => applyMushPreset("heart"));
  document.getElementById("mush-preset-word")?.addEventListener("click", () => applyMushPreset("word"));
  document.getElementById("mush-preset-arc")?.addEventListener("click", () => applyMushPreset("arc"));

  document.getElementById("btn-left-play").addEventListener("click", () => {
    SFX.click();
    const cap = document.getElementById("left-icon-capsule");
    if (cap) cap.classList.toggle("collapsed");
  });
  document.getElementById("btn-left-clover").addEventListener("click", openLuckyWheelModal);
  document.getElementById("btn-left-gear").addEventListener("click", openAutoControlModal);
  document.getElementById("btn-left-couple").addEventListener("click", () => { STATE.activeTab = "friends"; document.querySelectorAll(".tab-btn[data-tab]").forEach(b => b.classList.toggle("active", b.dataset.tab === "friends")); SFX.click(); updateHUD(); });
  document.getElementById("btn-giftcode").addEventListener("click", openGiftcodeModal);
  document.getElementById("chip-twilight-net").addEventListener("click", () => {
    SFX.click();
    STATE.selectedTool = (STATE.selectedTool && STATE.selectedTool.type === "bug_net") ? null : { type: "bug_net", id: "bug_net" };
    if (STATE.selectedTool) showToast("Đã cầm Vợt Bắt Bọ! Nhấp hoặc giữ chuột lướt qua các con Bướm để bắt.");
    updateHUD();
  });
  const hideChestMenu = () => {
    const cm = document.getElementById("arena-chest-menu");
    if (cm) cm.classList.add("hidden");
  };
  function openArenaFormationModal() {
    SFX.click();
    const allies = STATE.battle.allies || [];
    const cards = allies.map((u, idx) => {
      const combat = warriorCombatStats(u);
      const power = Math.floor(1.05 * (combat.hp + 5 * combat.atk));
      return `
        <div style="display:flex;align-items:center;gap:10px;background:rgba(255,248,225,0.92);border:2px solid #b57c2c;border-radius:10px;padding:8px 10px;color:#3d2208;">
          <img src="${ASSET_DATA[u.id] || ""}" style="width:46px;height:52px;object-fit:contain;" alt="${escapeHtml(u.name)}" />
          <div style="flex:1;min-width:0;">
            <div style="font-weight:900;font-size:13px;color:#7a3800;">${escapeHtml(u.name)} <span style="color:#1b7a2c;">(Lv.${u.lvl || 2})</span></div>
            <div style="font-size:11.5px;margin-top:2px;">Công: <b>${combat.atk}</b> • Máu: <b>${combat.hp}</b> • Sức mạnh: <b>${power}</b></div>
          </div>
          <button class="kvtm-btn gold" data-form-eq="${idx}" style="padding:5px 10px;font-size:11.5px;">Trang Bị</button>
        </div>`;
    }).join("");
    showModal(`
      <div class="kvtm-modal-header">Đội Hình Chiến Binh</div>
      <div style="padding:10px 12px;display:flex;flex-direction:column;gap:8px;">
        <div style="font-size:12px;color:#fff7c8;text-align:center;text-shadow:0 1px 2px #000;">Đội hình đang ra trận tại Đấu Trường Lâu Đài (3 Chiến Binh)</div>
        ${cards}
        <div style="display:flex;justify-content:center;gap:8px;margin-top:4px;">
          <button class="kvtm-btn" id="btn-form-close">Đóng</button>
        </div>
      </div>
    `);
    document.querySelectorAll("[data-form-eq]").forEach(b => {
      b.addEventListener("click", () => openWarriorUpgradeModal(parseInt(b.dataset.formEq, 10) || 0));
    });
    const bc = document.getElementById("btn-form-close");
    if (bc) bc.addEventListener("click", closeModal);
  }
  document.getElementById("btn-chest-formation").addEventListener("click", () => { hideChestMenu(); openArenaFormationModal(); });
  document.getElementById("btn-chest-upgrade").addEventListener("click", () => {
    hideChestMenu(); SFX.click();
    openWarriorUpgradeModal(0);
    showToast("Chọn nút Thăng Cấp để nâng cấp chiến binh lên cấp tiếp theo!");
  });
  document.getElementById("btn-chest-craft").addEventListener("click", () => {
    hideChestMenu(); SFX.click();
    openWarriorUpgradeModal(0);
    showToast("Chọn Ghép Trang Bị hoặc Đổi May Mắn để nâng sao trang bị!");
  });
  document.getElementById("btn-chest-equip").addEventListener("click", () => { hideChestMenu(); SFX.click(); openWarriorUpgradeModal(0); });
  document.getElementById("chip-mush-book").addEventListener("click", openQuestsModal);
  document.getElementById("btn-profile-info").addEventListener("click", openProfileModal);
  const arenaButton = document.getElementById("btn-start-battle");
  if (arenaButton) arenaButton.addEventListener("click", startArenaBattle);
  document.getElementById("btn-clear-tool").addEventListener("click", () => { STATE.selectedTool = null; SFX.click(); updateHUD(); });
  document.getElementById("btn-dock-min").addEventListener("click", () => {
    SFX.click();
    const w = document.getElementById("bottom-dock-wrap");
    const min = w.classList.toggle("minimized");
    
  });
  document.getElementById("btn-dock-prev").addEventListener("click", () => {
    SFX.click();
    const tray = document.getElementById("dock-tray");
    if (tray.scrollLeft <= 4) tray.scrollTo({ left: tray.scrollWidth, behavior: "smooth" });
    else tray.scrollBy({ left: -208, behavior: "smooth" });
  });
  document.getElementById("btn-dock-next").addEventListener("click", () => {
    SFX.click();
    const tray = document.getElementById("dock-tray");
    if (tray.scrollLeft + tray.clientWidth >= tray.scrollWidth - 8) tray.scrollTo({ left: 0, behavior: "smooth" });
    else tray.scrollBy({ left: 208, behavior: "smooth" });
  });
  document.getElementById("btn-tab-undo").addEventListener("click", () => { STATE.selectedTool = null; SFX.click(); updateHUD(); showToast("Đã hủy chọn vật phẩm."); });



  document.querySelectorAll(".tab-btn[data-tab]").forEach(btn => {
    btn.addEventListener("click", () => {
      SFX.click();
      document.getElementById("bottom-dock-wrap").classList.remove("minimized");
      document.querySelectorAll(".tab-btn[data-tab]").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      STATE.activeTab = btn.dataset.tab;
      renderDock();
    });
  });

  document.getElementById("modal-backdrop").addEventListener("click", e => { if (e.target.id === "modal-backdrop") closeModal(); });
  document.getElementById("btn-enter-game").addEventListener("click", () => { SFX.init(); SFX.levelUp(); document.getElementById("loading-screen").classList.add("hidden"); });
}

