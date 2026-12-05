/* Exact additive B8, B9 and B11 hook allowances; never rewrites any original snapshot pin. */
'use strict';
const assert=require('assert/strict'),cp=require('child_process'),path=require('path');
const root=path.resolve(__dirname,'..'),baseline='86e011216da47b4165cd99f4493bc64098ef92b9';
const hook='      global.CourtyardRSSDetail.attach(b);\n';
const vaultBaseline='ef70f1e3eda6bf021cdc7380f130ae5c38762031';
const vaultHook='      global.CourtyardVaultDetail.attach(b);\n';
const dossierBaseline='f81d64966ec2752f9d3ec01f6bc5faf0963a78f2';
const dossierHook='      global.CourtyardDossierDetail.attach(b);\n';
function restoreDossierSource(input){
 const source=Buffer.isBuffer(input)?input.toString():input;
 assert.equal(source.split(dossierHook).length,2,'one exact building11 hook');
 const restored=source.replace(dossierHook,'');
 assert.equal(restored,cp.execFileSync('git',['-C',root,'show',dossierBaseline+':assets/architecture.js'],{encoding:'utf8'}),'only the exact single B11 hook may change published Vault architecture source');
 return Buffer.isBuffer(input)?Buffer.from(restored):restored;
}
function restoreVaultSource(input){
 const source=restoreDossierSource(Buffer.isBuffer(input)?input.toString():input);
 assert.equal(source.split(vaultHook).length,2,'one exact building9 hook');
 const restored=source.replace(vaultHook,'');
 assert.equal(restored,cp.execFileSync('git',['-C',root,'show',vaultBaseline+':assets/architecture.js'],{encoding:'utf8'}),'only the exact single B9 hook may change published RSS architecture source');
 return Buffer.isBuffer(input)?Buffer.from(restored):restored;
}
function restoreSource(input){
 const source=restoreVaultSource(Buffer.isBuffer(input)?input.toString():input);
 assert.equal(source.split(hook).length,2,'one exact building8 hook');
 const restored=source.replace(hook,'');
 assert.equal(restored,cp.execFileSync('git',['-C',root,'show',baseline+':assets/architecture.js'],{encoding:'utf8'}),'only the exact single B8 hook may change original architecture source');
 return Buffer.isBuffer(input)?Buffer.from(restored):restored;
}
module.exports={restoreSource,restoreVaultSource,restoreDossierSource,baseline,hook,vaultBaseline,vaultHook,dossierBaseline,dossierHook};
