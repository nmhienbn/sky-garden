const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict'),{TextDecoder}=require('node:util');
let assertions=0;
const check=(value,label)=>{assert.ok(value,label);assertions++;};
const equal=(actual,expected,label)=>{const plain=v=>v&&typeof v==='object'?JSON.parse(JSON.stringify(v)):v;assert.deepEqual(plain(actual),plain(expected),label);assertions++;};
const baseScripts=[
  'data/catalogs','core/state','gameplay/mushroom-machines','gameplay/garden-init',
  'gameplay/garden-actions','gameplay/gear','gameplay/combat','ui/upgrade-and-activities','core/progression','core/cloud-progression',
  'gameplay/farming','core/persistence','core/auth','core/demo','gameplay/arena'
];
function makeContext(options={}){
  const storage=options.storage||new Map(),elements=new Map(),created=[];
  let now=options.now??1700000000000;
  const makeElement=(id='')=>({
    id,style:{},dataset:{},value:'',textContent:'',innerHTML:'',disabled:false,className:'',
    _listeners:{},_clicks:0,
    classList:{add(){},remove(){},toggle(){},contains(){return false;}},
    addEventListener(type,fn){(this._listeners[type]??=[]).push(fn);},
    removeEventListener(){},appendChild(){},setAttribute(){},removeAttribute(){},focus(){},
    getBoundingClientRect(){return {left:0,top:0,width:972,height:594};},
    closest(){return null;},
    click(){this._clicks++;for(const fn of this._listeners.click||[])fn({target:this,stopPropagation(){},preventDefault(){}});}
  });
  const document={
    hidden:false,addEventListener(){},
    getElementById:id=>{if(!elements.has(id))elements.set(id,makeElement(id));return elements.get(id);},
    querySelectorAll:()=>[],
    createElement:tag=>{const el=makeElement(tag);created.push(el);return el;},
    createElementNS:(ns,tag)=>{const el=makeElement(tag);created.push(el);return el;}
  };
  const context=vm.createContext({
    console,TextDecoder,
    atob:s=>Buffer.from(s,'base64').toString('binary'),
    localStorage:{
      getItem:k=>storage.get(String(k))??null,
      setItem:(k,v)=>storage.set(String(k),String(v)),
      removeItem:k=>storage.delete(String(k))
    },
    location:{reload:()=>{}},
    document,
    canvas:{width:972,height:594,toDataURL:()=>'data:image/png;base64,KVTM',addEventListener(){},removeEventListener(){},getBoundingClientRect(){return {left:0,top:0,width:972,height:594};}},
    navigator:{userAgent:'node'},
    performance:{now:()=>now},
    requestAnimationFrame:()=>1,cancelAnimationFrame(){},
    setInterval:()=>1,setTimeout:fn=>{if(typeof fn==='function')fn();return 1;},clearTimeout(){},queueMicrotask:f=>f(),
    __modal:'',__toast:'',__downloads:[],
    showModal(html){this.__modal=String(html);},
    closeModal(){},showToast(msg){this.__toast=String(msg);},
    updateHUD(){},renderDock(){},
    fmt:n=>Math.floor(Number(n)||0).toString().replace(/\B(?=(\d{3})+(?!\d))/g,'.'),
    inlineIco:()=>'',
    addBurst(){},addFloatText(){},
    openKingdomModal(){},openShopModal(){},openHouseModal(){},openChristmasModal(){},startArenaBattle(){},
    BGM:{setMuted(){},init(){}},
    SFX:new Proxy({muted:false},{get:(o,k)=>k in o?o[k]:()=>{}})
  });
  context.window=context;
  context.addEventListener=()=>{};
  context.showModal=html=>{context.__modal=String(html);};
  context.showToast=msg=>{context.__toast=String(msg);};
  vm.runInContext(`const VW=972,VH=594;const RealDate=Date;Date=class extends RealDate{constructor(...args){super(...(args.length?args:[${now}]));}static now(){return ${now};}};`,context);
  for(const file of options.scripts||baseScripts){
    vm.runInContext(fs.readFileSync('src/'+file+'.js','utf8'),context,{filename:file+'.js'});
  }
  // Test-only aliases used by persistence and UI code.
  vm.runInContext(`if(typeof gainExp!=='function')gainExp=function(n){STATE.exp+=n;};`,context);
  return {
    context,storage,elements,created,
    run:s=>vm.runInContext(s,context),
    setNow:value=>{now=value;vm.runInContext(`Date=class extends RealDate{constructor(...args){super(...(args.length?args:[${value}]));}static now(){return ${value};}};`,context);}
  };
}
function envelope(t,key='kvtm_save_v13'){const raw=t.storage.get(key);assert.ok(raw,'missing save '+key);return JSON.parse(raw);}
function boot(t){t.run(`initGardens();initCareer();setSaveProfile({provider:'local'});restoreProgress();`);}
function friendSignature(t,rank){return t.run(`JSON.stringify({floors:STATE.friendGardens[${rank}].floors,monkeys:STATE.friendGardens[${rank}].monkeys})`);}

// Task 1: leaderboard uses FRIENDS.lvl, deterministic rank tie-break, no invented gold.
{
  const t=makeContext();
  t.run('STATE.level=1;STATE.gold=123456;openLeaderboardModal();');
  const html=t.context.__modal;
  for(const f of t.run('FRIENDS')) check(html.includes(f.name)&&html.includes('Cấp '+f.lvl),'leaderboard uses friend '+f.rank+' name and lvl');
  check(html.includes('ngoại tuyến')&&/mô phỏng|giả lập/.test(html)&&/hàng xóm|bạn bè/.test(html),'leaderboard is labelled as offline simulated neighbours');
  check(!html.includes('lb-tab-gd')&&!/undefined|NaN/.test(html),'leaderboard has no friend gold tab or invented values');
  // Equal levels are resolved by the static friend rank.
  t.run(`FRIENDS[0].lvl=777;FRIENDS[1].lvl=777;openLeaderboardModal();`);
  const tied=t.context.__modal;
  check(tied.indexOf(t.run('FRIENDS[0].name'))<tied.indexOf(t.run('FRIENDS[1].name')),'equal-level friends sort by rank');
  equal(t.run('typeof openFriendVisitModal'),'undefined','dead friend visit modal is removed');
}

// Task 2: expedition wins do not advance arena stats or q_arena.
{
  const t=makeContext();
  t.run(`initGardens();initCareer();repairCareer();STATE.level=12;STATE.battle.allies.forEach(w=>{w.lvl=100;Object.keys(w.gear).forEach(k=>w.gear[k]=makeGear(k,5));});STATE.career.questBaseline.arenaWins=STATE.stats.arenaWins;syncDaily();STATE.daily.baseline.arenaWins=STATE.stats.arenaWins;`);
  const before=t.run('({wins:STATE.stats.arenaWins,daily:dailyProgress("arenaWins"),quest:roundProgress("arenaWins")})');
  const result=t.run(`resolveExpedition(EXPEDITION_STAGES[0],1,()=>0.5)`);
  check(result&&result.won,'deterministic expedition fixture wins');
  const after=t.run('({wins:STATE.stats.arenaWins,daily:dailyProgress("arenaWins"),quest:roundProgress("arenaWins")})');
  equal(after,before,'expedition victory leaves arenaWins and q_arena progress unchanged');
}

// Task 3: photo reward is blocked while visiting, but PNG download remains available.
{
  const t=makeContext({scripts:[...baseScripts,'input/controls']});
  t.run(`initGardens();initCareer();syncDaily();STATE.gold=1000;STATE.clover=2;STATE.daily.photoClaims=0;bindControls();`);
  t.elements.get('btn-camera').click();
  const cameraHtml=t.context.__modal;
  check(cameraHtml.includes('1 lần')&&!cameraHtml.includes('3 lần'),'photo dialog states the one-per-day reward limit');
  t.run(`STATE.visitingFriend={rank:1,name:'Vua cutegavip1101',lvl:1604};`);
  const before=t.run('({gold:STATE.gold,clover:STATE.clover,claims:STATE.daily.photoClaims})');
  t.elements.get('btn-snap-share').click();
  equal(t.run('({gold:STATE.gold,clover:STATE.clover,claims:STATE.daily.photoClaims})'),before,'visiting photo share grants no reward');
  t.elements.get('btn-snap-dl').click();
  check(t.created.some(a=>a.download==='khu_vuon_tren_may.png'&&a.href==='data:image/png;base64,KVTM'&&a._clicks===1),'PNG download still works while visiting');
  t.run(`STATE.visitingFriend=null;`);
  t.elements.get('btn-snap-share').click();
  equal(t.run('({gold:STATE.gold,clover:STATE.clover,claims:STATE.daily.photoClaims})'),{gold:before.gold+100,clover:before.clover+1,claims:1},'home photo share grants the single daily reward');
}

// Task 4: daily seeded friend gardens, marks survive same-day save/restore, old v13 regenerates.
{
  const day1=new Date(2026,5,15,12).getTime(),day2=new Date(2026,5,16,12).getTime();
  const a=makeContext({now:day1}),b=makeContext({now:day1});
  a.run('initGardens();initCareer();enterFriendGarden(FRIENDS[0]);');
  b.run('initGardens();initCareer();enterFriendGarden(FRIENDS[0]);');
  equal(a.run('STATE.friendGardens[1].day'),a.run('dayKey()'),'friend garden stores dayKey');
  equal(friendSignature(a,1),friendSignature(b,1),'same friend and day generate identical gardens');
  check(a.run(`[...Object.values(STATE.friendGardens[1].floors).flat()].every(s=>POTS[s.pot]&&SEEDS[s.seed]&&DECORS[s.decor]&&(!s.bug||CARE_ITEMS[s.bug])&&typeof s.wateredByMe==='boolean'&&typeof s.stolenByMe==='boolean')`),'generated slots use valid catalogs and boolean marks');
  a.setNow(day2);
  a.run('enterFriendGarden(FRIENDS[0]);');
  equal(a.run('STATE.friendGardens[1].day'),a.run('dayKey()'),'new calendar day replaces daily key');
  check(friendSignature(a,1)!==friendSignature(b,1),'new day regenerates the garden');

  // Water/steal marks and bug state survive leaving, saving and restoring on the same day.
  const keep=makeContext({now:day1});
  boot(keep);
  keep.run(`enterFriendGarden(FRIENDS[0]);const s=STATE.friendGardens[1].floors[1][0];s.wateredByMe=true;s.stolenByMe=true;s.bug=null;leaveFriendGarden();writeProgress();`);
  keep.run(`STATE.friendGardens={};restoreProgress();enterFriendGarden(FRIENDS[0]);`);
  check(keep.run(`STATE.friendGardens[1].floors[1][0].wateredByMe===true&&STATE.friendGardens[1].floors[1][0].stolenByMe===true&&STATE.friendGardens[1].floors[1][0].bug===null`),'same-day restore keeps watering, stealing and bug marks');

  // A valid historical v13 entry without `day` is accepted and replaced on entry.
  const old=makeContext({now:day1});
  boot(old);
  old.run(`enterFriendGarden(FRIENDS[0]);leaveFriendGarden();writeProgress();`);
  const oldEnv=envelope(old);
  delete oldEnv.payload.state.friendGardens[1].day;
  oldEnv.payload.state.friendGardens[1].floors[1][0]=Object.assign({},oldEnv.payload.state.friendGardens[1].floors[1][0],{pot:'pot_clay',seed:'flw_purple',plantedAt:1,wateredByMe:false,stolenByMe:false});
  check(old.run(`validSave(${JSON.stringify(oldEnv)})`),'old v13 friend garden without day remains valid');
  const oldRaw=JSON.stringify(oldEnv);
  const restored=makeContext({now:day1,storage:new Map([['kvtm_save_v13',oldRaw]])});
  boot(restored);
  restored.run('enterFriendGarden(FRIENDS[0]);');
  equal(restored.run('STATE.friendGardens[1].day'),restored.run('dayKey()'),'old keyless garden gains current day on entry');
  check(restored.run(`STATE.friendGardens[1].floors[1][0].pot!=='pot_clay'||STATE.friendGardens[1].floors[1][0].plantedAt!==1`),'missing day triggers regeneration');

  // Both bug IDs are reachable from the seeded daily generator.
  const bugs=new Set();
  const sample=makeContext({now:day1});
  sample.run('initGardens();initCareer();');
  for(let d=0;d<14;d++){
    sample.setNow(day1+d*86400000);
    for(const fr of sample.run('FRIENDS')){
      sample.run(`enterFriendGarden(FRIENDS[${fr.rank-1}]);`);
      for(const slot of sample.run('Object.values(STATE.friendGardens[STATE.visitingFriend.rank].floors).flat()')) if(slot.bug) bugs.add(slot.bug);
    }
  }
  check(bugs.has('bug_caterpillar')&&bugs.has('bug_beetle'),'daily generator can produce both bug IDs');
}

// Task 6: visitor identity comes from FRIENDS; clicking remains reward-free.
{
  const t=makeContext({scripts:[...baseScripts,'input/pointer']});
  check(t.run(`FRIENDS.some(f=>f.name===STATE.onlineVisitor.name&&f.sprite===STATE.onlineVisitor.sprite)`),'initial visitor name/sprite pair exists in FRIENDS');
  const source=fs.readFileSync('src/render/game-loop.js','utf8');
  const start=source.indexOf('Dynamic Online Friend Visitor');
  const end=source.indexOf('drawSprite("bldg_well"',start);
  const block=source.slice(start,end);
  check(start>=0&&end>start&&block.includes('FRIENDS[0]')&&block.includes('FRIENDS[1]')&&!/name\s*:\s*["'`]/.test(block)&&!/sprite\s*:\s*["'`]/.test(block),'visitor spawn reads identity from FRIENDS rather than hardcoded copies');
  t.run(`STATE.map='ground';STATE.onlineVisitor.active=true;STATE.onlineVisitor.x=500;STATE.onlineVisitor.name=FRIENDS[0].name;STATE.onlineVisitor.sprite=FRIENDS[0].sprite;STATE.gold=1234;STATE.clover=7;STATE.exp=99;`);
  const before=t.run('({gold:STATE.gold,clover:STATE.clover,exp:STATE.exp,inventory:JSON.stringify(STATE.inventory)})');
  const shell=t.elements.get('game-shell');
  const event={button:0,target:t.context.canvas,clientX:500,clientY:450,stopPropagation(){},preventDefault(){}};
  for(const fn of shell._listeners.mousedown||[])fn(event);
  equal(t.run('({gold:STATE.gold,clover:STATE.clover,exp:STATE.exp,inventory:JSON.stringify(STATE.inventory)})'),before,'clicking visitor grants no currency, EXP or item reward');
}

// Task 7: imports reject malformed friend actions/gardens; real written shapes pass.
{
  const t=makeContext();
  boot(t);
  t.run(`enterFriendGarden(FRIENDS[0]);leaveFriendGarden();STATE.friendActions={1:{water:false,bug:true,steal:false}};writeProgress();`);
  const env=envelope(t);
  equal(env.payload.state.friendGardens[1].day,t.run('dayKey()'),'save contains current daily friend key');
  check(t.run(`validSave(${JSON.stringify(env)})`),'currently written friend action/garden shapes are valid');
  const bad=[];
  let x=JSON.parse(JSON.stringify(env));x.payload.state.friendActions[1].water='true';bad.push(['non-boolean friend action mark',x]);
  x=JSON.parse(JSON.stringify(env));x.payload.state.friendActions[1].bug=1;bad.push(['numeric friend action mark',x]);
  x=JSON.parse(JSON.stringify(env));x.payload.state.friendGardens[1].day=20260615;bad.push(['non-string daily key',x]);
  x=JSON.parse(JSON.stringify(env));x.payload.state.friendGardens[1].floors[1][0].wateredByMe=1;bad.push(['non-boolean watered mark',x]);
  x=JSON.parse(JSON.stringify(env));x.payload.state.friendGardens[1].floors[1][0].stolenByMe='yes';bad.push(['non-boolean stolen mark',x]);
  x=JSON.parse(JSON.stringify(env));x.payload.state.friendGardens[1].floors[1][0].bug='bug_unknown';bad.push(['unknown bug ID',x]);
  for(const [label,candidate] of bad){
    check(!t.run(`validSave(${JSON.stringify(candidate)})`),'reject '+label);
    check(t.run(`parseProgress(${JSON.stringify(JSON.stringify(candidate))})===null`),'import rejects '+label);
  }
}

console.log(`PASS ${assertions} R16 assertions`);