function drawSprite(key, cx, cy, w, h, alpha = 1) {
  const img = IMAGES[key];
  if (!imageReady(img)) return;
  ctx.save(); ctx.globalAlpha = alpha;
  ctx.drawImage(img, cx - w / 2, cy - h / 2, w, h);
  ctx.restore();
}

// High-tier & Mythical Pots live 60fps animations (aura glow, floating/breathing, elemental sparkles)
// Classic Zing Me KVTM plant animation: stem & leaves stay completely grounded/still, only the blossom head sways gently side-to-side
function drawSwayingPlant(key, cx, cy, w, h, t, phase = 0, splitRatio = 0.56, maxAngle = 0.105) {
  const img = IMAGES[key];
  if (!img || !img.complete || !img.naturalWidth) return;
  const iw = img.naturalWidth, ih = img.naturalHeight;
  const scale = Math.min(w / iw, h / ih);
  const dw = iw * scale, dh = ih * scale;
  const left = cx - dw / 2;
  const top = cy - dh / 2;

  const sySplit = Math.round(ih * splitRatio);
  const dySplit = top + dh * splitRatio;

  // 1) Lower stem & leaves: 100% stationary rooted in the pot
  const stemSrcH = ih - sySplit;
  const stemDstH = dh - (dh * splitRatio);
  if (stemSrcH > 0 && stemDstH > 0) {
    ctx.drawImage(img, 0, sySplit, iw, stemSrcH, left, dySplit, dw, stemDstH);
  }

  // 2) Upper flower blossom head: pivots cleanly at the stem neck and sways gently left & right
  const overlapRatio = 0.04;
  const headSrcH = Math.min(ih, Math.round(ih * (splitRatio + overlapRatio)));
  const headDstH = dh * (headSrcH / ih);
  const angle = Math.sin(t * 2.25 + phase) * maxAngle;
  const shiftX = Math.sin(t * 2.25 + phase) * 1.1;

  ctx.save();
  ctx.translate(cx + shiftX * 0.25, dySplit);
  ctx.rotate(angle);
  ctx.drawImage(img, 0, 0, iw, headSrcH, -dw / 2 + shiftX * 0.5, -dh * splitRatio, dw, headDstH);
  ctx.restore();
}


// KVTM Pot Art R1: independently calibrated soil and plant root anchors, normalized in sprite coordinates.
const POT_SOIL_ANCHORS = {"pot_clay":[0.5,0.27059],"pot_porcelain":[0.63529,0.36471],"pot_gold":[0.50588,0.37647],"pot_frost":[0.48824,0.4],"pot_pearl":[0.51176,0.44118],"pot_elf_m":[0.61765,0.40588],"pot_elf_f":[0.61765,0.37647],"pot_artemis":[0.65882,0.38235],"pot_poseidon":[0.61765,0.38235],"pot_ruby_wing":[0.60588,0.37647],"pot_crystal_swan":[0.5,0.3],"pot_jade_dragon":[0.64118,0.38235],"pot_ocean_mermaid":[0.64706,0.38235],"pot_leo":[0.5,0.206],"pot_libra":[0.51176,0.35882],"pot_gemini":[0.5,0.28235],"pot_phoenix_flame":[0.65294,0.33529],"pot_fire_empress":[0.66471,0.33529],"pot_forest_fairy":[0.64706,0.3],"pot_ice_spirit":[0.65882,0.30588],"pot_lotus_gold":[0.47059,0.29412],"pot_taurus":[0.5,0.16],"pot_sagittarius":[0.5,0.158],"pot_demeter":[0.67059,0.28235],"pot_hera":[0.57647,0.27647],"pot_hestia":[0.65882,0.3],"pot_hermes":[0.63529,0.25294],"pot_square_gold":[0.5,0.38],"pot_artemis_classic":[0.52,0.66],"pot_kirin":[0.51,0.42],"pot_diamond":[0.485,0.405],"pot_cloud_sea":[0.505,0.415],"pot_aries":[0.51,0.415]};
const PLANT_ROOT_ANCHORS = {"flw_sprout":[0.4595,0.9524],"flw_bud":[0.4154,0.98],"flw_purple":[0.5038,0.9539],"flw_pink":[0.5227,0.9605],"flw_snow":[0.4394,0.954],"flw_rose":[0.4735,0.9605],"flw_sunflower":[0.553,0.9638],"flw_red":[0.4735,0.9638],"flw_flame":[0.5189,0.9638],"crop_onion":[0.4811,0.9704],"crop_tomato":[0.5076,0.9638],"crop_cucumber":[0.4621,0.9638],"flw_jelly":[0.5568,0.9638],"crop_monster":[0.5038,0.9605],"flw_coral":[0.4886,0.9638],"flw_marigold":[0.5,0.98],"flw_radish":[0.52,0.95],"crop_bean_red":[0.5,0.98]};
function drawRootedPlant(key, potId, px, py, pw, ph, cx, cy, w, h, t, phase, split, angle) {
  const soil = POT_SOIL_ANCHORS[potId], root = PLANT_ROOT_ANCHORS[key] || [0.5,0.98];
  const img = IMAGES[key];
  const sway = split !== undefined;
  if (soil && img && img.complete && img.naturalWidth) {
    const factor = Math.min(w / img.naturalWidth, h / img.naturalHeight);
    const dw = sway ? img.naturalWidth * factor : w;
    const dh = sway ? img.naturalHeight * factor : h;
    cx = px + (soil[0] - 0.5) * pw - (root[0] - 0.5) * dw;
    cy = py + (soil[1] - 0.5) * ph - (root[1] - 0.5) * dh + 0.7;
  }
  if (sway) drawSwayingPlant(key, cx, cy, w, h, t, phase, split, angle);
  else drawSprite(key, cx, cy, w, h);
}

const POT_ART_R5 = {"pot_clay":{"color":"#ffe2ad","kind":"earth","level":0,"period":3.4,"part":null},"pot_porcelain":{"color":"#fff3f8","kind":"pearl","level":1,"period":3.77,"part":{"base":"pot_porcelain_r5base","sprite":"pot_porcelain_r5part","rect":[48,162,81,226],"pivot":[64.0,171.29],"angle":5,"period":3.1,"label":"Dải lụa tiên"}},"pot_gold":{"color":"#fff0a0","kind":"gold","level":1,"period":4.14,"part":null},"pot_frost":{"color":"#b9f8ff","kind":"ice","level":1,"period":4.51,"part":null},"pot_pearl":{"color":"#ffb3e8","kind":"ruby","level":1,"period":4.88,"part":null},"pot_elf_m":{"color":"#c7ff9d","kind":"leaf","level":1,"period":3.4,"part":{"base":"pot_elf_m_r5base","sprite":"pot_elf_m_r5part","rect":[65,54,110,87],"pivot":[82.82,82.82],"angle":4,"period":3.5,"label":"Chỏm tóc lá"}},"pot_elf_f":{"color":"#c7ff9d","kind":"leaf","level":1,"period":3.77,"part":{"base":"pot_elf_f_r5base","sprite":"pot_elf_f_r5part","rect":[27,61,72,125],"pivot":[65.88,107.29],"angle":5,"period":2.8,"label":"Cánh tiên"}},"pot_artemis":{"color":"#e0caff","kind":"star","level":1,"period":4.14,"part":{"base":"pot_artemis_r5base","sprite":"pot_artemis_r5part","rect":[264,170,294,226],"pivot":[278.59,175.06],"angle":5,"period":3.4,"label":"Sao treo"}},"pot_poseidon":{"color":"#91faff","kind":"water","level":1,"period":4.51,"part":{"base":"pot_poseidon_r5base","sprite":"pot_poseidon_r5part","rect":[46,164,95,209],"pivot":[75.29,169.41],"angle":3,"period":3.7,"label":"Chòm râu thần biển"}},"pot_ruby_wing":{"color":"#ffb3e8","kind":"ruby","level":2,"period":4.88,"part":{"base":"pot_ruby_wing_r5base","sprite":"pot_ruby_wing_r5part","rect":[25,172,55,224],"pivot":[39.53,175.06],"angle":4,"period":3.2,"label":"Ngọc treo"}},"pot_crystal_swan":{"color":"#b9f8ff","kind":"ice","level":2,"period":3.4,"part":{"base":"pot_crystal_swan_r5base","sprite":"pot_crystal_swan_r5part","rect":[102,134,140,179],"pivot":[129.88,171.29],"angle":3,"period":4.1,"label":"Đầu thiên nga trái"}},"pot_jade_dragon":{"color":"#91faff","kind":"water","level":2,"period":3.77,"part":{"base":"pot_jade_dragon_r5base","sprite":"pot_jade_dragon_r5part","rect":[42,130,95,168],"pivot":[82.82,154.35],"angle":3,"period":3.6,"label":"Râu rồng"}},"pot_ocean_mermaid":{"color":"#91faff","kind":"water","level":2,"period":4.14,"part":{"base":"pot_ocean_mermaid_r5base","sprite":"pot_ocean_mermaid_r5part","rect":[44,215,100,253],"pivot":[84.71,224.0],"angle":4,"period":3.1,"label":"Đuôi tiên cá"}},"pot_leo":{"color":"#fff0a0","kind":"gold","level":2,"period":4.51,"part":{"base":"pot_leo_r5base","sprite":"pot_leo_r5part","rect":[220,161,290,220],"pivot":[232,170],"angle":2.0,"period":3.8,"label":"Đuôi tóc tiên nữ"}},"pot_libra":{"color":"#e0caff","kind":"star","level":2,"period":4.88,"part":{"base":"pot_libra_r5base","sprite":"pot_libra_r5part","rect":[23,217,68,251],"pivot":[45.18,210.82],"angle":4,"period":3.9,"label":"Đĩa cân"}},"pot_gemini":{"color":"#e0caff","kind":"star","level":2,"period":3.4,"part":{"base":"pot_gemini_r5base","sprite":"pot_gemini_r5part","rect":[25,206,51,255],"pivot":[37.65,210.82],"angle":5,"period":3.4,"label":"Sao treo Song Tử"}},"pot_phoenix_flame":{"color":"#ffd068","kind":"fire","level":2,"period":3.77,"part":{"base":"pot_phoenix_flame_r5base","sprite":"pot_phoenix_flame_r5part","rect":[221,159,273,204],"pivot":[227.76,193.88],"angle":4,"period":2.9,"label":"Lông cánh phượng"}},"pot_fire_empress":{"color":"#ffd068","kind":"fire","level":2,"period":4.14,"part":{"base":"pot_fire_empress_r5base","sprite":"pot_fire_empress_r5part","rect":[51,127,100,179],"pivot":[86.59,133.65],"angle":3,"period":3.4,"label":"Tóc nữ thần lửa"}},"pot_forest_fairy":{"color":"#c7ff9d","kind":"leaf","level":2,"period":4.51,"part":{"base":"pot_forest_fairy_r5base","sprite":"pot_forest_fairy_r5part","rect":[31,78,83,119],"pivot":[75.29,109.18],"angle":5,"period":2.7,"label":"Cánh tiên pha lê"}},"pot_ice_spirit":{"color":"#b9f8ff","kind":"ice","level":2,"period":4.88,"part":{"base":"pot_ice_spirit_r5base","sprite":"pot_ice_spirit_r5part","rect":[46,140,87,208],"pivot":[75.29,148.71],"angle":4,"period":3.9,"label":"Lọn tóc băng"}},"pot_lotus_gold":{"color":"#ffd068","kind":"fire","level":2,"period":3.4,"part":{"base":"pot_lotus_gold_r5base","sprite":"pot_lotus_gold_r5part","rect":[223,112,268,172],"pivot":[231.53,160.0],"angle":4,"period":3.3,"label":"Lông mào phượng"}},"pot_taurus":{"color":"#fff0a0","kind":"gold","level":2,"period":3.77,"part":{"base":"pot_taurus_r5base","sprite":"pot_taurus_r5part","rect":[35,105,100,171],"pivot":[95,138],"angle":2.0,"period":3.7,"label":"Cánh tiên"}},"pot_sagittarius":{"color":"#e0caff","kind":"star","level":2,"period":4.14,"part":{"base":"pot_sagittarius_r5base","sprite":"pot_sagittarius_r5part","rect":[36,135,106,188],"pivot":[93,149],"angle":2.0,"period":4.2,"label":"Vạt áo choàng"}},"pot_demeter":{"color":"#c7ff9d","kind":"leaf","level":2,"period":4.51,"part":{"base":"pot_demeter_r5base","sprite":"pot_demeter_r5part","rect":[59,138,104,194],"pivot":[88.47,144.94],"angle":3,"period":3.7,"label":"Lọn tóc Demeter"}},"pot_hera":{"color":"#fff3f8","kind":"pearl","level":2,"period":4.88,"part":{"base":"pot_hera_r5base","sprite":"pot_hera_r5part","rect":[49,142,95,194],"pivot":[77.18,146.82],"angle":4,"period":4.0,"label":"Tóc Hera"}},"pot_hestia":{"color":"#ffd068","kind":"fire","level":2,"period":3.4,"part":{"base":"pot_hestia_r5base","sprite":"pot_hestia_r5part","rect":[38,142,80,198],"pivot":[69.65,152.47],"angle":4,"period":3.2,"label":"Dải tóc Hestia"}},"pot_hermes":{"color":"#d3f9ff","kind":"wind","level":2,"period":3.77,"part":{"base":"pot_hermes_r5base","sprite":"pot_hermes_r5part","rect":[40,63,85,96],"pivot":[77.18,88.47],"angle":5,"period":2.8,"label":"Cánh mũ Hermes"}},"pot_square_gold":{"color":"#ffe08a","kind":"gold","level":2,"period":4.0,"part":null},"pot_artemis_classic":{"color":"#cbbcff","kind":"star","level":2,"period":4.3,"part":null}};

function drawAnimatedPot(potId,cx,cy,w,h,t,seedIdx=0){
 const pot=POTS[potId];if(!pot)return;const cfg=POT_ART_R5[potId];if(!cfg){drawSprite(pot.sprite,cx,cy,w,h);return;}
 const p=cfg.part, left=cx-w/2,top=cy-h/2;
 // Rigid local detail animation, static body/soil/footprint. No full-pot transform.
 const time=t+seedIdx*.193;
 if(p&&IMAGES[p.base]?.complete&&IMAGES[p.base]?.naturalWidth&&IMAGES[p.sprite]?.complete&&IMAGES[p.sprite]?.naturalWidth){
  const phase=(time%p.period)/p.period;const wave=Math.sin(phase*Math.PI*2);const angle=wave*p.angle*Math.PI/180;
  if(Math.abs(wave)<.10)drawSprite(pot.sprite,cx,cy,w,h);
  else{
   drawSprite(p.base,cx,cy,w,h);
   ctx.save();ctx.translate(left,top);ctx.scale(w/320,h/320);ctx.translate(p.pivot[0],p.pivot[1]);ctx.rotate(angle);
   ctx.drawImage(IMAGES[p.sprite],p.rect[0]-p.pivot[0],p.rect[1]-p.pivot[1],p.rect[2]-p.rect[0],p.rect[3]-p.rect[1]);ctx.restore();
  }
 }else drawSprite(pot.sprite,cx,cy,w,h);
 // Quiet intermittent sparkles, never a glow covering the whole pot.
 const q=(time/cfg.period)%1;if(q<.26){const f=q/.26;const a=Math.sin(f*Math.PI)*(cfg.level===0?.22:cfg.level===1?.58:.88);const px=cx+w*(-.27+.53*f),py=cy+h*(.19-.29*f);const r=w*(cfg.level===2?.075:.047);
  ctx.save();ctx.translate(px,py);ctx.globalAlpha=a;ctx.fillStyle='#fff';ctx.shadowColor=cfg.color;ctx.shadowBlur=r*1.5;ctx.beginPath();ctx.moveTo(0,-r);ctx.quadraticCurveTo(r*.16,-r*.16,r,0);ctx.quadraticCurveTo(r*.16,r*.16,0,r);ctx.quadraticCurveTo(-r*.16,r*.16,-r,0);ctx.quadraticCurveTo(-r*.16,-r*.16,0,-r);ctx.fill();ctx.restore();
 }
 if(cfg.level===2){const phase=(time*.43+seedIdx*.11)%1;const a=Math.sin(phase*Math.PI)*.65;const px=cx+w*.27+Math.sin(time*1.7)*w*.035,py=cy+h*(.16-.40*phase);ctx.save();ctx.globalAlpha=a;ctx.fillStyle=cfg.color;ctx.shadowColor=cfg.color;ctx.shadowBlur=3;ctx.beginPath();if(cfg.kind==='ice'||cfg.kind==='star'){ctx.moveTo(px,py-2);ctx.lineTo(px+1.3,py);ctx.lineTo(px,py+2);ctx.lineTo(px-1.3,py);ctx.closePath();}else ctx.arc(px,py,cfg.kind==='water'?1.6:1.15,0,Math.PI*2);ctx.fill();ctx.restore();}
}

