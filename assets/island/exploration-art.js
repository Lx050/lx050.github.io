/* Visual layer only: authored silhouettes, terrain-conforming paving and a
   road-edge index. It neither raises a surface nor adds a collision volume. */
(function (global) {
  'use strict';
  const featured = Object.freeze([
    Object.freeze({ index: 0, code: '01', name: '墨息', cue: '沿石道走到纸翼下，从斜侧看六面逐渐密合的屏。' }),
    Object.freeze({ index: 23, code: '02', name: '蝴蝶岛', cue: '从海上看双翼；上岸后沿弯径走到蝶翼下。' }),
    Object.freeze({ index: 20, code: '03', name: '月雪', cue: '远处认低墙的月窗；从侧门入庭，窗只借景。' })
  ]);
  function roadEdges(routes) {
    const size = 16, bins = new Map(), maxMargin = 1;
    const key = (x, z) => x + ':' + z;
    for (const { points, width, kind } of routes) {
      const r = width / 2, range = r + maxMargin;
      for (let i = 1; i < points.length; i++) {
        const a = points[i - 1], b = points[i], dx = b.x - a.x, dz = b.z - a.z, denom = dx * dx + dz * dz;
        const segment = { a, dx, dz, denom, r, kind };
        for (let x = Math.floor((Math.min(a.x, b.x) - range) / size); x <= Math.floor((Math.max(a.x, b.x) + range) / size); x++)
          for (let z = Math.floor((Math.min(a.z, b.z) - range) / size); z <= Math.floor((Math.max(a.z, b.z) + range) / size); z++) {
            const id = key(x, z);
            if (!bins.has(id)) bins.set(id, []);
            bins.get(id).push(segment);
          }
      }
    }
    return (x, z) => {
      for (const { a, dx, dz, denom, r, kind } of bins.get(key(Math.floor(x / size), Math.floor(z / size))) || []) {
        const t = denom ? Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / denom)) : 0;
        const margin = kind === 'avenue' ? .55 : kind === 'path' ? .27 : .15;
        if ((x - a.x - dx * t) ** 2 + (z - a.z - dz * t) ** 2 < (r + margin) ** 2) return true;
      }
      return false;
    };
  }
  // Stable shader variants: pattern follows cumulative travel distance, not
  // the terrain triangulation. Fog, shadows and lighting are Three's defaults.
  function pavers(base) {
    const materials = {};
    const finishes = {
      avenue: { tone: 0xaaa99d, shader: 'vec2 v=vec2(u+0.5*mod(floor(s/1.64),2.0),s/1.64); float seam=max(grain(v.x*3.0,0.019),grain(v.y,0.026)); c=(.92+.13*inkHash(floor(vec2(v.x*3.0,v.y))))*(1.0-.26*seam);' },
      path: { tone: 0x7d7960, shader: 'float rim=smoothstep(.24,.5,abs(u-.5)); float seam=grain(s/2.35 + .10*sin(u*8.0),.043); c=(.96-.20*rim)*(1.0-.11*seam);' },
      branch: { tone: 0x8f8671, shader: 'float rim=smoothstep(.35,.5,abs(u-.5)); float stepJoint=grain(s/.83,.04); c=(.96-.19*rim)*(1.0-.29*stepJoint);' }
    };
    for (const [kind, finish] of Object.entries(finishes)) {
      const m = base.clone();
      m.color.setHex(finish.tone).convertSRGBToLinear();
      m.onBeforeCompile = shader => {
        shader.vertexShader = 'attribute vec2 roadPattern; varying vec2 paving;\n' +
          shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\npaving=roadPattern;');
        shader.fragmentShader = 'varying vec2 paving;\nfloat grain(float q,float k){float a=abs(fract(q+.5)-.5); return 1.0-smoothstep(k,k+fwidth(q),a);}\nfloat inkHash(vec2 v){return fract(sin(dot(v,vec2(127.1,311.7)))*43758.5453);}\n' +
          shader.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\nfloat u=paving.x,s=paving.y,c=1.0;\n' + finish.shader + '\ndiffuseColor.rgb*=mix(c,.93,smoothstep(.18,.5,fwidth(s)));');
      };
      m.customProgramCacheKey = () => 'maniforld-paving-' + kind;
      materials[kind] = m;
    }
    return materials;
  }
  function finishRoad(T, road, route, materials) {
    const pos = road.geometry.attributes.position, pattern = new Float32Array(pos.count * 2), segments = [];
    let distance = 0;
    for (let i = 1; i < route.points.length; i++) {
      const a = route.points[i - 1], b = route.points[i], dx = b.x - a.x, dz = b.z - a.z, length = Math.hypot(dx, dz);
      if (length > 1e-5) { segments.push({ a, dx, dz, length, distance }); distance += length; }
    }
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), z = pos.getZ(i);
      let best = Infinity;
      for (const { a, dx, dz, length, distance } of segments) {
        const t = Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / (length * length)));
        const ex = x - a.x - dx * t, ez = z - a.z - dz * t, d = ex * ex + ez * ez;
        if (d >= best) continue;
        best = d;
        pattern[i * 2] = .5 + (ex * dz - ez * dx) / length / route.width;
        pattern[i * 2 + 1] = distance + length * t;
      }
    }
    road.geometry.setAttribute('roadPattern', new T.BufferAttribute(pattern, 2));
    road.material = materials[route.kind];
    road.userData.paving = route.kind;
  }
  function landmark(T, proxy, p, paint, mesh, box) {
    if (![0, 20, 23].includes(p.index)) return;
    proxy.clear();
    const orient = p.point(0, 1), origin = p.point(0, 0);
    proxy.rotation.y = Math.atan2(orient.x - origin.x, orient.z - origin.z);
    const W = p.width, D = p.depth, H = p.building?.height || 36;
    const bar = (x,y,z,w,h,d,mat=paint.dark) => mesh(box,mat,proxy,x,y,z,w,h,d);
    const sheet = (shape, material, x=0,z=0, yaw=0) => {
      const m = mesh(new T.ShapeGeometry(shape), material, proxy, x,0,z);
      m.material.side = T.DoubleSide; m.rotation.y = yaw; return m;
    };
    // Clone once per proxy. Changing material.side must not alter the buildings.
    const paper = paint.paper.clone(), stone = paint.rock.clone();
    if (p.index === 0) {
      bar(0,.5,0,W*.95,1,D*.83,paint.dark);
      for (let i = 0; i < 6; i++) {
        const f=i/5, x=(f-.5)*W*.76, z=(f-.5)*D*.60, y=H*(.64+.30*f), w=W*(.17+.11*f);
        const s = new T.Shape();
        s.moveTo(-w/2,.9); s.lineTo(w/2,1.5); s.lineTo(w/2,y*.78);
        s.quadraticCurveTo(0,y*.89,-w/2,y);s.closePath();
        sheet(s,i<2?stone:paper,x,z,(-1+i*.12));
      }
      proxy.userData.profile='paper-wings';
    } else if (p.index === 23) {
      bar(0,.7,0,82,1.4,68,paint.rock);
      bar(0,5,0,4,10,13,paint.dark);
      for (const sign of [-1,1]) {
        const s = new T.Shape();
        s.moveTo(sign*1,5);s.bezierCurveTo(sign*14,19,sign*34,36,sign*45,38);
        s.bezierCurveTo(sign*51,29,sign*45,17,sign*34,15);
        s.bezierCurveTo(sign*39,9,sign*28,2,sign*20,3);
        s.quadraticCurveTo(sign*10,6,sign*1,5);
        sheet(s,paper,0,0,sign*.30);
      }
      bar(0,6,-1,3.2,3.2,3.2,paint.bronze).rotation.z=Math.PI/4;
      proxy.userData.profile='folded-butterfly';
    } else {
      const left=-W*.48,right=W*.48,h=H*.63, x=W*.14, y=h*.50, r=Math.min(h*.32,W*.18);
      const wall=new T.Shape();wall.moveTo(left,0);wall.lineTo(right,0);wall.lineTo(right,h);wall.lineTo(left,h);wall.closePath();
      const opening=new T.Path();opening.absarc(x,y,r,0,Math.PI*2,true);wall.holes.push(opening);
      sheet(wall,paper,0,-D*.28);
      bar(-W*.24,h+.26,-D*.28,W*.52,.60,2.4);
      bar(W*.25,h+.51,-D*.28,W*.36,.55,2.4);
      bar(-W*.40,2,D*.10,3,4,D*.48,paint.rock);
      bar(W*.40,2,D*.14,3,4,D*.44,paint.rock);
      bar(-W*.22,H*.71,D*.22,W*.34,H*.16,D*.21,paint.dark);
      proxy.userData.profile='moon-window';
    }
    // Lightweight distance geometry: never enter the shadow map.
    proxy.traverse(o => { if(o.isMesh) o.castShadow = false; });
  }
  // Footfall cues follow real walkable route points, not quest progress.
  const moonSnowWalk = Object.freeze([
    {key:'arrival', x:0, z:-13, radius:9, title:'月窗外', cue:'窗只用来借景。从旁门进，不从圆窗穿过。'},
    {key:'turn', x:-3.25, z:-6.18, radius:4.1, title:'绕过白墙', cue:'转进左手曲廊，沿着檐下往里。'},
    {key:'pause', x:-7.7, z:-.6, radius:3.3, title:'无字静庭', cue:'这里不用找字，也没有下一步要完成。可以停一会儿。'},
    {key:'study', x:5.845, z:8.65, radius:3.8, title:'同一张书案', cue:'两条小径都走到这里。读完可以从中间的直道回到庭外。'}
  ].map(Object.freeze));
  function moonSnowCue(x,z){
    if(!Number.isFinite(x)||!Number.isFinite(z))return null;
    let best=null,score=Infinity;
    for(const item of moonSnowWalk){const d=Math.hypot(x-item.x,z-item.z);if(d>item.radius||d>=score)continue;best=item;score=d;}
    return best;
  }
  const butterflyWalk=Object.freeze([
    {key:'wing-pause',x:0,z:25,radius:6.5,title:'同一刻，不在同一处',cue:'绕到两边的空框看看。两张纸都没有填满，也没有标准走法。',section:'chapter-4'},
    {key:'wing-possibility',x:-9,z:36.8,radius:3.8,title:'留给可能的空白',cue:'有一种读法是：不把颜色定下来，就还有别的可能。',section:'chapter-6'},
    {key:'wing-unfinished',x:9,z:38.8,radius:3.8,title:'来不及完成的空白',cue:'画的人也承认，有时不是刻意留白，只是时间和能力不够。',section:'chapter-6'}
  ].map(Object.freeze));
  function butterflyCue(x,z){return butterflyWalk.find(s=>Math.hypot(x-s.x,z-s.z)<=s.radius)||null;}
  const api = Object.freeze({ featured, roadEdges, pavers, finishRoad, landmark, moonSnowCue, butterflyCue });
  if (typeof module === 'object' && module.exports) module.exports=api;
  global.IslandExplorationArt=api;
})(typeof window === 'object' ? window : globalThis);
