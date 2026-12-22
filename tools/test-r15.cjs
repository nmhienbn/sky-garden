const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
let assertions=0;
const check=(value,label)=>{assert.ok(value,label);assertions++;};
const equal=(actual,expected,label)=>{assert.deepEqual(JSON.parse(JSON.stringify(actual)),JSON.parse(JSON.stringify(expected)),label);assertions++;};
function gradient(kind,args){return {kind,args,stops:[],addColorStop(offset,color){this.stops.push([offset,color]);}};}
function makeContext(options={}){
  let now=options.now??1000, nextFrame=1, rafQueue=new Map(), visibilityHandler=null;
  const listeners={};
  const elements={};
  const makeElement=()=>({style:{},classList:{add(){},remove(){},toggle(){}},addEventListener(){},appendChild(){},setAttribute(){}});
  const context=vm.createContext({
    console,
    Math,
    Date,
    performance:{now:()=>now},
    requestAnimationFrame(fn){const id=nextFrame++;rafQueue.set(id,fn);return id;},
    cancelAnimationFrame(id){rafQueue.delete(id);},
    setTimeout:fn=>{fn();return 1;},
    clearTimeout(){},
    queueMicrotask:fn=>fn(),
    devicePixelRatio:options.dpr??1,
    innerWidth:options.width??1200,
    innerHeight:options.height??768,
    addEventListener(type,fn){listeners[type]=fn;},
    document:{
      hidden:options.hidden??false,
      addEventListener(type,fn){if(type==='visibilitychange')visibilityHandler=fn;},
      getElementById:id=>elements[id]||(elements[id]=makeElement()),
      querySelectorAll:()=>[],
      createElement:()=>makeElement()
    },
    location:{reload(){}}
  });
  context.window=context;
  context.STATE={autoCtrl:{quality:'auto'},screenShake:0};
  context.canvas={width:1944,height:1188};
  context.ctx={
    imageSmoothingEnabled:true,
    imageSmoothingQuality:'high',
    _transform:{a:1,b:0,c:0,d:1,e:0,f:0},
    getTransform(){return {...this._transform};},
    setTransform(a,b,c,d,e,f){this._transform={a,b,c,d,e,f};},
    createLinearGradient:(...args)=>gradient('linear',args),
    createRadialGradient:(...args)=>gradient('radial',args),
    save(){},restore(){},clearRect(){},drawImage(){},fillRect(){},beginPath(){},arc(){},ellipse(){},fill(){},stroke(){},translate(){},rotate(){},scale(){},moveTo(){},lineTo(){},closePath(){},quadraticCurveTo(){}
  };
  for(const file of ['assets/registry','core/runtime','gameplay/gear','gameplay/combat']){
    vm.runInContext(fs.readFileSync('src/'+file+'.js','utf8')+';',context,{filename:file+'.js'});
  }
  return {context,elements,listeners,rafQueue,
    run:s=>vm.runInContext(s,context),
    setNow:value=>{now=value;},
    setVisibility(hidden){context.document.hidden=hidden;if(visibilityHandler)visibilityHandler();},
    resize(width,height){context.innerWidth=width;context.innerHeight=height;listeners.resize?.();}
  };
}

// Quality normalization and DPR/stage-aware render scale.
{
  const t=makeContext();
  equal(t.run(`['auto','high','low','AUTO','bad',null].map(normalizeRenderQuality)`),['auto','high','low','auto','high','high'],'quality normalization');
  equal(t.run(`computeRenderScale({dpr:1,stageScale:1,quality:'high'})`),1,'1x high');
  equal(t.run(`computeRenderScale({dpr:2,stageScale:1,quality:'high'})`),2,'DPR 2 high');
  equal(t.run(`computeRenderScale({dpr:3,stageScale:2,quality:'high'})`),2,'high cap');
  equal(t.run(`computeRenderScale({dpr:2,stageScale:1,quality:'low'})`),1,'low fixed 1x');
  equal(t.run(`computeRenderScale({dpr:1,stageScale:.4,quality:'high'})`),1,'high does not drop below 1x');
  equal(t.run(`computeRenderScale({dpr:2,stageScale:1,quality:'auto',autoFactor:.75})`),1.5,'auto adaptive 1.5x');
  equal(t.run(`computeRenderScale({dpr:1,stageScale:1,quality:'auto',autoFactor:.5})`),.75,'auto floor .75x');
  equal(t.run(`computeRenderScale({dpr:1.25,stageScale:1.1,quality:'high'})`),1.375,'scale rounded to 3 decimals');
  equal(t.run(`effectiveRenderQuality('auto',1)`),'high','auto full quality');
  equal(t.run(`effectiveRenderQuality('auto',.98)`),'low','auto reduced quality');
  equal(t.run(`effectiveRenderQuality('low',1)`),'low','explicit low');
  equal(t.run(`ambientDensityFor('high')`),1,'high density');
  equal(t.run(`ambientDensityFor('low')`),.5,'low density');
  equal(t.run(`ambientDensityFor('auto',1)`),1,'auto full density');
  equal(t.run(`ambientDensityFor('auto',.875)`),.75,'auto intermediate density');
  equal(t.run(`ambientDensityFor('auto',.5)`),.5,'auto density floor');
  equal(t.run(`[0,1,5,6].map(n=>ambientParticleCount(n,.5))`),[0,1,3,3],'cosmetic particle count');
  equal(t.run(`ambientParticleCount(5,0)`),1,'nonzero particle set keeps one cosmetic particle');
  equal(t.run(`[imageReady(null),imageReady({complete:true,naturalWidth:0}),imageReady({complete:true,naturalWidth:2})]`),[false,false,true],'draw readiness requires decoded pixels');
  equal(t.run(`[usableFrameSample(0,false),usableFrameSample(-1,false),usableFrameSample(16,false),usableFrameSample(1200,false),usableFrameSample(16,true)]`),[false,false,true,true,false],'visible long frames count while hidden gaps do not');
}

// Adaptive hysteresis and cooldown.
{
  const t=makeContext();
  const s=t.run(`createAdaptiveQualityState()`);
  equal(t.run(`updateAdaptiveQuality(${JSON.stringify(s)},30,1000)`),false,'first slow window only counts');
  t.run(`adaptiveQuality.slowWindows=1`);
  equal(t.run(`updateAdaptiveQuality(adaptiveQuality,30,2000)`),true,'second slow window lowers factor');
  equal(t.run(`adaptiveQuality.factor`),.75,'factor drops one step');
  equal(t.run(`updateAdaptiveQuality(adaptiveQuality,10,2500)`),false,'fast window inside cooldown ignored');
  equal(t.run(`updateAdaptiveQuality(adaptiveQuality,30,5000)`),false,'slow window counts inside cooldown');
  equal(t.run(`updateAdaptiveQuality(adaptiveQuality,30,6000)`),false,'factor stays at auto floor');
  equal(t.run(`adaptiveQuality.factor`),.75,'adaptive floor is .75');
  t.run(`resetAdaptiveQuality(adaptiveQuality);adaptiveQuality.factor=1;adaptiveQuality.lastChangeAt=10000;adaptiveQuality.slowWindows=1`);
  equal(t.run(`updateAdaptiveQuality(adaptiveQuality,30,11000)`),false,'cooldown blocks a pending drop');
  equal(t.run(`adaptiveQuality.factor`),1,'cooldown keeps factor unchanged');
  equal(t.run(`updateAdaptiveQuality(adaptiveQuality,30,14000)`),true,'drop proceeds once cooldown elapsed');
  equal(t.run(`adaptiveQuality.factor`),.75,'drop is one step');
  t.run(`resetAdaptiveQuality(adaptiveQuality);adaptiveQuality.factor=.75;adaptiveQuality.lastChangeAt=0`);
  t.run(`updateAdaptiveQuality(adaptiveQuality,10,1000);updateAdaptiveQuality(adaptiveQuality,10,2000);`);
  equal(t.run(`updateAdaptiveQuality(adaptiveQuality,10,3000)`),false,'third fast window inside cooldown waits');
  equal(t.run(`updateAdaptiveQuality(adaptiveQuality,10,4000)`),true,'three fast windows restore after cooldown');
  equal(t.run(`adaptiveQuality.factor`),1,'restore is capped at 1');
  t.run(`adaptiveQuality.slowWindows=1;adaptiveQuality.fastWindows=2;updateAdaptiveQuality(adaptiveQuality,20,10000)`);
  equal(t.run(`[adaptiveQuality.slowWindows,adaptiveQuality.fastWindows]`),[0,0],'middle band resets both counters');
  equal(t.run(`updateAdaptiveQuality(adaptiveQuality,0,11000)`),false,'invalid sample ignored');
}

// Canvas sizing, smoothing and cache invalidation.
{
  const t=makeContext({dpr:2,width:1944,height:1188});
  t.run(`STATE.autoCtrl.quality='high';applyRenderScale(true)`);
  equal(t.run(`[canvas.width,canvas.height,renderScale,renderQualityActive]`),[1944,1188,2,'high'],'high uses DPR 2 backing');
  t.run(`STATE.autoCtrl.quality='low';applyRenderScale(true)`);
  equal(t.run(`[canvas.width,canvas.height,renderScale,renderQualityActive]`),[972,594,1,'low'],'low uses 1x backing');
  t.run(`STATE.autoCtrl.quality='auto';applyRenderScale(true);adaptiveQuality.factor=.75;applyRenderScale(true)`);
  equal(t.run(`[canvas.width,canvas.height,renderScale,renderQualityActive]`),[1458,891,1.5,'low'],'auto uses adaptive factor');
  t.run(`ctx.imageSmoothingQuality='high';STATE.autoCtrl.quality='high';applyRenderScale(true);syncCanvasSmoothing()`);
  equal(t.run(`ctx.imageSmoothingQuality`),'high','high smoothing at 2x');
  t.run(`STATE.autoCtrl.quality='low';applyRenderScale(true);syncCanvasSmoothing()`);
  equal(t.run(`ctx.imageSmoothingQuality`),'medium','medium smoothing at 1x');
  t.run(`STATE.autoCtrl.quality='high'`);
  t.resize(1944,1188);
  const expected=t.run(`computeRenderScale({dpr:devicePixelRatio,stageScale:currentStageScale,quality:'high'})`);
  equal(t.run(`[canvas.width,canvas.height]`), [Math.round(972*expected),Math.round(594*expected)],'fitStage synchronizes canvas to stage');
  check(t.run(`Math.abs(currentStageScale-Math.min((1944-12)/972,(1188-12)/594))<.0001`),'stage scale uses uniform fit');
  t.resize(100,100);
  equal(t.run(`currentStageScale`),.4,'stage scale minimum');
}
{
  const t=makeContext();
  t.run(`STATE.autoCtrl.quality='high';applyRenderScale(true);clearRenderCaches()`);
  const first=t.run(`cachedGradient('x',()=>{globalThis.calls=(globalThis.calls||0)+1;return ctx.createLinearGradient(0,0,10,0)})`);
  const second=t.run(`cachedGradient('x',()=>{globalThis.calls=(globalThis.calls||0)+1;return ctx.createLinearGradient(0,0,10,0)})`);
  equal(t.run('calls'),1,'same transform reuses gradient');
  check(first===second,'cached gradient object identity');
  t.run(`ctx.setTransform(2,0,0,2,4,6)`);
  const moved=t.run(`cachedGradient('x',()=>{globalThis.calls++;return ctx.createLinearGradient(0,0,10,0)})`);
  equal(t.run('calls'),1,'different draw transform reuses gradient');
  check(first===moved,'gradient identity survives transform change');
  t.run(`STATE.screenShake=1`);
  const shaken=t.run(`cachedGradient('x',()=>{globalThis.calls++;return ctx.createLinearGradient(0,0,10,0)})`);
  equal(t.run('calls'),1,'screen shake reuses gradient');
  check(first===shaken,'gradient identity survives screen shake');
  t.run(`STATE.screenShake=0;clearRenderCaches();for(let i=0;i<300;i++)cachedGradient('k'+i,()=>ctx.createLinearGradient(0,0,1,0))`);
  check(t.run(`gradientCache.size<=GRADIENT_CACHE_LIMIT`),'gradient cache bounded');
}

// Critical-first loader: dedupe by URL, preserve all logical keys and stats.
{
  const t=makeContext();
  vm.runInContext(fs.readFileSync('src/core/bootstrap.js','utf8'),t.context,{filename:'core/bootstrap.js'});
  equal(t.run('assetKeys.length'),413,'registry image keys');
  const groups=t.run('groupedImageAssets()');
  equal(groups.length,402,'unique image URL groups');
  equal(t.run('groupedImageAssets().reduce((n,g)=>n+g.keys.length,0)'),413,'dedupe preserves every logical key');
  equal(new Set(groups.map(g=>g.url)).size,402,'one group per unique URL');
  t.run(`STATE.map='ground';STATE.bgTheme='winter';STATE.floorBottom=1;STATE.mushroomFloor=1;STATE.houseStyle='koi_ship'`);
  const ground=t.run('Array.from(criticalAssetKeys())');
  check(ground.includes('bg_winter'),'ground critical includes current background');
  check(ground.includes('house_koi_ship'),'ground critical includes selected house');
  check(ground.includes('cursor_glove'),'critical includes boot essentials');
  t.run(`STATE.map='arena'`);
  const arena=t.run('Array.from(criticalAssetKeys())');
  check(arena.includes('bg_arena'),'arena critical includes arena background');
  check(arena.some(k=>k.startsWith('arena_')),'arena critical includes arena art');
  check(!arena.includes('bg_winter'),'arena critical excludes ground background');
}

// Loop lifecycle: visibility cannot start a pre-boot renderer; start/stop are idempotent.
{
  const t=makeContext();
  vm.runInContext(fs.readFileSync('src/render/game-loop.js','utf8'),t.context,{filename:'render/game-loop.js'});
  t.setVisibility(false);
  equal(t.run('gameLoopActive'),false,'visibility alone does not start loop');
  equal(t.rafQueue.size,0,'no frame queued before boot');
  t.run('startGameLoop()');
  equal(t.run('[gameLoopActive,gameLoopUnlocked]'),[true,true],'explicit start unlocks and starts loop');
  equal(t.rafQueue.size,1,'one frame queued');
  t.run('startGameLoop()');
  equal(t.rafQueue.size,1,'duplicate start does not queue another frame');
  t.run('stopGameLoop()');
  equal(t.run('[gameLoopActive,gameLoopFrame,gameLoopUnlocked]'),[false,0,true],'stop cancels frame but preserves unlock');
  t.setVisibility(true);
  equal(t.run('gameLoopActive'),false,'hidden visibility stops loop');
  t.setVisibility(false);
  equal(t.run('gameLoopActive'),true,'visible after unlock resumes loop');
  equal(t.rafQueue.size,1,'resume queues one frame');
}

// loadImageGroups assigns one Image to duplicate logical keys, distinguishes
// decoded images from failures, and still settles the whole queue.
(async()=>{
  const t=makeContext();
  vm.runInContext(fs.readFileSync('src/core/bootstrap.js','utf8'),t.context,{filename:'core/bootstrap.js'});
  const result=await t.run(`new Promise(resolve=>{
    const made=[];
    class FakeImage{
      constructor(){this.complete=false;this.naturalWidth=0;made.push(this);}
      set src(value){
        this._src=value;
        setTimeout(()=>{
          this.complete=true;
          if(value==='bad.png'){this.naturalWidth=0;this.onerror();}
          else{this.naturalWidth=16;this.onload();}
        },0);
      }
      get src(){return this._src;}
    }
    globalThis.Image=FakeImage;
    const groups=[{url:'a.png',keys:['a','alias']},{url:'bad.png',keys:['bad']},{url:'c.png',keys:['c']}];
    const seen=[];
    loadImageGroups(groups,2,(g,ok)=>seen.push([g.url,ok]),()=>resolve({made:made.length,seen:seen.sort((a,b)=>a[0].localeCompare(b[0])),same:IMAGES.a===IMAGES.alias,a:IMAGES.a.naturalWidth,bad:IMAGES.bad.naturalWidth,c:IMAGES.c.naturalWidth}));
  })`);
  equal(result,{made:3,seen:[['a.png',true],['bad.png',false],['c.png',true]],same:true,a:16,bad:0,c:16},'loader dedupes keys, reports failures and completes every group');
  console.log(`PASS ${assertions} R15 assertions`);
})().catch(error=>{console.error(error);process.exit(1);});