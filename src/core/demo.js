// Deterministic full-feature fixture for the explicitly selected local Demo
// profile. This is test content, not a recovered VNG account or economy table.
function initDemoProfile() {
  initCareer();
  // initCareer() intentionally leaves account-history repair to restoreProgress();
  // the Demo fixture runs first, so create those defaults before populating them.
  repairCareer();
  const now = Date.now();
  Object.assign(STATE, {
    level: 500,
    exp: 0,
    expNext: expRequired(500),
    gold: 999999999,
    clover: 999999,
    xu: 9999,
    arenaScore: 5000,
    netEnergy: 999,
    twilightSec: 3600,
    kingdomBoostActive: true,
    floor20Unlocked: true,
    fireflyCount: 999,
    fireflyEggSec: 60,
    questRound: 3,
    map: "ground",
    floorBottom: 1,
    selectedTool: null,
    visitingFriend: null,
    xmasGiftClaimed: false,
    goatBlessed: true,
    ores: { copper: 9999, silver: 9999, gold: 9999 },
    personalSkills: { expLv: 10, goldLv: 10, timeLv: 10, rateLv: 10, points: 100 },
    expedition: { tickets: 99, freeLeft: 3, cleared: Object.fromEntries(EXPEDITION_STAGES.map(st => [st.id, 5])) }
  });

  for (const catalog of [SEEDS, POTS, FERTILIZERS, DECORS, MUSH_DECORS, CARE_ITEMS, GUARDIAN_PETS]) {
    for (const id of Object.keys(catalog)) STATE.inventory[id] = 99;
  }
  Object.assign(STATE.inventory, {
    item_vial_pink: 99,
    item_vial_orange: 999,
    gem_rainbow: 15,
    gem_moonstone: 99,
    tool_watering_can: 99,
    bug_net: 99,
    item_banana: 99,
    item_lollipop: 99
  });

  STATE.cloudProgress = {
    highest: 20,
    rainbow: 5,
    questStart: 0,
    questClaimed: Array.from({ length: 19 }, (_, i) => i + 2),
    rainbowStart: 0,
    rainbowClaimed: [1, 2, 3, 4, 5]
  };

  // A varied but fully unlocked garden for feature testing. Some crops are
  // ripe, some are still growing, and every cloud floor has usable pots.
  const potIds = Object.keys(POTS);
  for (let floor = 1; floor <= 20; floor++) {
    STATE.floors[floor].forEach((slot, index) => {
      const seedIds = Object.keys(SEEDS);
      const seed = seedIds[(floor + index) % seedIds.length];
      const ripe = index < 3;
      Object.assign(slot, {
        pot: potIds[(floor + index) % potIds.length],
        seed,
        plantedAt: now - (ripe ? SEEDS[seed].growSec * 1000 : Math.floor(SEEDS[seed].growSec * 500)),
        watered: true,
        fertilized: false,
        fertBoost: 0,
        bug: null,
        decor: null
      });
    });
  }

  for (const monkey of Object.values(STATE.monkeys)) {
    Object.assign(monkey, { petId: "pet_monkey", fedUntil: now + 30 * 60 * 1000, eatAnim: 0, lastAutoCatch: 0 });
  }
  for (const item of WAREHOUSE_ITEMS) item.count = 999;
  for (const machine of Object.values(STATE.mushMachines)) {
    machine.level = 5;
    machine.lastCollectAt = now;
  }
  for (const tree of STATE.forestTrees) {
    tree.hp = tree.maxHp;
    tree.regrowAt = 0;
  }
  STATE.kingdomStars.forEach(star => { star.level = 10; star.active = true; });
  refreshStarLabels();

  STATE.battle.gearSchema=2;STATE.battle.nextGearId=1;STATE.battle.result=null;STATE.battle.rewardApplied=false;STATE.battle.bag=[];
  STATE.battle.allies.forEach(warrior => {
    warrior.lvl = 100;
    Object.keys(warrior.gear).forEach(key => { warrior.gear[key] = makeGear(key, 5); });
    const combat = warriorCombatStats(warrior);
    warrior.maxHp = combat.hp;
    warrior.hp = combat.hp;
    warrior.lunge = 0;
  });
  STATE.battle.enemies.forEach(enemy => { enemy.hp = enemy.maxHp; enemy.lunge = 0; });
  STATE.battle.active = false;
  STATE.battle.timer = 0;
  STATE.battle.turn = 0;

  STATE.stats = {
    cropHarvested: 10000,
    harvested: 10000,
    watered: 10000,
    fertilized: 5000,
    planted: 10000,
    bugsCaught: 2500,
    monkeysFed: 500,
    potsUpgraded: 500,
    arenaWins: 250
  };
  STATE.career.story = { chapter: STORY.length, base: { ...STATE.stats } };
  STATE.career.questBaseline = { ...STATE.stats };
  STATE.career.lastExpedition = null;
  STATE.daily = null;
  syncDaily(now);
  STATE.daily.arenaAttempts = 0;
  updateSlotRate(STATE.floors[1][0]);
}