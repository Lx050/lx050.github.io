#!/usr/bin/env node
/* The site's maintained checks, in one command.
     node tools/run-checks.cjs            static checks, then every maintained docs/*.cjs check (4 at a time)
     node tools/run-checks.cjs --static   static checks only (data, asset stamps, world bake): seconds
     node tools/run-checks.cjs --docs     maintained docs checks only
     node tools/run-checks.cjs name …     only the named docs checks
   Every docs/*.cjs file must be listed below as MAINTAINED or RETIRED (with the reason), so a new check
   cannot be forgotten. Several checks read git history (git show <commit>:file): run in a full clone.
   Needs Node 18+, Python 3, and Playwright with Chromium for the world bake and the layout check. */
'use strict';
const {spawn}=require('child_process'),fs=require('fs'),path=require('path');
const ROOT=path.resolve(__dirname,'..'),args=process.argv.slice(2);
const MAINTAINED=[
  'exploration-art-check',
  "architecture-static",
  "building-actions-check",
  "butterfly-flight-check",
  "causal-detail-check",
  "city-detail-check",
  "content-route-check",
  "craft-disclosure-check",
  "editor-detail-check",
  "exploration-geography-check",
  "exploration-guidance-check",
  "exploration-journeys-check",
  "exploration-levels-check",
  "exploration-objectives-motor-check",
  "exploration-organic-geography-check",
  "exploration-surfaces-check",
  "exploration-transport-check",
  "exploration-usability-check",
  "exploration-world-check",
  "framed-reading-check",
  "gateway-guide-check",
  "handover-detail-check",
  "huayun-detail-check",
  "ink-detail-check",
  "masterplan-actions-check",
  "masterplan-layout-check",
  "masterplan-layout-source-check",
  "masterplan-weather-check",
  "mobile-hud-flow-check",
  "moon-snow-garden-check",
  "moonsnow-detail-check",
  "nuanling-app-detail-check",
  "nuanling-detail-check",
  "portraits-detail-check",
  "proof-detail-check",
  "reading-panels-check",
  "reme-detail-check",
  "restoration-detail-check",
  "roads-scenery-check",
  "roads-surface-check",
  "roof-shell-check",
  "rubbing-detail-check",
  "session-detail-check",
  "shield-detail-check",
  "twinstars-detail-check",
  "versions-detail-check",
  "wave1-source-contract",
  "weather-check",
  "workshop-detail-check"
];
const of=(reason,...names)=>names.map(n=>[n,reason]);
const RETIRED=Object.fromEntries([
  ...of("compares source bytes or scene output against a fixed earlier commit; any later edit fails it by design",
    "alternate-regression","causal-regression","city-regression","dossier-regression","editor-regression","gateway-regression","handover-regression","huayun-regression","ink-regression","mindcare-regression","moonsnow-regression","nuanling-app-regression","nuanling-regression","portraits-regression","proof-regression","reme-regression","restoration-regression","rss-regression","rubbing-regression","session-regression","shield-regression","twinstars-regression","vault-regression","versions-regression","workshop-regression","alternate-detail-check","dossier-detail-check","rss-detail-check","vault-detail-check","gateway-detail-check","mindcare-detail-check","inscription-sightline-check","mobile-controls-layout-check","roads-preservation-check"),
  ...of("release gate for one past deploy; pins the file list and bytes of that release",
    "current-release-check","exploration-release-check","masterplan-release-check","roads-release-check","wave1-check","wave1-source-contract-check"),
  ...of("reads Blender renders in qa-results/ that tools/render-*.py produce; not reproducible without Blender",
    "exploration-render-rebind","exploration-render-check"),
  ...of("export helper used by tools/render-*.py and other checks, not a check",
    "exploration-render-export","masterplan-render-export","roads-render-export"),
  ...of("expects every detail script as its own <script> tag; written before assets/island/detail-loader.js deferred ten of them",
    "detail-lod-check"),
  ...of("asserts a 16 mm bronze inlay clearance on the flat-courtyard masterplan; already failing on main at 04310b9",
    "masterplan-check"),
  ...of("drives the masterplan host, whose inert DOM has no dispatchEvent for the current input code",
    "roads-check"),
  ...of("expects 26 masterplan entries; the plan has 32",
    "roads-masterplan-check"),
]);
// shared modules the checks require, not checks themselves
const HELPERS=['exploration-host.cjs','island-source.cjs','legacy-names.cjs','rebrand.cjs'];
const STATIC=[
  ['data', 'python3', ['tools/data-check.py']],
  ['asset stamps', 'python3', ['tools/stamp-assets.py', '--check']],
  ['world bake', 'node', ['tools/bake-world.cjs', '--check']],
];
function run(name,cmd,argv){return new Promise(resolve=>{const t0=Date.now();let out='';
  const p=spawn(cmd,argv,{cwd:ROOT,env:process.env});p.stdout.on('data',d=>out+=d);p.stderr.on('data',d=>out+=d);
  const timer=setTimeout(()=>p.kill('SIGKILL'),10*60*1000);
  p.on('close',code=>{clearTimeout(timer);const s=((Date.now()-t0)/1000).toFixed(0)+'s';
    console.log((code===0?'pass':'FAIL')+'  '+name.padEnd(40)+s);if(code!==0)console.log(out.split('\n').slice(-25).map(l=>'      '+l.slice(0,240)).join('\n'));resolve(code===0);});});}
(async()=>{
  const present=fs.readdirSync(path.join(ROOT,'docs')).filter(f=>f.endsWith('.cjs')&&!HELPERS.includes(f)).map(f=>f.slice(0,-4));
  const unlisted=present.filter(n=>!MAINTAINED.includes(n)&&!(n in RETIRED)),gone=MAINTAINED.filter(n=>!present.includes(n));
  if(unlisted.length||gone.length){console.error('list docs checks in tools/run-checks.cjs; unlisted: '+unlisted.join(', ')+(gone.length?'; missing: '+gone.join(', '):''));process.exit(1);}
  const named=args.filter(a=>!a.startsWith('--')),onlyStatic=args.includes('--static');let ok=true;
  if(!named.length&&!args.includes('--docs'))for(const [name,cmd,argv] of STATIC)ok=await run(name,cmd,argv)&&ok;
  const list=onlyStatic?[]:named.length?named:MAINTAINED;
  for(const n of named)if(!present.includes(n)){console.error('no such check: docs/'+n+'.cjs');process.exit(1);}
  let i=0;const worker=async()=>{while(i<list.length){const n=list[i++];ok=await run(n,'node',['docs/'+n+'.cjs'])&&ok;}};
  await Promise.all([worker(),worker(),worker(),worker()]);
  console.log(ok?'all passed':'some checks failed');process.exit(ok?0:1);
})();
