/* 旧庭院 · the lantern-bearer.
   A small jointed figure built from primitives, so every limb can move:
   hips → thighs → knees → boots, spine → chest → shoulders → elbows → hands, neck → head → 斗笠.
   Origin at the feet, facing +z (the walker and every vehicle travel toward local +z).
   update(dt, state) poses it for walking, sprinting, jumping, landing, idling, driving, sailing and gliding. */
(function(global){'use strict';
function build(T,parent,opts={}){
  const mat=(c,extra={})=>{const m=new T.MeshStandardMaterial({color:c,roughness:.92,flatShading:true,...extra});m.color.convertSRGBToLinear();return m;};
  const C={robe:mat(0xb9503a),robeDark:mat(0x8e3a2b),trim:mat(0xe3d7bd),skin:mat(0xe9d6b8),hair:mat(0x1d2224),trouser:mat(0x2a3133),boot:mat(0x15191a),hat:mat(0x2f3534),hatRim:mat(0x6b5a44),sash:mat(0x3a2f29),eye:mat(0x161a1b,{roughness:.5})};
  const box=new T.BoxGeometry(1,1,1),cyl=(a,b,s=10)=>new T.CylinderGeometry(a,b,1,s);
  const meshes=[];
  const add=(geo,m,p,x=0,y=0,z=0,sx=1,sy=1,sz=1)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.castShadow=true;p.add(o);meshes.push(o);return o;};
  const grp=(p,x=0,y=0,z=0)=>{const g=new T.Group();g.position.set(x,y,z);p.add(g);return g;};

  const HIP=.84;
  const root=grp(parent);root.name='visitor-rig';
  const hips=grp(root,0,HIP,0);
  // robe skirt: a flared lathe that the legs swing inside
  const skirtPts=[[.0,.13],[.19,.13],[.215,.02],[.255,-.16],[.3,-.33],[.305,-.36],[.0,-.36]].map(p=>new T.Vector2(p[0],p[1]));
  const skirt=add(new T.LatheGeometry(skirtPts,14),C.robe,hips);
  add(new T.CylinderGeometry(.307,.307,.035,14,1,true),C.robeDark,hips,0,-.345,0);
  // legs
  const leg=side=>{const thigh=grp(hips,side*.1,0,0);add(box,C.trouser,thigh,0,-.2,0,.13,.42,.15);
    const knee=grp(thigh,0,-.42,0);add(box,C.trouser,knee,0,-.18,0,.12,.36,.13);
    add(box,C.boot,knee,0,-.39,.045,.15,.1,.26);return {thigh,knee};};
  const L=leg(-1),R=leg(1);
  // spine and chest
  const spine=grp(hips,0,.1,0);
  add(cyl(.2,.19,12),C.robe,spine,0,.22,0,1,.46,1).scale.z=.82;
  add(cyl(.205,.2,12),C.sash,spine,0,.0,0,1,.08,1).scale.z=.84;
  add(box,C.sash,spine,.07,-.06,.165,.06,.14,.02);// sash tail
  add(new T.ConeGeometry(.14,.09,12,1,true),C.trim,spine,0,.47,0).rotation.x=Math.PI;// collar
  add(box,C.trim,spine,0,.32,.163,.05,.24,.012);// front seam
  // arms
  const arm=side=>{const sh=grp(spine,side*.25,.41,0);add(box,C.robe,sh,0,-.14,0,.13,.3,.13);
    const el=grp(sh,0,-.29,0);add(box,C.robe,el,0,-.09,0,.115,.16,.115);add(box,C.trim,el,0,-.18,0,.12,.03,.12);
    const hand=grp(el,0,-.24,0);add(new T.IcosahedronGeometry(.055,0),C.skin,hand,0,0,0);return {sh,el,hand};};
  const AL=arm(-1),AR=arm(1);
  // head
  const neck=grp(spine,0,.5,0);add(cyl(.055,.06,8),C.skin,neck,0,.04,0,1,.09,1);
  const head=grp(neck,0,.08,0);
  add(new T.IcosahedronGeometry(.15,1),C.skin,head,0,.13,0,1,1.06,.98);
  add(new T.SphereGeometry(.157,12,8,0,Math.PI*2,0,Math.PI*.55),C.hair,head,0,.14,-.012).rotation.x=-.35;
  for(const s of [-1,1]){add(box,C.eye,head,s*.055,.135,.138,.026,.034,.012);add(box,C.hair,head,s*.058,.18,.135,.05,.012,.01);}
  add(box,C.robeDark,head,0,.07,.142,.04,.012,.01);// mouth
  const hat=grp(head,0,.27,0);
  add(new T.ConeGeometry(.36,.17,18),C.hat,hat,0,.03,0);
  add(new T.CylinderGeometry(.362,.362,.018,18),C.hatRim,hat,0,-.055,0);
  add(new T.IcosahedronGeometry(.028,0),C.robe,hat,0,.125,0);
  // chin strap
  for(const s of [-1,1])add(box,C.hatRim,head,s*.13,.05,.02,.008,.2,.008).rotation.z=-s*.2;

  const rig={root,hips,spine,neck,head,hat,skirt,legL:L.thigh,legR:R.thigh,kneeL:L.knee,kneeR:R.knee,armL:AL.sh,armR:AR.sh,elbowL:AL.el,elbowR:AR.el,handL:AL.hand,handR:AR.hand,meshes};
  let phase=0,clock=0,land=0,wasGrounded=true,lastVy=0,blend=0;
  const lerp=(a,b,t)=>a+(b-a)*t,set=(o,x,y,z,k)=>{o.rotation.x=lerp(o.rotation.x,x,k);o.rotation.y=lerp(o.rotation.y,y,k);o.rotation.z=lerp(o.rotation.z,z,k);};
  rig.update=function(dt,s){
    dt=Math.min(dt||0,.05);clock+=dt;const mode=s.mode||'WALK',speed=s.speed||0,reduced=!!s.reduced;
    const k=reduced?1:1-Math.exp(-14*dt);
    // landing squash: remembered for a moment after an air-to-ground transition
    if(mode==='WALK'&&s.grounded&&!wasGrounded&&lastVy<-3.2)land=.22;wasGrounded=mode!=='WALK'||!!s.grounded;lastVy=s.vy||0;land=Math.max(0,land-dt);
    let hipY=0,lean=0,twist=0,headX=0,headY=0,thL=0,thR=0,knL=.05,knR=.05,aL=[.05,0,-.12],eL=-.25,aR=[-.25,0,.42],eR=-.75,skirtX=0,bob=0;
    if(mode==='CAR'){
      hipY=-.37;thL=thR=-1.42;knL=knR=1.38;aL=[-1.05,0,-.05];eL=-.45;aR=[-.55,0,.75];eR=-.6;lean=-.08;headY=Math.sin(clock*.5)*.12;
    }else if(mode==='FLY'){
      lean=.42;thL=.32;thR=.22;knL=.35;knR=.5;aL=[-2.25,0,-.08];eL=-.2;aR=[-.4,0,.55];eR=-.4;headX=-.35;skirtX=.25;
      bob=reduced?0:Math.sin(clock*1.4)*.02;thL+=reduced?0:Math.sin(clock*1.7)*.08;thR-=reduced?0:Math.sin(clock*1.7)*.08;
    }else if(mode==='BOAT'){
      const sway=reduced?0:Math.sin(clock*1.5);thL=-.08;thR=.08;knL=knR=.12;lean=.02;twist=sway*.05;aL=[.1,0,-.35];eL=-.2;headY=sway*.15;
    }else if(!s.grounded){
      const up=(s.vy||0)>0;thL=up?-.85:-.35;knL=up?1.25:.5;thR=up?-.2:.15;knR=up?.6:.25;aL=[-.6,0,-.65];eL=-.5;aR=[-.5,0,.8];eR=-.5;lean=.08;skirtX=up?-.12:.08;
    }else{
      const n=Math.min(speed/6.3,1),sprint=!!s.sprint&&speed>7;
      phase+=dt*speed*(sprint?1.75:2.35);
      const amp=reduced?0:n*(sprint?.95:.62),sp=Math.sin(phase),cp=Math.cos(phase);
      thL=-sp*amp;thR=sp*amp;
      knL=.06+amp*1.25*Math.max(0,Math.sin(phase+1.9));knR=.06+amp*1.25*Math.max(0,Math.sin(phase+1.9+Math.PI));
      aL=[sp*amp*.95,0,-.1-n*.05];eL=-.25-amp*(sprint?.9:.45);
      aR=[-.3+sp*amp*.25,0,.42];eR=-.75-(sprint?.25:0);
      lean=n*(sprint?.24:.07);twist=reduced?0:sp*.09*n;bob=reduced?0:Math.abs(cp)*.045*n;headY=-twist*.8;skirtX=-lean*.5;
      if(n<.05&&!reduced){// idle: breathing and a slow look around
        bob=Math.sin(clock*1.7)*.006;headY=Math.sin(clock*.32)*.28;headX=Math.sin(clock*.21)*.06;aL[0]=Math.sin(clock*1.7)*.03;}
    }
    if(land>0){const q=land/.22;hipY-=.1*q;knL+=.7*q;knR+=.7*q;thL-=.35*q;thR-=.35*q;lean+=.15*q;}
    hips.position.y=lerp(hips.position.y,HIP+hipY+bob,k);
    set(L.thigh,thL,0,0,k);set(R.thigh,thR,0,0,k);set(L.knee,knL,0,0,k);set(R.knee,knR,0,0,k);
    set(spine,lean,twist,0,k);set(neck,headX-lean*.6,headY,0,k);set(skirt,skirtX,0,0,k);
    set(AL.sh,aL[0],aL[1],aL[2],k);set(AL.el,eL,0,0,k);set(AR.sh,aR[0],aR[1],aR[2],k);set(AR.el,eR,0,0,k);
    // keep the lantern hanging plumb from the hand whatever the arm does
    if(opts.lantern){opts.lantern.updateMatrixWorld();}
  };
  return rig;
}
global.CourtyardVisitorRig={build};
})(window);
