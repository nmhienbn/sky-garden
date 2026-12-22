// ===== MODALS =====
function showModal(html, compact = false, extraClass = "") {
  const box = document.getElementById("modal-box");
  box.classList.remove("equip-theme", "confirm-dialog", "shop-classic", "buy-classic", "wood-confirm", "expedition-map", "stage-scroll", "battle-vs-modal", "result-banner", "theme-brown", "theme-blue", "quest-classic", "auto-classic", "quest-receipt", "farm-book-modal");
  if (extraClass) box.classList.add(extraClass);
  if (html.includes('class="dq-list"')) box.classList.add("quest-classic");
  if (html.includes('class="auto-ctrl-grid"')) box.classList.add("auto-classic");
  box.classList.toggle("compact", !!compact);
  const headerMatch = html.match(/<div class="kvtm-modal-header"[^>]*>([\s\S]*?)<\/div>/);
  const headerHtml = headerMatch ? headerMatch[0] : "";
  const bodyHtml = headerMatch ? html.replace(headerMatch[0], "") : html;
  box.innerHTML =
    headerHtml +
    `<button class="kvtm-close" id="modal-close-btn" type="button" title="Đóng"><img src="${ASSET_DATA.ui_close_x}" alt="Đóng" /></button>` +
    `<div class="kvtm-modal-content">${bodyHtml}</div>`;
  // Buttons & cards use unified crisp CSS styling (no stretched raster backgrounds)
  box.querySelectorAll(".house-preview-card").forEach(c => c.style.backgroundImage = `url(${ASSET_DATA.bg_winter})`);
  document.getElementById("modal-backdrop").classList.remove("hidden");
  const closeBtn = document.getElementById("modal-close-btn");
  if (closeBtn) closeBtn.addEventListener("click", closeModal);
}

function showConfirmModal({ theme = "brown", title = "Chú ý", message = "", yesText = "Đồng ý", noText = "Hủy", onYes = null, onNo = null }) {
  const box = document.getElementById("modal-box");
  box.classList.remove("equip-theme", "compact", "shop-classic", "buy-classic", "wood-confirm", "expedition-map", "stage-scroll", "battle-vs-modal", "result-banner", "theme-brown", "theme-blue", "quest-classic", "auto-classic", "quest-receipt", "farm-book-modal");
  box.classList.add("confirm-dialog", theme === "blue" ? "theme-blue" : "theme-brown");
  box.innerHTML =
    `<div class="kvtm-modal-header">${title}</div>` +
    `<button class="kvtm-close" id="modal-close-btn" type="button" title="Đóng" aria-label="Đóng"></button>` +
    `<div class="kvtm-modal-content">` +
      `<div class="cf-msg" style="margin-top:6px;">${message}</div>` +
      `<div class="cf-actions">` +
        `<button type="button" class="kvtm-btn green" id="cf-btn-yes">${yesText}</button>` +
        (noText ? `<button type="button" class="kvtm-btn gold" id="cf-btn-no">${noText}</button>` : "") +
      `</div>` +
    `</div>`;
  document.getElementById("modal-backdrop").classList.remove("hidden");
  const cfClose = document.getElementById("modal-close-btn"); if (cfClose) cfClose.addEventListener("click", closeModal);
  document.getElementById("cf-btn-yes").addEventListener("click", () => {
    SFX.click();
    if (onYes) onYes(); else closeModal();
  });
  const noBtn = document.getElementById("cf-btn-no");
  if (noBtn) noBtn.addEventListener("click", () => {
    SFX.click();
    if (onNo) onNo(); else closeModal();
  });
}
function closeModal() { SFX.click(); document.getElementById("modal-backdrop").classList.add("hidden"); document.getElementById("modal-box").classList.remove("farm-book-modal"); }

function openKingdomModal() {
  if(!canEnterMap("twilight"))return;
  SFX.click();
  showConfirmModal({
    theme: "blue",
    title: "Vương Quốc Trên Mây",
    message: `Tăng Vàng thu hoạch: <span style="color:#8dff6a;">${STATE.kingdomBoostActive&&STATE.twilightSec>0 ? "Đang hoạt động (+50%)" : "Chưa kích hoạt"}</span>.<br/>Bạn muốn vào Vương Quốc hay gia hạn bằng 3.000 Cỏ 4 lá?`,
    yesText: "Vào ngay",
    noText: "3000 Cỏ 4 lá",
    onYes: () => { STATE.map = "twilight"; updateHUD(); closeModal(); showToast("Chào mừng đến Vương Quốc Trên Mây!"); },
    onNo: () => {
      if (STATE.clover < 3000) { showToast("Không đủ 3.000 Cỏ 4 lá!"); return; }
      STATE.clover -= 3000; STATE.kingdomBoostActive = true; STATE.twilightSec += 600;
      SFX.levelUp(); showToast("Đã gia hạn +50% Vàng thu hoạch thêm 10 phút!"); updateHUD(); closeModal();
    }
  });
}

function openShopModal(cat = "pots", page = 0) {
  SFX.click();
  const cats = [
    { key: "pots",  label: "Chậu",      icon: "pot_clay",       list: Object.values(POTS) },
    { key: "seeds", label: "Hạt giống", icon: "flw_pink",       list: Object.values(SEEDS) },
    { key: "fert",  label: "Phân bón",  icon: "fert_6",         list: Object.values(FERTILIZERS) },
    { key: "decor", label: "Trang trí", icon: "dec_clover",     list: [...Object.values(DECORS),...Object.values(MUSH_DECORS)] },
    { key: "gems",  label: "Đặc biệt",  icon: "gem_divine", list: [...Object.values(SPECIAL_ITEMS),...Object.values(GUARDIAN_PETS),...Object.values(CARE_ITEMS).filter(it=>!SPECIAL_ITEMS[it.id]&&it.priceGold>0)] }
  ];
  const cur = cats.find(c => c.key === (cat==="special"?"gems":cat)) || cats[0];
  const perPage = 10;
  const totalPages = Math.max(1, Math.ceil(cur.list.length / perPage));
  const p = Math.max(0, Math.min(page, totalPages - 1));
  const slice = cur.list.slice(p * perPage, (p + 1) * perPage);

  showModal(`
    <div class="kvtm-modal-header">Cửa Hàng • ${cur.label}</div>
    <div class="shop-header-bar">
      <div class="shop-top-tabs">
        ${cats.map(c => `
          <button type="button" class="shop-top-tab ${c.key === cur.key ? "active" : ""}" data-shop-cat="${c.key}" title="${c.label}">
            <img src="${ASSET_DATA[c.icon] || ""}" alt="${c.label}" />
            <span>${c.label}</span>
          </button>
        `).join("")}
      </div>
    </div>
    <button type="button" class="shop-page-arrow left" id="shop-prev" ${p <= 0 ? "disabled" : ""} title="Trang trước"><img src="${ASSET_DATA.ui_btn_arrow}" alt="<" /></button>
    <button type="button" class="shop-page-arrow right" id="shop-next" ${p >= totalPages - 1 ? "disabled" : ""} title="Trang sau"><img src="${ASSET_DATA.ui_btn_arrow}" alt=">" /></button>
    <div class="shop-classic-grid">
      ${slice.map(it => `
        <div class="shop-sun-card" data-buy-id="${it.id}" data-buy-cat="${cur.key}" title="${it.name}">
          <div class="shop-price-pill">
            ${it.rewardOnly ? "Phần thưởng" : ""}
            ${it.priceGold ? `<div>${inlineIco("ico_coin", 13)}${fmt(it.priceGold)}</div>` : ""}
            ${it.priceClover ? `<div class="clover-line">${inlineIco("ico_clover", 13)}${fmt(it.priceClover)}</div>` : ""}
            ${it.priceXu ? `<div class="xu-line">${(it.priceGold || it.priceClover) ? '<span style="font-size:9px;opacity:0.8;margin-right:2px;font-weight:700;">hoặc</span>' : ""}${inlineIco("ico_zing_xu", 13)}${it.priceXu}</div>` : ""}
          </div>
          <img class="sun-item-pic" src="${ASSET_DATA[it.sprite]}" alt="${it.name}" />
          <div class="shop-sun-name">${it.name}${STATE.level<itemRequired(it.id)?` · Cấp ${itemRequired(it.id)}`:""}</div>
        </div>
      `).join("")}
    </div>
    <div class="shop-page-dots">${cur.label} • Trang ${p + 1} / ${totalPages} • Bấm vào vật phẩm để mua</div>
  `, false, "shop-classic");

  document.querySelectorAll("[data-shop-cat]").forEach(b => b.addEventListener("click", () => openShopModal(b.dataset.shopCat, 0)));
  document.querySelectorAll("[data-buy-id]").forEach(c => c.addEventListener("click", () => openBuyModal(c.dataset.buyId, c.dataset.buyCat, p)));
  const prevBtn = document.getElementById("shop-prev");
  const nextBtn = document.getElementById("shop-next");
  if (prevBtn) prevBtn.addEventListener("click", () => openShopModal(cur.key, p - 1));
  if (nextBtn) nextBtn.addEventListener("click", () => openShopModal(cur.key, p + 1));
}

function openBuyModal(id, catKey, backPage = 0, returnTo = null) {
  SFX.click();
  const item = POTS[id] || SEEDS[id] || FERTILIZERS[id] || DECORS[id] || MUSH_DECORS[id] || GUARDIAN_PETS[id] || CARE_ITEMS[id] || SPECIAL_ITEMS[id];
  if (!item) return;
  if(item.rewardOnly){showModal(`<div class="kvtm-modal-header">${item.name}</div><div class="cloud-info"><img src="${ASSET_DATA[item.sprite]}" alt="${item.name}"/><p>${item.desc}</p><b>Đang có: ${fmt(cloudCount(id))}</b></div><div class="cloud-actions"><button class="kvtm-btn blue" id="cloud-item-use">${id==="gem_rainbow"?"Ngũ Sắc":"Giếng Thần"}</button><button class="kvtm-btn gold" id="cloud-item-back">Quay lại</button></div>`,true);document.getElementById("cloud-item-use").onclick=id==="gem_rainbow"?openRainbowModal:openCloudWishModal;document.getElementById("cloud-item-back").onclick=()=>returnTo?returnTo():openShopModal(catKey,backPage);return;}
  const isCloudGem = id === "item_vial_pink" || id === "item_vial_orange";
  let qty = 1;
  const modes = [];
  if (item.priceGold) modes.push("gold");
  if (item.priceClover) modes.push("clover");
  if (item.priceXu) modes.push("xu");
  let payMode = modes[0] || "gold";

  const render = () => {
    const totalGold = (item.priceGold || 0) * qty;
    const totalClover = (item.priceClover || 0) * qty;
    const totalXu = (item.priceXu || 0) * qty;

    const gemQuote = isCloudGem ? cloudGemQuote(id,qty,payMode) : null;
    const quote = isCloudGem ? null : gardenPurchaseQuote(id,qty,payMode);
    const topStats = isCloudGem ? `<div class="buy-stat-line">Công dụng: <span>Mở tầng mây</span></div>` : item.goldBonus
      ? `<div class="buy-stat-line">Thưởng Vàng: <span>+${item.goldBonus}%</span></div>
         <div class="buy-stat-line">Thưởng EXP: <span class="orange">+${item.expBonus}%</span></div>`
      : item.growSec
        ? `<div class="buy-stat-line">Tăng trưởng: <span>${durationText(item.growSec)}</span></div>
           <div class="buy-stat-line">Thu hoạch: <span class="orange">+${fmt(item.gold)} Vàng</span></div>`
        : `<div class="buy-stat-line">Tác dụng: <span>Hỗ trợ chăm sóc vườn</span></div>`;

    const payPillHtml = payMode === "gold"
      ? `<div class="buy-pill-val" style="min-width:128px;">${inlineIco("ico_coin", 15)}${fmt(totalGold)} Vàng</div>`
      : payMode === "clover"
        ? `<div class="buy-pill-val" style="min-width:128px;color:#a8ff8e;">${inlineIco("ico_clover", 15)}${fmt(totalClover)} Cỏ</div>`
        : `<div class="buy-pill-val" style="min-width:128px;color:#ff9b8a;">${inlineIco("ico_zing_xu", 15)}${fmt(totalXu)} Z Coin</div>`;

    const buyBtnClass = payMode === "gold" ? "gold" : (payMode === "clover" ? "clover" : "xu");
    const buyBtnLabel = payMode === "gold" ? "Mua bằng Vàng" : (payMode === "clover" ? "Mua bằng Cỏ 4 lá" : "Mua bằng Z Coin");

    showModal(`
      <div class="kvtm-modal-header">${item.name}</div>
      <div class="buy-header-ribbon" style="justify-content:flex-end; margin-bottom:8px; padding-bottom:5px;">
      </div>
      <div class="buy-main-row">
        <div class="shop-sun-card" style="cursor:default; height:152px;">
          <div class="shop-price-pill">
            ${item.priceGold ? `<div>${inlineIco("ico_coin", 13)}${fmt(item.priceGold)}</div>` : ""}
            ${item.priceClover ? `<div class="clover-line">${inlineIco("ico_clover", 13)}${fmt(item.priceClover)}</div>` : ""}
            ${item.priceXu ? `<div class="xu-line">${(item.priceGold || item.priceClover) ? '<span style="font-size:9px;opacity:0.8;margin-right:2px;font-weight:700;">hoặc</span>' : ""}${inlineIco("ico_zing_xu", 13)}${item.priceXu}</div>` : ""}
          </div>
          <img class="sun-item-pic" style="width:66px;height:66px;" src="${ASSET_DATA[item.sprite]}" alt="${item.name}" />
          <div class="shop-sun-name">Đang có: ${STATE.inventory[id] || 0}</div>
        </div>
        <div class="buy-info-card">
          <div>
            <div class="buy-title-yellow">${item.name}</div>
            ${topStats}
            ${isCloudGem ? `<div class="buy-stat-line">Loại: <span class="orange">Ngọc mở tầng</span></div>` : `<div class="buy-stat-line">Phẩm chất: <span class="orange">${item.goldBonus >= 60 ? "5★ Huyền Thoại" : (item.goldBonus ? "Cao cấp" : "Vật phẩm vườn")}</span></div>`}
          </div>
          <div class="buy-desc-text">${item.desc || (item.growSec ? `Kinh nghiệm: ${fmt(item.exp)} EXP<br/>Thu hoạch khi cây trưởng thành.` : "Vật phẩm hỗ trợ chăm sóc khu vườn.")}</div>
        </div>
      </div>
      <div class="buy-cyan-panel">
        <div class="buy-panel-lbl">${item.singlePurchase ? "Mỗi lần chỉ mua một viên" : "Chọn số lượng"}</div>
        <div class="buy-stepper">
          <button type="button" class="buy-step-btn" id="qty-minus" ${qty<=1?"disabled":""} title="Giảm"><img src="${ASSET_DATA.ui_btn_arrow}" style="transform:scaleX(-1)" alt="-" /></button>
          <div class="buy-pill-val">${qty}</div>
          <button type="button" class="buy-step-btn" id="qty-plus" ${item.singlePurchase||qty>=99?"disabled":""} title="Tăng"><img src="${ASSET_DATA.ui_btn_arrow}" alt="+" /></button>
        </div>
        ${modes.length > 1 ? `
          <div class="buy-panel-lbl" style="margin-top:6px;">Chọn thanh toán (1 loại tiền)</div>
          <div style="display:flex;justify-content:center;gap:8px;margin-bottom:6px;flex-wrap:wrap;">
            ${item.priceGold ? `<button type="button" class="kvtm-btn ${payMode === "gold" ? "gold" : "grey"}" data-pay-mode="gold" style="padding:4px 11px;font-size:12px;">${inlineIco("ico_coin", 13)} Vàng</button>` : ""}
            ${item.priceClover ? `<button type="button" class="kvtm-btn ${payMode === "clover" ? "green" : "grey"}" data-pay-mode="clover" style="padding:4px 11px;font-size:12px;">${inlineIco("ico_clover", 13)} Cỏ 4 lá</button>` : ""}
            ${item.priceXu ? `<button type="button" class="kvtm-btn ${payMode === "xu" ? "orange" : "grey"}" data-pay-mode="xu" style="padding:4px 11px;font-size:12px;">${inlineIco("ico_zing_xu", 13)} Z Coin</button>` : ""}
          </div>
        ` : ""}
        <div class="buy-panel-lbl">Tổng thanh toán</div>
        <div class="buy-price-row" style="justify-content:center;">
          ${payPillHtml}
        </div>
      </div>
      <div class="buy-btn-row" style="justify-content:center;">
        ${isCloudGem?`<div class="cloud-funds ${gemQuote?.affordable?'cloud-enough':'cloud-missing'}">${STATE.visitingFriend?'Về vườn nhà để mua ngọc':gemQuote?.affordable?'Đủ tiền thanh toán':`Còn thiếu ${fmt(Math.max(0,(gemQuote?.total||0)-STATE[payMode]))} ${payMode==='gold'?'Vàng':'Xu'}`}</div>`:''}
        ${!isCloudGem?`<div class="cloud-funds ${quote.ok?'cloud-enough':'cloud-missing'}">${quote.reason}${quote.ok?` · Còn lại ${fmt(quote.after)}`:""}</div>`:""}
        <button type="button" class="buy-action-btn ${buyBtnClass}" id="do-buy-confirm" ${(isCloudGem?!gemQuote?.affordable:!quote.ok)?'disabled':''}>${!isCloudGem&&STATE.level<itemRequired(id)?`Cấp ${itemRequired(id)}`:buyBtnLabel}</button>
      </div>
    `, false, "buy-classic");

    const closeBtn = document.querySelector("#modal-box .kvtm-close");
    if (closeBtn) {
      const clone = closeBtn.cloneNode(true);
      closeBtn.parentNode.replaceChild(clone, closeBtn);
      clone.addEventListener("click", () => returnTo ? returnTo() : openShopModal(catKey, backPage));
    }
    document.getElementById("qty-minus").addEventListener("click", () => { if (qty > 1) { qty--; SFX.click(); render(); } });
    document.getElementById("qty-plus").addEventListener("click", () => { if (!item.singlePurchase && qty < 99) { qty++; SFX.click(); render(); } });
    document.querySelectorAll("[data-pay-mode]").forEach(btn => {
      btn.addEventListener("click", () => {
        payMode = btn.dataset.payMode;
        SFX.click();
        render();
      });
    });
    const confirmBtn = document.getElementById("do-buy-confirm");
    if (confirmBtn) confirmBtn.addEventListener("click", () => {
      if(isCloudGem){if(!buyCloudGem(id,qty,payMode)){showToast("Không thể mua ngọc. Kiểm tra số lượng và số dư.");render();return;} SFX.buy();showToast(`Đã mua ${qty} × ${item.name}!`);updateHUD();renderDock();if(returnTo)returnTo();else openShopModal(catKey,backPage);return;}
      const quote=gardenPurchaseQuote(id,qty,payMode);
      if(!quote.ok||!buyGardenItem(id,qty,payMode)){showToast(quote.reason);render();return;}
      SFX.buy();showToast(`Đã mua ${qty} × ${item.name}!`);
      updateHUD(); renderDock(); if(returnTo)returnTo();else openShopModal(catKey, backPage);
    });
  };
  render();
}

const HOUSE_STYLES = {
  kasura:      { name: "Cung Điện Kasura",    sprite: "house_kasura" },
  caribe:      { name: "Nhà Thuyền Caribe",   sprite: "house_caribe" },
  koi_ship:    { name: "Nhà Thuyền Cá Chép",  sprite: "house_koi_ship" },
  villa:       { name: "Villa Nhật Bản",      sprite: "bldg_villa" },
  yule_log:    { name: "Nhà Bánh Giáng Sinh", sprite: "house_yule_log" },
  castle_snow: { name: "Lâu Đài Tuyết",       sprite: "bldg_castle_snow" }
};
function openHouseModal() {
  SFX.click();
  const colors = ["#d63b2f", "#e67e22", "#f1c40f", "#2ecc71", "#1abc9c", "#3498db", "#9b59b6", "#e84393"];
  const render = () => {
    const hs = HOUSE_STYLES[STATE.houseStyle] || HOUSE_STYLES.villa;
    const previewSprite = ASSET_DATA[hs.sprite] || ASSET_DATA.bldg_villa;
    showModal(`
      <div class="kvtm-modal-header">Tùy chọn: Ngôi nhà</div>
      <div class="house-grid">
        <div class="house-preview-card">
          <div style="position:absolute;top:6px;left:8px;font-size:12px;font-weight:900;color:#ffe96b;text-shadow:0 1px 3px #000;">+104 ★</div>
          <img src="${previewSprite}" style="width:100%;height:175px;object-fit:contain;filter:drop-shadow(0 4px 8px rgba(0,0,0,0.45));" alt="Nhà" />
          <div style="font-weight:900;font-size:14px;color:#ffe96b;text-shadow:-1px -1px 0 #1b2f08, 1px 1px 0 #1b2f08;margin-top:4px;">${hs.name}</div>
        </div>
        <div style="display:flex;flex-direction:column;gap:7px;">
          <div>
            <div style="font-size:11px;font-weight:800;margin-bottom:5px;color:#ffe96b;text-shadow:0 1px 2px #000;">Kiểu nhà • Mỗi ngôi nhà thêm 1% EXP thu hoạch (+10% ★)</div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">
              ${Object.entries(HOUSE_STYLES).map(([k, v]) => `
                <button type="button" class="kvtm-btn sm ${STATE.houseStyle === k ? "green" : "blue"}" data-pick-house="${k}">${v.name}</button>
              `).join("")}
            </div>
          </div>
          <div><div style="font-size:11px;font-weight:800;margin-bottom:3px;text-shadow:0 1px 2px #000;">Màu ngói</div><div class="swatch-track">${colors.map(c => `<div class="swatch ${STATE.houseTint.roof === c ? "active" : ""}" style="background:${c}" data-part="roof" data-col="${c}"></div>`).join("")}</div></div>
          <div><div style="font-size:11px;font-weight:800;margin-bottom:3px;text-shadow:0 1px 2px #000;">Màu khung</div><div class="swatch-track">${colors.map(c => `<div class="swatch ${STATE.houseTint.frame === c ? "active" : ""}" style="background:${c}" data-part="frame" data-col="${c}"></div>`).join("")}</div></div>
          <div>
            <div style="font-size:11px;font-weight:800;margin-bottom:4px;color:#ffe96b;text-shadow:0 1px 2px #000;">Khung cảnh / Hình nền Khu Vườn</div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:5px;">
              ${[
                ["winter",   "Mùa Đông Tuyết"],
                ["lakeside", "Đêm Hồ Lung Linh"],
                ["spring",   "Thảo Nguyên Xuân"],
                ["twilight", "Đêm Sao Hoàng Hôn"]
              ].map(([k, lbl]) => `
                <button type="button" class="kvtm-btn sm ${STATE.bgTheme === k ? "green" : "blue"}" data-pick-bg="${k}">${lbl}</button>
              `).join("")}
            </div>
          </div>
          <div style="margin-top:4px;text-align:center;"><button type="button" class="kvtm-btn gold" id="btn-save-house">Đồng ý</button></div>
        </div>
      </div>
    `);
    document.querySelectorAll("[data-pick-house]").forEach(b => b.addEventListener("click", () => { STATE.houseStyle = b.dataset.pickHouse; SFX.click(); render(); }));
    document.querySelectorAll("[data-pick-bg]").forEach(b => b.addEventListener("click", () => { STATE.bgTheme = b.dataset.pickBg; SFX.click(); render(); }));
    document.querySelectorAll("[data-part]").forEach(s => s.addEventListener("click", () => { STATE.houseTint[s.dataset.part] = s.dataset.col; SFX.click(); render(); }));
    document.getElementById("btn-save-house").addEventListener("click", () => { showToast("Đã lưu tùy chọn Ngôi nhà!"); updateHUD(); closeModal(); });
  };
  render();
}

function openUnlockFloor20Modal(){openCloudUnlockModal();} // compatibility entrypoint
function openCloudUnlockModal(){
 if(STATE.visitingFriend){showToast("Hãy về vườn nhà để mở tầng.");return;}
 const floor=maxCloudFloor()+1,q=cloudRequirement(floor);if(!q){openRainbowModal();return;}
 const task=cloudQuest(floor);
 const card=(id,n)=>`<div class="cloud-gem-card"><img src="${ASSET_DATA[SPECIAL_ITEMS[id].sprite]}" alt=""/><b>${SPECIAL_ITEMS[id].name}</b><span class="${cloudCount(id)>=n?'cloud-enough':'cloud-missing'}">${fmt(cloudCount(id))} / ${n}</span>${cloudCount(id)<n?`<button class="kvtm-btn blue" data-cloud-buy="${id}">Mua</button>`:`<span class="cloud-enough">Đã đủ</span>`}</div>`;
 showModal(`<div class="kvtm-modal-header">Mở tầng mây ${floor}</div><div class="cloud-info"><span>Yêu cầu cấp <b class="${q.eligible?'cloud-enough':'cloud-missing'}">${q.level}</b> · Hiện tại cấp ${STATE.level}</span></div><div class="cloud-gem-row">${card('item_vial_pink',q.divine)}${q.orange?card('item_vial_orange',q.orange):''}</div><div class="cloud-task"><b>Nhiệm vụ mở tầng ${floor}</b><div>Thu hoạch ${fmt(Math.min(task.progress,task.target))}/${fmt(task.target)} cây · Thưởng ${task.reward} ${SPECIAL_ITEMS[task.id].name}</div><button class="kvtm-btn green" id="cloud-quest" ${task.eligible&&!task.claimed&&task.progress>=task.target?'':'disabled'}>${task.claimed?'Đã nhận':'Nhận thưởng'}</button></div><div class="cloud-actions"><button class="kvtm-btn green" id="cloud-unlock" ${q.eligible&&q.hasGems?'':'disabled'}>Mở tầng</button></div>`,true);
 document.querySelectorAll('[data-cloud-buy]').forEach(b=>b.onclick=()=>openBuyModal(b.dataset.cloudBuy,'gems',0,openCloudUnlockModal));
 document.getElementById('cloud-quest').onclick=()=>{if(claimCloudQuest(floor)){updateHUD();renderDock();openCloudUnlockModal();}};
 document.getElementById('cloud-unlock').onclick=()=>{if(!unlockCloudFloor(floor))return;STATE.map='clouds';STATE.floorBottom=floor===20?20:Math.max(1,floor-1);SFX.levelUp();updateHUD();renderDock();if(floor===20)openRainbowModal();else{closeModal();showToast(`Đã mở tầng mây ${floor}!`);}};
}
function openRainbowModal(){
 if(STATE.visitingFriend){showToast("Hãy về vườn nhà để nâng cấp Ngũ Sắc.");return;}
 const lv=STATE.cloudProgress.rainbow,q=rainbowQuest(),cost=RAINBOW_RULES.cost[lv]||0;
 showModal(`<div class="kvtm-modal-header">Tầng Mây Ngũ Sắc</div><div class="cloud-info"><img src="${ASSET_DATA.gem_rainbow}" alt=""/><b>${lv?`Cấp ${lv}/5`:'Chuyển hóa tầng mây 1'}</b><div>Mở tầng 20 và đạt cấp 500 để chuyển hóa.</div><div>Thưởng hiện tại: +${lv*RAINBOW_RULES.bonusPerLevel}% Vàng & EXP${lv?" · Có cơ hội nhận Đá Mặt Trăng khi thu hoạch tầng 1.":" · Chưa chuyển hóa."}</div></div>${lv<5?`<div class="cloud-task"><b>Nâng lên cấp ${lv+1}</b><div>Ngọc Ngũ Sắc: ${cloudCount('gem_rainbow')}/${cost}</div><div>Thu hoạch ${Math.min(q.progress,q.target)}/${q.target} cây · Thưởng ${q.reward} Ngọc Ngũ Sắc</div><button class="kvtm-btn green" id="rainbow-claim" ${rainbowEligible()&&!q.claimed&&q.progress>=q.target?'':'disabled'}>${q.claimed?'Đã nhận':'Nhận thưởng'}</button></div><div class="cloud-actions"><button class="kvtm-btn gold" id="rainbow-up" ${rainbowEligible()&&cloudCount('gem_rainbow')>=cost?'':'disabled'}>${lv?'Nâng cấp':'Chuyển hóa'}</button></div>`:'<div class="cloud-info">Đã đạt cấp tối đa.</div>'}<div class="cloud-actions"><button class="kvtm-btn blue" id="rainbow-well">Giếng Thần</button></div>`,true);
 const claim=document.getElementById('rainbow-claim');if(claim)claim.onclick=()=>{if(claimRainbowQuest()){updateHUD();renderDock();openRainbowModal();}};
 const up=document.getElementById('rainbow-up');if(up)up.onclick=()=>{if(upgradeRainbow()){SFX.levelUp();updateHUD();renderDock();openRainbowModal();}};
 document.getElementById('rainbow-well').onclick=openCloudWishModal;
}
function openCloudWishModal(){
 if(STATE.visitingFriend){showToast("Hãy về vườn nhà để dùng Giếng Thần.");return;}
 showModal(`<div class="kvtm-modal-header">Giếng Thần</div><div class="cloud-info"><img src="${ASSET_DATA.gem_moonstone}" alt=""/><b>Đá Mặt Trăng: ${cloudCount('gem_moonstone')}</b><div>Đổi ${RAINBOW_RULES.wishCost} Đá Mặt Trăng lấy 3 Phân Hoàng Kim.</div><div>Đá nhận ngẫu nhiên khi thu hoạch tại Tầng Mây Ngũ Sắc.</div></div><div class="cloud-actions"><button class="kvtm-btn gold" id="wish-redeem" ${rainbowEligible()&&STATE.cloudProgress.rainbow&&cloudCount('gem_moonstone')>=RAINBOW_RULES.wishCost?'':'disabled'}>Điều ước</button><button class="kvtm-btn blue" id="wish-back">Ngũ Sắc</button><button class="kvtm-btn blue" id="wish-portal">Dịch chuyển</button></div>`,true);
 document.getElementById('wish-redeem').onclick=()=>{if(redeemCloudWish()){updateHUD();renderDock();showToast('Đã nhận 3 Phân Hoàng Kim!');openCloudWishModal();}};
 document.getElementById('wish-back').onclick=openRainbowModal;document.getElementById('wish-portal').onclick=openPortalModal;
}

function openChristmasModal() {
  SFX.click();
  showModal(`
    <div class="kvtm-modal-header">Giáng Sinh Ấm Áp</div>
    <div style="display:flex;flex-direction:column;align-items:center;gap:8px;text-align:center;">
      <div style="position:relative;width:190px;height:190px;display:flex;align-items:center;justify-content:center;">
        <img src="${ASSET_DATA.ui_xmas_wreath}" style="width:100%;height:100%;object-fit:contain;" alt="Merry Christmas" />
        <div style="position:absolute;top:14px;left:0;right:0;font-size:19px;font-weight:900;color:#b80f0a;text-shadow:-1.5px -1.5px 0 #fff,1.5px -1.5px 0 #fff,-1.5px 1.5px 0 #fff,1.5px 1.5px 0 #fff;line-height:1.05;">Merry<br/>Christmas</div>
        <img src="${ASSET_DATA.item_dragonfly}" style="position:absolute;bottom:64px;left:50px;width:36px;" alt="" />
        <img src="${ASSET_DATA.ico_star}" style="position:absolute;bottom:66px;right:46px;width:32px;" alt="" />
      </div>
      <div style="font-size:13px;font-weight:700;">Quà Giáng Sinh một lần cho nhà vườn.</div>
      <div style="display:flex;gap:16px;align-items:center;justify-content:center;font-size:12px;">
        <div style="display:flex;align-items:center;gap:5px;font-weight:800;color:#80f0ff;"><img src="${ASSET_DATA.ico_coin}" style="width:28px;" alt="" /> +500 Vàng</div>
        <div style="display:flex;align-items:center;gap:5px;font-weight:800;color:#ffe96b;"><img src="${ASSET_DATA.ico_star}" style="width:26px;" alt="" /> +1 Chậu Đất Nung</div>
      </div>
      <button type="button" class="kvtm-btn gold" id="btn-claim-xmas">${STATE.xmasGiftClaimed ? "Đã nhận" : "Nhận quà"}</button>
    </div>
  `);
  document.getElementById("btn-claim-xmas").addEventListener("click", () => {
    if (!STATE.xmasGiftClaimed) {
      STATE.xmasGiftClaimed = true; STATE.gold += 500; STATE.inventory.pot_clay = (STATE.inventory.pot_clay || 0) + 1;
      document.querySelector("#btn-xmas-gift .icon-badge").style.display = "none";
      SFX.levelUp(); showToast("Đã nhận +500 Vàng, +1 Chậu Đất Nung!"); updateHUD();
    }
    closeModal();
  });
}

function openLevelUpModal() { showToast(`Cấp ${STATE.level} • ${fmt(STATE.exp)}/${fmt(STATE.expNext)} EXP`); }

