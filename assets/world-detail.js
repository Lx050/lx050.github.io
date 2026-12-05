/* 旧庭院 · living detail around the traveller.
   Grass and flowers are scattered cell by cell around the player on real terrain only
   (never on roads, docks, beaches or building plots) and sway in the wind; birds circle
   overhead; fish leap from open water nearby; fireflies drift around the lantern.
   Everything is pooled: a fixed number of instances follows the player, nothing accumulates. */
(function(global){'use strict';
function create(o){
  const T=o.THREE,root=o.root,G=o.G,surface=o.surface,places=o.places,player=o.player,touch=o.touch;
  const CELL=22,RING=touch?2:3,PER_CELL=touch?34:54,FLOWER_EVERY=7;
  const hash=(x,z,k)=>{let h=(x*374761393+z*668265263+k*2147483647)|0;h=(h^(h>>>13))*1274126177|0;return((h^(h>>>16))>>>0)/4294967296;};
  // road proximity grid
  const roadGrid=new Map(),RG=12;
  for(const line of o.roadLines||[])for(let i=1;i<line.length;i++){const a=line[i-1],b=line[i],n=Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/4));
    for(let k=0;k<=n;k++){const x=a.x+(b.x-a.x)*k/n,z=a.z+(b.z-a.z)*k/n,key=Math.floor(x/RG)+','+Math.floor(z/RG);let arr=roadGrid.get(key);if(!arr)roadGrid.set(key,arr=[]);arr.push(x,z);}}
  const nearRoad=(x,z,r)=>{const cx=Math.floor(x/RG),cz=Math.floor(z/RG);for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const arr=roadGrid.get((cx+i)+','+(cz+j));if(!arr)continue;for(let k=0;k<arr.length;k+=2)if(Math.hypot(arr[k]-x,arr[k+1]-z)<r)return true;}return false;};
  const onPlot=(x,z)=>places.some(p=>p&&Math.hypot(x-p.x,z-p.z)<Math.max(p.width||20,p.depth||20)*.8+16);
  const wind={value:0};
  const sway=shader=>{shader.uniforms.windTime=wind;shader.vertexShader='uniform float windTime;\n'+shader.vertexShader.replace('#include <begin_vertex>',
    '#include <begin_vertex>\n#ifdef USE_INSTANCING\nvec3 ip=vec3(instanceMatrix[3][0],instanceMatrix[3][1],instanceMatrix[3][2]);\n#else\nvec3 ip=vec3(0.);\n#endif\nfloat bend=position.y*position.y*.9;transformed.x+=sin(windTime*1.7+ip.x*.21+ip.z*.13)*.07*bend;transformed.z+=cos(windTime*1.3+ip.z*.19)*.05*bend;');};
  // grass tuft: three crossed blades with a dark root and light tip (vertex colours)
  const tuft=(()=>{const pos=[],col=[],c0=[.075,.105,.08],c1=[.2,.25,.14];
    for(let b=0;b<3;b++){const a=b*Math.PI/3+.3,dx=Math.cos(a)*.13,dz=Math.sin(a)*.13,h=.42+b*.07,lean=(b-1)*.05;
      const v=[[-dx,0,-dz,0],[dx,0,dz,0],[lean,h,0,1]];v.forEach(q=>{pos.push(q[0],q[1],q[2]);const c=q[3]?c1:c0;col.push(...c);});}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.computeVertexNormals();return g;})();
  const grassMat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});grassMat.onBeforeCompile=sway;
  const flowerGeo=(()=>{const g=new T.BufferGeometry(),pos=[],col=[];const stem=[.1,.16,.09];
    pos.push(-.012,0,0, .012,0,0, 0,.36,0);col.push(...stem,...stem,...stem);
    for(let p=0;p<5;p++){const a=p/5*Math.PI*2,b=a+Math.PI/5*1.6;pos.push(0,.37,0, Math.cos(a)*.09,.37,Math.sin(a)*.09, Math.cos(b)*.09,.37,Math.sin(b)*.09);col.push(1,1,1,1,1,1,1,1,1);}
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.computeVertexNormals();return g;})();
  const flowerMat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});flowerMat.onBeforeCompile=sway;
  const cells=(2*RING+1)**2,grass=new T.InstancedMesh(tuft,grassMat,cells*PER_CELL),flowers=new T.InstancedMesh(flowerGeo,flowerMat,cells*Math.ceil(PER_CELL/FLOWER_EVERY));
  for(const m of [grass,flowers]){m.name='world-detail-'+(m===grass?'grass':'flowers');m.frustumCulled=false;m.castShadow=false;m.receiveShadow=true;m.count=0;root.add(m);}
  const petals=[new T.Color(0xe9e0c8),new T.Color(0xe8c56a),new T.Color(0xcf5d45),new T.Color(0xb994c9)];
  const cache=new Map(),M4=new T.Matrix4(),Q=new T.Quaternion(),S3=new T.Vector3(),P3=new T.Vector3(),Y=new T.Vector3(0,1,0);
  function cellItems(cx,cz){const key=cx+','+cz;if(cache.has(key))return cache.get(key);const g=[],f=[];
    for(let i=0;i<PER_CELL;i++){const x=(cx+hash(cx,cz,i*3))*CELL,z=(cz+hash(cx,cz,i*3+1))*CELL,s=surface(x,z);
      if(!s||s.kind==='dock'||s.kind==='sky'&&s.height<G.SEA_Y+20||s.height<G.SEA_Y+.6)continue;
      if(nearRoad(x,z,5.2)||onPlot(x,z))continue;
      const r=hash(cx,cz,i*3+2),scale=.75+r*.7;
      if(i%FLOWER_EVERY===0)f.push(x,s.height,z,r*6.28,scale,Math.floor(r*997)%petals.length);
      else g.push(x,s.height-.02,z,r*6.28,scale);}
    const item={g,f};cache.set(key,item);if(cache.size>400)cache.delete(cache.keys().next().value);return item;}
  let lastCell='';
  function rebuild(){const cx=Math.floor(player.position.x/CELL),cz=Math.floor(player.position.z/CELL),key=cx+','+cz;if(key===lastCell)return;lastCell=key;
    let gi=0,fi=0;for(let i=-RING;i<=RING;i++)for(let j=-RING;j<=RING;j++){const it=cellItems(cx+i,cz+j);
      for(let k=0;k<it.g.length;k+=5){Q.setFromAxisAngle(Y,it.g[k+3]);S3.setScalar(it.g[k+4]);P3.set(it.g[k],it.g[k+1],it.g[k+2]);M4.compose(P3,Q,S3);grass.setMatrixAt(gi++,M4);}
      for(let k=0;k<it.f.length;k+=6){Q.setFromAxisAngle(Y,it.f[k+3]);S3.setScalar(it.f[k+4]);P3.set(it.f[k],it.f[k+1],it.f[k+2]);M4.compose(P3,Q,S3);flowers.setMatrixAt(fi,M4);flowers.setColorAt(fi++,petals[it.f[k+5]]);}}
    grass.count=gi;flowers.count=fi;grass.instanceMatrix.needsUpdate=true;flowers.instanceMatrix.needsUpdate=true;if(flowers.instanceColor)flowers.instanceColor.needsUpdate=true;}

  // birds: small flocks circling over the player's surroundings
  const birdMat=new T.MeshBasicMaterial({color:0x1d2628,side:T.DoubleSide,fog:true});
  const wingGeo=new T.BufferGeometry();wingGeo.setAttribute('position',new T.Float32BufferAttribute([0,0,.18, 0,0,-.12, .55,0,-.04],3));wingGeo.computeVertexNormals();
  const flocks=[];const FLOCKS=touch?2:3,PER=touch?5:7;
  for(let f=0;f<FLOCKS;f++){const flock={r:40+f*22,h:26+f*9,speed:(.11+f*.03)*(f%2?-1:1),phase:f*2.1,birds:[]};
    for(let b=0;b<PER;b++){const g=new T.Group(),l=new T.Mesh(wingGeo,birdMat),r=new T.Mesh(wingGeo,birdMat);r.scale.x=-1;g.add(l,r);g.userData={l,r,off:new T.Vector3((b%3-1)*2.2,(b%2)*.8,-Math.floor(b/3)*2.4),flap:b*1.3};g.scale.setScalar(1.6);root.add(g);flock.birds.push(g);}
    flocks.push(flock);}
  // fish: a small pool that leaps from open water near the player
  const fishMat=new T.MeshLambertMaterial({color:0x9fb3b0});const fishGeo=new T.ConeGeometry(.16,.8,6);fishGeo.rotateX(Math.PI/2);
  const ringMat=new T.MeshBasicMaterial({color:0xdfe8e2,transparent:true,opacity:0,depthWrite:false});const ringGeo=new T.RingGeometry(.5,.62,24);ringGeo.rotateX(-Math.PI/2);
  const fish=[];for(let i=0;i<(touch?2:4);i++){const m=new T.Mesh(fishGeo,fishMat);m.visible=false;const tail=new T.Mesh(new T.ConeGeometry(.12,.25,4),fishMat);tail.rotation.x=-Math.PI/2;tail.position.z=-.48;m.add(tail);root.add(m);
    const ring=new T.Mesh(ringGeo,ringMat.clone());root.add(ring);fish.push({m,ring,t:1,next:1+i*1.7,from:new T.Vector3(),dir:new T.Vector3()});}
  function launch(fh){for(let tries=0;tries<6;tries++){const a=Math.random()*Math.PI*2,d=14+Math.random()*32,x=player.position.x+Math.cos(a)*d,z=player.position.z+Math.sin(a)*d;
      if(surface(x,z))continue;const b=Math.random()*Math.PI*2;fh.from.set(x,G.SEA_Y,z);fh.dir.set(Math.cos(b),0,Math.sin(b));fh.t=0;fh.m.visible=true;return;}fh.next=1;}
  // fireflies
  const FF=touch?16:30,ffGeo=new T.BufferGeometry(),ffPos=new Float32Array(FF*3),ffSeed=[];for(let i=0;i<FF;i++)ffSeed.push([Math.random()*6.28,2+Math.random()*5,.6+Math.random()*1.8,Math.random()*6.28]);
  ffGeo.setAttribute('position',new T.BufferAttribute(ffPos,3));
  const dot=document.createElement('canvas');dot.width=dot.height=32;{const c=dot.getContext('2d'),g=c.createRadialGradient(16,16,0,16,16,16);g.addColorStop(0,'rgba(255,236,170,1)');g.addColorStop(.25,'rgba(255,205,120,.6)');g.addColorStop(1,'rgba(255,190,100,0)');c.fillStyle=g;c.fillRect(0,0,32,32);}
  const fireflies=new T.Points(ffGeo,new T.PointsMaterial({map:new T.CanvasTexture(dot),color:0xffd98a,size:.32,transparent:true,opacity:.85,depthWrite:false,blending:T.AdditiveBlending}));fireflies.frustumCulled=false;root.add(fireflies);
  let clock=0;
  function update(dt,reduced){clock+=dt;wind.value=reduced?0:clock;rebuild();const px=player.position.x,pz=player.position.z,py=player.position.y;
    for(const f of flocks){const a=f.phase+clock*f.speed,cx=px+Math.cos(a)*f.r,cz=pz+Math.sin(a)*f.r,heading=Math.atan2(-Math.sin(a)*Math.sign(f.speed),Math.cos(a)*Math.sign(f.speed));
      for(const g of f.birds){const u=g.userData;g.position.set(cx,Math.max(py,G.SEA_Y)+f.h,cz);g.rotation.y=heading;g.translateX(u.off.x);g.translateY(u.off.y);g.translateZ(u.off.z);
        const flap=reduced?.2:Math.sin(clock*9+u.flap)*.55;u.l.rotation.z=flap;u.r.rotation.z=-flap;}}
    for(const fh of fish){if(fh.t>=1){fh.m.visible=false;fh.next-=dt;if(fh.next<=0){fh.next=2.5+Math.random()*4;if(!reduced)launch(fh);}}
      else{fh.t+=dt/1.1;const t=Math.min(fh.t,1),x=fh.from.x+fh.dir.x*t*2.4,z=fh.from.z+fh.dir.z*t*2.4,y=G.SEA_Y+Math.sin(t*Math.PI)*1.5-.2;
        fh.m.position.set(x,y,z);fh.m.lookAt(x+fh.dir.x,y+Math.cos(t*Math.PI)*1.5,z+fh.dir.z);
        const ring=fh.ring,rt=t<.5?t*2:(t-.5)*2;ring.position.set(t<.5?fh.from.x:fh.from.x+fh.dir.x*2.4,G.SEA_Y+.03,t<.5?fh.from.z:fh.from.z+fh.dir.z*2.4);ring.scale.setScalar(.6+rt*2.2);ring.material.opacity=(1-rt)*.5;}}
    for(let i=0;i<FF;i++){const s=ffSeed[i],a=s[0]+clock*.25*(i%2?1:-1);ffPos[i*3]=px+Math.cos(a)*s[1]+Math.sin(clock*.7+s[3])*.6;ffPos[i*3+1]=py+s[2]+Math.sin(clock*1.3+s[3])*.25;ffPos[i*3+2]=pz+Math.sin(a)*s[1];}
    ffGeo.attributes.position.needsUpdate=true;fireflies.material.opacity=reduced?.5:.55+Math.sin(clock*2.3)*.3;}
  return {update,grass,flowers,flocks,fish,fireflies};
}
global.CourtyardWorldDetail={create};
})(window);
