function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, ch => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[ch]);
}

function openUpgradePotModal(targetSlot = null, targetFloor = null, targetIdx = null) {
  if (!targetSlot) {
    const f = STATE.map === "clouds" ? STATE.floorBottom : 1;
    const arr = STATE.floors[f] || [];
    const chainIdxOf = s => s.pot ? POT_UPGRADE_CHAIN.indexOf(s.pot) : -1;
    const idx = arr.findIndex(s => chainIdxOf(s) >= 0 && chainIdxOf(s) < POT_UPGRADE_CHAIN.length - 1);
    if (idx >= 0) { targetSlot = arr[idx]; targetFloor = f; targetIdx = idx; }
    else {
      const fallbackIdx = arr.findIndex(s => chainIdxOf(s) >= 0);
      if (fallbackIdx >= 0) { targetSlot = arr[fallbackIdx]; targetFloor = f; targetIdx = fallbackIdx; }
      else if (arr.some(s => s.pot)) { showToast("Chậu cửa hàng không thể nâng cấp."); openPotForgeModal(); return; }
    }
  }
  if(!ownedPlot(targetSlot)||!targetSlot.pot){openPotForgeModal();return;}
  const curId = targetSlot.pot;
  const curIdx = POT_UPGRADE_CHAIN.indexOf(curId);
  const nextId = (curIdx >= 0 && curIdx < POT_UPGRADE_CHAIN.length - 1) ? POT_UPGRADE_CHAIN[curIdx + 1] : null;
  const curPot = POTS[curId];
  const nextPot = nextId ? POTS[nextId] : null;
  const baseRate = potUpgradeQuote(targetSlot).rate;
  const costGold = nextId ? Math.round((nextPot.priceGold || 80000) * 0.45) : 0;
  const costClover = nextId ? (120 + curIdx * 80) : 0;

  showModal(`
    <div class="kvtm-modal-header">Nâng Cấp & Đúc Chậu</div>
    <div style="text-align:center;">
      <div style="display:flex;justify-content:center;gap:8px;margin-bottom:10px;">
        <button type="button" class="kvtm-btn green" style="font-size:12px;padding:5px 14px;">Nâng cấp chậu</button>
        <button type="button" class="kvtm-btn blue" id="btn-switch-unlock20" style="font-size:12px;padding:5px 14px;">${maxCloudFloor()===20?"Ngũ Sắc":"Mở Tầng Mây"}</button>
        <button class="kvtm-btn gold" id="btn-pot-forge">Đúc chậu</button>
      </div>
      ${curIdx < 0 ? `
        <div style="padding:18px;background:rgba(0,0,0,0.22);border-radius:12px;">
          <img src="${ASSET_DATA[curPot.sprite]}" style="width:74px;height:74px;object-fit:contain;" />
          <div style="font-weight:800;color:#ffe96b;font-size:15px;margin-top:6px;">${curPot.name}</div>
          <div style="font-size:12px;opacity:.9;margin-top:4px;">Chậu cửa hàng không thể nâng cấp.</div>
        </div>
      ` : !nextPot ? `
        <div style="padding:18px;background:rgba(0,0,0,0.22);border-radius:12px;">
          <img src="${ASSET_DATA[curPot.sprite]}" style="width:74px;height:74px;object-fit:contain;" />
          <div style="font-weight:800;color:#ffe96b;font-size:15px;margin-top:6px;">${curPot.name} đã đạt cấp tối đa!</div>
          <div style="font-size:12px;opacity:.9;margin-top:4px;">Mẹo: Nhấp đúp vào bất kỳ chậu cấp thấp hơn nào trên tầng mây để nâng cấp.</div>
        </div>
      ` : `
        <div style="font-size:12px;color:#bfeaff;margin-bottom:8px;">
          ${targetFloor ? `Đang chọn: Tầng ${targetFloor} • Vị trí chậu #${targetIdx + 1}` : "Nâng cấp chậu trên tầng mây"}
        </div>
        <div style="display:flex;align-items:center;justify-content:center;gap:18px;background:rgba(7,38,82,0.58);padding:12px;border-radius:12px;border:1.5px solid rgba(130,210,255,0.35);">
          <div style="width:125px;">
            <img src="${ASSET_DATA[curPot.sprite]}" style="width:62px;height:62px;object-fit:contain;" />
            <div style="font-weight:800;font-size:12px;color:#fff;">${curPot.name}</div>
            <div style="font-size:11px;color:#9eff7a;">+${curPot.goldBonus}% Vàng • +${curPot.expBonus}% EXP</div>
          </div>
          <div style="font-size:26px;font-weight:900;color:#ffe854;">➔</div>
          <div style="width:125px;">
            <img src="${ASSET_DATA[nextPot.sprite]}" style="width:68px;height:68px;object-fit:contain;filter:drop-shadow(0 0 8px rgba(255,230,90,0.85));" />
            <div style="font-weight:800;font-size:12px;color:#ffe854;">${nextPot.name}</div>
            <div style="font-size:11px;color:#9eff7a;">+${nextPot.goldBonus}% Vàng • +${nextPot.expBonus}% EXP</div>
          </div>
        </div>
        <div style="margin:10px 0 8px;font-size:12.5px;">
          Chi phí: <b style="color:#ffe854;">${fmt(costGold)} Vàng</b> • Tỷ lệ thành công: <b id="lbl-up-rate" style="color:#8cff5c;">${baseRate}%</b>
        </div>
        <label style="display:inline-flex;align-items:center;gap:6px;background:rgba(0,0,0,0.28);padding:5px 12px;border-radius:99px;font-size:12px;cursor:pointer;margin-bottom:10px;">
          <input type="checkbox" id="chk-use-clover" /> Dùng <b>${fmt(costClover)} Cỏ 4 Lá</b> (+20% tỷ lệ thành công)
        </label>
        <div style="font-size:11px;color:#cbe8ff;margin-bottom:10px;">(Nếu thất bại, chậu gốc vẫn được giữ nguyên an toàn!)</div>
        <div id="pot-upgrade-reason" style="font-size:11px;margin-bottom:6px;">${potUpgradeQuote(targetSlot).reason||"Đủ điều kiện nâng cấp."}</div>
        <button type="button" class="kvtm-btn gold" id="btn-do-upgrade-pot" ${!potUpgradeQuote(targetSlot).ok?"disabled":""}>${STATE.level<potRequired(nextId)?`Cấp ${potRequired(nextId)}`:"Nâng cấp"}</button>
      `}
    </div>
  `, true);

  document.getElementById("btn-switch-unlock20")?.addEventListener("click", openUnlockFloor20Modal);
  document.getElementById("btn-pot-forge").onclick=openPotForgeModal;
  const chk = document.getElementById("chk-use-clover");
  if (chk) {
    chk.addEventListener("change", () => {
      const q=potUpgradeQuote(targetSlot,chk.checked);document.getElementById("lbl-up-rate").textContent=q.rate+"%";document.getElementById("btn-do-upgrade-pot").disabled=!q.ok;document.getElementById("pot-upgrade-reason").textContent=q.reason||"Đủ điều kiện nâng cấp.";
    });
  }
  document.getElementById("btn-do-upgrade-pot")?.addEventListener("click", () => {
    if(targetSlot.pot!==curId){showToast("Chậu đã thay đổi.");return;}
    const r=tryUpgradePot(targetSlot,!!chk?.checked);if(!r.ok){showToast(r.reason);return;}
    updateHUD();writeProgress();if(r.success){SFX.levelUp();showToast(`Nâng cấp thành công: ${POTS[r.nextId].name}`);}else{SFX.hit();showToast("Nâng cấp thất bại. Chậu gốc vẫn an toàn.");}openUpgradePotModal(targetSlot,targetFloor,targetIdx);
  });
}

function openUprootConfirmModal(slot, x, y) {
  SFX.click();
  STATE.isPointerDown = false;
  showConfirmModal({
    theme: "brown",
    title: "Nhổ cây",
    message: "Bạn có thật sự muốn nhổ bỏ cây không?",
    yesText: "Có",
    noText: "Không",
    onYes: () => {
      const sName = SEEDS[slot.seed]?.name || "cây";
      slot.seed = null; slot.plantedAt = 0; slot.bug = null;
      SFX.hit(); addBurst(x, y - 16);
      addFloatText(x, y - 28, `Đã nhổ ${sName}`, "#ff9e7d");
      closeModal(); updateHUD();
    },
    onNo: () => closeModal()
  });
}


// ===== VIDEO 2 CLASSIC SYSTEMS: NĂNG LỰC CÁ NHÂN & VÙNG ĐẤT THẦN THÚ / ĐỈNH BĂNG GIÁ =====
STATE.personalSkills = STATE.personalSkills || { expLv: 14, goldLv: 12, timeLv: 9, rateLv: 7, points: 45 };
STATE.expedition = STATE.expedition || {
  tickets: 86, freeLeft: 3,
  cleared: { 301: 3, 302: 3, 303: 3, 304: 3, 305: 3, 306: 2, 307: 2, 308: 1, 309: 0, 310: 0 }
};

function openPersonalSkillsModal() {
  SFX.click();
  const ps = STATE.personalSkills;
  const defs = [
    { key: "expLv",  name: "Tăng EXP Thu Hoạch",  unit: "% EXP",       perLv: 4,  cost: 10 },
    { key: "goldLv", name: "Tăng Vàng Thu Hoạch", unit: "% Vàng",      perLv: 4,  cost: 10 },
    { key: "timeLv", name: "Giảm Thời Gian Trồng",unit: "% Tốc độ",    perLv: 3,  cost: 10 },
    { key: "rateLv", name: "Tăng Tỉ Lệ Đập Chậu", unit: "% May mắn",   perLv: 2,  cost: 15 }
  ];
  const cards = defs.map(d => `
    <div class="pskill-card">
      <div class="pskill-name">${d.name}</div>
      <div class="pskill-lv">Cấp ${ps[d.key]}</div>
      <div class="pskill-bonus">Đang cộng: +${ps[d.key] * d.perLv}${d.unit}</div>
      <button type="button" class="kvtm-btn gold pskill-up-btn" data-pskey="${d.key}" data-psname="${d.name}" data-pscost="${d.cost}" style="min-width:130px;height:32px;font-size:11.5px;margin-top:3px;">Dùng ${d.cost} điểm</button>
    </div>
  `).join("");

  showModal(`
    <div class="kvtm-modal-header">Năng Lực Cá Nhân</div>
    <div style="font-size:11.5px;font-weight:700;color:#dff5ff;text-shadow:0 1px 2px #000;margin-bottom:6px;">
      Dùng điểm năng lực để gia tăng sức mạnh thu hoạch & tỉ lệ thành công cho khu vườn của bạn.
    </div>
    <div class="pskill-grid">${cards}</div>
    <div class="pskill-foot">
      <div style="font-size:12px;font-weight:900;color:#ffe968;text-shadow:0 1px 2px #000;">Điểm năng lực còn lại: <span style="color:#9eff6a;font-size:14px;">${ps.points}</span></div>
      <div style="display:flex;gap:8px;">
        <button type="button" class="kvtm-btn green" id="btn-ps-buy" style="min-width:102px;height:32px;font-size:11.5px;">Đổi +10</button>
        <button type="button" class="kvtm-btn gold" id="btn-ps-reset" style="min-width:92px;height:32px;font-size:11.5px;">Tẩy Điểm</button>
      </div>
    </div>
  `);

  document.querySelectorAll(".pskill-up-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const k = btn.dataset.pskey, nm = btn.dataset.psname, cost = Number(btn.dataset.pscost);
      if (ps.points < cost) { showToast(`Cần ${cost} điểm năng lực! Hãy bấm "Đổi Điểm".`); return; }
      showConfirmModal({
        theme: "blue",
        title: "Xác nhận nâng cấp",
        message: `Bạn có muốn dùng <span style="color:#ffe838;">${cost} điểm năng lực</span> để cộng vào năng lực: <span style="color:#9eff6a;">${nm}</span>?`,
        yesText: "Đồng ý",
        noText: "Không",
        onYes: () => {
          if(STATE.visitingFriend||ps.points<cost)return;syncCropRates();
          ps.points -= cost;
          ps[k] += 1;syncCropRates();writeProgress();
          SFX.levelUp();
          showToast(`Nâng thành công ${nm} lên Cấp ${ps[k]}!`);
          openPersonalSkillsModal();
        },
        onNo: () => openPersonalSkillsModal()
      });
    });
  });

  document.getElementById("btn-ps-buy").addEventListener("click", () => {
    if (STATE.gold < 250000) { showToast("Cần 250.000 Vàng để đổi +10 Điểm năng lực!"); return; }
    STATE.gold -= 250000;
    ps.points += 10;
    SFX.coin();
    updateHUD();
    showToast("Đã đổi +10 Điểm năng lực!");
    openPersonalSkillsModal();
  });

  document.getElementById("btn-ps-reset").addEventListener("click", () => {
    showConfirmModal({
      theme: "blue",
      title: "Tẩy Điểm Năng Lực",
      message: "Bạn muốn hoàn lại toàn bộ điểm năng lực đã cộng về kho để cộng lại?",
      yesText: "Đồng ý",
      noText: "Không",
      onYes: () => {
        if(STATE.visitingFriend)return;syncCropRates();
        ps.points += (ps.expLv + ps.goldLv + ps.timeLv + ps.rateLv) * 10;
        ps.expLv = 0; ps.goldLv = 0; ps.timeLv = 0; ps.rateLv = 0;syncCropRates();writeProgress();
        SFX.click();
        showToast("Đã tẩy điểm năng lực thành công!");
        openPersonalSkillsModal();
      },
      onNo: () => openPersonalSkillsModal()
    });
  });
}

const EXPEDITION_STAGES = [
  { id: 301, zone: "Vùng Đất Thần Thú", x: 18, y: 74, ice: false, boss: "Nấm Quỷ Rừng",       bossSprite: "war_onion",  hp: 42000, gold: 450000,  exp: 4200 },
  { id: 302, zone: "Vùng Đất Thần Thú", x: 31, y: 66, ice: false, boss: "Củ Hành Đột Biến",   bossSprite: "war_onion",  hp: 48000, gold: 520000,  exp: 4800 },
  { id: 303, zone: "Vùng Đất Thần Thú", x: 24, y: 47, ice: false, boss: "Khoai Tây Khổng Lồ", bossSprite: "war_potato", hp: 54000, gold: 610000,  exp: 5400 },
  { id: 304, zone: "Vùng Đất Thần Thú", x: 38, y: 34, ice: false, boss: "Dưa Leo Giáp Sắt",   bossSprite: "war_cucumber", hp: 60000, gold: 720000,  exp: 6100 },
  { id: 305, zone: "Thác Pha Lê",       x: 52, y: 54, ice: false, boss: "Cà Tím Bóng Đêm",    bossSprite: "war_eggplant",hp: 68000, gold: 850000,  exp: 7000 },
  { id: 306, zone: "Thác Pha Lê",       x: 62, y: 44, ice: false, boss: "Thần Thú Đá Cổ",     bossSprite: "war_tomato", hp: 74000, gold: 960000,  exp: 7800 },
  { id: 307, zone: "Đỉnh Băng Giá",     x: 68, y: 26, ice: true,  boss: "Chiến Binh Tuyết",   bossSprite: "war_pear",   hp: 80000, gold: 1120000, exp: 8800 },
  { id: 308, zone: "Đỉnh Băng Giá",     x: 80, y: 22, ice: true,  boss: "Sói Băng Bắc Cực",   bossSprite: "war_potato", hp: 86000, gold: 1280000, exp: 9600 },
  { id: 309, zone: "Vùng Đất Thần Thú", x: 79, y: 65, ice: false, boss: "Bạch Quả",           bossSprite: "war_pear",   hp: 85000, gold: 1500000, exp: 11500 },
  { id: 310, zone: "Đỉnh Băng Giá",     x: 87, y: 46, ice: true,  boss: "Chiến Binh Bất Khuất",bossSprite:"war_tomato", hp: 109542,gold: 1850000, exp: 14500 }
];

function openExpeditionMapModal() {
  if(!canEnterMap("expedition"))return;syncDaily();
  SFX.click();
  const ex = STATE.expedition;
  const nodesHtml = EXPEDITION_STAGES.map(st => {
    const stars = ex.cleared[st.id] || 0;
    const starTxt = `${stars}/5`;
    return `
      <button type="button" class="exp-node ${st.ice ? "ice" : ""}" data-stage-id="${st.id}" ${expeditionUnlocked(st.id)?"":"disabled"} style="left:${st.x}%;top:${st.y}%;" title="Điểm sao ${st.id} — ${st.boss}">
        <span>${st.id}</span>
        <span style="font-size:8px;color:#fff7b0;line-height:1;">${starTxt}</span>
        <span class="exp-node-lbl">${st.boss}</span>
      </button>
    `;
  }).join("");

  showModal(`
    <div class="exp-map-canvas" style="background-image:url('${ASSET_DATA.bg_expedition_map || ASSET_DATA.bg_arena}')">
      <div class="exp-map-hud">
        <div class="exp-map-title">Vùng Đất Thần Thú & Đỉnh Băng Giá</div>
        <div>Lượt miễn phí: <span style="color:#9eff6a;">${ex.freeLeft}</span> • Thư Khiêu Chiến: <span style="color:#ffe854;">${ex.tickets}</span></div>
        <div style="font-size:10.5px;color:#cbe8ff;margin-top:2px;">Hoàn thành 5 trận để mở Điểm Sao kế tiếp.</div>
      </div>
      ${nodesHtml}
    </div>
  `, false, "expedition-map");

  document.querySelectorAll(".exp-node").forEach(btn => {
    btn.addEventListener("click", () => {
      openStageDetailModal(Number(btn.dataset.stageId));
    });
  });
}

function openStageDetailModal(stageId) {
  if(!canEnterMap("expedition"))return;syncDaily();
  SFX.click();
  const st = EXPEDITION_STAGES.find(s => s.id === stageId) || EXPEDITION_STAGES[8];
  if(!expeditionUnlocked(st.id)){showToast("Hoàn thành Điểm Sao trước để mở khóa.");return;}
  const stars = STATE.expedition.cleared[st.id] || 0;
  const matches = [1, 2, 3, 4, 5].map(m => {
    const unlocked = m <= stars + 1;
    return `
      <div class="stage-match-card ${unlocked ? "" : "locked"}">
        <div>Trận ${m}</div>
        <img src="${ASSET_DATA[st.bossSprite] || ASSET_DATA.war_tomato}" alt="Boss" />
        <div style="font-size:10px;color:#d98200;">${m <= stars ? "★★★" : "☆☆☆"}</div>
        <button type="button" class="stage-fight-btn" data-match="${m}" ${unlocked ? "" : "disabled"}>${unlocked ? "Đánh" : "Khóa"}</button>
      </div>
    `;
  }).join("");

  showModal(`
    <div class="kvtm-modal-header">Điểm sao ${st.id}</div>
    <div class="stage-boss-preview"><img src="${ASSET_DATA[st.bossSprite]||ASSET_DATA.war_tomato}" alt=""/>${st.boss}</div>
    <div class="stage-rew-bar">
      <div>
        <div style="color:#ffe978;margin-bottom:3px;">Phần thưởng chiến thắng:</div>
        <span>${inlineIco("ico_coin", 14)}${fmt(st.gold)} Vàng</span> &nbsp;•&nbsp; <span>${inlineIco("ico_star", 14)}${fmt(st.exp)} EXP</span>
      </div>
      <div style="text-align:right;">
        <div style="color:#9eff6a;margin-bottom:3px;">May mắn sẽ nhận thêm:</div>
        <span>${inlineIco("ico_clover", 14)}+150 Cỏ 4 lá</span> &nbsp;•&nbsp; <span>Ngọc Chiến Binh</span>
      </div>
    </div>
    <div class="stage-match-row">${matches}</div>
    <div style="margin-top:14px;display:flex;justify-content:center;gap:10px;">
      <button type="button" class="kvtm-btn gold" id="btn-back-expmap" style="min-width:130px;height:34px;">Về bản đồ</button>
    </div>
  `, false, "stage-scroll");

  // Swap frame background to our crisp hand-painted scroll panel!
  const frameBg = document.querySelector("#modal-box .kvtm-modal-frame-bg");
  if (frameBg && ASSET_DATA.ui_frame_stage_scroll) frameBg.src = ASSET_DATA.ui_frame_stage_scroll;

  document.getElementById("btn-back-expmap").addEventListener("click", openExpeditionMapModal);
  document.querySelectorAll(".stage-fight-btn:not([disabled])").forEach(b => {
    b.addEventListener("click", () => {
      const mIdx = Number(b.dataset.match);
      showConfirmModal({
        theme: "blue",
        title: "Chú ý",
        message: `Trận khiêu chiến thứ <span style="color:#ffe838;">${mIdx}</span> (${st.boss}) cần: <span style="color:#9eff6a;">${STATE.expedition.freeLeft>0?"1 lượt miễn phí":"1 Thư Khiêu Chiến"}</span>.`,
        yesText: "Đồng ý",
        noText: "Hủy",
        onYes: () => {
          startExpeditionBattle(st, mIdx);
        },
        onNo: () => openStageDetailModal(st.id)
      });
    });
  });
}

let _vsBattleTimer = null;
function startExpeditionBattle(st, matchIdx) {
  if (_vsBattleTimer) { clearInterval(_vsBattleTimer); _vsBattleTimer = null; }
  SFX.click();
  const result=resolveExpedition(st,matchIdx);
  if(!result){showToast("Không đủ lượt hoặc trận chưa mở khóa.");openStageDetailModal(st.id);return;}
  let myMaxHp=Math.max(0,Number(result.maxHp)||0);
  let bossMaxHp=Math.max(0,Number(result.bossMax)||0),bossHp=bossMaxHp;
  const squadSprites = ["war_tomato", "war_cucumber", "war_onion", "war_eggplant", "war_potato"];
  const battleAllies = Array.isArray(STATE.battle?.allies) ? STATE.battle.allies : [];
  const allyMaxHp = battleAllies.map(ally => {
    const hp = ally ? Number(warriorCombatStats(ally)?.hp) : 0;
    return Number.isFinite(hp) ? Math.max(0, hp) : 0;
  });
  const allyHp = allyMaxHp.slice();
  const trackedMaxHp = allyMaxHp.reduce((sum, hp) => sum + hp, 0);
  if (battleAllies.length) myMaxHp = trackedMaxHp;
  let myHp = battleAllies.length ? trackedMaxHp : myMaxHp;
  const clampHp = (value, maxHp) => Math.max(0, Math.min(maxHp, Number.isFinite(value) ? value : 0));
  const sumAllyHp = () => allyHp.reduce((sum, hp) => sum + (Number.isFinite(hp) ? hp : 0), 0);
  const allyIndexFor = (id, name) => {
    let found = battleAllies.findIndex(ally => ally && id !== undefined && id !== null && ally.id === id);
    if (found < 0 && name) found = battleAllies.findIndex(ally => ally && ally.name === name);
    return found;
  };
  const squadIndexFor = (id, name) => {
    const aliases = { war_tomato: 0, war_cucumber: 1, ["war" + "_cuke"]: 1, war_onion: 2, war_eggplant: 3, war_potato: 4 };
    if (Object.hasOwn(aliases, id)) return aliases[id];
    const allies = STATE.battle.allies || [];
    const ally = allies.find(a => a.id === id || (name && a.name === name));
    if (ally && Object.hasOwn(aliases, ally.id)) return aliases[ally.id];
    const allyIdx = allies.indexOf(ally);
    return allyIdx >= 0 ? allyIdx % squadSprites.length : 0;
  };
  const squadHtml = squadSprites.map((sp, i) => `
    <img class="vs-unit vs-ally" id="vs-ally-${i}" src="${ASSET_DATA[sp] || ASSET_DATA.war_tomato}"
      style="left:${78 + (i % 2) * 58}px;top:${205 + i * 38}px;width:62px;height:68px;object-fit:contain;z-index:${2+i};" alt="" />
  `).join("");

  const bgArena = st.ice ? (ASSET_DATA.bg_winter || ASSET_DATA.bg_arena) : (ASSET_DATA.bg_arena || ASSET_DATA.bg_expedition_map);
  showModal(`
    <div class="vs-stage" id="vs-stage" style="background-image:url('${bgArena}')">
      <div class="vs-top-hud">
        <div class="vs-side">
          <div class="vs-name">亀 • Đội Chiến Binh</div>
          <div class="vs-hp-track">
            <div class="vs-hp-fill left" id="vs-hp-l" style="width:100%"></div>
            <div class="vs-hp-txt" id="vs-hpt-l">${fmt(myHp)} / ${fmt(myMaxHp)}</div>
          </div>
        </div>
        <div class="vs-badge">VS</div>
        <div class="vs-side">
          <div class="vs-name">${st.boss}</div>
          <div class="vs-hp-track">
            <div class="vs-hp-fill right" id="vs-hp-r" style="width:100%"></div>
            <div class="vs-hp-txt" id="vs-hpt-r">${fmt(bossHp)} / ${fmt(bossMaxHp)}</div>
          </div>
        </div>
      </div>
      ${squadHtml}
      <img class="vs-unit" id="vs-boss-unit" src="${ASSET_DATA[st.bossSprite] || ASSET_DATA.war_pear}"
        style="right:135px;top:220px;width:116px;height:124px;object-fit:contain;z-index:4;" alt="Boss" />
      <button type="button" class="kvtm-btn gold" id="btn-vs-fast" style="position:absolute;right:18px;bottom:16px;z-index:8;min-width:118px;height:36px;">Đánh nhanh</button>
    </div>
  `, false, "battle-vs-modal");

  const spawnDmg = (x, y, val, crit = false) => {
    const stageEl = document.getElementById("vs-stage");
    if (!stageEl) return;
    const d = document.createElement("div");
    d.className = "vs-dmg" + (crit ? " crit" : "");
    d.style.left = x + "px"; d.style.top = y + "px";
    d.textContent = `-${val}`;
    stageEl.appendChild(d);
    setTimeout(() => d.remove(), 860);
  };

  let resolved=false;
  const finishBattle = (won) => {
    if(resolved)return;resolved=true;
    if (_vsBattleTimer) { clearInterval(_vsBattleTimer); _vsBattleTimer = null; }
    showBattleResultModal(result, st, matchIdx);
  };

  const turns = Array.isArray(result.turns) ? result.turns : [];
  let turn = 0;
  _vsBattleTimer = setInterval(() => {
    if (!document.getElementById("vs-stage")||document.getElementById("modal-backdrop").classList.contains("hidden")) { clearInterval(_vsBattleTimer); _vsBattleTimer=null; return; }
    if (turn >= turns.length) { finishBattle(result.won); return; }
    const move=turns[turn++];
    if(!move){finishBattle(result.won);return;}
    const allyTurn = move.side === "ally";
    const dmg = Math.max(0, Number(move.damage) || 0);
    if (allyTurn) {
      bossHp = Number.isFinite(move.targetHp) ? clampHp(move.targetHp, bossMaxHp) : Math.max(0, bossHp - dmg);
    } else if (move.side === "enemy") {
      const targetIdx = allyIndexFor(move.target, move.targetName);
      if (targetIdx >= 0 && Number.isFinite(move.targetHp)) {
        allyHp[targetIdx] = clampHp(move.targetHp, allyMaxHp[targetIdx]);
        myHp = sumAllyHp();
      } else {
        if (targetIdx >= 0) {
          allyHp[targetIdx] = clampHp(allyHp[targetIdx] - dmg, allyMaxHp[targetIdx]);
          myHp = sumAllyHp();
        } else {
          myHp = Math.max(0, myHp - dmg);
        }
      }
    }
    myHp = clampHp(myHp, myMaxHp);
    bossHp = clampHp(bossHp, bossMaxHp);
    const unit=document.getElementById(allyTurn?`vs-ally-${squadIndexFor(move.attacker,move.attackerName)}`:"vs-boss-unit");
    if(unit){unit.style.transform=allyTurn?"translateX(86px)":"translateX(-84px)";setTimeout(()=>unit.style.transform="",220);}
    spawnDmg(allyTurn?520:140,allyTurn?210:250,dmg,false);
    const hl = document.getElementById("vs-hp-l"), hr = document.getElementById("vs-hp-r");
    const tl = document.getElementById("vs-hpt-l"), tr = document.getElementById("vs-hpt-r");
    const myPct = myMaxHp > 0 ? Math.max(0, Math.min(100, (myHp / myMaxHp) * 100)) : 0;
    const bossPct = bossMaxHp > 0 ? Math.max(0, Math.min(100, (bossHp / bossMaxHp) * 100)) : 0;
    if (hl) hl.style.width = `${myPct}%`;
    if (hr) hr.style.width = `${bossPct}%`;
    if (tl) tl.textContent = `${fmt(myHp)} / ${fmt(myMaxHp)}`;
    if (tr) tr.textContent = `${fmt(bossHp)} / ${fmt(bossMaxHp)}`;

    if(turn>=turns.length)finishBattle(result.won);
  }, 560);

  document.getElementById("btn-vs-fast").addEventListener("click", () => {
    finishBattle(result.won);
  });
}

function showBattleResultModal(result, st, matchIdx) {
  const won=result.won;
  if(won)SFX.levelUp();else SFX.click();
  const bannerImg = won ? ASSET_DATA.ui_banner_victory : ASSET_DATA.ui_banner_defeat;
  showModal(`
    <div class="res-banner-head" style="background-image:url('${bannerImg}')">
      <div class="res-banner-title">${won ? "CHIẾN THẮNG" : "THẤT BẠI"}</div>
    </div>
    <div class="res-banner-body ${won ? "" : "defeat"}">
      ${won
        ? `<div style="font-size:13px;font-weight:800;color:#dff6ff;margin-bottom:10px;">Bạn đã đánh bại <span style="color:#ffe854;">${st.boss}</span> tại Điểm sao ${st.id}!</div>
           <div style="display:flex;justify-content:center;gap:14px;margin-bottom:14px;font-size:12.5px;font-weight:900;">
             <span style="color:#ffe854;">${inlineIco("ico_coin", 14)}+${fmt(result.gold)} Vàng</span>
             <span style="color:#9eff6a;">${inlineIco("ico_star", 14)}+${fmt(result.exp)} EXP</span>
             <span style="color:#7ef7ff;">${inlineIco("ico_clover", 14)}+${fmt(result.clover)} Cỏ 4 lá</span>
           </div>`
        : `<div style="font-size:13px;font-weight:800;color:#ffe2dc;margin-bottom:14px;">Gắn thêm trang bị để tăng sức mạnh cho chiến binh rồi quay lại phục thù nhé!</div>`
      }
      <button type="button" class="kvtm-btn ${won ? "green" : "gold"}" id="btn-res-ok" style="min-width:136px;height:38px;">${won ? "Hoàn tất" : "Kết thúc"}</button>
    </div>
  `, false, "result-banner");

  document.getElementById("btn-res-ok").addEventListener("click", () => {
    openStageDetailModal(st.id);
  });
}

// Portal shortcuts preserved in an in-game modal, with no persistent side bar.
function openExtraShortcutsModal() {
  SFX.click();
  showModal(`
    <div class="kvtm-modal-header">Tiện ích</div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;justify-items:stretch;">
      <button class="kvtm-btn blue" id="ztab-guide" type="button">Hướng dẫn</button>
      <button class="kvtm-btn blue" id="ztab-event" type="button">Khảo sát</button>
      <button class="kvtm-btn gold" id="ztab-xu" type="button">Nạp Xu</button>
      <button class="kvtm-btn blue" id="ztab-forum" type="button">Diễn đàn</button>
      <button class="kvtm-btn blue" id="ztab-bug" type="button">Báo lỗi</button>
      <button class="kvtm-btn green" id="btn-extra-back" type="button">Quay lại</button>
    </div>
  `, true);
  document.getElementById("ztab-guide").addEventListener("click", openGuideModal);
  document.getElementById("ztab-event").addEventListener("click", openChristmasModal);
  document.getElementById("ztab-xu").addEventListener("click", () => { showToast("Bản Offline không có dịch vụ nạp Xu."); });
  document.getElementById("ztab-forum").addEventListener("click", () => openKingdomModal());
  document.getElementById("ztab-bug").addEventListener("click", () => showToast("Bản Offline: hãy ghi lại thao tác gây lỗi và xuất bản lưu trong Hồ sơ."));
  document.getElementById("btn-extra-back").addEventListener("click", openAutoControlModal);
}

function openAutoControlModal() {
  SFX.click();
  const ac = STATE.autoCtrl;
  const render = () => {
    const sObj = ac.autoSeed && SEEDS[ac.autoSeed] ? SEEDS[ac.autoSeed] : null;
    const fObj = ac.autoFert && FERTILIZERS[ac.autoFert] ? FERTILIZERS[ac.autoFert] : null;
    showModal(`
      <div class="kvtm-modal-header">Điều khiển tự động</div>
      <div class="auto-ctrl-grid">
        <div class="auto-lbl white">Hình ảnh:</div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;grid-column:span 2;">
          <label class="kvtm-radio-label" data-ac-radio="quality:auto"><span class="kvtm-radio ${ac.quality==='auto'?'checked':''}"></span>Tự động</label>
          <label class="kvtm-radio-label" data-ac-radio="quality:high"><span class="kvtm-radio ${ac.quality==='high'?'checked':''}"></span>Cao</label>
          <label class="kvtm-radio-label" data-ac-radio="quality:low"><span class="kvtm-radio ${ac.quality==='low'?'checked':''}"></span>Thấp</label>
        </div>

        <div class="auto-lbl white">Âm thanh:</div>
        <label class="kvtm-radio-label" data-ac-radio="sound:1"><span class="kvtm-radio ${!SFX.muted?'checked':''}"></span>Bật</label>
        <label class="kvtm-radio-label" data-ac-radio="sound:0"><span class="kvtm-radio ${SFX.muted?'checked':''}"></span>Tắt</label>

        <div class="auto-lbl white">Hướng dẫn:</div>
        <label class="kvtm-radio-label" data-ac-radio="guide:1"><span class="kvtm-radio ${ac.guide?'checked':''}"></span>Bật</label>
        <label class="kvtm-radio-label" data-ac-radio="guide:0"><span class="kvtm-radio ${!ac.guide?'checked':''}"></span>Tắt</label>

        <div class="auto-lbl">Thú cưng:</div>
        <label class="kvtm-radio-label" data-ac-radio="pet:1"><span class="kvtm-radio ${ac.pet?'checked':''}"></span>Bật</label>
        <label class="kvtm-radio-label" data-ac-radio="pet:0"><span class="kvtm-radio ${!ac.pet?'checked':''}"></span>Tắt</label>

        <div></div>
        <label class="kvtm-check-label" data-ac-check="autoWater">
          <span class="kvtm-check ${ac.autoWater?'checked':''}"></span>
          <img src="${ASSET_DATA.tool_watering_can||''}" style="width:22px;height:22px;object-fit:contain;" />
          <span style="font-size:11px;color:#ffe866;">${STATE.inventory.tool_watering_can||99}</span>
        </label>
        <label class="kvtm-check-label" data-ac-check="autoFeed">
          <span class="kvtm-check ${ac.autoFeed?'checked':''}"></span>
          <img src="${ASSET_DATA.item_banana||''}" style="width:22px;height:22px;object-fit:contain;" />
          <span style="font-size:11px;color:#ffe866;">${STATE.inventory.item_banana||0}</span>
        </label>

        <div></div>
        <label class="kvtm-check-label" data-ac-check="autoCatchBug"><span class="kvtm-check ${ac.autoCatchBug?'checked':''}"></span>Bắt sâu</label>
        <label class="kvtm-check-label" data-ac-check="autoHarvest"><span class="kvtm-check ${ac.autoHarvest?'checked':''}"></span>Thu hoạch</label>

        <div class="auto-lbl">Trồng cây</div>
        <div style="display:flex;flex-direction:column;align-items:center;gap:5px;justify-self:start;width:fit-content;">
          <div style="font-size:11px;font-weight:800;color:#fff;text-shadow:0 1px 2px #000;">Chọn hạt giống</div>
          <div class="kvtm-select-box" id="ac-pick-seed" title="Nhấp để chọn hạt giống tự trồng">
            ${sObj ? `<img src="${ASSET_DATA[sObj.sprite]||''}" /><span>${sObj.name}</span>` : `<span style="color:#bfeaff;">Chưa chọn</span>`}
          </div>
        </div>
        <div style="display:flex;flex-direction:column;align-items:center;gap:5px;justify-self:start;width:fit-content;">
          <div style="font-size:11px;font-weight:800;color:#fff;text-shadow:0 1px 2px #000;">Chọn phân bón</div>
          <div class="kvtm-select-box" id="ac-pick-fert" title="Nhấp để chọn phân bón tự dùng">
            ${fObj ? `<img src="${ASSET_DATA[fObj.sprite]||''}" /><span>${fObj.name}</span>` : `<span style="color:#bfeaff;">Chưa chọn</span>`}
          </div>
        </div>

        <div class="auto-lbl">Bươm Bướm</div>
        <label class="kvtm-check-label" data-ac-check="butterflyHarvest"><span class="kvtm-check ${ac.butterflyHarvest?'checked':''}"></span>Thu hoạch</label>
        <label class="kvtm-check-label" style="opacity:.6" title="Chưa khôi phục cơ chế thả bướm"><span class="kvtm-check"></span>Thả (chưa mở)</label>
      </div>
      <div style="display:flex;justify-content:center;gap:16px;margin-top:12px;">
        <button type="button" class="wood-confirm-btn" id="btn-ac-default">Mặc định</button>
        <button type="button" class="wood-confirm-btn" id="btn-ac-ok">Xác nhận</button>
        <button type="button" class="wood-confirm-btn" id="btn-ac-extra">Tiện ích</button>
      </div>
    `);
    document.querySelectorAll("[data-ac-radio]").forEach(el => {
      el.addEventListener("click", () => {
        const [k, v] = el.dataset.acRadio.split(":");
        SFX.click();
        if (k === "quality") {
          ac.quality = v;
          applyRenderScale(true);
          if (typeof scheduleProgress === "function") scheduleProgress();
        }
        else if (k === "sound") { const muted = (v === "0"); SFX.muted = muted; BGM.setMuted(muted); ac.sound = !muted; }
        else if (k === "guide") { ac.guide = (v === "1"); const sb = document.getElementById("sister-bubble"); if (sb) sb.style.display = ac.guide ? "" : "none"; }
        else if (k === "pet") ac.pet = (v === "1");
        render();
      });
    });
    document.querySelectorAll("[data-ac-check]").forEach(el => {
      el.addEventListener("click", () => {
        const k = el.dataset.acCheck;
        SFX.click(); ac[k] = !ac[k]; render();
      });
    });
    document.getElementById("btn-ac-extra").addEventListener("click", openExtraShortcutsModal);
    const seedKeys = ["", ...Object.keys(SEEDS)];
    const fertKeys = ["", ...Object.keys(FERTILIZERS)];
    document.getElementById("ac-pick-seed").addEventListener("click", () => {
      SFX.click();
      const idx = (seedKeys.indexOf(ac.autoSeed) + 1) % seedKeys.length;
      ac.autoSeed = seedKeys[idx]; render();
    });
    document.getElementById("ac-pick-fert").addEventListener("click", () => {
      SFX.click();
      const idx = (fertKeys.indexOf(ac.autoFert) + 1) % fertKeys.length;
      ac.autoFert = fertKeys[idx]; render();
    });
    document.getElementById("btn-ac-default").addEventListener("click", () => {
      SFX.click();
      Object.assign(ac, { quality:"auto", sound:true, guide:true, pet:true, autoWater:false, autoFeed:false, autoCatchBug:false, autoHarvest:false, autoSeed:"", autoFert:"", butterflyHarvest:false, butterflyRelease:false });
      SFX.muted = false; BGM.setMuted(false);
      const sb = document.getElementById("sister-bubble"); if (sb) sb.style.display = "";
      applyRenderScale(true);
      if (typeof scheduleProgress === "function") scheduleProgress();
      showToast("Đã khôi phục cài đặt mặc định!"); render();
    });
    document.getElementById("btn-ac-ok").addEventListener("click", () => {
      SFX.click(); writeProgress();closeModal(); showToast("Đã lưu cài đặt Điều khiển tự động!");
    });
  };
  render();
}

function openLeaderboardModal() {
  SFX.click();
  const friendsList = (typeof FRIENDS !== "undefined" ? FRIENDS : []).map((f, idx) => ({
    name: f.name || ("Chủ Vườn " + (idx + 1)),
    level: Number(f.lvl) || 0,
    rank: Number(f.rank) || (idx + 1),
    me: false
  }));
  const all = [
    ...friendsList,
    { name: "Bạn (Chủ Vườn)", level: STATE.level, rank: Infinity, me: true }
  ];
  all.sort((a, b) => (b.level - a.level) || (a.rank - b.rank));
  const rows = all.map((p, idx) => `
      <div style="display:flex;align-items:center;justify-content:space-between;padding:8px 12px;margin-bottom:6px;border-radius:10px;background:${p.me ? "linear-gradient(180deg,rgba(255,228,104,0.28),rgba(214,142,20,0.22))" : "rgba(7,35,68,0.52)"};border:1.5px solid ${p.me ? "#ffe468" : "rgba(130,210,255,0.28)"};">
        <div style="display:flex;align-items:center;gap:10px;">
          <span style="display:inline-flex;align-items:center;justify-content:center;width:24px;height:24px;border-radius:50%;font-weight:900;font-size:12px;background:${idx===0?"#f7c52b":idx===1?"#cfd8e3":idx===2?"#d68a4c":"rgba(255,255,255,0.16)"};color:${idx<3?"#2b1600":"#fff"};">${idx + 1}</span>
          <span style="font-weight:800;font-size:13px;color:${p.me?"#fff29e":"#eef9ff"};">${p.name}</span>
        </div>
        <div style="font-weight:800;font-size:12px;color:#ffe866;">
          Cấp ${p.level}
        </div>
      </div>`).join("");
  showModal(`
      <div class="kvtm-modal-header">Bảng Xếp Hạng Chủ Vườn</div>
      <div style="display:flex;gap:8px;justify-content:center;margin-bottom:6px;">
        <button type="button" class="kvtm-btn gold" id="lb-tab-lv" style="height:30px;font-size:12px;">Top Đẳng Cấp</button>
      </div>
      <div style="text-align:center;font-size:11.5px;color:#bfe8ff;margin-bottom:10px;">Bảng xếp hạng ngoại tuyến — hàng xóm mô phỏng, không phải người chơi trực tuyến.</div>
      <div style="max-height:290px;overflow-y:auto;padding-right:4px;">${rows}</div>
  `);
}

function r61QuestRewards(quests) {
  const totals = {};
  const add=(id,n)=>{if(n) totals[id]=(totals[id]||0)+n;};
  for(const q of quests){add("ico_coin",q.rewardGold);add("ico_star",q.rewardExp);add("ico_clover",q.rewardClover);add("ico_zing_xu",q.rewardXu);if(q.rewardItem)add(q.rewardItem[0],q.rewardItem[1]);}
  return totals;
}
function r61RewardCards(rewards) {
  return Object.entries(rewards).map(([id,n])=>`<div class="dq-rew-card"><img src="${ASSET_DATA[id]||ASSET_DATA.hud_chest}" alt=""/><span>${fmt(n)}</span></div>`).join("");
}

function openStoryModal(){
 const q=storyStatus();showModal(`<div class="kvtm-modal-header">Nhiệm vụ chính tuyến</div>${q?`<div class="mush-tier-detail"><b style="color:#ffe96b">Chương ${STATE.career.story.chapter+1}/${STORY.length} — ${q.title}</b><p>Cấp yêu cầu: ${q.level} • Tiến độ: ${q.progress}/${q.target}</p><p>Phần thưởng: ${fmt(q.gold)} Vàng + ${q.item[1]} ${SEEDS[q.item[0]]?.name||POTS[q.item[0]]?.name||FERTILIZERS[q.item[0]]?.name||q.item[0]}</p></div><button class="kvtm-btn gold" id="story-claim" ${q.ready?'':'disabled'}>Nhận thưởng</button>`:'<p>Đã hoàn thành các chương hiện có.</p>'}<button class="kvtm-btn blue" id="story-daily">Hằng ngày</button>`,true);
 document.getElementById('story-claim')?.addEventListener('click',()=>{if(claimStory()){updateHUD();renderDock();openStoryModal();}});document.getElementById('story-daily').onclick=openQuestsModal;
}
function openQuestsModal() {
  syncDaily();
  const activeQuests = dailyRoundQuests();
  const pendingRewards = r61QuestRewards(activeQuests.filter(q=>!STATE.questsClaimed[q.id]));
  const currency = Object.fromEntries(Object.entries(pendingRewards).filter(([id])=>id.startsWith("ico_")));
  const items = Object.fromEntries(Object.entries(pendingRewards).filter(([id])=>!id.startsWith("ico_")));
  let allDone = true;
  const rows = activeQuests.map((q, idx) => {
    const val = Math.min(q.target, roundProgress(q.stat));
    const done = val >= q.target;
    if (!done && !STATE.questsClaimed[q.id]) allDone = false;
    return `
      <div class="dq-row ${done ? "done" : ""}">
        <div class="dq-num">${idx + 1}.</div>
        <div class="dq-title">${q.title}</div>
        <div class="dq-prog ${done ? "done" : ""}">${val}/${q.target}</div>
      </div>`;
  }).join("");
  const anyClaimable = !STATE.visitingFriend && allDone && activeQuests.some(q=>!STATE.questsClaimed[q.id]);
  showModal(`
    <div class="kvtm-modal-header" style="display:flex;align-items:center;justify-content:center;gap:8px;">
      <span>Nhiệm vụ hàng ngày</span>
      <span style="font-size:26px;color:#fff;text-shadow:-2px -2px 0 #153c06,2px -2px 0 #153c06,-2px 2px 0 #153c06,2px 2px 0 #153c06;">${STATE.questRound || 2}</span>
    </div>
    <div style="text-align:center"><button class="kvtm-btn blue" id="open-story">Chính tuyến</button></div><div class="dq-sub">Hoàn thành tất cả yêu cầu để nhận thưởng và mở vòng tiếp theo (3 vòng/ngày).</div>
    <div class="dq-list">${rows}</div>
    <div class="dq-rewards-wrap">
      <div class="dq-rew-col"><div class="dq-rew-lbl">Phần thưởng:</div><div class="dq-rew-cards">${r61RewardCards(currency)||"Đã nhận"}</div></div>
      <div class="dq-rew-col"><div class="dq-rew-lbl">Vật phẩm:</div><div class="dq-rew-cards">${r61RewardCards(items)||"Đã nhận"}</div></div>
    </div>
    <div style="display:flex;justify-content:center;gap:12px;">
      <button type="button" class="wood-confirm-btn" id="btn-dq-claim" ${anyClaimable?"":"disabled"}>${anyClaimable?"Nhận thưởng":activeQuests.every(q=>STATE.questsClaimed[q.id])?"Đã hoàn thành":"Chưa hoàn thành"}</button>
    </div>
  `);
  document.getElementById("open-story").onclick=openStoryModal;
  document.getElementById("btn-dq-claim").addEventListener("click", () => {
    syncDaily();
    const round=STATE.questRound;
    const claimedQuests=claimDailyRound();const claimedNow=claimedQuests.length;
    if (claimedNow > 0) {
      SFX.levelUp();
      showToast(`Đã nhận thưởng ${claimedNow} nhiệm vụ hằng ngày!`);
      updateHUD();
      showModal(`<div class="kvtm-modal-header">Nhiệm vụ hàng ngày ${round}</div><div style="text-align:center;font-weight:700;">Chúc mừng bạn đã nhận được!</div><div class="dq-rew-cards">${r61RewardCards(r61QuestRewards(claimedQuests))}</div><div style="display:flex;justify-content:center"><button type="button" class="wood-confirm-btn" id="r61-reward-ok">Nhận</button></div>`,false,"quest-receipt");
      document.getElementById("r61-reward-ok").addEventListener("click",openQuestsModal);
    } else {
      SFX.click();
      closeModal();
      showToast("Đã nhận Nhiệm vụ hàng ngày! Hãy chăm sóc khu vườn để hoàn thành nhé!");
    }
  });
}

function openLuckyWheelModal() {
  if(STATE.level<8||STATE.visitingFriend){showToast("Vòng quay mở ở cấp 8 tại vườn nhà.");return;}
  syncDaily();
  const prizes = [
    { label: "+5.000 Vàng",       sprite: "ico_coin",       apply: () => { STATE.gold += 5000; } },
    { label: "2 Phân Tím", sprite: "fert_1",         apply: () => { STATE.inventory.fert_1 = (STATE.inventory.fert_1 || 0) + 2; } },
    { label: "+20 Cỏ 4 Lá",   sprite: "ico_clover",     apply: () => { STATE.clover += 20; } },
    { label: "Tiên Nữ Xích Đu",  sprite: "dec_fairy",      apply: () => { STATE.inventory.dec_fairy = (STATE.inventory.dec_fairy || 0) + 1; } },
    { label: "10 Nải Chuối",     sprite: "item_banana",    apply: () => { STATE.inventory.item_banana = (STATE.inventory.item_banana || 0) + 10; } },
    { label: "Chậu Ngọc Trai",   sprite: "pot_pearl",      apply: () => { STATE.inventory.pot_pearl = (STATE.inventory.pot_pearl || 0) + 1; } },
    { label: "1 Ngọc Thần",      sprite: "gem_divine", apply: () => { STATE.inventory.item_vial_pink = (STATE.inventory.item_vial_pink || 0) + 1; } },
    { label: "Chậu Artemis 4★",  sprite: "pot_artemis",    apply: () => { STATE.inventory.pot_artemis = (STATE.inventory.pot_artemis || 0) + 1; } }
  ];
  const grid = prizes.map((p, i) => `
    <div id="wheel-cell-${i}" style="background:linear-gradient(180deg,rgba(16,66,132,0.88),rgba(8,34,76,0.92));border:2px solid #76c8ff;border-radius:10px;padding:7px 4px;font-size:11px;font-weight:800;color:#fff;min-height:84px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;text-align:center;transition:all 0.08s;box-shadow:inset 0 1px 6px rgba(130,210,255,0.28);">
      <img src="${ASSET_DATA[p.sprite] || ""}" alt="" style="width:40px;height:40px;object-fit:contain;filter:drop-shadow(0 2px 4px rgba(0,0,0,0.55));" />
      <span style="line-height:1.15;text-shadow:0 1px 2px #000;">${p.label}</span>
    </div>`).join("");
  showModal(`
    <div class="kvtm-modal-header">Vòng Quay Mèo Thần Tài</div>
    <div style="text-align:center;">
      <div style="font-size:12.5px;color:#ffe854;margin-bottom:8px;">
        Lượt miễn phí hôm nay: <b>${STATE.wheelFreeLeft}</b> • Hoặc quay bằng <b>200 Cỏ 4 Lá</b>
      </div>
      <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:7px;margin-bottom:12px;">${grid}</div>
      <div id="wheel-result" style="min-height:20px;font-weight:800;color:#9eff7a;font-size:13px;margin-bottom:8px;">${STATE.career.lastWheel?"Lần gần nhất: "+STATE.career.lastWheel:""}</div>
      <button type="button" class="kvtm-btn gold" id="btn-spin-wheel">
        ${STATE.wheelFreeLeft > 0 ? "Quay miễn phí" : "Quay ngay"}
      </button>
    </div>
  `, true);
  document.getElementById("btn-spin-wheel").addEventListener("click", () => {
    syncDaily();if (STATE.wheelSpinning) return;
    if (STATE.wheelFreeLeft > 0) STATE.wheelFreeLeft--;
    else if(STATE.career.wheelPaid>=3){showToast("Đã hết 3 lượt quay trả phí hôm nay.");return;}
    else if (STATE.clover >= 200) {STATE.clover -= 200;STATE.career.wheelPaid++;}
    else { showToast("Không đủ 200 Cỏ 4 Lá để quay!"); return; }
    STATE.wheelSpinning = true;
    let roll=Math.random()*100;const weights=[35,25,16,5,12,4,2,1];const winIdx=weights.findIndex(w=>(roll-=w)<0);
    prizes[winIdx].apply();STATE.career.lastWheel=prizes[winIdx].label;writeProgress();
    const totalSteps = 24 + winIdx;
    let step = 0;
    const tick = () => {
      prizes.forEach((_, idx) => {
        const el = document.getElementById("wheel-cell-" + idx);
        if (el) { el.style.background = "rgba(10,44,92,0.75)"; el.style.borderColor = "#76c8ff"; el.style.transform = "scale(1)"; }
      });
      const cur = step % prizes.length;
      const active = document.getElementById("wheel-cell-" + cur);
      if (active) { active.style.background = "rgba(255,215,50,0.45)"; active.style.borderColor = "#ffe854"; active.style.transform = "scale(1.06)"; }
      SFX.click();
      if (step < totalSteps) { step++; setTimeout(tick, 55 + step * 8); }
      else {
        STATE.wheelSpinning = false;
        // Prize was committed when spin started.
        SFX.levelUp();
        const resEl = document.getElementById("wheel-result");
        if (resEl) resEl.textContent = `Chúc mừng! Bạn trúng: ${prizes[winIdx].label}!`;
        showToast(`Vòng quay trúng thưởng: ${prizes[winIdx].label}!`);
        updateHUD();
        const btn = document.getElementById("btn-spin-wheel");
        if (btn) btn.textContent = STATE.wheelFreeLeft > 0 ? "Quay Miễn Phí" : "Quay Tiếp (200 Cỏ 4 Lá)";
      }
    };
    tick();
  });
}

function openWarehouseModal(focusId = null) {
  const rows = WAREHOUSE_ITEMS.map(w => {
    const unitGold = 600;
    return `
      <div class="quest-row" style="${w.id === focusId ? "border-color:#ffe854;background:rgba(255,220,70,0.18);" : ""}">
        <div style="display:flex;align-items:center;gap:10px;text-align:left;">
          <img src="${ASSET_DATA[w.sprite] || ""}" style="width:36px;height:36px;object-fit:contain;" />
          <div>
            <div style="font-weight:800;font-size:12.5px;color:#fff;">${w.name}</div>
            <div style="font-size:11px;color:#bfeaff;">Trong kho: <b>${w.count}</b> • Giá bán: ${fmt(unitGold)} Vàng/cái</div>
          </div>
        </div>
        <div style="display:flex;gap:5px;">
          <button type="button" class="kvtm-btn gold" data-sell-wh="${w.id}" data-qty="1" style="font-size:10.5px;min-width:64px;height:30px;padding:0 8px;" ${w.count < 1 ? "disabled" : ""}>Bán 1</button>
          <button type="button" class="kvtm-btn green" data-sell-wh="${w.id}" data-qty="10" style="font-size:10.5px;min-width:68px;height:30px;padding:0 8px;" ${w.count < 1 ? "disabled" : ""}>Bán 10</button>
          <button type="button" class="kvtm-btn blue" data-craft-wh="${w.id}" style="font-size:10.5px;min-width:86px;height:30px;padding:0 8px;" ${w.count < 5 ? "disabled" : ""}>Chế (5→Phân)</button>
        </div>
      </div>`;
  }).join("");
  showModal(`
    <div class="kvtm-modal-header">Kho Đồ & Nông Sản</div>
    <div style="max-height:310px;overflow-y:auto;padding-right:4px;">${rows}</div>
  `);
  document.querySelectorAll("[data-sell-wh]").forEach(btn => {
    btn.addEventListener("click", () => {
      const w = WAREHOUSE_ITEMS.find(x => x.id === btn.dataset.sellWh);
      const q = Math.min(w.count, parseInt(btn.dataset.qty, 10));
      if (!w || q <= 0) return;
      w.count -= q;
      const gain = q * 600;
      STATE.gold += gain;
      SFX.buy();
      showToast(`Đã bán ${q} ${w.name} thu về +${fmt(gain)} Vàng!`);
      updateHUD();
      openWarehouseModal(w.id);
    });
  });
  document.querySelectorAll("[data-craft-wh]").forEach(btn => {
    btn.addEventListener("click", () => {
      const w = WAREHOUSE_ITEMS.find(x => x.id === btn.dataset.craftWh);
      if (!w || w.count < 5) return;
      w.count -= 5;
      STATE.inventory.fert_6 = (STATE.inventory.fert_6 || 0) + 1;
      STATE.clover += 5;
      SFX.levelUp();
      showToast(`Chế tạo từ 5 ${w.name} → +1 Phân Bón Hoàng Kim & +5 Cỏ 4 Lá!`);
      updateHUD();
      openWarehouseModal(w.id);
    });
  });
}

function openGiftcodeModal() {
  showModal(`
    <div class="kvtm-modal-header">Mã quà tặng Offline</div>
    <div style="text-align:center;">
      <div style="font-size:12.5px;color:#cbe8ff;margin-bottom:8px;">Nhập mã quà tặng Khu Vườn Trên Mây (thử: <b>KVTM2026</b>, <b>GIANGSINH</b>, <b>MAYHONG</b>):</div>
      <input id="inp-giftcode" type="text" placeholder="Nhập mã Giftcode..." style="width:76%;padding:8px 12px;border-radius:8px;border:2px solid #80d4ff;font-weight:800;text-transform:uppercase;text-align:center;font-family:inherit;margin-bottom:10px;" />
      <div><button type="button" class="kvtm-btn gold" id="btn-submit-code">Kích hoạt</button></div>
    </div>
  `, true);
  document.getElementById("btn-submit-code").addEventListener("click", () => {
    const code = (document.getElementById("inp-giftcode").value || "").trim().toUpperCase();
    const table = {
      KVTM2026:  { text: "+500 Vàng & 2 Nải Chuối", fn: () => { STATE.gold += 500; STATE.inventory.item_banana = (STATE.inventory.item_banana || 0) + 2; } },
      GIANGSINH: { text: "+1 Chậu Đất Nung & 1 Nước Thần Tím", fn: () => { STATE.inventory.pot_clay = (STATE.inventory.pot_clay || 0) + 1; STATE.inventory.fert_1 = (STATE.inventory.fert_1 || 0) + 1; } },
      MAYHONG:   { text: "+3 Hạt Hoa Hồng Chùm", fn: () => { STATE.inventory.flw_pink = (STATE.inventory.flw_pink || 0) + 3; } },
      ZINGME:    { text: "+300 Vàng & +2 Cỏ 4 Lá", fn: () => { STATE.gold += 300; STATE.clover += 2; } }
    };
    if (!Object.hasOwn(table,code)) { SFX.hit(); showToast("Mã Giftcode không hợp lệ! Thử: KVTM2026, GIANGSINH hoặc MAYHONG."); return; }
    if (STATE.visitingFriend){showToast("Về vườn nhà để nhận quà.");return;}
    if (STATE.redeemedCodes[code]) { showToast(`Bạn đã nhập mã ${code} rồi!`); return; }
    STATE.redeemedCodes[code] = true;
    table[code].fn();
    SFX.levelUp();
    showToast(`Kích hoạt ${code} thành công: ${table[code].text}!`);
    updateHUD();
    closeModal();
  });
}

function openProfileModal() {
  const account=typeof AUTH!=='undefined'?AUTH.profile:null;
  const provider=account?.provider||'local';
  const providerLabel=provider==='demo'?'Demo đầy đủ tính năng':provider==='google'?'Google':'Offline';
  const accountHTML=account?`<div class="account-card"><span class="account-badge ${provider==='demo'?'demo':''}">${providerLabel}</span> <b>${authEscapeHTML(account.name)}</b>${account.email?`<br>${authEscapeHTML(account.email)}`:''}<br>Bản lưu: <code>${authEscapeHTML(SAVE_KEY)}</code>${provider==='demo'?'<br>Tài nguyên, 20 tầng mây, Ngũ Sắc, chiến binh cấp 100 và các khu vực đã được mở để kiểm thử.':''}</div>`:'';
  showModal(`
    <div class="kvtm-modal-header">Hồ Sơ Nhà Vườn</div>
    ${accountHTML}
    <div style="text-align:left;font-size:13px;line-height:1.7;background:rgba(7,38,82,0.55);padding:12px 16px;border-radius:12px;">
      <div>Nhà vườn: <b style="color:#ffe854;">亀 (Cấp ${STATE.level})</b> • EXP: <b>${fmt(STATE.exp)} / ${fmt(STATE.expNext)}</b></div>
      <div>Tài sản: <b style="color:#ffe854;">${fmt(STATE.gold)} Vàng</b> • <b style="color:#8cff5c;">${fmt(STATE.clover)} Cỏ 4 Lá</b> • <b style="color:#ffd166;">${STATE.xu} Zing Xu</b></div>
      <div>Hoa đã thu hoạch: <b>${STATE.stats.harvested}</b> • Hạt đã gieo: <b>${STATE.stats.planted}</b></div>
      <div>Sâu bọ đã bắt: <b>${STATE.stats.bugsCaught}</b> • Cho Khỉ ăn chuối: <b>${STATE.stats.monkeysFed}</b></div>
      <div>Chậu nâng cấp thành công: <b>${STATE.stats.potsUpgraded}</b> • Đấu Trường: <b>${STATE.arenaScore} điểm</b></div>
    </div>
    ${STATE.career.lastExpedition?`<div style="text-align:center;font-size:11px;margin-top:8px;">Khiêu chiến gần nhất: Điểm sao ${STATE.career.lastExpedition.stage} • Trận ${STATE.career.lastExpedition.match} • ${STATE.career.lastExpedition.won?"Thắng — đã ghi thưởng":"Thua"}</div>`:""}
    <div class="r12-save-info" id="save-status">${saveStatusText()}</div>
    <div style="display:flex;justify-content:center;gap:7px;flex-wrap:wrap;margin-bottom:6px"><button class="kvtm-btn blue" id="garden-log">Sổ khu vườn</button><button class="kvtm-btn gold" id="farm-book">Bộ sưu tập</button></div>
    <div style="display:flex;justify-content:center;gap:7px;flex-wrap:wrap"><button class="kvtm-btn green" id="save-now">Lưu ngay</button><button class="kvtm-btn blue" id="save-export">Xuất bản lưu</button><button class="kvtm-btn gold" id="save-import">Nhập bản lưu</button><input id="save-file" type="file" accept=".json,application/json" hidden></div>
    <div class="account-actions"><button class="kvtm-btn blue" id="account-switch">Đổi nhà vườn / Đăng xuất</button>${provider==='demo'?'<button class="kvtm-btn gold" id="account-arena">Thử Đấu Trường</button><button class="kvtm-btn blue" id="account-clouds">Tầng mây 19–20</button><button class="kvtm-btn blue" id="account-firefly">Nhà Đom Đóm</button><button class="kvtm-btn account-danger" id="account-reset">Đặt lại dữ liệu Demo</button>':''}</div>
  `, true);
  document.getElementById('garden-log').onclick=()=>openGardenLogModal();document.getElementById('farm-book').onclick=()=>openFarmBookModal();
  document.getElementById('save-now').onclick=()=>{showToast(writeProgress()?'Đã lưu tiến trình.':'Không thể lưu; hãy xuất bản lưu.');document.getElementById('save-status').textContent=saveStatusText();};
  document.getElementById('save-export').onclick=exportProgress;
  document.getElementById('save-import').onclick=()=>document.getElementById('save-file').click();
  document.getElementById('save-file').onchange=e=>importProgress(e.target.files[0]);
  document.getElementById('account-switch').onclick=logoutProfile;
  const go=(map,floor)=>{STATE.visitingFriend=null;STATE.map=map;if(map==='clouds')STATE.floorBottom=floor;if(map==='mushroom')STATE.mushroomFloor=floor;closeModal();updateHUD();renderDock();};
  const arenaButton=document.getElementById('account-arena');if(arenaButton)arenaButton.onclick=()=>go('arena',1);
  const cloudsButton=document.getElementById('account-clouds');if(cloudsButton)cloudsButton.onclick=()=>go('clouds',19);
  const fireflyButton=document.getElementById('account-firefly');if(fireflyButton)fireflyButton.onclick=()=>go('mushroom',4);
  const resetButton=document.getElementById('account-reset');if(resetButton)resetButton.onclick=()=>{if(confirm('Đặt lại toàn bộ dữ liệu Demo về trạng thái đầy đủ tính năng ban đầu? Hồ sơ Offline/Google không bị ảnh hưởng.'))resetDemoProfile();};
}

function openPortalModal() {
  SFX.click();
  showModal(`
    <div class="kvtm-modal-header">Cổng Khám Phá Thế Giới</div>
    <div style="text-align:center;">
      <div style="font-size:12.5px;color:#cbe8ff;margin-bottom:10px;">Chọn khu vực khai thác tài nguyên đặc biệt của Khu Vườn Trên Mây:</div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
        <div style="background:rgba(8,38,82,0.68);border:2px solid #8cff5c;border-radius:12px;padding:10px;">
          <img src="${ASSET_DATA.tree_chop || ""}" style="height:78px;object-fit:contain;" />
          <div style="font-weight:900;font-size:13.5px;color:#ffe854;margin:4px 0;">Rừng Chặt Gỗ</div>
          <div style="font-size:11px;color:#d6f5ff;margin-bottom:8px;">Chặt cây cổ thụ thu Khúc Gỗ, Đèn Ông Sao & EXP</div>
          <button type="button" class="kvtm-btn green" id="btn-go-forest" style="min-width:120px;height:32px;font-size:11.5px;">Vào Rừng Gỗ</button>
        </div>
        <div style="background:rgba(8,38,82,0.68);border:2px solid #ffe854;border-radius:12px;padding:10px;">
          <img src="${ASSET_DATA.mine_cart || ""}" style="height:78px;object-fit:contain;" />
          <div style="font-weight:900;font-size:13.5px;color:#ffe854;margin:4px 0;">Hầm Mỏ Quặng Vàng</div>
          <div style="font-size:11px;color:#d6f5ff;margin-bottom:8px;">Đẩy xe vào hầm khai thác Vàng Khoáng & Ngọc Phép</div>
          <button type="button" class="kvtm-btn gold" id="btn-go-mine" style="min-width:120px;height:32px;font-size:11.5px;">Vào Hầm Mỏ</button>
        </div>
      </div>
    </div>
  `, true);
  document.getElementById("btn-go-forest").addEventListener("click", () => { if(!canEnterMap("forest"))return; STATE.map = "forest"; STATE.visitingFriend = null; STATE.selectedTool = { type: "wood_axe", id: "tool_wood_axe" }; SFX.harvest(); closeModal(); updateHUD(); });
  document.getElementById("btn-go-mine").addEventListener("click", () => { if(!canEnterMap("mine"))return; STATE.map = "mine"; STATE.visitingFriend = null; STATE.selectedTool = { type: "pickaxe", id: "tool_pickaxe" }; SFX.harvest(); closeModal(); updateHUD(); });
}

function openQuakeModal() {
  showModal(`
    <div class="kvtm-modal-header">Khai thác gián đoạn</div>
    <div style="text-align:center;font-size:13.5px;line-height:1.6;padding:6px 10px;">
      <div style="color:#ffe854;font-weight:900;font-size:15px;margin-bottom:6px;">Bạn vừa gặp phải 1 cơn địa chấn!</div>
      <div>Việc khai thác quặng trong hầm mỏ đã bị gián đoạn.<br/>Hãy nhấn <b>Đồng Ý</b> để bắt đầu khai thác lại nhé!</div>
      <div style="margin-top:14px;"><button type="button" class="kvtm-btn gold" id="btn-quake-ok">Đồng Ý</button></div>
    </div>
  `, true);
  document.getElementById("btn-quake-ok").addEventListener("click", closeModal);
}

function openOreExchangeModal() {
  SFX.click();
  showModal(`
    <div class="kvtm-modal-header">Bộ Sưu Tập Khoáng</div>
    <div style="text-align:center;">
      <div style="font-size:12px;color:#cbe8ff;margin-bottom:8px;">Khoáng sản hiện có: <b style="color:#ffb36b;">Đồng: ${STATE.ores.copper}</b> • <b style="color:#e2e8f0;">Bạc: ${STATE.ores.silver}</b> • <b style="color:#ffe854;">Vàng: ${STATE.ores.gold}</b></div>
      <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;">
        <div style="background:rgba(8,38,82,0.72);border:1.5px solid #7dd3fc;border-radius:10px;padding:8px;">
          <img src="${ASSET_DATA.pot_jade_dragon || ""}" style="width:48px;height:48px;object-fit:contain;" />
          <div style="font-weight:800;font-size:11.5px;color:#ffe854;">Chậu Ngọc Long 5★</div>
          <div style="font-size:10.5px;color:#9eff7a;margin:3px 0 6px;">Cần: 30 Vàng Khoáng</div>
          <button type="button" class="kvtm-btn green" id="btn-ex-pot" style="min-width:80px;height:28px;font-size:11px;padding:0 10px;">Đổi</button>
        </div>
        <div style="background:rgba(8,38,82,0.72);border:1.5px solid #7dd3fc;border-radius:10px;padding:8px;">
          <img src="${ASSET_DATA.fert_6 || ""}" style="width:48px;height:48px;object-fit:contain;" />
          <div style="font-weight:800;font-size:11.5px;color:#ffe854;">5 Phân Hoàng Kim</div>
          <div style="font-size:10.5px;color:#9eff7a;margin:3px 0 6px;">Cần: 25 Đồng Khoáng</div>
          <button type="button" class="kvtm-btn gold" id="btn-ex-fert" style="min-width:80px;height:28px;font-size:11px;padding:0 10px;">Đổi</button>
        </div>
        <div style="background:rgba(8,38,82,0.72);border:1.5px solid #7dd3fc;border-radius:10px;padding:8px;">
          <img src="${ASSET_DATA.ico_coin || ""}" style="width:48px;height:48px;object-fit:contain;" />
          <div style="font-weight:800;font-size:11.5px;color:#ffe854;">+12.000 Vàng</div>
          <div style="font-size:10.5px;color:#9eff7a;margin:3px 0 6px;">Cần: 20 Bạc Khoáng</div>
          <button type="button" class="kvtm-btn blue" id="btn-ex-gold" style="min-width:80px;height:28px;font-size:11px;padding:0 10px;">Đổi</button>
        </div>
      </div>
    </div>
  `, true);
  document.getElementById("btn-ex-pot").addEventListener("click", () => {
    if (STATE.ores.gold < 30) { showToast("Chưa đủ 30 Vàng Khoáng!"); return; }
    STATE.ores.gold -= 30; STATE.inventory.pot_jade_dragon = (STATE.inventory.pot_jade_dragon || 0) + 1;
    SFX.levelUp(); showToast("Đổi thành công +1 Chậu Ngọc Long Vương 5★!"); updateHUD(); openOreExchangeModal();
  });
  document.getElementById("btn-ex-fert").addEventListener("click", () => {
    if (STATE.ores.copper < 25) { showToast("Chưa đủ 25 Đồng Khoáng!"); return; }
    STATE.ores.copper -= 25; STATE.inventory.fert_6 = (STATE.inventory.fert_6 || 0) + 5;
    SFX.levelUp(); showToast("Đổi thành công +5 Phân Bón Hoàng Kim!"); updateHUD(); openOreExchangeModal();
  });
  document.getElementById("btn-ex-gold").addEventListener("click", () => {
    if (STATE.ores.silver < 20) { showToast("Chưa đủ 20 Bạc Khoáng!"); return; }
    STATE.ores.silver -= 20; STATE.gold += 12000;
    SFX.levelUp(); showToast("Đổi thành công +12.000 Vàng!"); updateHUD(); openOreExchangeModal();
  });
}

function openGuideModal() {
  showModal(`
    <div class="kvtm-modal-header">Cẩm Nang Khu Vườn Trên Mây</div>
    <div style="text-align:left;font-size:12.5px;line-height:1.6;background:rgba(7,38,82,0.55);padding:12px 14px;border-radius:12px;">
      <div>• <b>Thu hoạch / Gieo trồng nhanh:</b> Giữ chuột trái và lướt qua các chậu hoa (hoặc nhấp cô nông dân góc trái dưới để thu hoạch cả tầng).</div>
      <div>• <b>Nâng cấp chậu:</b> Nhấp đúp vào bất kỳ chậu nào trên tầng mây hoặc mở biểu tượng <b>Nồi Luyện</b> góc phải dưới để ép lên chậu 5★!</div>
      <div>• <b>Khỉ giữ tầng & Sâu bọ:</b> Nhấp vào con Khỉ đang đòi ăn chuối bên trái để cho ăn (+10% EXP & tự bắt sâu trong 30 phút). Nhấp vào sâu trên cây để bắt lấy Vàng & EXP.</div>
      <div>• <b>Xẻng làm vườn & Chuột phải:</b> Chọn Xẻng để nhổ cây hoặc gỡ trang trí; dùng tay không để cất chậu trống; nhấp <b>chuột phải</b> bất kỳ lúc nào để hủy chọn công cụ.</div>
      <div>• <b>Leo tầng mây:</b> Cuộn con lăn chuột hoặc bấm nút mũi tên lên/xuống bên phải để chuyển từng tầng (Tầng 1 đến Tầng 20).</div>
    </div>
  `, true);
}

function openWarriorUpgradeModal(selIdx = 0, filterCat = "all") {
  const allies = STATE.battle.allies;
  const idx = ((selIdx % allies.length) + allies.length) % allies.length;
  const w = allies[idx];
  const g = w.gear || {};
  const stars = n => "★".repeat(Math.min(5, Math.max(0, Number(n) || 0)));
  const tierName = n => n >= 5 ? "Vàng" : n === 4 ? "Tím" : n === 3 ? "Bạc" : n >= 1 ? "Xanh" : "";
  const slotSprites = { helm: "gear_helm", armor: "gear_armor", weapon: "gear_weapon", gem1: "gear_gem", gem2: "gear_ring", gem3: "orb_red", gem4: "orb_blue" };
  // Trang bị mới là item {id,slot,name,sprite,stars}; nhánh số chỉ để hiển thị save cũ chưa migrate.
  const slotItem = k => {
    const raw = g[k];
    if (raw && typeof raw === "object") return raw;
    if (typeof raw === "number" && raw > 0) return { slot: k, stars: raw, name: `Trang bị ${raw}★`, sprite: slotSprites[k] };
    return null;
  };
  const combat=warriorCombatStats(w);
  const bonusHp = combat.hp - combat.baseHp;
  const bonusAtk = combat.atk - combat.baseAtk;
  const powerOf = ally => {
    const s = warriorCombatStats(ally);
    return Math.floor(1.05 * (s.hp + 5 * s.atk));
  };
  const warriorPower = powerOf(w);
  const teamPower = allies.reduce((sum, ally) => sum + powerOf(ally), 0);

  const leftSlots = [
    { key: "helm",   sprite: "gear_helm",   label: "Nón" },
    { key: "armor",  sprite: "gear_armor",  label: "Áo" },
    { key: "weapon", sprite: "gear_weapon", label: "Vũ khí" }
  ];
  const rightSlots = [
    { key: "gem1", sprite: "gear_gem",  label: "Trang Sức 1" },
    { key: "gem2", sprite: "gear_ring", label: "Trang Sức 2" },
    { key: "gem3", sprite: "orb_red",   label: "Ngọc 3" },
    { key: "gem4", sprite: "orb_blue",  label: "Ngọc 4" }
  ];

  const matchCat = (it) => {
    if (filterCat === "all") return true;
    if (filterCat === "gem") return it.slot && it.slot.startsWith("gem");
    return it.slot === filterCat;
  };
  const filteredBag = STATE.battle.bag
    .map((it, origIdx) => ({ it, origIdx }))
    .filter(({ it }) => it && matchCat(it));

  const bagCells = Array.from({ length: 16 }, (_, bi) => {
    const entry = filteredBag[bi];
    if (!entry) return `<div class="eq-slot" style="opacity:0.55;cursor:default;"></div>`;
    const { it, origIdx } = entry;
    const st = gearStats(it.slot, it.stars);
    return `<div class="eq-slot" data-equip-bag="${origIdx}" title="${escapeHtml(it.name)} — ${tierName(it.stars)} (+${st.hp} HP, +${st.atk} ATK) — Nhấp để trang bị!">
      <img src="${ASSET_DATA[it.sprite] || ""}" alt="" />
      <div class="eq-tier">${tierName(it.stars)}</div>
      <div class="eq-stars">${stars(it.stars)}</div>
    </div>`;
  }).join("");

  const equipSlotHtml = s => {
    const item = slotItem(s.key);
    const st = item ? gearStats(s.key, item.stars) : null;
    const title = item
      ? `${s.label}: ${escapeHtml(item.name)} — ${tierName(item.stars)} (+${st.hp} HP, +${st.atk} ATK) — ${item.stars < 5 ? `Cường hóa: ${fmt(enhanceCost(item.stars))} Vàng` : "Đã đạt tối đa 5★"}`
      : `${s.label} — Cần trang bị vật phẩm`;
    return `<div class="eq-slot-wrap">
      <div class="eq-slot" data-up-slot="${s.key}" title="${title}">
        ${item?`<img src="${ASSET_DATA[item.sprite] || ASSET_DATA[s.sprite] || ""}" alt="" />`:""}
        ${item?`<div class="eq-tier">${tierName(item.stars)}</div>`:""}
        <div class="eq-stars">${item?stars(item.stars):""}</div>
      </div>
      ${item?`<button type="button" class="eq-unequip-btn" data-unequip-slot="${s.key}" title="Gỡ ${escapeHtml(item.name)}">Gỡ</button>`:""}
    </div>`;
  };

  const gemSlotKeys = rightSlots.map(s => s.key);
  const equipBagItem = (bagIdx, it, targetSlot) => {
    if (!equipGear(idx, bagIdx, targetSlot)) {
      showToast("Không thể trang bị vật phẩm này.");
      return false;
    }
    SFX.levelUp();
    showToast(`Đã trang bị ${it.name} (${stars(it.stars)}) cho ${w.name}!`);
    updateHUD();
    openWarriorUpgradeModal(idx, filterCat);
    return true;
  };
  const openGemTargetPicker = (bagIdx, it) => {
    const buttons = rightSlots.map(s => {
      const current = slotItem(s.key);
      const occupant = current ? `${escapeHtml(current.name)} (${stars(current.stars)})` : "Trống";
      return `<button type="button" class="kvtm-btn blue" data-gem-target="${s.key}" style="display:block;width:100%;text-align:left;">${s.label}: ${occupant}</button>`;
    }).join("");
    showModal(`
      <div class="kvtm-modal-header">Chọn ô trang sức</div>
      <div style="text-align:center;font-size:12px;margin-bottom:8px;">Chọn ô cho ${escapeHtml(it.name)} (${stars(it.stars)})</div>
      <div style="display:grid;gap:6px;">${buttons}</div>
      <div style="text-align:center;margin-top:10px;">
        <button type="button" class="kvtm-btn gold" id="btn-gem-target-back">Quay lại</button>
      </div>
    `, true);
    document.querySelectorAll("[data-gem-target]").forEach(btn => {
      btn.addEventListener("click", () => {
        if (!equipBagItem(bagIdx, it, btn.dataset.gemTarget)) openWarriorUpgradeModal(idx, filterCat);
      });
    });
    document.getElementById("btn-gem-target-back").addEventListener("click", () => {
      openWarriorUpgradeModal(idx, filterCat);
    });
  };

  showModal(`
    <div class="kvtm-modal-header">Trang Bị</div>
    <div class="eq-grid-wrap">
      <!-- Left Parchment Hero & 7 Equipment/Gem Slots -->
      <div class="eq-parchment">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;">
          <div style="display:flex;flex-direction:column;gap:8px;">
            ${leftSlots.map(equipSlotHtml).join("")}
          </div>
          <div style="flex:1;text-align:center;">
            <div style="color:#ff55d8;font-size:13px;text-shadow:0 1px 2px #000;">${"★".repeat(Math.min(5, w.lvl))}</div>
            <div style="font-size:12px;font-weight:900;color:#fff;text-shadow:-1px -1px 0 #3d2109,1px 1px 0 #3d2109;">Cấp: <span style="color:#7aff52;">${w.lvl}</span></div>
            <div style="position:relative;margin:2px auto;width:116px;height:108px;display:flex;align-items:center;justify-content:center;">
              <img src="${ASSET_DATA.ui_warrior_pedestal || ""}" style="position:absolute;inset:0;width:100%;height:100%;object-fit:contain;pointer-events:none;filter:drop-shadow(0 4px 6px rgba(0,0,0,0.42));" />
              <img src="${ASSET_DATA[w.id] || ""}" style="position:relative;z-index:2;width:66px;height:70px;margin-top:-6px;object-fit:contain;filter:drop-shadow(0 3px 4px rgba(0,0,0,0.5));" />
            </div>
            <div style="display:flex;align-items:center;justify-content:center;gap:10px;margin-top:4px;">
              <button type="button" id="btn-eq-prev" style="width:24px;height:24px;border-radius:6px;border:2px solid #f5c842;background:#1d6fd6;color:#fff;font-weight:900;cursor:pointer;">◀</button>
              <span style="font-size:15px;font-weight:900;color:#ffe64d;text-shadow:-1.5px -1.5px 0 #4a2305,1.5px 1.5px 0 #4a2305;">${escapeHtml(w.name)}</span>
              <button type="button" id="btn-eq-next" style="width:24px;height:24px;border-radius:6px;border:2px solid #f5c842;background:#1d6fd6;color:#fff;font-weight:900;cursor:pointer;">▶</button>
            </div>
          </div>
          <div style="display:flex;flex-direction:column;gap:5px;">
            ${rightSlots.map(equipSlotHtml).join("")}
          </div>
        </div>
        <div class="eq-stat-box">
          <div>Sinh lực: <span style="color:#ffe854;">${combat.baseHp}</span> + (<span style="color:#7aff52;">${bonusHp}</span>)</div>
          <div>Tấn công: <span style="color:#ffe854;">${combat.baseAtk}</span> + (<span style="color:#7aff52;">${bonusAtk}</span>)</div>
          <div>Sức mạnh: <span id="eq-warrior-power" style="color:#ffe854;">${warriorPower}</span></div>
          <div>Sức mạnh đội: <span id="eq-team-power" style="color:#ffe854;">${teamPower}</span></div>
          <div>Cuồng nộ: <span style="color:#ffe854;">${w.rage || 5}</span></div>
          <div style="text-align:right;"><span class="r74-action-note">${fmt(warriorLevelCost(w))} Vàng</span><button type="button" id="btn-eq-lvlup" style="background:linear-gradient(180deg,#ffe259,#e58e0b);border:1.5px solid #fff3b0;border-radius:6px;padding:1px 7px;font-size:10px;font-weight:900;color:#3d1a00;cursor:pointer;">Nâng cấp</button></div>
        </div>
      </div>

      <!-- Right Parchment 4x4 Bag & Action Buttons -->
      <div class="eq-parchment" style="display:flex;flex-direction:column;justify-content:space-between;">
        <div style="display:flex;justify-content:space-around;align-items:center;padding-bottom:5px;border-bottom:2px solid rgba(107,63,29,0.35);margin-bottom:5px;">
          <button type="button" class="eq-cat-btn ${filterCat === "helm" ? "active" : ""}" data-eq-cat="helm" title="Lọc Mũ (bấm lại để xem tất cả)"><img src="${ASSET_DATA.gear_helm || ""}" alt="Mũ" /></button>
          <button type="button" class="eq-cat-btn ${filterCat === "armor" ? "active" : ""}" data-eq-cat="armor" title="Lọc Áo Giáp (bấm lại để xem tất cả)"><img src="${ASSET_DATA.gear_armor || ""}" alt="Giáp" /></button>
          <button type="button" class="eq-cat-btn ${filterCat === "weapon" ? "active" : ""}" data-eq-cat="weapon" title="Lọc Vũ Khí (bấm lại để xem tất cả)"><img src="${ASSET_DATA.gear_weapon || ""}" alt="Vũ khí" /></button>
          <button type="button" class="eq-cat-btn ${filterCat === "gem" ? "active" : ""}" data-eq-cat="gem" title="Lọc Ngọc & Trang Sức (bấm lại để xem tất cả)"><img src="${ASSET_DATA.gear_gem || ""}" alt="Ngọc" /></button>
        </div>
        <div style="display:grid;grid-template-columns:repeat(4,42px);justify-content:center;gap:6px;margin:2px 0;">
          ${bagCells}
        </div>
        <div style="display:flex;justify-content:center;gap:6px;margin-top:6px;padding:0 2px;">
          <button type="button" class="kvtm-btn gold" id="btn-eq-lucky" style="flex:1;min-width:0;height:29px;padding:0 4px;font-size:10.5px;white-space:nowrap;">Đổi May Mắn</button>
          <button type="button" class="kvtm-btn blue" id="btn-eq-fuse" style="flex:1;min-width:0;height:29px;padding:0 4px;font-size:10.5px;white-space:nowrap;">Ghép Trang Bị</button>
        </div>
      </div>
    </div>
  `);
  const eqBox = document.getElementById("modal-box");
  eqBox.classList.add("equip-theme");
  const eqFrameEl = eqBox.querySelector(".kvtm-modal-frame-bg");
  if (eqFrameEl && ASSET_DATA.ui_equip_frame) eqFrameEl.src = ASSET_DATA.ui_equip_frame;

  document.getElementById("btn-eq-prev").addEventListener("click", () => { SFX.click(); openWarriorUpgradeModal(idx - 1, filterCat); });
  document.getElementById("btn-eq-next").addEventListener("click", () => { SFX.click(); openWarriorUpgradeModal(idx + 1, filterCat); });
  document.querySelectorAll("[data-eq-cat]").forEach(btn => {
    btn.addEventListener("click", () => {
      SFX.click();
      const cat = btn.dataset.eqCat;
      openWarriorUpgradeModal(idx, filterCat === cat ? "all" : cat);
    });
  });
  document.getElementById("btn-eq-lvlup").addEventListener("click", () => {
    if(STATE.battle.active||STATE.forestBoss.active||STATE.visitingFriend)return;
    if(w.lvl>=STATE.level){showToast("Cấp chiến binh không vượt cấp nhà vườn.");return;}
    const cost=warriorLevelCost(w);if(STATE.gold<cost){showToast(`Cần ${fmt(cost)} Vàng.`);return;}
    STATE.gold -= cost; w.lvl++; SFX.levelUp();
    showToast(`${w.name} thăng lên Cấp ${w.lvl}!`); updateHUD(); openWarriorUpgradeModal(idx, filterCat);
  });
  document.querySelectorAll("[data-up-slot]").forEach(el => {
    el.addEventListener("click", () => {
      const k = el.dataset.upSlot;
      if(STATE.battle.active||STATE.forestBoss.active||STATE.visitingFriend)return;
      const item = slotItem(k);
      if(!item){showToast("Cần trang bị vật phẩm trước.");return;}
      if (item.stars >= 5) { showToast("Ô trang bị này đã đạt tối đa 5★!"); return; }
      const cost=enhanceCost(item.stars);if(STATE.gold<cost){showToast(`Cần ${fmt(cost)} Vàng.`);return;}
      if(!enhanceGear(idx,k)){showToast("Không thể cường hóa trang bị lúc này.");return;}
      SFX.levelUp();
      showToast(`Cường hóa thành công lên ${stars(item.stars)}!`); updateHUD(); openWarriorUpgradeModal(idx, filterCat);
    });
  });
  document.querySelectorAll("[data-unequip-slot]").forEach(btn => {
    btn.addEventListener("click", (ev) => {
      ev.stopPropagation();
      const k = btn.dataset.unequipSlot;
      if(STATE.battle.active||STATE.forestBoss.active||STATE.visitingFriend)return;
      const item = slotItem(k);
      if(!item)return;
      if(!unequipGear(idx,k)){showToast("Kho trang bị đã đầy. Không thể gỡ trang bị.");return;}
      SFX.click(); showToast(`Đã gỡ ${item.name} (${stars(item.stars)}) khỏi ${w.name}.`);
      updateHUD(); openWarriorUpgradeModal(idx, filterCat);
    });
  });
  document.querySelectorAll("[data-equip-bag]").forEach(el => {
    el.addEventListener("click", () => {
      const bagIdx = parseInt(el.dataset.equipBag, 10);
      const it = STATE.battle.bag[bagIdx];
      if (!it||STATE.battle.active||STATE.forestBoss.active||STATE.visitingFriend) return;
      if (gemSlotKeys.includes(it.slot)) { openGemTargetPicker(bagIdx, it); return; }
      equipBagItem(bagIdx, it, it.slot);
    });
  });
  document.getElementById("btn-eq-lucky").addEventListener("click", () => {
    if(STATE.battle.active||STATE.forestBoss.active||STATE.visitingFriend)return;
    if(!luckyGear()){
      if(STATE.battle.bag.length>=16)showToast("Kho trang bị đã đầy.");
      else if(STATE.gold<50000)showToast("Cần 50.000 Vàng để Đổi May Mắn!");
      else showToast("Không thể Đổi May Mắn lúc này.");
      return;
    }
    SFX.levelUp(); showToast("Đổi May Mắn thành công!");
    updateHUD(); openWarriorUpgradeModal(idx, filterCat);
  });
  document.getElementById("btn-eq-fuse").addEventListener("click", () => {
    if(STATE.battle.active||STATE.forestBoss.active||STATE.visitingFriend)return;
    if(!fuseGear()){showToast("Cần 2 món cùng loại, cùng sao (<5★) trong kho và 60.000 Vàng.");return;}
    SFX.levelUp(); showToast("Ghép thành công: nhận 1 món cao hơn 1★ trong kho.");
    updateHUD(); openWarriorUpgradeModal(idx, filterCat);
  });
}
function saveStatusText(){return (saveBlocked?'Đang khóa ghi — hãy xuất bản lưu hoặc tải lại.':lastSaveError||'Lưu tự động đang hoạt động')+(lastSaveAt?' · Lần lưu: '+new Date(lastSaveAt).toLocaleTimeString('vi-VN'):' · Chưa lưu thành công')+(restoredFromBackup?' · Đã phục hồi bản dự phòng':'');}
function openGardenLogModal(page=0){
 const rows=gardenOverview(),per=5,max=Math.max(1,Math.ceil(rows.length/per)),p=Math.max(0,Math.min(max-1,page));
 const total=rows.reduce((a,r)=>({pots:a.pots+r.pots,ready:a.ready+r.ready,growing:a.growing+r.growing,empty:a.empty+r.empty}),{pots:0,ready:0,growing:0,empty:0});
 showModal(`<div class="kvtm-modal-header">Sổ Khu Vườn</div><div class="r12-garden-summary">${inlineIco('pot_clay',18)} ${total.pots} chậu · ${inlineIco('ico_star',16)} ${total.ready} chín · ${total.growing} đang lớn · ${total.empty} trống</div><div class="r12-garden-list">${rows.slice(p*per,p*per+per).map((r,i)=>`<div class="r12-garden-row"><div><b>${r.label}</b><small>${r.ready} thu hoạch · ${r.water} cần nước · ${r.bugs} sâu · ${r.empty} chậu trống</small></div><button class="kvtm-btn blue" data-log-row="${p*per+i}">Đến</button></div>`).join('')}</div><div class="r12-garden-actions"><button class="kvtm-btn blue" id="log-prev" ${p===0?'disabled':''}>Trước</button><span>${p+1}/${max}</span><button class="kvtm-btn blue" id="log-next" ${p+1>=max?'disabled':''}>Sau</button></div><div class="r12-garden-actions"><button class="kvtm-btn gold" id="log-story">Chính tuyến</button><button class="kvtm-btn green" id="log-profile">Hồ sơ</button></div>`,true);
 document.getElementById('log-prev').onclick=()=>openGardenLogModal(p-1);document.getElementById('log-next').onclick=()=>openGardenLogModal(p+1);document.getElementById('log-profile').onclick=openProfileModal;document.getElementById('log-story').onclick=openStoryModal;
 document.querySelectorAll('[data-log-row]').forEach(b=>b.onclick=()=>{const r=rows[Number(b.dataset.logRow)];if(!r||!canEnterMap(r.map))return;if(STATE.visitingFriend)leaveFriendGarden();STATE.map=r.map;STATE.selectedTool=null;if(r.map==='clouds')STATE.floorBottom=r.floor;if(r.map==='mushroom')STATE.mushroomFloor=r.floor;closeModal();updateHUD();renderDock();});
}

// R13 — compact classic panels, using existing skin and sprite registry.
function openCropInfoModal(slot){
 const area=ownedPlot(slot);if(!area||!slot.pot)return;const sd=SEEDS[slot.seed],pot=POTS[slot.pot],care=sd?cropCare(sd.id):null,p=sd?getGrowthProgress(slot):0,canUpgradePot=POT_UPGRADE_CHAIN.indexOf(slot.pot)>=0;
 const info=sd?`<div>${p>=1?'Đã trưởng thành':durationText((1-p)*getEffectiveGrowSec(slot))+' còn lại'} · ${Math.floor(p*100)}%</div><div class="farm-progress"><i style="width:${p*100}%"></i></div><div> Nước: <b>${slot.watered?'Đã tưới':'Cần tưới'}</b> · Sâu: <b>${slot.bug?'Có':'Không'}</b><br>Phân bón: ${slot.fertilized?'Đã dùng':'Chưa dùng'}<br>Thiếu nước: tốc độ ${Math.round(care.dry*100)}% · Có sâu: ${Math.round(care.pest*100)}%<br>Thu hoạch cơ bản: ${fmt(sd.gold)} Vàng · ${fmt(sd.exp)} EXP</div>`:'<div>Chậu trống — chọn hạt giống để gieo.</div>';
 showModal(`<div class="kvtm-modal-header">Thông tin chậu cây</div><div class="farm-info"><div class="farm-art"><img src="${ASSET_DATA[pot.sprite]}">${sd?`<img src="${ASSET_DATA[sd.sprite]}">`:''}</div><div><b>${sd?.name||pot.name}</b>${info}</div></div><div class="farm-note">${pot.name} · +${pot.goldBonus}% Vàng · +${pot.expBonus}% EXP${potSetBonus(slot,area)?' · Bộ chậu +5% Vàng & EXP':''}</div><div class="farm-actions"><button class="kvtm-btn blue" id="farm-water" ${!sd||slot.watered||p>=1?'disabled':''}>Tưới nước</button><button class="kvtm-btn gold" id="farm-fert" ${!sd||slot.fertilized||p>=1?'disabled':''}>Bón phân</button><button class="kvtm-btn green" id="farm-harvest" ${!sd||p<1||STATE.map!==area.map?'disabled':''}>Thu hoạch</button>${canUpgradePot?'<button class="kvtm-btn gold" id="farm-pot">Nâng cấp</button>':''}</div>`,true);
 document.getElementById('farm-water').onclick=()=>{if(waterCrop(slot)){updateHUD();writeProgress();}openCropInfoModal(slot);};document.getElementById('farm-fert').onclick=()=>openCropFertilizerModal(slot);document.getElementById('farm-harvest').onclick=()=>{if(harvestSlot(slot,slot.x||490,slot.y||300,area.floor,true)){updateHUD();writeProgress();}openCropInfoModal(slot);};document.getElementById('farm-pot')?.addEventListener('click',()=>openUpgradePotModal(slot,area.map==='clouds'?area.floor:null,area.slots.indexOf(slot)));
}
function openGuardianInfoModal(f,x,y){const st=guardianStatus(f);if(!st||STATE.visitingFriend)return;showModal(`<div class="kvtm-modal-header">Thú giữ tầng ${f}</div><div class="farm-info"><img class="farm-pet" src="${ASSET_DATA[st.pet.sprite]}"><div><b>${st.pet.name}</b><div>${st.active?'Đang bảo vệ · còn '+durationText(st.seconds):'Đang đói'}</div><div>EXP thu hoạch: +${st.bonus}%</div><div>Chuối trong kho: ${STATE.inventory.item_banana||0}</div></div></div><div class="farm-note">1 nải chuối / 30 phút. Tự bắt sâu trên tầng này khi đang chơi tại vườn mây. Không tự kiếm thưởng khi game đã đóng.</div><div class="farm-actions"><button class="kvtm-btn green" id="farm-feed" ${st.active||!STATE.inventory.item_banana?'disabled':''}>Cho ăn</button></div>`,true);document.getElementById('farm-feed').onclick=()=>{feedMonkey(f,x,y);writeProgress();openGuardianInfoModal(f,x,y);};}
function openPotForgeModal(){const names={copper:'Đồng',silver:'Bạc',gold:'Vàng'};const rows=POT_RECIPES.map(r=>{const q=potForgeQuote(r.id);return `<div class="farm-row"><img src="${ASSET_DATA[POTS[r.id].sprite]}"><div><b>${POTS[r.id].name}</b><small>Cấp ${r.level} · ${fmt(r.gold)} Vàng<br>${r.wood} gỗ · ${r.amount} quặng ${names[r.ore]}<br>${q.reason||'Đủ nguyên liệu'}</small></div><button class="kvtm-btn gold" data-forge-pot="${r.id}" ${q.ok?'':'disabled'}>Đúc</button></div>`;}).join('');showModal(`<div class="kvtm-modal-header">Lò đúc chậu</div><div class="farm-note">Gỗ: ${WAREHOUSE_ITEMS.find(w=>w.id==='wh_log').count} · Đồng: ${STATE.ores.copper} · Bạc: ${STATE.ores.silver} · Quặng vàng: ${STATE.ores.gold}<br>Đúc thành công 100% nếu đủ nguyên liệu. Chậu mới được đưa vào kho.</div>${rows}<div class="farm-actions"><button class="kvtm-btn blue" id="forge-profile">Hồ sơ</button></div>`,true);document.querySelectorAll('[data-forge-pot]').forEach(b=>b.onclick=()=>{if(forgePot(b.dataset.forgePot)){updateHUD();renderDock();writeProgress();showToast('Đã đúc chậu thành công!');}openPotForgeModal();});document.getElementById('forge-profile').onclick=openProfileModal;}
function openFarmBookModal(tab='flowers',page=0){const flowers=tab==='flowers',entries=Object.values(flowers?SEEDS:POTS),size=5,max=Math.ceil(entries.length/size),p=Math.max(0,Math.min(max-1,page)),book=farmBook();const discovered=entries.filter(e=>flowers?(book.harvests[e.id]||0)>0:potOwnedCount(e.id)>0).length;const rows=entries.slice(p*size,p*size+size).map(e=>{const n=flowers?book.harvests[e.id]||0:potOwnedCount(e.id);return `<div class="farm-row"><img src="${ASSET_DATA[e.sprite]}"><div><b>${e.name}</b><small>${flowers?`Cấp ${SEED_LEVELS[e.id]} · ${durationText(e.growSec)} · Thu hoạch từ R13: ${n}`:`Cấp ${potRequired(e.id)} · Sở hữu: ${n} · +${e.goldBonus}% Vàng / +${e.expBonus}% EXP`}</small></div><span class="farm-count">${n>0?'✓':'—'}</span></div>`;}).join('');showModal(`<div class="kvtm-modal-header">Bộ sưu tập nhà vườn</div><div class="farm-actions"><button class="kvtm-btn ${flowers?'green':'blue'}" id="book-flowers">Hoa</button><button class="kvtm-btn ${flowers?'blue':'green'}" id="book-pots">Chậu</button></div><div class="farm-note">${discovered}/${entries.length} ${flowers?'giống đã thu hoạch từ R13':'loại chậu đang sở hữu'} · Không cấp thưởng tự động.${flowers?'':'<br>3 chậu cùng loại (mở từ cấp 35 trở lên) trong một khu trồng: +5% Vàng và EXP cho các chậu đó.'}</div>${rows}<div class="farm-actions"><button class="kvtm-btn blue" id="book-prev" ${p===0?'disabled':''}>Trước</button><span>${p+1}/${max}</span><button class="kvtm-btn blue" id="book-next" ${p===max-1?'disabled':''}>Sau</button></div><div class="farm-actions"><button class="kvtm-btn gold" id="book-forge">Đúc chậu</button><button class="kvtm-btn green" id="book-profile">Hồ sơ</button></div>`,true,"farm-book-modal");document.getElementById('book-flowers').onclick=()=>openFarmBookModal('flowers');document.getElementById('book-pots').onclick=()=>openFarmBookModal('pots');document.getElementById('book-prev').onclick=()=>openFarmBookModal(tab,p-1);document.getElementById('book-next').onclick=()=>openFarmBookModal(tab,p+1);document.getElementById('book-profile').onclick=openProfileModal;document.getElementById('book-forge').onclick=openPotForgeModal;}

function openCropFertilizerModal(slot){
 if(!ownedPlot(slot)||!slot.seed)return;const ready=getGrowthProgress(slot)>=1,items=Object.values(FERTILIZERS).filter(f=>(STATE.inventory[f.id]||0)>0);
 showModal(`<div class="kvtm-modal-header">Bón phân</div><div class="farm-note">${SEEDS[slot.seed].name} · Mỗi cây chỉ dùng một lần.${ready?' Cây đã trưởng thành.':slot.fertilized?' Đã bón phân.':''}</div>${items.length?`<div style="max-height:224px;overflow-y:auto;display:grid;gap:5px;">${items.map(f=>`<div class="farm-row"><img src="${ASSET_DATA[f.sprite]}"><div><b>${f.name}</b><small>Kho: ${STATE.inventory[f.id]} · +${Math.round(f.boost*100)}% tiến độ${['fert_1','fert_3'].includes(f.id)?' và tưới nước':''}</small></div><button class="kvtm-btn green" data-farm-fert="${f.id}" ${ready||slot.fertilized?'disabled':''}>Dùng</button></div>`).join('')}</div>`:'<div class="farm-note">Không có phân bón trong kho.</div>'}<div class="farm-actions"><button class="kvtm-btn blue" id="fert-back">Quay lại</button></div>`,true);
 document.querySelectorAll('[data-farm-fert]').forEach(b=>b.onclick=()=>{if(fertilizeCrop(slot,b.dataset.farmFert)){updateHUD();writeProgress();showToast('Đã bón phân cho cây.');}openCropInfoModal(slot);});document.getElementById('fert-back').onclick=()=>openCropInfoModal(slot);
}
