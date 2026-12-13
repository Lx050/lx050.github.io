#!/usr/bin/env node
/* Precompute the 旧庭院 exploration world's journey plan and terrain-clipped roads.
   Runs island.html in headless Chromium (the same code path visitors run), so the inputs match exactly.
     node tools/bake-world.cjs          rebake assets/island/exploration-journeys.js (BAKED) and assets/island/exploration-roads.js
     node tools/bake-world.cjs --check  exit 1 if either bake is stale
   Both bakes are keyed by their inputs; a stale bake is ignored at runtime and the world is computed live,
   so a forgotten rebake costs load time, never correctness. Needs Playwright with a Chromium. */
'use strict';
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const ROOT=path.resolve(__dirname,'..'),check=process.argv.includes('--check');
let chromium;try{({chromium}=require('playwright'));}catch(e){console.error('Playwright is required: npm i -g playwright');process.exit(2);}
const types={'.html':'text/html','.js':'application/javascript','.css':'text/css','.json':'application/json','.glb':'model/gltf-binary','.svg':'image/svg+xml'};
const JOURNEYS=path.join(ROOT,'assets/island/exploration-journeys.js'),ROADS=path.join(ROOT,'assets/island/exploration-roads.js');
const sha=x=>crypto.createHash('sha256').update(x).digest('hex');

async function run(browser,{noBake}){
  const ctx=await browser.newContext({viewport:{width:900,height:600}});
  await ctx.route('http://bake.test/**',r=>{const u=decodeURIComponent(new URL(r.request().url()).pathname),f=path.join(ROOT,u);if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory())return r.fulfill({status:404,body:''});r.fulfill({status:200,body:fs.readFileSync(f),contentType:types[path.extname(f)]||'application/octet-stream'});});
  await ctx.addInitScript(noBake=>{
    if(noBake)window.__noRoadBake=true;
    let api;Object.defineProperty(window,'IslandExplorationJourneys',{configurable:true,get(){return api;},set(v){
      api={...v,build(options){const t0=performance.now(),used=v.build(options),t1=performance.now();
        const replanned=v.build({...options,baked:true,replan:true});
        window.__journeys={key:v.inputSignature(options),usedMs:t1-t0,used,replanned};return used;}};}});
    let world;Object.defineProperty(window,'IslandExplorationWorld',{configurable:true,get(){return world;},set(v){world={...v,create(h){const w=v.create(h);window.__bakeRoots=[w.root];return w;}};}});
  },noBake);
  const page=await ctx.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://bake.test/island.html',{waitUntil:'load',timeout:180000});
  await page.waitForFunction(()=>window.__journeys&&window.IslandExplorationRoadKey,null,{timeout:120000});
  const out=await page.evaluate(()=>{const J=window.__journeys;return {key:J.key,used:JSON.stringify(J.used),replanned:JSON.stringify(J.replanned),replan:J.replanned,usedMs:J.usedMs,roadKey:window.IslandExplorationRoadKey,roadUsed:!!(window.IslandExplorationRoadBake&&window.IslandExplorationRoadBake.used)};});
  out.page=page;out.ctx=ctx;out.errors=errors;return out;
}
async function roadData(page){
  return page.evaluate(()=>{const routes=[];const visit=o=>{if(o.name==='terrain-clipped-world-road')routes.push([o.userData.routeId,Array.from(o.geometry.attributes.position.array)]);for(const c of o.children)visit(c);};
    for(const s of window.__bakeRoots)visit(s);return routes;});
}
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  try{
    // 1. live computation (no road bake), with the journey planner forced to replan alongside
    const live=await run(browser,{noBake:true});
    if(live.errors.length)throw Error('page errors: '+live.errors.join(' | '));
    const plan=live.replan;
    if(plan.diagnostics.omitted.length)throw Error('refusing to bake: planner omitted '+plan.diagnostics.omitted.length+' routes');
    const liveRoads=await roadData(live.page);
    const bakedSrc=fs.readFileSync(JOURNEYS,'utf8'),bakedKey=(bakedSrc.match(/const BAKED=\{[^\n]*?"key":"([^"]+)"/)||[])[1],bakedSha=(bakedSrc.match(/const BAKED=\{[^\n]*?"planSha256":"([0-9a-f]+)"/)||[])[1];
    // planSha256 is the digest of the plan as the page serialises it (docs/exploration-journeys-check.cjs recomputes it)
    const SOURCES=['assets/island/exploration-geography.js','assets/island/exploration-surfaces.js'],bakedSources=(bakedSrc.match(/const BAKED=\{[^\n]*?"sourceHashes":(\{[^}]*\})/)||[])[1];
    const sourcesFresh=bakedSources===JSON.stringify(Object.fromEntries(SOURCES.map(f=>[f,sha(fs.readFileSync(path.join(ROOT,f)))])));
    const journeysFresh=bakedKey===live.key&&live.used===live.replanned&&bakedSha===sha(live.replanned)&&sourcesFresh;
    const R=fs.existsSync(ROADS)?(()=>{const c={};new Function('window',fs.readFileSync(ROADS,'utf8'))(c);return c.IslandExplorationRoadBake;})():null;
    const roadsFresh=!!R&&R.key===live.roadKey&&(()=>{const b=Buffer.from(R.data,'base64'),f=new Float32Array(b.buffer,b.byteOffset,b.length/4);return liveRoads.every(([id,arr])=>{const e=R.routes[id];if(!e||e[1]!==arr.length)return false;for(let i=0;i<arr.length;i++)if(f[e[0]+i]!==Math.fround(arr[i]))return false;return true;});})();
    await live.ctx.close();
    if(check){console.log(JSON.stringify({journeysFresh,roadsFresh}));process.exit(journeysFresh&&roadsFresh?0:1);}
    // 2. write the journey bake (same record format as before)
    if(!journeysFresh){
      const record={version:1,sourceHashes:Object.fromEntries(SOURCES.map(f=>[f,sha(fs.readFileSync(path.join(ROOT,f)))])),planSha256:sha(live.replanned),key:live.key,plan:{version:plan.version,routes:plan.routes.map(r=>({...r,points:r.points.map(q=>[q.x,q.z])})),scenicPoints:plan.scenicPoints,diagnostics:plan.diagnostics}};
      const src=fs.readFileSync(JOURNEYS,'utf8');if(!/const BAKED=.+;\n function fromBake/.test(src))throw Error('journeys bake insertion point not found');
      fs.writeFileSync(JOURNEYS,src.replace(/const BAKED=.+;\n function fromBake/,()=>'const BAKED='+JSON.stringify(record)+';\n function fromBake'));
    }
    // 3. write the road bake: one Float32 block, per-route [offset,count], and terrain samples
    const total=liveRoads.reduce((n,[,a])=>n+a.length,0),f=new Float32Array(total),routes={},samples=[];let o=0;
    for(const [id,arr] of liveRoads){f.set(arr,o);routes[id]=[o,arr.length];
      for(let t=0;t<arr.length&&samples.length<64;t+=9*Math.max(1,Math.floor(arr.length/9/3))){samples.push([(arr[t]+arr[t+3]+arr[t+6])/3,(arr[t+2]+arr[t+5]+arr[t+8])/3,(arr[t+1]+arr[t+4]+arr[t+7])/3]);}
      o+=arr.length;}
    const data=Buffer.from(f.buffer).toString('base64');
    // the road key includes the journey key, so read it from a run that uses the fresh journey bake
    const second=await run(browser,{noBake:true});const roadKey=second.roadKey;await second.ctx.close();
    fs.writeFileSync(ROADS,'/* Generated by tools/bake-world.cjs — terrain-clipped road triangles for the exploration world. Do not edit. */\nwindow.IslandExplorationRoadBake='+JSON.stringify({version:1,key:roadKey,routes,samples,data})+';\n');
    // 4. acceptance: a normal load must use both bakes and reproduce the live roads exactly
    const baked=await run(browser,{noBake:false});const bakedRoads=await roadData(baked.page);
    const same=JSON.stringify(bakedRoads)===JSON.stringify(liveRoads.map(([id,a])=>[id,a]));
    const report={journeysRebaked:!journeysFresh,journeyPlanEqual:baked.used===baked.replanned,journeyMs:Math.round(baked.usedMs),roadsUsed:baked.roadUsed,roadsIdentical:same,routes:liveRoads.length,floats:total,base64KB:Math.round(data.length/1024)};
    await baked.ctx.close();console.log(JSON.stringify(report,null,1));
    if(!report.journeyPlanEqual||!report.roadsUsed||!same)process.exit(1);
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1);});
