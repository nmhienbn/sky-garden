// R17b gear items. Remake design: stats are derived from slot + stars.
var KVTM_R17B_GEAR_SLOTS=Object.freeze(['helm','armor','weapon','gem1','gem2','gem3','gem4']);
var KVTM_R17B_GEAR_DEFAULTS=Object.freeze({
 helm:{name:'Mũ Giáp',sprite:'gear_helm'},
 armor:{name:'Áo Giáp',sprite:'gear_armor'},
 weapon:{name:'Vũ Khí',sprite:'gear_weapon'},
 gem1:{name:'Ngọc Lục',sprite:'gear_gem'},
 gem2:{name:'Vòng Ngọc',sprite:'gear_ring'},
 gem3:{name:'Ngọc Lửa',sprite:'orb_red'},
 gem4:{name:'Ngọc Băng',sprite:'orb_blue'}
});
var kvtmGearActionDepth=0,kvtmGearMigrationDepth=0;
function kvtmGearIsSlot(slot){return KVTM_R17B_GEAR_SLOTS.includes(slot);}
function kvtmGearIsGem(slot){return slot==='gem1'||slot==='gem2'||slot==='gem3'||slot==='gem4';}
function kvtmGearSlotAccepts(targetSlot,itemSlot){return kvtmGearIsGem(targetSlot)?kvtmGearIsGem(itemSlot):targetSlot===itemSlot;}
function kvtmGearStars(value,min){
 let n=Number(value);if(Number.isNaN(n))n=0;return Math.max(min,Math.min(5,Math.floor(n)));
}
function kvtmGearUsableItem(it){
 return !!it&&typeof it==='object'&&!Array.isArray(it)&&typeof it.id==='string'&&it.id.length>0&&kvtmGearIsSlot(it.slot)&&Number.isInteger(it.stars)&&it.stars>=1&&it.stars<=5;
}
function kvtmGearIdsInUse(){
 const ids=new Set(),b=typeof STATE!=='undefined'&&STATE.battle;if(!b)return ids;
 if(Array.isArray(b.allies))for(const w of b.allies){if(!w||!w.gear||typeof w.gear!=='object')continue;for(const it of Object.values(w.gear))if(it&&typeof it.id==='string')ids.add(it.id);}
 if(Array.isArray(b.bag))for(const it of b.bag)if(it&&typeof it.id==='string')ids.add(it.id);
 return ids;
}
function kvtmGearTakeId(){
 const b=STATE.battle;if(!Number.isSafeInteger(b.nextGearId)||b.nextGearId<1)b.nextGearId=1;
 const used=kvtmGearMigrationDepth?null:kvtmGearIdsInUse();let candidate=b.nextGearId;
 for(;;){const id='g'+candidate,next=candidate>=Number.MAX_SAFE_INTEGER?1:candidate+1;if(!used||!used.has(id)){b.nextGearId=next;return id;}candidate=next;}
}
function kvtmGearPersistIfReady(){
 if(kvtmGearActionDepth||kvtmGearMigrationDepth)return;
 if(typeof saveReady!=='undefined'&&saveReady&&typeof scheduleProgress==='function')scheduleProgress();
}
function kvtmGearAction(fn){
 kvtmGearActionDepth++;let ok=false;
 try{ok=fn();return ok;}finally{kvtmGearActionDepth--;if(ok&&kvtmGearActionDepth===0)kvtmGearPersistIfReady();}
}
function gearStats(slot,stars){
 const out={hp:0,atk:0};if(!kvtmGearIsSlot(slot))return out;const n=kvtmGearStars(stars,0);
 if(slot==='helm'||slot==='armor'||kvtmGearIsGem(slot))out.hp=145*n;
 if(slot==='weapon')out.atk=55*n;
 if(slot==='gem1'||slot==='gem3')out.atk=26*n;
 return out;
}
function makeGear(slot,stars,name,sprite){
 if(!kvtmGearIsSlot(slot)||typeof STATE==='undefined'||!STATE.battle)return null;
 const n=kvtmGearStars(stars,1),id=kvtmGearTakeId(),d=KVTM_R17B_GEAR_DEFAULTS[slot];
 const item={id,slot,name:typeof name==='string'?name:d.name,sprite:typeof sprite==='string'?sprite:d.sprite,stars:n};
 if(!kvtmGearActionDepth&&!kvtmGearMigrationDepth)kvtmGearPersistIfReady();
 return item;
}
function equipGear(warriorIndex,bagIndex,targetSlot){
 return kvtmGearAction(()=>{
  const b=typeof STATE!=='undefined'&&STATE.battle;if(!b||b.active||STATE.forestBoss?.active||STATE.visitingFriend)return false;
  if(!Number.isInteger(warriorIndex)||warriorIndex<0||!Array.isArray(b.allies)||warriorIndex>=b.allies.length)return false;
  if(!Array.isArray(b.bag)||!Number.isInteger(bagIndex)||bagIndex<0||bagIndex>=b.bag.length)return false;
  const item=b.bag[bagIndex];if(!kvtmGearUsableItem(item))return false;
  const slot=targetSlot===undefined?item.slot:targetSlot;if(!kvtmGearIsSlot(slot)||!kvtmGearSlotAccepts(slot,item.slot))return false;
  const w=b.allies[warriorIndex];if(!w||!w.gear||typeof w.gear!=='object')return false;
  const old=w.gear[slot]===undefined||w.gear[slot]===null||w.gear[slot]===0?null:w.gear[slot];
  if(old!==null&&!kvtmGearUsableItem(old))return false;
  b.bag.splice(bagIndex,1);if(old!==null)b.bag.splice(bagIndex,0,old);w.gear[slot]=item;return true;
 });
}
function unequipGear(warriorIndex,slot){
 return kvtmGearAction(()=>{
  const b=typeof STATE!=='undefined'&&STATE.battle;if(!b||b.active||STATE.forestBoss?.active||STATE.visitingFriend)return false;
  if(!Number.isInteger(warriorIndex)||warriorIndex<0||!Array.isArray(b.allies)||warriorIndex>=b.allies.length||!kvtmGearIsSlot(slot))return false;
  if(!Array.isArray(b.bag)||b.bag.length>=16)return false;
  const w=b.allies[warriorIndex];if(!w||!w.gear||typeof w.gear!=='object')return false;
  const item=w.gear[slot];if(!kvtmGearUsableItem(item))return false;
  b.bag.push(item);w.gear[slot]=null;return true;
 });
}
function enhanceGear(warriorIndex,slot){
 return kvtmGearAction(()=>{
  const b=typeof STATE!=='undefined'&&STATE.battle;if(!b||b.active||STATE.forestBoss?.active||STATE.visitingFriend)return false;
  if(!Number.isInteger(warriorIndex)||warriorIndex<0||!Array.isArray(b.allies)||warriorIndex>=b.allies.length||!kvtmGearIsSlot(slot))return false;
  const w=b.allies[warriorIndex],item=w?.gear?.[slot];if(!kvtmGearUsableItem(item)||item.stars>=5)return false;
  const cost=typeof enhanceCost==='function'?enhanceCost(item.stars):12000*(item.stars+1)**2;
  if(typeof STATE.gold!=='number'||!Number.isFinite(cost)||STATE.gold<cost)return false;
  STATE.gold-=cost;item.stars++;return true;
 });
}
function kvtmGearFusePair(){
 const bag=STATE.battle?.bag;if(!Array.isArray(bag)||bag.length<2||bag.length>16)return null;
 for(let i=0;i<bag.length;i++)for(let j=i+1;j<bag.length;j++){
  const a=bag[i],b=bag[j];if(!kvtmGearUsableItem(a)||!kvtmGearUsableItem(b)||a.stars!==b.stars||a.stars>=5)continue;
  if(a.slot===b.slot||kvtmGearIsGem(a.slot)&&kvtmGearIsGem(b.slot))return [i,j];
 }
 return null;
}
function kvtmGearFusedName(name,stars){
 const base=(typeof name==='string'&&name?name:'Trang bị').replace(/\s*\d+★$/,'');return base+' '+stars+'★';
}
function fuseGear(){
 return kvtmGearAction(()=>{
  const b=typeof STATE!=='undefined'&&STATE.battle;if(!b||b.active||STATE.forestBoss?.active||STATE.visitingFriend)return false;
  const pair=kvtmGearFusePair();if(!pair||typeof STATE.gold!=='number'||STATE.gold<60000)return false;
  const [i,j]=pair,bag=b.bag,a=bag[i],result=makeGear(a.slot,a.stars+1,kvtmGearFusedName(a.name,a.stars+1),a.sprite);
  if(!result)return false;
  STATE.gold-=60000;bag.splice(j,1);bag.splice(i,1);bag.splice(i,0,result);return true;
 });
}
function luckyGear(){
 return kvtmGearAction(()=>{
  const b=typeof STATE!=='undefined'&&STATE.battle;if(!b||b.active||STATE.forestBoss?.active||STATE.visitingFriend)return false;
  if(!Array.isArray(b.bag)||b.bag.length>=16||typeof STATE.gold!=='number'||STATE.gold<50000)return false;
  const pool=[
   {slot:'helm',name:'Mũ Chiến Thần 5★',sprite:'gear_helm'},
   {slot:'armor',name:'Giáp Long Lân 5★',sprite:'gear_armor'},
   {slot:'weapon',name:'Thần Thương 5★',sprite:'gear_weapon'},
   {slot:'gem1',name:'Ngọc Sinh Lực 5★',sprite:'gear_gem'}
  ];
  const template=pool[Math.floor(Math.random()*pool.length)],roll=Math.random();
  const stars=roll<.60?1:roll<.85?2:roll<.96?3:roll<.995?4:5;
  const item=makeGear(template.slot,stars,template.name.replace('5★',stars+'★'),template.sprite);if(!item)return false;
  STATE.gold-=50000;b.bag.push(item);return true;
 });
}
function migrateGear(){
 const deferPersist=arguments[0]===true,b=typeof STATE!=='undefined'&&STATE.battle;if(!b||b.gearSchema===2)return false;
 kvtmGearMigrationDepth++;
 try{
  if(!Number.isSafeInteger(b.nextGearId)||b.nextGearId<1)b.nextGearId=1;
  if(Array.isArray(b.allies))for(const w of b.allies){
   if(!w||typeof w!=='object')continue;
   const old=w.gear&&typeof w.gear==='object'&&!Array.isArray(w.gear)?w.gear:{},gear={};
   for(const slot of KVTM_R17B_GEAR_SLOTS){
    const value=old[slot];
    if(value===null||value===undefined||value===0){gear[slot]=null;continue;}
    if(typeof value==='number'&&Number.isFinite(value)&&value>0){gear[slot]=makeGear(slot,Math.min(5,Math.floor(value)));continue;}
    if(typeof value==='object'&&!Array.isArray(value)){
     const itemSlot=kvtmGearIsSlot(value.slot)&&kvtmGearSlotAccepts(slot,value.slot)?value.slot:slot;
     gear[slot]=makeGear(itemSlot,kvtmGearStars(value.stars,1),typeof value.name==='string'?value.name:undefined,typeof value.sprite==='string'?value.sprite:undefined);
    }else gear[slot]=null;
   }
   w.gear=gear;
  }
  const bag=[];
  if(Array.isArray(b.bag))for(const old of b.bag){
   if(bag.length>=16)break;if(!old||typeof old!=='object'||Array.isArray(old)||!kvtmGearIsSlot(old.slot))continue;
   const item=makeGear(old.slot,kvtmGearStars(old.stars,1),typeof old.name==='string'?old.name:undefined,typeof old.sprite==='string'?old.sprite:undefined);
   if(item)bag.push(item);
  }
  b.bag=bag;b.gearSchema=2;
  if(!Number.isSafeInteger(b.nextGearId)||b.nextGearId<1)b.nextGearId=1;
 }finally{kvtmGearMigrationDepth--;}
 if(!deferPersist)kvtmGearPersistIfReady();
 return true;
}