const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict'),{TextDecoder}=require('node:util');
let assertions=0;
const RealDate=Date;
const baseScripts=[
  'data/catalogs','core/state','gameplay/mushroom-machines','gameplay/garden-init',
  'gameplay/garden-actions','gameplay/gear','gameplay/combat','ui/upgrade-and-activities','core/progression','core/cloud-progression','gameplay/farming','core/persistence',
  'core/auth','core/demo','gameplay/arena'
];
function makeContext(options={}){
  const storage=options.storage||new Map();
  const elements=options.elements||{};
  let now=options.now??1700000000000;
  const context=vm.createContext({
    console,
    TextDecoder,
    atob:s=>Buffer.from(s,'base64').toString('binary'),
    localStorage:{
      getItem:k=>storage.get(String(k))??null,
      setItem:(k,v)=>storage.set(String(k),String(v)),
      removeItem:k=>storage.delete(String(k))
    },
    location:{reload:()=>{context.__reloads=(context.__reloads||0)+1;}},
    window:{
      KVTM_AUTH_CONFIG:{googleClientId:'kvtm-test-client',rememberProfile:true,demoEnabled:true,offlineEnabled:true,...(options.config||{})},
      addEventListener(){}
    },
    document:{
      addEventListener(){},
      getElementById:id=>elements[id]||null,
      querySelectorAll:()=>[]
    },
    setInterval(){},setTimeout(){},queueMicrotask:f=>f(),
    __reloads:0
  });
  vm.runInContext(`const VW=972,VH=594;const RealDate=Date;Date=class extends RealDate{constructor(...args){super(...(args.length?args:[${now}]));}static now(){return ${now};}};const SFX=new Proxy({muted:false},{get:(o,k)=>k in o?o[k]:()=>{}});const BGM={setMuted(){}};function showToast(){};function updateHUD(){};function renderDock(){};function gainExp(n){STATE.exp+=n;};function addBurst(){};function addFloatText(){};`,context);
  for(const file of options.scripts||baseScripts){
    vm.runInContext(fs.readFileSync('src/'+file+'.js','utf8'),context,{filename:file+'.js'});
  }
  return {context,storage,elements,run:s=>vm.runInContext(s,context),setNow:value=>{now=value;vm.runInContext(`Date=class extends RealDate{constructor(...args){super(...(args.length?args:[${value}]));}static now(){return ${value};}};`,context);}};
}
function check(t,expression){assert.ok(t.run(expression),expression);assertions++;}
function equal(actual,expected,label){const plain=v=>v&&typeof v==='object'?JSON.parse(JSON.stringify(v)):v;assert.deepEqual(plain(actual),plain(expected),label);assertions++;}
function b64url(value){return Buffer.from(JSON.stringify(value)).toString('base64url');}
function credential(payload){return `${b64url({alg:'none',typ:'JWT'})}.${b64url(payload)}.test-signature`;}
function saveEnvelope(t,key){const raw=t.storage.get(key);assert.ok(raw,`missing ${key}`);return JSON.parse(raw);}

// Profile normalization, test hooks and namespaced storage IDs.
{
  const t=makeContext();
  equal(t.run('normalizeProfile(null)'),null,'null profile');
  equal(t.run('normalizeProfile({provider:"unknown"})'),null,'unknown provider');
  equal(t.run('normalizeProfile({provider:"google",name:"No subject"})'),null,'Google requires subject');
  const profile=t.run(`normalizeProfile({provider:'google',id:'  abc/def:ghi  ',name:'  T\\u0000est  ',email:'a@example.com',avatar:'http://insecure/x.png'})`);
  equal(profile,{provider:'google',id:'abc/def:ghi',name:'Test',email:'a@example.com',avatar:'',demo:false},'sanitized Google profile');
  equal(t.run(`profileStorageId({provider:'local'})`),'local','local storage id');
  equal(t.run(`profileStorageId({provider:'demo'})`),'demo','demo storage id');
  equal(t.run(`profileStorageId({provider:'google',id:'abc/def:ghi'})`),'google_abc/def:ghi','Google storage id');
  t.run(`setSaveProfile({provider:'google',id:'abc/def:ghi'})`);
  equal(t.run('SAVE_KEY'),'kvtm_save_v13__google_abc_def_ghi','safe Google key');
  equal(t.run('BACKUP_KEY'),'kvtm_save_v13__google_abc_def_ghi_backup','safe Google backup key');
  check(t,'!legacyMigrationAllowed');
  t.run(`setSaveProfile({provider:'demo',id:'demo'})`);
  equal(t.run('SAVE_KEY'),'kvtm_save_v13__demo','demo key');
  check(t,'!legacyMigrationAllowed');
  t.run(`setSaveProfile({provider:'local',id:'local'})`);
  equal(t.run('SAVE_KEY'),'kvtm_save_v13','offline keeps historical key');
  check(t,'legacyMigrationAllowed');

  t.run(`rememberActiveProfile(normalizeProfile({provider:'demo',id:'demo',name:'Demo'}))`);
  equal(t.run('readActiveProfile().provider'),'demo','remembered profile roundtrip');
  t.storage.set('kvtm_active_profile_v1','{bad json');
  equal(t.run('readActiveProfile()'),null,'corrupt active profile ignored');
  t.run('forgetActiveProfile()');
  equal(t.storage.has('kvtm_active_profile_v1'),false,'forgotten active profile');
}

// Google ID-token claims parsing (not server verification).
{
  const now=1700000000000,t=makeContext({now});
  const valid={iss:'https://accounts.google.com',aud:'kvtm-test-client',exp:Math.floor(now/1000)+600,sub:'subject-123',name:'Người Chơi',email:'player@example.com',picture:'https://example.com/avatar.png'};
  const profile=t.run(`decodeGoogleCredential(${JSON.stringify(credential(valid))})`);
  equal(profile,{provider:'google',id:'subject-123',name:'Người Chơi',email:'player@example.com',avatar:'https://example.com/avatar.png',demo:false},'valid Google claims');
  const invalid=[
    {...valid,aud:'other-client'},
    {...valid,iss:'https://evil.example'},
    {...valid,exp:Math.floor(now/1000)-1},
    {...valid,sub:''}
  ];
  for(const payload of invalid) assert.throws(()=>t.run(`decodeGoogleCredential(${JSON.stringify(credential(payload))})`),undefined,'invalid Google claims rejected'),assertions++;
  assert.throws(()=>t.run(`decodeGoogleCredential('not-a-jwt')`),undefined,'malformed credential rejected');assertions++;
}

// Offline -> Demo isolation, Demo save roundtrip, Google migration and explicit reset.
{
  const t=makeContext(),button={disabled:false,textContent:''};
  t.elements['btn-start-battle']=button;
  t.run(`initGardens();initCareer();setSaveProfile({provider:'local'});restoreProgress();STATE.level=9;STATE.gold=123456;writeProgress();`);
  const localRaw=t.storage.get('kvtm_save_v13');
  assert.ok(localRaw,'offline save created');assertions++;
  equal(saveEnvelope(t,'kvtm_save_v13').payload.state.gold,123456,'offline saved gold');

  t.run(`setSaveProfile({provider:'demo',id:'demo'});initGardens();initDemoProfile();restoreProgress();`);
  equal(t.run('SAVE_KEY'),'kvtm_save_v13__demo','Demo writes its own key');
  check(t,'STATE.level===500&&STATE.gold===999999999&&STATE.cloudProgress.highest===20&&STATE.cloudProgress.rainbow===5');
  check(t,'STATE.battle.allies.every(w=>w.lvl===100&&Object.values(w.gear).every(v=>v&&v.stars===5))');
  check(t,'Object.keys(SEEDS).every(id=>STATE.inventory[id]===99)');
  check(t,'STATE.daily.arenaAttempts===0&&arenaAttemptsLeft()===3');
  equal(t.storage.get('kvtm_save_v13'),localRaw,'Demo never changes offline save');
  const demoSaved=saveEnvelope(t,'kvtm_save_v13__demo');
  equal(demoSaved.payload.state.level,500,'Demo save persists level');
  t.run('STATE.gold=888888;writeProgress();');
  equal(saveEnvelope(t,'kvtm_save_v13__demo').payload.state.gold,888888,'Demo save roundtrip');

  // Google is isolated: it starts a new career instead of inheriting Offline.
  t.run(`setSaveProfile({provider:'google',id:'google-user'});initGardens();initCareer();restoreProgress();`);
  equal(t.run('SAVE_KEY'),'kvtm_save_v13__google_google-user','Google namespaced key');
  check(t,'STATE.level===1&&STATE.gold===6000');
  equal(t.storage.get('kvtm_save_v13'),localRaw,'Google profile leaves Offline bytes intact');
  equal(saveEnvelope(t,'kvtm_save_v13__google_google-user').payload.state.level,1,'Google fresh save persisted');

  // Only the explicitly selected Demo namespace is deleted.
  t.run(`setSaveProfile({provider:'demo',id:'demo'});AUTH.profile={provider:'demo',id:'demo',name:'Demo',demo:true};localStorage.setItem(BACKUP_KEY,'backup');rememberActiveProfile(AUTH.profile);resetDemoProfile();`);
  equal(t.storage.has('kvtm_save_v13__demo'),false,'Demo primary deleted');
  equal(t.storage.has('kvtm_save_v13__demo_backup'),false,'Demo backup deleted');
  equal(t.storage.has('kvtm_active_profile_v1'),false,'Demo active marker deleted');
  equal(t.run('__reloads'),1,'Demo reset reloads once');
  equal(t.storage.get('kvtm_save_v13'),localRaw,'Demo reset keeps offline save');
  assert.ok(t.storage.has('kvtm_save_v13__google_google-user'),'Demo reset keeps Google save');assertions++;
  t.run(`AUTH.profile={provider:'local'};localStorage.setItem('kvtm_save_v13__demo','keep');`);
  equal(t.run('resetDemoProfile()'),false,'non-Demo reset refused');
  equal(t.storage.get('kvtm_save_v13__demo'),'keep','non-Demo reset does not delete');
}

// Demo ignores legacy career keys when no Demo save exists.
{
  const seed=makeContext();
  seed.run(`initGardens();initCareer();setSaveProfile({provider:'local'});restoreProgress();STATE.level=7;STATE.gold=777;writeProgress();`);
  const legacy=seed.storage.get('kvtm_save_v13').replace('"version":13','"version":12');
  const t=makeContext({storage:new Map([['kvtm_save_v12',legacy]])});
  t.run(`setSaveProfile({provider:'demo',id:'demo'});initGardens();initDemoProfile();restoreProgress();`);
  check(t,'STATE.level===500&&STATE.gold===999999999');
  equal(t.storage.has('kvtm_save_v12'),true,'Demo leaves legacy bytes untouched');
  assert.ok(t.storage.has('kvtm_save_v13__demo'),'Demo creates isolated save');assertions++;
}

// Failed legacy/Offline data must not block a fresh Google namespace.
{
  const broken='{"version":13,"savedAt":1,"payload":{"state":{}}';
  const storage=new Map([['kvtm_save_v13',broken],['kvtm_save_v13_backup',broken],['kvtm_save_v12','also-broken']]);
  const t=makeContext({storage});
  t.run(`setSaveProfile({provider:'google',id:'fresh-google'});initGardens();initCareer();restoreProgress();`);
  check(t,'!saveBlocked&&STATE.level===1&&STATE.gold===6000');
  equal(t.run('writeProgress()'),true,'Google can save despite corrupt Offline data');
  assert.ok(t.storage.has('kvtm_save_v13__google_fresh-google'),'Google namespace written');assertions++;
  equal(t.storage.get('kvtm_save_v13'),broken,'corrupt Offline primary untouched');
  equal(t.storage.get('kvtm_save_v12'),'also-broken','corrupt legacy untouched');
}

// Arena entry, daily attempts and persisted results.
{
  const button={disabled:false,textContent:''};
  const t=makeContext({elements:{'btn-start-battle':button}});
  t.run(`initGardens();initCareer();setSaveProfile({provider:'local'});restoreProgress();STATE.level=20;STATE.map='arena';STATE.visitingFriend=null;STATE.forestBoss.active=false;STATE.daily.arenaAttempts=0;`);
  check(t,'arenaAttemptsLeft()===3');
  equal(t.run(`STATE.map='ground';const before=STATE.daily.arenaAttempts;const ok=startArenaBattle();ok===false&&STATE.daily.arenaAttempts===before`),true,'wrong-map entry refused without consuming attempt');
  t.run(`STATE.map='arena';STATE.battle.enemies.forEach(e=>{e.maxHp=1;e.hp=1;e.atk=1;});Math.random=()=>0;`);
  const before=t.run('({gold:STATE.gold,score:STATE.arenaScore,wins:STATE.stats.arenaWins,vials:STATE.inventory.item_vial_orange||0})');
  equal(t.run('startArenaBattle()'),true,'arena starts on arena map');
  check(t,'STATE.battle.active&&STATE.daily.arenaAttempts===1&&STATE.battle.rewardApplied===true');
  equal(button.disabled,true,'arena button disabled while active');
  equal(button.textContent,'Đang giao chiến...','arena button active label');
  equal(t.run('startArenaBattle()'),false,'active battle cannot start twice');
  check(t,'STATE.daily.arenaAttempts===1');
  const afterStart=t.run('({gold:STATE.gold,score:STATE.arenaScore,wins:STATE.stats.arenaWins,vials:STATE.inventory.item_vial_orange||0})');
  check(t,'STATE.arenaScore==='+(before.score+12)+'&&STATE.gold==='+(before.gold+6000)+'&&STATE.stats.arenaWins==='+(before.wins+1)+'&&STATE.inventory.item_vial_orange==='+(before.vials+1),'reward resolved and applied once at start');
  equal(saveEnvelope(t,'kvtm_save_v13').payload.state.daily.arenaAttempts,1,'attempt persisted at start');
  equal(saveEnvelope(t,'kvtm_save_v13').payload.state.gold,afterStart.gold,'reward persisted with the attempt');
  for(let i=0;i<200&&t.run('STATE.battle.active');i++)t.run('updateBattle(.72);');
  check(t,'!STATE.battle.active','playback finishes');
  check(t,'STATE.arenaScore==='+(afterStart.score)+'&&STATE.gold==='+(afterStart.gold)+'&&STATE.stats.arenaWins==='+(afterStart.wins)+'&&STATE.inventory.item_vial_orange==='+(afterStart.vials),'playback does not pay twice');
  check(t,'arenaAttemptsLeft()===2');
  const saved=saveEnvelope(t,'kvtm_save_v13').payload.state;
  equal(saved.daily.arenaAttempts,1,'attempt persisted after battle');
  equal(saved.arenaScore,afterStart.score,'arena score persisted');
  equal(saved.stats.arenaWins,afterStart.wins,'arena victory persisted');
  t.run('STATE.daily.arenaAttempts=3;');
  equal(t.run('startArenaBattle()'),false,'fourth daily battle refused');
  check(t,'STATE.daily.arenaAttempts===3');
}

// A late Google popup must not rebind a game that already started.
{
  const t=makeContext();
  const local={provider:'local',id:'local',name:'Nhà Vườn Offline',email:'',avatar:'',demo:false};
  t.run(`initGardens();initCareer();setSaveProfile({provider:'local'});AUTH.profile=normalizeProfile({provider:'local',id:'local',name:'Nhà Vườn Offline'});rememberActiveProfile(AUTH.profile);AUTH.started=true;`);
  const marker=t.storage.get('kvtm_active_profile_v1');
  equal(t.run(`chooseProfile({provider:'google',id:'late-google',name:'Late Google'})`),false,'late profile selection refused after start');
  equal(t.run('AUTH.profile'),local,'active profile unchanged by late Google selection');
  equal(t.run('SAVE_KEY'),'kvtm_save_v13','save key unchanged by late Google selection');
  equal(t.storage.get('kvtm_active_profile_v1'),marker,'remembered profile marker unchanged by late Google selection');
}

console.log(`PASS ${assertions} R14 assertions`);