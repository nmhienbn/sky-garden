// ===== HARVESTING & PLANTING =====
function getActiveFloors() {
  return STATE.visitingFriend ? STATE.friendGardens[STATE.visitingFriend.rank].floors : STATE.floors;
}
function getActiveMonkeys() {
  return STATE.visitingFriend ? STATE.friendGardens[STATE.visitingFriend.rank].monkeys : STATE.monkeys;
}
// R16a: local seeded generator so a friend's garden is stable for one day.
function friendGardenRng(rank, day) {
  let h = 2166136261;
  const key = `${rank}|${day}`;
  for (let i = 0; i < key.length; i++) {
    h ^= key.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return () => {
    h = (h + 0x6D2B79F5) | 0;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function enterFriendGarden(fr) {
  const day = dayKey();
  const garden = STATE.friendGardens[fr.rank];
  if (!garden || garden.day !== day) {
    const now = Date.now();
    const pots = ["pot_artemis", "pot_poseidon", "pot_pearl", "pot_frost", "pot_elf_f", "pot_gold", "pot_square_gold", "pot_artemis_classic"];
    const seeds = ["flw_flame", "flw_red", "flw_rose", "flw_sunflower", "flw_snow", "flw_pink", "flw_marigold", "flw_radish"];
    const decors = ["dec_clover", "dec_chime", "dec_fairy", "dec_mask"];
    const bugSlots = [1, 5, 7];
    const rng = friendGardenRng(fr.rank, day);
    const pick = list => list[Math.floor(rng() * list.length)];
    const p1 = pick(pots), p2 = pick(pots);
    const s1 = pick(seeds), s2 = pick(seeds);
    const decor1 = [pick(decors), pick(decors), pick(decors)], decor2 = pick(decors);
    const bugPair = rng() < 0.5 ? ["bug_caterpillar", "bug_beetle"] : ["bug_beetle", "bug_caterpillar"];
    const mkRow = (f, p, s) => Array.from({ length: 9 }, (_, i) => ({
      pot: p, seed: s,
      decor: f === 1 ? decor1[Math.floor(i / 3)] : decor2,
      plantedAt: (i % 2 === 0) ? now - SEEDS[s].growSec*3000 : now - 1500,
      bug: bugSlots.includes(i) ? bugPair[bugSlots.indexOf(i) % bugPair.length] : null,
      wateredByMe: false, stolenByMe: false
    }));
    STATE.friendGardens[fr.rank] = {
      day,
      floors: { 1: mkRow(1, p1, s1), 2: mkRow(2, p2, s2) },
      monkeys: { 1: { petId: "pet_monkey", fedUntil: 0, eatAnim: 0 }, 2: { petId: "pet_squirrel", fedUntil: 0, eatAnim: 0 } }
    };
  }
  STATE.floorBirds={}; STATE.visitingFriend = fr;
  STATE.map = "clouds";
  STATE.floorBottom = 1;
  STATE.selectedTool = null;
  SFX.harvest();
  showToast(`Đã sang thăm vườn ${fr.name} (Cấp ${fr.lvl})! Bạn có thể bắt sâu, tưới cây, hái trộm hoa hoặc thả sâu.`);
  updateHUD();
}
function leaveFriendGarden() {
  if (!STATE.visitingFriend) return;
  const name = STATE.visitingFriend.name;
  STATE.floorBirds={}; STATE.visitingFriend = null;
  STATE.selectedTool = null;
  SFX.click();
  showToast(`Đã rời vườn ${name} và trở về Khu Vườn Trên Mây của bạn!`);
  updateHUD();
}
function addCareAnim(type, x, y, sprite = null) {
  STATE.careAnims.push({ type, x, y, sprite, life: 1.0, maxLife: 1.0 });
}
function getEffectiveGrowSec(slot) {
  const seed = SEEDS[slot.seed]; if (!seed) return 8;
  const potSpeed = 1 + Math.min(0.30,(STATE.personalSkills?.timeLv||0)*0.03);
  const care=cropCare(slot.seed);
  const waterMult = slot.watered ? 1.0 : care.dry;
  const bugPenalty = slot.bug ? care.pest : 1.0;
  const kingdomSpeed=seed.isVeg&&STATE.twilightSlots.includes(slot)?1+kingdomBonus("speed"):1;
  return seed.growSec / (potSpeed * waterMult * bugPenalty * kingdomSpeed);
}
function getGrowthProgress(slot) {
  if(!slot?.seed||!SEEDS[slot.seed])return 0;
  const now=Date.now(),rate=1/getEffectiveGrowSec(slot),epoch=slot.plantedAt;
  if(slot.growthEpoch!==epoch||!Number.isFinite(slot.growthAt)||!Number.isFinite(slot.growthRate)||!Number.isFinite(slot.growthBase)){
    slot.growthEpoch=epoch;slot.growthAt=epoch;slot.growthRate=rate;slot.growthBase=0;
  }
  const base=Math.min(1,slot.growthBase+Math.max(0,now-slot.growthAt)/1000*slot.growthRate);
  if(rate!==slot.growthRate){slot.growthBase=base;slot.growthAt=now;slot.growthRate=rate;}
  return Math.min(1,base+(slot.fertBoost||0));
}


function feedKingdomFairy(fx, fy) {
  if(STATE.visitingFriend||Date.now()<STATE.kingdomFairy.fedUntil)return;
  if ((STATE.inventory.item_lollipop || 0) <= 0) {
    showToast("Hết Kẹo Mút rồi! Vào Cửa Hàng mua thêm Kẹo Mút cho Nàng Tiên nhé.");
    return;
  }
  STATE.inventory.item_lollipop--;
  STATE.kingdomFairy.fedUntil = Date.now() + 1800000;
  STATE.kingdomFairy.eatAnim = 1.0;
  SFX.levelUp();
  addBurst(fx, fy - 10);
  addFloatText(fx, fy - 34, "Nàng Tiên ăn kẹo! +20% EXP & tự bắt bướm!", "#ff9ef5");
  if (STATE.selectedTool && STATE.selectedTool.type === "lollipop" && (STATE.inventory.item_lollipop || 0) <= 0) {
    STATE.selectedTool = null;
  }
  updateHUD();
}

function feedMonkey(fNum, mx, my) {
  if(STATE.visitingFriend||!cloudUnlocked(fNum))return;
  const mk = getActiveMonkeys()[fNum];
  if (!mk || !mk.petId) {
    showToast(`Tầng ${fNum} chưa có thú giữ tầng! Chọn thú trong tab Sâu bọ & Chăm sóc để đặt ra nhé.`);
    return;
  }
  const pet = GUARDIAN_PETS[mk.petId] || GUARDIAN_PETS.pet_monkey;
  const now = Date.now();
  if (now < mk.fedUntil) {
    const left = Math.ceil((mk.fedUntil - now) / 1000);
    showToast(`${pet.name} (Tầng ${fNum}) đang no bụng — còn ${left} giây (+${pet.expBonus}% EXP & tự bắt sâu)!`);
    return;
  }
  if ((STATE.inventory.item_banana || 0) <= 0) {
    showToast("Hết Chuối rồi! Mở Cửa Hàng → Đặc Biệt để mua thêm Nải Chuối Vàng nhé.");
    openShopModal("special");
    return;
  }
  if(!feedGuardian(fNum,now))return;
  SFX.harvest();
  addBurst(mx, my - 10);
  addFloatText(mx + 20, my - 32, `${pet.name} no bụng!`, "#ffe854");
  addFloatText(mx + 20, my - 50, `+${pet.expBonus}% EXP & Tự bắt sâu`, "#8cff5c");
  
  if (STATE.selectedTool && STATE.selectedTool.type === "banana" && (STATE.inventory.item_banana || 0) <= 0) STATE.selectedTool = null;
  renderDock();
  updateHUD();
}

function placePetOnFloor(fNum, petId, mx, my) {
  if (!Number.isInteger(fNum)||fNum<1||fNum>maxCloudFloor())return;
  if (STATE.visitingFriend) { showToast("Không thể đặt thú cưng ở vườn bạn bè!"); return; }
  const pet = GUARDIAN_PETS[petId];
  if (!pet) return;
  if ((STATE.inventory[petId] || 0) <= 0) {
    showToast(`Bạn đã hết ${pet.name} trong kho!`);
    STATE.selectedTool = null;
    renderDock(); updateHUD();
    return;
  }
  if (!STATE.monkeys[fNum]) STATE.monkeys[fNum] = { petId: null, fedUntil: 0, eatAnim: 0, lastAutoCatch: 0 };
  const mk = STATE.monkeys[fNum];
  if (mk.petId === petId) {
    showToast(`Tầng ${fNum} đang có ${pet.name} canh gác rồi!`);
    return;
  }
  let msg = `Đã đặt ${pet.name} canh gác Tầng ${fNum}!`;
  if (mk.petId && GUARDIAN_PETS[mk.petId]) {
    const oldId = mk.petId;
    const oldName = GUARDIAN_PETS[oldId].name;
    STATE.inventory[oldId] = (STATE.inventory[oldId] || 0) + 1;
    msg = `Đã đổi sang ${pet.name} & cất ${oldName} vào kho!`;
  }
  STATE.inventory[petId]--;
  mk.petId = petId;
  mk.fedUntil = 0;
  mk.eatAnim = 0.9;
  mk.lastAutoCatch = 0;
  SFX.plant();
  addBurst(mx, my - 8);
  addFloatText(mx + 18, my - 28, `Đặt ${pet.name}!`, "#8cff5c");
  showToast(msg);
  if ((STATE.inventory[petId] || 0) <= 0) STATE.selectedTool = null;
  renderDock();
  updateHUD();
}

function storePetFromFloor(fNum, mx, my) {
  if (STATE.visitingFriend) return;
  const mk = STATE.monkeys[fNum];
  if (!mk || !mk.petId) return;
  const oldId = mk.petId;
  const petName = GUARDIAN_PETS[oldId]?.name || "Thú cưng";
  STATE.inventory[oldId] = (STATE.inventory[oldId] || 0) + 1;
  mk.petId = null;
  mk.fedUntil = 0;
  mk.eatAnim = 0;
  SFX.click();
  addBurst(mx, my - 8);
  addFloatText(mx + 18, my - 26, `Cất ${petName} vào kho`, "#80f0ff");
  showToast(`Đã cất ${petName} (Tầng ${fNum}) về tab Sâu bọ & Chăm sóc!`);
  renderDock();
  updateHUD();
}

function openPetActionMenu(fNum, mx, my) {
  const mk = STATE.monkeys[fNum];
  if (!mk || !mk.petId || STATE.map !== "clouds" || STATE.visitingFriend) return;
  const el = document.getElementById("pot-action-menu");
  if (!el) return;
  const pet = GUARDIAN_PETS[mk.petId] || GUARDIAN_PETS.pet_monkey;
  const isHungry = Date.now() >= (mk.fedUntil || 0);
  STATE.potMenu = { type: "pet", fNum, x: mx, y: my };
  el.style.left = Math.max(82, Math.min(898, mx + 8)) + "px";
  el.style.top = Math.max(130, Math.min(520, my - 36)) + "px";
  el.innerHTML = `
    <button class="pam-btn green" data-pam="pet_info">Thông tin</button>
    <button class="pam-btn blue" data-pam="feed_pet">${isHungry ? "Cho ăn" : "Đang no"}</button>
    <button class="pam-btn gold" data-pam="store_pet">Cất vào</button>
  `;
  el.classList.remove("hidden");
  el.querySelectorAll(".pam-btn").forEach(btn => {
    btn.addEventListener("mousedown", ev => ev.stopPropagation());
    btn.addEventListener("click", ev => {
      ev.stopPropagation();
      const act = btn.dataset.pam;
      closePotActionMenu();
      if(act === "pet_info") openGuardianInfoModal(fNum,mx,my);
      else if (act === "feed_pet") feedMonkey(fNum, mx, my);
      else if (act === "store_pet") storePetFromFloor(fNum, mx, my);
    });
  });
}

function catchBugOnSlot(slot, x, y, bonusMult = 1, visual=true) {
  if (!ownedPlot(slot) || !slot.bug) return false;
  const bName = CARE_ITEMS[slot.bug]?.name || "Sâu"; const artificial=!!slot.artificialBug;slot.artificialBug=false;
  getGrowthProgress(slot);slot.bug = null;updateSlotRate(slot);
  if(!artificial)STATE.stats.bugsCaught++;
  const gGain = artificial?0:Math.round(90 * bonusMult);
  const eGain = artificial?0:Math.round(4 * bonusMult);
  STATE.gold += gGain;
  if(visual){SFX.harvest();
  addBurst(x, y - 34);
  addFloatText(x, y - 48, `Bắt ${bName}! +${fmt(gGain)} Vàng`, "#ffdf6b");}
  gainExp(eGain);
  updateHUD();
  return true;
}

function harvestSlot(slot, x, y, fNum = null, automatic = false) {
  const area=ownedPlot(slot);if(!area||area.map!==STATE.map||!slot.pot||!slot.seed)return false;
  fNum=area.map==='clouds'?area.floor:null;
  const seed = SEEDS[slot.seed];
  if (!seed || getGrowthProgress(slot) < 1) return false;
  if (!STATE.stats) STATE.stats = { harvested: 0, planted: 0, bugsCaught: 0, monkeysFed: 0, potsUpgraded: 0, arenaWins: 0 };
  if (!STATE.monkeys) STATE.monkeys = {};
  if (!STATE.droppedCoins) STATE.droppedCoins = [];
  const potBonus = slot.pot && POTS[slot.pot] ? POTS[slot.pot].goldBonus : 0;
  const decBonus = slot.decor && DECORS[slot.decor] ? DECORS[slot.decor].bonus : 0;
  const mkBonusObj = (fNum && STATE.monkeys[fNum] && STATE.monkeys[fNum].petId && Date.now() < STATE.monkeys[fNum].fedUntil) ? (GUARDIAN_PETS[STATE.monkeys[fNum].petId]?.expBonus || 10) : 0;
  const monkeyExpBonus = mkBonusObj;
  const isVeg=area.map==="twilight"&&seed.isVeg;
  const kMult = isVeg&&STATE.kingdomBoostActive && STATE.twilightSec>0 ? 1.5 : 1.0;
  const kGold=isVeg?kingdomBonus("gold")*100:0,kExp=isVeg?(kingdomBonus("exp")*100+(Date.now()<STATE.kingdomFairy.fedUntil?20:0)):0;
  const pExp = slot.pot && POTS[slot.pot] ? POTS[slot.pot].expBonus : 0;
  const machine = area.map === "mushroom" ? getMushMachineTiers(area.floor)[getMushMachine(area.floor).level] : null;
  const mGold=machine?.bonusGold||0, mExp=machine?.bonusExp||0;
  const rainbow=rainbowBonus(fNum),setBonus=potSetBonus(slot,area);
  const goldGain = Math.floor(seed.gold * (1 + (potBonus + decBonus + mGold + rainbow + kGold + setBonus + (STATE.personalSkills?.goldLv||0)*4) / 100) * kMult);
  const expGain = Math.floor(seed.exp * (1 + (pExp + decBonus + monkeyExpBonus + mExp + rainbow + kExp + setBonus + (STATE.personalSkills?.expLv||0)*4) / 100));
  const coinCount = 2;
  const coinShare = automatic?0:Math.floor(goldGain * 0.35);
  const directGold = goldGain - coinShare;
  STATE.gold += directGold; if(Math.random()<0.15+(isVeg?kingdomBonus("clover"):0)) STATE.clover += 1+Math.floor(Math.random()*3);
  recordCropHarvest(seed.id);STATE.stats.harvested++; STATE.stats.cropHarvested=(STATE.stats.cropHarvested||0)+1;
  if(claimMoonstone(fNum))addFloatText(x,y-70,"+1 Đá Mặt Trăng","#e9bdff");
  slot.seed = null; slot.plantedAt = 0; slot.bug = null; slot.watered=false; slot.fertilized=false; slot.fertBoost=0; slot.growthEpoch=null;
  // Classic KVTM: golden coins bounce out & land right in front of the pot on the cloud!
  for (let c = 0; coinShare>0&&c < coinCount; c++) {
    STATE.droppedCoins.push({
      map: area.map, floor: area.floor,
      x: x + (c === 0 ? -12 : 12), y: y - 10,
      vx: (c === 0 ? -24 : 24) + (Math.random() - 0.5) * 14,
      vy: -95 - Math.random() * 35,
      groundY: y + 24 + (c % 2) * 4,
      value: Math.floor(coinShare / coinCount)+(c===0?coinShare%coinCount:0),
      age: 0, collecting: false, collectBy:Date.now()+14000
    });
  }
  SFX.harvest(); addBurst(x, y - 20);
  addFloatText(x, y - 36, `+${fmt(directGold)} Vàng`, "#ffe64d");
  addFloatText(x, y - 54, `+${fmt(expGain)} EXP`, "#8cff5c");
  gainExp(expGain);
  return true;
}

function harvestPearlClam(cl) {
  const now = Date.now();
  if (now < cl.readyAt) {
    showToast(`Sò Ngọc Trai đang tạo ngọc... còn ${Math.ceil((cl.readyAt - now) / 1000)} giây!`);
    return false;
  }
  cl.readyAt = now + PROGRESSION.clamMs;
  STATE.gold += 2500;
  STATE.inventory.fert_6 = (STATE.inventory.fert_6 || 0) + 1;
  STATE.stats.harvested++;
  SFX.levelUp(); addBurst(cl.x, cl.y - 14);
  addFloatText(cl.x, cl.y - 34, "+100 EXP & +1 Phân Hoàng Kim", "#ffe854");
  addFloatText(cl.x, cl.y - 54, "+2.500 Vàng", "#9eff7a");
  gainExp(100); updateHUD();
  return true;
}

const GREENHOUSE_ALCHEMY = {
  crop_monster: { key: "fire", label: "Hoa Hỏa Sinh", color: "#ff9e7d", sprite: "material_fire" },
  flw_marigold: { key: "fire", label: "Hoa Hỏa Sinh", color: "#ff9e7d", sprite: "material_fire" },
  flw_jelly: { key: "water", label: "Hoa Thủy Sinh", color: "#7dd3fc", sprite: "material_water" },
  flw_radish: { key: "water", label: "Hoa Thủy Sinh", color: "#7dd3fc", sprite: "material_water" },
  flw_coral: { key: "sea", label: "Hoa Hải Sinh", color: "#a7f3d0", sprite: "material_sea" }
};
function harvestGreenhouseSlot(s) {
  if (!s.seed || getGrowthProgress(s) < 1) return false;
  const qty = 1 + Math.floor(Math.random() * 3);
  const meta = GREENHOUSE_ALCHEMY[s.seed] || GREENHOUSE_ALCHEMY.flw_coral;
  STATE.alchemyFlowers[meta.key] += qty;
  STATE.gold += 1500 * qty;
  STATE.stats.harvested++;
  s.plantedAt = Date.now(); s.watered = true; s.fertBoost = 0;
  SFX.harvest(); addBurst(s.x, s.y - 24);
  addFloatText(s.x, s.y - 42, `+${qty} ${meta.label}`, meta.color);
  gainExp(220); updateHUD();
  return true;
}

function harvestAllCurrentMap() {
  if(STATE.visitingFriend){showToast("Không thể thu hoạch hàng loạt vườn bạn.");return;}
  let count = 0;
  if (STATE.map === "clouds") {
    const flList = STATE.floorBottom >= 20 ? [20] : [STATE.floorBottom, STATE.floorBottom + 1];
    flList.forEach((fNum, idx) => {
      if (!cloudUnlocked(fNum)) return;
      const baseY = idx === 0 ? 430 : 228;
      (STATE.floors[fNum] || []).forEach((slot, i) => { if (harvestSlot(slot, 278 + i * 66, baseY, fNum)) count++; });
    });
  } else if (STATE.map === "twilight") STATE.twilightSlots.forEach(s => { if (harvestSlot(s, s.x, s.y)) count++; });
  else if (STATE.map === "mushroom") {
    if (STATE.mushroomFloor === 1) STATE.mushroomSlots.forEach(s => { if (harvestSlot(s, s.x, s.y)) count++; });
    else if (STATE.mushroomFloor === 2) STATE.mushroomFloor2.forEach(s => { if (harvestSlot(s, s.x, s.y)) count++; });
    else if (STATE.mushroomFloor === 3) {
      const now = Date.now();
      STATE.pearlClams.forEach(cl => {
        if (now >= cl.readyAt) { harvestPearlClam(cl); count++; }
      });
    } else if (STATE.mushroomFloor === 4) {
      STATE.greenhouseSlots.forEach(s => { if (harvestGreenhouseSlot(s)) count++; });
    } else if (STATE.mushroomFloor === 5) {
      showToast("Tại Ngôi Nhà Đom Đóm hãy cầm Vợt Bắt Bọ để tự tay bắt Đom Đóm nhé!");
      return;
    }
  }
  else { showToast("Lên Tầng Mây, Vườn Hoàng Hôn hoặc Rừng Nấm để thu hoạch hoa nhé!"); return; }
  showToast(count > 0 ? `Thu hoạch nhanh thành công ${count} chậu hoa chín!` : "Chưa có cây nào chín hẳn — dùng Phân Bón Hoàng Kim để nở ngay!");
  updateHUD();
}


function closePotActionMenu() {
  STATE.potMenu = null;
  const el = document.getElementById("pot-action-menu");
  if (el) { el.classList.add("hidden"); el.innerHTML = ""; }
}

function openPotActionMenu(slot, fNum, idx, x, y) {
  if (!slot || !slot.pot || (STATE.map !== "clouds" && STATE.map !== "twilight" && STATE.map !== "mushroom") || STATE.visitingFriend) return;
  const el = document.getElementById("pot-action-menu");
  if (!el) return;
  STATE.potMenu = { slot, fNum, idx, x, y };
  const clampedX = Math.max(74, Math.min(898, x));
  const clampedY = Math.max(166, Math.min(520, y - 34));
  el.style.left = clampedX + "px";
  el.style.top = clampedY + "px";
  el.innerHTML = `
    <button class="pam-btn green" data-pam="details">Thông tin</button>
    <button class="pam-btn blue" data-pam="upgrade">Nâng cấp</button>
    <button class="pam-btn orange" data-pam="store_all">Cất tất cả</button>
    <button class="pam-btn gold" data-pam="store_one">Cất vào</button>
    <button class="pam-btn gold" data-pam="move">Di chuyển</button>
  `;
  el.classList.remove("hidden");
  el.querySelectorAll(".pam-btn").forEach(btn => {
    btn.addEventListener("mousedown", ev => ev.stopPropagation());
    btn.addEventListener("click", ev => {
      ev.stopPropagation();
      const act = btn.dataset.pam;
      closePotActionMenu();
      if(act === "details"){openCropInfoModal(slot);}
      else if (act === "upgrade") {
        SFX.click();
        openUpgradePotModal(slot, fNum, idx);
      } else if (act === "store_one") {
        if (slot.seed) { showToast("Hãy thu hoạch hoặc nhổ cây trước khi cất chậu nhé!"); return; }
        const pName = POTS[slot.pot]?.name || "Chậu";
        STATE.inventory[slot.pot] = (STATE.inventory[slot.pot] || 0) + 1;
        if (STATE.map === "mushroom") {
          const list = STATE.mushroomFloor === 1 ? STATE.mushroomSlots : STATE.mushroomFloor2;
          const rmIdx = list.indexOf(slot);
          if (rmIdx >= 0) list.splice(rmIdx, 1);
        } else {
          slot.pot = null;
        }
        SFX.click(); addBurst(x, y);
        addFloatText(x, y - 26, `Cất ${pName} vào kho`, "#80f0ff");
        renderDock(); updateHUD();
      } else if (act === "store_all") {
        const isTw = (STATE.map === "twilight");
        const isMu = (STATE.map === "mushroom");
        const floorSlots = isTw ? STATE.twilightSlots : isMu ? (STATE.mushroomFloor === 1 ? STATE.mushroomSlots : STATE.mushroomFloor2) : (STATE.floors[fNum] || []);
        let stored = 0, skipped = 0;
        for (let si = floorSlots.length - 1; si >= 0; si--) {
          const s = floorSlots[si];
          if (s && s.pot) {
            if (s.seed) { skipped++; }
            else {
              STATE.inventory[s.pot] = (STATE.inventory[s.pot] || 0) + 1;
              if (isMu) floorSlots.splice(si, 1);
              else s.pot = null;
              stored++;
              addBurst((isTw || isMu) ? s.x : (278 + si * 66), (isTw || isMu) ? s.y : y);
            }
          }
        }
        SFX.click();
        if (stored > 0) {
          const areaLabel = isTw ? "Vương Quốc Trên Mây" : isMu ? `Rừng Nấm Đêm (Khu ${STATE.mushroomFloor})` : `tầng ${fNum}`;
          addFloatText(x, y - 30, `Đã cất ${stored} chậu!`, "#ffe978");
          showToast(skipped > 0
            ? `Đã cất ${stored} chậu trống ở ${areaLabel} vào kho (giữ lại ${skipped} chậu đang trồng cây).`
            : `Đã cất tất cả ${stored} chậu ở ${areaLabel} vào kho!`);
          renderDock(); updateHUD();
        } else {
          showToast("Không có chậu trống nào để cất!");
        }
      } else if (act === "move") {
        if (slot.seed) { showToast("Hãy thu hoạch hoặc nhổ cây trước khi di chuyển chậu nhé!"); return; }
        STATE.movingPot = { map: STATE.map, fNum, idx, potId: slot.pot, slotRef: slot };
        SFX.click();
        updateHUD();
        showToast(STATE.map === "mushroom"
          ? `Đang di chuyển ${POTS[slot.pot]?.name || "chậu"} — Nhấp vào vị trí bất kỳ trong Rừng Nấm Đêm để đặt!`
          : `Đang di chuyển ${POTS[slot.pot]?.name || "chậu"} — Nhấp vào vị trí mây trống để đặt!`);
      }
    });
  });
}

function openMachineActionMenu(mm, mf, x, y) {
  if (!mm || STATE.map !== "mushroom" || STATE.visitingFriend) return;
  const el = document.getElementById("pot-action-menu");
  if (!el) return;
  STATE.potMenu = { type: "machine", mm, mf, x, y };
  const clampedX = Math.max(78, Math.min(894, x));
  const clampedY = Math.max(152, Math.min(520, y - 16));
  el.style.left = clampedX + "px";
  el.style.top = clampedY + "px";
  el.innerHTML = `
    <button class="pam-btn blue" data-pam="upgrade_machine">Nâng cấp</button>
    <button class="pam-btn gold" data-pam="move_machine">Di chuyển</button>
  `;
  el.classList.remove("hidden");
  el.querySelectorAll(".pam-btn").forEach(btn => {
    btn.addEventListener("mousedown", ev => ev.stopPropagation());
    btn.addEventListener("click", ev => {
      ev.stopPropagation();
      const act = btn.dataset.pam;
      closePotActionMenu();
      if (act === "upgrade_machine") {
        SFX.click();
        openMushMachineModal(mf);
      } else if (act === "move_machine") {
        STATE.movingPot = null;
        STATE.movingDecor = null;
        STATE.movingMachine = { floor: mf, item: mm };
        SFX.click();
        updateHUD();
        showToast("Đang di chuyển Lò Luyện Nấm — Nhấp vào vị trí bất kỳ trong Rừng Nấm Đêm để đặt!");
      }
    });
  });
}

function openDecorActionMenu(slot, fNum, idx, x, decorY) {
  if (!slot || !slot.decor || STATE.map !== "clouds" || STATE.visitingFriend) return;
  const el = document.getElementById("pot-action-menu");
  if (!el) return;
  STATE.potMenu = { type: "decor", slot, fNum, idx, x, y: decorY };
  const clampedX = Math.max(78, Math.min(894, x));
  const clampedY = Math.max(152, Math.min(520, decorY + 56));
  el.style.left = clampedX + "px";
  el.style.top = clampedY + "px";
  el.innerHTML = `
    <button class="pam-btn orange" data-pam="store_all_decor">Cất tất cả</button>
    <button class="pam-btn gold" data-pam="store_one_decor">Cất vào</button>
    <button class="pam-btn gold" data-pam="move_decor">Di chuyển</button>
  `;
  el.classList.remove("hidden");
  el.querySelectorAll(".pam-btn").forEach(btn => {
    btn.addEventListener("mousedown", ev => ev.stopPropagation());
    btn.addEventListener("click", ev => {
      ev.stopPropagation();
      const act = btn.dataset.pam;
      closePotActionMenu();
      if (act === "store_one_decor") {
        if (!slot.decor) return;
        const dId = slot.decor;
        const dName = DECORS[dId]?.name || "Vật trang trí";
        STATE.inventory[dId] = (STATE.inventory[dId] || 0) + 1;
        slot.decor = null;
        SFX.click();
        addBurst(x, decorY + 34);
        addFloatText(x, decorY + 20, `Cất ${dName} vào kho`, "#80f0ff");
        renderDock(); updateHUD();
      } else if (act === "store_all_decor") {
        const floorSlots = STATE.floors[fNum] || [];
        let stored = 0;
        floorSlots.forEach((s, si) => {
          if (s && s.decor) {
            STATE.inventory[s.decor] = (STATE.inventory[s.decor] || 0) + 1;
            s.decor = null;
            stored++;
            addBurst(278 + si * 66, decorY + 34);
          }
        });
        SFX.click();
        if (stored > 0) {
          addFloatText(x, decorY + 20, `Đã cất ${stored} trang trí!`, "#ffe978");
          showToast(`Đã cất tất cả ${stored} vật trang trí ở tầng ${fNum} vào kho!`);
          renderDock(); updateHUD();
        } else {
          showToast("Không có vật trang trí nào để cất!");
        }
      } else if (act === "move_decor") {
        if (!slot.decor) return;
        STATE.selectedTool = null;
        STATE.movingPot = null;
        STATE.movingDecor = { fNum, idx, decorId: slot.decor };
        SFX.click();
        updateHUD();
        showToast(`Đang di chuyển ${DECORS[slot.decor]?.name || "vật trang trí"} — Nhấp vào vị trí treo dưới mây để đặt hoặc đổi chỗ!`);
      }
    });
  });
}


function interactWithSlot(slot, x, y, allowPotChange = true, allowDecor = false, fNum = null, isDragSweep = false) {
  if (STATE.visitingFriend) {
    const fn = STATE.visitingFriend.name;
    if (STATE.selectedTool && STATE.selectedTool.type === "bug") {
      const id = STATE.selectedTool.id;
      if (!slot.seed) { showToast("Chỉ thả sâu lên chậu đang có cây hoa!"); return; }
      if (slot.bug) { showToast("Cây này đã có sâu rồi!"); return; }
      if ((STATE.inventory[id] || 0) > 0) {
        STATE.inventory[id]--; slot.bug = id; slot.artificialBug=true; SFX.plant(); addBurst(x, y - 34);
        addFloatText(x, y - 42, `Thả sâu phá vườn ${fn}!`, "#ff9e7d");
        if (STATE.inventory[id] <= 0) STATE.selectedTool = null;
        updateHUD();
      }
      return;
    }
    if (slot.bug) {
      if(!claimFriendAction())return;
      if(slot.artificialBug){slot.artificialBug=false;slot.bug=null;updateHUD();return;}
      slot.bug = null; STATE.gold += 300; STATE.clover += 1; STATE.stats.bugsCaught++;
      SFX.harvest(); addBurst(x, y - 34);
      addFloatText(x, y - 48, `Bắt sâu giúp ${fn}! +300 Vàng`, "#9eff7a");
      gainExp(10); updateHUD(); return;
    }
    if (slot.seed && getGrowthProgress(slot) >= 1) {
      if (slot.stolenByMe) { showToast(`Bạn đã hái trộm chậu này của ${fn} rồi!`); return; }
      if(!claimFriendAction())return;
      slot.stolenByMe = true;
      if (Math.random() < 0.76) {
        STATE.gold += 500; SFX.harvest(); addBurst(x, y - 24);
        addFloatText(x, y - 44, `Hái trộm thành công! +500 Vàng`, "#ffe854");
      } else {
        SFX.hit(); addFloatText(x, y - 44, `Bị Khỉ của ${fn} đuổi!`, "#ff7a7a");
      }
      updateHUD(); return;
    }
    if (slot.seed && !slot.wateredByMe) {
      if(!claimFriendAction())return;
      slot.wateredByMe = true; slot.plantedAt -= 3500;
      STATE.gold += 200; SFX.plant(); addBurst(x, y - 20);
      addFloatText(x, y - 40, `Tưới cây giúp ${fn}! +200 Vàng`, "#80f0ff");
      gainExp(8); updateHUD(); return;
    }
    showToast(`Bạn đã chăm sóc chậu này của ${fn} rồi!`);
    return;
  }
  if (STATE.selectedTool && STATE.selectedTool.type === "shovel") {
    if (slot.seed) {
      openUprootConfirmModal(slot, x, y);
      return;
    } else if (slot.pot) {
      showToast("Xẻng chỉ dùng để nhổ cây! Dùng tay không nhấp vào chậu trống để cất vào kho nhé.");
      return;
    } else if (allowDecor && slot.decor) {
      const dName = DECORS[slot.decor]?.name || "Vật trang trí";
      STATE.inventory[slot.decor] = (STATE.inventory[slot.decor] || 0) + 1;
      slot.decor = null;
      SFX.click(); addBurst(x, y - 110);
      addFloatText(x, y - 110, `Gỡ ${dName} về kho`, "#ff9ef5");
      updateHUD();
    } else {
      showToast("Không có cây hoa nào ở vị trí này để nhổ!");
    }
    return;
  }
  if (STATE.selectedTool && STATE.selectedTool.type === "bug_spray") {
    if (slot.bug && (STATE.inventory.bug_spray || 0) > 0) {
      STATE.inventory.bug_spray--;
      catchBugOnSlot(slot, x, y, 1.25);
      if ((STATE.inventory.bug_spray || 0) <= 0) { STATE.selectedTool = null; STATE.mushPlaceDecor = null; STATE.mushEraseMode = false; STATE.mushEditMode = false; updateHUD(); }
    }
    return;
  }
  if (STATE.selectedTool && STATE.selectedTool.type === "bug") {
    const id = STATE.selectedTool.id;
    if (!slot.seed) { showToast("Chỉ thả sâu lên chậu đang có cây hoa!"); return; }
    if (slot.bug) { showToast("Cây này đã có sâu rồi!"); return; }
    if ((STATE.inventory[id] || 0) > 0) {
      STATE.inventory[id]--;
      getGrowthProgress(slot);slot.bug = id;slot.artificialBug=true;updateSlotRate(slot);
      SFX.plant(); addBurst(x, y - 34);
      addFloatText(x, y - 42, `Đã thả ${CARE_ITEMS[id].name}`, "#b3ff7a");
      if (STATE.inventory[id] <= 0) STATE.selectedTool = null;
      updateHUD();
    }
    return;
  }
  if (STATE.selectedTool && STATE.selectedTool.type === "banana") {
    showToast("Nhấp vào thú giữ tầng bên trái cây đậu để cho ăn chuối nhé!");
    return;
  }
  if (STATE.selectedTool && STATE.selectedTool.type === "pet") {
    showToast("Nhấp vào vị trí thú giữ tầng bên trái cây đậu (vòng sáng) để đặt thú ra nhé!");
    return;
  }
  // STRICT TOOL ISOLATION: Only bare glove (no tool selected) catches bugs or harvests ripe plants!
  if (!STATE.selectedTool) {
    if (slot.bug) { catchBugOnSlot(slot, x, y, 1.0); return; }
    if (slot.seed && getGrowthProgress(slot) >= 1) { harvestSlot(slot, x, y, fNum); return; }
  }
  if (STATE.selectedTool) {
    const { type, id } = STATE.selectedTool;
    if (type === "water") {
      if (!slot.seed) { showToast("Chỉ tưới nước cho chậu đang trồng cây!"); return; }
      if (slot.watered) { showToast("Cây này đã đủ nước rồi!"); return; }
      if(!waterCrop(slot)){showToast("Cây đã trưởng thành hoặc đủ nước.");return;}
      SFX.plant();
      addCareAnim("water", x, y);
      addFloatText(x, y - 32, "Đã tưới nước!", "#7dd3fc");
      updateHUD(); return;
    }
    if (type === "bug_net") {
      addCareAnim("net", x, y - 32);
      if (slot.bug) {
        if(STATE.netEnergy<=0){showToast("Vợt đã hết năng lượng hôm nay.");return;}
        STATE.netEnergy = Math.max(0, STATE.netEnergy - 1);
        catchBugOnSlot(slot, x, y, 1.35);
      }
      return;
    }
    if (type === "pot" && allowPotChange && (STATE.inventory[id] || 0) > 0) {
      if(slot.seed){showToast("Thu hoạch hoặc nhổ cây trước khi đổi chậu.");return;}
      if(!POTS[id])return;
      if (slot.pot) STATE.inventory[slot.pot] = (STATE.inventory[slot.pot] || 0) + 1;
      STATE.inventory[id]--; slot.pot = id; SFX.plant();
      addCareAnim("pot", x, y); addBurst(x, y);
      addFloatText(x, y - 24, `Đặt ${POTS[id].name}`, "#80f0ff");
      if (STATE.inventory[id] <= 0) STATE.selectedTool = null; updateHUD(); return;
    }
    if (type === "decor" && allowDecor && (STATE.inventory[id] || 0) > 0) {
      if (fNum === 20) { showToast("Tầng 20 là tầng cao nhất, không có đám mây phía trên để treo vật trang trí!"); return; }
      if (slot.decor) STATE.inventory[slot.decor] = (STATE.inventory[slot.decor] || 0) + 1;
      STATE.inventory[id]--; slot.decor = id; SFX.plant();
      addCareAnim("decor", x, y - 110); addBurst(x, y - 110);
      addFloatText(x, y - 110, `Treo ${DECORS[id].name}`, "#ff9ef5");
      if (STATE.inventory[id] <= 0) STATE.selectedTool = null; updateHUD(); return;
    }
    if (type === "fert" && slot.seed && (STATE.inventory[id] || 0) > 0) {
      if (getGrowthProgress(slot) >= 1) { showToast("Cây đã chín rồi, nhấp để thu hoạch!"); return; }
      if(slot.fertilized){showToast("Mỗi cây chỉ được bón phân một lần.");return;}
      const f = FERTILIZERS[id]; if(!fertilizeCrop(slot,id))return;
      SFX.plant(); addCareAnim("fert", x, y, f.sprite); addBurst(x, y - 18);
      addFloatText(x, y - 30, f.boost >= 1 ? "Chín ngay!" : `Bón phân +${Math.round(f.boost*100)}%`, "#8cff5c");
      if (STATE.inventory[id] <= 0) STATE.selectedTool = null; updateHUD(); return;
    }
    if (type === "seed") {
      if(!canUseSeed(id)){showToast(`Hạt giống mở ở cấp ${SEED_LEVELS[id]}.`);return;}
      if (STATE.map === "twilight" && (!SEEDS[id] || !SEEDS[id].isVeg)) {
        showToast("Vương Quốc Trên Mây chỉ trồng được rau củ (Cà Chua, Củ Hành Tây, Dưa Leo)!");
        return;
      }
      if (slot.seed) { showToast("Chậu này đã có cây rồi! (Chuột phải để bỏ chọn hạt giống)"); return; }
      if (allowPotChange && !slot.pot) { showToast("Hãy đặt Chậu hoa vào vị trí này trước khi gieo hạt!"); return; }
      if (plantCrop(slot,id)) {
        SFX.plant(); addCareAnim("seed", x, y);
        addFloatText(x, y - 24, `Trồng ${SEEDS[id].name}`, "#b3ff7a");
        if (STATE.inventory[id] <= 0) STATE.selectedTool = null; updateHUD();
      }
      return;
    }
    if (type === "fert" && !slot.seed) { showToast("Chỉ bón phân cho chậu đang trồng cây!"); return; }
    if (type === "pot" && !allowPotChange) { showToast("Không thể đổi chậu ở bản đồ này!"); return; }
    if (type === "decor" && !allowDecor) { showToast("Vật trang trí chỉ treo được trên Các Tầng Mây!"); return; }
    return;
  }
  if (STATE.movingPot && (STATE.map === "clouds" || STATE.map === "twilight") && allowPotChange) {
    const isTwMove = (STATE.movingPot.map === "twilight" || STATE.map === "twilight");
    const srcFloor = isTwMove ? STATE.twilightSlots : (STATE.floors[STATE.movingPot.fNum] || []);
    const srcSlot = srcFloor[STATE.movingPot.idx];
    if (srcSlot === slot) {
      STATE.movingPot = null; updateHUD(); showToast("Đã hủy di chuyển chậu."); return;
    }
    if (!srcSlot || !srcSlot.pot || srcSlot.seed) {
      STATE.movingPot = null; updateHUD(); return;
    }
    if (!slot.pot) {
      slot.pot = srcSlot.pot;
      srcSlot.pot = null;
      const pName = POTS[slot.pot]?.name || "chậu";
      STATE.movingPot = null;
      SFX.plant(); addBurst(x, y);
      addFloatText(x, y - 26, `Đã di chuyển ${pName}!`, "#80f0ff");
      updateHUD(); return;
    } else if (!slot.seed) {
      const tmp = slot.pot;
      slot.pot = srcSlot.pot;
      srcSlot.pot = tmp;
      STATE.movingPot = null;
      SFX.plant(); addBurst(x, y);
      addFloatText(x, y - 26, "Đã đổi vị trí 2 chậu!", "#ffe978");
      updateHUD(); return;
    } else {
      showToast("Vị trí này đang có cây, hãy chọn ô mây trống hoặc chậu trống để đổi chỗ!");
      return;
    }
  }
  if (isDragSweep) return;
  if ((STATE.map === "clouds" || STATE.map === "twilight" || STATE.map === "mushroom") && !STATE.visitingFriend && !STATE.selectedTool && allowPotChange && slot.pot && !slot.seed) {
    const isTw = (STATE.map === "twilight");
    const isMu = (STATE.map === "mushroom");
    const slotIdx = isTw ? STATE.twilightSlots.indexOf(slot) : isMu ? (STATE.mushroomFloor === 1 ? STATE.mushroomSlots : STATE.mushroomFloor2).indexOf(slot) : (STATE.floors[fNum] || []).indexOf(slot);
    if (slotIdx >= 0) {
      SFX.click();
      openPotActionMenu(slot, isTw ? "twilight" : isMu ? `mush_${STATE.mushroomFloor}` : fNum, slotIdx, x, y);
      return;
    }
  }
  if (allowPotChange && !slot.pot) showToast("Chọn Chậu ở thanh dưới để đặt lên tầng mây!");
  else if (!slot.seed) showToast("Chọn Hạt Giống ở thanh dưới để gieo trồng!");
  else if (slot.seed && SEEDS[slot.seed]) showToast(`${SEEDS[slot.seed].name} đang lớn... còn khoảng ${durationText(getEffectiveGrowSec(slot)*(1-getGrowthProgress(slot)))}.`);
}

