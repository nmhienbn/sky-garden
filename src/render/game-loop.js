let lastTime = performance.now(), secAcc = 0;
let gameLoopActive = false, gameLoopFrame = 0, gameLoopUnlocked = false;
let perfWindowStart = lastTime, perfWindowFrames = 0, perfWindowMs = 0;
const DRIFT_CLOUDS = [
  { sp: "sky_cloud_1", y: 82,  w: 165, h: 72, spd: 11, off: 60,  a: 0.72 },
  { sp: "sky_cloud_2", y: 158, w: 140, h: 62, spd: 8,  off: 420, a: 0.62 },
  { sp: "sky_cloud_3", y: 110, w: 128, h: 56, spd: 14, off: 760, a: 0.68 }
];
const PERCH_SPOTS_LOW = [
  { x: 145, y: 266 }, { x: 162, y: 358 }, { x: 148, y: 452 },
  { x: 245, y: 262 }, { x: 380, y: 262 }, { x: 512, y: 262 }, { x: 645, y: 262 }, { x: 778, y: 262 },
  { x: 245, y: 462 }, { x: 380, y: 462 }, { x: 512, y: 462 }, { x: 645, y: 462 }, { x: 778, y: 462 }
];
const PERCH_SPOTS_PEAK = [
  { x: 175, y: 312 }, { x: 148, y: 452 },
  { x: 245, y: 462 }, { x: 380, y: 462 }, { x: 512, y: 462 }, { x: 645, y: 462 }, { x: 778, y: 462 }
];
function resetPerfWindow(now = performance.now()) {
  perfWindowStart = now;
  perfWindowFrames = 0;
  perfWindowMs = 0;
}
function startGameLoop() {
  gameLoopUnlocked = true;
  if (gameLoopActive) return;
  if (typeof document !== "undefined" && document.hidden) return;
  gameLoopActive = true;
  lastTime = performance.now();
  secAcc = 0;
  resetPerfWindow(lastTime);
  gameLoopFrame = requestAnimationFrame(gameLoop);
}
function stopGameLoop() {
  gameLoopActive = false;
  if (gameLoopFrame && typeof cancelAnimationFrame === "function") cancelAnimationFrame(gameLoopFrame);
  gameLoopFrame = 0;
}
function gameLoop(now) {
  gameLoopFrame = 0;
  if (!gameLoopActive) return;
  const rawDt = Math.max(0, (now - lastTime) / 1000);
  const dt = Math.min(0.05, rawDt);
  lastTime = now; const t = now / 1000;
  const hiddenGap = typeof document !== "undefined" && document.hidden;
  if (usableFrameSample(rawDt, hiddenGap)) {
    perfWindowFrames++;
    perfWindowMs += rawDt * 1000;
  }
  if (now - perfWindowStart >= 1000) {
    const average = perfWindowFrames ? perfWindowMs / perfWindowFrames : 16.7;
    if (configuredRenderQuality() === "auto" && updateAdaptiveQuality(adaptiveQuality, average, now)) applyRenderScale();
    resetPerfWindow(now);
  }

  secAcc += dt;
  if (secAcc >= 1) {
    secAcc -= 1; refreshButterflies();
    if (STATE.twilightSec > 0) STATE.twilightSec--;
    if(!STATE.twilightSec) STATE.kingdomBoostActive=false;
    const m = String(Math.floor(STATE.twilightSec / 60)).padStart(2, "0");
    const s = String(STATE.twilightSec % 60).padStart(2, "0");
    document.getElementById("lbl-timer").textContent = `00:${m}:${s}`;
    if (STATE.roomFireflies.length < 12) {
      STATE.fireflyEggSec--;
      if (STATE.fireflyEggSec <= 0) {
        STATE.fireflyEggSec = 60;
        const fx = 210 + Math.random() * 540, fy = 170 + Math.random() * 250;
        STATE.roomFireflies.push({ x: fx, y: fy, baseX: fx, baseY: fy, ph: Math.random() * 6.28, r: 7 });
      }
    }
  }

  updateBattle(dt);
  let shX = 0, shY = 0;
  if (STATE.screenShake > 0) {
    STATE.screenShake = Math.max(0, STATE.screenShake - dt * 1.15);
    const mag = STATE.screenShake * 11;
    shX = (Math.random() - 0.5) * mag * 2;
    shY = (Math.random() - 0.5) * mag * 2;
  }
  ctx.setTransform(renderScale, 0, 0, renderScale, shX * renderScale, shY * renderScale);
  syncCanvasSmoothing();
  ctx.clearRect(-20, -20, VW + 40, VH + 40);

  const mushBg = STATE.mushroomFloor === 3 ? "bg_pearl_lagoon" : STATE.mushroomFloor === 4 ? "bg_mushroom_greenhouse" : STATE.mushroomFloor === 5 ? "bg_firefly_house" : "bg_mushroom";
  const groundBg = { winter: "bg_winter", lakeside: "bg_lakeside_night", spring: "bg_spring_meadow", twilight: "bg_twilight" }[STATE.bgTheme] || "bg_winter";
  const cloudBg  = { winter: (STATE.floorBottom >= 17 ? "bg_sky_night_hd" : "bg_sky"), lakeside: "bg_sky_night_hd", spring: "bg_sky_spring_hd", twilight: "bg_twilight" }[STATE.bgTheme] || "bg_sky";
  const bgKey = { ground: groundBg, clouds: cloudBg, twilight: "bg_twilight", arena: "bg_arena", mushroom: mushBg, forest: "bg_wood_forest", mine: "bg_gold_mine" }[STATE.map];
  if (imageReady(IMAGES[bgKey])) ctx.drawImage(IMAGES[bgKey], 0, 0, VW, VH);

  // ===== MAP 1: SÂN MÙA ĐÔNG (EXACT 1:1 image_bf4657.jpg) =====
  if (STATE.map === "ground") {
    drawSprite("bean_mid", 150, 130, 112, 295);
    drawSprite("bean_mid", 150, 340, 114, 295);
    drawSprite("bean_base", 150, 465, 128, 210);
    // Subtle natural ground contact shadow under beanstalk roots (no cloud covering the base!)
    ctx.save();
    const rs = cachedGradient("ground-root-shadow", () => {
      const g = ctx.createRadialGradient(150, 534, 8, 150, 534, 62);
      g.addColorStop(0, "rgba(18, 42, 24, 0.38)");
      g.addColorStop(1, "rgba(18, 42, 24, 0)");
      return g;
    });
    ctx.fillStyle = rs;
    ctx.beginPath(); ctx.ellipse(150, 534, 62, 14, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    drawSprite("bean_vip", 150, 188, 62, 54);
    drawSprite("bldg_birdhouse", 168, 332, 64, 80);

    // Real-time animated golden glow & rotating rays behind the Christmas tree star (no baked halo!)
    {
      const sx = 316.4, sy = 205.4;
      const pulse = 0.88 + Math.sin(t * 3.1) * 0.14;
      ctx.save();
      ctx.translate(sx, sy);
      // Soft pulsing radial aura
      const glow = ctx.createRadialGradient(0, 0, 4, 0, 0, 56 * pulse);
      glow.addColorStop(0, "rgba(255, 252, 195, 0.92)");
      glow.addColorStop(0.35, "rgba(255, 236, 110, 0.58)");
      glow.addColorStop(0.72, "rgba(255, 220, 80, 0.18)");
      glow.addColorStop(1, "rgba(255, 220, 80, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath(); ctx.arc(0, 0, 56 * pulse, 0, Math.PI * 2); ctx.fill();
      // Gently rotating soft golden sun-rays
      ctx.rotate(t * 0.42);
      for (let r = 0; r < 8; r++) {
        ctx.rotate(Math.PI / 4);
        const rayLen = (r % 2 === 0 ? 48 : 34) * pulse;
        const rg = ctx.createLinearGradient(0, 0, rayLen, 0);
        rg.addColorStop(0, "rgba(255, 250, 180, 0.52)");
        rg.addColorStop(1, "rgba(255, 240, 120, 0)");
        ctx.fillStyle = rg;
        ctx.beginPath();
        ctx.moveTo(0, -3.5); ctx.lineTo(rayLen, 0); ctx.lineTo(0, 3.5);
        ctx.closePath(); ctx.fill();
      }
      ctx.restore();
    }
    drawSprite("bldg_xmas_tree", 322, 315, 224, 305);
    // Twinkling 4-point sparkles dancing around the star
    {
      const sx = 316.4, sy = 205.4;
      ctx.save();
      for (let sp = 0; sp < 4; sp++) {
        const ph = (t * 2.4 + sp * 1.57) % (Math.PI * 2);
        const al = Math.max(0, Math.sin(ph));
        if (al < 0.08) continue;
        const ang = sp * 1.57 + 0.5 + Math.sin(t + sp) * 0.15;
        const dist = 20 + (sp % 2) * 12;
        const px = sx + Math.cos(ang) * dist, py = sy + Math.sin(ang) * dist;
        const sz = (4.5 + al * 4.5);
        ctx.globalAlpha = al * 0.92;
        ctx.fillStyle = "#fffef0";
        ctx.beginPath();
        ctx.moveTo(px, py - sz); ctx.quadraticCurveTo(px, py, px + sz, py);
        ctx.quadraticCurveTo(px, py, px, py + sz); ctx.quadraticCurveTo(px, py, px - sz, py);
        ctx.quadraticCurveTo(px, py, px, py - sz);
        ctx.fill();
      }
      ctx.restore();
    }
    const houseKey = (HOUSE_STYLES[STATE.houseStyle] || HOUSE_STYLES.villa).sprite;
    const hImg = IMAGES[houseKey];
    const hAspect = (hImg && hImg.naturalHeight) ? (hImg.naturalWidth / hImg.naturalHeight) : 1.25;
    const hTargetH = houseKey === "house_koi_ship" ? 238 : (houseKey === "bldg_castle_snow" ? 228 : 212);
    const hDrawW = Math.round(hTargetH * hAspect);
    const hDrawY = 368 - hTargetH / 2;
    drawSprite(houseKey, 736, hDrawY, hDrawW, hTargetH);

    const bob = Math.sin(t * 3.2) * 2;
    drawSprite("char_cowboy", 446, 420 + bob * 0.4, 64, 96);
    drawSprite("npc_santa", 528, 418 + Math.sin(t * 6.5) * 6, 56, 70);

    // 1:1 Golden Crystal Baby Goat perched on mossy snow mound (image_49d83b.png — NO ugly circle!)
    ctx.save();
    const gg = cachedGradient("ground-goat-glow", () => {
      const g = ctx.createRadialGradient(734, 412, 6, 734, 412, 42);
      g.addColorStop(0, "rgba(255, 215, 70, 0.42)");
      g.addColorStop(1, "rgba(255, 215, 70, 0)");
      return g;
    });
    ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(734, 412, 42, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    drawSprite("pet_golden_goat", 734, 418 + Math.sin(t * 2.2) * 1.5, 76, 76);

    // Dynamic Online Friend Visitor — periodically walks in, greets, and walks out!
    const v = STATE.onlineVisitor;
    v.timer -= dt;
    if (v.phase === "idle" && v.timer <= 0) {
      const picks = [
        { friend: FRIENDS[1], greet: "Vườn nhà bạn đẹp quá!" },
        { friend: FRIENDS[0], greet: "Ghé thăm khu vườn tuyết nè!" }
      ];
      const p = picks[Math.floor(Math.random() * picks.length)];
      v.name = p.friend.name; v.sprite = p.friend.sprite; v.greet = p.greet;
      v.x = 960; v.targetX = 580 + Math.random() * 70; v.phase = "enter"; v.active = true;
    } else if (v.phase === "enter") {
      v.x -= 68 * dt;
      if (v.x <= v.targetX) { v.x = v.targetX; v.phase = "stay"; v.timer = 7.5; }
    } else if (v.phase === "stay" && v.timer <= 0) {
      v.phase = "leave";
    } else if (v.phase === "leave") {
      v.x += 72 * dt;
      if (v.x > 980) { v.phase = "idle"; v.active = false; v.timer = 14; }
    }
    if (v.active) {
      const stepBob = v.phase === "stay" ? Math.sin(t * 3) * 1.5 : Math.abs(Math.sin(t * 11)) * 4;
      drawSprite(v.sprite, v.x, 456 - stepBob, 66, 90);
      ctx.save();
      ctx.font = `800 10.5px ${FONT_FAM}`; ctx.textAlign = "center";
      ctx.strokeStyle = "#112233"; ctx.lineWidth = 3;
      ctx.strokeText(v.name, v.x, 405 - stepBob);
      ctx.fillStyle = "#ffe96b"; ctx.fillText(v.name, v.x, 405 - stepBob);
      if (v.phase === "stay") {
        ctx.fillStyle = "rgba(255,255,255,0.92)";
        ctx.beginPath(); ctx.roundRect(v.x - 68, 376, 136, 20, 8); ctx.fill();
        ctx.strokeStyle = "#3a6ea5"; ctx.lineWidth = 1.4; ctx.stroke();
        ctx.fillStyle = "#13325c"; ctx.font = `700 9.5px ${FONT_FAM}`;
        ctx.fillText(v.greet, v.x, 389);
      }
      ctx.restore();
    }

    drawSprite("bldg_well", 784, 526, 98, 78);
    drawSprite("vfx_flame_" + (Math.floor(t * 8) % 4), 784, 498, 38, 50, 0.9);

    // Peeking Cloud Floor 1 underside at the very top edge of the Ground scene (exact 1:1 image_030507.jpg!)
    drawSprite("cloud_floor", 476, 6, 764, 56, 0.94);
    drawSprite("cloud_vine_garland", 528, 22, 686, 62, 0.96);

    // 4 evenly spaced winged gifts hovering gracefully right under the top cloud!
    STATE.flyingGifts.forEach(g => {
      if (!g.alive) return;
      g.x = g.baseX + Math.sin(t * 1.1 + g.phase) * 10;
      const gy = g.y + Math.sin(t * 2.6 + g.phase) * 5;
      drawSprite(g.sprite, g.x, gy, 62, 50);
    });

    if (STATE.hoverTooltip === "tree") {
      ctx.save();
      ctx.fillStyle = "rgba(18, 26, 36, 0.88)";
      ctx.beginPath(); ctx.roundRect(195, 165, 255, 80, 9); ctx.fill();
      ctx.strokeStyle = "#8cff5c"; ctx.lineWidth = 1.8; ctx.stroke();
      ctx.fillStyle = "#8cff5c"; ctx.font = `800 12.5px ${FONT_FAM}`; ctx.textAlign = "center";
      ctx.fillText("GIÁNG SINH ẤM ÁP", 322, 186);
      ctx.fillStyle = "#fff"; ctx.font = `600 10.5px ${FONT_FAM}`;
      ctx.fillText("Chúc mừng bạn đã hoàn thành trang trí cây thông!", 322, 206);
      ctx.fillStyle = "#ffe866"; ctx.fillText("Nhấp vào Cây Thông để mở hộp quà bất ngờ.", 322, 226);
      ctx.restore();
    }

    if (STATE.bgTheme === "winter") {
      const snowCount = ambientParticleCount(STATE.snowflakes.length, currentAmbientDensity());
      for (let i = 0; i < snowCount; i++) {
        const s = STATE.snowflakes[i];
        s.y += s.sp * dt; s.x += (s.dr + Math.sin(t + s.y * 0.02) * 9) * dt;
        if (s.y > VH + 16) { s.y = -16; s.x = Math.random() * VW; }
        drawSprite("vfx_snowflake", s.x, s.y, s.r, s.r, 0.65);
      }
    }
  }

  // ===== MAP 2: CÁC TẦNG MÂY (1:1 image_f6d16a.png — Bệ mây uốn ôm vào thân cây đậu!) =====
  if (STATE.map === "clouds") {
    // Gentle stylized drifting sky clouds (mây bay cổ tích) across upper cloud sky
    for (const dc of DRIFT_CLOUDS) {
      const cx = ((t * dc.spd + dc.off) % (972 + 260)) - 130;
      const cy = dc.y + Math.sin(t * 0.8 + dc.off) * 4;
      drawSprite(dc.sp, cx, cy, dc.w, dc.h, dc.a);
    }

    // Grand HD Sky Castle on the highest floor (Tầng 20 - Đỉnh Mây) nestled on a dreamy luminous white mist cloud (1:1 image_6c49ad.jpg)
    if (STATE.floorBottom >= 20) {
      const cxCastle = 642;
      const cyCastle = 152 + Math.sin(t * 0.95) * 2.6;
      const cImg = IMAGES["bldg_sky_castle"];
      const cAsp = (cImg && cImg.naturalHeight) ? (cImg.naturalWidth / cImg.naturalHeight) : 1.0;
      const chCastle = 264;
      const cwCastle = Math.round(chCastle * cAsp);
      const baseY = cyCastle + chCastle * 0.44;

      // 1. Wide dreamy misty silver-white cloud bed behind & beneath the castle (silky feathered radial puffs)
      const drawMistPuff = (px, py, rx, ry, a0, a1) => {
        ctx.save();
        ctx.translate(px, py);
        ctx.scale(1, ry / rx);
        const g = cachedGradient(`mist-puff:${rx}:${a0}:${a1}`, () => {
          const gradient = ctx.createRadialGradient(0, 0, rx * 0.08, 0, 0, rx);
          gradient.addColorStop(0, `rgba(255, 255, 255, ${a0})`);
          gradient.addColorStop(0.45, `rgba(232, 242, 255, ${a1})`);
          gradient.addColorStop(0.78, `rgba(185, 212, 250, ${a1 * 0.35})`);
          gradient.addColorStop(1, "rgba(185, 212, 250, 0)");
          return gradient;
        });
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(0, 0, rx, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      };
      drawMistPuff(cxCastle, baseY + 18, 255, 96, 0.78, 0.46);
      drawMistPuff(cxCastle - 92, baseY + 26, 155, 62, 0.74, 0.40);
      drawMistPuff(cxCastle + 96, baseY + 24, 158, 64, 0.74, 0.40);
      drawMistPuff(cxCastle, baseY - 4, 185, 68, 0.88, 0.52);

      // 2. Crisp HD Sky Castle sprite
      drawSprite("bldg_sky_castle", cxCastle, cyCastle, cwCastle, chCastle, 1.0);

      // 3. Soft foreground mist wisps hugging the lower castle base & stairs so it blends seamlessly into the cloud
      drawMistPuff(cxCastle - 108, baseY + 14, 96, 36, 0.72, 0.36);
      drawMistPuff(cxCastle + 108, baseY + 14, 96, 36, 0.72, 0.36);
      drawMistPuff(cxCastle, baseY + 34, 165, 42, 0.80, 0.44);
      drawMistPuff(cxCastle - 48, baseY + 24, 88, 30, 0.65, 0.30);
      drawMistPuff(cxCastle + 52, baseY + 24, 88, 30, 0.65, 0.30);

      // 4. Subtle twinkling starlight & warm golden aura around the central spire and gate
      ctx.save();
      const gateGlow = ctx.createRadialGradient(cxCastle, cyCastle + 56, 4, cxCastle, cyCastle + 56, 44);
      gateGlow.addColorStop(0, `rgba(255, 240, 155, ${0.32 + Math.sin(t * 2.5) * 0.1})`);
      gateGlow.addColorStop(1, "rgba(255, 240, 155, 0)");
      ctx.fillStyle = gateGlow;
      ctx.beginPath(); ctx.arc(cxCastle, cyCastle + 56, 44, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      // Gentle wisp cloud drifting past the upper spire
      const cFrontX = ((t * 11 + 560) % (972 + 260)) - 130;
      drawSprite("sky_cloud_2", cFrontX, 62 + Math.sin(t * 0.9) * 2.5, 126, 48, 0.65);
    }

    const pair = STATE.floorBottom >= 20 ? [20] : [STATE.floorBottom, STATE.floorBottom + 1];

    // Natural bug spawning & fed-monkey auto-catching logic
    const nowMs = Date.now();
    if (!STATE.visitingFriend && nowMs - STATE.lastBugSpawnAt > 180000) {
      STATE.lastBugSpawnAt = nowMs;
      const cand = [];
      pair.forEach(fn => {
        if (!cloudUnlocked(fn)) return;
        (STATE.floors[fn] || []).forEach((sl, si) => { if (sl.seed && !sl.bug && getGrowthProgress(sl)<1) cand.push({ fn, sl, si }); });
      });
      if (cand.length > 0 && Math.random() < 0.30) {
        const pick = cand[Math.floor(Math.random() * cand.length)];
        getGrowthProgress(pick.sl);pick.sl.bug = Math.random() < 0.55 ? "bug_caterpillar" : "bug_beetle";pick.sl.artificialBug=false;updateSlotRate(pick.sl);
      }
    }
    const activeFloors = getActiveFloors();
    const activeMonkeys = getActiveMonkeys();

    // Step 0: Draw hanging decorations FIRST anchored directly into the underside of the cloud ABOVE (zero floating!)
    const drawHangingDecor = (decorId, sx, anchorY, phase, alpha = 1, scale = 1) => {
      const d = DECORS[decorId];
      if (!d) return;
      const img = IMAGES[d.sprite];
      if (!imageReady(img)) return;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(sx, anchorY);
      ctx.rotate(Math.sin(t * 1.9 + phase) * 0.042);
      const dw = (d.w || 40) * scale, dh = (d.h || 72) * scale;
      ctx.drawImage(img, -dw / 2, -4, dw, dh);
      ctx.restore();
    };
    // Helper: draw 9 sculpted 3D concave cloud pockets ("lỏm lỏm") aligned 100% pixel-perfectly to every pot base (sx = 278 + i * 66, py = baseY + 32)
    const drawCloudPockets = (baseY, isPink, locked) => {
      ctx.save();
      if (locked) ctx.globalAlpha = 0.55;

      // 1) Smooth fluffy cloud-top ridge with soft puffs BETWEEN pots (at sx +/- 33) and gentle concave dips AT each pot center (sx = 278 + i * 66)
      ctx.beginPath();
      ctx.moveTo(234, baseY + 26);
      for (let i = 0; i < 9; i++) {
        const sx = 278 + i * 66;
        // Rise slightly into soft puff on left edge of slot, then dip smoothly down to cradle the pot base at sx
        ctx.quadraticCurveTo(sx - 24, baseY + 8, sx, baseY + 22);
        ctx.quadraticCurveTo(sx + 24, baseY + 8, sx + 33, baseY + 14);
      }
      ctx.lineTo(844, baseY + 46);
      ctx.lineTo(234, baseY + 46);
      ctx.closePath();
      const topGrad = cachedGradient(`cloud-top:${baseY}:${isPink ? 1 : 0}`, () => {
        const gradient = ctx.createLinearGradient(0, baseY + 6, 0, baseY + 46);
        if (isPink) {
          gradient.addColorStop(0, "rgba(255, 245, 252, 0.94)");
          gradient.addColorStop(0.55, "rgba(248, 224, 242, 0.78)");
          gradient.addColorStop(1, "rgba(232, 194, 226, 0)");
        } else {
          gradient.addColorStop(0, "rgba(255, 255, 255, 0.96)");
          gradient.addColorStop(0.55, "rgba(232, 246, 255, 0.80)");
          gradient.addColorStop(1, "rgba(186, 222, 245, 0)");
        }
        return gradient;
      });
      ctx.fillStyle = topGrad;
      ctx.fill();

      // Subtle sky-blue/rose outline along the 9 aligned top scallops so every dip visibly matches its pot!
      ctx.beginPath();
      for (let i = 0; i < 9; i++) {
        const sx = 278 + i * 66;
        if (i === 0) ctx.moveTo(sx - 33, baseY + 18);
        ctx.quadraticCurveTo(sx - 24, baseY + 8, sx, baseY + 21);
        ctx.quadraticCurveTo(sx + 24, baseY + 8, sx + 33, baseY + 15);
      }
      ctx.strokeStyle = isPink ? "rgba(185, 128, 178, 0.45)" : "rgba(116, 168, 206, 0.50)";
      ctx.lineWidth = 1.6;
      ctx.stroke();

      // 2) 9 distinct concave 3D cloud dimples ("lỏm lỏm") centered directly underneath each pot's bottom (sx, py = baseY + 32)
      for (let i = 0; i < 9; i++) {
        const sx = 278 + i * 66;
        const py = baseY + 32;
        const pg = cachedGradient(`cloud-pocket:${baseY}:${i}:${isPink ? 1 : 0}`, () => {
          const gradient = ctx.createRadialGradient(sx, py - 3, 2, sx, py + 1, 27);
          if (isPink) {
            gradient.addColorStop(0, "rgba(176, 108, 162, 0.54)");
            gradient.addColorStop(0.55, "rgba(218, 162, 206, 0.30)");
            gradient.addColorStop(1, "rgba(255, 232, 248, 0)");
          } else {
            gradient.addColorStop(0, "rgba(92, 148, 192, 0.54)");
            gradient.addColorStop(0.52, "rgba(154, 200, 232, 0.30)");
            gradient.addColorStop(1, "rgba(225, 244, 255, 0)");
          }
          return gradient;
        });
        ctx.fillStyle = pg;
        ctx.beginPath();
        ctx.ellipse(sx, py, 25, 9.5, 0, 0, Math.PI * 2);
        ctx.fill();

        // Crisp upper inner shadow curve of the concave pocket
        ctx.strokeStyle = isPink ? "rgba(164, 98, 152, 0.36)" : "rgba(88, 142, 184, 0.42)";
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.ellipse(sx, py - 0.5, 23, 7.8, 0, Math.PI * 1.12, Math.PI * 1.88);
        ctx.stroke();

        // Bright fluffy front lip hugging the lower edge of the pot's pocket
        ctx.strokeStyle = "rgba(255, 255, 255, 0.88)";
        ctx.lineWidth = 1.9;
        ctx.beginPath();
        ctx.ellipse(sx, py + 1.0, 23, 8.2, 0, Math.PI * 0.14, Math.PI * 0.86);
        ctx.stroke();
      }
      ctx.restore();
    };

    // Helper: delicate slim hanging cord anchored neatly into the cloud vine arch (1:1 Zing Me)
    const drawVineStem = (sx, anchorY, phase, alpha) => {
      ctx.save();
      ctx.globalAlpha = alpha * 0.85;
      const sway = Math.sin(t * 1.9 + phase) * 1.8;
      ctx.strokeStyle = "#2b4257";
      ctx.lineWidth = 2.0;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(sx, anchorY - 9);
      ctx.quadraticCurveTo(sx + sway * 0.5, anchorY - 1, sx + sway, anchorY + 8);
      ctx.stroke();
      ctx.strokeStyle = "#d9ecff";
      ctx.lineWidth = 0.9;
      ctx.stroke();
      ctx.restore();
    };

    pair.forEach((fNum, idx) => {
      // Only draw hanging decorations if there IS a cloud floor above (fNum < 20)
      if (fNum >= 20) return;
      const locked = !cloudUnlocked(fNum);
      if (locked) return;
      // idx===0 hangs from underside of Floor N+1 cloud (y=282); idx===1 hangs from underside of peeking N+2 cloud (y=20)
      const anchorY = idx === 0 ? 284 : 22;
      (activeFloors[fNum] || []).forEach((slot, i) => {
        const sx = 278 + i * 66;
        const isHov = STATE.hoverSlot && STATE.hoverSlot.key === `c_${fNum}_${i}`;
        const sc = isHov ? 1.08 : 1.0;
        const isMoveSrc = STATE.movingDecor && STATE.movingDecor.fNum === fNum && STATE.movingDecor.idx === i;
        if (slot.decor) {
          drawVineStem(sx, anchorY, i * 0.65 + fNum, isMoveSrc ? 0.45 : 1);
          drawHangingDecor(slot.decor, sx, anchorY + 4, i * 0.65 + fNum, isMoveSrc ? 0.45 : 1, sc);
        } else if (STATE.movingDecor) {
          drawVineStem(sx, anchorY, i * 0.65, isHov ? 0.9 : 0.32);
          drawHangingDecor(STATE.movingDecor.decorId, sx, anchorY + 4, i * 0.65, isHov ? 0.9 : 0.35, sc);
        } else if (STATE.selectedTool && STATE.selectedTool.type === "decor") {
          drawVineStem(sx, anchorY, i * 0.65, isHov ? 0.85 : 0.32);
          drawHangingDecor(STATE.selectedTool.id, sx, anchorY + 4, i * 0.65, isHov ? 0.88 : 0.35, sc);
        }
      });
    });

    // Step 1: Draw wide cloud platforms with 9 sculpted 3D concave pockets OVER the top attachment point of hanging decors
    pair.forEach((fNum, idx) => {
      const baseY = idx === 0 ? 430 : 228;
      const isPink = fNum === 20, locked = !cloudUnlocked(fNum);
      drawSprite(isPink ? "cloud_floor_pink" : "cloud_floor", 476, baseY + 28, 764, 86, locked ? 0.55 : 1);
      if(rainbowBonus(fNum)){const im=IMAGES.cloud_floor;if(im?.naturalWidth){ctx.save();ctx.globalAlpha=.45;ctx.filter=`hue-rotate(${Math.floor(t*15)%360}deg) saturate(1.8)`;drawSprite("cloud_floor_pink",476,baseY+28,764,86,.48);ctx.restore();}}
      drawCloudPockets(baseY, isPink, locked);
    });

    // Peeking 3rd cloud floor (N+2) at the VERY TOP edge (drawn BEFORE its underside vine!)
    if (STATE.floorBottom < 19) {
      const nextIsPink = (STATE.floorBottom + 2) === 20;
      drawSprite(nextIsPink ? "cloud_floor_pink" : "cloud_floor", 476, 4, 764, 58, 0.96);
    }

    // Step 1b: Authentic organic Zing Me creeping vine with curly tendrils weaving along EVERY cloud floor (both bottom & upper rows, lowered slightly below pots!)
    pair.forEach((fNum, idx) => {
      const baseY = idx === 0 ? 430 : 228;
      const locked = !cloudUnlocked(fNum);
      // Lowered slightly from baseY+38 (266) to baseY+49 (277 / 479) so vine clears pot bases cleanly while staying snugly along the lower cloud edge
      drawSprite("cloud_vine_garland", 528, baseY + 49, 686, 62, locked ? 0.55 : 0.98);
    });
    if (STATE.floorBottom < 19) {
      drawSprite("cloud_vine_garland", 528, 22, 686, 62, 0.96);
    }

    // Subtle altitude sky glow shift as you climb higher toward Floor 20
    if (STATE.floorBottom > 1) {
      ctx.save();
      ctx.fillStyle = `rgba(110, 165, 255, ${Math.min(0.24, (STATE.floorBottom - 1) * 0.013)})`;
      ctx.fillRect(0, 0, VW, VH);
      ctx.restore();
    }
    // Step 2: Draw seamless overlapped snowy beanstalk (80px feathered overlap = ZERO horizontal cut line!)
    const beanShift = ((STATE.floorBottom - 1) * 54) % 210;
    if (STATE.floorBottom < 19) {
      for (let by = -180 + beanShift; by < 720; by += 210) {
        drawSprite("bean_mid", 156, by, 112, 295);
      }
    } else if (STATE.floorBottom === 19) {
      // Seamless overlapped beanstalk trunk + feathered tip tucked cleanly into Floor 20 cloud cuff
      drawSprite("bean_mid", 156, 565, 112, 295);
      drawSprite("bean_mid", 156, 355, 112, 325);
      drawSprite("bean_tip", 156, 174, 114, 152);
      drawSprite("sign_cloud", 118, 178, 52, 46);
    } else {
      // Floor 20 peak view (1:1 image_61dcbd.jpg): beanstalk joins seamlessly right behind Floor 20 cloud at baseY=430!
      drawSprite("bean_mid", 156, 545, 112, 330);
      drawSprite("bean_tip", 156, 376, 114, 152);
      drawSprite("sign_cloud", 118, 380, 52, 46);
    }

    // Step 3: Soft front cloud-wrap cuff hugging the front-bottom of the beanstalk at each floor (1:1 image_f6d16a.png!)
    pair.forEach((fNum, idx) => {
      const baseY = idx === 0 ? 430 : 228;
      const isPink = fNum === 20, locked = !cloudUnlocked(fNum);
      if (!locked) {
        ctx.save();
        const cg = cachedGradient(`cloud-cuff:${baseY}:${isPink ? 1 : 0}`, () => {
          const gradient = ctx.createRadialGradient(168, baseY + 34, 8, 168, baseY + 38, 66);
          gradient.addColorStop(0, isPink ? "rgba(255, 232, 248, 0.92)" : "rgba(255, 255, 255, 0.94)");
          gradient.addColorStop(0.65, isPink ? "rgba(246, 204, 238, 0.72)" : "rgba(218, 242, 255, 0.75)");
          gradient.addColorStop(1, "rgba(218, 242, 255, 0)");
          return gradient;
        });
        ctx.fillStyle = cg;
        ctx.beginPath(); ctx.ellipse(174, baseY + 36, 66, 24, -0.05, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
    });

    // Live Flying & Perching Bird Flock: real wing-flapping in flight, perching on clouds near pots/beanstalk, & swooping for bugs!
    const perchSpots = STATE.floorBottom >= 20 ? PERCH_SPOTS_PEAK : PERCH_SPOTS_LOW;
    const bugTargets = [];
    pair.forEach((fn, idx) => {
      const bY = idx === 0 ? 430 : 228;
      (activeFloors[fn] || []).forEach((sl, si) => { if (sl.seed && sl.bug) bugTargets.push({ sl, x: 278 + si * 66, y: bY - 44 }); });
    });
    // Distinct bird flock per floor height so climbing floors shows new birds & perches!
    const bandKey = STATE.floorBottom;
    if (!STATE.floorBirds[bandKey]) {
      const templates = [
        { sprite: "bird_yellow_perch", flyFrames: ["bf_y_0","bf_y_1","bf_y_2","bf_y_1"], w: 36, h: 34 },
        { sprite: "bird_blue",         flyFrames: ["bf_b_0","bf_b_1","bf_b_2","bf_b_1"], w: 36, h: 34 },
        { sprite: "bird_red",          flyFrames: ["bf_r_0","bf_r_1","bf_r_2","bf_r_1"], w: 38, h: 36 },
        { sprite: "bird_purple_perch", flyFrames: ["bf_p_0","bf_p_1","bf_p_2","bf_p_1"], w: 36, h: 34 },
        { sprite: "bird_green_perch",  flyFrames: ["bf_g_0","bf_g_1","bf_g_2","bf_g_1"], w: 36, h: 34 }
      ];
      const count = 3 + (bandKey % 2);
      STATE.floorBirds[bandKey] = Array.from({ length: count }, (_, idx) => {
        const tpl = templates[(bandKey * 2 + idx) % templates.length];
        const sp = perchSpots[(bandKey * 3 + idx * 4) % perchSpots.length];
        const sp2 = perchSpots[(bandKey * 5 + idx * 3 + 2) % perchSpots.length];
        return {
          ...tpl,
          x: sp.x, y: sp.y, tx: sp2.x, ty: sp2.y,
          vx: sp2.x >= sp.x ? 1 : -1,
          mode: idx % 2 === 0 ? "perch" : "fly",
          timer: 1.5 + idx * 1.4, ph: bandKey + idx * 1.3, target: null
        };
      });
      // Majestic Royal White Peacock: flies gracefully across cloud skies AND lands/perches on clouds like other birds!
      if (bandKey >= 16 || bandKey % 3 === 1) {
        const startLeft = (bandKey % 2 === 0);
        const cloudPerches = perchSpots.filter(p => p.x >= 240);
        const targetPerch = cloudPerches[(bandKey * 2) % cloudPerches.length] || perchSpots[0];
        STATE.floorBirds[bandKey].push({
          isPeacock: true,
          sprite: "pet_peacock", flyFrames: ["pf_0","pf_1","pf_2","pf_1"],
          w: 96, h: 72, perchW: 66, perchH: 74,
          x: startLeft ? 210 : 790, y: 148,
          tx: targetPerch.x, ty: targetPerch.y - 16,
          vx: startLeft ? 1 : -1,
          mode: "fly", timer: 0, ph: bandKey * 0.9 + 0.5, target: null
        });
      }
    }
    STATE.floorBirds[bandKey].forEach((b, bi) => {
      if (b.target && (!b.target.sl.bug || !b.target.sl.seed)) { b.target = null; b.mode = "fly"; }
      if (!STATE.visitingFriend && !b.target && bugTargets.length > 0 && bi % 2 === 0) {
        b.target = bugTargets[bi % bugTargets.length];
        b.mode = "hunt";
      }
      let isFlying = (b.mode === "fly" || b.mode === "hunt");
      if (b.mode === "hunt" && b.target) {
        const dx = b.target.x - b.x, dy = b.target.y - b.y, dist = Math.hypot(dx, dy);
        if (dist < 18) {
          if(!STATE.visitingFriend)catchBugOnSlot(b.target.sl,b.target.x,b.target.y);
          b.target = null;
          const pool = b.isPeacock ? perchSpots.filter(p => p.x >= 240) : perchSpots;
          const sp = pool[Math.floor(Math.random() * pool.length)] || perchSpots[0];
          b.tx = sp.x; b.ty = b.isPeacock ? (sp.y - 16) : sp.y; b.mode = "fly";
        } else {
          b.vx = dx >= 0 ? 1 : -1;
          b.x += (dx / dist) * 145 * dt;
          b.y += (dy / dist) * 145 * dt;
        }
      } else if (b.mode === "perch") {
        b.timer -= dt;
        if (b.timer <= 0) {
          const pool = b.isPeacock ? perchSpots.filter(p => p.x >= 240) : perchSpots;
          const sp = pool[Math.floor(Math.random() * pool.length)] || perchSpots[0];
          b.tx = sp.x; b.ty = b.isPeacock ? (sp.y - 16) : sp.y; b.mode = "fly";
        }
      } else {
        const dx = b.tx - b.x, dy = b.ty - b.y, dist = Math.hypot(dx, dy);
        if (dist < 10) {
          b.x = b.tx; b.y = b.ty; b.mode = "perch";
          b.timer = b.isPeacock ? (3.2 + Math.random() * 3.5) : (2.8 + Math.random() * 4.2);
          isFlying = false;
        } else {
          const speed = b.isPeacock ? 66 : (78 + (bi % 3) * 14);
          b.vx = dx >= 0 ? 1 : -1;
          b.x += (dx / dist) * speed * dt;
          b.y += (dy / dist) * speed * dt;
        }
      }
      const flapRate = b.isPeacock ? 6.0 : 11;
      const fIdx = Math.floor(t * flapRate + b.ph * 2) % 4;
      const spKey = (isFlying && b.flyFrames) ? b.flyFrames[fIdx] : b.sprite;
      const bImg = IMAGES[spKey] || IMAGES[b.sprite];
      if (imageReady(bImg)) {
        ctx.save();
        const hopY = b.isPeacock
          ? (isFlying ? (Math.sin(t * 6.0 + b.ph * 2) * 4.0 + Math.sin(t * 1.9 + b.ph) * 5.2) : Math.sin(t * 2.4 + b.ph) * 1.2)
          : (isFlying ? Math.sin(t * 11 + b.ph * 2) * 3.2 : -Math.abs(Math.sin(t * 3.2 + b.ph)) * 2.0);
        // Subtle iridescent stardust sparkles trailing from the peacock's flowing tail while soaring
        if (b.isPeacock && isFlying) {
          const trailCount = ambientParticleCount(3, currentAmbientDensity());
          for (let si = 0; si < trailCount; si++) {
            const spPhase = (t * 2.4 + si * 0.35 + b.ph) % 1;
            const sx = b.x - b.vx * (32 + spPhase * 46);
            const sy = b.y + hopY + 14 + Math.sin(t * 4 + si * 2) * 7 + spPhase * 8;
            ctx.globalAlpha = (1 - spPhase) * 0.72;
            ctx.fillStyle = si % 2 === 0 ? "#8cf7ff" : "#ffe97a";
            ctx.beginPath();
            ctx.arc(sx, sy, 2.2 * (1 - spPhase * 0.5), 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.globalAlpha = 1;
        }
        const dw = (!isFlying && b.perchW) ? b.perchW : b.w;
        const dh = (!isFlying && b.perchH) ? b.perchH : b.h;
        ctx.translate(b.x, b.y + hopY);
        if (b.vx < 0) ctx.scale(-1, 1);
        if (b.isPeacock && isFlying) ctx.rotate(Math.sin(t * 2.1 + b.ph) * 0.055);
        ctx.drawImage(bImg, -dw/2, -dh/2, dw, dh);
        ctx.restore();
      }
    });

    pair.forEach((fNum, idx) => {
      const baseY = idx === 0 ? 430 : 228;
      const isPink = fNum === 20, locked = !cloudUnlocked(fNum);

      ctx.save();
      ctx.fillStyle = "#fff"; ctx.strokeStyle = "#17548a"; ctx.lineWidth = 4;
      ctx.font = `900 19px ${FONT_FAM}`; ctx.textAlign = "center";
      ctx.strokeText(String(fNum), 130, baseY + 32); ctx.fillText(String(fNum), 130, baseY + 32);
      if(rainbowBonus(fNum)){ctx.font=`800 10px ${FONT_FAM}`;ctx.fillStyle="#f8a8ff";ctx.strokeText(`Ngũ Sắc ${STATE.cloudProgress.rainbow}`,130,baseY+48);ctx.fillText(`Ngũ Sắc ${STATE.cloudProgress.rainbow}`,130,baseY+48);}
      if (!locked) {
        ctx.font = `800 10.5px ${FONT_FAM}`; ctx.lineWidth = 2.5;
        const pet=activeMonkeys[fNum];
        const bonus=pet?.petId && nowMs<pet.fedUntil ? (GUARDIAN_PETS[pet.petId]?.expBonus||0) : 0;
        if(bonus){ctx.strokeText(`+${bonus}% ★`,215,baseY+46);ctx.fillStyle="#ffe96b";ctx.fillText(`+${bonus}% ★`,215,baseY+46);}
      }
      ctx.restore();

      if (locked) {
        drawSprite("cloud_lock", 505, baseY - 8, 84, 94);
        ctx.save();
        ctx.fillStyle = "#fff"; ctx.strokeStyle = "#163f7a"; ctx.lineWidth = 3;
        ctx.font = `800 13px ${FONT_FAM}`; ctx.textAlign = "center";
        ctx.strokeText(`Mở tầng ${fNum} · Cấp ${floorRequired(fNum)}`, 505, baseY + 38);
        ctx.fillText(`Mở tầng ${fNum} · Cấp ${floorRequired(fNum)}`, 505, baseY + 38);
        ctx.restore(); return;
      }

      // Guardian Pet slot perched on beanstalk leaf on the left of each cloud floor (can place & store freely!)
      const mk = activeMonkeys[fNum];
      if (mk && mk.petId) {
        if (mk.eatAnim > 0) mk.eatAnim = Math.max(0, mk.eatAnim - dt);
        const petDef = GUARDIAN_PETS[mk.petId] || GUARDIAN_PETS.pet_monkey;
        const isHungry = nowMs >= (mk.fedUntil || 0);
        const mx = 194, my = baseY + 8 - (mk.eatAnim > 0 ? Math.abs(Math.sin(t * 16)) * 7 : Math.sin(t * 2.4 + fNum) * 1.2);
        const petSprite = isHungry ? (petDef.hungrySprite || petDef.sprite) : petDef.sprite;
                if (STATE.selectedTool && STATE.selectedTool.type === "pet" && !STATE.visitingFriend) {
          drawSprite("vfx_ring", mx, baseY + 22, 62, 24, 0.72 + Math.sin(t * 5) * 0.2);
        }
        drawSprite(petSprite, mx, my, 56, 54);
        if (isHungry) {
          // Iconic white thought bubble with Banana inside!
          const by = my - 38 + Math.sin(t * 3.4 + fNum) * 2;
          ctx.save();
          ctx.fillStyle = "#ffffff";
          ctx.strokeStyle = "#3a6ea5";
          ctx.lineWidth = 1.8;
          ctx.beginPath(); ctx.ellipse(mx + 2, by, 18, 13, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.beginPath(); ctx.arc(mx - 4, by + 13, 3.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.restore();
          drawSprite("item_banana", mx + 2, by, 24, 18);
        } else {
          // Happy fed aura badge showing exact pet EXP bonus
          ctx.save();
          ctx.font = `900 11px ${FONT_FAM}`; ctx.textAlign = "center";
          ctx.strokeStyle = "#14532d"; ctx.lineWidth = 2.6;
          ctx.strokeText(`+${petDef.expBonus}% EXP`, mx + 2, my - 28);
          ctx.fillStyle = "#8cff5c";
          ctx.fillText(`+${petDef.expBonus}% EXP`, mx + 2, my - 28);
          ctx.restore();
        }
      } else if (!STATE.visitingFriend && STATE.selectedTool && STATE.selectedTool.type === "pet") {
        // Highlight empty pet spot when holding a guardian pet from tab Sâu bọ & Chăm sóc!
        const mx = 194, my = baseY + 14;
        drawSprite("vfx_ring", mx, my + 8, 66, 26, 0.85 + Math.sin(t * 6) * 0.15);
        ctx.save();
        ctx.font = `800 10px ${FONT_FAM}`; ctx.textAlign = "center";
        ctx.strokeStyle = "#14532d"; ctx.lineWidth = 2.6;
        ctx.strokeText("Đặt thú", mx, my - 2);
        ctx.fillStyle = "#d9ff7a";
        ctx.fillText("Đặt thú", mx, my - 2);
        ctx.restore();
      }

      (activeFloors[fNum] || []).forEach((slot, i) => {
        const sx = 278 + i * 66;
        const isHov = STATE.hoverSlot && STATE.hoverSlot.key === `c_${fNum}_${i}`;
        const sc = isHov ? 1.14 : 1.0;
        const lift = isHov ? -5 : 0;
        if (isHov) drawSprite("vfx_ring", sx, baseY + 12, 76, 30, 0.9);


        if (slot.pot) {
          drawAnimatedPot(slot.pot, sx, baseY + 10 + lift, 52 * sc, 50 * sc, t, fNum * 9 + i);
        } else {
          drawSprite("vfx_ring", sx, baseY + 18, 42 * sc, 16 * sc, 0.65);
        }
        if (slot.seed) {
          const prog = getGrowthProgress(slot);
          if (prog < 0.45) drawRootedPlant("flw_sprout", slot.pot, sx, baseY + 10 + lift, 52 * sc, 50 * sc, sx, baseY - 14 + lift, 30 * sc, 30 * sc);
          else if (prog < 1) drawRootedPlant("flw_bud", slot.pot, sx, baseY + 10 + lift, 52 * sc, 50 * sc, sx, baseY - 24 + lift, 40 * sc, 46 * sc, t, fNum * 2.1 + i * 0.8, 0.48, 0.065);
          else {
            drawRootedPlant(SEEDS[slot.seed].sprite, slot.pot, sx, baseY + 10 + lift, 52 * sc, 50 * sc, sx, baseY - 32 + lift, 58 * sc, 64 * sc, t, fNum * 2.1 + i * 0.8, 0.56, 0.105);
            drawSprite("ico_sickle_harvest", sx + 13, baseY - 62 + lift + Math.sin(t * 4.2 + i) * 2.6, 24 * sc, 24 * sc);
          }
          if (!slot.watered && prog < 1) {
            // Subtle thirsty blue droplet indicator so player knows watering boosts speed!
            const dy = baseY - 36 + lift + Math.sin(t * 4 + i) * 2.5;
            ctx.save();
            ctx.fillStyle = "#38bdf8"; ctx.strokeStyle = "#075985"; ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.moveTo(sx - 18, dy - 6);
            ctx.quadraticCurveTo(sx - 12, dy + 2, sx - 18, dy + 6);
            ctx.quadraticCurveTo(sx - 24, dy + 2, sx - 18, dy - 6);
            ctx.fill(); ctx.stroke();
            ctx.restore();
          }
          if (slot.bug) {
            const bx = sx + Math.sin(t * 4.2 + i * 1.3) * 11;
            const by = baseY - 44 + lift + Math.cos(t * 3.4 + i) * 3;
            drawSprite(slot.bug, bx, by, 28 * sc, 24 * sc);
          }
        }
      });
    });
  }

  // ===== MAP 3: VƯƠNG QUỐC TRÊN MÂY (1:1 image_a1ddc1.jpg — 4 Ngôi Sao + 18 Chậu Rau Củ + Nàng Tiên Ăn Kẹo) =====
  if (STATE.map === "twilight") {
    const nowMs = Date.now();
    // 0) Draw 1:1 Cổng Thời Gian (top-left) & Lâu Đài Hoàng Kim (top-right) high in the sky, well above the pots!
    const pFloat = Math.sin(t * 1.5) * 2.4;
    ctx.save();
    ctx.translate(188, 66 + pFloat);
    const pg = cachedGradient("twilight-portal-glow", () => {
      const gradient = ctx.createRadialGradient(0, 0, 6, 0, 0, 54);
      gradient.addColorStop(0, "rgba(255, 145, 255, 0.34)");
      gradient.addColorStop(1, "rgba(255, 145, 255, 0)");
      return gradient;
    });
    ctx.fillStyle = pg;
    ctx.beginPath(); ctx.arc(0, 0, 54, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    drawSprite("tw_portal", 186, 72 + pFloat, 120, 112, 1.0);

    const cFloat = Math.sin(t * 1.15 + 1.1) * 2.2;
    ctx.save();
    ctx.translate(812, 92 + cFloat);
    const cg = cachedGradient("twilight-castle-glow", () => {
      const gradient = ctx.createRadialGradient(0, 0, 12, 0, 0, 98);
      gradient.addColorStop(0, "rgba(255, 232, 130, 0.38)");
      gradient.addColorStop(0.55, "rgba(255, 200, 110, 0.16)");
      gradient.addColorStop(1, "rgba(255, 200, 110, 0)");
      return gradient;
    });
    ctx.fillStyle = cg;
    ctx.beginPath(); ctx.arc(0, 0, 98, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    drawSprite("tw_golden_castle", 812, 84 + cFloat, 176, 172, 1.0);

    // 1) Draw 4 Delicate Sparkling Interactive Constellation Stars at top sky (smaller, 1:1 original)
    STATE.kingdomStars.forEach((st, idx) => {
      const pulse = 0.78 + 0.22 * Math.sin(t * 3.8 + idx * 1.35);
      const isHov = STATE.hoverStarIdx === idx;
      const rOuter = (isHov ? 12.8 : 10.4) * (0.94 + 0.07 * pulse);
      const rInner = rOuter * 0.46;
      ctx.save();
      ctx.translate(st.x, st.y + Math.sin(t * 2.2 + idx) * 1.6);
      // Shimmering halo
      const haloR = st.active ? 22 * pulse : 16 * pulse;
      const gHalo = ctx.createRadialGradient(0, 0, 3, 0, 0, haloR);
      if (st.active) {
        gHalo.addColorStop(0, "rgba(255, 252, 185, 0.92)");
        gHalo.addColorStop(0.45, "rgba(255, 224, 92, 0.48)");
        gHalo.addColorStop(1, "rgba(255, 210, 60, 0)");
      } else {
        gHalo.addColorStop(0, "rgba(255, 248, 200, 0.65)");
        gHalo.addColorStop(0.5, "rgba(200, 215, 255, 0.22)");
        gHalo.addColorStop(1, "rgba(200, 215, 255, 0)");
      }
      ctx.fillStyle = gHalo;
      ctx.beginPath(); ctx.arc(0, 0, haloR, 0, Math.PI * 2); ctx.fill();

      // Rotating 4-point twinkle rays
      ctx.save();
      ctx.rotate(t * (st.active ? 0.9 : 0.4) + idx);
      ctx.fillStyle = st.active ? `rgba(255,255,215,${0.55 + 0.4 * pulse})` : `rgba(255,255,230,${0.32 + 0.3 * pulse})`;
      for (let ray = 0; ray < 4; ray++) {
        ctx.rotate(Math.PI / 2);
        ctx.beginPath();
        ctx.moveTo(0, -rOuter * 1.45);
        ctx.lineTo(1.7, 0);
        ctx.lineTo(0, rOuter * 1.35);
        ctx.lineTo(-1.7, 0);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      // 5-point glossy golden star body
      ctx.beginPath();
      for (let p = 0; p < 10; p++) {
        const rad = p % 2 === 0 ? rOuter : rInner;
        const ang = -Math.PI / 2 + (p * Math.PI) / 5;
        const px = Math.cos(ang) * rad, py = Math.sin(ang) * rad;
        if (p === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath();
      const sGrad = ctx.createLinearGradient(0, -rOuter, 0, rOuter);
      if (st.active) {
        sGrad.addColorStop(0, "#ffffff");
        sGrad.addColorStop(0.35, "#fff280");
        sGrad.addColorStop(1, "#f7b519");
      } else {
        sGrad.addColorStop(0, "#fffdf0");
        sGrad.addColorStop(0.5, "#f5e394");
        sGrad.addColorStop(1, "#c7ab56");
      }
      ctx.fillStyle = sGrad;
      ctx.fill();
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = st.active ? "#d48400" : "#8f7a44";
      ctx.stroke();

      // Tiny orbiting sparkle dots
      for (let d = 0; d < 2; d++) {
        const da = t * 2.8 + idx * 2 + d * Math.PI;
        const dx = Math.cos(da) * (rOuter + 6);
        const dy = Math.sin(da) * (rOuter + 4);
        ctx.fillStyle = "#ffffff";
        ctx.beginPath(); ctx.arc(dx, dy, 1.25 + 0.55 * Math.sin(t * 7 + d), 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    });

    // 2) Draw 18 Staggered Cloud-Puff Slots with Custom Pots & Vegetables
    STATE.twilightSlots.forEach((s, i) => {
      // Soft glowing mini cloud puff base
      drawSprite("cloud_pot_single", s.x, s.y + 18, 72, 42);
      // Customizable pot (any pot the user likes!)
      if (s.pot && POTS[s.pot]) {
        drawAnimatedPot(s.pot, s.x, s.y + 2, 52, 50, t, i);
      } else {
        // Empty cloud puff highlight when hovering with a pot
        const isHov = STATE.hoverSlot && STATE.hoverSlot.key === `tw_${i}`;
        ctx.save();
        ctx.strokeStyle = isHov ? "rgba(255, 240, 120, 0.9)" : "rgba(255, 255, 255, 0.35)";
        ctx.lineWidth = 1.6;
        ctx.setLineDash([4, 3]);
        ctx.beginPath(); ctx.ellipse(s.x, s.y + 8, 22, 11, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
      }
      // Vegetable crop growing in pot
      if (s.seed && SEEDS[s.seed]) {
        const prog = getGrowthProgress(s), bob = Math.sin(t * 3 + i) * 1.8;
        if (prog < 0.5) drawRootedPlant("flw_sprout", s.pot, s.x, s.y + 2, 52, 50, s.x, s.y - 16, 26, 26);
        else if (prog < 1) drawRootedPlant("flw_bud", s.pot, s.x, s.y + 2, 52, 50, s.x, s.y - 24, 34, 40, t, i * 0.9, 0.48, 0.065);
        else {
          drawRootedPlant(SEEDS[s.seed].sprite, s.pot, s.x, s.y + 2, 52, 50, s.x, s.y - 26, 46, 50, t, i * 0.9, 0.54, 0.095);
          drawSprite("ico_sickle_harvest", s.x + 15, s.y - 54 + bob, 20, 20);
        }
      }
    });

    // 3) Live fluttering butterflies over Twilight crops
    STATE.butterflies.forEach(bf => {
      if (!bf.alive) return;
      bf.x = bf.baseX + Math.sin(t * 2.1 + bf.ph) * 28;
      bf.y = bf.baseY + Math.cos(t * 2.7 + bf.ph) * 16;
      const flap = 0.78 + 0.25 * Math.abs(Math.sin(t * 12 + bf.ph));
      drawSprite(bf.sprite, bf.x, bf.y, 32 * flap, 32);
    });

    // 4) Authentic Hungry / Happy Kingdom Fairy (1:1 image_a1e5c0.png)
    const kf = STATE.kingdomFairy;
    const fairyFed = nowMs < kf.fedUntil;
    if (kf.eatAnim > 0) kf.eatAnim = Math.max(0, kf.eatAnim - 0.025);
    let fx, fy, fFlip = 1;
    if (fairyFed) {
      // Energetic flying patrol + auto-catch butterflies every 3.5s!
      const patrolX = 520 + Math.sin(t * 0.9) * 245;
      const patrolY = 235 + Math.cos(t * 1.5) * 58;
      kf.x += (patrolX - kf.x) * 0.08;
      kf.y += (patrolY - kf.y) * 0.08;
      fx = kf.x; fy = kf.y;
      fFlip = Math.cos(t * 0.9) < 0 ? 1 : -1;
      if (nowMs - kf.lastAutoCatch > 3500) {
        const aliveBf = STATE.butterflies.find(b => b.alive);
        if (aliveBf && STATE.netEnergy>0) {
          kf.lastAutoCatch = nowMs;
          catchButterfly(aliveBf);
          
        }
      }
    } else {
      // Hungry idle on the right side (exact position from image_a1ddc1.jpg)
      kf.x += (876 - kf.x) * 0.1;
      kf.y += (294 - kf.y) * 0.1;
      fx = kf.x; fy = kf.y;
      fFlip = 1;
    }

    ctx.save();
    ctx.translate(fx, fy + Math.sin(t * (fairyFed ? 5.2 : 2.6)) * (fairyFed ? 4.5 : 2.5));
    // Soft fairy glow
    const fGlow = cachedGradient(`fairy-glow:${fairyFed ? 1 : 0}`, () => {
      const gradient = ctx.createRadialGradient(0, 0, 6, 0, 0, fairyFed ? 54 : 38);
      gradient.addColorStop(0, fairyFed ? "rgba(255, 210, 255, 0.62)" : "rgba(215, 195, 255, 0.34)");
      gradient.addColorStop(1, "rgba(210, 140, 255, 0)");
      return gradient;
    });
    ctx.fillStyle = fGlow;
    ctx.beginPath(); ctx.arc(0, 0, fairyFed ? 54 : 38, 0, Math.PI * 2); ctx.fill();
    ctx.save();
    ctx.scale(fFlip * (1 + kf.eatAnim * 0.14), 1 + kf.eatAnim * 0.14);
    drawSprite(fairyFed ? "char_fairy_happy" : "char_fairy_hungry", 0, 0, 74, 80);
    ctx.restore();

    if (!fairyFed) {
      // Classic white thought bubble with Green Swirl Lollipop (1:1 image_a1e5c0.png!)
      const bY = -56 + Math.sin(t * 3.4) * 2.5;
      ctx.save();
      ctx.fillStyle = "#ffffff";
      ctx.strokeStyle = "#525866";
      ctx.lineWidth = 2;
      // Small trailing dot
      ctx.beginPath(); ctx.arc(-10, bY + 18, 4.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Main oval thought bubble
      ctx.beginPath(); ctx.ellipse(6, bY, 21, 16, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      drawSprite("item_lollipop", 6, bY, 25, 25);
      ctx.restore();
    } else {
      // Remaining active seconds badge under happy fairy
      const secLeft = Math.max(1, Math.ceil((kf.fedUntil - nowMs) / 1000));
      ctx.save();
      ctx.fillStyle = "rgba(38, 16, 62, 0.78)";
      ctx.strokeStyle = "#f2a6ff";
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.roundRect(-30, 38, 60, 16, 8); ctx.fill(); ctx.stroke();
      ctx.font = "800 10px 'Be Vietnam Pro', sans-serif";
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillStyle = "#ffe875";
      ctx.fillText(`+20% • ${secLeft}s`, 0, 46.5);
      ctx.restore();
    }
    ctx.restore();

    // 5) Draw Dark Translucent Star Tooltip when hovering over any of the 4 Stars (1:1 image_a1ddc1.jpg)
    if (STATE.hoverStarIdx >= 0 && STATE.kingdomStars[STATE.hoverStarIdx]) {
      const st = STATE.kingdomStars[STATE.hoverStarIdx];
      const tw = 224, th = 104;
      const tx = Math.min(972 - tw - 14, Math.max(14, st.x + 16));
      const ty = st.y + 18;
      ctx.save();
      ctx.fillStyle = "rgba(20, 28, 44, 0.86)";
      ctx.strokeStyle = "rgba(170, 210, 255, 0.55)";
      ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.roundRect(tx, ty, tw, th, 8); ctx.fill(); ctx.stroke();

      ctx.textAlign = "left"; ctx.textBaseline = "top";
      ctx.font = "800 13px 'Be Vietnam Pro', sans-serif";
      ctx.fillStyle = "#8fd4ff";
      ctx.fillText(st.name, tx + 11, ty + 9);

      ctx.font = "700 11.5px 'Be Vietnam Pro', sans-serif";
      ctx.fillStyle = "#ffe854";
      ctx.fillText(`Cấp ${st.level}: `, tx + 11, ty + 30);
      const lvW = ctx.measureText(`Cấp ${st.level}: `).width;
      ctx.fillStyle = "#7cf5ff";
      ctx.fillText(st.bonusText, tx + 11 + lvW, ty + 30, tw - 22 - lvW);

      ctx.fillStyle = "#e6edf8";
      ctx.fillText("Cấp tiếp theo: ", tx + 11, ty + 52);
      const nxtW = ctx.measureText("Cấp tiếp theo: ").width;
      ctx.fillStyle = "#9eff75";
      ctx.fillText(st.nextText, tx + 11 + nxtW, ty + 52, tw - 22 - nxtW);

      ctx.font = "700 11.5px 'Be Vietnam Pro', sans-serif";
      ctx.fillStyle = st.active ? "#7dff6b" : "#d0d8e6";
      ctx.fillText(st.active ? "Đang kích hoạt (Nhấp quản lý)" : "Chưa kích hoạt (Nhấp quản lý)", tx + 11, ty + 78);
      ctx.restore();
    }
  }

  // ===== MAP 4: ĐẤU TRƯỜNG LÂU ĐÀI =====
  if (STATE.map === "arena") {
    // Upgraded HD Sapphire-Flame Magic Crystal hovering above the central Star Rune
    const crX = 508, crBaseY = 354, crY = crBaseY + Math.sin(t * 2.4) * 5.0;
    const shimmerX = 0.90 + 0.10 * Math.cos(t * 2.0);
    ctx.save();
    const starGlow = ctx.createRadialGradient(crX, 400, 4, crX, 400, 50);
    starGlow.addColorStop(0, `rgba(255, 220, 105, ${0.46 + 0.16 * Math.sin(t * 3.2)})`);
    starGlow.addColorStop(0.55, "rgba(90, 210, 255, 0.24)");
    starGlow.addColorStop(1, "rgba(90, 210, 255, 0)");
    ctx.fillStyle = starGlow;
    ctx.beginPath(); ctx.ellipse(crX, 400, 50, 21, 0, 0, Math.PI * 2); ctx.fill();
    ctx.translate(crX, crY);
    ctx.scale(shimmerX, 1);
    const crAura = ctx.createRadialGradient(0, 6, 4, 0, 6, 36);
    crAura.addColorStop(0, `rgba(255, 195, 80, ${0.48 + 0.14 * Math.sin(t * 4.2)})`);
    crAura.addColorStop(0.55, "rgba(90, 215, 255, 0.26)");
    crAura.addColorStop(1, "rgba(90, 215, 255, 0)");
    ctx.fillStyle = crAura;
    ctx.beginPath(); ctx.arc(0, 6, 36, 0, Math.PI * 2); ctx.fill();
    drawSprite("arena_crystal", 0, 0, 40, 76);
    ctx.restore();
    for (let si = 0; si < 4; si++) {
      const ang = t * 2.4 + si * (Math.PI / 2);
      const sx = crX + Math.cos(ang) * 24;
      const sy = crY + Math.sin(ang) * 11 - 2;
      const sr = 2.0 + Math.sin(t * 5 + si) * 0.9;
      ctx.save();
      ctx.fillStyle = si % 2 === 0 ? "rgba(255, 240, 150, 0.9)" : "rgba(145, 235, 255, 0.9)";
      ctx.beginPath(); ctx.arc(sx, sy, Math.max(0.8, sr), 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    const drawUnit = (u, isEnemy) => {
      if (u.hp <= 0) return;
      const isHov = STATE.hoverWarrior && STATE.hoverWarrior.unit === u;
      const idle = Math.sin(t * 4 + u.x) * 2, lx = isEnemy ? -u.lunge * 32 : u.lunge * 32;
      const uw = u.id === "war_carrot" ? 48 : (isEnemy ? 56 : 58);
      const uh = u.id === "war_carrot" ? 66 : (isEnemy ? 64 : 66);
      if (isHov) {
        ctx.save();
        const hg = ctx.createRadialGradient(u.x + lx, u.y + 22, 4, u.x + lx, u.y + 22, 34);
        hg.addColorStop(0, "rgba(255, 240, 120, 0.65)");
        hg.addColorStop(1, "rgba(255, 240, 120, 0)");
        ctx.fillStyle = hg;
        ctx.beginPath(); ctx.ellipse(u.x + lx, u.y + 22, 34, 14, 0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
      ctx.save();
      syncCanvasSmoothing();
      drawSprite(u.id, u.x + lx, u.y + idle, uw, uh);
      drawSprite(u.orb, u.x + lx, u.y - (uh * 0.5 + 8) + Math.sin(t * 5 + u.y) * 3, 21, 21);
      ctx.restore();
      if (STATE.battle && STATE.battle.running) {
        const bw = 42, bh = 5;
        ctx.fillStyle = "rgba(0,0,0,0.68)"; ctx.fillRect(u.x + lx - bw / 2, u.y + 32, bw, bh);
        ctx.fillStyle = isEnemy ? "#ff4d4d" : "#59eb34";
        ctx.fillRect(u.x + lx - bw / 2 + 1, u.y + 33, (bw - 2) * (u.hp / u.maxHp), bh - 2);
      }
    };
    STATE.battle.allies.forEach(a => drawUnit(a, false));
    STATE.battle.enemies.forEach(e => drawUnit(e, true));

    // Classic 1:1 Zing Me Warrior Hover Tooltip Popup (matching image_a2c720.jpg)
    if (STATE.hoverWarrior && STATE.hoverWarrior.unit && STATE.hoverWarrior.unit.hp > 0) {
      const { unit: u, isEnemy } = STATE.hoverWarrior;
      const lvl = u.lvl || (isEnemy ? 12 : 2);
      const gearSum = u.gear ? Object.values(u.gear).reduce((a, b) => a + b, 0) : 0;
      const bonusHp = isEnemy ? 0 : gearSum * 115;
      const bonusAtk = isEnemy ? 0 : gearSum * 24;
      const bonusRage = isEnemy ? 0 : Math.max(4, gearSum);
      const baseHp = u.maxHp;
      const baseAtk = u.atk;
      const baseRage = u.rage || 5;
      const expMax = 100 + lvl * 20;
      const expCur = Math.min(expMax - 5, Math.round(expMax * 0.72));
      const nextHp = Math.round(baseHp * 1.06 + 42);
      const nextAtk = Math.round(baseAtk * 1.05 + 12);
      const stars = isEnemy ? 3 : Math.min(3, Math.max(1, Math.round(gearSum / 9)));

      const tw = 196, th = isEnemy ? 148 : 210;
      let tx = u.x + 38;
      let ty = u.y - th + 28;
      if (tx + tw > 958) tx = u.x - tw - 38;
      if (ty < 54) ty = 54;
      if (ty + th > 488) ty = 488 - th;

      ctx.save();
      ctx.shadowColor = "rgba(0,0,0,0.55)"; ctx.shadowBlur = 10; ctx.shadowOffsetY = 3;
      ctx.fillStyle = "rgba(16, 22, 18, 0.90)";
      ctx.strokeStyle = "rgba(255, 255, 240, 0.82)";
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.roundRect(tx, ty, tw, th, 8); ctx.fill(); ctx.stroke();
      ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;

      // Title (bright yellow)
      ctx.textAlign = "center";
      ctx.font = `900 15px ${FONT_FAM}`;
      ctx.strokeStyle = "#141000"; ctx.lineWidth = 3;
      ctx.strokeText(u.name, tx + tw / 2, ty + 22);
      ctx.fillStyle = "#ffe93b";
      ctx.fillText(u.name, tx + tw / 2, ty + 22);

      // Pink-magenta glowing rank stars (★★★)
      const drawPinkStar = (sx, sy, sr) => {
        ctx.save();
        ctx.beginPath();
        for (let k = 0; k < 10; k++) {
          const ang = -Math.PI / 2 + (k * Math.PI) / 5;
          const rad = k % 2 === 0 ? sr : sr * 0.46;
          if (k === 0) ctx.moveTo(sx + Math.cos(ang) * rad, sy + Math.sin(ang) * rad);
          else ctx.lineTo(sx + Math.cos(ang) * rad, sy + Math.sin(ang) * rad);
        }
        ctx.closePath();
        ctx.fillStyle = "#ff7be5";
        ctx.strokeStyle = "#7a0c5f"; ctx.lineWidth = 1.2;
        ctx.fill(); ctx.stroke();
        ctx.restore();
      };
      for (let s = 0; s < stars; s++) drawPinkStar(tx + 18 + s * 18, ty + 38, 7.2);

      // Helper to draw multi-color stat row
      const drawRow = (ry, parts) => {
        let cx = tx + 11;
        ctx.textAlign = "left";
        ctx.font = `700 11.5px ${FONT_FAM}`;
        for (const [txt, col] of parts) {
          ctx.fillStyle = col;
          ctx.fillText(txt, cx, ry);
          cx += ctx.measureText(txt).width;
        }
      };

      drawRow(ty + 58, [["Cấp : ", "#eef7ee"], [String(lvl), "#6eff57"]]);
      if (!isEnemy) {
        drawRow(ty + 74, [["Kinh nghiệm : ", "#eef7ee"], [String(expCur), "#6eff57"], ["/", "#ffffff"], [String(expMax), "#ff9d3b"]]);
        drawRow(ty + 90, [["Sinh lực : ", "#eef7ee"], [`${baseHp} + (`, "#ffffff"], [String(bonusHp), "#6eff57"], [")", "#ffffff"]]);
        drawRow(ty + 106, [["Tấn công : ", "#eef7ee"], [`${baseAtk} + (`, "#ffffff"], [String(bonusAtk), "#6eff57"], [")", "#ffffff"]]);
        drawRow(ty + 122, [["Cuồng nộ : ", "#eef7ee"], [`${baseRage} + (`, "#ffffff"], [String(bonusRage), "#6eff57"], [")", "#ffffff"]]);
        // Next level preview
        drawRow(ty + 144, [["Cấp kế tiếp : ", "#d9ebda"], [String(lvl + 1), "#6eff57"]]);
        drawRow(ty + 160, [["Sinh lực : ", "#d9ebda"], [String(nextHp), "#ffffff"]]);
        drawRow(ty + 176, [["Tấn công : ", "#d9ebda"], [String(nextAtk), "#ffffff"]]);
        // Bottom hint
        drawRow(ty + 193, [["Trồng và thu hoạch để", "#7bff66"]]);
        drawRow(ty + 205, [["thăng cấp cho ", "#7bff66"], [u.name, "#ffe93b"]]);
      } else {
        drawRow(ty + 76, [["Sinh lực : ", "#eef7ee"], [`${u.hp}/${baseHp}`, "#ff7575"]]);
        drawRow(ty + 94, [["Tấn công : ", "#eef7ee"], [String(baseAtk), "#ffd166"]]);
        drawRow(ty + 114, [["Chiến binh đối thủ", "#ff9e9e"]]);
        drawRow(ty + 132, [["Mở Rương để Trang bị & Nâng cấp", "#9eff6a"]]);
      }
      ctx.restore();
    }
    // Rank plaque is rendered cleanly by the HTML .arena-plaque overlay
  }

  // ===== MAP 5: RỪNG NẤM ĐÊM (ĐẦY ĐỦ 5 KHU / TẦNG ĐỘC LẬP!) =====
  if (STATE.map === "mushroom") {
    const mf = STATE.mushroomFloor;
    if (mf === 1 || mf === 2) {
      if (mf === 2) {
        ctx.save();
        const sg = cachedGradient("mushroom-spring-glow", () => {
          const gradient = ctx.createRadialGradient(495, 245, 6, 495, 245, 72);
          gradient.addColorStop(0, "rgba(255, 110, 210, 0.72)");
          gradient.addColorStop(0.6, "rgba(180, 90, 255, 0.25)");
          gradient.addColorStop(1, "rgba(180, 90, 255, 0)");
          return gradient;
        });
        ctx.fillStyle = sg;
        ctx.beginPath(); ctx.arc(495, 245, 72, 0, Math.PI * 2); ctx.fill();
        ctx.font = `800 11px ${FONT_FAM}`; ctx.textAlign = "center";
        ctx.strokeStyle = "#2d0a3d"; ctx.lineWidth = 3;
        ctx.strokeText("Suối Nguồn Sinh Lực (+35%)", 495, 212);
        ctx.fillStyle = "#ffb8f0"; ctx.fillText("Suối Nguồn Sinh Lực (+35%)", 495, 212);
        ctx.restore();
      }
      const list = mf === 1 ? STATE.mushroomSlots : STATE.mushroomFloor2;
      const decs = (STATE.mushroomDecors && STATE.mushroomDecors[mf]) || [];
      // Y-sort pots and floor decorations together for authentic depth overlap
      const drawQueue = [];
      const activeMM = getMushMachine(mf);
      if (activeMM) {
        drawQueue.push({ kind: "machine", y: activeMM.y + 24, item: activeMM, idx: mf });
      }
      decs.forEach((d, idx) => drawQueue.push({ kind: "decor", y: d.y, item: d, idx }));
      list.forEach((s, idx) => drawQueue.push({ kind: "pot", y: s.y, item: s, idx }));
      drawQueue.sort((a, b) => a.y - b.y);

      drawQueue.forEach(entry => {
        if (entry.kind === "machine") {
          const mm = entry.item;
          const tiers = getMushMachineTiers(mf);
          const spec = tiers[mm.level] || tiers[1];
          const mx = mm.x, my = mm.y;
          const isHovM = STATE.hoverMushMachine;
          const isDragM = (STATE.movingMachine && STATE.movingMachine.item === mm);
          ctx.save();
          const msh = ctx.createRadialGradient(mx, my + 36, 10, mx, my + 36, spec.w * 0.52);
          msh.addColorStop(0, "rgba(6, 20, 14, 0.56)");
          msh.addColorStop(0.7, "rgba(10, 32, 22, 0.22)");
          msh.addColorStop(1, "rgba(6, 20, 14, 0)");
          ctx.fillStyle = msh;
          ctx.beginPath(); ctx.ellipse(mx, my + 36, spec.w * 0.52, 22, 0, 0, Math.PI * 2); ctx.fill();
          if (mm.level >= 2 || isHovM) {
            const pulse = 0.22 + 0.12 * Math.sin(t * 2.8);
            const ag = ctx.createRadialGradient(mx, my - 8, 8, mx, my - 8, spec.w * 0.58);
            const auraCol = mf === 2
              ? (mm.level >= 4 ? `rgba(235, 115, 255, ${pulse + 0.14})` : `rgba(90, 225, 255, ${pulse + 0.06})`)
              : (mm.level >= 4 ? `rgba(255, 228, 95, ${pulse + 0.14})` : `rgba(110, 245, 180, ${pulse + 0.05})`);
            ag.addColorStop(0, auraCol);
            ag.addColorStop(1, "rgba(255, 232, 110, 0)");
            ctx.fillStyle = ag;
            ctx.beginPath(); ctx.arc(mx, my - 8, spec.w * 0.58, 0, Math.PI * 2); ctx.fill();
          }
          if (isDragM || STATE.mushEditMode) {
            ctx.strokeStyle = isDragM ? "rgba(254,240,138,0.96)" : "rgba(140,255,190,0.6)";
            ctx.lineWidth = 2; ctx.setLineDash([5, 4]);
            ctx.beginPath(); ctx.ellipse(mx, my + 34, spec.w * 0.48, 20, 0, 0, Math.PI * 2); ctx.stroke();
          }
          ctx.restore();
          drawSprite(spec.sprite, mx, my - 10, spec.w, spec.h, isDragM ? 0.45 : 1);
          if (!isDragM) drawMushMachineEffects(mf, mm.level, mx, my, spec, t);
          if (isDragM && STATE.mouse && STATE.mouse.y >= 165 && STATE.mouse.y <= 485) {
            ctx.save();
            ctx.strokeStyle = "rgba(254,240,138,0.92)";
            ctx.lineWidth = 2; ctx.setLineDash([5, 4]);
            ctx.beginPath(); ctx.ellipse(STATE.mouse.x, STATE.mouse.y + 34, spec.w * 0.46, 19, 0, 0, Math.PI * 2); ctx.stroke();
            ctx.restore();
            drawSprite(spec.sprite, STATE.mouse.x, STATE.mouse.y - 10, spec.w, spec.h, 0.78);
          }
        } else if (entry.kind === "decor") {
          const d = entry.item;
          const sz = Math.round(58 * (d.s || 1));
          const isDrag = STATE.mushDragItem && STATE.mushDragItem.item === d;
          const glow = 0.14 + 0.08 * Math.sin(t * 2.4 + entry.idx);
          ctx.save();
          const dg = ctx.createRadialGradient(d.x, d.y + 10, 2, d.x, d.y + 10, sz * 0.54);
          const col = (d.id === "mush_dec_purple" || d.id === "mush_dec_cluster") ? `rgba(190,110,255,${glow + 0.08})` :
                      (d.id === "mush_dec_bush" || d.id === "mush_dec_fern") ? `rgba(95,255,195,${glow + 0.08})` :
                      (d.id === "mush_dec_neon") ? `rgba(80,245,255,${glow + 0.10})` :
                      d.id === "mush_dec_orange" ? `rgba(255,165,65,${glow + 0.06})` : `rgba(255,130,225,${glow + 0.06})`;
          dg.addColorStop(0, col); dg.addColorStop(1, "rgba(0,0,0,0)");
          ctx.fillStyle = dg; ctx.beginPath(); ctx.ellipse(d.x, d.y + 6, sz * 0.65, sz * 0.38, 0, 0, Math.PI * 2); ctx.fill();
          if (isDrag || STATE.mushEraseMode || (STATE.selectedTool && STATE.selectedTool.type === "shovel")) {
            ctx.strokeStyle = (STATE.mushEraseMode || STATE.selectedTool?.type === "shovel") ? "rgba(255,115,115,0.65)" : "rgba(254,240,138,0.95)";
            ctx.lineWidth = 1.6; ctx.setLineDash([4, 3]);
            ctx.beginPath(); ctx.ellipse(d.x, d.y + 6, sz * 0.46, sz * 0.24, 0, 0, Math.PI * 2); ctx.stroke();
          }
          ctx.restore();
          drawSprite(d.id, d.x, d.y - 2, sz, sz, isDrag ? 0.88 : 1);
        } else {
          const s = entry.item, i = entry.idx;
          if (!s.pot) return;
          const isDrag = STATE.mushDragItem && STATE.mushDragItem.item === s;
          // Sleek low-profile 1:1 Zing Me Night Mushroom Forest carved earthen mound (mush_pedestal)
          ctx.save();
          const sh = ctx.createRadialGradient(s.x, s.y + 20, 4, s.x, s.y + 20, 34);
          sh.addColorStop(0, "rgba(4, 16, 10, 0.50)");
          sh.addColorStop(0.7, "rgba(12, 36, 24, 0.18)");
          sh.addColorStop(1, "rgba(4, 16, 10, 0)");
          ctx.fillStyle = sh;
          ctx.beginPath(); ctx.ellipse(s.x, s.y + 20, 34, 11, 0, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
          drawSprite("mush_pedestal", s.x, s.y + 12, 62, 37, isDrag ? 0.88 : 1);
          if (STATE.mushEditMode || isDrag || (STATE.movingPot && STATE.movingPot.slotRef === s)) {
            ctx.save();
            ctx.strokeStyle = (isDrag || (STATE.movingPot && STATE.movingPot.slotRef === s)) ? "#fde047" : "rgba(134,239,172,0.72)";
            ctx.lineWidth = 2; ctx.setLineDash([4, 3]);
            ctx.beginPath(); ctx.ellipse(s.x, s.y + 12, 32, 13, 0, 0, Math.PI * 2); ctx.stroke();
            ctx.restore();
          }

          // Pot sits dead-center & flush on the flat tan top surface of mush_pedestal
          drawAnimatedPot(s.pot, s.x, s.y - 5, 48, 46, t, i + mf * 12);
          if (s.seed) {
            const prog = getGrowthProgress(s), bob = Math.sin(t * 3.2 + i) * 2;
            if (prog < 0.45) drawRootedPlant("flw_sprout", s.pot, s.x, s.y - 5, 48, 46, s.x, s.y - 23, 32, 32);
            else if (prog < 1) drawRootedPlant("flw_bud", s.pot, s.x, s.y - 5, 48, 46, s.x, s.y - 33, 42, 48, t, i * 0.85, 0.48, 0.065);
            else {
              drawRootedPlant(SEEDS[s.seed].sprite, s.pot, s.x, s.y - 5, 48, 46, s.x, s.y - 40, 56, 62, t, i * 0.85, 0.56, 0.105);
              drawSprite("ico_sickle_harvest", s.x + 14, s.y - 72 + bob, 24, 24);
            }
          }
        }
      });
      const ambientFireflies = ambientParticleCount(STATE.fireflies.length, currentAmbientDensity());
      for (let i = 0; i < ambientFireflies; i++) {
        const f = STATE.fireflies[i];
        const fx = f.x + Math.sin(t * 1.1 + f.ph) * 20, fy = f.y + Math.cos(t * 0.9 + f.ph) * 16;
        const a = 0.35 + 0.55 * Math.abs(Math.sin(t * 2 + f.ph));
        ctx.save(); ctx.fillStyle = `rgba(255, 232, 110, ${a})`; ctx.shadowColor = "#ffdd33"; ctx.shadowBlur = 10;
        ctx.beginPath(); ctx.arc(fx, fy, f.r, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      }
      let mExpB = 0, mGoldB = 0;
      decs.forEach(d => { const md = MUSH_DECORS[d.id]; mExpB += md ? md.bonusExp : 2; mGoldB += md ? md.bonusGold : 2; });
      list.forEach(s => { if (s.pedestal !== false) { mExpB += 1; mGoldB += 1; } });
      { const mm = getMushMachine(mf); const ms = mm && getMushMachineTiers(mf)[mm.level]; if (ms) { mExpB += ms.bonusExp; mGoldB += ms.bonusGold; } }
      ctx.save();
      ctx.font = `900 13px ${FONT_FAM}`; ctx.textAlign = "left";
      ctx.strokeStyle = "#081c14"; ctx.lineWidth = 3.5;
      ctx.strokeText(`+${mExpB}% ★`, 16, 472); ctx.fillStyle = "#fde047"; ctx.fillText(`+${mExpB}% ★`, 16, 472);
      ctx.strokeText(`+${mGoldB}% Vàng`, 16, 492); ctx.fillStyle = "#fbbf24"; ctx.fillText(`+${mGoldB}% Vàng`, 16, 492);
      ctx.restore();
    } else if (mf === 3) {
      const nowMs = Date.now();
      STATE.pearlClams.forEach((cl, i) => {
        const ready = nowMs >= cl.readyAt;
        const bob = Math.sin(t * 2.4 + i) * 2.5;
        ctx.save();
        ctx.strokeStyle = "rgba(180, 245, 255, 0.45)"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.ellipse(cl.x, cl.y + 26, 48 + Math.sin(t * 2 + i) * 4, 13, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
        drawSprite(ready ? "clam_open" : "clam_closed", cl.x, cl.y + bob, 94, 84);
        if (ready) {
          drawSprite("ico_sickle_harvest", cl.x + 26, cl.y - 26 + bob, 26, 26);
        } else {
          const rem = Math.ceil((cl.readyAt - nowMs) / 1000);
          ctx.save(); ctx.font = `800 11px ${FONT_FAM}`; ctx.textAlign = "center";
          ctx.strokeStyle = "#082f49"; ctx.lineWidth = 3;
          ctx.strokeText(`${rem}s`, cl.x, cl.y + 6);
          ctx.fillStyle = "#bae6fd"; ctx.fillText(`${rem}s`, cl.x, cl.y + 6);
          ctx.restore();
        }
      });
    } else if (mf === 4) {
      STATE.greenhouseSlots.forEach((s, i) => {
        drawSprite("pot_square_gold", s.x, s.y + 8, 72, 62);
        const prog = getGrowthProgress(s), bob = Math.sin(t * 3 + i) * 1.8;
        if (prog < 0.45) drawSprite("flw_sprout", s.x, s.y - 12, 34, 34);
        else if (prog < 1) drawSwayingPlant("flw_bud", s.x, s.y - 20, 44, 50, t, i * 0.8, 0.48, 0.065);
        else {
          drawSwayingPlant(GREENHOUSE_ALCHEMY[s.seed]?.sprite || SEEDS[s.seed].sprite, s.x, s.y - 26, 60, 66, t, i * 0.8, 0.56, 0.105);
          drawSprite("ico_sickle_harvest", s.x + 18, s.y - 54 + bob, 24, 24);
        }
      });
      ctx.save();
      ctx.fillStyle = "rgba(8, 28, 56, 0.84)";
      ctx.beginPath(); ctx.roundRect(198, 62, 340, 26, 99); ctx.fill();
      ctx.strokeStyle = "#7dd3fc"; ctx.lineWidth = 1.4; ctx.stroke();
      ctx.font = `800 11px ${FONT_FAM}`; ctx.textAlign = "center"; ctx.fillStyle = "#ffe854";
      ctx.fillText(`Hỏa Sinh: ${STATE.alchemyFlowers.fire}  •  Thủy Sinh: ${STATE.alchemyFlowers.water}  •  Hải Sinh: ${STATE.alchemyFlowers.sea}`, 368, 79);
      ctx.restore();
    } else if (mf === 5) {
      const pulse = Math.round((0.9 + Math.sin(t * 3.2) * 0.1) * 100) / 100;
      ctx.save();
      const eg = cachedGradient(`firefly-egg-glow:${pulse}`, () => {
        const gradient = ctx.createRadialGradient(488, 358, 12, 488, 358, 86 * pulse);
        gradient.addColorStop(0, "rgba(255, 225, 95, 0.85)");
        gradient.addColorStop(0.55, "rgba(255, 165, 30, 0.32)");
        gradient.addColorStop(1, "rgba(255, 165, 30, 0)");
        return gradient;
      });
      ctx.fillStyle = eg;
      ctx.beginPath(); ctx.arc(488, 358, 86 * pulse, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      drawSprite("firefly_egg", 488, 358 + Math.sin(t * 2.5) * 2, 74, 92);
      ctx.save();
      ctx.font = `900 14px ${FONT_FAM}`; ctx.textAlign = "center";
      ctx.strokeStyle = "#3b1700"; ctx.lineWidth = 3.5;
      const timerTxt = STATE.roomFireflies.length >= 12 ? "Đầy 12/12 Đom Đóm!" : `00:00:0${STATE.fireflyEggSec}`;
      ctx.strokeText(timerTxt, 488, 418); ctx.fillStyle = "#fff8d6"; ctx.fillText(timerTxt, 488, 418);
      ctx.font = `800 12px ${FONT_FAM}`;
      ctx.strokeText(`Đom Đóm đã bắt: ${STATE.fireflyCount}  •  Trong phòng: ${STATE.roomFireflies.length}/12 (Cầm Vợt để bắt!)`, 488, 82);
      ctx.fillStyle = "#ffe854";
      ctx.fillText(`Đom Đóm đã bắt: ${STATE.fireflyCount}  •  Trong phòng: ${STATE.roomFireflies.length}/12 (Cầm Vợt để bắt!)`, 488, 82);
      ctx.restore();
      STATE.roomFireflies.forEach(f => {
        f.x = f.baseX + Math.sin(t * 1.8 + f.ph) * 34;
        f.y = f.baseY + Math.cos(t * 2.2 + f.ph) * 22;
        const a = 0.65 + 0.35 * Math.sin(t * 6 + f.ph);
        ctx.save();
        ctx.fillStyle = `rgba(255, 240, 120, ${a})`;
        ctx.shadowColor = "#ffae00"; ctx.shadowBlur = 16;
        ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.beginPath(); ctx.arc(f.x, f.y, f.r * 0.42, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      });
    }
  }

  // ===== MAP 6: RỪNG CHẶT GỖ CỔ THỤ + CÂY CON + TIÊN RỪNG HỒNG + BOSS NHỆN TINH =====
  if (STATE.map === "forest") {
    const fb = STATE.forestBoss;
    if (fb.active) {
      // FULL AUTOMATIC BOSS BATTLE vs "Nhện Tinh" with flying elemental orbs, lunge & synced Royal RPG VS HUD!
      if (fb.hitShake > 0) fb.hitShake = Math.max(0, fb.hitShake - dt * 6);
      fb.timer += dt;
      if (fb.timer >= 0.58) {
        fb.timer = 0;
        const isAllyTurn = (fb.turn % 2 === 0);
        if (isAllyTurn) {
          const idx = (fb.turn >> 1) % STATE.battle.allies.length;
          const a = STATE.battle.allies[idx];
          a.lunge = 1;
          const ax = 205 + idx * 18, ay = 305 + idx * 34;
          const dmg = Math.round(warriorCombatStats(a).atk*(.9+Math.random()*.2));
          fb.projectiles.push({ sx: ax + 24, sy: ay - 10, tx: 710, ty: 340, p: 0, sprite: a.orb, dmg, toBoss: true });
        } else {
          const dmg = Math.round((75+STATE.level*8)*(.9+Math.random()*.2));
          fb.projectiles.push({ sx: 650, sy: 355, tx: 245, ty: 375, p: 0, sprite: "orb_red", dmg, toBoss: false });
        }
        fb.turn++;
      }
      // Update & draw flying elemental projectiles
      for (let pi = fb.projectiles.length - 1; pi >= 0; pi--) {
        const pr = fb.projectiles[pi];
        pr.p += dt * 3.1;
        if (pr.p >= 1) {
          fb.projectiles.splice(pi, 1);
          SFX.hit(); addBurst(pr.tx, pr.ty);
          if (pr.toBoss) {
            fb.hp = Math.max(0, fb.hp - pr.dmg);
            fb.hitShake = 1;
            addFloatText(pr.tx, pr.ty - 32, `-${fmt(pr.dmg)}`, "#ffe854");
            if (fb.hp <= 0) {
              fb.active = false; fb.projectiles = [];
              WAREHOUSE_ITEMS[0].count += 12; STATE.gold += 12000;
              SFX.levelUp();
              addFloatText(500, 260, "Đánh bại Nhện Tinh! +12.000 Vàng & +12 Gỗ", "#ffe854");
              showToast("Đội Chiến Binh đã đánh bại Nhện Tinh! +12.000 Vàng, +12 Gỗ & +400 EXP!");
              gainExp(400); updateHUD();
            }
          } else {
            fb.playerHp = Math.max(0, fb.playerHp - pr.dmg);
            if(fb.playerHp===0){fb.active=false;fb.projectiles=[];writeProgress();showToast("Đội chiến binh đã thất bại trước Nhện Tinh.");}
            addFloatText(pr.tx, pr.ty - 24, `-${fmt(pr.dmg)}`, "#ff6b6b");
          }
          continue;
        }
        const px = pr.sx + (pr.tx - pr.sx) * pr.p;
        const py = pr.sy + (pr.ty - pr.sy) * pr.p - Math.sin(pr.p * Math.PI) * 42;
        drawSprite(pr.sprite, px, py, 28, 28);
      }
      // 5 Allied Warriors with lunge animation
      STATE.battle.allies.forEach((a, idx) => {
        if (a.lunge > 0) a.lunge = Math.max(0, a.lunge - dt * 4);
        const ax = 205 + idx * 18 + a.lunge * 26, ay = 305 + idx * 34;
        drawSprite(a.id, ax, ay + Math.sin(t * 4 + idx) * 2, 48, 56);
        drawSprite(a.orb, ax, ay - 34, 18, 18);
      });
      // Giant glowing Boss Spider "Nhện Tinh"
      const spX = 720 + Math.sin(t * 42) * fb.hitShake * 9;
      const spY = 345 + Math.sin(t * 2.5) * 4;
      drawSprite("boss_spider", spX, spY, 215, 185);
      // Synced Royal Blue & Gold RPG VS HP HUD (matching image_4a4879.jpg — ZERO text overlap!)
      ctx.save();
      const drawBossBar = (bx, name, cur, max, isLeft) => {
        // Ornate dark-blue nameplate ribbon
        ctx.fillStyle = "rgba(13, 62, 138, 0.94)";
        ctx.beginPath(); ctx.roundRect(bx + 18, 42, 188, 20, 8); ctx.fill();
        ctx.strokeStyle = "#f7ca48"; ctx.lineWidth = 2; ctx.stroke();
        ctx.font = `900 11.5px ${FONT_FAM}`; ctx.textAlign = "center"; ctx.fillStyle = "#fff";
        ctx.fillText(name, bx + 112, 56);
        // Glossy bevel HP bar container cleanly BELOW nameplate
        ctx.fillStyle = "rgba(8, 22, 46, 0.92)";
        ctx.beginPath(); ctx.roundRect(bx, 66, 224, 18, 9); ctx.fill();
        ctx.strokeStyle = "#f7ca48"; ctx.lineWidth = 2; ctx.stroke();
        const fillW = Math.max(0, 218 * (cur / max));
        const g = cachedGradient(`battle-hp:${isLeft ? 1 : 0}`, () => {
          const gradient = ctx.createLinearGradient(0, 68, 0, 82);
          if (isLeft) { gradient.addColorStop(0, "#8cff5c"); gradient.addColorStop(1, "#1e9e2b"); }
          else { gradient.addColorStop(0, "#ff7b7b"); gradient.addColorStop(1, "#c81e1e"); }
          return gradient;
        });
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.roundRect(bx + 3, 69, fillW, 12, 6); ctx.fill();
        ctx.font = `800 10px ${FONT_FAM}`; ctx.textAlign = "center";
        ctx.strokeStyle = "#081426"; ctx.lineWidth = 2.5;
        const hpTxt = `${fmt(cur)} / ${fmt(max)}`;
        ctx.strokeText(hpTxt, bx + 112, 78.5); ctx.fillStyle = "#fff"; ctx.fillText(hpTxt, bx + 112, 78.5);
      };
      drawBossBar(212, "亀 • Đội Chiến Binh", fb.playerHp, fb.playerMaxHp, true);
      drawBossBar(536, "Thú Dữ • Nhện Tinh", fb.hp, fb.maxHp, false);
      // Center fiery VS badge
      ctx.font = `900 24px ${FONT_FAM}`; ctx.textAlign = "center";
      ctx.strokeStyle = "#6e1600"; ctx.lineWidth = 5;
      ctx.strokeText("VS", 486, 75); ctx.fillStyle = "#ffe854"; ctx.fillText("VS", 486, 75);
      ctx.restore();
    } else {
      const nowMs = Date.now();
      STATE.forestTrees.forEach((tr, i) => {
        if (tr.regrowAt && nowMs >= tr.regrowAt) { tr.regrowAt = 0; tr.hp = tr.maxHp; }
        if (tr.shake > 0) tr.shake = Math.max(0, tr.shake - dt * 5);
        const sx = tr.x + Math.sin(t * 45) * tr.shake * 7;
        // Soft natural radial shadow under roots/sapling
        ctx.save();
        const shR = tr.regrowAt ? 36 : 58;
        const shg = cachedGradient(`forest-shadow:${i}:${shR}`, () => {
          const gradient = ctx.createRadialGradient(tr.x, tr.y + 142, 4, tr.x, tr.y + 142, shR);
          gradient.addColorStop(0, "rgba(6, 22, 10, 0.52)");
          gradient.addColorStop(1, "rgba(6, 22, 10, 0)");
          return gradient;
        });
        ctx.fillStyle = shg;
        ctx.beginPath(); ctx.ellipse(tr.x, tr.y + 142, shR, 14, 0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
        if (tr.regrowAt) {
          const left = Math.max(0, (tr.regrowAt - nowMs) / PROGRESSION.treeMs);
          const growScale = 0.72 + (1 - left) * 0.35;
          drawSprite("tree_sapling", tr.x, tr.y + 108, 74 * growScale, 84 * growScale);
          ctx.save(); ctx.font = `800 11px ${FONT_FAM}`; ctx.textAlign = "center";
          ctx.strokeStyle = "#082914"; ctx.lineWidth = 3;
          ctx.strokeText(`Cây con (${Math.ceil((tr.regrowAt - nowMs)/1000)}s)`, tr.x, tr.y + 154);
          ctx.fillStyle = "#a3ff8f"; ctx.fillText(`Cây con (${Math.ceil((tr.regrowAt - nowMs)/1000)}s)`, tr.x, tr.y + 154);
          ctx.restore();
        } else {
          // Tall natural forest trees extending smoothly up past the top canopy (zero flat-cut tops!)
          const tw = [184, 168, 192][i % 3], th = [510, 490, 520][i % 3];
          const tImg = IMAGES.tree_chop;
          if (imageReady(tImg)) {
            ctx.save();
            ctx.translate(sx, tr.y + 146 - th / 2);
            if (i === 1) ctx.scale(-1, 1);
            ctx.drawImage(tImg, -tw / 2, -th / 2, tw, th);
            ctx.restore();
          }
          ctx.fillStyle = "rgba(0,0,0,0.65)"; ctx.fillRect(tr.x - 32, tr.y + 142, 64, 7);
          ctx.fillStyle = "#5eead4"; ctx.fillRect(tr.x - 31, tr.y + 143, 62 * (tr.hp / tr.maxHp), 5);
        }
      });
      // Exact 1:1 Full-Body Pink-Haired Forest Dryad NPC (no floating axe — Axe is your handheld cursor tool!)
      drawSprite("npc_dryad", 815, 422 + Math.sin(t * 2.3) * 2.2, 108, 146);
    }
  }

  // ===== MAP 7: HẦM MỎ KHAI THÁC QUẶNG (THEO ĐƯỜNG RAY CONG + LẤP LÓA + ĐỊA CHẤN + THỢ MỎ) =====
  if (STATE.map === "mine") {
    const evalRail = (tunnel, u) => {
      // Exact cubic Bezier matching the painted wooden railway tracks in bg_gold_mine!
      const pts = tunnel === "gold"
        ? [[498, 540], [568, 466], [678, 396], [795, 326]]
        : [[498, 540], [562, 442], [540, 344], [462, 268]];
      const o = 1 - u;
      const x = o*o*o*pts[0][0] + 3*o*o*u*pts[1][0] + 3*o*u*u*pts[2][0] + u*u*u*pts[3][0];
      const y = o*o*o*pts[0][1] + 3*o*o*u*pts[1][1] + 3*o*u*u*pts[2][1] + u*u*u*pts[3][1];
      return { x, y, sc: 1.0 - u * 0.34 };
    };
    const mc = STATE.mineCart;
    const cavePos = mc.tunnel === "gold" ? { x: 790, y: 300 } : { x: 462, y: 248 };

    if (mc.phase === "enter") {
      mc.p = Math.min(1, mc.p + dt * 0.95);
      if (mc.p >= 1) { mc.phase = "mining"; mc.mineProg = 0; mc.quakeChecked = false; }
    } else if (mc.phase === "mining") {
      mc.mineProg += dt * 0.42;
      // 18% chance of classic Earthquake ("Địa Chấn") halfway through mining!
      if (!mc.quakeChecked && mc.mineProg > 0.45) {
        mc.quakeChecked = true;
        if (Math.random() < 0.18) {
          STATE.screenShake = 1.35;
          mc.phase = "idle"; mc.p = 0; mc.mineProg = 0;
          SFX.hit();
          openQuakeModal();
        }
      }
      if (mc.phase === "mining" && mc.mineProg >= 1) {
        mc.phase = "exit"; mc.p = 1.0;
        SFX.harvest();
      }
    } else if (mc.phase === "exit") {
      mc.p = Math.max(0.68, mc.p - dt * 0.85);
      if (mc.p <= 0.68) { mc.phase = "ready"; }
    } else if (mc.phase === "return") {
      mc.p = Math.max(0, mc.p - dt * 1.15);
      if (mc.p <= 0) { mc.phase = "idle"; }
    }

    // Tunnel labels & shimmering light inside cave while mining ("sáng lấp lóa" — image_554f8c.png!)
    ctx.save();
    ctx.font = `900 12px ${FONT_FAM}`; ctx.textAlign = "center";
    ctx.strokeStyle = "#241200"; ctx.lineWidth = 3;
    ctx.strokeText("Quặng Vàng", 785, 208); ctx.fillStyle = "#ffe854"; ctx.fillText("Quặng Vàng", 785, 208);
    ctx.strokeText("Quặng Đá / Bạc", 460, 178); ctx.fillStyle = "#bae6fd"; ctx.fillText("Quặng Đá / Bạc", 460, 178);
    if (mc.phase === "mining") {
      // Bright flashing golden-white sparks & cave shimmer!
      const flash = 0.45 + 0.55 * Math.abs(Math.sin(t * 14));
      const cg = ctx.createRadialGradient(cavePos.x, cavePos.y, 8, cavePos.x, cavePos.y, 92 * (0.85 + flash * 0.25));
      cg.addColorStop(0, `rgba(255, 250, 190, ${0.88 * flash})`);
      cg.addColorStop(0.5, `rgba(255, 195, 50, ${0.48 * flash})`);
      cg.addColorStop(1, "rgba(255, 180, 30, 0)");
      ctx.fillStyle = cg;
      ctx.beginPath(); ctx.arc(cavePos.x, cavePos.y, 95, 0, Math.PI * 2); ctx.fill();
      // "Đang khai khoáng" + glossy blue progress bar (image_554f8c.png)
      ctx.font = `900 13px ${FONT_FAM}`; ctx.strokeStyle = "#081c38"; ctx.lineWidth = 3.5;
      ctx.strokeText("Đang khai khoáng", cavePos.x, cavePos.y - 68);
      ctx.fillStyle = "#ffffff"; ctx.fillText("Đang khai khoáng", cavePos.x, cavePos.y - 68);
      ctx.fillStyle = "rgba(8, 22, 46, 0.88)";
      ctx.beginPath(); ctx.roundRect(cavePos.x - 42, cavePos.y - 58, 84, 11, 5); ctx.fill();
      ctx.strokeStyle = "#bae6fd"; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.fillStyle = "#38bdf8";
      ctx.beginPath(); ctx.roundRect(cavePos.x - 40, cavePos.y - 56, 80 * Math.min(1, mc.mineProg), 7, 4); ctx.fill();
    }
    // "Đổi Khoáng" button at lower-right above nav
    ctx.fillStyle = "rgba(13, 62, 138, 0.92)";
    ctx.beginPath(); ctx.roundRect(774, 412, 110, 30, 10); ctx.fill();
    ctx.strokeStyle = "#f7ca48"; ctx.lineWidth = 2; ctx.stroke();
    ctx.font = `900 11.5px ${FONT_FAM}`; ctx.fillStyle = "#ffe854";
    ctx.fillText("Đổi Khoáng", 829, 431);
    ctx.restore();

    // Draw Minecart / Miner Boy riding Cart strictly along the curved railway track!
    if (mc.phase === "idle") {
      drawSprite("mine_cart", 498, 526, 78, 70);
    } else if (mc.phase === "enter" || mc.phase === "exit" || mc.phase === "ready" || mc.phase === "return") {
      const pos = evalRail(mc.tunnel, mc.p);
      const sp = (mc.phase === "exit" || mc.phase === "ready") ? "miner_cart" : "mine_cart";
      drawSprite(sp, pos.x, pos.y - 12 * pos.sc, 82 * pos.sc, 86 * pos.sc);
      if (mc.phase === "ready") {
        // Glowing golden Star above Miner Cart ("Nhấp để thu hoạch" — image_554fe3.png!)
        const sy = pos.y - 64 + Math.sin(t * 5) * 4;
        drawSprite("ico_star", pos.x, sy, 32, 32);
        ctx.save(); ctx.font = `800 11px ${FONT_FAM}`; ctx.textAlign = "center";
        ctx.strokeStyle = "#241200"; ctx.lineWidth = 3;
        ctx.strokeText("Nhấp để thu hoạch!", pos.x, sy - 20);
        ctx.fillStyle = "#ffe854"; ctx.fillText("Nhấp để thu hoạch!", pos.x, sy - 20);
        ctx.restore();
      }
    }
  }

  // ===== DROPPED GOLDEN COINS ON CLOUDS (CLASSIC KVTM COIN-PICKUP LOGIC!) =====
  for (let i = STATE.droppedCoins.length - 1; i >= 0; i--) {
    const c = STATE.droppedCoins[i];
    if (STATE.visitingFriend || c.map !== STATE.map) continue;
    if (c.map === "clouds" && c.floor !== STATE.floorBottom && c.floor !== STATE.floorBottom + 1) continue;
    c.age += dt;
    if (c.collecting) {
      c.x += (115 - c.x) * Math.min(1, dt * 11);
      c.y += (82 - c.y) * Math.min(1, dt * 11);
      if (Math.hypot(c.x - 115, c.y - 82) < 18) {
        STATE.gold += c.value;
        STATE.droppedCoins.splice(i, 1);
        updateHUD();
        continue;
      }
    } else {
      if (c.y < c.groundY || c.vy < 0) {
        c.vy += 420 * dt;
        c.x += c.vx * dt;
        c.y += c.vy * dt;
        if (c.y >= c.groundY) { c.y = c.groundY; c.vy = Math.abs(c.vy) > 45 ? -c.vy * 0.35 : 0; c.vx *= 0.4; }
      }
      if (c.age > 14) c.collecting = true;
    }
    const shine = 0.88 + 0.14 * Math.sin(t * 7 + i);
    drawSprite("ico_coin", c.x, c.y + Math.sin(t * 5 + i) * 1.5, 22 * shine, 22 * shine);
  }

  // ===== DEDICATED CARE ANIMATIONS (WATERING CAN, FERTILIZER SHOWER, BUG NET SWOOSH) =====
  for (let i = STATE.careAnims.length - 1; i >= 0; i--) {
    const a = STATE.careAnims[i];
    a.life -= dt * ((a.type === "water" || a.type === "fert") ? 1.25 : 1.7);
    if (a.life <= 0) { STATE.careAnims.splice(i, 1); continue; }
    const p = 1 - a.life;
    ctx.save();
    ctx.globalAlpha = Math.min(1, a.life * 1.4);
    if (a.type === "water") {
      // Tilted pouring Watering Can + falling blue droplets + splash ring!
      const img = IMAGES.tool_watering_can;
      if (imageReady(img)) {
        ctx.save();
        ctx.translate(a.x + 22, a.y - 54);
        ctx.rotate(-0.45 - Math.sin(p * Math.PI) * 0.28);
        ctx.drawImage(img, -22, -22, 44, 42);
        ctx.restore();
      }
      ctx.fillStyle = "#7dd3fc";
      for (let d = 0; d < 7; d++) {
        const dx = a.x - 10 + d * 3.5 + Math.sin(d * 3 + p * 8) * 2;
        const dy = a.y - 42 + ((p * 52 + d * 9) % 44);
        ctx.beginPath(); ctx.ellipse(dx, dy, 2.2, 4, 0.2, 0, Math.PI * 2); ctx.fill();
      }
      ctx.strokeStyle = "#38bdf8"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(a.x, a.y + 4, 14 + p * 22, 5 + p * 7, 0, 0, Math.PI * 2); ctx.stroke();
    } else if (a.type === "fert") {
      // Classic KVTM tilted & shaking Fertilizer Pack/Bottle pouring shimmering granules & sparkles onto the plant!
      const fImg = IMAGES[a.sprite || "fert_6"] || IMAGES.fert_6;
      if (imageReady(fImg)) {
        ctx.save();
        const shakeY = Math.sin(p * Math.PI * 5) * 3.2;
        ctx.translate(a.x + 22, a.y - 56 + shakeY);
        ctx.rotate(-0.56 - Math.sin(p * Math.PI * 4) * 0.16);
        ctx.drawImage(fImg, -22, -22, 44, 44);
        ctx.restore();
      }
      // Pouring stream of golden/emerald/white fertilizer granules & tiny 4-point sparkles
      for (let k = 0; k < 14; k++) {
        const prog = (p * 1.35 + k * 0.11) % 1;
        const spread = (k % 5 - 2) * 4.5 + Math.sin(k * 2.1 + p * 10) * 2.5;
        const gx = a.x + 6 - prog * 14 + spread;
        const gy = a.y - 44 + prog * 48;
        ctx.fillStyle = k % 3 === 0 ? "#ffe854" : (k % 3 === 1 ? "#7dff6b" : "#ffffff");
        ctx.beginPath();
        if (k % 4 === 0) {
          // Tiny gleaming 4-point star
          const sr = 3.4;
          ctx.moveTo(gx, gy - sr); ctx.lineTo(gx + 1.2, gy - 1.2);
          ctx.lineTo(gx + sr, gy); ctx.lineTo(gx + 1.2, gy + 1.2);
          ctx.lineTo(gx, gy + sr); ctx.lineTo(gx - 1.2, gy + 1.2);
          ctx.lineTo(gx - sr, gy); ctx.lineTo(gx - 1.2, gy - 1.2);
          ctx.closePath();
        } else {
          ctx.arc(gx, gy, 2.3 + (k % 2) * 0.8, 0, Math.PI * 2);
        }
        ctx.fill();
      }
      // Magical expanding green-gold glow ring around the pot rim
      ctx.strokeStyle = "rgba(165, 255, 115, 0.78)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(a.x, a.y + 4, 12 + p * 22, 4 + p * 6, 0, 0, Math.PI * 2);
      ctx.stroke();
    } else if (a.type === "axe") {
      // Swinging Fantasy Woodcutting Axe + flying woodchips!
      const img = IMAGES.tool_wood_axe;
      if (imageReady(img)) {
        ctx.save();
        ctx.translate(a.x, a.y);
        ctx.rotate(-0.9 + Math.sin(p * Math.PI) * 1.45);
        ctx.drawImage(img, -28, -28, 56, 56);
        ctx.restore();
      }
      ctx.fillStyle = "#d97706";
      for (let k = 0; k < 6; k++) {
        const ang = -1.2 + k * 0.5;
        ctx.fillRect(a.x - 18 + Math.cos(ang) * p * 34, a.y + Math.sin(ang) * p * 28, 5, 3);
      }
    } else if (a.type === "net") {
      // Green Butterfly Net swoosh arc + clover burst!
      const img = IMAGES.hud_net;
      if (imageReady(img)) {
        ctx.save();
        ctx.translate(a.x, a.y);
        ctx.rotate(-0.8 + p * 1.6);
        ctx.drawImage(img, -22, -22, 44, 44);
        ctx.restore();
      }
      const cImg = IMAGES.ico_clover;
      if (imageReady(cImg)) {
        for (let k = 0; k < 5; k++) {
          const ang = k * 1.25 + p * 2;
          ctx.drawImage(cImg, a.x + Math.cos(ang) * p * 32 - 8, a.y + Math.sin(ang) * p * 24 - 8, 16, 16);
        }
      }
    } else {
      // Expanding magic sparkle ring for seed / pot / decor
      ctx.strokeStyle = a.type === "decor" ? "#f472b6" : a.type === "pot" ? "#38bdf8" : "#a3e635";
      ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.ellipse(a.x, a.y, 12 + p * 26, 6 + p * 10, 0, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.restore();
  }

  // ===== GLOBAL BURSTS & FLOATING TEXTS =====
  for (let i = STATE.bursts.length - 1; i >= 0; i--) {
    const b = STATE.bursts[i]; b.life -= dt * 2.2;
    if (b.life <= 0) { STATE.bursts.splice(i, 1); continue; }
    drawSprite("vfx_burst_" + Math.min(3, Math.floor((1 - b.life) * 4)), b.x, b.y, 82, 82, b.life);
  }
  for (let i = STATE.floatTexts.length - 1; i >= 0; i--) {
    const ft = STATE.floatTexts[i]; ft.y -= 32 * dt; ft.life -= dt * 0.95;
    if (ft.life <= 0) { STATE.floatTexts.splice(i, 1); continue; }
    ctx.save(); ctx.globalAlpha = Math.max(0, ft.life);
    ctx.font = `800 13.5px ${FONT_FAM}`; ctx.textAlign = "center";
    ctx.strokeStyle = "#000"; ctx.lineWidth = 3; ctx.strokeText(ft.text, ft.x, ft.y);
    ctx.fillStyle = ft.color; ctx.fillText(ft.text, ft.x, ft.y); ctx.restore();
  }
  // Draw hovered decor / pot / growing plant / clam info tooltip (1:1 image_265b48.png, image_265b64.png, image_265b6b.png)
  if (STATE.hoverSlot && (STATE.hoverSlot.slot || STATE.hoverSlot.clam)) {
    const { x: hx, y: hy, slot, clam, isGreenhouse, isDecorHover, decorY } = STATE.hoverSlot;
    const fmtHMS = (sec) => {
      const s = Math.max(0, Math.ceil(sec));
      const hh = String(Math.floor(s / 3600)).padStart(2, "0");
      const mm = String(Math.floor((s % 3600) / 60)).padStart(2, "0");
      const ss = String(s % 60).padStart(2, "0");
      return `${hh}:${mm}:${ss}`;
    };
    const drawDarkCard = (cx, topY, title, stars, linesArr) => {
      ctx.save();
      ctx.font = `900 14px ${FONT_FAM}`;
      let maxW = ctx.measureText(title).width;
      const starCount = Math.max(0, Math.min(5, stars || 0));
      const starSz = 17, starStep = 19;
      if (starCount > 0) maxW = Math.max(maxW, starCount * starStep + 8);
      ctx.font = `700 11px ${FONT_FAM}`;
      for (const ln of linesArr) {
        maxW = Math.max(maxW, ctx.measureText(ln.text || "").width);
      }
      const cw = Math.max(206, Math.ceil(maxW) + 28);
      const ch = 60 + linesArr.length * 16;
      const bx = Math.max(cw / 2 + 10, Math.min(VW - cw / 2 - 10, cx));
      const by = Math.max(26, Math.min(VH - ch - 18, topY));
      ctx.fillStyle = "rgba(13, 20, 38, 0.90)";
      ctx.strokeStyle = "rgba(225, 238, 255, 0.72)";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(bx - cw / 2, by, cw, ch, 8);
      ctx.fill();
      ctx.stroke();
      // Top center pointer triangle
      const tipX = Math.max(bx - cw / 2 + 16, Math.min(bx + cw / 2 - 16, cx));
      ctx.beginPath();
      ctx.moveTo(tipX - 7, by + 1);
      ctx.lineTo(tipX, by - 7);
      ctx.lineTo(tipX + 7, by + 1);
      ctx.closePath();
      ctx.fillStyle = "rgba(13, 20, 38, 0.94)";
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(tipX - 7, by); ctx.lineTo(tipX, by - 7); ctx.lineTo(tipX + 7, by);
      ctx.stroke();
      // Bold yellow outlined title
      ctx.textAlign = "center";
      ctx.font = `900 14px ${FONT_FAM}`;
      ctx.lineWidth = 3; ctx.strokeStyle = "#121a28";
      ctx.strokeText(title, bx, by + 20);
      ctx.fillStyle = "#ffe838";
      ctx.fillText(title, bx, by + 20);
      // Glossy 3D pink star sprites assembled 1..5 stars (1:1 classic Zing Me!)
      if (starCount > 0) {
        const totalW = (starCount - 1) * starStep;
        const startX = bx - totalW / 2;
        for (let si = 0; si < starCount; si++) {
          if (IMAGES.ico_star_pink && IMAGES.ico_star_pink.complete) {
            drawSprite("ico_star_pink", startX + si * starStep, by + 35, starSz, starSz);
          } else {
            ctx.font = `900 13px ${FONT_FAM}`;
            ctx.fillStyle = "#ff5ec4";
            ctx.fillText("★", startX + si * starStep, by + 39);
          }
        }
      }
      // Stat lines (cleanly padded inside box)
      ctx.textAlign = "left";
      ctx.font = `700 11px ${FONT_FAM}`;
      linesArr.forEach((ln, idx) => {
        const ly = by + 56 + idx * 16;
        ctx.fillStyle = ln.col || "#ffffff";
        ctx.fillText(ln.text, bx - cw / 2 + 14, ly);
      });
      ctx.restore();
    };

    if (isDecorHover && slot && slot.decor && DECORS[slot.decor]) {
      const dec = DECORS[slot.decor];
      const bonus = dec.bonus || 0;
      drawDarkCard(hx, (decorY || hy - 140) + 28, dec.name, 5, [
        { text: `-Tăng ${bonus}% EXP, ${bonus}% Vàng`, col: "#ffe854" },
        { text: `-Hiệu lực khi thu hoạch`, col: "#e4f2ff" },
        { text: `-Trang trí tầng mây`, col: "#e4f2ff" },
        { text: `Không tặng được`, col: "#cfd8ea" }
      ]);
    } else if (clam) {
      const remClam = Math.max(0, Math.ceil((clam.readyAt - Date.now()) / 1000));
      drawDarkCard(hx, hy - 115, "Sò Ngọc Trai Khổng Lồ", 5, [
        { text: remClam <= 0 ? "-Ngọc đã chín! Nhấp để hái" : `-Còn lại: ${fmtHMS(remClam)}`, col: remClam <= 0 ? "#8cff5c" : "#ffe854" },
        { text: "-Thưởng: EXP & Phân Hoàng Kim", col: "#e4f2ff" }
      ]);
    } else if (slot && slot.seed && SEEDS[slot.seed]) {
      const prog = getGrowthProgress(slot);
      const sd = SEEDS[slot.seed];
      if (prog < 1) {
        // 1:1 Silver-bordered pink progress bar + HH:MM:SS timer + golden sickle (image_265b6b.png)
        const rem = Math.max(1, Math.ceil(getEffectiveGrowSec(slot) * (1 - prog)));
        const bx = Math.max(85, Math.min(VW - 85, hx));
        const by = Math.max(46, hy - 82);
        ctx.save();
        // Little square preview frame behind center
        ctx.fillStyle = "rgba(18, 86, 168, 0.72)";
        ctx.strokeStyle = "rgba(215, 232, 255, 0.85)";
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.roundRect(bx - 16, by - 22, 34, 34, 6); ctx.fill(); ctx.stroke();
        drawSprite(sd.sprite, bx + 1, by - 5, 24, 24, 0.92);
        // Horizontal translucent silver-bordered bar
        const bw = 114, bh = 22;
        ctx.fillStyle = "rgba(28, 36, 62, 0.78)";
        ctx.strokeStyle = "rgba(220, 234, 255, 0.85)";
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.roundRect(bx - bw / 2, by - bh / 2, bw, bh, 7); ctx.fill(); ctx.stroke();
        // Bright pink-magenta progress fill
        const fw = Math.max(6, (bw - 6) * Math.min(1, prog));
        ctx.save();
        ctx.translate(bx - bw / 2 + 3, 0);
        const pg = cachedGradient("crop-progress-fill", () => {
          const gradient = ctx.createLinearGradient(0, 0, bw - 6, 0);
          gradient.addColorStop(0, "#d91679"); gradient.addColorStop(1, "#ff4da6");
          return gradient;
        });
        ctx.fillStyle = pg;
        ctx.beginPath(); ctx.roundRect(0, by - bh / 2 + 3, fw, bh - 6, 4); ctx.fill();
        ctx.restore();
        // Crisp HH:MM:SS text
        ctx.textAlign = "center";
        ctx.font = `900 12.5px ${FONT_FAM}`;
        ctx.lineWidth = 3; ctx.strokeStyle = "#181024";
        ctx.strokeText(fmtHMS(rem), bx, by + 4.5);
        ctx.fillStyle = "#ffffff";
        ctx.fillText(fmtHMS(rem), bx, by + 4.5);
        // Golden sickle icon on right edge
        drawSprite("ico_sickle_harvest", bx + bw / 2 + 6, by + 1, 22, 22, 0.96);
        ctx.restore();
      } else {
        const pot = slot.pot && POTS[slot.pot] ? POTS[slot.pot] : null;
        drawDarkCard(hx, hy - 134, sd.name, 5, [
          { text: `-Đã chín! Nhấp tay không để hái`, col: "#8cff5c" },
          { text: `-Giá trị: +${fmt(sd.gold)} Vàng, +${sd.exp} EXP`, col: "#ffe854" },
          { text: pot ? `-Chậu: ${pot.name}` : `-Chậu Hoa Nguyên Liệu`, col: "#e4f2ff" }
        ]);
      }
    } else if (slot && slot.pot && POTS[slot.pot]) {
      const pot = POTS[slot.pot];
      drawDarkCard(hx, hy - 128, pot.name, pot.goldBonus >= 60 ? 5 : 4, [
        { text: `-Tăng ${pot.expBonus}% exp, ${pot.goldBonus}% vàng`, col: "#ffe854" },
        { text: `-Chậu trống — Chọn hạt để gieo`, col: "#9be8ff" },
        { text: `-Nhấp đúp để Nâng Cấp Chậu`, col: "#e4f2ff" }
      ]);
    }
  }
  if (gameLoopActive) gameLoopFrame = requestAnimationFrame(gameLoop);
}

if (typeof document !== "undefined" && document.addEventListener) {
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stopGameLoop();
    else if (gameLoopUnlocked) startGameLoop();
  });
}

