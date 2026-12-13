/* Real Chromium: software WebGL draws the public entry, opens the mobile and
   desktop atlas, and visits all three landmarks through the new controls. */
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path');
const {chromium} = require('playwright');
const Art = require('../assets/island/exploration-art.js');
const edge = Art.roadEdges([
  {kind:'avenue',width:8.4,points:[{x:-20,z:0},{x:25,z:0}]},
  {kind:'branch',width:3.2,points:[{x:-20,z:30},{x:25,z:30}]},
  {kind:'path',width:2.4,points:[{x:60,z:60},{x:60,z:60}]}
]);
assert.equal(edge(-16.001,4.6),true);
assert.equal(edge(-16.001,4.9),false);
assert.equal(edge(0,31.65),true);
assert.equal(edge(0,32),false);
assert.equal(edge(25.5,30),true);
assert.equal(edge(61.4,60),true);
assert.equal(edge(61.5,60),false);
const root = path.resolve(__dirname,'..');
const types={'.html':'text/html','.js':'application/javascript','.css':'text/css','.json':'application/json','.glb':'model/gltf-binary','.svg':'image/svg+xml'};
(async()=>{
  const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  try {
    for (const mobile of [false,true]){
      const context=await b.newContext({viewport:mobile?{width:390,height:844}:{width:1100,height:720},hasTouch:mobile,isMobile:mobile,reducedMotion:'reduce'});
      await context.route('http://art.test/**',async route=>{
        const pathname=decodeURIComponent(new URL(route.request().url()).pathname), file=path.resolve(root,'.'+pathname);
        if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile())return route.fulfill({status:404});
        await route.fulfill({path:file,contentType:types[path.extname(file)]});
      });
      const page=await context.newPage(), errors=[];
      page.on('pageerror',e=>errors.push(e.message));
      page.on('console',m=>{if(m.type()==='error'&&/Shader Error|WebGLProgram|INVALID_OPERATION/i.test(m.text()))errors.push(m.text());});
      await page.goto('http://art.test/island.html?architectureQA=1',{waitUntil:'domcontentloaded',timeout:120000});
      await page.locator('#start').click({timeout:120000});
      const visual=await page.evaluate(()=>{
        const g=window.__garden,w=g.exploration,types={};
        for(const o of w.root.children)if(o.name==='terrain-clipped-world-road'){
          const {position,roadPattern}=o.geometry.attributes;
          if(roadPattern?.count!==position.count || !roadPattern.array.every(Number.isFinite))throw Error('invalid paving attributes for '+o.userData.routeId);
          types[o.userData.paving]=(types[o.userData.paving]||0)+1;
        }
        const landmarks=[0,23,20].map(i=>{const p=w.places[i];return [p.proxy.userData.profile,p.proxy.children.length,p.proxy.visible];});
        return {types,landmarks,bake:window.IslandExplorationRoadBake.used};
      });
      assert.deepEqual(Object.keys(visual.types).sort(),['avenue','branch','path']);
      assert.deepEqual(visual.landmarks.map(r=>r[0]),['paper-wings','folded-butterfly','moon-window']);
      assert(visual.landmarks.every(r=>r[1]>=4&&r[1]<=8));
      assert.equal(visual.bake,true);
      if(process.env.WORLD_SHOTS){
        await page.evaluate(()=>{
          const g=window.__garden,w=g.exploration,r=w.journeys.routes.find(r=>r.kind==='avenue'),p=r.points[9],q=r.points[12];
          g.architectureQA.pauseRendering();
          const y=w.surface(p.x,p.z).height;
          g.camera.position.set(p.x+1.6,y+2.2,p.z);
          g.camera.lookAt(q.x,y+1.4,q.z);g.architectureQA.renderFrame();
        });
        await page.screenshot({path:process.env.WORLD_SHOTS+'/road-'+mobile+'.png',timeout:90000});
      }
      for(const i of [0,23,20]){
        await page.locator('#explore-map-button').click();
        if(i===0&&process.env.WORLD_SHOTS)await page.screenshot({path:process.env.WORLD_SHOTS+'/atlas-'+mobile+'.png',timeout:90000});
        const note=page.locator('[data-featured="'+i+'"]');
        const box=await note.boundingBox();
        assert(box&&box.width>=44&&box.height>=44);
        await note.click();
        if(process.env.WORLD_SHOTS)await page.evaluate(()=>{const g=window.__garden;g.exploration.tick(.016);g.architectureQA.renderFrame();});
        const at=await page.evaluate(i=>{const g=window.__garden,w=g.exploration,p=w.places[i];return {
          distance:Math.hypot(g.player.position.x-p.spawn.x,g.player.position.z-p.spawn.z),
          atlas:w.atlasOpen,mode:w.transport.snapshot().mode,mesh:p.lm.group.visible,proxy:p.proxy.visible
        };},i);
        assert(at.distance<5&&at.mesh&&!at.proxy&&!at.atlas&&at.mode==='WALK',JSON.stringify(at));
        if(process.env.WORLD_SHOTS&&!mobile)await page.screenshot({path:process.env.WORLD_SHOTS+'/arrival-'+i+'.png',timeout:90000});
      }
      assert.equal(await page.locator('#explore-quests').count(),0,'side activities are not created on an ordinary visit');
      await page.locator('#explore-court-note').waitFor({state:'visible'});
      assert.equal(await page.locator('#explore-court-title').textContent(),'月窗外');
      for (const [x,z,title] of [[-3.25,-6.18,'绕过白墙'],[-7.7,-.6,'无字静庭'],[5.845,8.65,'同一张书案']]){
        await page.evaluate(([x,z])=>{const g=window.__garden,w=g.exploration,p=w.places[20],q=p.point(x,z);q.y=w.surface(q.x,q.z).height;g.player.position.copy(q);w.tick(.16);},[x,z]);
        assert.equal(await page.locator('#explore-court-title').textContent(),title);
      }
      assert.equal(await page.locator('#explore-court-read').isVisible(),true);
      assert.equal(await page.evaluate(()=>window.__garden.exploration.activeLevel),null);
      await page.locator('#explore-map-button').click();
      await page.locator('#explore-side-activities').click();
      await page.locator('#explore-close').click();
      await page.locator('#explore-quests').waitFor({state:'visible'});
      await page.locator('#explore-map-button').click();
      await page.locator('#explore-side-activities').click();
      await page.locator('#explore-quests').waitFor({state:'hidden'});
      await page.locator('#explore-close').click();
      await page.locator('#explore-map-button').click();
      await page.locator('[data-featured="23"]').click();
      const island=await page.evaluate(()=>{
        const g=window.__garden,w=g.exploration,p=w.places[23],b=p.lm.butterfly;
        const checked=[];
        for(const [x,z] of [[0,25],[-9,36.8],[9,38.8]]){
          const q=p.point(x,z),y=w.surface(q.x,q.z)?.height;
          if(!Number.isFinite(y)||w.blocked(q.x,y,q.z,.38,1.7))throw Error('blocked butterfly view: '+x+','+z);
          g.player.position.set(q.x,y,q.z);w.tick(.16);
          checked.push(document.getElementById('explore-court-title').textContent);
        }
        return {checked,pigment:b.wings.map(m=>m.material.userData.revealUniforms.uReveal.value),
          folios:['folio-possibility','folio-unfinished'].every(n=>b.contentFraming.getObjectByName(n)),level:w.activeLevel};
      });
      assert.deepEqual(island.checked,['同一刻，不在同一处','留给可能的空白','来不及完成的空白']);
      assert(island.pigment.length&&island.pigment.every(x=>x===0)&&island.folios&&island.level===null);
      assert.deepEqual(errors,[]);
      console.log(mobile?'390×844 touch':'1100×720 desktop',visual.types,'all three arrivals passed');
      await context.close();
    }
  } finally { await b.close(); }
})().catch(e=>{console.error(e);process.exitCode=1;});
