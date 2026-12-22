const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
let now=1700000000000,storage=new Map(),n=0;
function boot(){
  const c=vm.createContext({console,clock:()=>now,localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,String(v)),removeItem:k=>storage.delete(k)},window:{addEventListener(){}},document:{addEventListener(){}},setInterval(){},setTimeout(){},queueMicrotask:f=>f()});
  vm.runInContext(`const VW=972,VH=594;const RealDate=Date;Date=class extends RealDate {constructor(...args){super(...(args.length?args:[clock()]));}static now(){return clock();}};const SFX=new Proxy({}, {get:()=>()=>{}});`,c);
  for(const f of ['data/catalogs','core/state','gameplay/mushroom-machines','gameplay/garden-init','gameplay/garden-actions','gameplay/gear','gameplay/combat','ui/hud-dock','ui/upgrade-and-activities','core/progression','core/cloud-progression','gameplay/farming','core/persistence','render/sprites']){
    vm.runInContext(fs.readFileSync('src/'+f+'.js','utf8'),c);
  }
  vm.runInContext('showToast=()=>{};updateHUD=()=>{};renderDock=()=>{};addFloatText=()=>{};addBurst=()=>{};initGardens();initCareer();restoreProgress();STATE.map="clouds";',c);
  return c;
}
let c=boot();const run=s=>vm.runInContext(s,c),check=s=>{assert.ok(run(s),s);n++};

// Catalog, art and explicit remake-design integration.
check('["flw_marigold","flw_radish"].every(id=>SEEDS[id]&&SEED_LEVELS[id]&&FARM_CARE[id]&&PLANT_ROOT_ANCHORS[id])');
check('["pot_square_gold","pot_artemis_classic"].every(id=>POTS[id]&&POT_SOIL_ANCHORS[id]&&POT_ART_R5[id]&&POT_ART_R5[id].part===null)');
check('SEEDS.flw_radish.isVeg===true&&SEEDS.flw_marigold.growSec===5400');
check('potRequired("pot_square_gold")===135&&potRequired("pot_artemis_classic")===140');

// Purchase gates and shop transactions.
run('STATE.gold=5000000;STATE.xu=1000;STATE.clover=5000;STATE.level=1;');
check('!gardenPurchaseQuote("flw_marigold",1,"gold").ok&&!gardenPurchaseQuote("pot_square_gold",1,"gold").ok');
run('STATE.level=6;buyGardenItem("flw_marigold",2,"gold");STATE.level=11;buyGardenItem("flw_radish",2,"gold");');
check('STATE.inventory.flw_marigold===2&&STATE.inventory.flw_radish===2');
run('STATE.level=135;buyGardenItem("pot_square_gold",1,"gold");STATE.level=140;buyGardenItem("pot_artemis_classic",1,"xu");');
check('STATE.inventory.pot_square_gold===1&&STATE.inventory.pot_artemis_classic===1');

// Appended chain links preserve all earlier entries.
run('STATE.floors[1][8].pot="pot_hermes";');
check('potUpgradeQuote(STATE.floors[1][8]).nextId==="pot_square_gold"');
run('STATE.floors[1][8].pot="pot_square_gold";');
check('potUpgradeQuote(STATE.floors[1][8]).nextId==="pot_artemis_classic"');
run('for(let i=6;i<9;i++)STATE.floors[1][i].pot="pot_square_gold";');
check('potSetBonus(STATE.floors[1][6])===5');

// Both new seeds plant, mature, harvest and enter the farm book.
run('STATE.level=20;for(const i of [2,3]){const s=STATE.floors[1][i];s.pot="pot_clay";s.seed=null;s.bug=null;}plantCrop(STATE.floors[1][2],"flw_marigold");plantCrop(STATE.floors[1][3],"flw_radish");');
check('STATE.inventory.flw_marigold===1&&STATE.inventory.flw_radish===1&&STATE.floors[1][2].seed==="flw_marigold"&&STATE.floors[1][3].seed==="flw_radish"');
run('for(const i of [2,3]){const s=STATE.floors[1][i];s.watered=true;s.fertBoost=1;s.plantedAt=0;}');
check('getGrowthProgress(STATE.floors[1][2])===1&&getGrowthProgress(STATE.floors[1][3])===1');
check('harvestSlot(STATE.floors[1][2],0,0,1,true)&&harvestSlot(STATE.floors[1][3],0,0,1,true)');
check('farmBook().harvests.flw_marigold===1&&farmBook().harvests.flw_radish===1&&!STATE.floors[1][2].seed&&!STATE.floors[1][3].seed');

// Friend gardens can showcase the new catalog entries.
run('STATE.friendGardens={};friendGardenRng=()=>()=>0.999999;enterFriendGarden(FRIENDS[0]);');
check('Object.values(STATE.friendGardens[FRIENDS[0].rank].floors).flat().every(s=>POTS[s.pot]&&SEEDS[s.seed])');
check('STATE.friendGardens[FRIENDS[0].rank].floors[1][0].pot==="pot_artemis_classic"&&STATE.friendGardens[FRIENDS[0].rank].floors[1][0].seed==="flw_radish"');
run('leaveFriendGarden();');

// Greenhouse extraction: four contiguous mushroom zones; firefly house is now zone 4.
run('STATE.level=40;');
check('MUSH_FLOOR_LEVELS.join(",")==="0,5,10,20,40"&&maxMushroomFloor()===4&&canEnterMushroomFloor(4)&&!canEnterMushroomFloor(5)');

// New catalog IDs persist in inventory, placed slots and farm book.
run('STATE.floors[1][4].pot="pot_artemis_classic";STATE.floors[1][4].seed="flw_marigold";STATE.floors[1][4].plantedAt=Date.now();writeProgress();');
check('validSave(JSON.parse(localStorage.getItem(SAVE_KEY)))');
c=boot();
check('STATE.inventory.pot_square_gold===1&&STATE.inventory.pot_artemis_classic===1');
check('STATE.floors[1][4].pot==="pot_artemis_classic"&&STATE.floors[1][4].seed==="flw_marigold"');
check('farmBook().harvests.flw_marigold===1&&farmBook().harvests.flw_radish===1');

// Legacy greenhouse fields are accepted, backed up, then omitted from new saves.
const saveKey=run('SAVE_KEY'),backupKey=run('BACKUP_KEY');
const legacy=JSON.parse(c.localStorage.getItem(saveKey));
legacy.payload.state.level=50;legacy.payload.state.map='mushroom';legacy.payload.state.mushroomFloor=5;
legacy.payload.state.greenhouseSlots=[{seed:'flw_marigold'}];legacy.payload.state.alchemyFlowers={fire:9,water:0,sea:0};
c.localStorage.setItem(saveKey,JSON.stringify(legacy));
check('validSave(JSON.parse(localStorage.getItem(SAVE_KEY)))');
run('restoreProgress();');
check('STATE.mushroomFloor===4&&typeof STATE.greenhouseSlots==="undefined"&&typeof STATE.alchemyFlowers==="undefined"');
check('JSON.parse(localStorage.getItem(BACKUP_KEY)).payload.state.greenhouseSlots.length===1');
check('!Object.hasOwn(JSON.parse(localStorage.getItem(SAVE_KEY)).payload.state,"greenhouseSlots")&&!Object.hasOwn(JSON.parse(localStorage.getItem(SAVE_KEY)).payload.state,"alchemyFlowers")');
const oldGreenhouseFloor=JSON.parse(c.localStorage.getItem(saveKey));
oldGreenhouseFloor.payload.state.level=34;oldGreenhouseFloor.payload.state.map='mushroom';oldGreenhouseFloor.payload.state.mushroomFloor=4;
c.localStorage.setItem(saveKey,JSON.stringify(oldGreenhouseFloor));
run('restoreProgress();');
check('STATE.mushroomFloor===3');
console.log(`PASS ${n} R17 assertions`);