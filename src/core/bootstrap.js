function assignStaticIcons() {
  const map = {
    "img-load-wreath": "load_wreath", "img-load-logo": "logo_kvtm", "img-load-jack": "load_jack", "img-load-monkey": "load_monkey",
    "img-avatar-frame": "hud_avatar_frame", "img-ico-coin": "ico_coin", "img-ico-clover": "ico_clover", "img-ico-star": "ico_zing_xu",
    "img-left-trophy": "left_trophy", "img-hud-potion": "hud_potion", "img-left-play": "left_play",
    "img-left-clover": "left_clover", "img-left-gear": "left_gear", "img-left-couple": "left_couple", "img-code-ticket": "ui_code_ticket",
    "img-hud-camera": "r_camera", "img-hud-chest": "r_chest", "img-pet-cat": "r_cat",
    "img-hud-shovel": "hud_shovel", "img-hud-net": "hud_net", "img-hud-heart": "hud_heart", "img-hud-book": "hud_book", "img-daily-quest": "hud_daily_quest", "img-expedition": "hud_expedition", "img-personal-skills": "hud_skill_bolt", "img-twilight-timer": "ico_timer_clock",
    "img-nav-kingdom": "r_oval_island", "img-nav-cloud": "r_oval_cloud", "img-nav-up": "r_oval_up", "img-nav-down": "r_oval_down", "img-nav-home": "nav_home",
    "img-oval-butterfly": "r_oval_butterfly", "img-map-mushroom": "map_mushroom", "img-nav-cauldron": "r_cauldron",
    "img-arena-plaque": "ui_arena_plaque", "img-npc-farmer": "npc_farmer",
    "img-cloud-bubble": "ui_cloud_bubble", "img-shop-pedestal": "ui_shop_pedestal",
    "img-tab-friends": "tico_friends", "img-tab-pots": "tico_pots", "img-tab-seeds": "tico_seeds", "img-tab-fert": "tico_fert", "img-tab-pets": "tico_bugs", "img-tab-gifts": "tico_gifts", "img-tab-decor": "tico_decor", "img-tab-crate": "tico_crate", "img-tab-undo": "tico_undo",
    "dock-tray-bg": "ui_dock_bar", "img-cursor-glove": "cursor_glove", "img-dock-min": "ui_btn_min", "img-dock-prev": "ui_btn_next", "img-dock-next": "ui_btn_next"
  };
  Object.entries(map).forEach(([elId, key]) => {
    const el = document.getElementById(elId);
    if (el && ASSET_DATA[key]) el.src = ASSET_DATA[key];
  });
  document.querySelectorAll(".tab-bg-normal").forEach(img => { img.src = ASSET_DATA.tab_bg_normal || ""; });
  document.querySelectorAll(".tab-bg-active").forEach(img => { img.src = ASSET_DATA.tab_bg_active || ""; });
}

function loadingBackgroundKey() {
  const mushBg = STATE.mushroomFloor === 3 ? "bg_pearl_lagoon" : STATE.mushroomFloor === 4 ? "bg_mushroom_greenhouse" : STATE.mushroomFloor === 5 ? "bg_firefly_house" : "bg_mushroom";
  const groundBg = { winter: "bg_winter", lakeside: "bg_lakeside_night", spring: "bg_spring_meadow", twilight: "bg_twilight" }[STATE.bgTheme] || "bg_winter";
  const cloudBg = { winter: (STATE.floorBottom >= 17 ? "bg_sky_night_hd" : "bg_sky"), lakeside: "bg_sky_night_hd", spring: "bg_sky_spring_hd", twilight: "bg_twilight" }[STATE.bgTheme] || "bg_sky";
  return { ground: groundBg, clouds: cloudBg, twilight: "bg_twilight", arena: "bg_arena", mushroom: mushBg, forest: "bg_wood_forest", mine: "bg_gold_mine" }[STATE.map] || groundBg;
}

// Current-map art is loaded first so the garden can become playable without
// waiting for every other map. Remaining unique URLs stream in afterwards.
function criticalAssetKeys() {
  const keys = new Set([
    "logo_kvtm", "load_wreath", "load_jack", "load_monkey", "cursor_glove",
    "cloud_floor", "cloud_floor_pink", "cloud_vine_garland", "bean_mid", "bean_base", "bean_tip",
    "flw_sprout", "flw_bud", "pot_clay", "vfx_ring", "ico_sickle_harvest", "vfx_snowflake"
  ]);
  const bg = loadingBackgroundKey();
  if (bg) keys.add(bg);
  const prefixes = {
    ground: ["bean_", "bldg_", "house_", "char_", "npc_", "pet_", "vfx_", "cloud_", "ico_", "flw_", "crop_", "pot_"],
    clouds: ["cloud_", "bean_", "bird_", "bf_", "pf_", "pet_", "pot_", "flw_", "crop_", "bug_", "vfx_", "ico_", "sign_"],
    twilight: ["tw_", "cloud_", "pot_", "flw_", "crop_", "butterfly", "char_fairy", "vfx_", "ico_"],
    mushroom: ["mush_", "pot_", "flw_", "crop_", "firefly_", "clam_", "material_", "vfx_", "ico_"],
    arena: ["arena_", "warrior_", "gear_", "char_", "enemy_", "vfx_", "ico_"],
    forest: ["tree_", "npc_dryad", "boss_", "char_", "gear_", "vfx_", "ico_"],
    mine: ["mine_", "miner_", "ore_", "vfx_", "ico_"]
  }[STATE.map] || [];
  for (const key of assetKeys) {
    if (prefixes.some(prefix => key.startsWith(prefix))) keys.add(key);
  }
  const house = typeof HOUSE_STYLES !== "undefined" ? HOUSE_STYLES[STATE.houseStyle] : null;
  if (house?.sprite) keys.add(house.sprite);
  return keys;
}

function groupedImageAssets() {
  const groups = new Map();
  for (const key of assetKeys) {
    const url = ASSET_DATA[key];
    if (!groups.has(url)) groups.set(url, []);
    groups.get(url).push(key);
  }
  return Array.from(groups, ([url, keys]) => ({ url, keys }));
}

// One Image per unique URL is shared by duplicate logical keys (for example
// several UI aliases), avoiding duplicate network/decode work.
function loadImageGroups(groups, concurrency, onGroup, done) {
  if (!groups.length) { done(); return; }
  let next = 0, active = 0, finished = 0;
  const pump = () => {
    while (active < concurrency && next < groups.length) {
      const group = groups[next++];
      const image = new Image();
      let settled = false;
      active++;
      const complete = ok => {
        if (settled) return;
        settled = true;
        active--;
        finished++;
        onGroup(group, ok);
        if (finished >= groups.length) done();
        else pump();
      };
      image.onload = () => complete(true);
      image.onerror = () => complete(false);
      try { image.decoding = "async"; } catch (_) {}
      for (const key of group.keys) IMAGES[key] = image;
      try { image.src = group.url; } catch (_) { complete(false); }
    }
  };
  pump();
}

function bootGame() {
  fitStage();
  initGardens();
  if (typeof AUTH !== "undefined" && AUTH.profile?.provider === "demo") initDemoProfile();
  else initCareer();
  restoreProgress();
  applyRenderScale(true);
  assignStaticIcons();
  bindControls();
  SFX.muted=!STATE.autoCtrl.sound;BGM.setMuted(SFX.muted);const guide=document.getElementById("sister-bubble");if(guide)guide.style.display=STATE.autoCtrl.guide?"":"none";
  if(STATE.battle.active){const b=document.getElementById("btn-start-battle");if(b){b.disabled=true;b.textContent="Đang giao chiến...";}}
  updateHUD();

  const fill = document.getElementById("load-bar-fill"), pctEl = document.getElementById("load-bar-pct"), enterBtn = document.getElementById("btn-enter-game");
  const groups = groupedImageAssets();
  const critical = criticalAssetKeys();
  const first = [], rest = [];
  for (const group of groups) (group.keys.some(key => critical.has(key)) ? first : rest).push(group);
  imageLoadStats.uniqueUrls = groups.length;
  imageLoadStats.duplicateKeys = assetKeys.length - groups.length;
  imageLoadStats.criticalKeys = first.reduce((sum, group) => sum + group.keys.length, 0);
  const updateProgress = () => {
    const criticalSettled = imageLoadStats.criticalLoadedKeys + imageLoadStats.criticalFailedKeys;
    const pct = imageLoadStats.criticalKeys ? Math.min(100, Math.round(criticalSettled / imageLoadStats.criticalKeys * 100)) : 100;
    if (fill) fill.style.width = pct + "%";
    if (pctEl) pctEl.textContent = pct + "%";
  };
  const onGroup = (group, ok) => {
    const keyCount = group.keys.length;
    const isCritical = group.keys.some(key => critical.has(key));
    imageLoadStats.completedKeys += keyCount;
    if (ok) {
      assetsLoaded += keyCount;
      imageLoadStats.loadedKeys = assetsLoaded;
      if (isCritical) imageLoadStats.criticalLoadedKeys += keyCount;
    } else {
      imageLoadStats.failedKeys += keyCount;
      imageLoadStats.failedUrls++;
      if (isCritical) imageLoadStats.criticalFailedKeys += keyCount;
    }
    updateProgress();
  };
  const finishLoad = () => {
    if (imageLoadStats.started) return;
    imageLoadStats.started = true;
    if (fill) fill.style.width = "100%";
    if (pctEl) pctEl.textContent = "100%";
    if (enterBtn) enterBtn.classList.add("ready");
    applyRenderScale(true);
    if (typeof startGameLoop === "function") startGameLoop();
    else requestAnimationFrame(gameLoop);
    setTimeout(() => document.getElementById("loading-screen")?.classList.add("hidden"), 1000);
  };
  const startBackground = () => {
    loadImageGroups(rest, 12, onGroup, () => { imageLoadStats.finished = true; });
  };
  loadImageGroups(first, 8, onGroup, () => {
    imageLoadStats.criticalReady = true;
    updateProgress();
    finishLoad();
    if (!rest.length) { imageLoadStats.finished = true; return; }
    if (typeof requestIdleCallback === "function") requestIdleCallback(startBackground, { timeout: 500 });
    else setTimeout(startBackground, 0);
  });
}