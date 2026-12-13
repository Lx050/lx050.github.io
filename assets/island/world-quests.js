/* 旧庭院 · three small things to do between the buildings.
   石灯 — one unlit stone lantern per island, near where the boat lands; walk up to it and it lights.
           Unlit lanterns send a pale column into the sky so they can be found from across the sea.
   金环 — a glide course of ten rings from 起航之庭 up to 心事云屿; fly through them in order, timed.
   取景 — six viewing plates on the ground; stand on one and face where it points to take the view.
   Progress lives in localStorage; nothing here blocks reading or travel. */
(function(global){'use strict';
const KEY='courtyard-quests-v1';
const SPOTS=[
  {id:'arrival-north',from:'arrival',to:'sky-mindcare',name:'起航之庭 · 北望心事云屿'},
  {id:'west-east',from:'western-mainland',to:'eastern-book-coast',name:'造物大陆东岸 · 隔海望未完之书海岸'},
  {id:'east-butterfly',from:'eastern-book-coast',to:'butterfly-island',name:'未完之书海岸 · 南望蝴蝶岛'},
  {id:'api-arrival',from:'service-api',to:'arrival',name:'往返岛 · 北望起航之庭'},
  {id:'butterfly-reme',from:'butterfly-island',to:'service-reme',name:'蝴蝶岛 · 西望守望岛'},
  {id:'github-mindcare',from:'sky-github',to:'sky-mindcare',name:'造物云屿 · 西望心事云屿'}
];
// glide course: x, z, y above sea (raised over land so every ring has clearance)
const COURSE=[[0,140,50],[-40,-20,62],[30,-180,78],[-30,-340,96],[40,-500,118],[-20,-650,142],[-90,-790,170],[-160,-900,205],[-200,-960,245],[-200,-1060,262]];
const RING_R=11,RING_GAP=30;

function create(o){
  const T=o.THREE,G=o.G,root=o.root,player=o.player,camera=o.camera,notice=o.notice||(()=>{}),mode=o.mode||(()=>'WALK');
  const store=o.storage;let saved={lit:[],views:[],ringBest:null,ringRuns:0};
  try{const raw=store&&store.getItem(KEY);if(raw)saved={...saved,...JSON.parse(raw)};}catch(e){}
  const save=()=>{try{store&&store.setItem(KEY,JSON.stringify(saved));}catch(e){}};
  const group=new T.Group();group.name='world-quests';root.add(group);
  const std=(c,extra={})=>{const m=new T.MeshStandardMaterial({color:c,roughness:.95,flatShading:true,...extra});m.color.convertSRGBToLinear();return m;};
  const M={stone:std(0x8d918a),stoneDark:std(0x5f655f),wood:std(0x6b4e36),paper:std(0xe8dcc0)};
  const canvasTex=draw=>{const c=document.createElement('canvas');c.width=c.height=64;draw(c.getContext('2d'));const t=new T.CanvasTexture(c);return t;};
  const glowTex=canvasTex(g=>{const r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(255,240,200,1)');r.addColorStop(.25,'rgba(255,190,110,.55)');r.addColorStop(1,'rgba(255,160,80,0)');g.fillStyle=r;g.fillRect(0,0,64,64);});
  const beamTex=canvasTex(g=>{const r=g.createLinearGradient(0,0,0,64);r.addColorStop(0,'#000');r.addColorStop(.55,'#555');r.addColorStop(.9,'#fff');r.addColorStop(1,'#fff');g.fillStyle=r;g.fillRect(0,0,64,64);});
  const beamMat=c=>new T.MeshBasicMaterial({color:c,alphaMap:beamTex,transparent:true,opacity:.2,blending:T.AdditiveBlending,depthWrite:false,fog:false,side:T.DoubleSide});
  const beamGeo=new T.CylinderGeometry(.9,1.4,170,10,1,true);beamGeo.translate(0,85,0);
  const box=new T.BoxGeometry(1,1,1);
  const add=(geo,m,p,x,y,z,sx=1,sy=1,sz=1)=>{const n=new T.Mesh(geo,m);n.position.set(x,y,z);n.scale.set(sx,sy,sz);n.castShadow=true;n.receiveShadow=true;p.add(n);return n;};
  const islands=new Map(G.islands.map(i=>[i.id,i]));
  const tooClose=(x,z,gap)=>(o.places||[]).some(p=>Math.hypot(x-p.x,z-p.z)<Math.max(p.width||24,p.depth||24)*.72+gap);
  // a flat, walkable, free spot near (x,z) on the given island
  function ground(x,z,islandId,gap=6,avoid=null){
    for(const r of [0,4,8,13,19,26,34,44,56]){const n=r?16:1;for(let k=0;k<n;k++){const a=k/n*Math.PI*2+r*.37,px=x+Math.cos(a)*r,pz=z+Math.sin(a)*r,s=o.surface(px,pz);
      if(!s||s.islandId!==islandId||s.height<G.SEA_Y+1.2||tooClose(px,pz,gap)||avoid&&avoid(px,pz))continue;
      let flat=true;for(const [dx,dz]of [[1.5,0],[-1.5,0],[0,1.5],[0,-1.5]]){const t=o.surface(px+dx,pz+dz);if(!t||Math.abs(t.height-s.height)>.35){flat=false;break;}}
      if(flat&&!(o.blocked&&o.blocked(px,s.height+.05,pz,1.2,2)))return {x:px,y:s.height,z:pz};}}
    return null;
  }
  const quests={lanterns:[],rings:[],spots:[]},lanternBoxes=[];

  // ── 石灯 ──
  const flameMat=new T.MeshBasicMaterial({color:0xffc46b});
  for(const isle of G.islands){
    const dock=(o.docks||G.docks).find(d=>d.islandId===isle.id);let want;
    // beside the walk inland from the dock, never on it: the lantern's collision box would stop a visitor walking straight off the boat
    let avoid=null;
    if(dock){const dx=isle.x-dock.land.x,dz=isle.z-dock.land.z,l=Math.hypot(dx,dz)||1,ux=dx/l,uz=dz/l;want={x:dock.land.x+ux*22-uz*8,z:dock.land.z+uz*22+ux*8};
      avoid=(px,pz)=>{const rx=px-dock.land.x,rz=pz-dock.land.z,along=rx*ux+rz*uz;return along>-4&&along<60&&Math.abs(rx*uz-rz*ux)<4.5;};}
    else want={x:isle.x,z:isle.z+isle.rz*.45};
    const at=ground(want.x,want.z,isle.id,6,avoid);if(!at)continue;
    const g=new T.Group();g.position.set(at.x,at.y,at.z);g.name='stone-lantern-'+isle.id;group.add(g);
    add(box,M.stoneDark,g,0,.09,0,1.05,.18,1.05);add(box,M.stone,g,0,.26,0,.78,.16,.78);
    add(new T.CylinderGeometry(.15,.19,1,8),M.stone,g,0,.84,0,1,1,1);
    add(box,M.stone,g,0,1.4,0,.7,.12,.7);
    const fire=new T.Group();fire.position.y=1.66;g.add(fire);
    for(const [x,z]of [[-.26,-.26],[.26,-.26],[-.26,.26],[.26,.26]])add(box,M.stone,fire,x,0,z,.08,.42,.08);
    for(const [x,z,sx,sz]of [[0,-.27,.42,.03],[0,.27,.42,.03]])add(box,M.paper,fire,x,0,z,sx,.34,sz);
    for(const [x,z,sx,sz]of [[-.27,0,.03,.42],[.27,0,.03,.42]])add(box,M.paper,fire,x,0,z,sx,.34,sz);
    const flame=add(new T.ConeGeometry(.09,.26,7),flameMat,fire,0,-.04,0);flame.castShadow=false;
    const roof=add(new T.ConeGeometry(.66,.38,4),M.stoneDark,g,0,2.06,0);roof.rotation.y=Math.PI/4;
    add(new T.SphereGeometry(.09,8,6),M.stone,g,0,2.3,0);
    const glow=new T.Sprite(new T.SpriteMaterial({map:glowTex,color:0xffd29a,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));glow.scale.set(3.4,3.4,1);glow.position.y=1.66;g.add(glow);
    const beam=new T.Mesh(beamGeo,beamMat(0xf2c879));beam.position.y=2.3;g.add(beam);
    if(o.extraBoxes){const bounds=new T.Box3(new T.Vector3(at.x-.55,at.y,at.z-.55),new T.Vector3(at.x+.55,at.y+2.4,at.z+.55));lanternBoxes.push(bounds);o.extraBoxes.push(bounds);}
    const l={id:isle.id,name:isle.name,x:at.x,y:at.y,z:at.z,group:g,flame,glow,beam,paper:fire,lit:saved.lit.includes(isle.id),t:0};
    quests.lanterns.push(l);
  }
  const litPaper=std(0xf6d9a0,{emissive:0xffb35c,emissiveIntensity:.85});
  function showLantern(l,k=1){l.flame.visible=l.lit;l.glow.visible=l.lit;l.glow.material.opacity=k;l.beam.visible=!l.lit;l.paper.children.forEach(c=>{if(c.material===M.paper||c.material===litPaper)c.material=l.lit?litPaper:M.paper;});}
  quests.lanterns.forEach(l=>showLantern(l));

  // ── 金环 ──
  const ringGeo=new T.TorusGeometry(RING_R,.42,8,56);
  const ringMat=st=>new T.MeshBasicMaterial({color:st==='next'?0xffd27a:st==='after'?0xd8c49a:0x8f8a7a,transparent:true,opacity:st==='next'?.95:st==='after'?.45:.16,fog:st!=='next',depthWrite:false});
  const RM={next:ringMat('next'),after:ringMat('after'),idle:ringMat('idle')};
  const pts=COURSE.map(([x,z,y])=>{const s=o.surface(x,z);return new T.Vector3(x,Math.max(G.SEA_Y+y,(s?s.height:G.SEA_Y)+RING_R+14),z);});
  pts.forEach((c,i)=>{const a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)],n=b.clone().sub(a).normalize();
    const m=new T.Mesh(ringGeo,RM.idle);m.position.copy(c);m.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),n);m.name='glide-ring-'+i;group.add(m);
    quests.rings.push({i,c,n,mesh:m});});
  const startBeam=new T.Mesh(beamGeo,beamMat(0xffe1a0));startBeam.material.opacity=.12;startBeam.position.set(pts[0].x,G.SEA_Y,pts[0].z);startBeam.scale.set(1.4,.45,1.4);group.add(startBeam);
  let run=null;// {next, time, idle}
  function paintRings(){const next=run?run.next:0;quests.rings.forEach(r=>{r.mesh.material=r.i===next?RM.next:r.i===next+1?RM.after:RM.idle;});startBeam.visible=!run;}
  paintRings();

  // ── 取景 ──
  const plateMat=std(0x5b4632),frameMat=std(0xc9a86a);
  const spotBeamMat=beamMat(0xbfe0e6);spotBeamMat.opacity=.14;
  for(const spec of SPOTS){
    const a=islands.get(spec.from),b=islands.get(spec.to);if(!a||!b)continue;
    const dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz),ux=dx/l,uz=dz/l;let last=null;
    for(let d=0;d<Math.max(a.rx,a.rz)*1.3;d+=8){const s=o.surface(a.x+ux*d,a.z+uz*d);if(s&&s.islandId===a.id&&s.height>G.SEA_Y+1)last=d;}
    if(last===null)continue;
    const at=ground(a.x+ux*Math.max(0,last-28),a.z+uz*Math.max(0,last-28),a.id,4);if(!at)continue;
    const g=new T.Group();g.position.set(at.x,at.y,at.z);g.rotation.y=Math.atan2(ux,uz);g.name='view-plate-'+spec.id;group.add(g);
    add(box,plateMat,g,0,.015,0,1.9,.03,1.9).castShadow=false;
    for(const [x,z,sx,sz]of [[0,-.82,1.7,.1],[0,.82,1.7,.1],[-.82,0,.1,1.7],[.82,0,.1,1.7]])add(box,frameMat,g,x,.04,z,sx,.03,sz).castShadow=false;
    const arrow=new T.Mesh(new T.CircleGeometry(.32,3),frameMat);arrow.rotation.set(-Math.PI/2,0,Math.PI/2);arrow.position.set(0,.06,1.25);g.add(arrow);
    const beam=new T.Mesh(beamGeo,spotBeamMat);beam.scale.set(.7,.35,.7);g.add(beam);
    const target=new T.Vector3(b.x,(b.kind==='sky'?b.y+20:b.y+25),b.z);
    quests.spots.push({...spec,x:at.x,y:at.y,z:at.z,group:g,beam,target,taken:saved.views.includes(spec.id),dwell:0});
  }
  quests.spots.forEach(s=>{s.beam.visible=!s.taken;});

  // flash overlay for the shutter
  let flash=document.getElementById('quest-flash');
  if(!flash){flash=document.createElement('div');flash.id='quest-flash';flash.setAttribute('aria-hidden','true');flash.style.cssText='position:fixed;inset:0;background:#fff;opacity:0;pointer-events:none;z-index:40;transition:opacity .45s ease-out';document.body.appendChild(flash);}

  // ── HUD strip ──
  const strip=document.createElement('p');strip.id='explore-quests';strip.setAttribute('aria-live','polite');
  const place=()=>{const touch=document.body.classList.contains('touch'),tools=document.querySelector('.topbar .tools'),map=document.querySelector('.explore-map');const host=touch?tools:map;if(host&&strip.parentNode!==host){touch?host.prepend(strip):host.append(strip);}};
  const fmt=s=>s==null?'—':s.toFixed(1)+' 秒';
  function syncStrip(){const lit=quests.lanterns.filter(l=>l.lit).length,views=quests.spots.filter(s=>s.taken).length;
    strip.textContent='石灯 '+lit+' / '+quests.lanterns.length+' · 取景 '+views+' / '+quests.spots.length+' · 金环 '+(run?(run.next+' / '+quests.rings.length):fmt(saved.ringBest));
    strip.title='石灯：走近各岛码头旁的石灯点亮 · 取景：站上地面取景框并面向箭头 · 金环：飞行穿过十个金环';}
  place();syncStrip();

  let told=false,toldFly=false,last=player.position.clone(),hudT=0,clock=0;
  const fwd=new T.Vector3();
  function update(dt,reduced){
    dt=Math.min(dt||0,.1);clock+=dt;const p=player.position,m=mode();
    if(!told&&clock>22){told=true;const left=quests.lanterns.filter(l=>!l.lit).length;if(left)notice('远处的淡金光柱是尚未点亮的石灯：走近即可点亮。各岛码头附近各有一盏。');}
    if(m==='FLY'&&!toldFly&&!run){toldFly=true;notice('金环航线：起点在起航之庭北侧上空的光柱处，依次穿过十个金环，终点心事云屿。');}
    // lanterns
    for(const l of quests.lanterns){
      const d=Math.hypot(p.x-l.x,p.z-l.z);l.beam.visible=!l.lit&&d>30;
      if(!l.lit&&m==='WALK'&&d<3.2&&Math.abs(p.y-l.y)<3){l.lit=true;l.t=0;saved.lit.push(l.id);save();showLantern(l,0);
        const n=quests.lanterns.filter(q=>q.lit).length;notice('点亮'+l.name+'的石灯 · '+n+' / '+quests.lanterns.length+(n===quests.lanterns.length?' · 各岛灯火已全部点亮':''));syncStrip();}
      if(l.lit){l.t+=dt;const k=Math.min(1,l.t/1.2);const f=reduced?1:.9+Math.sin(clock*9+l.x)*.06+Math.sin(clock*13.7+l.z)*.04;l.glow.material.opacity=k*f;l.flame.scale.set(1,k*f*1.1,1);}
    }
    // rings
    const jump=p.distanceTo(last);
    if(m==='FLY'&&jump<60){
      const idx=run?run.next:0,r=quests.rings[idx];
      if(r){const d0=last.clone().sub(r.c).dot(r.n),d1=p.clone().sub(r.c).dot(r.n);
        if(d0!==d1&&(d0<=0)!==(d1<=0)){const t=d0/(d0-d1),hit=last.clone().lerp(p,t);if(hit.distanceTo(r.c)<RING_R+.6){
          if(!run){run={next:1,time:0,idle:0};notice('金环 1 / '+quests.rings.length+' · 计时开始');}
          else{run.next++;run.idle=0;
            if(run.next>=quests.rings.length){const t=run.time;saved.ringRuns=(saved.ringRuns||0)+1;const best=saved.ringBest==null||t<saved.ringBest;if(best)saved.ringBest=t;save();notice('金环航线完成 · '+t.toFixed(1)+' 秒'+(best?' · 最佳':' · 最佳 '+saved.ringBest.toFixed(1)+' 秒'));run=null;}
            else notice('金环 '+run.next+' / '+quests.rings.length+' · '+run.time.toFixed(1)+' 秒');}
          paintRings();syncStrip();}}}
    }
    if(run){run.time+=dt;run.idle+=dt;if(run.idle>RING_GAP||m!=='FLY'&&run.idle>4){run=null;paintRings();syncStrip();notice('金环中断：回到起点光柱重新开始。');}}
    if(!reduced){const k=1+Math.sin(clock*3)*.04;const r=quests.rings[run?run.next:0];if(r)r.mesh.scale.setScalar(k);}
    // view plates
    if(camera)camera.getWorldDirection(fwd);
    for(const s of quests.spots){
      const d=Math.hypot(p.x-s.x,p.z-s.z);
      if(m!=='WALK'||d>1.05||Math.abs(p.y-s.y)>1.5){s.stage='away';s.dwell=0;continue;}
      if(s.stage==='shot')continue;
      const want=Math.atan2(s.target.x-p.x,s.target.z-p.z),have=Math.atan2(fwd.x,fwd.z);let delta=Math.abs(want-have)%(Math.PI*2);if(delta>Math.PI)delta=Math.PI*2-delta;
      if(delta>.55){if(s.stage!=='hint')notice('取景框：转动视角，面向箭头所指的方向。');s.stage='hint';s.dwell=0;continue;}
      s.stage='aim';s.dwell+=dt;
      if(s.dwell>.9){s.stage='shot';const first=!s.taken;if(first){s.taken=true;saved.views.push(s.id);save();}s.beam.visible=false;
        flash.style.transition='none';flash.style.opacity=reduced?'.35':'.85';requestAnimationFrame(()=>{flash.style.transition='opacity .6s ease-out';flash.style.opacity='0';});
        const n=quests.spots.filter(q=>q.taken).length;notice((first?'取景 · ':'重拍 · ')+s.name+' · '+n+' / '+quests.spots.length);syncStrip();}
    }
    last.copy(p);
    hudT+=dt;if(hudT>1){hudT=0;place();}
  }
  function reset(){saved={lit:[],views:[],ringBest:null,ringRuns:0};save();quests.lanterns.forEach(l=>{l.lit=false;showLantern(l);});quests.spots.forEach(s=>{s.taken=false;s.beam.visible=true;});run=null;paintRings();syncStrip();}
  function setEnabled(enabled){group.visible=enabled;strip.hidden=!enabled;last.copy(player.position);
    if(o.extraBoxes)for(const bounds of lanternBoxes){
      const i=o.extraBoxes.indexOf(bounds);if(enabled&&i<0)o.extraBoxes.push(bounds);
      if(!enabled&&i>=0)o.extraBoxes.splice(i,1);
    }
    if(!enabled){run=null;paintRings();}}
  const api={update,reset,setEnabled,quests,get run(){return run;},state:()=>JSON.parse(JSON.stringify(saved))};
  global.IslandWorldQuests.last=api;
  return api;
}
global.IslandWorldQuests={create};
})(window);
