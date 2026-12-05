/* Published baseline d4dd956425a4fed1b6a78b7fc44f02823aaa7683 is the exact parent of
 * 95db0a112bfd86e94fd55c65727c48119257f707 and is documented in EDITOR_DETAIL.md.
 * The prior unpublished SHA was not fetchable from origin. Equality checks are unchanged. */
const fs=require('fs'),vm=require('vm'),cp=require('child_process'),assert=require('assert/strict');const root=require('path').resolve(__dirname,'..'),T=require(root+'/vendor/three.min.js');const moonsnowPaving=require('./moonsnow-paving-normalizer.js');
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
function load(old){const c={console};c.window=c;vm.createContext(c);for(const n of [...(!old?['dossier-detail','vault-detail','rss-detail']:[]),'architecture','content-core','nuanling-detail','nuanling-app-detail',...(!old?['editor-detail']:[]),...(!old?['ink-detail']:[]),...(!old?['restoration-detail']:[]),...(!old?['huayun-detail']:[]),...(!old?['alternate-detail']:[]),'content-creation-care',...(!old?['shield-detail']:[]),...(!old?['gateway-detail']:[]),...(!old?['reme-detail']:[]),...(!old?['mindcare-detail']:[]),'content-services',...(!old?['twinstars-detail','causal-detail']:[]),...(!old?['versions-detail']:[]),...(!old?['city-detail','portraits-detail']:[]),...(!old?['session-detail']:[]),'content-narratives',...(!old?['rubbing-detail']:[]),...(!old?['proof-detail']:[]),...(!old?['workshop-detail']:[]),...(!old?['handover-detail']:[]),'content-literary',...(!old?['moonsnow-detail']:[]),'moon-snow-garden'])vm.runInContext(old?cp.execFileSync('git',['-C',root,'show','d4dd956425a4fed1b6a78b7fc44f02823aaa7683:assets/'+n+'.js'],{encoding:'utf8',maxBuffer:16*1024*1024}):fs.readFileSync(root+'/assets/island/'+n+'.js','utf8'),c);return c}const shieldHook='    global.CourtyardShieldDetail.attach(b);\n',services=restoredGatewayServices;assert.equal(services.split(shieldHook).length,2,'one exact building7 shield integration');assert.equal(services.replace(shieldHook,''),cp.execFileSync('git',['-C',root,'show','d4dd956425a4fed1b6a78b7fc44f02823aaa7683:assets/content-services.js'],{encoding:'utf8'}),'services differs only by the exact shield hook');const huayunHook='    global.CourtyardHuayunDetail.attach(b);\n',huayunCare=restoredAlternateCare;
assert.equal(huayunCare.split(huayunHook).length,2,'one exact building1 huayun integration');
const restoredHuayunCare=huayunCare.replace(huayunHook,'');assert.equal(restoredHuayunCare,cp.execFileSync('git',['-C',root,'show','29bc33d842301bbf9c800c5ffde768d4ab22f16a:assets/content-creation-care.js'],{encoding:'utf8'}),'creation-care differs only by the exact huayun hook from preceding release');
const old=load(true),now=load(false);let unchanged=0;function inkAddition(b,o){if(b.metadata?.index!==0)return false;for(let p=o;p;p=p.parent)if(p.name==='ink-blender-static'||p.name==='ink-blender-carriage')return true;return false;}
function restorationAddition(b,o){if(b.metadata?.index!==3)return false;for(let p=o;p;p=p.parent)if(p.name==='restoration-blender-static'||p.name==='restoration-blender-light')return true;return false;}
function shieldAddition(b,o){if(b.metadata?.index!==7)return false;for(let p=o;p;p=p.parent)if(p.name==='shield-blender-static')return true;return false;}
function portraitsAddition(b,o){if(b.metadata?.index!==14)return false;for(let p=o;p;p=p.parent)if(p.name==='portraits-blender-static')return true;return false;}
function cityAddition(b,o){if(b.metadata?.index!==16)return false;for(let p=o;p;p=p.parent)if(p.name==='city-blender-static')return true;return false;}
function huayunAddition(b,o){if(b.metadata?.index!==1)return false;for(let p=o;p;p=p.parent)if(p.name==='huayun-blender-static')return true;return false;}
function shape(b){const rows=[];b.root.updateMatrixWorld(true);b.root.traverse(o=>{if(o.isMesh&&!dossierAddition(b,o)&&!vaultAddition(b,o)&&!rssAddition(b,o)&&!alternateAddition(b,o)&&!moonsnowAddition(b,o)&&!mindcareAddition(b,o)&&!handoverAddition(b,o)&&!sessionAddition(b,o)&&!workshopAddition(b,o)&&!remeAddition(b,o)&&!proofAddition(b,o)&&!gatewayAddition(b,o)&&!huayunAddition(b,o)&&!shieldAddition(b,o)&&!portraitsAddition(b,o)&&!cityAddition(b,o)&&!inkAddition(b,o)&&!restorationAddition(b,o))rows.push([o.name,Array.from(o.geometry.attributes.position.array),o.matrixWorld.toArray(),o.isInstancedMesh?moonsnowPaving.instances(b,o):null])});return JSON.stringify(rows)}for(let i=0;i<26;i++){if(i===23)continue;const a=old.CourtyardArchitecture.build({THREE:T,index:i,title:'test',zone:0}),b=now.CourtyardArchitecture.build({THREE:T,index:i,title:'test',zone:0});assert.equal(JSON.stringify(a.mechanisms.map(x=>x.name)),JSON.stringify(b.mechanisms.map(x=>x.name)));if(i!==18&&i!==15&&i!==6&&i!==17&&i!==22){assert.equal(shape(a),shape(b),'only documented building6/15/17/18/22 refinements change');unchanged++}}console.log({passed:true,unchangedBuildings:unchanged,allMechanismsPreserved:true,baseline:'d4dd956'});
