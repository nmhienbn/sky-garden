// R17b gear, combat, migration and arena regression suite.
// Written from docs/WORK_ORDER_R17B.md, not from implementation details.
const fs = require('fs');
const vm = require('vm');
const crypto = require('crypto');
const assert = require('node:assert/strict');
const { TextDecoder } = require('node:util');

let assertions = 0;
const SCRIPTS = [
  'assets/registry', 'data/catalogs', 'core/state', 'gameplay/mushroom-machines',
  'gameplay/garden-init', 'gameplay/garden-actions', 'gameplay/gear',
  'gameplay/combat', 'ui/hud-dock', 'ui/upgrade-and-activities',
  'core/progression', 'core/cloud-progression', 'gameplay/farming',
  'core/persistence', 'gameplay/arena', 'render/sprites'
];
const GEAR_SLOTS = ['helm', 'armor', 'weapon', 'gem1', 'gem2', 'gem3', 'gem4'];

function plain(value) {
  return value && typeof value === 'object' ? JSON.parse(JSON.stringify(value)) : value;
}
function ok(value, label) { assert.ok(value, label); assertions++; }
function equal(actual, expected, label) {
  assert.deepEqual(plain(actual), plain(expected), label);
  assertions++;
}
function check(t, expression, label) {
  assert.ok(t.run(expression), label || expression);
  assertions++;
}
function makeContext(options = {}) {
  const storage = options.storage || new Map();
  const writes = options.writes || [];
  const elements = options.elements || {};
  let now = options.now ?? 1700000000000;
  const context = vm.createContext({
    console: { log: console.log.bind(console), warn() {}, error: console.error.bind(console) },
    TextDecoder,
    atob: s => Buffer.from(s, 'base64').toString('binary'),
    localStorage: {
      getItem: k => storage.get(String(k)) ?? null,
      setItem: (k, v) => {
        const key = String(k), value = String(v);
        storage.set(key, value);
        writes.push({ key, value });
      },
      removeItem: k => storage.delete(String(k))
    },
    location: { reload() {} },
    window: { addEventListener() {} },
    document: {
      addEventListener() {},
      getElementById: id => elements[id] || null,
      querySelectorAll: () => []
    },
    setInterval() {},
    setTimeout() {},
    queueMicrotask: f => f()
  });
  vm.runInContext(
    `const VW=972,VH=594;const RealDate=Date;Date=class extends RealDate{constructor(...args){super(...(args.length?args:[${now}]));}static now(){return ${now};}};` +
    `const SFX=new Proxy({muted:false},{get:(o,k)=>k in o?o[k]:()=>{}});const BGM={setMuted(){}};`,
    context
  );
  for (const file of SCRIPTS) {
    vm.runInContext(fs.readFileSync('src/' + file + '.js', 'utf8'), context, { filename: file + '.js' });
  }
  const t = {
    context,
    storage,
    writes,
    elements,
    run: s => vm.runInContext(s, context),
    setNow(value) {
      now = value;
      vm.runInContext(`Date=class extends RealDate{constructor(...args){super(...(args.length?args:[${value}]));}static now(){return ${value};}};`, context);
    }
  };
  // Keep UI side effects out of domain assertions.
  t.run('showToast=()=>{};updateHUD=()=>{};renderDock=()=>{};addFloatText=()=>{};addBurst=()=>{};gainExp=()=>{};');
  t.run('globalThis.seededRandom=' + seededRandom.toString() + ';');
  return t;
}
function boot(options = {}) {
  const t = makeContext(options);
  t.run('initGardens();initCareer();restoreProgress();');
  return t;
}
function gearItem(id, slot, stars, extra = {}) {
  const sprites = { helm: 'gear_helm', armor: 'gear_armor', weapon: 'gear_weapon', gem1: 'gear_gem', gem2: 'gear_ring', gem3: 'orb_red', gem4: 'orb_blue' };
  return { id, slot, name: `Test ${id}`, sprite: sprites[slot] || 'gear_helm', stars, ...extra };
}
function setBag(t, items) {
  t.run(`STATE.battle.bag=JSON.parse(${JSON.stringify(JSON.stringify(items))});`);
}
function setGear(t, warriorIndex, gear) {
  t.run(`STATE.battle.allies[${warriorIndex}].gear=JSON.parse(${JSON.stringify(JSON.stringify(gear))});`);
}
function allGearIds(t) {
  return t.run(`(() => {
    const ids = [];
    for (const w of STATE.battle.allies) {
      for (const k of Object.keys(w.gear || {})) {
        const item = w.gear[k];
        if (item) ids.push(item.id);
      }
    }
    for (const item of STATE.battle.bag) ids.push(item.id);
    return ids;
  })()`);
}
function uniqueIds(t) {
  const ids = allGearIds(t);
  return ids.length === new Set(ids).size;
}
function validIn(t, envelope) {
  vm.runInContext('globalThis.__candidate=' + JSON.stringify(envelope), t.context);
  return t.run('validSave(__candidate)');
}
function restoreWith(envelope, key = 'kvtm_save_v13') {
  const storage = new Map([[key, JSON.stringify(envelope)]]);
  const t = makeContext({ storage });
  t.run('initGardens();initCareer();');
  const loaded = t.run('restoreProgress()');
  return { t, storage, loaded };
}
function legacyEnvelope(version) {
  const t = boot();
  t.run(`
    const slots = ['helm','armor','weapon','gem1','gem2','gem3','gem4'];
    const values = [4,3,5,2,0,1,4];
    STATE.battle.allies.forEach((w, i) => {
      w.lvl = 10 + i;
      w.gear = {};
      slots.forEach((slot, j) => { w.gear[slot] = values[j]; });
    });
    STATE.battle.bag = [
      { id: 'legacy-bag-1', slot: 'helm', name: 'Đồ cũ 1', sprite: 'gear_helm', stars: 2, hp: 999, atk: 888, rage: 7 },
      { id: 'legacy-bag-2', slot: 'gem1', name: 'Đồ cũ 2', sprite: 'gear_gem', stars: 3, hp: 777, atk: 666, rage: 6 }
    ];
    delete STATE.battle.gearSchema;
    delete STATE.battle.nextGearId;
    delete STATE.battle.result;
    delete STATE.battle.rewardApplied;
  `);
  const payload = JSON.parse(t.run('JSON.stringify(snapshotProgress())'));
  return { version, savedAt: 1700000000000, payload };
}
function validV13Envelope() {
  const t = boot();
  t.run(`
    saveReady = false;
    STATE.battle.nextGearId = 1;
    STATE.battle.bag = [makeGear('helm', 2), makeGear('gem1', 3), makeGear('gem3', 3)];
    STATE.battle.allies[0].gear.helm = makeGear('helm', 4);
    STATE.battle.allies[0].gear.gem2 = makeGear('gem2', 1);
  `);
  const payload = JSON.parse(t.run('JSON.stringify(snapshotProgress())'));
  return { version: 13, savedAt: 1700000000000, payload };
}
function seededRandom(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function arenaContext(storage) {
  const t = makeContext({ storage });
  t.run('initGardens();initCareer();restoreProgress();');
  t.run(`
    saveReady = false;
    STATE.level = 20; STATE.exp = 0; STATE.expNext = expRequired(20);
    STATE.map = 'arena'; STATE.visitingFriend = null; STATE.forestBoss.active = false;
    STATE.gold = 100000; STATE.clover = 0; STATE.arenaScore = 0;
    STATE.stats.arenaWins = 0; STATE.inventory.item_vial_orange = 0;
    syncDaily(); STATE.daily.arenaAttempts = 0;
    STATE.battle.active = false; STATE.battle.result = null;
    STATE.battle.rewardApplied = false; STATE.battle.turn = 0; STATE.battle.timer = 0;
    STATE.battle.allies.forEach(w => {
      w.lvl = 100;
      w.gear = {};
      for (const slot of ['helm','armor','weapon','gem1','gem2','gem3','gem4']) w.gear[slot] = makeGear(slot, 5);
    });
    STATE.battle.enemies.forEach(e => { e.maxHp = 20000; e.hp = 20000; e.atk = 1; });
    Math.random = () => 0.5;
    saveReady = true;
  `);
  return t;
}
function arenaReward(t) {
  return plain(t.run(`({
    gold: STATE.gold,
    score: STATE.arenaScore,
    wins: STATE.stats.arenaWins,
    vials: STATE.inventory.item_vial_orange || 0,
    clover: STATE.clover,
    attempts: STATE.daily.arenaAttempts
  })`));
}

// --- gearStats: exact derived HP/ATK for every slot and star tier. ---
{
  const t = boot();
  const hpPerStar = { helm: 145, armor: 145, weapon: 0, gem1: 145, gem2: 145, gem3: 145, gem4: 145 };
  const atkPerStar = { helm: 0, armor: 0, weapon: 55, gem1: 26, gem2: 0, gem3: 26, gem4: 0 };
  for (const slot of GEAR_SLOTS) {
    for (let stars = 1; stars <= 5; stars++) {
      equal(t.run(`gearStats('${slot}',${stars}).hp`), hpPerStar[slot] * stars, `gearStats ${slot} ${stars} HP`);
      equal(t.run(`gearStats('${slot}',${stars}).atk`), atkPerStar[slot] * stars, `gearStats ${slot} ${stars} ATK`);
    }
  }
}

// --- Migration preserves combat numbers, is idempotent, and ignores stored stats. ---
{
  const t = boot();
  t.run(`
    const w = STATE.battle.allies[0];
    w.lvl = 12;
    w.gear = { helm: 4, armor: 3, weapon: 5, gem1: 2, gem2: 0, gem3: 1, gem4: 4 };
    STATE.battle.bag = [
      { id: 'old-a', slot: 'helm', name: 'Cũ A', sprite: 'gear_helm', stars: 2, hp: 1, atk: 2, rage: 3 },
      { id: 'old-b', slot: 'gem1', name: 'Cũ B', sprite: 'gear_gem', stars: 3, hp: 4, atk: 5, rage: 6 }
    ];
    delete STATE.battle.gearSchema;
    delete STATE.battle.nextGearId;
    delete STATE.battle.result;
    delete STATE.battle.rewardApplied;
  `);
  const before = plain(t.run('warriorCombatStats(STATE.battle.allies[0])'));
  t.run('migrateGear()');
  const after = plain(t.run('warriorCombatStats(STATE.battle.allies[0])'));
  equal(after, before, 'warriorCombatStats identical before/after migrateGear');
  check(t, 'STATE.battle.gearSchema===2', 'migration sets schema 2');
  check(t, 'Number.isSafeInteger(STATE.battle.nextGearId)&&STATE.battle.nextGearId>=1', 'migration creates nextGearId');
  check(t, `STATE.battle.allies[0].gear.gem2===null`, 'zero stars becomes null');
  check(t, `STATE.battle.allies[0].gear.helm.slot==='helm'&&STATE.battle.allies[0].gear.helm.stars===4`, 'numeric stars become item');
  check(t, `STATE.battle.bag.every(it=>it.id!=='old-a'&&it.id!=='old-b')`, 'bag items receive new ids');
  ok(uniqueIds(t), 'migrated bag and equipped ids are unique');
  const snapshot = t.run('JSON.stringify(STATE.battle)');
  t.run('migrateGear()');
  equal(t.run('JSON.stringify(STATE.battle)'), snapshot, 'migrateGear is idempotent');

  const beforeStored = plain(t.run('warriorCombatStats(STATE.battle.allies[0])'));
  t.run(`
    STATE.battle.allies[0].gear.helm.hp = 999999;
    STATE.battle.allies[0].gear.helm.atk = 999999;
    STATE.battle.allies[0].gear.helm.rage = 99;
  `);
  const stats = plain(t.run('warriorCombatStats(STATE.battle.allies[0])'));
  equal(stats, beforeStored, 'stored hp/atk/rage are ignored');
  const derived = plain(t.run(`(() => {
    const w = STATE.battle.allies[0], base = warriorCombatStats({ ...w, gear: {} });
    let hp = base.baseHp, atk = base.baseAtk;
    for (const slot of ['helm','armor','weapon','gem1','gem2','gem3','gem4']) {
      const item = w.gear[slot];
      if (!item) continue;
      const bonus = gearStats(slot, item.stars);
      hp += bonus.hp; atk += bonus.atk;
    }
    return { baseHp: base.baseHp, baseAtk: base.baseAtk, hp, atk };
  })()`));
  equal(stats, derived, 'combat stats are derived from slots and stars');
}

// --- Old saves v8-v13 load and migrate. ---
for (const version of [8, 9, 10, 11, 12, 13]) {
  const envelope = legacyEnvelope(version);
  const key = version === 13 ? 'kvtm_save_v13' : `kvtm_save_v${version}`;
  const { t, loaded } = restoreWith(envelope, key);
  equal(loaded, true, `v${version} save loads`);
  check(t, 'STATE.battle.gearSchema===2', `v${version} migrates to schema 2`);
  check(t, `STATE.battle.allies.every(w=>['helm','armor','weapon','gem1','gem2','gem3','gem4'].every(k=>w.gear[k]===null||(typeof w.gear[k]==='object'&&Number.isInteger(w.gear[k].stars))))`, `v${version} gear is item-or-null`);
  check(t, `STATE.battle.allies[0].gear.gem2===null`, `v${version} zero stars becomes null`);
  check(t, `STATE.battle.bag.every(it=>it.id!=='legacy-bag-1'&&it.id!=='legacy-bag-2')`, `v${version} bag ids regenerated`);
  ok(uniqueIds(t), `v${version} migrated ids are unique`);
  const stats = plain(t.run('warriorCombatStats(STATE.battle.allies[0])'));
  equal(stats.hp, stats.baseHp + 14 * 145, `v${version} migrated HP matches old formula`);
  equal(stats.atk, stats.baseAtk + 5 * 55 + 3 * 26, `v${version} migrated ATK matches old formula`);
}

// --- Strict schema-2 validation rejects corrupt gear. ---
{
  const t = boot();
  const base = validV13Envelope();
  ok(validIn(t, base), 'baseline schema-2 save is valid');
  const cases = [];
  {
    const e = plain(base); e.payload.state.battle.bag[0].slot = 'boots'; cases.push(['bad bag slot', e]);
  }
  {
    const e = plain(base); e.payload.state.battle.allies[0].gear.helm.slot = 'boots'; cases.push(['bad equipped slot', e]);
  }
  {
    const e = plain(base); e.payload.state.battle.bag[0].stars = 0; cases.push(['stars 0', e]);
  }
  {
    const e = plain(base); e.payload.state.battle.bag[0].stars = 6; cases.push(['stars 6', e]);
  }
  {
    const e = plain(base); e.payload.state.battle.bag[0].stars = 2.5; cases.push(['fractional stars', e]);
  }
  {
    const e = plain(base); delete e.payload.state.battle.bag[0].id; cases.push(['missing id', e]);
  }
  {
    const e = plain(base); delete e.payload.state.battle.bag[0].slot; cases.push(['missing slot', e]);
  }
  {
    const e = plain(base); delete e.payload.state.battle.bag[0].stars; cases.push(['missing stars', e]);
  }
  {
    const e = plain(base); delete e.payload.state.battle.bag[0].name; cases.push(['missing name', e]);
  }
  {
    const e = plain(base); delete e.payload.state.battle.bag[0].sprite; cases.push(['missing sprite', e]);
  }
  {
    const e = plain(base); e.payload.state.battle.bag[1].id = e.payload.state.battle.bag[0].id; cases.push(['duplicate bag ids', e]);
  }
  {
    const e = plain(base); e.payload.state.battle.allies[0].gear.helm.id = e.payload.state.battle.bag[0].id; cases.push(['duplicate bag/equipped id', e]);
  }
  {
    const e = plain(base);
    e.payload.state.battle.bag = Array.from({ length: 17 }, (_, i) => gearItem(`overflow-${i}`, 'helm', 1));
    cases.push(['bag over 16', e]);
  }
  for (const [label, envelope] of cases) {
    equal(validIn(t, envelope), false, `${label} rejected by validSave`);
  }
  const restoreCases = cases.filter(([label]) => ['bad bag slot', 'duplicate bag ids', 'bag over 16'].includes(label));
  for (const [label, envelope] of restoreCases) {
    const { t: rt, loaded } = restoreWith(envelope);
    equal(loaded, false, `${label} rejected by restoreProgress`);
    check(rt, 'saveBlocked===true', `${label} blocks writes`);
  }
}

// --- Equip, swap, gem movement, unequip and refusal atomicity. ---
{
  const t = boot();
  t.run('STATE.gold=123456;STATE.battle.active=false;STATE.forestBoss.active=false;STATE.visitingFriend=null;');
  const old = gearItem('old-helm', 'helm', 5);
  setGear(t, 0, { helm: old, armor: null, weapon: null, gem1: null, gem2: null, gem3: null, gem4: null });
  const target = gearItem('new-helm', 'helm', 2);
  const bag = Array.from({ length: 15 }, (_, i) => gearItem(`fill-${i}`, 'armor', 1));
  bag.push(target);
  setBag(t, bag);
  equal(t.run(`equipGear(0,15,'helm')`), true, 'swap works with a full bag');
  check(t, `STATE.battle.allies[0].gear.helm.id==='new-helm'`, 'new item equipped');
  check(t, `STATE.battle.bag.length===16&&STATE.battle.bag.some(it=>it.id==='old-helm')`, 'old item returns to full bag');
  check(t, `!STATE.battle.bag.some(it=>it.id==='new-helm')`, 'equipped item leaves bag');
  check(t, 'STATE.gold===123456', 'equip does not change gold');

  // Weaker swaps are allowed.
  setGear(t, 0, { helm: gearItem('strong', 'helm', 5), armor: null, weapon: null, gem1: null, gem2: null, gem3: null, gem4: null });
  setBag(t, [gearItem('weak', 'helm', 1)]);
  equal(t.run(`equipGear(0,0,'helm')`), true, 'weaker swap allowed');
  check(t, `STATE.battle.allies[0].gear.helm.id==='weak'`, 'weaker item equipped');

  // A gem item can be placed in any gem slot.
  setGear(t, 0, { helm: null, armor: null, weapon: null, gem1: null, gem2: null, gem3: gearItem('old-gem3', 'gem3', 4), gem4: null });
  setBag(t, [gearItem('moving-gem', 'gem1', 3)]);
  equal(t.run(`equipGear(0,0,'gem3')`), true, 'gem moves to another gem slot');
  check(t, `STATE.battle.allies[0].gear.gem3.id==='moving-gem'`, 'gem equipped in requested slot');
  check(t, `STATE.battle.bag.some(it=>it.id==='old-gem3')`, 'replaced gem returns to bag');

  // Unequip is refused at a full bag, then works with one free slot.
  setGear(t, 0, { helm: gearItem('worn', 'helm', 3), armor: null, weapon: null, gem1: null, gem2: null, gem3: null, gem4: null });
  setBag(t, Array.from({ length: 16 }, (_, i) => gearItem(`full-${i}`, 'armor', 1)));
  equal(t.run(`unequipGear(0,'helm')`), false, 'unequip refused at full bag');
  check(t, `STATE.battle.allies[0].gear.helm.id==='worn'&&STATE.battle.bag.length===16`, 'refused unequip changes nothing');
  t.run('STATE.battle.bag.pop()');
  equal(t.run(`unequipGear(0,'helm')`), true, 'unequip works with space');
  check(t, `STATE.battle.allies[0].gear.helm===null&&STATE.battle.bag.length===16&&STATE.battle.bag.some(it=>it.id==='worn')`, 'unequipped item enters bag');
}

// --- Refused enhance/fuse/lucky/equip actions never change gold. ---
{
  const t = boot();
  setGear(t, 0, { helm: gearItem('enhance-me', 'helm', 2), armor: gearItem('eq-a', 'armor', 2), weapon: null, gem1: null, gem2: null, gem3: null, gem4: null });
  setBag(t, [gearItem('bag-a', 'helm', 2), gearItem('bag-b', 'armor', 2)]);
  t.run('STATE.gold=500;STATE.battle.active=true;STATE.forestBoss.active=false;STATE.visitingFriend=null;');
  for (const [label, expression] of [
    ['enhance during battle', `enhanceGear(0,'helm')`],
    ['fuse during battle', 'fuseGear()'],
    ['lucky during battle', 'luckyGear()'],
    ['equip during battle', `equipGear(0,0,'helm')`]
  ]) {
    equal(t.run(expression), false, label);
    check(t, 'STATE.gold===500', `${label} leaves gold unchanged`);
  }
  t.run('STATE.battle.active=false;STATE.visitingFriend={rank:1};');
  for (const [label, expression] of [
    ['enhance while visiting', `enhanceGear(0,'helm')`],
    ['fuse while visiting', 'fuseGear()'],
    ['lucky while visiting', 'luckyGear()'],
    ['equip while visiting', `equipGear(0,0,'helm')`]
  ]) {
    equal(t.run(expression), false, label);
    check(t, 'STATE.gold===500', `${label} leaves gold unchanged`);
  }
  t.run('STATE.visitingFriend=null;STATE.gold=0;');
  for (const [label, expression] of [
    ['enhance without gold', `enhanceGear(0,'helm')`],
    ['fuse without gold', 'fuseGear()'],
    ['lucky without gold', 'luckyGear()']
  ]) {
    equal(t.run(expression), false, label);
    check(t, 'STATE.gold===0', `${label} leaves gold unchanged`);
  }
  // Full bag refuses lucky without charging.
  t.run('STATE.gold=50000;');
  setBag(t, Array.from({ length: 16 }, (_, i) => gearItem(`lucky-full-${i}`, 'helm', 1)));
  equal(t.run('luckyGear()'), false, 'lucky refused at full bag');
  check(t, 'STATE.gold===50000&&STATE.battle.bag.length===16', 'full-bag lucky leaves gold and bag unchanged');
}

// --- Enhance and fuse costs/rules. ---
{
  const t = boot();
  for (let stars = 1; stars <= 4; stars++) {
    equal(t.run(`enhanceCost(${stars})`), 12000 * (stars + 1) ** 2, `enhanceCost ${stars}`);
  }
  setGear(t, 0, { helm: gearItem('enh', 'helm', 2), armor: null, weapon: null, gem1: null, gem2: null, gem3: null, gem4: null });
  t.run('STATE.gold=108000;STATE.battle.active=false;STATE.forestBoss.active=false;STATE.visitingFriend=null;');
  equal(t.run(`enhanceGear(0,'helm')`), true, 'enhance succeeds with exact cost');
  check(t, `STATE.battle.allies[0].gear.helm.stars===3&&STATE.gold===0`, 'enhance deducts cost and adds a star');
  t.run('STATE.gold=999999;STATE.battle.allies[0].gear.helm.stars=5;');
  equal(t.run(`enhanceGear(0,'helm')`), false, 'enhance refuses 5 stars');
  check(t, 'STATE.gold===999999', 'max-star refusal leaves gold');

  // Only bag items fuse; gems cross-fuse; cost is 60,000.
  setGear(t, 0, { helm: gearItem('eq-fuse-a', 'helm', 2), armor: gearItem('eq-fuse-b', 'armor', 2), weapon: null, gem1: null, gem2: null, gem3: null, gem4: null });
  setBag(t, []);
  t.run('STATE.gold=60000;');
  equal(t.run('fuseGear()'), false, 'equipped items cannot be fused');
  check(t, 'STATE.gold===60000', 'equipped-only fuse leaves gold');
  setBag(t, [gearItem('gem-a', 'gem1', 2), gearItem('gem-b', 'gem3', 2)]);
  equal(t.run('fuseGear()'), true, 'gems cross-fuse');
  check(t, `STATE.battle.bag.length===1&&STATE.battle.bag[0].stars===3&&STATE.battle.bag[0].slot==='gem1'`, 'fuse keeps first slot and adds one star');
  check(t, 'STATE.gold===0', 'fuse costs 60000');
  check(t, `STATE.battle.bag[0].id!=='gem-a'&&STATE.battle.bag[0].id!=='gem-b'`, 'fused item gets a new id');

  setBag(t, [gearItem('poor-a', 'helm', 2), gearItem('poor-b', 'helm', 2)]);
  t.run('STATE.gold=59999;');
  equal(t.run('fuseGear()'), false, 'fuse refused below 60000');
  check(t, 'STATE.gold===59999&&STATE.battle.bag.length===2', 'poor fuse changes nothing');
  setBag(t, [gearItem('max-a', 'helm', 5), gearItem('max-b', 'helm', 5)]);
  t.run('STATE.gold=60000;');
  equal(t.run('fuseGear()'), false, '5-star pair cannot fuse');
  check(t, 'STATE.gold===60000&&STATE.battle.bag.length===2', 'max-star fuse changes nothing');
}

// --- Lucky exchange: 50,000 gold, bag limit 16, valid items. ---
{
  const t = boot();
  t.run('STATE.gold=50000;STATE.battle.active=false;STATE.forestBoss.active=false;STATE.visitingFriend=null;');
  setBag(t, []);
  equal(t.run('luckyGear()'), true, 'lucky succeeds at exact cost');
  check(t, 'STATE.gold===0&&STATE.battle.bag.length===1', 'lucky deducts 50000 and adds one item');
  check(t, `(() => { const it=STATE.battle.bag[0]; return it&&typeof it.id==='string'&&['helm','armor','weapon','gem1','gem2','gem3','gem4'].includes(it.slot)&&Number.isInteger(it.stars)&&it.stars>=1&&it.stars<=5&&typeof it.name==='string'&&typeof it.sprite==='string'; })()`, 'lucky item has the item shape');
  setBag(t, []);
  t.run('STATE.gold=49999;');
  equal(t.run('luckyGear()'), false, 'lucky refused below 50000');
  check(t, 'STATE.gold===49999&&STATE.battle.bag.length===0', 'poor lucky changes nothing');
}

// --- IDs come from the persisted counter, never Date.now(), and stay unique. ---
{
  const t = boot();
  t.run('Date.now=()=>1234567890123;');
  const ids = [];
  for (let i = 0; i < 25; i++) ids.push(t.run(`makeGear('gem2',1).id`));
  ok(ids.every(id => typeof id === 'string' && id.length > 0), 'makeGear returns string ids');
  equal(new Set(ids).size, ids.length, 'makeGear ids unique with frozen Date.now');
  const next = t.run('STATE.battle.nextGearId');
  ok(Number.isSafeInteger(next) && next > 25, 'nextGearId advanced by makeGear');

  t.run('STATE.gold=1000000;STATE.battle.active=false;STATE.forestBoss.active=false;STATE.visitingFriend=null;');
  setBag(t, []);
  const luckyIds = [];
  for (let i = 0; i < 8; i++) {
    equal(t.run('luckyGear()'), true, 'lucky id generation');
    luckyIds.push(t.run('STATE.battle.bag[STATE.battle.bag.length-1].id'));
  }
  equal(new Set(luckyIds).size, luckyIds.length, 'lucky ids unique with frozen Date.now');
  ok(luckyIds.every(id => !String(id).includes('1234567890123')), 'lucky ids do not embed Date.now');

  setBag(t, [gearItem('fuse-id-a', 'helm', 1), gearItem('fuse-id-b', 'helm', 1)]);
  t.run('STATE.gold=60000;');
  equal(t.run('fuseGear()'), true, 'fuse id generation');
  const fusedId = t.run('STATE.battle.bag[0].id');
  ok(!['fuse-id-a', 'fuse-id-b'].includes(fusedId), 'fuse does not reuse ingredient ids');
  ok(uniqueIds(t), 'bag and equipped ids remain unique');
}

// --- Shared damage function: formula and rng clamp. ---
{
  const t = boot();
  equal(t.run('combatDamage(100,()=>0)'), 90, 'combatDamage low roll');
  equal(t.run('combatDamage(100,()=>1)'), 110, 'combatDamage high roll');
  equal(t.run('combatDamage(100,()=>0.5)'), 100, 'combatDamage midpoint');
  equal(t.run('combatDamage(100,()=>-10)'), 90, 'combatDamage clamps low rng');
  equal(t.run('combatDamage(100,()=>10)'), 110, 'combatDamage clamps high rng');
  equal(t.run('combatDamage(1,()=>0)'), 1, 'combatDamage minimum 1');
  equal(t.run('combatDamage(0,()=>1)'), 1, 'combatDamage minimum for zero attack');
}

// --- Pure deterministic resolver and round cap. ---
{
  const t = boot();
  const allies = [
    { id: 'a1', name: 'Ally 1', hp: 160, atk: 35 },
    { id: 'a2', name: 'Ally 2', hp: 120, atk: 28 }
  ];
  const enemies = [
    { id: 'e1', name: 'Enemy 1', hp: 140, atk: 24 },
    { id: 'e2', name: 'Enemy 2', hp: 110, atk: 30 }
  ];
  const alliesBefore = plain(allies), enemiesBefore = plain(enemies);
  const first = plain(t.run(`resolveBattle({allies:${JSON.stringify(allies)},enemies:${JSON.stringify(enemies)},rng:seededRandom(12345),maxRounds:60})`));
  equal(allies, alliesBefore, 'resolveBattle does not mutate allies');
  equal(enemies, enemiesBefore, 'resolveBattle does not mutate enemies');
  const second = plain(t.run(`resolveBattle({allies:${JSON.stringify(allies)},enemies:${JSON.stringify(enemies)},rng:seededRandom(12345),maxRounds:60})`));
  equal(first, second, 'same seed gives the same battle');
  const distinct = new Set();
  for (let seed = 1; seed <= 12; seed++) {
    distinct.add(JSON.stringify(t.run(`resolveBattle({allies:${JSON.stringify(allies)},enemies:${JSON.stringify(enemies)},rng:seededRandom(${seed}),maxRounds:60})`)));
  }
  ok(distinct.size > 1, 'different seeds can produce different battles');
  ok(first.turns.length > 0, 'resolver records turns');
  for (const turn of first.turns) {
    ok(turn.attacker !== undefined && turn.target !== undefined, 'turn has attacker and target');
    ok(Number.isFinite(turn.damage), 'turn has damage');
    const hpLeft = turn.hpLeft ?? turn.hp ?? turn.targetHp;
    ok(Number.isFinite(hpLeft), 'turn has HP left');
  }
  const capped = plain(t.run(`resolveBattle({allies:[{id:'a',hp:1000000,atk:1}],enemies:[{id:'e',hp:1000000,atk:1}],rng:()=>0.5,maxRounds:3})`));
  equal(capped.won, false, 'round cap is a loss');
  equal(capped.rounds, 3, 'round cap is reported');
  equal(capped.turns.length, 6, 'both sides act in each capped round');

  const oneSided = plain(t.run(`resolveBattle({allies:[{id:'a',hp:100,atk:1000}],enemies:[{id:'e',hp:10,atk:50}],rng:()=>0.5,maxRounds:60})`));
  equal(oneSided.won, true, 'lethal opening wins');
  equal(oneSided.turns.length, 1, 'dead enemy does not counterattack');
}

// --- Expedition wrapper is deterministic for a seed. ---
{
  const t = boot();
  const team = [
    { id: 'a1', name: 'Ally 1', hp: 3000, atk: 420 },
    { id: 'a2', name: 'Ally 2', hp: 2600, atk: 380 }
  ];
  const stage = { id: 301, boss: 'Test Boss', hp: 54000 };
  const teamBefore = plain(team), stageBefore = plain(stage);
  const first = plain(t.run(`simulateExpeditionBattle(${JSON.stringify(team)},${JSON.stringify(stage)},1,seededRandom(9876))`));
  const second = plain(t.run(`simulateExpeditionBattle(${JSON.stringify(team)},${JSON.stringify(stage)},1,seededRandom(9876))`));
  equal(first, second, 'same seed gives the same expedition battle');
  equal(team, teamBefore, 'expedition does not mutate team snapshot');
  equal(stage, stageBefore, 'expedition does not mutate stage');
  equal(first.bossMax, Math.round(stage.hp * (0.85 + 0.12)), 'expedition boss HP rule retained');
  equal(first.maxHp, team.reduce((sum, unit) => sum + unit.hp, 0), 'expedition team HP is the snapshot sum');
  ok(Array.isArray(first.turns), 'expedition returns resolver turns');
}

// --- Arena: resolve once, save attempt + reward together, replay without re-roll. ---
{
  const t = arenaContext();
  const before = arenaReward(t);
  t.writes.length = 0;
  equal(t.run('startArenaBattle()'), true, 'arena starts');
  const afterStart = arenaReward(t);
  equal(afterStart.attempts, before.attempts + 1, 'attempt consumed once');
  equal(afterStart.gold, before.gold + 6000, 'win gold applied at start');
  equal(afterStart.score, before.score + 12, 'win score applied at start');
  equal(afterStart.wins, before.wins + 1, 'win count applied at start');
  equal(afterStart.vials, before.vials + 1, 'win vial applied at start');
  equal(afterStart.clover, before.clover + 10, 'win clover applied at start');
  check(t, 'STATE.battle.active&&STATE.battle.result&&STATE.battle.result.won', 'arena stores a won result');
  check(t, 'STATE.battle.rewardApplied===true', 'reward marked applied');
  check(t, 'STATE.battle.result.turns.length>2', 'battle has playback turns');

  const saved = JSON.parse(t.storage.get('kvtm_save_v13'));
  equal(saved.payload.state.daily.arenaAttempts, 1, 'attempt persisted at start');
  equal(saved.payload.state.gold, afterStart.gold, 'reward persisted in the same save');
  equal(saved.payload.state.arenaScore, afterStart.score, 'score persisted in the same save');
  ok(saved.payload.state.battle.result && saved.payload.state.battle.result.turns.length > 0, 'result persisted for playback');
  const primaryWrites = t.writes.filter(w => w.key === 'kvtm_save_v13').map(w => JSON.parse(w.value));
  ok(primaryWrites.length >= 1, 'start wrote the primary save');
  for (const envelope of primaryWrites) {
    equal(envelope.payload.state.daily.arenaAttempts, 1, 'no primary write has attempt without reward');
    equal(envelope.payload.state.gold, afterStart.gold, 'no primary write has reward without attempt');
  }

  const resultJson = t.run('JSON.stringify(STATE.battle.result)');
  equal(t.run('startArenaBattle()'), false, 'second start refused');
  equal(arenaReward(t).attempts, 1, 'second start does not consume another attempt');
  equal(arenaReward(t).gold, afterStart.gold, 'second start does not pay again');

  equal(t.run('updateBattle(0.72);STATE.battle.turn'), 1, 'updateBattle advances one recorded turn');
  equal(t.run('JSON.stringify(STATE.battle.result)'), resultJson, 'updateBattle does not re-roll the result');
  equal(arenaReward(t).gold, afterStart.gold, 'playback does not change gold');
  equal(arenaReward(t).score, afterStart.score, 'playback does not change score');
  const midTurn = t.run('STATE.battle.turn');
  ok(midTurn >= 1, 'battle is mid-playback before reload');
  const midReward = arenaReward(t);
  const midResult = t.run('JSON.stringify(STATE.battle.result)');
  const midSaved = JSON.parse(t.storage.get('kvtm_save_v13'));

  // Reload from the same localStorage while the recorded battle is playing.
  const t2 = makeContext({ storage: t.storage });
  t2.run('initGardens();initCareer();restoreProgress();');
  equal(arenaReward(t2), midReward, 'reload keeps attempt and reward exactly once');
  equal(t2.run('JSON.stringify(STATE.battle.result)'), midResult, 'reload keeps the same resolved battle');
  equal(t2.run('STATE.battle.turn'), midTurn, 'reload resumes the playback position');
  check(t2, 'STATE.battle.active', 'reload resumes active playback');
  t2.run('for(let i=0;i<500&&STATE.battle.active;i++)updateBattle(0.72);');
  check(t2, '!STATE.battle.active', 'playback finishes after reload');
  equal(arenaReward(t2), midReward, 'finishing after reload does not repeat or refund reward');
  equal(t2.run('JSON.stringify(STATE.battle.result)'), midResult, 'finishing after reload does not re-roll');
  const finalSaved = JSON.parse(t2.storage.get('kvtm_save_v13'));
  equal(finalSaved.payload.state.gold, midReward.gold, 'final save keeps one reward');
  equal(finalSaved.payload.state.daily.arenaAttempts, 1, 'final save keeps one attempt');
  equal(midSaved.payload.state.gold, midReward.gold, 'mid-playback save already had the reward');
}

// --- Audit regressions: legacy arena safety, gem target API and escaping. ---
{
  const t = arenaContext();
  const before = arenaReward(t);
  t.run(`
    STATE.battle.active = true; STATE.battle.result = null; STATE.battle.rewardApplied = false;
    STATE.battle.timer = 0; STATE.battle.turn = 0;
    STATE.battle.allies.forEach((a, i) => { a.maxHp = 500 + i; a.hp = 1; a.lunge = 1; });
    STATE.battle.enemies.forEach((e, i) => { e.maxHp = 700 + i; e.hp = 1; e.lunge = 1; });
  `);
  t.run('updateBattle(0.72)');
  check(t, '!STATE.battle.active', 'legacy active arena without result ends');
  check(t, 'STATE.battle.allies.every(a=>a.hp===a.maxHp)', 'legacy arena resets ally HP to max');
  check(t, 'STATE.battle.enemies.every(e=>e.hp===e.maxHp)', 'legacy arena resets enemy HP to max');
  equal(arenaReward(t), before, 'legacy arena without result grants no reward');
}
{
  const t = boot();
  t.run('STATE.battle.active=false;STATE.forestBoss.active=false;STATE.visitingFriend=null;');
  setGear(t, 0, { helm: null, armor: null, weapon: null, gem1: null, gem2: null, gem3: null, gem4: null });
  setBag(t, [gearItem('target-gem', 'gem1', 2)]);
  equal(t.run(`equipGear(0,0,'gem2')`), true, 'bag gem equips into a different empty gem target');
  check(t, `STATE.battle.allies[0].gear.gem2.id==='target-gem'`, 'gem target receives bag item');
  check(t, `STATE.battle.allies[0].gear.gem1===null`, 'gem native slot stays empty');
  check(t, `STATE.battle.bag.length===0`, 'targeted gem leaves bag');
}
{
  const t = boot();
  const escapeLoaded = t.run(`typeof escapeHtml==='function'`);
  ok(escapeLoaded, 'escapeHtml helper is loadable');
  if (escapeLoaded) {
    const payload = `<img src=x onerror="window.__xss='1'">`;
    const expected = `&lt;img src=x onerror=&quot;window.__xss=&#39;1&#39;&quot;&gt;`;
    equal(t.run(`escapeHtml(${JSON.stringify(payload)})`), expected, 'escapeHtml neutralizes quotes and markup');
  }
  const envelope = validV13Envelope();
  envelope.payload.state.battle.bag[0].name = `<img id="kvtm-xss-marker" src=x onerror="window.__xss=1">`;
  ok(validIn(t, envelope), 'schema-2 save accepts inert-looking item name text');
  check(t, `EXPEDITION_STAGES.find(s=>s.id===304).bossSprite==='war_cucumber'`, 'stage 304 uses the registered cucumber sprite');
}

// --- R17b Part B: approved shop pots, red bean, and their save/asset contracts. ---
const NEW_POTS = {
  pot_kirin: ['Chậu Kì Lân', 145],
  pot_diamond: ['Chậu Kim Cương', 150],
  pot_cloud_sea: ['Chậu Biển Mây', 155],
  pot_aries: ['Chậu Bạch Dương', 160]
};
{
  const t = boot();
  for (const [id, [name, level]] of Object.entries(NEW_POTS)) {
    check(t, `Object.hasOwn(POTS,'${id}')`, `${id} exists in POTS`);
    equal(t.run(`POTS.${id}.name`), name, `${id} name`);
    equal(t.run(`POTS.${id}.sprite`), id, `${id} uses its own sprite key`);
    check(t, `Object.hasOwn(ASSET_DATA,POTS.${id}.sprite)&&typeof ASSET_DATA[POTS.${id}.sprite]==='string'`, `${id} sprite is registered`);
    equal(t.run(`POTS.${id}.requiredLevel`), level, `${id} requiredLevel`);
    equal(t.run(`potRequired('${id}')`), level, `${id} potRequired`);
    check(t, `POT_UPGRADE_CHAIN.indexOf('${id}')===-1`, `${id} is not in the upgrade chain`);
  }
  for (const id of ['pot_golden_snail', 'pot_aquatic']) {
    check(t, `!Object.hasOwn(POTS,'${id}')`, `${id} is absent from POTS`);
    check(t, `POT_UPGRADE_CHAIN.indexOf('${id}')===-1`, `${id} is absent from the upgrade chain`);
    check(t, `!Object.hasOwn(ASSET_DATA,'${id}')`, `${id} is absent from the registry`);
  }
}
{
  const t = boot();
  check(t, `Object.hasOwn(SEEDS,'crop_bean_red')`, 'crop_bean_red exists in SEEDS');
  equal(t.run('SEEDS.crop_bean_red.name'), 'Đậu Đỏ', 'crop_bean_red name');
  equal(t.run('SEEDS.crop_bean_red.isVeg'), true, 'crop_bean_red is a vegetable');
  equal(t.run('SEEDS.crop_bean_red.sprite'), 'crop_bean_red', 'crop_bean_red sprite key');
  check(t, `Object.hasOwn(ASSET_DATA,SEEDS.crop_bean_red.sprite)&&typeof ASSET_DATA[SEEDS.crop_bean_red.sprite]==='string'`, 'crop_bean_red sprite is registered');
  equal(t.run('SEED_LEVELS.crop_bean_red'), 26, 'crop_bean_red unlock level');
  check(t, `Array.isArray(FARM_CARE.crop_bean_red)&&FARM_CARE.crop_bean_red.length===2&&FARM_CARE.crop_bean_red.every(Number.isFinite)`, 'crop_bean_red has farm-care rates');
  check(t, `Array.isArray(PLANT_ROOT_ANCHORS.crop_bean_red)&&PLANT_ROOT_ANCHORS.crop_bean_red.length===2&&PLANT_ROOT_ANCHORS.crop_bean_red.every(Number.isFinite)`, 'crop_bean_red has a root anchor');
  for (const id of ['crop_bean_green', 'crop_bean_gold']) {
    check(t, `!Object.hasOwn(SEEDS,'${id}')&&!Object.hasOwn(SEED_LEVELS,'${id}')`, `${id} is absent from seeds and levels`);
    check(t, `!Object.hasOwn(FARM_CARE,'${id}')&&!Object.hasOwn(PLANT_ROOT_ANCHORS,'${id}')`, `${id} is absent from care and anchors`);
    check(t, `!Object.hasOwn(ASSET_DATA,'${id}')`, `${id} is absent from the registry`);
  }
}
{
  const t = boot();
  t.run('STATE.level=200;STATE.gold=99999999;STATE.clover=9999;STATE.visitingFriend=null;STATE.personalSkills.rateLv=0;');
  for (const id of Object.keys(NEW_POTS)) {
    const quote = plain(t.run(`(()=>{const s=STATE.floors[1][0];s.pot='${id}';s.seed=null;s.plantedAt=0;return potUpgradeQuote(s);})()`));
    equal(quote.ok, false, `${id} cannot be upgraded`);
    equal(quote.reason, 'Chậu cửa hàng không thể nâng cấp.', `${id} shop-pot refusal`);
  }
  ok(t.run(`(()=>{try{potUpgradeQuote(null);return true;}catch(_){return false;}})()`), 'potUpgradeQuote(null) does not throw');
  equal(t.run('potUpgradeQuote(null).reason'), 'Chọn chậu trong vườn nhà.', 'null quote reason');

  check(t, `POT_UPGRADE_CHAIN[POT_UPGRADE_CHAIN.length-1]==='pot_artemis_classic'`, 'pot_artemis_classic is the last chain pot');
  const maxQuote = plain(t.run(`(()=>{const s=STATE.floors[1][1];s.pot='pot_artemis_classic';s.seed=null;s.plantedAt=0;return potUpgradeQuote(s);})()`));
  equal(maxQuote.reason, 'Đã đạt cấp tối đa.', 'last chain pot keeps max-level refusal');

  const midQuote = plain(t.run(`(()=>{const s=STATE.floors[1][2];s.pot='pot_gold';s.seed=null;s.plantedAt=0;return potUpgradeQuote(s);})()`));
  equal(midQuote, { ok: true, reason: '', nextId: 'pot_frost', gold: 54000, clover: 280, rate: 78 }, 'mid-chain quote is unchanged');
}
{
  const t = boot();
  const manifest = JSON.parse(fs.readFileSync('docs/asset-manifest.json', 'utf8'));
  const hashLines = new Map();
  for (const line of fs.readFileSync('docs/asset-sha256.txt', 'utf8').split(/\r?\n/)) {
    const match = /^([0-9a-f]{64})\s{2}(.+)$/.exec(line);
    if (match) hashLines.set(match[2], match[1]);
  }
  for (const key of ['pot_kirin', 'pot_diamond', 'pot_cloud_sea', 'pot_aries', 'crop_bean_red']) {
    const ref = manifest.references.find(r => r.origin === 'ASSET_DATA' && r.key === key);
    ok(ref, `${key} has a manifest entry`);
    equal(t.run(`ASSET_DATA['${key}']`), ref.path, `${key} registry path matches the manifest`);
    ok(fs.existsSync(ref.path), `${key} asset file exists`);
    const digest = crypto.createHash('sha256').update(fs.readFileSync(ref.path)).digest('hex');
    equal(digest, ref.sha256, `${key} file SHA-256 matches the manifest`);
    equal(hashLines.get(ref.path), ref.sha256, `${key} SHA-256 ledger matches the manifest`);
  }
}
{
  const t = boot();
  t.run(`
    STATE.level=200;STATE.expNext=expRequired(200);STATE.gold=12345678;
    STATE.inventory.pot_kirin=2;STATE.inventory.crop_bean_red=3;
    const savedSlot=STATE.floors[1][0];
    savedSlot.pot='pot_kirin';savedSlot.seed='crop_bean_red';savedSlot.plantedAt=123456789;
    savedSlot.watered=true;savedSlot.fertBoost=0.25;savedSlot.bug=null;savedSlot.decor=null;
    recordCropHarvest('crop_bean_red');recordCropHarvest('crop_bean_red');
    writeProgress();
  `);
  const raw = t.storage.get('kvtm_save_v13');
  ok(typeof raw === 'string' && raw.length > 0, 'Part B state was written');
  const envelope = JSON.parse(raw);
  const fresh = makeContext({ storage: t.storage });
  fresh.run('initGardens();initCareer();');
  ok(validIn(fresh, envelope), 'fresh context accepts the Part B save');
  equal(fresh.run('restoreProgress()'), true, 'fresh context restores the Part B save');
  check(fresh, `STATE.level===200`, 'level survives the round-trip');
  check(fresh, `STATE.floors[1][0].pot==='pot_kirin'&&!!POTS[STATE.floors[1][0].pot]`, 'pot id survives the round-trip');
  check(fresh, `STATE.floors[1][0].seed==='crop_bean_red'&&!!SEEDS[STATE.floors[1][0].seed]`, 'seed id survives the round-trip');
  equal(fresh.run('STATE.floors[1][0].plantedAt'), 123456789, 'plantedAt survives the round-trip');
  equal(fresh.run('STATE.inventory.pot_kirin'), 2, 'pot inventory survives the round-trip');
  equal(fresh.run('STATE.inventory.crop_bean_red'), 3, 'seed inventory survives the round-trip');
  equal(fresh.run('farmBook().harvests.crop_bean_red'), 2, 'farmBook harvest count survives the round-trip');
}

console.log(`PASS ${assertions} R17b assertions`);