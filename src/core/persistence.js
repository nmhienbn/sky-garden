// Local save. Origin-specific; no remote sync or anti-cheat promises.
// The original offline career keeps the historical key. Demo and Google
// profiles receive isolated namespaces so test data cannot overwrite a career.
const BASE_SAVE_KEY='kvtm_save_v13';
let SAVE_KEY=BASE_SAVE_KEY, BACKUP_KEY=SAVE_KEY+'_backup';
let activeSaveProfileId='local', legacyMigrationAllowed=true;
const SAVE_FIELDS=['level','exp','expNext','gold','clover','xu','arenaScore','netEnergy','twilightSec','kingdomBoostActive','floor20Unlocked','cloudProgress','houseStyle','bgTheme','houseTint','inventory','floors','monkeys','friendGardens','friendActions','twilightSlots','kingdomStars','kingdomFairy','mushroomSlots','mushroomFloor2','mushroomDecors','pearlClams','mushMachines','roomFireflies','fireflyEggSec','fireflyCount','goatBlessed','xmasGiftClaimed','mineReadyAt','mineCart','forestTrees','ores','flyingGifts','battle','droppedCoins','butterflies','stats','questsClaimed','redeemedCodes','wheelFreeLeft','questRound','autoCtrl','personalSkills','expedition','daily','map','floorBottom','mushroomFloor','activeTab','forestBoss','lastBugSpawnAt','toolMult','career'];
let saveReady=false, lastSavePayload='', saveWarningShown=false, saveBlocked=false, saveSource=null, lastSavedRaw=null, saveQueued=false, lastSaveAt=0, lastSaveError='', restoredFromBackup=false;
function setSaveProfile(profile){
 const provider=profile?.provider||'local';
 const rawId=typeof profileStorageId==='function'?profileStorageId(profile):provider;
 const safeId=String(rawId).replace(/[^A-Za-z0-9_-]/g,'_').slice(0,120)||provider;
 activeSaveProfileId=safeId;
 // Only the historical Offline career may migrate the old global keys.
 // Demo and Google always start in their own namespace.
 legacyMigrationAllowed=provider==='local';
 SAVE_KEY=provider==='local'?BASE_SAVE_KEY:`${BASE_SAVE_KEY}__${safeId}`;
 BACKUP_KEY=SAVE_KEY+'_backup';
 saveReady=false;lastSavePayload='';saveWarningShown=false;saveBlocked=false;saveSource=null;lastSavedRaw=null;saveQueued=false;lastSaveAt=0;lastSaveError='';restoredFromBackup=false;
}
function deleteCurrentProfileSave(){
 localStorage.removeItem(SAVE_KEY);localStorage.removeItem(BACKUP_KEY);
 saveReady=false;saveBlocked=true;lastSavedRaw=null;lastSavePayload='';
}
function snapshotProgress(){const state={}; for(const k of SAVE_FIELDS) if(STATE[k]!==undefined) state[k]=STATE[k]; return {state,warehouse:Object.fromEntries(WAREHOUSE_ITEMS.map(w=>[w.id,w.count]))};}
function scheduleProgress(){if(saveQueued)return;saveQueued=true;queueMicrotask(()=>{saveQueued=false;writeProgress();});}
function parseProgress(raw){try{const o=JSON.parse(raw);return validSave(o)?o:null;}catch(_){return null;}}
function writeProgress(){
 if(!saveReady||saveBlocked)return false;
 try{const payload=JSON.stringify(snapshotProgress()); const prior=localStorage.getItem(SAVE_KEY);
 if(prior!==lastSavedRaw){saveBlocked=true;lastSaveError='Bản lưu đã thay đổi ở tab khác';showToast('Bản lưu đã đổi ở tab khác. Hãy tải lại trang.');return false;}
 if(payload===lastSavePayload)return true;
 const envelope={version:13,savedAt:Date.now(),payload:JSON.parse(payload)};
 if(!validSave(envelope))throw new Error('Invalid runtime snapshot');
 // Never copy a corrupt primary over the last known good backup.
 if(parseProgress(prior))localStorage.setItem(BACKUP_KEY,prior);
 const raw=JSON.stringify(envelope);localStorage.setItem(SAVE_KEY,raw);
 lastSavedRaw=raw;lastSavePayload=payload;saveSource='primary';lastSaveAt=envelope.savedAt;lastSaveError='';saveWarningShown=false;return true;
 }catch(e){lastSaveError='Không thể ghi dữ liệu vào trình duyệt';if(!saveWarningShown){saveWarningShown=true;console.warn('KVTM save failed',e);try{showToast('Không thể lưu game. Hãy xuất bản lưu trong Hồ sơ.');}catch(_){}}return false;}
}
function exportProgress(){
 const envelope={version:13,savedAt:Date.now(),payload:snapshotProgress()};
 if(!validSave(envelope)){showToast('Dữ liệu hiện tại không hợp lệ.');return;}
 const url=URL.createObjectURL(new Blob([JSON.stringify(envelope,null,2)],{type:'application/json'}));
 const a=document.createElement('a');a.href=url;a.download=`KVTM-${activeSaveProfileId}-save-${dayKey()}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
async function importProgress(file){
 if(!file||file.size>4*1024*1024){showToast('File lưu không hợp lệ hoặc quá lớn.');return false;}
 let raw;try{raw=await file.text();if(!parseProgress(raw))throw Error('invalid save');}catch(_){showToast('Bản lưu không hợp lệ. Dữ liệu hiện tại không bị thay đổi.');return false;}
 if(!window.confirm('Khôi phục bản lưu này? Tiến trình hiện tại sẽ được thay thế.'))return false;
 try{const previous=localStorage.getItem(SAVE_KEY);if(parseProgress(previous))localStorage.setItem(BACKUP_KEY,previous);localStorage.setItem(SAVE_KEY,raw);saveBlocked=true;location.reload();return true;}catch(_){showToast('Không thể ghi bản lưu.');return false;}
}
function validSave(o){
 const s=o?.payload?.state;if(![8,9,10,11,12,13].includes(o?.version)||!Number.isFinite(o.savedAt)||!s)return false;
 for(const k of ['gold','clover','xu','level','exp','expNext'])if(!Number.isSafeInteger(s[k])||s[k]<0)return false;
 if(s.level<1||!Number.isInteger(s.level)||s.expNext<1||!s.inventory||!s.floors||!s.mushMachines)return false;
 if(!Object.values(s.inventory).every(n=>Number.isSafeInteger(n)&&n>=0))return false;
 if(!Array.from({length:20},(_,i)=>s.floors[i+1]).every(a=>Array.isArray(a)&&a.length===9&&a.every(x=>x&&(!x.pot||POTS[x.pot])&&(!x.seed||SEEDS[x.seed]))))return false;
 for(const k of ['twilightSlots','mushroomSlots','mushroomFloor2','pearlClams','forestTrees','droppedCoins'])if(!Array.isArray(s[k]))return false;
 if(![1,2].every(f=>Number.isInteger(s.mushMachines[f]?.level)&&s.mushMachines[f].level>=1&&s.mushMachines[f].level<=5))return false;
 if(!Array.isArray(s.battle?.allies)||s.battle.allies.length!==5||!Array.isArray(s.battle?.bag)||!Array.isArray(s.battle?.enemies))return false;
 if(!s.stats||!s.personalSkills||!s.expedition||!s.autoCtrl||!s.monkeys||!s.friendGardens)return false;
 const battle=s.battle,slots=['helm','armor','weapon','gem1','gem2','gem3','gem4'];
 if(battle.gearSchema!==undefined&&battle.gearSchema!==2)return false;
 if(!battle.allies.every(w=>w&&Number.isSafeInteger(w.lvl)&&w.lvl>=1&&w.gear&&typeof w.gear==='object'&&!Array.isArray(w.gear)))return false;
 if(battle.gearSchema===undefined){
  if(!battle.allies.every(w=>Object.values(w.gear).every(n=>n===null||Number.isInteger(n)&&n>=0&&n<=5)))return false;
 }else{
  if(battle.bag.length>16||!Number.isSafeInteger(battle.nextGearId)||battle.nextGearId<1)return false;
  const ids=new Set();
  const validItem=(it,equippedSlot)=>{
   if(!it||typeof it!=='object'||Array.isArray(it)||typeof it.id!=='string'||!it.id||!slots.includes(it.slot))return false;
   if(typeof it.name!=='string'||typeof it.sprite!=='string'||!Number.isInteger(it.stars)||it.stars<1||it.stars>5)return false;
   if(equippedSlot){const targetGem=equippedSlot.startsWith('gem'),itemGem=it.slot.startsWith('gem');if(targetGem?!itemGem:it.slot!==equippedSlot)return false;}
   return true;
  };
  for(const w of battle.allies){
   if(Object.keys(w.gear).length!==7||!slots.every(k=>Object.hasOwn(w.gear,k)))return false;
   for(const slot of slots){const it=w.gear[slot];if(it===null)continue;if(!validItem(it,slot)||ids.has(it.id))return false;ids.add(it.id);}
  }
  for(const it of battle.bag){if(!validItem(it,null)||ids.has(it.id))return false;ids.add(it.id);}
 }
 if(!Object.values(s.stats).every(n=>Number.isSafeInteger(n)&&n>=0))return false;
 if(o.version>=11&&(!Array.isArray(s.butterflies)||!Array.isArray(s.kingdomStars)||s.kingdomStars.length!==4||!s.career?.story||!Number.isInteger(s.career.story.chapter)||!s.career.story.base||!s.mineCart||!Number.isFinite(s.mineCart.p)||!Number.isFinite(s.mineCart.mineProg)||!s.daily||!s.forestBoss))return false;
 if(s.cloudProgress&&(!Number.isInteger(s.cloudProgress.highest)||s.cloudProgress.highest<1||s.cloudProgress.highest>20))return false;
 for(const k of ['twilightSlots','mushroomSlots','mushroomFloor2'])if(!s[k].every(x=>x&&(!x.pot||POTS[x.pot])&&(!x.seed||SEEDS[x.seed])))return false;
 if(o.version>=12){
  const record=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
  const finite=v=>typeof v==='number'&&Number.isFinite(v);
  const uint=v=>Number.isSafeInteger(v)&&v>=0;
  if(!record(s.inventory)||!record(o.payload.warehouse)||!Object.values(o.payload.warehouse).every(uint))return false;
  if(!record(s.daily.baseline)||typeof s.daily.date!=='string'||!record(s.career.questBaseline)||!record(s.career.story.base)||s.career.story.chapter<0||s.career.story.chapter>STORY.length)return false;
  if(!record(s.cloudProgress)||!uint(s.cloudProgress.rainbow)||s.cloudProgress.rainbow>5||!Array.isArray(s.cloudProgress.questClaimed)||!Array.isArray(s.cloudProgress.rainbowClaimed))return false;
  if(!record(s.friendGardens)||!record(s.friendActions)||!record(s.questsClaimed)||!record(s.redeemedCodes)||!record(s.ores)||!Object.values(s.ores).every(uint))return false;
  const validFriendAction=a=>record(a)&&typeof a.water==='boolean'&&typeof a.bug==='boolean'&&typeof a.steal==='boolean';
  if(!Object.values(s.friendActions).every(validFriendAction))return false;
  if(!s.droppedCoins.every(c=>c&&uint(c.value)&&finite(c.x)&&finite(c.y)&&finite(c.age)))return false;
  if(!s.pearlClams.every(c=>c&&finite(c.readyAt))||!s.forestTrees.every(t=>t&&finite(t.regrowAt)&&finite(t.hp)))return false;
  const validSlot=x=>x&&(!x.seed||SEEDS[x.seed]&&finite(x.plantedAt))&&(!x.pot||POTS[x.pot]);
  if(![...Object.values(s.floors).flat(),...s.twilightSlots,...s.mushroomSlots,...s.mushroomFloor2].every(validSlot))return false;
  const validBug=b=>b===null||b===undefined||(typeof b==='string'&&CARE_ITEMS[b]?.type==='bug');
  const validMark=v=>v===undefined||typeof v==='boolean';
  const validFriendSlot=x=>validSlot(x)&&validBug(x.bug)&&validMark(x.wateredByMe)&&validMark(x.stolenByMe);
  const validFriendGarden=g=>record(g)&&record(g.floors)&&[1,2].every(f=>Array.isArray(g.floors[f])&&g.floors[f].length===9&&g.floors[f].every(validFriendSlot))&&record(g.monkeys)&&(g.day===undefined||typeof g.day==='string');
  if(!Object.values(s.friendGardens).every(validFriendGarden))return false;
 }
 if(o.version>=13){const b=s.career.farming;if(!b||!Number.isSafeInteger(b.upgradeAttempts)||b.upgradeAttempts<0)return false;for(const [k,cat] of [['harvests',SEEDS],['forged',POTS]]){const v=b[k];if(!v||typeof v!=='object'||Array.isArray(v)||!Object.entries(v).every(([id,n])=>Object.hasOwn(cat,id)&&Number.isSafeInteger(n)&&n>=0))return false;}}
 return true;
}
function restoreProgress(){
 let loaded=null,hadSave=false;
 try{lastSavedRaw=localStorage.getItem(SAVE_KEY);
 const legacyGroups=[['kvtm_save_v12','kvtm_save_v12_backup'],['kvtm_save_v11','kvtm_save_v11_backup'],['kvtm_save_v10','kvtm_save_v10_backup'],['kvtm_save_v9','kvtm_save_v9_backup'],['kvtm_save_v8','kvtm_save_v8_backup']];
 const migrationGroups=legacyMigrationAllowed?legacyGroups:[];
 const groups=[[SAVE_KEY,BACKUP_KEY],...migrationGroups];
 for(let gi=0;gi<groups.length;gi++){
  const isOwnProfile=gi===0,keys=groups[gi];
  const candidates=keys.map(key=>({key,raw:localStorage.getItem(key)}));if(!candidates.some(x=>x.raw))continue;
  if(isOwnProfile)hadSave=true;
  let found=null;for(const c of candidates){const o=parseProgress(c.raw);if(o){found={o,c};break;}}
  if(found){loaded=found.o;saveSource=found.c.key;restoredFromBackup=found.c.key.endsWith('_backup');lastSaveAt=found.o.savedAt;break;}
  // An invalid save belonging to this profile blocks writes. Invalid legacy
  // candidates are skipped so another old version can still be recovered.
  if(isOwnProfile)break;
 }
 }catch(e){saveBlocked=true;console.warn(e);}
 if(loaded){if(!Object.hasOwn(loaded.payload.state,"cloudProgress"))STATE.cloudProgress=null;for(const k of SAVE_FIELDS)if(Object.hasOwn(loaded.payload.state,k))STATE[k]=loaded.payload.state[k];
 for(const w of WAREHOUSE_ITEMS){const n=loaded.payload.warehouse?.[w.id];if(Number.isSafeInteger(n)&&n>=0)w.count=n;}
 if(loaded.version<10){STATE.battle.active=false;STATE.battle.timer=0;} if(!STATE.battle.active){STATE.battle.allies.forEach(w=>{w.hp=w.maxHp;w.lunge=0;});STATE.battle.enemies.forEach(w=>{w.hp=w.maxHp;w.lunge=0;});}
 STATE.wheelSpinning=false;STATE.visitingFriend=null;STATE.selectedTool=null;STATE.floorBirds={};if(!['idle','enter','mining','exit','ready','return'].includes(STATE.mineCart?.phase))STATE.mineCart={phase:'idle',tunnel:'gold',p:0,mineProg:0,quakeChecked:false};refreshButterflies();
 // Preserve consumed objects; daily reset will respawn gifts.
 STATE.twilightSec=Math.max(0,STATE.twilightSec-Math.floor(Math.max(0,Date.now()-loaded.savedAt)/1000));
 if(!STATE.twilightSec)STATE.kingdomBoostActive=false;
 }else if(hadSave){saveBlocked=true;lastSaveError='Bản lưu chính và dự phòng không hợp lệ';console.warn('KVTM save and backup invalid; original data retained');setTimeout(()=>showToast('File lưu lỗi. Đã giữ bản lưu cũ; không tự ghi đè.'),1500);}
 if(typeof migrateGear==='function')migrateGear(true);
 // Old v3 stores only a few demo scalars. Keep untouched; start R8 career intentionally.
 STATE.stats.cropHarvested??=STATE.stats.harvested||0;STATE.stats.watered??=0;STATE.stats.fertilized??=0;repairCloudProgress();repairCareer();farmBook();refreshStarLabels();
 if(STATE.map!=="ground"&&STATE.map!=="clouds"&&STATE.level<(MAP_LEVELS[STATE.map]||1))STATE.map="ground";
 if(STATE.map==="mushroom"){if(STATE.mushroomFloor>=5)STATE.mushroomFloor=4;STATE.mushroomFloor=Math.max(1,Math.min(STATE.mushroomFloor||1,maxMushroomFloor()));}
 STATE.floorBottom=Math.max(1,Math.min(STATE.floorBottom,maxCloudFloor()));
 syncDaily();settlePendingCoins(Date.now(),true);saveReady=true;writeProgress();
 window.addEventListener('storage',e=>{if(e.key===SAVE_KEY&&e.newValue!==lastSavedRaw){saveBlocked=true;showToast('Tab khác đã lưu game. Tải lại trước khi tiếp tục.');}});
 window.addEventListener('pagehide',writeProgress);document.addEventListener('visibilitychange',()=>{if(document.hidden)writeProgress();});
 setInterval(()=>{if(syncDaily())updateHUD();if(settlePendingCoins())updateHUD();writeProgress();},5000);
 return !!loaded;
}
