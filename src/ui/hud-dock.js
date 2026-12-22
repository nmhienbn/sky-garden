function inlineIco(key, sz = 14) {
  const u = ASSET_DATA[key] || "";
  return u ? `<img src="${u}" style="width:${sz}px;height:${sz}px;object-fit:contain;vertical-align:-2px;margin-right:3px;filter:drop-shadow(0 1px 1px rgba(0,0,0,0.45));" alt="" />` : "";
}
function fmt(n) { return Math.floor(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, "."); }
function showToast(msg) {
  const el = document.getElementById("toast"); el.textContent = msg; el.classList.add("show");
  clearTimeout(showToast._t); showToast._t = setTimeout(() => el.classList.remove("show"), 2500);
}
function addFloatText(x, y, text, color = "#ffe854") { STATE.floatTexts.push({ x, y, text, color, life: 1.0 }); }
function addBurst(x, y) { STATE.bursts.push({ x, y, life: 1.0 }); }

function gainExp(amount) {
  if(!Number.isFinite(amount)||amount<=0)return;
  STATE.exp+=Math.floor(amount);
  let levels=0, gold=0;
  while(STATE.exp>=STATE.expNext){STATE.exp-=STATE.expNext;STATE.level++;STATE.expNext=expRequired(STATE.level);levels++;gold+=100+STATE.level*20;}
  if(levels){STATE.gold+=gold;STATE.personalSkills.points+=levels;SFX.levelUp();showToast(`Lên cấp ${STATE.level}! +${fmt(gold)} Vàng, +${levels} điểm năng lực`);}
  updateHUD();
}
function addExp(amount){gainExp(amount);}

function updateHUD() {
  document.getElementById("lbl-level").textContent = STATE.level;
  document.getElementById("lbl-gold").textContent = fmt(STATE.gold);
  document.getElementById("lbl-clover").textContent = fmt(STATE.clover);
  document.getElementById("lbl-xu").textContent = fmt(STATE.xu) + " Z";
  document.getElementById("exp-bar-fill").style.width = Math.min(100, (STATE.exp / STATE.expNext) * 100) + "%";
  document.getElementById("lbl-arena-score").textContent = "Điểm: " + STATE.arenaScore;
  const arenaAttempts = document.getElementById("lbl-arena-attempts");
  const arenaButton = document.getElementById("btn-start-battle");
  const usedArenaAttempts = STATE.daily?.arenaAttempts || 0;
  if (arenaAttempts) arenaAttempts.textContent = `Lượt hôm nay: ${Math.min(3, usedArenaAttempts)}/3`;
  if (arenaButton) {
    const arenaLevel = 8; // MAP_LEVELS.arena (progression.js)
    const blockedReason = STATE.battle.active ? "Đang giao chiến..."
      : STATE.visitingFriend ? "Không thể đấu khi đang thăm bạn"
      : STATE.forestBoss?.active ? "Boss đang xuất hiện"
      : STATE.level < arenaLevel ? `Cần cấp ${arenaLevel}`
      : usedArenaAttempts >= 3 ? "Hết lượt hôm nay" : "";
    arenaButton.disabled = !!blockedReason;
    arenaButton.textContent = blockedReason || "Khiêu Chiến Ngay";
    arenaButton.title = blockedReason || "Bắt đầu trận đấu trường";
  }
  document.getElementById("lbl-net").textContent = STATE.netEnergy;

  const pageLabel = STATE.floorBottom >= 20 ? "Tầng Mây 20 (Đỉnh Mây)" : `Tầng Mây ${STATE.floorBottom}${STATE.floorBottom<maxCloudFloor()?" & "+(STATE.floorBottom+1):""}`;
  const mapBanner = {
    ground: "Chăm sóc và thu hoạch.",
    clouds: `Chăm sóc và thu hoạch • ${pageLabel}`,
    twilight: "Chăm sóc và thu hoạch • Vương Quốc Trên Mây",
    arena: "Đấu Trường Lâu Đài • Chiến Binh Đồng",
    forest: "Rừng Chặt Gỗ Cổ Thụ • Nhấp vào cây để chặt lấy Gỗ & Đèn Ông Sao!",
    mine: "Hầm Mỏ Khai Thác Quặng • Nhấp vào cửa hang Đá hoặc Quặng Vàng để đào!",
    mushroom: ({
      1: "Rừng Nấm Đêm • Tầng 1: Vườn Hoa Quái Vật (12 Chậu)",
      2: "Rừng Nấm Đêm • Tầng 2: Suối Nguồn Sinh Lực",
      3: "Rừng Nấm Đêm • Tầng 3: Hồ Sò Ngọc Trai (Thu hoạch EXP & Phân Bón)",
      4: "Rừng Nấm Đêm • Tầng 4: Hang Hoa Nguyên Liệu (Hỏa / Thủy / Hải Sinh)",
      5: "Rừng Nấm Đêm • Tầng 5: Ngôi Nhà Đom Đóm (Dùng Vợt bắt Đom Đóm!)"
    })[STATE.mushroomFloor] || "Rừng Nấm Đêm" 
  };
  document.getElementById("top-banner").textContent = mapBanner[STATE.map] || "";

  document.getElementById("arena-overlay").classList.toggle("hidden", STATE.map !== "arena");
  if (STATE.map !== "arena") { const cm = document.getElementById("arena-chest-menu"); if (cm) cm.classList.add("hidden"); }
  document.getElementById("chip-twilight-timer").classList.toggle("hidden", STATE.map !== "twilight");
  document.getElementById("chip-twilight-net").classList.toggle("hidden", !(STATE.map === "twilight" || (STATE.map === "mushroom" && STATE.mushroomFloor === 5)));
  document.getElementById("chip-mush-heart").classList.toggle("hidden", STATE.map !== "mushroom");
  document.getElementById("chip-mush-book").classList.toggle("hidden", STATE.map !== "mushroom");
  const mBar = document.getElementById("mushroom-floor-bar");
  if (mBar) {
    mBar.classList.toggle("hidden", STATE.map !== "mushroom");
    const dBar = document.getElementById("mush-deco-bar");
    if (dBar) dBar.classList.toggle("hidden", !(STATE.map === "mushroom" && (STATE.mushroomFloor === 1 || STATE.mushroomFloor === 2)));
    mBar.querySelectorAll(".mush-zbtn").forEach(b => b.classList.toggle("active", parseInt(b.dataset.mfloor, 10) === STATE.mushroomFloor));
  }

  document.querySelectorAll("#right-nav .icon-btn").forEach(b => b.classList.remove("active-map", "active-tool"));
  const activeMapBtn = { ground: "nav-btn-ground", clouds: "nav-btn-clouds", twilight: "nav-btn-twilight", arena: "nav-btn-arena", mushroom: "nav-btn-mushroom" }[STATE.map];
  if (activeMapBtn) document.getElementById(activeMapBtn).classList.add("active-map");
  if (STATE.selectedTool && STATE.selectedTool.type === "shovel") document.getElementById("btn-shovel-tool").classList.add("active-tool");

  const fBar = document.getElementById("friend-visit-bar");
  if (fBar) {
    if (STATE.visitingFriend) {
      fBar.classList.remove("hidden");
      document.getElementById("friend-visit-text").textContent = `Đang thăm vườn ${STATE.visitingFriend.name} (Cấp ${STATE.visitingFriend.lvl}) — Bắt sâu, Tưới cây, Hái trộm hoa!`;
    } else {
      fBar.classList.add("hidden");
    }
  }
  const pill = document.getElementById("active-tool-pill");
  const heldImg = document.getElementById("img-cursor-held");
  const curBox = document.getElementById("custom-cursor");
  const curCnt = document.getElementById("cursor-count");
  if (STATE.selectedTool && STATE.map !== "arena") {
    const { type, id } = STATE.selectedTool;
    const obj = SEEDS[id] || POTS[id] || FERTILIZERS[id] || DECORS[id] || MUSH_DECORS[id] || CARE_ITEMS[id] || GUARDIAN_PETS[id];
    const label = type === "shovel" ? "Xẻng Làm Vườn (Chỉ dùng nhấp vào cây hoa để nhổ bỏ cây)"
      : type === "water" ? "Bình Tưới Nước (Nhấp hoặc lướt qua cây để tưới nước)"
      : type === "bug_net" ? "Vợt Bắt Bọ (Nhấp hoặc lướt qua Bướm / Sâu / Đom Đóm để bắt!)"
      : type === "banana" ? "Nải Chuối Vàng (Nhấp vào Khỉ giữ tầng đang đói để cho ăn)"
      : type === "bug_spray" ? "Thuốc Xịt Sâu (Nhấp hoặc lướt qua chậu để diệt sâu bọ)"
      : type === "bug" ? "Thả " + (obj?.name || "Sâu") + " (Nhấp lên cây có hoa để thả sâu)"
      : type === "pet" ? "Đặt " + (obj?.name || "Thú cưng") + " (Nhấp vào vị trí thú giữ tầng bên trái cây đậu)"
      : type === "mush_decor" ? "Trang trí: " + (obj?.name || id) + " (Nhấp lên bãi cỏ Rừng Nấm để đặt)"
      : "Đang chọn: " + (obj?.name || id) + " (Giữ chuột lướt qua các chậu)";
    document.getElementById("active-tool-text").textContent = label;
    pill.classList.remove("hidden");
    const spKey = type === "shovel" ? "hud_shovel" : type === "wood_axe" ? "tool_wood_axe" : type === "pickaxe" ? "tool_pickaxe" : (obj ? obj.sprite : null);
    if (heldImg && spKey && ASSET_DATA[spKey]) { heldImg.src = ASSET_DATA[spKey]; heldImg.classList.add("show"); }
    else if (heldImg) { heldImg.classList.remove("show"); }
    // Classic KVTM: hide white glove when holding ANY item, seed, pot, fertilizer, decor, or tool
    if (curBox) curBox.classList.add("tool-replace");
    if (curCnt) {
      const invKey = type === "banana" ? "item_banana" : type === "lollipop" ? "item_lollipop" : type === "bug_spray" ? "bug_spray" : type === "bug_net" ? "bug_net" : id;
      const isCountable = !(type === "shovel" || type === "water" || type === "wood_axe" || type === "pickaxe");
      if (isCountable && typeof STATE.inventory[invKey] === "number") {
        curCnt.textContent = STATE.inventory[invKey];
        curCnt.classList.add("show");
      } else {
        curCnt.classList.remove("show");
      }
    }
  } else if (STATE.map === "mushroom" && (STATE.mushroomFloor === 1 || STATE.mushroomFloor === 2) && STATE.mushPlaceDecor && MUSH_DECORS[STATE.mushPlaceDecor]) {
    const md = MUSH_DECORS[STATE.mushPlaceDecor];
    document.getElementById("active-tool-text").textContent = `Đặt trang trí: ${md.name} (Nhấp lên bãi cỏ Rừng Nấm)`;
    pill.classList.remove("hidden");
    if (heldImg && ASSET_DATA[md.sprite]) { heldImg.src = ASSET_DATA[md.sprite]; heldImg.classList.add("show"); }
    if (curBox) curBox.classList.add("tool-replace");
    if (curCnt) {
      const cnt = STATE.inventory[STATE.mushPlaceDecor];
      if (typeof cnt === "number") { curCnt.textContent = cnt; curCnt.classList.add("show"); }
      else curCnt.classList.remove("show");
    }
  } else if (STATE.map === "mushroom" && (STATE.mushroomFloor === 1 || STATE.mushroomFloor === 2) && STATE.mushEraseMode) {
    document.getElementById("active-tool-text").textContent = "Gỡ Trang Trí (Nhấp vào vật phẩm trang trí trên bãi cỏ để gỡ)";
    pill.classList.remove("hidden");
    if (heldImg && ASSET_DATA.hud_shovel) { heldImg.src = ASSET_DATA.hud_shovel; heldImg.classList.add("show"); }
    if (curBox) curBox.classList.add("tool-replace");
    if (curCnt) curCnt.classList.remove("show");
  } else if (STATE.movingPot && (STATE.map === "clouds" || STATE.map === "twilight" || STATE.map === "mushroom")) {
    const mp = POTS[STATE.movingPot.potId];
    document.getElementById("active-tool-text").textContent = `Đang di chuyển: ${mp ? mp.name : "Chậu"} (Nhấp vào ô mây trống hoặc chậu trống để đổi chỗ, chuột phải để hủy)`;
    pill.classList.remove("hidden");
    if (heldImg && mp && ASSET_DATA[mp.sprite]) { heldImg.src = ASSET_DATA[mp.sprite]; heldImg.classList.add("show"); }
    if (curBox) curBox.classList.add("tool-replace");
    if (curCnt) curCnt.classList.remove("show");
  } else if (STATE.movingDecor && STATE.map === "clouds") {
    const md = DECORS[STATE.movingDecor.decorId];
    document.getElementById("active-tool-text").textContent = `Đang di chuyển: ${md ? md.name : "Vật trang trí"} (Nhấp vào vị trí treo dưới mây để đặt hoặc đổi chỗ, chuột phải để hủy)`;
    pill.classList.remove("hidden");
    if (heldImg && md && ASSET_DATA[md.sprite]) { heldImg.src = ASSET_DATA[md.sprite]; heldImg.classList.add("show"); }
    if (curBox) curBox.classList.add("tool-replace");
    if (curCnt) curCnt.classList.remove("show");
  } else if (STATE.movingMachine && STATE.map === "mushroom") {
    const mTiers = getMushMachineTiers(STATE.movingMachine.floor);
    const mSpec = mTiers[STATE.movingMachine.item.level] || mTiers[1];
    document.getElementById("active-tool-text").textContent = `Đang di chuyển: ${mSpec ? mSpec.name : "Lò Luyện Nấm"} (Nhấp vào vị trí bất kỳ trong Rừng Nấm Đêm để đặt, chuột phải để hủy)`;
    pill.classList.remove("hidden");
    if (heldImg && mSpec && ASSET_DATA[mSpec.sprite]) { heldImg.src = ASSET_DATA[mSpec.sprite]; heldImg.classList.add("show"); }
    if (curBox) curBox.classList.add("tool-replace");
    if (curCnt) curCnt.classList.remove("show");
  } else {
    pill.classList.add("hidden");
    if (heldImg) heldImg.classList.remove("show");
    if (curBox) curBox.classList.remove("tool-replace");
    if (curCnt) curCnt.classList.remove("show");
  }

  renderDock();
  scheduleProgress();
}

function renderDock() {
  const tray = document.getElementById("dock-tray");
  const prevScroll = tray.scrollLeft;
  if (STATE.activeTab === "friends") {
    if (tray.dataset.sig === "friends") return;
    tray.dataset.sig = "friends";
    tray.innerHTML = "";
    FRIENDS.forEach(fr => {
      const div = document.createElement("div");
      div.className = "dock-item friend-card"; div.title = `#${fr.rank} ${fr.name} — Cấp ${fr.lvl} (Nhấp để sang thăm vườn)`;
      div.innerHTML = `<span class="dock-rank">${fr.rank}</span><img draggable="false" src="${ASSET_DATA[fr.sprite] || ""}" alt="" /><span class="dock-count">${fr.lvl}</span>`;
      div.addEventListener("mouseenter", () => {
        const tt = document.getElementById("dock-tooltip");
        if (tt) { tt.innerHTML = `<b style="color:#ffe854;">#${fr.rank} ${fr.name} (Cấp ${fr.lvl})</b><br/>Vườn bạn bè mô phỏng Offline (Bắt sâu, Tưới cây, Hái trộm hoa)!`; tt.classList.add("show"); }
      });
      div.addEventListener("mouseleave", () => { document.getElementById("dock-tooltip")?.classList.remove("show"); });
      div.addEventListener("pointerdown", e => {
        if (e.button !== 0) return;
        e.stopPropagation();
        document.getElementById("dock-tooltip")?.classList.remove("show");
        enterFriendGarden(fr);
      });
      tray.appendChild(div);
    });
    tray.scrollLeft = 0;
    return;
  }

  let items = [];
  if (STATE.activeTab === "seeds") items = Object.values(SEEDS).map(s => ({ type: "seed", id: s.id, sprite: s.sprite, name: s.name, count: STATE.inventory[s.id] || 0 }));
  else if (STATE.activeTab === "pots") items = Object.values(POTS).map(p => ({ type: "pot", id: p.id, sprite: p.sprite, name: p.name, count: STATE.inventory[p.id] || 0 }));
  else if (STATE.activeTab === "fert") items = Object.values(FERTILIZERS).map(f => ({ type: "fert", id: f.id, sprite: f.sprite, name: f.name, count: STATE.inventory[f.id] || 0 }));
  else if (STATE.activeTab === "decor") {
    const cloudDecs = Object.values(DECORS).map(d => ({ type: "decor", id: d.id, sprite: d.sprite, name: d.name, count: STATE.inventory[d.id] || 0 }));
    const mushDecs = Object.values(MUSH_DECORS).map(d => ({ type: d.type, id: d.id, sprite: d.sprite, name: d.name, count: STATE.inventory[d.id] || 0 }));
    items = (STATE.map === "mushroom") ? [...mushDecs, ...cloudDecs] : [...cloudDecs, ...mushDecs];
  }
  else if (STATE.activeTab === "gifts") items = [
    { type: "xmas", id: "gift_wing", sprite: "gift_wing", name: "Hộp Quà Giáng Sinh", count: STATE.xmasGiftClaimed ? 0 : 1, desc: "Mở nhận +500 Vàng & 1 Chậu Đất Nung!" },
    { type: "lucky_box", id: "gift_lucky_box", sprite: "r_chest", name: "Rương Quà May Mắn", count: STATE.inventory.gift_lucky_box || 0, desc: "Nhấp để mở ngay nhận ngẫu nhiên Vàng, Chậu VIP hoặc Ngọc mở tầng mây!" },
    ...Object.values(SPECIAL_ITEMS).map(s => ({ type: s.type || "special", id: s.id, sprite: s.sprite, name: s.name, count: STATE.inventory[s.id] || 0, desc: s.desc }))
  ];
  else if (STATE.activeTab === "bugs") items = [
    ...Object.values(CARE_ITEMS).map(c => ({ type: c.type, id: c.id, sprite: c.sprite, name: c.name, count: STATE.inventory[c.id] || 0 })),
    ...Object.values(GUARDIAN_PETS).map(p => ({ type: "pet", id: p.id, sprite: p.sprite, name: p.name, count: STATE.inventory[p.id] || 0, desc: p.desc })),
    { type: "special", id: "item_vial_pink", sprite: SPECIAL_ITEMS.item_vial_pink.sprite, name: SPECIAL_ITEMS.item_vial_pink.name, count: STATE.inventory.item_vial_pink || 0 },
    { type: "special", id: "item_vial_orange", sprite: SPECIAL_ITEMS.item_vial_orange.sprite, name: SPECIAL_ITEMS.item_vial_orange.name, count: STATE.inventory.item_vial_orange || 0 }
  ];
  else items = [
    ...WAREHOUSE_ITEMS.map(w => ({ type: "warehouse", id: w.id, sprite: w.sprite, name: w.name, count: w.count })),
    ...Object.values(SPECIAL_ITEMS).map(s => ({ type: "special", id: s.id, sprite: s.sprite, name: s.name, count: cloudCount(s.id), desc: s.desc }))
  ];

  const sig = STATE.activeTab + ":" + STATE.map + ":" + items.map(x => x.id).join(",");
  if (tray.dataset.sig === sig && tray.children.length === items.length) {
    items.forEach((it, idx) => {
      const el = tray.children[idx];
      el.classList.toggle("selected", !!(STATE.selectedTool && STATE.selectedTool.id === it.id));
      const cnt = el.querySelector(".dock-count");
      if (cnt) cnt.textContent = (it.id === "tool_watering_can") ? "∞" : it.count;
    });
    return;
  }
  tray.dataset.sig = sig;
  tray.innerHTML = "";
  const getItemHint = (it) => {
    if (it.type === "seed") { const s = SEEDS[it.id]; return `Chín trong ${durationText(s.growSec)} • Thu +${fmt(s.gold)} Vàng & +${s.exp} EXP<br/><span style="color:#9eff7a;">Nhấp chọn → lướt qua chậu trống trên Tầng Mây để gieo!</span>`; }
    if (it.type === "pot") { const p = POTS[it.id]; return `+${p.goldBonus}% Vàng • +${p.expBonus}% EXP<br/><span style="color:#9eff7a;">Nhấp chọn → đặt lên tầng mây (nhấp đúp chậu để nâng cấp)!</span>`; }
    if (it.type === "fert") { const f = FERTILIZERS[it.id]; return `${f.desc}<br/><span style="color:#9eff7a;">Nhấp chọn → lướt qua cây đang lớn để bón!</span>`; }
    if (it.type === "decor") { const d = DECORS[it.id]; return `+${d.bonus}% Vàng & EXP cho chậu bên dưới<br/><span style="color:#9eff7a;">Nhấp chọn → treo dưới đáy mây tầng trên!</span>`; }
    if (it.type === "mush_decor") { const d = MUSH_DECORS[it.id]; return `${d.desc}<br/><span style="color:#9eff7a;">Nhấp chọn → đặt trang trí bất kỳ đâu trên mặt đất Rừng Nấm Đêm!</span>`; }
    if (it.type === "warehouse") return `Nguyên liệu trong kho (${it.count})<br/><span style="color:#9eff7a;">Nhấp để mở Kho Đồ: Bán lấy Vàng hoặc Chế tạo vật phẩm!</span>`;
    if (it.type === "pet") { const gp = GUARDIAN_PETS[it.id]; return `Thưởng +${gp.expBonus}% EXP & tự bắt sâu khi ăn chuối<br/><span style="color:#9eff7a;">Nhấp chọn → đặt lên vị trí thú giữ tầng bên trái mây!</span>`; }
    return it.desc || CARE_ITEMS[it.id]?.desc || GUARDIAN_PETS[it.id]?.desc || "Nhấp để sử dụng vật phẩm này!";
  };
  items.forEach(it => {
    const div = document.createElement("div");
    div.dataset.itemId = it.id;
    div.className = "dock-item" + (STATE.selectedTool && STATE.selectedTool.id === it.id ? " selected" : "");
    const countLabel = (it.id === "tool_watering_can") ? "∞" : it.count;
    div.innerHTML = `<img draggable="false" src="${ASSET_DATA[it.sprite] || ""}" alt="" /><span class="dock-count">${countLabel}</span>`;
    div.addEventListener("mouseenter", () => {
      const tt = document.getElementById("dock-tooltip");
      if (tt) { tt.innerHTML = `<b style="color:#ffe854;">${it.name} (${it.type === "special" ? cloudCount(it.id) : countLabel})</b><br/>${getItemHint(it)}`; tt.classList.add("show"); }
    });
    div.addEventListener("mouseleave", () => { document.getElementById("dock-tooltip")?.classList.remove("show"); });
    div.addEventListener("mousedown", e => {
      if (e.button !== 0) return;
      e.stopPropagation();
      document.getElementById("dock-tooltip")?.classList.remove("show");
      SFX.click();
      if (it.type === "xmas") { openChristmasModal(); return; }
      if (it.type === "lucky_box") {
        if ((STATE.inventory.gift_lucky_box || 0) <= 0) { showToast("Bạn đã mở hết Rương Quà May Mắn!"); return; }
        STATE.inventory.gift_lucky_box--;
        const rolls = [
          () => { STATE.gold += 1000; return "+1.000 Vàng"; },
          () => { STATE.inventory.fert_6 = (STATE.inventory.fert_6 || 0) + 4; return "+4 Phân Bón Hoàng Kim"; },
          () => { const id=STATE.level>=20?"pot_pearl":"pot_clay";STATE.inventory[id]=(STATE.inventory[id]||0)+1;return "+1 "+POTS[id].name; },
          () => { const id=STATE.level>=120?"item_vial_orange":"flw_purple";STATE.inventory[id]=(STATE.inventory[id]||0)+2;return STATE.level>=120?"+2 Viên Ngọc Cam":"+2 Hạt Hoa Lan Tím"; }
        ];
        const msg = rolls[Math.floor(Math.random() * rolls.length)]();
        SFX.levelUp(); showToast(`Mở Rương Quà May Mắn nhận được: ${msg}!`); updateHUD(); return;
      }
      if (it.type === "special") { if(it.id==="gem_rainbow")openRainbowModal();else if(it.id==="gem_moonstone")openCloudWishModal();else openCloudUnlockModal(); return; }
      if (it.type === "warehouse") { openWarehouseModal(it.id); return; }
      const curCount = (it.id === "tool_watering_can") ? 99 : (STATE.inventory[it.id] || 0);
      if (curCount <= 0) {
        showToast(`Hết ${it.name}! Mở Cửa Hàng để mua thêm nhé.`);
        openShopModal(it.type === "seed" ? "seeds" : it.type === "pot" ? "pots" : it.type === "fert" ? "fert" : it.type === "decor" ? "decor" : "special");
        return;
      }
      const togglingOff = (STATE.selectedTool && STATE.selectedTool.id === it.id);
      closePotActionMenu(); STATE.movingPot = null; STATE.movingDecor = null; STATE.movingMachine = null;
      STATE.selectedTool = togglingOff ? null : { type: it.type, id: it.id };
      if (STATE.selectedTool) { STATE.mushEditMode = false; STATE.mushPlaceDecor = null; STATE.mushEraseMode = false; }
      if (STATE.selectedTool && (STATE.map === "ground" || STATE.map === "arena")) {
        STATE.map = "clouds";
        showToast(`Đã chọn ${it.name} — tự động lên Tầng Mây để sử dụng ngay!`);
      } else if (STATE.selectedTool) {
        showToast(`Đã chọn ${it.name} — nhấp hoặc giữ chuột lướt qua các chậu!`);
      }
      updateHUD();
    });
    tray.appendChild(div);
  });
  tray.scrollLeft = prevScroll;
}

