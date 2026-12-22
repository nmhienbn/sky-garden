function initGardens() {
  const now = Date.now();
  const makeSlot = (pot, seed, decor, ready = false, bug = null) => ({
    pot, seed, decor, plantedAt: seed ? (ready ? now - 60000 : now - 1500) : 0,
    watered: !!ready, fertBoost: ready ? 1 : 0, bug
  });
  const tierPots = ["pot_gold", "pot_porcelain", "pot_leo", "pot_gemini", "pot_frost", "pot_pearl", "pot_ruby_wing", "pot_crystal_swan", "pot_jade_dragon", "pot_ocean_mermaid", "pot_libra", "pot_phoenix_flame", "pot_elf_m", "pot_elf_f", "pot_artemis", "pot_poseidon", "pot_taurus", "pot_sagittarius"];
  const tierSeeds = ["flw_pink", "flw_purple", "flw_snow", "flw_rose", "flw_sunflower", "flw_flame", "flw_red"];
  const mixDecors = (f, i) => {
    if (f === 1 || f === 18) return i < 3 ? "dec_clover" : (i < 6 ? "dec_chime" : "dec_fairy");
    if (f === 2 || f === 19) return "dec_mask";
    if (f % 4 === 3) return i < 7 ? "dec_lantern" : "dec_bauble";
    if (f % 4 === 0) return i < 3 ? "dec_crescent" : (i < 6 ? "dec_swan" : "dec_medal");
    return i < 5 ? "dec_fan" : "dec_medal";
  };
  for (let f = 1; f <= 19; f++) {
    const pId = f === 1 ? "pot_forest_fairy" : f === 2 ? "pot_fire_empress" : f === 3 ? "pot_leo" : f === 4 ? "pot_gemini" : f === 5 ? "pot_taurus" : f === 5 ? "pot_lotus_gold" : f === 6 ? "pot_ice_spirit" : f === 19 ? "pot_phoenix_flame" : tierPots[(f - 1) % tierPots.length];
    const sId = f === 1 ? "flw_pink" : f === 2 ? "flw_purple" : f === 19 ? "flw_flame" : tierSeeds[(f - 1) % tierSeeds.length];
    STATE.floors[f] = Array.from({ length: 9 }, (_, i) => {
      const slotPot = (f === 3 && i === 4) ? "pot_libra" : (f === 5 && i === 4) ? "pot_sagittarius" : pId;
      const initBug = (i === 2 && f % 2 === 1) ? "bug_caterpillar" : ((i === 6 && f % 2 === 0) ? "bug_beetle" : null);
      return makeSlot(slotPot, sId, mixDecors(f, i), (i + f) % 2 === 0, initBug);
    });
    STATE.monkeys[f] = { petId: (f % 4 === 0) ? "pet_dolphin" : (f % 3 === 0) ? "pet_squirrel" : (f % 3 === 2 && f > 2) ? "pet_dolphin" : "pet_monkey", fedUntil: 0, eatAnim: 0, lastAutoCatch: 0 };
  }
  STATE.floors[20] = Array.from({ length: 9 }, (_, i) => makeSlot(
    ["pot_poseidon", "pot_demeter", "pot_hera", "pot_hestia", "pot_hermes", "pot_poseidon", "pot_demeter", "pot_hera", "pot_sagittarius"][i],
    null, null, false, null
  ));
  STATE.monkeys[20] = { petId: null, fedUntil: 0, eatAnim: 0, lastAutoCatch: 0 };
  STATE.lastBugSpawnAt = now;
  // Seed classic golden coins gleaming on Floor 1 cloud right in front of pots (sweep mouse to pick up!)
  for (let ci = 0; ci < 5; ci++) {
    STATE.droppedCoins.push({
      map: "clouds", floor: 1, x: 278 + ci * 132 + 12, y: 454,
      vx: 0, vy: 0, groundY: 454, value: 12000, age: 0, collecting: false
    });
  }

  const twCoords = [
    [182, 198], [352, 198], [522, 198], [692, 198],
    [98,  270], [268, 270], [438, 270], [608, 270], [778, 270],
    [182, 342], [352, 342], [522, 342], [692, 342],
    [98,  414], [268, 414], [438, 414], [608, 414], [778, 414]
  ];
  const twDefaultPots = ["pot_leo", "pot_gemini", "pot_libra", "pot_phoenix_flame", "pot_taurus", "pot_poseidon"];
  const twDefaultVegs = ["crop_tomato", "crop_onion", "crop_cucumber"];
  STATE.twilightSlots = twCoords.map(([x, y], i) => ({
    x, y,
    pot: twDefaultPots[i % twDefaultPots.length],
    seed: twDefaultVegs[i % twDefaultVegs.length],
    plantedAt: i % 2 === 0 ? now - 60000 : now - 2000,
    watered: i % 2 === 0, fertBoost: 0, bug: null
  }));

  // Harmonious 12-pot symmetrical clearing layouts framing Lò Luyện Nấm (top-left) & Suối Nguồn (Floor 2 center)
  const mushF1Coords = [
    [365, 294], [472, 294], [579, 294], [686, 294], [793, 294],
    [168, 404], [275, 404], [382, 404], [489, 404], [596, 404], [703, 404], [810, 404]
  ];
  const mushF2Coords = [
    [365, 304], [472, 318], [579, 318], [686, 304], [793, 292],
    [168, 412], [275, 412], [382, 412], [489, 412], [596, 412], [703, 412], [810, 412]
  ];
  STATE.mushroomSlots = mushF1Coords.map(([x, y], i) => ({
    x, y, pot: (i % 2 === 0 ? "pot_leo" : "pot_porcelain"), seed: "crop_monster",
    plantedAt: i % 3 === 0 ? now - 2500 : now - 60000, watered: true, fertBoost: 0, bug: null
  }));
  STATE.mushroomFloor2 = mushF2Coords.map(([x, y], i) => ({
    x, y, pot: (i % 2 === 0 ? "pot_ruby_wing" : "pot_gemini"), seed: "flw_jelly",
    plantedAt: i % 3 === 1 ? now - 2500 : now - 60000, watered: true, fertBoost: 0, bug: null
  }));
  STATE.mushroomDecors = {
    1: [
      { id: "mush_dec_cluster",    x: 102, y: 342, s: 1.05 },
      { id: "mush_dec_purple",     x: 104, y: 424, s: 0.92 },
      { id: "mush_dec_fern",       x: 325, y: 356, s: 0.90 },
      { id: "mush_dec_fern",       x: 534, y: 356, s: 0.90 },
      { id: "mush_dec_fern",       x: 744, y: 356, s: 0.90 },
      { id: "mush_dec_bush",       x: 242, y: 454, s: 0.92 },
      { id: "mush_dec_bush",       x: 492, y: 456, s: 0.94 },
      { id: "mush_dec_bush",       x: 742, y: 454, s: 0.92 },
      { id: "mush_dec_neon",       x: 866, y: 336, s: 1.02 },
      { id: "mush_dec_glowflower", x: 862, y: 428, s: 0.95 }
    ],
    2: [
      { id: "mush_dec_cluster",    x: 104, y: 348, s: 1.04 },
      { id: "mush_dec_glowflower", x: 108, y: 428, s: 0.96 },
      { id: "mush_dec_fern",       x: 324, y: 364, s: 0.92 },
      { id: "mush_dec_fern",       x: 744, y: 362, s: 0.92 },
      { id: "mush_dec_bush",       x: 332, y: 456, s: 0.94 },
      { id: "mush_dec_bush",       x: 646, y: 456, s: 0.94 },
      { id: "mush_dec_neon",       x: 866, y: 342, s: 1.05 },
      { id: "mush_dec_purple",     x: 864, y: 428, s: 0.94 }
    ]
  };

  const clamCoords = [
    [265, 200], [440, 200], [615, 200],
    [340, 295], [515, 295], [690, 295],
    [265, 392], [440, 392], [615, 392]
  ];
  STATE.pearlClams = clamCoords.map(([x, y], i) => ({
    x, y, readyAt: i < 7 ? 0 : now + 9000
  }));

  const ghCoords = [];
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      ghCoords.push([215 + c * 155 + (r % 2) * 32, 235 + r * 72]);
    }
  }
  const ghSeeds = ["crop_monster", "flw_jelly", "flw_coral", "flw_marigold", "flw_radish"];
  STATE.greenhouseSlots = ghCoords.map(([x, y], i) => ({
    x, y, seed: ghSeeds[i % ghSeeds.length],
    plantedAt: i % 4 === 0 ? now - 2000 : now - 60000, watered: true, fertBoost: 0
  }));

  STATE.roomFireflies = Array.from({ length: 6 }, (_, i) => ({
    x: 250 + i * 90, y: 210 + (i % 3) * 80,
    baseX: 250 + i * 90, baseY: 210 + (i % 3) * 80,
    ph: i * 1.15, r: 6 + (i % 3)
  }));
}

