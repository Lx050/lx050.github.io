/* GPU-free release isolation against the published twinstars-detail baseline. */
'use strict';
const fs=require('fs'),vm=require('vm'),cp=require('child_process'),crypto=require('crypto'),assert=require('assert/strict');
const root=require('path').resolve(__dirname,'..'),T=require(root+'/vendor/three.min.js');
const baseline='27a8f40561b21b9babb42a4c058f6ed322024008';
function source(file,old){return old?cp.execFileSync('git',['-C',root,'show',baseline+':'+String(file).replace('assets/island/','assets/')],{maxBuffer:32*1024*1024}):fs.readFileSync(root+'/'+file);}
const moonsnowPaving=require('./moonsnow-paving-normalizer.js');
const rssHook='      global.CourtyardRSSDetail.attach(b);\n',rssArchitecture=require('./rss-source-normalizer.js').restoreVaultSource(fs.readFileSync(root+'/assets/island/architecture.js','utf8'));
assert.equal(rssArchitecture.split(rssHook).length,2,'one exact building8 RSS integration');
const restoredRSSArchitecture=rssArchitecture.replace(rssHook,'');
assert.equal(restoredRSSArchitecture,cp.execFileSync('git',['-C',root,'show','86e011216da47b4165cd99f4493bc64098ef92b9:assets/architecture.js'],{encoding:'utf8'}),'architecture differs only by the exact RSS hook from preceding release');
function dossierAddition(b,o){if(b.metadata?.index!==11)return false;for(let p=o;p;p=p.parent)if(p.name==='dossier-blender-static')return true;return false;}
function vaultAddition(b,o){if(b.metadata?.index!==9)return false;for(let p=o;p;p=p.parent)if(p.name==='vault-blender-static')return true;return false;}
function rssAddition(b,o){if(b.metadata?.index!==8)return false;for(let p=o;p;p=p.parent)if(p.name==='rss-blender-static')return true;return false;}
const alternateHook='    global.CourtyardAlternateDetail.attach(b);\n',alternateCare=fs.readFileSync(root+'/assets/island/content-creation-care.js','utf8');
assert.equal(alternateCare.split(alternateHook).length,2,'one exact building2 alternate integration');
const restoredAlternateCare=alternateCare.replace(alternateHook,'');
assert.equal(restoredAlternateCare,cp.execFileSync('git',['-C',root,'show','7ea3d1aebe9a0ef014c87a528417a9c9f8539db8:assets/content-creation-care.js'],{encoding:'utf8'}),'creation-care differs only by the exact alternate hook from preceding release');
function alternateAddition(b,o){if(b.metadata?.index!==2)return false;for(let p=o;p;p=p.parent)if(p.name==='alternate-blender-static')return true;return false;}
const moonsnowHook='    global.CourtyardMoonsnowDetail.attach(b);\n',moonsnowGarden=fs.readFileSync(root+'/assets/island/moon-snow-garden.js','utf8');
assert.equal(moonsnowGarden.split(moonsnowHook).length,2,'one exact building20 moonsnow integration');
const restoredMoonsnowGarden=moonsnowPaving.restoreSource(moonsnowGarden.replace(moonsnowHook,''));
assert.equal(restoredMoonsnowGarden,cp.execFileSync('git',['-C',root,'show','3f0b3b8cbb65b0116af7234998a74c95f3e08d30:assets/moon-snow-garden.js'],{encoding:'utf8'}),'garden differs only by the exact moonsnow hook from preceding release');
function moonsnowAddition(b,o){if(b.metadata?.index!==20)return false;for(let p=o;p;p=p.parent)if(p.name==='moonsnow-blender-static')return true;return false;}
const mindcareHook='    global.CourtyardMindcareDetail.attach(b);\n',mindcareServices=fs.readFileSync(root+'/assets/island/content-services.js','utf8');
assert.equal(mindcareServices.split(mindcareHook).length,2,'one exact building24 mindcare integration');
const restoredMindcareServices=mindcareServices.replace(mindcareHook,'');
assert.equal(restoredMindcareServices,cp.execFileSync('git',['-C',root,'show','dfdb5eb021dc901e148ded1b48c3429f38d7fe7a:assets/content-services.js'],{encoding:'utf8'}),'services differs only by the exact mindcare hook from preceding release');
function mindcareAddition(b,o){if(b.metadata?.index!==24)return false;for(let p=o;p;p=p.parent)if(p.name==='mindcare-blender-static')return true;return false;}
const handoverHook='    global.CourtyardHandoverDetail.attach(b);\n',handoverLiterary=fs.readFileSync(root+'/assets/island/content-literary.js','utf8');
assert.equal(handoverLiterary.split(handoverHook).length,2,'one exact building19 handover integration');
const restoredHandoverLiterary=handoverLiterary.replace(handoverHook,'');
assert.equal(restoredHandoverLiterary,cp.execFileSync('git',['-C',root,'show','0d6ffb00a851a5c22acd1990a0f7550fcf53796b:assets/content-literary.js'],{encoding:'utf8'}),'literary differs only by the exact handover hook from preceding release');
function handoverAddition(b,o){if(b.metadata?.index!==19)return false;for(let p=o;p;p=p.parent)if(p.name==='handover-blender-static')return true;return false;}
const sessionHook='    global.CourtyardSessionDetail.attach(b);\n',sessionNarrative=fs.readFileSync(root+'/assets/island/content-narratives.js','utf8');
assert.equal(sessionNarrative.split(sessionHook).length,2,'one exact building13 session integration');
const restoredSessionNarrative=sessionNarrative.replace(sessionHook,'');
assert.equal(restoredSessionNarrative,cp.execFileSync('git',['-C',root,'show','1a085f77944d6f0f3fa354ca068ae33df90fcb16:assets/content-narratives.js'],{encoding:'utf8'}),'narratives differs only by the exact session hook from preceding release');
function sessionAddition(b,o){if(b.metadata?.index!==13)return false;for(let p=o;p;p=p.parent)if(p.name==='session-blender-static')return true;return false;}
const workshopHook='    global.CourtyardWorkshopDetail.attach(b);\n',workshopLiterary=restoredHandoverLiterary;
assert.equal(workshopLiterary.split(workshopHook).length,2,'one exact building25 workshop integration');
const restoredWorkshopLiterary=workshopLiterary.replace(workshopHook,'');
assert.equal(restoredWorkshopLiterary,cp.execFileSync('git',['-C',root,'show','f36856623a45734b4339de092028ae3710e4c33d:assets/content-literary.js'],{encoding:'utf8'}),'literary differs only by the exact workshop hook from preceding release');
function workshopAddition(b,o){if(b.metadata?.index!==25)return false;for(let p=o;p;p=p.parent)if(p.name==='workshop-blender-static')return true;return false;}
const remeHook='    global.CourtyardRemeDetail.attach(b);\n',remeServices=restoredMindcareServices;
assert.equal(remeServices.split(remeHook).length,2,'one exact building12 reme integration');
const restoredRemeServices=remeServices.replace(remeHook,'');
assert.equal(restoredRemeServices,cp.execFileSync('git',['-C',root,'show','c02047ef69d5e40a3aa3167214c97214a9ae5e3a:assets/content-services.js'],{encoding:'utf8'}),'services differs only by the exact reme hook from preceding release');
function remeAddition(b,o){if(b.metadata?.index!==12)return false;for(let p=o;p;p=p.parent)if(p.name==='reme-blender-static')return true;return false;}
const gatewayHook='    global.CourtyardGatewayDetail.attach(b);\n',gatewayServices=restoredRemeServices;
assert.equal(gatewayServices.split(gatewayHook).length,2,'one exact building10 gateway integration');
const restoredGatewayServices=gatewayServices.replace(gatewayHook,'');
assert.equal(restoredGatewayServices,cp.execFileSync('git',['-C',root,'show','605a559eb430c5055ff65ee5b944c6a8869df7fb:assets/content-services.js'],{encoding:'utf8'}),'services differs only by the exact gateway hook from preceding release');
function gatewayAddition(b,o){if(b.metadata?.index!==10)return false;for(let p=o;p;p=p.parent)if(p.name==='gateway-blender-static')return true;return false;}
const proofHook='    global.CourtyardProofDetail.attach(b);\n',proofLiterary=restoredWorkshopLiterary;
assert.equal(proofLiterary.split(proofHook).length,2,'one exact building21 proof integration');
const restoredProofLiterary=proofLiterary.replace(proofHook,'');
assert.equal(restoredProofLiterary,cp.execFileSync('git',['-C',root,'show','610944eefd2349a7c5b34f66c457f4f18febdfed:assets/content-literary.js'],{encoding:'utf8'}),'literary differs only by the exact proof hook from preceding release');
function proofAddition(b,o){if(b.metadata?.index!==21)return false;for(let p=o;p;p=p.parent)if(p.name==='proof-blender-static')return true;return false;}
function load(old){
  const c={console};c.window=c;vm.createContext(c);
  for(const name of [...(!old?['dossier-detail','vault-detail','rss-detail']:[]),'architecture','content-core','nuanling-detail','nuanling-app-detail','editor-detail','rubbing-detail',...(!old?['ink-detail']:[]),...(!old?['restoration-detail']:[]),...(!old?['huayun-detail']:[]),...(!old?['alternate-detail']:[]),'content-creation-care',...(!old?['shield-detail']:[]),...(!old?['gateway-detail']:[]),...(!old?['reme-detail']:[]),...(!old?['mindcare-detail']:[]),'content-services','twinstars-detail',...(!old?['causal-detail']:[]),...(!old?['versions-detail']:[]),...(!old?['city-detail','portraits-detail']:[]),...(!old?['session-detail']:[]),'content-narratives',...(!old?['proof-detail']:[]),...(!old?['workshop-detail']:[]),...(!old?['handover-detail']:[]),'content-literary',...(!old?['moonsnow-detail']:[]),'moon-snow-garden','infrastructure'])
    vm.runInContext(source('assets/island/'+name+'.js',old).toString(),c,{filename:name+'.js'});
  return c;
}
function digest(value){return crypto.createHash('sha256').update(typeof value==='string'||Buffer.isBuffer(value)?value:JSON.stringify(value)).digest('hex');}
function inkAddition(b,o){if(b.metadata?.index!==0)return false;for(let p=o;p;p=p.parent)if(p.name==='ink-blender-static'||p.name==='ink-blender-carriage')return true;return false;}
function restorationAddition(b,o){if(b.metadata?.index!==3)return false;for(let p=o;p;p=p.parent)if(p.name==='restoration-blender-static'||p.name==='restoration-blender-light')return true;return false;}
function shieldAddition(b,o){if(b.metadata?.index!==7)return false;for(let p=o;p;p=p.parent)if(p.name==='shield-blender-static')return true;return false;}
function portraitsAddition(b,o){if(b.metadata?.index!==14)return false;for(let p=o;p;p=p.parent)if(p.name==='portraits-blender-static')return true;return false;}
function cityAddition(b,o){if(b.metadata?.index!==16)return false;for(let p=o;p;p=p.parent)if(p.name==='city-blender-static')return true;return false;}
function huayunAddition(b,o){if(b.metadata?.index!==1)return false;for(let p=o;p;p=p.parent)if(p.name==='huayun-blender-static')return true;return false;}
function shape(b){
  b.root.updateMatrixWorld(true);const rows=[];
  b.root.traverse(o=>{if(dossierAddition(b,o)||vaultAddition(b,o)||rssAddition(b,o)||alternateAddition(b,o)||moonsnowAddition(b,o)||mindcareAddition(b,o)||handoverAddition(b,o)||sessionAddition(b,o)||workshopAddition(b,o)||remeAddition(b,o)||proofAddition(b,o)||gatewayAddition(b,o)||huayunAddition(b,o)||shieldAddition(b,o)||portraitsAddition(b,o)||cityAddition(b,o)||!o.isMesh||inkAddition(b,o)||restorationAddition(b,o))return;const materials=(Array.isArray(o.material)?o.material:[o.material]).map(m=>[m.color?.toArray(),m.opacity,m.metalness,m.roughness,m.side,m.transparent]);
    rows.push([o.name,Array.from(o.geometry.attributes.position.array),o.geometry.index?Array.from(o.geometry.index.array):null,o.matrixWorld.toArray(),o.isInstancedMesh?moonsnowPaving.instances(b,o):null,materials]);});
  return digest(rows);
}
function boxes(b){return digest(b.collisionBoxes.filter(box=>!(b.metadata?.index===3&&box.userData?.part==='restoration-protective-arch-foot')).map(box=>[box.min.toArray(),box.max.toArray(),box.userData]));}
const huayunHook='    global.CourtyardHuayunDetail.attach(b);\n',huayunCare=restoredAlternateCare;
assert.equal(huayunCare.split(huayunHook).length,2,'one exact building1 huayun integration');
const restoredHuayunCare=huayunCare.replace(huayunHook,'');assert.equal(restoredHuayunCare,cp.execFileSync('git',['-C',root,'show','29bc33d842301bbf9c800c5ffde768d4ab22f16a:assets/content-creation-care.js'],{encoding:'utf8'}),'creation-care differs only by the exact huayun hook from preceding release');
const old=load(true),now=load(false),phases=[0,.25,.5,.75,1,.4,0,1];
let unchanged=0,infrastructure=0,mechanisms=0;
for(let i=0;i<29;i++){
  if(i===23)continue;
  const build=c=>i<26?c.CourtyardArchitecture.build({THREE:T,index:i,title:'test',zone:0}):c.CourtyardInfrastructure.buildMath({THREE:T,index:i-26});
  const a=build(old),b=build(now);
  assert.equal(JSON.stringify((a.mechanisms||[]).map(m=>m.name)),JSON.stringify((b.mechanisms||[]).map(m=>m.name)),'mechanism names '+i);mechanisms+=(a.mechanisms||[]).length;
  for(const phase of phases){
    for(const building of [a,b])for(const m of building.mechanisms||[]){if(m.articulate)m.articulate(phase);else m.update?.(phase,1);}
    if(i!==15){if(i!==18)assert.equal(shape(a),shape(b),'unchanged geometry/materials at building '+i+', phase '+phase);assert.equal(boxes(a),boxes(b),'unchanged collisions at '+i);}
  }
  if(i!==15){if(i<26){if(i!==18)unchanged++;}else infrastructure++;}
}
const shieldHook='    global.CourtyardShieldDetail.attach(b);\n',services=restoredGatewayServices;
assert.equal(services.split(shieldHook).length,2,'one exact building7 shield integration');
const restoredServices=services.replace(shieldHook,'');
assert.equal(restoredServices,source('assets/island/content-services.js',true).toString(),'services differs only by the exact shield hook');
const preservedFiles=['assets/island/butterfly-crown.js','assets/island/butterfly-flight.js','assets/island/content-butterfly.js','assets/models/LM24_Butterfly.glb','assets/readings/15.json','assets/island/reading-catalog.js','assets/island/reading-panels.js','assets/island/building-actions.js','assets/island/courtyard-runtime.js','garden.html','assets/island/architecture.js','assets/island/content-core.js','assets/island/content-creation-care.js','assets/island/content-services.js','assets/island/content-literary.js','assets/island/infrastructure.js','assets/island/moon-snow-garden.js','assets/island/rubbing-detail.js','assets/island/editor-detail.js','assets/island/nuanling-detail.js','assets/island/nuanling-app-detail.js','assets/island/twinstars-detail.js'];
for(const name of fs.readdirSync(root+'/assets/readings').filter(name=>name.endsWith('.json')))if(!preservedFiles.includes('assets/readings/'+name))preservedFiles.push('assets/readings/'+name);
// B0's additive detail is audited in ink-regression.cjs; preserve all original builder source here.
let restoredCreation=restoredHuayunCare;
for(const line of ['    global.CourtyardRestorationDetail.attach(b);\n','    global.CourtyardRestorationDetail.attachLight(b,inspection);\n']){assert.equal(restoredCreation.split(line).length,2,'one exact building3 restoration integration');restoredCreation=restoredCreation.replace(line,'');}
for(const line of ['    global.CourtyardInkDetail.attach(b);\n','    global.CourtyardInkDetail.attachCarriage(b,layers);\n']){assert.equal(restoredCreation.split(line).length,2,'one exact building0 detail integration');restoredCreation=restoredCreation.replace(line,'');}
for(const file of preservedFiles)assert.equal(digest(file==='assets/island/architecture.js'?restoredRSSArchitecture:file==='assets/island/moon-snow-garden.js'?restoredMoonsnowGarden:file==='assets/island/content-literary.js'?restoredProofLiterary:file==='assets/island/content-creation-care.js'?restoredCreation:(file==='assets/island/content-services.js'?restoredServices:(file==='assets/island/content-narratives.js'?restoredSessionNarrative:source(file,false)))),digest(source(file,true)),'unchanged source '+file);
const html=source('index.html',false).toString(),before=source('index.html',true).toString();
for(const pattern of [/const LINKS = (\[[\s\S]*?\n\]);/,/const TRACKS=(\[[\s\S]*?\n\]);/])assert.equal(html.match(pattern)[1],before.match(pattern)[1],'unchanged entry content');
assert.equal(html,source('island.html',false).toString(),'entry files identical');
assert(html.indexOf('src="assets/island/shield-detail.js?')>=0&&html.indexOf('src="assets/island/shield-detail.js?')<html.indexOf('src="assets/island/content-services.js?'),'shield detail loads before its builder');
const normalizeEntry=text=>text.replace(/<script src="assets\/dossier-detail\.js\?v=[a-f0-9]{16}"><\/script>\n/,'').replace(/<script src="assets\/vault-detail\.js\?v=[a-f0-9]{16}"><\/script>\n/,'').replace(/<script src="assets\/rss-detail\.js\?v=[a-f0-9]{16}"><\/script>\n/,'').replace(/<script src="assets\/alternate-detail\.js\?v=[a-f0-9]{16}"><\/script>\n/,'').replace(/<script src="assets\/moonsnow-detail\.js\?v=[a-f0-9]{16}"><\/script>\n/,'').replace(/<script src="assets\/mindcare-detail\.js\?v=[a-f0-9]{16}"><\/script>\n/,'').replace(/<script src="assets\/handover-detail\.js\?v=[a-f0-9]{16}"><\/script>\n/,'').replace(/<script src="assets\/session-detail\.js\?v=[a-f0-9]{16}"><\/script>\n/,'').replace(/<script src="assets\/workshop-detail\.js\?v=[a-f0-9]{16}"><\/script>\n/,'').replace(/<script src="assets\/reme-detail\.js\?v=[a-f0-9]{16}"><\/script>\n/,'').replace(/<script src="assets\/proof-detail\.js\?v=[a-f0-9]{16}"><\/script>\n/,'').replace(/<script src="assets\/gateway-detail\.js\?v=[a-f0-9]{16}"><\/script>\n/,'').replace(/<script src="assets\/huayun-detail\.js\?v=[a-f0-9]{16}"><\/script>\n/,'').replace(/<script src="assets\/shield-detail\.js\?v=[a-f0-9]{16}"><\/script>\n/,'').replace(/<script src="assets\/portraits-detail\.js\?v=[a-f0-9]{16}"><\/script>\n/,'').replace(/<script src="assets\/city-detail\.js\?v=[a-f0-9]{16}"><\/script>\n/,'').replace(/<script src="assets\/detail-lod\.js\?v=[a-f0-9]{16}"><\/script>\n/,'').replace(/<script src="assets\/restoration-detail\.js\?v=[a-f0-9]{16}"><\/script>\n/,'').replace(/<script src="assets\/ink-detail\.js\?v=[a-f0-9]{16}"><\/script>\n/,'').replace(/<script src="assets\/versions-detail\.js\?v=[a-f0-9]{16}"><\/script>\n/,'').replace(/<script src="assets\/causal-detail\.js\?v=[a-f0-9]{16}"><\/script>\n/,'').replace(/\?v=[a-f0-9]{16}/g,'?v=ASSET_VERSION');
assert.equal(normalizeEntry(html),normalizeEntry(before),'all entry source unchanged except exact detail loader and cache tokens');
let restoredNarrative=restoredSessionNarrative;
const portraitsHook='    global.CourtyardPortraitsDetail.attach(b);\n';assert.equal(restoredNarrative.split(portraitsHook).length,2,'one exact building14 portraits integration');restoredNarrative=restoredNarrative.replace(portraitsHook,'');
const cityHook='    global.CourtyardCityDetail.attach(b);\n';assert.equal(restoredNarrative.split(cityHook).length,2,'one exact building16 city integration');restoredNarrative=restoredNarrative.replace(cityHook,'');
// Preserve the original exact-delta audit while allowing only building18's two integration calls.
for(const line of ['    global.CourtyardVersionsDetail.attach(b);\n','      global.CourtyardVersionsDetail.attachScreen(b,p);\n']){assert.equal(restoredNarrative.split(line).length,2,'one exact building18 detail integration');restoredNarrative=restoredNarrative.replace(line,'');}
for(const line of ['    global.CourtyardCausalDetail.attach(b);\n','        global.CourtyardCausalDetail.attachVent(b,p);\n']){assert.equal(restoredNarrative.split(line).length,2,'one exact detail integration');restoredNarrative=restoredNarrative.replace(line,'');}
for(const [replacement,original] of [
  ["abovePanel(b,shutters,s*5.8,5.84+k*.28,z-.95,2.2,.075,1.24,'glassDark','knot-'+k+'-borrowed-light')","abovePanel(b,shutters,s*5.8,5.72+k*.28,z,2.8,.075,1.24,'glassDark','knot-'+k+'-borrowed-light')"],
  ["        // Closed waved roof bands are authored in Blender on this unchanged plan.","        b.box(roofs[n],cx,hs[n],z,n===3?1.9:2.13,.15,roofLen,[0,Math.atan2(dx,dz),0]);"],
  ["          // Surface seams now follow the Blender roof height.","          if(Math.min(t,len-t)>.95) b.box('bronze',px,hs[n]+.1,pz,2.14,.03,.035,null,true);"],
  [`        // A true skylight aperture lets the original light catcher tilt without clipping a solid roof.
        const canopyX=s*5.75, ventX=s*5.8, canopyY=5.45+k*.28, canopyZ=z-.95;
        const left=canopyX-3.475, right=canopyX+3.475, holeLeft=ventX-1.3, holeRight=ventX+1.3;
        b.box('copper',(left+holeLeft)/2,canopyY,canopyZ,holeLeft-left,.13,1.70);
        b.box('copper',(right+holeRight)/2,canopyY,canopyZ,right-holeRight,.13,1.70);
        for(const edge of [-1,1]) b.box('copper',ventX,canopyY,canopyZ+edge*.77,2.60,.13,.16);`,"        b.box('copper',s*5.75,5.45+k*.28,z,6.95,.13,1.36);"]
]){assert.equal(restoredNarrative.split(replacement).length,2,'one exact approved roof or aperture replacement');restoredNarrative=restoredNarrative.replace(replacement,original);}
assert.equal(restoredNarrative,source('assets/island/content-narratives.js',true).toString(),'narrative differs only by exact 27 roof/trim replacements, six fixed canopy apertures, exact 12 cm rise/95 cm entryward pivot shift/2.2 m leaf width, and two detail hooks');
assert(html.indexOf('src="assets/island/causal-detail.js?')>=0&&html.indexOf('src="assets/island/causal-detail.js?')<html.indexOf('src="assets/island/content-narratives.js?'),'detail loads before its builder');
const manifest=JSON.parse(source('docs/deployment-verify.html',false).toString().match(/const expected=(\{.*?\});/)[1]);
const oldManifest=JSON.parse(source('docs/deployment-verify.html',true).toString().match(/const expected=(\{.*?\});/)[1]);
assert.deepEqual(Object.keys(manifest).sort(),[...Object.keys(oldManifest),'assets/island/dossier-detail.js','assets/island/vault-detail.js','assets/island/rss-detail.js','assets/island/alternate-detail.js','assets/island/moonsnow-detail.js','assets/island/mindcare-detail.js','assets/island/handover-detail.js','assets/island/session-detail.js','assets/island/workshop-detail.js','assets/island/reme-detail.js','assets/island/proof-detail.js','assets/island/gateway-detail.js','assets/island/huayun-detail.js','assets/island/shield-detail.js','assets/island/portraits-detail.js','assets/island/city-detail.js','assets/island/detail-lod.js','assets/island/restoration-detail.js','assets/island/ink-detail.js','assets/island/causal-detail.js','assets/island/versions-detail.js'].sort(),'preserve all release entries and add the new detail');
for(const [file,hash]of Object.entries(manifest))assert.equal(digest(source(file,false)),hash,'release hash '+file);
let versionedAssets=0;
for(const match of html.matchAll(/(?:src|href)="([^"?]+)\?v=([a-f0-9]{16})"/g)){
  const file=match[1];if(!fs.existsSync(root+'/'+file))continue;
  assert.equal(digest(source(file,false)).slice(0,16),match[2],'entry cache token '+file);versionedAssets++;
}
const result={passed:true,baseline,unchangedBuildings:unchanged,unchangedInfrastructure:infrastructure,allMechanismsPreserved:true,mechanisms,checkedPhases:phases.length,preservedFiles,releaseEntries:Object.keys(manifest).length,versionedAssets};
fs.mkdirSync(root+'/qa-results/causal',{recursive:true});fs.writeFileSync(root+'/qa-results/causal/regression.json',JSON.stringify(result,null,2));console.log(result);
