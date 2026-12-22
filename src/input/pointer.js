// ===== CUSTOM GLOVE CURSOR + HOVER POP + CLICK-AND-HOLD DRAG SWEEP =====
const gameShell = document.getElementById("game-shell");
const cursorEl = document.getElementById("custom-cursor");

function getShellPos(e) {
  const rect = gameShell.getBoundingClientRect();
  return { x: (e.clientX - rect.left) * (VW / rect.width), y: (e.clientY - rect.top) * (VH / rect.height) };
}

function findSlotAt(x, y) {
  if (STATE.map === "clouds") {
    const pair = STATE.floorBottom >= 20 ? [20] : [STATE.floorBottom, STATE.floorBottom + 1];
    for (let idx = 0; idx < pair.length; idx++) {
      const fNum = pair[idx], baseY = idx === 0 ? 430 : 228;
      if (!cloudUnlocked(fNum)) continue;
      const slots = getActiveFloors()[fNum] || [];
      const anchorY = idx === 0 ? 284 : 22;
      const isDecorMode = !!STATE.movingDecor || (STATE.selectedTool && (STATE.selectedTool.type === "decor" || STATE.selectedTool.type === "shovel"));
      for (let i = 0; i < slots.length; i++) {
        const sx = 278 + i * 66;
        const inDecorHit = (fNum < 20 && Math.abs(x - sx) <= 29 && y >= anchorY - 4 && y <= anchorY + 66);
        // Hanging decoration hitbox ALWAYS takes priority over the pot/flower below it
        if (inDecorHit && (STATE.movingDecor || isDecorMode || slots[i].decor)) {
          return { key: `c_${fNum}_${i}`, slot: slots[i], x: sx, y: baseY, allowPot: true, allowDecor: true, fNum, idx: i, isDecorHover: true, decorY: anchorY };
        }
        const inPotArea = (Math.abs(x - sx) <= 33 && y >= baseY - 82 && y <= baseY + 46);
        if (inPotArea) {
          return { key: `c_${fNum}_${i}`, slot: slots[i], x: sx, y: baseY, allowPot: true, allowDecor: true, fNum, idx: i };
        }
      }
    }
  } else if (STATE.map === "twilight") {
    for (let i = 0; i < STATE.twilightSlots.length; i++) {
      const s = STATE.twilightSlots[i];
      if (Math.hypot(x - s.x, y - (s.y - 8)) < 38) return { key: `tw_${i}`, slot: s, x: s.x, y: s.y, allowPot: true, allowDecor: false, idx: i };
    }
  } else if (STATE.map === "mushroom") {
    if (STATE.mushroomFloor === 1 || STATE.mushroomFloor === 2) {
      const list = STATE.mushroomFloor === 1 ? STATE.mushroomSlots : STATE.mushroomFloor2;
      for (let i = 0; i < list.length; i++) {
        const s = list[i];
        if (Math.hypot(x - s.x, y - (s.y - 10)) < 42) return { key: `mu${STATE.mushroomFloor}_${i}`, slot: s, x: s.x, y: s.y, allowPot: true, allowDecor: false, idx: i, fNum: `mush_${STATE.mushroomFloor}` };
      }
    } else if (STATE.mushroomFloor === 3) {
      for (let i = 0; i < STATE.pearlClams.length; i++) {
        const cl = STATE.pearlClams[i];
        if (Math.hypot(x - cl.x, y - cl.y) < 46) return { key: `cl_${i}`, clam: cl, x: cl.x, y: cl.y, isClam: true };
      }
    } else if (STATE.mushroomFloor === 4) {
      for (let i = 0; i < STATE.greenhouseSlots.length; i++) {
        const s = STATE.greenhouseSlots[i];
        if (Math.hypot(x - s.x, y - (s.y - 8)) < 40) return { key: `gh_${i}`, slot: s, x: s.x, y: s.y, allowPot: false, allowDecor: false, isGreenhouse: true };
      }
    }
  }
  return null;
}

gameShell.addEventListener("mousemove", e => {
  const { x, y } = getShellPos(e);
  STATE.mouse = { x, y };
  cursorEl.style.left = x + "px";
  cursorEl.style.top = y + "px";
  cursorEl.classList.add("visible");

  if (STATE.map === "ground") {
    STATE.hoverTooltip = (x > 215 && x < 430 && y > 165 && y < 465) ? "tree" : null;
    STATE.hoverSlot = null;
  STATE.hoverMushMachine = false;
    STATE.hoverWarrior = null;
  } else {
    // Classic KVTM: gliding mouse over dropped coins on clouds picks them up automatically!
    for (const c of STATE.droppedCoins) {
      if (!c.collecting && c.map === STATE.map && Math.hypot(x - c.x, y - c.y) < 32) {
        c.collecting = true;
        SFX.click();
        addFloatText(c.x, c.y - 16, `+${fmt(c.value)} Vàng`, "#ffe854");
      }
    }
    STATE.hoverTooltip = null;
    STATE.hoverStarIdx = -1;
    if (STATE.map === "twilight") {
      for (let si = 0; si < STATE.kingdomStars.length; si++) {
        const st = STATE.kingdomStars[si];
        if (Math.hypot(x - st.x, y - st.y) < 26) { STATE.hoverStarIdx = si; break; }
      }
    }
    const hit = findSlotAt(x, y);
    STATE.hoverSlot = hit;
    STATE.hoverMushMachine = (STATE.map === "mushroom" && (STATE.mushroomFloor === 1 || STATE.mushroomFloor === 2) && (() => { const mm = getMushMachine(STATE.mushroomFloor); return mm && Math.hypot(x - mm.x, y - (mm.y - 8)) < 68; })());
    STATE.hoverWarrior = null;
    if (STATE.map === "arena") {
      for (const a of STATE.battle.allies) {
        if (a.hp > 0 && Math.hypot(x - a.x, y - a.y) < 34) { STATE.hoverWarrior = { unit: a, isEnemy: false }; break; }
      }
      if (!STATE.hoverWarrior) {
        for (const en of STATE.battle.enemies) {
          if (en.hp > 0 && Math.hypot(x - en.x, y - en.y) < 36) { STATE.hoverWarrior = { unit: en, isEnemy: true }; break; }
        }
      }
    }
    // Promote pending bare-hand pot drag in Mushroom Forest once moved > 7px
    if (STATE.isPointerDown && STATE.mushDragPending && !STATE.mushDragItem && STATE.map === "mushroom" && (STATE.mushroomFloor === 1 || STATE.mushroomFloor === 2)) {
      if (Math.hypot(x - STATE.mushDragPending.startX, y - STATE.mushDragPending.startY) > 7) {
        STATE.mushDragItem = { kind: STATE.mushDragPending.kind || "pot", item: STATE.mushDragPending.item };
        STATE.mushDragPending = null;
      }
    }
    // Freeform dragging pots (with their tiny dirt patch) or glowing floor decorations in Mushroom Forest (Zones 1 & 2)
    if (STATE.isPointerDown && STATE.mushDragItem && STATE.map === "mushroom" && (STATE.mushroomFloor === 1 || STATE.mushroomFloor === 2)) {
      STATE.mushDragItem.item.x = Math.max(80, Math.min(890, Math.round(x)));
      STATE.mushDragItem.item.y = Math.max(185, Math.min(468, Math.round(y)));
      return;
    }
    // Catching live Fireflies in Mushroom Zone 5 (Ngôi Nhà Đom Đóm) with Bug Net!
    if (STATE.map === "mushroom" && STATE.mushroomFloor === 5 && STATE.selectedTool && STATE.selectedTool.type === "bug_net" && STATE.isPointerDown) {
      for (let i = STATE.roomFireflies.length - 1; i >= 0; i--) {
        const f = STATE.roomFireflies[i];
        if (STATE.netEnergy>0 && Math.hypot(x - f.x, y - f.y) < 32) {
          STATE.roomFireflies.splice(i, 1);
          STATE.fireflyCount++; STATE.netEnergy = Math.max(0, STATE.netEnergy - 1);
          STATE.gold += 120; STATE.stats.bugsCaught++;
          SFX.harvest(); addCareAnim("net", f.x, f.y);
          addFloatText(f.x, f.y - 14, "+1 Đom Đóm • +120 Vàng", "#ffe854");
          gainExp(12); updateHUD();
        }
      }
    }
    // Real Bug Net catching fluttering butterflies on Twilight Kingdom!
    if (STATE.map === "twilight" && STATE.selectedTool && STATE.selectedTool.type === "bug_net" && STATE.isPointerDown) {
      STATE.butterflies.forEach(bf => {
        if (STATE.netEnergy>0 && bf.alive && Math.hypot(x - bf.x, y - bf.y) < 34) {
          if(catchButterfly(bf))addCareAnim("net",bf.x,bf.y);
          
        }
      });
    }
    // CLICK-AND-HOLD DRAG SWEEP: glide across pots / greenhouse / clams (strictly obeys equipped tool!)
    if (STATE.isPointerDown && STATE.map === "mushroom" && STATE.mushroomFloor === 3 && !STATE.selectedTool) {
      for (const cl of STATE.pearlClams) {
        if (Date.now() >= cl.readyAt && Math.hypot(x - cl.x, y - cl.y) < 42) harvestPearlClam(cl);
      }
    }
    if (STATE.isPointerDown && STATE.pendingMenuClick) {
      if (Math.hypot(x - STATE.pendingMenuClick.startX, y - STATE.pendingMenuClick.startY) > 6) {
        STATE.pendingMenuClick = null;
      }
    }
    if (STATE.isPointerDown && hit && !hit.isClam && STATE.lastSweptKey !== hit.key) {
      STATE.lastSweptKey = hit.key;
      if (hit.isGreenhouse) {
        if (!STATE.selectedTool) {
          if (getGrowthProgress(hit.slot) >= 1) harvestGreenhouseSlot(hit.slot);
        } else if (STATE.selectedTool.type === "water" || STATE.selectedTool.type === "fert") {
          interactWithSlot(hit.slot, hit.x, hit.y, false, false, null, true);
        }
      } else if (!STATE.movingDecor && !STATE.movingPot && !hit.isDecorHover) {
        interactWithSlot(hit.slot, hit.x, hit.y, hit.allowPot, hit.allowDecor, hit.fNum, true);
      }
    }
  }
});

gameShell.addEventListener("mouseleave", () => {
  cursorEl.classList.remove("visible", "pressing");
  STATE.isPointerDown = false;
  STATE.pendingMenuClick = null;
  STATE.hoverSlot = null;
  STATE.hoverWarrior = null;
});

gameShell.addEventListener("mousedown", e => {
  if (STATE.potMenu && !e.target.closest("#pot-action-menu")) closePotActionMenu();
  if (e.button !== 0) return;
  SFX.init();
  cursorEl.classList.add("pressing");
  if (e.target === canvas) {
    STATE.isPointerDown = true;
    STATE.lastSweptKey = null;
    const { x, y } = getShellPos(e);
    // Check if user clicked a Pet Monkey on Cloud Floors first
    if (STATE.map === "clouds") {
      const pair = STATE.floorBottom >= 20 ? [20] : [STATE.floorBottom, STATE.floorBottom + 1];
      for (let idx = 0; idx < pair.length; idx++) {
        const fNum = pair[idx], baseY = idx === 0 ? 430 : 228;
        if(!cloudUnlocked(fNum)) continue;
        if (Math.abs(x - 194) < 36 && Math.abs(y - (baseY - 6)) < 48) {
          const mk = getActiveMonkeys()[fNum];
          if (STATE.selectedTool && STATE.selectedTool.type === "pet") {
            placePetOnFloor(fNum, STATE.selectedTool.id, 194, baseY + 6);
            return;
          }
          if (STATE.selectedTool && STATE.selectedTool.type === "banana") {
            feedMonkey(fNum, 194, baseY + 6);
            return;
          }
          if (STATE.selectedTool && STATE.selectedTool.type === "shovel") {
            showToast("Xẻng chỉ dùng để nhổ cây! Dùng tay không nhấp vào thú cưng để chọn Cất vào kho nhé.");
            return;
          }
          if (mk && mk.petId) {
            // Clicking directly on the hungry banana bubble feeds immediately; clicking the pet opens Cho ăn / Cất vào menu!
            if (STATE.visitingFriend || (Date.now() >= (mk.fedUntil || 0) && y < baseY - 18)) {
              feedMonkey(fNum, 194, baseY + 6);
            } else {
              openPetActionMenu(fNum, 194, baseY + 6);
            }
          }
          return;
        }
      }
    }
    if (STATE.map === "twilight") {
      // 1) Click on any of the 4 Constellation Stars to activate/deactivate
      for (let si = 0; si < STATE.kingdomStars.length; si++) {
        const st = STATE.kingdomStars[si];
        if (Math.hypot(x - st.x, y - st.y) < 26) {
          openKingdomStarModal(st);
          return;
        }
      }
      // 2) Click on Kingdom Fairy (with Kẹo Mút or bare-hand quick feed!)
      const kf = STATE.kingdomFairy;
      if (Math.hypot(x - kf.x, y - kf.y) < 46 || Math.hypot(x - (kf.x + 6), y - (kf.y - 56)) < 26) {
        if (Date.now() < kf.fedUntil && (!STATE.selectedTool || STATE.selectedTool.type !== "lollipop")) {
          showToast("Nàng Tiên đang no kẹo và chăm chỉ bắt bướm (+20% EXP)!");
        } else {
          feedKingdomFairy(kf.x, kf.y);
        }
        return;
      }
    }
    if (STATE.map === "twilight" && STATE.selectedTool && STATE.selectedTool.type === "bug_net") {
      addCareAnim("net", x, y);
      let caught = false;
      STATE.butterflies.forEach(bf => {
        if (STATE.netEnergy>0 && bf.alive && Math.hypot(x - bf.x, y - bf.y) < 38) {
          caught=catchButterfly(bf)||caught;
          
        }
      });
      if (caught) return;
    }
    if (STATE.map === "mushroom" && (STATE.mushroomFloor === 1 || STATE.mushroomFloor === 2)) {
      const mf = STATE.mushroomFloor;
      const list = mf === 1 ? STATE.mushroomSlots : STATE.mushroomFloor2;
      const decs = STATE.mushroomDecors[mf] || (STATE.mushroomDecors[mf] = []);
      // 0a) Place Lò Luyện Nấm when in unified "Di chuyển" mode
      if (STATE.movingMachine && STATE.movingMachine.floor === mf) {
        if (y >= 175 && y <= 468 && x >= 80 && x <= 890) {
          STATE.movingMachine.item.x = Math.round(x);
          STATE.movingMachine.item.y = Math.round(y);
          STATE.movingMachine = null;
          SFX.plant(); addBurst(x, y);
          addFloatText(x, y - 34, "Đã di chuyển Lò Luyện Nấm!", "#80f0ff");
          updateHUD(); return;
        } else {
          showToast("Hãy nhấp vào khoảng đất trống trong Rừng Nấm Đêm để đặt Lò Luyện Nấm!");
          return;
        }
      }
      // 0b) Click Lò Luyện Nấm -> open unified action menu (Nâng cấp, Di chuyển)
      const mmCur = getMushMachine(mf);
      if (mmCur && !STATE.mushEraseMode && !STATE.mushPlaceDecor && !STATE.selectedTool && !STATE.movingPot) {
        if (Math.hypot(x - mmCur.x, y - (mmCur.y - 8)) < 68) {
          SFX.click();
          openMachineActionMenu(mmCur, mf, mmCur.x, mmCur.y - 26);
          return;
        }
      }
      // 1) Erase decoration mode
      if (STATE.mushEraseMode) {
        for (let i = decs.length - 1; i >= 0; i--) {
          if (Math.hypot(x - decs[i].x, y - decs[i].y) < 34) {
            decs.splice(i, 1); SFX.click(); addBurst(x, y);
            showToast("Đã gỡ vật phẩm trang trí!");
            return;
          }
        }
      }
      // 2) Place glowing floor decoration anywhere on the lawn
      if (STATE.mushPlaceDecor && y >= 175 && y <= 468 && x >= 75 && x <= 895) {
        if (decs.length >= 60) { showToast("Khu rừng đã đầy 60 vật phẩm trang trí!"); return; }
        decs.push({ id: STATE.mushPlaceDecor, x: Math.round(x), y: Math.round(y), s: 0.92 + Math.random() * 0.16 });
        SFX.plant(); addBurst(x, y - 6);
        return;
      }
      // 3) Freeform Drag & Arrange mode: grab nearest pot or decoration to drag
      if (STATE.mushEditMode) {
        for (let i = list.length - 1; i >= 0; i--) {
          if (Math.hypot(x - list[i].x, y - list[i].y) < 36) {
            STATE.mushDragItem = { kind: "pot", item: list[i] };
            SFX.click(); return;
          }
        }
        for (let i = decs.length - 1; i >= 0; i--) {
          if (Math.hypot(x - decs[i].x, y - decs[i].y) < 34) {
            STATE.mushDragItem = { kind: "decor", item: decs[i] };
            SFX.click(); return;
          }
        }
      }
      // 4a) Free-form Pot Placement anywhere on Rừng Nấm Đêm lawn — spawns tiny dirt patch automatically!
      if (STATE.selectedTool && STATE.selectedTool.type === "pot" && !findSlotAt(x, y) && y >= 180 && y <= 472 && x >= 78 && x <= 892) {
        const pId = STATE.selectedTool.id;
        if ((STATE.inventory[pId] || 0) <= 0) { showToast("Bạn đã hết loại chậu này! Mua thêm trong Cửa Hàng nhé."); return; }
        if (list.length >= 24) { showToast("Khu Rừng Nấm đã đạt tối đa 24 chậu!"); return; }
        STATE.inventory[pId]--;
        list.push({ x: Math.round(x), y: Math.round(y), pot: pId, seed: null, plantedAt: 0, watered: false, fertBoost: 0, bug: null });
        SFX.plant(); addCareAnim("pot", x, y); addBurst(x, y);
        addFloatText(x, y - 24, `Đặt ${POTS[pId]?.name || "Chậu"}`, "#80f0ff");
        if (STATE.inventory[pId] <= 0) STATE.selectedTool = null;
        renderDock(); updateHUD();
        return;
      }
      // 4b) Placing a Forest Ground Decoration (Cỏ, Dương Xỉ, Nấm phát sáng...) from the Dock!
      if (STATE.selectedTool && STATE.selectedTool.type === "mush_decor" && y >= 175 && y <= 472 && x >= 72 && x <= 898) {
        const dId = STATE.selectedTool.id;
        if ((STATE.inventory[dId] || 0) <= 0) { showToast("Bạn đã hết vật phẩm trang trí này! Mua thêm ở Cửa Hàng nhé."); return; }
        if (decs.length >= 80) { showToast("Khu rừng đã đầy 80 vật phẩm trang trí!"); return; }
        STATE.inventory[dId]--;
        decs.push({ id: dId, x: Math.round(x), y: Math.round(y), s: 0.92 + Math.random() * 0.16 });
        SFX.plant(); addBurst(x, y - 6); renderDock(); updateHUD();
        addFloatText(x, y - 20, `Đặt ${MUSH_DECORS[dId]?.name || "Trang trí"}!`, "#86efac");
        return;
      }
      // 4c) Using Shovel on an empty Pot picks up pot + removes tiny dirt patch; on ground decoration picks it back up
      if (STATE.selectedTool && STATE.selectedTool.type === "shovel") {
        const hitSlot = findSlotAt(x, y);
        if (hitSlot && hitSlot.slot && !hitSlot.slot.seed && hitSlot.slot.pot) {
          showToast("Xẻng chỉ dùng để nhổ cây, không dùng để cất chậu!");
          return;
        }
        if (!hitSlot) {
          for (let i = decs.length - 1; i >= 0; i--) {
            if (Math.hypot(x - decs[i].x, y - decs[i].y) < 34) {
              const removed = decs.splice(i, 1)[0];
              STATE.inventory[removed.id] = (STATE.inventory[removed.id] || 0) + 1;
              SFX.click(); addBurst(x, y); renderDock(); updateHUD();
              addFloatText(x, y - 20, `Cất ${MUSH_DECORS[removed.id]?.name || "Trang trí"} vào kho`, "#86efac");
              return;
            }
          }
        }
      }
      // 4d) Moving a pot in Rừng Nấm Đêm via the unified pot action menu ("Di chuyển"): click anywhere on the lawn to place!
      if (STATE.movingPot && STATE.movingPot.map === "mushroom") {
        const srcSlot = STATE.movingPot.slotRef || list[STATE.movingPot.idx];
        if (!srcSlot || !srcSlot.pot) {
          STATE.movingPot = null; updateHUD(); showToast("Đã hủy di chuyển chậu."); return;
        }
        const hitTarget = findSlotAt(x, y);
        if (hitTarget && hitTarget.slot && hitTarget.slot !== srcSlot && hitTarget.slot.pot && !hitTarget.slot.seed) {
          const tmpPot = hitTarget.slot.pot;
          hitTarget.slot.pot = srcSlot.pot;
          srcSlot.pot = tmpPot;
          STATE.movingPot = null;
          SFX.plant(); addBurst(hitTarget.x, hitTarget.y);
          addFloatText(hitTarget.x, hitTarget.y - 26, "Đã đổi vị trí 2 chậu!", "#ffe978");
          updateHUD(); return;
        } else if (y >= 175 && y <= 472 && x >= 72 && x <= 898) {
          srcSlot.x = Math.round(x);
          srcSlot.y = Math.round(y);
          const pName = POTS[srcSlot.pot]?.name || "chậu";
          STATE.movingPot = null;
          SFX.plant(); addBurst(x, y);
          addFloatText(x, y - 26, `Đã di chuyển ${pName}!`, "#80f0ff");
          updateHUD(); return;
        } else {
          showToast("Hãy nhấp vào khoảng đất trống trong Rừng Nấm Đêm để đặt chậu!");
          return;
        }
      }
    }
    if (STATE.map === "mushroom" && STATE.mushroomFloor === 3) {
      for (const cl of STATE.pearlClams) {
        if (Math.hypot(x - cl.x, y - cl.y) < 46) {
          if (STATE.selectedTool) {
            showToast("Hãy bỏ dụng cụ (nhấp chuột phải) để dùng tay không thu hoạch Sò Ngọc Trai!");
          } else {
            harvestPearlClam(cl);
          }
          return;
        }
      }
    }
    if (STATE.map === "mushroom" && STATE.mushroomFloor === 5) {
      if (STATE.selectedTool && STATE.selectedTool.type === "bug_net") {
        addCareAnim("net", x, y);
        for (let i = STATE.roomFireflies.length - 1; i >= 0; i--) {
          const f = STATE.roomFireflies[i];
          if (STATE.netEnergy>0 && Math.hypot(x - f.x, y - f.y) < 36) {
            STATE.roomFireflies.splice(i, 1);
            STATE.fireflyCount++; STATE.netEnergy = Math.max(0, STATE.netEnergy - 1);
            STATE.gold += 120; STATE.stats.bugsCaught++;
            SFX.harvest(); addFloatText(f.x, f.y - 14, "+1 Đom Đóm • +120 Vàng", "#ffe854");
            gainExp(12); updateHUD(); return;
          }
        }
      }
      if (Math.hypot(x - 488, y - 358) < 52) {
        if (STATE.selectedTool && STATE.selectedTool.type !== "bug_net") {
          showToast("Hãy bỏ dụng cụ hoặc dùng tay không để ấp Trứng Đom Đóm!");
          return;
        }
        if (STATE.roomFireflies.length < 12) {
          const fx = 230 + Math.random() * 500, fy = 180 + Math.random() * 230;
          STATE.roomFireflies.push({ x: fx, y: fy, baseX: fx, baseY: fy, ph: Math.random() * 6.28, r: 7 });
          SFX.levelUp(); addBurst(488, 340);
          showToast("Trứng Đom Đóm vừa nở thêm 1 Đom Đóm! Cầm Vợt góc phải trên để bắt nhé.");
        } else showToast("Phòng đã đạt tối đa 12 Đom Đóm — hãy dùng Vợt để bắt!");
        return;
      }
    }
    if (STATE.map === "arena") {
      const chestMenu = document.getElementById("arena-chest-menu");
      if (x > 55 && x < 215 && y > 335 && y < 485) {
        SFX.click();
        if (chestMenu) chestMenu.classList.toggle("hidden");
        return;
      }
      // Click directly on any of your warriors to open Trang Bị & Nâng Cấp Chiến Binh
      for (let wi = 0; wi < STATE.battle.allies.length; wi++) {
        const a = STATE.battle.allies[wi];
        if (Math.hypot(x - a.x, y - a.y) < 42) {
          if (chestMenu) chestMenu.classList.add("hidden");
          SFX.click();
          openWarriorUpgradeModal(wi);
          return;
        }
      }
      if (chestMenu && !chestMenu.classList.contains("hidden")) {
        chestMenu.classList.add("hidden");
      }
    }
    const hit = findSlotAt(x, y);
    if (hit && !hit.isClam) {
      STATE.lastSweptKey = hit.key;
      if (hit.isGreenhouse) {
        if (!STATE.selectedTool) {
          if (getGrowthProgress(hit.slot) >= 1) harvestGreenhouseSlot(hit.slot);
          else {
            const rem = Math.max(1, Math.ceil(getEffectiveGrowSec(hit.slot) * (1 - getGrowthProgress(hit.slot))));
            showToast(`${SEEDS[hit.slot.seed]?.name || "Hoa nguyên liệu"} đang lớn... còn ${rem} giây (dùng Bình Tưới hoặc Phân Bón để lớn nhanh!).`);
          }
        } else if (STATE.selectedTool.type === "water" || STATE.selectedTool.type === "fert") {
          interactWithSlot(hit.slot, hit.x, hit.y, false, false, null);
        } else if (STATE.selectedTool.type === "shovel") {
          showToast("Chậu Hoa Nguyên Liệu tự động gieo lại sau khi thu hoạch — không thể nhổ hoặc dùng xẻng thu hoạch!");
        } else {
          showToast("Tại Hang Hoa Nguyên Liệu: dùng Tay Không để hái hoa chín, Bình Tưới hoặc Phân Bón để cây lớn nhanh!");
        }
      } else if (STATE.movingDecor && STATE.map === "clouds" && hit.allowDecor && hit.fNum < 20) {
        const srcSlot = (STATE.floors[STATE.movingDecor.fNum] || [])[STATE.movingDecor.idx];
        const dy = (hit.decorY || 120) + 34;
        if (!srcSlot || !srcSlot.decor) {
          STATE.movingDecor = null; updateHUD();
        } else if (srcSlot === hit.slot) {
          STATE.movingDecor = null; SFX.click(); updateHUD(); showToast("Đã hủy di chuyển vật trang trí.");
        } else if (!hit.slot.decor) {
          hit.slot.decor = srcSlot.decor;
          srcSlot.decor = null;
          STATE.movingDecor = null;
          SFX.plant(); addBurst(hit.x, dy);
          addFloatText(hit.x, dy - 16, "Đã chuyển vị trí!", "#8cff5c");
          updateHUD();
        } else {
          const tmp = hit.slot.decor;
          hit.slot.decor = srcSlot.decor;
          srcSlot.decor = tmp;
          STATE.movingDecor = null;
          SFX.plant(); addBurst(hit.x, dy);
          addFloatText(hit.x, dy - 16, "Đã đổi vị trí!", "#8cff5c");
          updateHUD();
        }
      } else if (hit.isDecorHover && hit.slot && hit.slot.decor && !STATE.selectedTool && !STATE.movingPot && !STATE.visitingFriend && STATE.map === "clouds") {
        STATE.pendingMenuClick = { type: "decor", hit, startX: x, startY: y };
      } else if ((STATE.map === "clouds" || STATE.map === "twilight" || STATE.map === "mushroom") && !STATE.visitingFriend && !STATE.selectedTool && !STATE.movingPot && hit.allowPot && hit.slot && hit.slot.pot && !hit.slot.seed) {
        STATE.pendingMenuClick = { type: "pot", hit, startX: x, startY: y };
      } else {
        interactWithSlot(hit.slot, hit.x, hit.y, hit.allowPot, hit.allowDecor, hit.fNum, false);
      }
    }
  }
});

window.addEventListener("mouseup", () => {
  cursorEl.classList.remove("pressing");
  STATE.isPointerDown = false;
  STATE.lastSweptKey = null;
  if (STATE.pendingMenuClick) {
    const pm = STATE.pendingMenuClick;
    STATE.pendingMenuClick = null;
    const h = pm.hit;
    if (pm.type === "decor" && h && h.slot && h.slot.decor) {
      SFX.click();
      openDecorActionMenu(h.slot, h.fNum, h.idx, h.x, h.decorY || 120);
    } else if (pm.type === "pot" && h && h.slot && h.slot.pot && !h.slot.seed) {
      interactWithSlot(h.slot, h.x, h.y, h.allowPot, h.allowDecor, h.fNum, false);
    }
  }
  if (STATE.mushDragPending) {
    if (STATE.mushDragPending.kind === "machine") {
      const fClick = STATE.mushDragPending.floor || STATE.mushroomFloor;
      STATE.mushDragPending = null;
      openMushMachineModal(fClick);
      return;
    }
    const p = STATE.mushDragPending;
    STATE.mushDragPending = null;
    if (p.hit && p.hit.slot) interactWithSlot(p.hit.slot, p.hit.x, p.hit.y, p.hit.allowPot, p.hit.allowDecor, p.hit.fNum);
  }
  if (STATE.mushDragItem) {
    addBurst(STATE.mushDragItem.item.x, STATE.mushDragItem.item.y + 10);
    STATE.mushDragItem = null;
    SFX.click();
  }
});

// Mouse wheel / trackpad on canvas: strictly 1 floor per scroll gesture (inertia-proof)
let wheelLocked = false;
let wheelIdleTimer = null;
let wheelPrevDelta = 0;
let wheelLastDir = 0;
canvas.addEventListener("wheel", e => {
  if (STATE.potMenu) closePotActionMenu();
  e.preventDefault();
  const modalBg = document.getElementById("modal-backdrop");
  if (modalBg && !modalBg.classList.contains("hidden")) return;
  const dy = e.deltaY;
  const absDy = Math.abs(dy);
  if (absDy < 6) return;
  const dir = dy < 0 ? -1 : 1;
  const now = performance.now();

  // Keep resetting idle unlock timer while inertia events keep streaming
  if (wheelIdleTimer) clearTimeout(wheelIdleTimer);
  wheelIdleTimer = setTimeout(() => {
    wheelLocked = false;
    wheelPrevDelta = 0;
    wheelLastDir = 0;
  }, 190);

  // Allow stepping only on a fresh gesture, a clear direction reversal, or a sharp new flick spike after cooldown
  const isDirectionFlip = wheelLocked && dir !== wheelLastDir && (now - STATE.lastWheelAt > 140);
  const isFreshFlickSpike = wheelLocked && (now - STATE.lastWheelAt > 380) && absDy >= 45 && absDy > wheelPrevDelta * 1.75;
  wheelPrevDelta = absDy;

  if (wheelLocked && !isDirectionFlip && !isFreshFlickSpike) return;

  wheelLocked = true;
  wheelLastDir = dir;
  STATE.lastWheelAt = now;
  if (dir < 0) { if (typeof window.stepFloorUp === "function") window.stepFloorUp(); }
  else { if (typeof window.stepFloorDown === "function") window.stepFloorDown(); }
}, { passive: false });

// Horizontal wheel scrolling on bottom dock tray (no ugly scrollbar needed)
document.getElementById("dock-tray").addEventListener("wheel", e => {
  e.preventDefault();
  e.currentTarget.scrollLeft += e.deltaY * 0.8;
}, { passive: false });

// Right-click anywhere cancels selected tool (classic Flash KVTM UX)
gameShell.addEventListener("contextmenu", e => {
  if (STATE.potMenu) closePotActionMenu();
  if (STATE.movingMachine) { STATE.movingMachine = null; updateHUD(); showToast("Đã hủy di chuyển Lò Luyện Nấm."); } if (STATE.movingPot) { STATE.movingPot = null; updateHUD(); showToast("Đã hủy di chuyển chậu."); } if (STATE.movingDecor) { STATE.movingDecor = null; updateHUD(); showToast("Đã hủy di chuyển vật trang trí."); }
  e.preventDefault();
  if (STATE.selectedTool) {
    STATE.selectedTool = null;
    SFX.click();
    updateHUD();
  }
});

canvas.addEventListener("click", e => {
  SFX.init();
  const { x, y } = getShellPos(e);
  if (STATE.map === "ground") {
    for (const g of STATE.flyingGifts) {
      if (g.alive && Math.hypot(x - g.x, y - g.y) < 38) {
        syncDaily(); if(STATE.daily.giftClaims>=PROGRESSION.giftLimit){showToast("Đã nhận đủ quà bay hôm nay.");return;}
        STATE.daily.giftClaims++; g.alive = false; STATE.gold += 200; STATE.clover += 1;
        SFX.harvest(); addBurst(g.x, g.y); addFloatText(g.x, g.y - 10, "+200 Vàng!", "#ffe854");
        updateHUD(); return;
      }
    }
    if (x > 90 && x < 210 && y > 60 && y < 490) { STATE.map = "clouds"; SFX.click(); updateHUD(); showToast("Đã leo lên Tầng Mây 1!"); return; }
    if (x > 215 && x < 430 && y > 165 && y < 465) { openChristmasModal(); return; }
    if (x > 590 && x < 855 && y > 165 && y < 380) { openHouseModal(); return; }
    if (Math.hypot(x - 734, y - 418) < 42) {
      if(STATE.goatBlessed){showToast("Đã nhận phúc lành.");return;}
      STATE.goatBlessed = true; STATE.gold += 300; SFX.levelUp(); addBurst(734, 404);
      addFloatText(734, 385, "Giải Phong Ấn Dê Vàng! +300 Vàng", "#ffe854"); updateHUD(); return;
    }
    if (STATE.onlineVisitor.active && Math.hypot(x - STATE.onlineVisitor.x, y - 450) < 46) {
      SFX.harvest(); addBurst(STATE.onlineVisitor.x, 435);
      addFloatText(STATE.onlineVisitor.x, 395, `Chào ${STATE.onlineVisitor.name}!`, "#9eff7a"); updateHUD(); return;
    }
    if (Math.hypot(x - 784, y - 526) < 56) { if(maxCloudFloor()===20)openCloudWishModal();else openPortalModal(); return; }
    if (Math.hypot(x - 528, y - 418) < 42) { SFX.harvest(); addFloatText(498, 372, "Ho Ho Ho! Giáng Sinh vui vẻ!", "#ff8585"); return; }
  }
  if (STATE.map === "forest") {
    const fb = STATE.forestBoss;
    if (fb.active) {
      // Boss battle runs automatically!
      return;
    }
    for (const tr of STATE.forestTrees) {
      if (!tr.regrowAt && Math.abs(x - tr.x) < 62 && Math.abs(y - tr.y) < 145) {
        addCareAnim("axe", tr.x + 38, tr.y + 42);
        // Classic chance of Broken Axe interruption (image_49f69c.png)
        if (Math.random() < 0.12) {
          SFX.hit(); tr.shake = 1;
          addFloatText(tr.x, tr.y + 10, "Rìu bị gãy! Nhấp lại để đổi rìu mới", "#ff5252");
          showToast("Quá trình khai thác gỗ bị gián đoạn do rìu bị gãy!");
          return;
        }
        // Classic chance of Giant Spider Boss "Nhện Tinh" ambush (image_4a4879.jpg)
        if (Date.now()>=STATE.career.bossReadyAt && Math.random() < 0.12) {
          fb.active=true;fb.maxHp=2200+STATE.level*120;fb.hp=fb.maxHp;fb.playerMaxHp=STATE.battle.allies.reduce((n,w)=>n+warriorCombatStats(w).hp,0);fb.playerHp=fb.playerMaxHp;fb.hitShake=0;fb.timer=0;fb.turn=0;fb.projectiles=[];STATE.career.bossReadyAt=Date.now()+1800000;writeProgress();
          SFX.hit();
          showToast("Cảnh báo! Khai thác gỗ bị gián đoạn — gặp Thú Dữ Nhện Tinh!");
          return;
        }
        tr.hp--; tr.shake = 1; SFX.hit(); addBurst(tr.x, tr.y + 40);
        if (tr.hp <= 0) {
          tr.regrowAt = Date.now() + PROGRESSION.treeMs;
          WAREHOUSE_ITEMS[0].count += 4;
          STATE.gold += 3000;
          addFloatText(tr.x, tr.y - 10, "+4 Khúc Gỗ & +3.000 Vàng!", "#9eff7a");
          gainExp(210); updateHUD();
        } else {
          addFloatText(tr.x, tr.y, "Chặt cây! (1/2)", "#ffe854");
        }
        return;
      }
    }
  }
  if (STATE.map === "mine") {
    if (x > 770 && x < 888 && y > 408 && y < 446) { openOreExchangeModal(); return; }
    const mc = STATE.mineCart;
    if (mc.phase === "ready") {
      // Harvest the ore-loaded Miner Cart!
      const isGold = mc.tunnel === "gold";
      const gGain = isGold ? 6000 : 3000;
      const oreQty = 4 + Math.floor(Math.random() * 4);
      STATE.gold += gGain;
      if (isGold) STATE.ores.gold += oreQty;
      else { STATE.ores.silver += oreQty; STATE.ores.copper += oreQty + 2; }
      STATE.mineReadyAt=Date.now()+600000;mc.phase = "return";
      SFX.levelUp(); addBurst(isGold ? 700 : 510, isGold ? 360 : 320);
      addFloatText(isGold ? 700 : 510, isGold ? 330 : 290, `+${oreQty} ${isGold ? "Vàng Khoáng" : "Bạc & Đồng"} • +${fmt(gGain)} Vàng`, "#ffe854");
      gainExp(isGold ? 320 : 200); updateHUD();
      return;
    }
    if (Date.now()<(STATE.mineReadyAt||0)){showToast("Hầm mỏ đang hồi phục tài nguyên: "+durationText((STATE.mineReadyAt-Date.now())/1000));return;}
    if (mc.phase !== "idle") { showToast("Thợ mỏ đang khai khoáng trong hầm, vui lòng đợi chút nhé!"); return; }
    if (Math.hypot(x - 785, y - 290) < 92) {
      STATE.mineCart = { phase: "enter", tunnel: "gold", p: 0, mineProg: 0, quakeChecked: false };
      SFX.click(); showToast("Xe đẩy đang chạy theo đường ray vào hầm Quặng Vàng..."); return;
    }
    if (Math.hypot(x - 460, y - 250) < 74) {
      STATE.mineCart = { phase: "enter", tunnel: "stone", p: 0, mineProg: 0, quakeChecked: false };
      SFX.click(); showToast("Xe đẩy đang chạy theo đường ray vào hầm Quặng Đá / Bạc..."); return;
    }
  }
  if (STATE.map === "clouds" && !STATE.visitingFriend) {
    if(STATE.floorBottom<20 && !cloudUnlocked(STATE.floorBottom+1) && x>195&&x<860&&Math.abs(y-228)<68){openCloudUnlockModal();return;}
    if(STATE.floorBottom===1 && maxCloudFloor()===20 && x>105&&x<155&&Math.abs(y-462)<35){openRainbowModal();return;}
  }
});

canvas.addEventListener("dblclick", e => {
  if (STATE.map !== "clouds") return;
  const { x, y } = getShellPos(e);
  const hit = findSlotAt(x, y);
  if (hit && hit.slot && hit.slot.pot) {
    SFX.click();
    openUpgradePotModal(hit.slot, hit.fNum, hit.idx);
  }
});

