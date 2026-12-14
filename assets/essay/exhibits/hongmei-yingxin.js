// 船的两面相逢后都消失。雨水复归原位；并非同一艘船回到画里。
(() => {
  'use strict';
  const art = document.querySelector('.mei-sea');
  if (!art) return;
  const get = s => art.querySelector(s);
  const btn = get('button'), echo=get('.mei-echo'), vessel=get('.mei-vessel'), wake=get('.mei-wake');
  const petal=get('.mei-drop'), words=get('.mei-words'), c=get('canvas').getContext('2d');
  if (!c) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = n => Math.max(0,Math.min(1,n));
  const ease = n => (1-Math.cos(Math.PI*clamp(n)))*.5;
  const pos = (el,x,y,w,h=w) => el.setAttribute('transform','translate('+x+' '+y+') scale('+w+' '+h+')');
  const dust=Array.from({length:166},(_,i)=>({
    a:i*2.399963, range:38+(i*71)%209, size:.6+(i%7)*.28, drift:Math.sin(i)*21
  }));
  function draw(t) {
    c.clearRect(0,0,1536,850);
    const go=ease(t/.54), x=805-119*go, y=680-119*go+Math.sin(go*10)*4;
    const s=(1-.6*go)*(1-ease((t-.41)/.14));
    pos(vessel,x,y-2,s); pos(echo,x,y+2,s,-.76*s);pos(wake,x,y,s);
    const fall=ease(t/.54);
    petal.style.transform='translate('+(847-161*fall+19*Math.sin(18*fall))+'px,'+(442+119*fall)+'px) rotate('+(fall*571)+'deg) scale('+(1-ease((t-.48)/.07))+')';
    if(t<.02)return;
    for(let j=0;j<5;j++){
      const phase=clamp((t-.035*j)/.46);
      if(!phase||phase>=1)continue;
      const d=ease(.42*j/5);
      c.globalAlpha=Math.sin(Math.PI*phase)*.73;c.strokeStyle=j%2?'#f6e4c9':'#334943';c.lineWidth=1.2;
      c.beginPath();c.ellipse(805-119*d,680-119*d,36+163*phase,4+12*phase,0,0,Math.PI*2);c.stroke();
    }
    if (t<.44)return;
    const after=clamp((t-.44)/.56),spread=ease(after/.54),back=ease((after-.47)/.53);
    c.globalAlpha=Math.sin(3.14159*clamp(after/.28));
    const light=c.createRadialGradient(686,561,0,686,561,102);
    light.addColorStop(0,'#fffce6');light.addColorStop(1,'rgba(255,241,199,0)');
    c.fillStyle=light;c.fillRect(584,459,204,204);
    for(const p of dust){
      const r=p.range*spread*(1-.86*back);
      const px=686+Math.sin(p.a)*r+119*back,py=561+Math.cos(p.a)*r*.36+119*back+Math.sin(after*8)*p.drift;
      c.globalAlpha=clamp(after*9)*(1-back*.95);
      c.fillStyle=p.a%3<1?'#9f2e28':p.a%2<1?'#425457':'#ffedb5';
      c.beginPath();c.ellipse(px,py,p.size*(1+back*3),p.size*.65,0,0,Math.PI*2);c.fill();
    }
    if(after>.42){
      c.globalAlpha=clamp((after-.42)*3);
      for(let i=0;i<9;i++){
        const n=(i+1)*.11;
        c.strokeStyle=i%2?'#fcdfb1':'#3a5356';c.lineWidth=i%2?1.4:.97;
        c.beginPath();c.ellipse(805,680,(22+116*n)*back,(3+17*n)*back,.013,.5*i,.5*i+4.1);c.stroke();
      }
    }
    c.globalAlpha=1;
  }
  let phase=0,frame;
  function finish(){
    cancelAnimationFrame(frame);draw(1);phase=2;
    words.textContent='干涸的墨重新汇入大海池洼';
    btn.textContent='再读一遍';btn.removeAttribute('aria-disabled');
  }
  function run(){
    if(phase===1)return;
    if(phase===2){
      phase=0;draw(0);words.textContent='纸船已流入鲲鹏，从天边入海，相思不浅。';btn.textContent='放纸船';
      return;
    }
    if(reduce.matches){ finish();return; }
    phase=1;btn.setAttribute('aria-disabled','true');btn.textContent='入海';
    const start=performance.now();
    function step(now){
      const t=Math.max(0,(now-start)/4580);
      if(t>=1||reduce.matches)return finish();
      draw(t);frame=requestAnimationFrame(step);
    }
    frame=requestAnimationFrame(step);
  }
  btn.hidden=false;btn.addEventListener('click',run);
  const sheet=get('.mei-water');
  sheet.style.cursor='pointer';
  sheet.addEventListener('click',run);
  if('IntersectionObserver' in window)new IntersectionObserver(([e])=>{if(!e.isIntersecting&&phase===1)finish()}).observe(art);
})();


// One paper has one set of creases. Only their coordinates, tension and pigment
// change; the paths do not replace one another with a succession of icons.
(() => {
  'use strict';
  const root=document.body;
  if(root.dataset.essay!=='hongmei-yingxin')return;
  const main=root.querySelector('main'), template=root.querySelector('#mei-scroll-template');
  if(!main||!template)return;
  const nav=root.querySelector('.chapter-nav'), reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const sections=[...main.querySelectorAll('.chapter')];
  const art=template.content.firstElementChild.cloneNode(true);
  const one=s=>art.querySelector(s), all=s=>[...art.querySelectorAll(s)];
  const form=one('.mei-morph-form'), wash=one('.mei-morph-wash'), group=one('.mei-morph-throw');
  const duplex=one('.mei-morph-double'), grainGroup=one('.mei-morph-grains');
  const outline=one('.mei-morph-contour'), clip=one('.mei-morph-clip'), disc=one('.mei-morph-silhouette');
  const brush=one('.mei-morph-bristles'), seam=one('.mei-morph-stitches'), mend=one('.mei-morph-mend');
  const faces=all('.mei-morph-colour path'), twins=[...duplex.children];
  const washEdge=one('.mei-wash-edge'), washThread=one('.mei-wash-thread'), seams=all('.mei-morph-seam path');
  const leaf=one('.mei-morph-petal'), reach=one('.mei-river-reach'), ripples=one('.mei-journey-ripples');
  const stills=all('.mei-morph-still use');
  const riverBoat=one('.mei-journey-boat');
  const ns='http://www.w3.org/2000/svg';
  const min=Math.min, max=Math.max, abs=Math.abs, sin=Math.sin, cos=Math.cos, PI=Math.PI;
  const trim=(v,a=0,b=1)=>min(max(a,v),b);
  const ratio=(v,a,b)=>trim((v-a)/(b-a));
  const smooth=t=>t*t*(3-2*t);
  const mix=(a,b,t)=>a+(b-a)*t;
  const num=v=>Math.round(v*100)/100;
  const p=(x,y)=>[x,y];
  const tuple=(a,b,t)=>p(mix(a[0],b[0],t),mix(a[1],b[1],t));
  const attr=(el,k,v)=>el.setAttribute(k,v);
  const pt=([x,y])=>num(x)+','+num(y);
  const cssAlpha=(el,n)=>el.style.opacity=String(num(n));
  const setPose=(el,x,y,s=1,angle=0)=>attr(el,'transform','translate('+num(x)+' '+num(y)+') rotate('+num(angle)+') scale('+num(s)+')');
  let seed=50132;
  const rand=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);
  // Point order: perimeter, in contour order, then six persistent fold vertices.
  // The first and last states are the same folded boat proportions as the cover.
  const folds={
    boat:[[-185,-31],[-123,-13],[-85,-25],[-15,-79],[50,-11],[121,-35],[185,-63],[138,-4],[113,20],[18,25],[-83,16],[-133,0],[-75,6],[-22,-14],[-10,3],[82,9],[-13,-40],[2,23]],
    flood:[[-198,59],[-156,32],[-117,-1],[-69,-54],[-22,-88],[74,-102],[211,-91],[174,-43],[146,-1],[60,45],[-42,75],[-118,82],[-118,47],[-44,3],[9,-12],[112,-19],[33,-67],[-16,70]],
    staff:[[-211,-1],[-155,-7],[-113,-11],[-47,-15],[17,-18],[111,-17],[188,-5],[163,5],[103,11],[-6,17],[-96,15],[-175,9],[-127,3],[-52,-5],[18,-5],[130,-4],[10,-11],[-27,12]],
    blade:[[-217,9],[-117,-18],[-51,-35],[8,-42],[77,-30],[147,-18],[220,0],[148,17],[72,32],[-3,38],[-63,25],[-143,17],[-100,6],[-45,-9],[22,0],[128,2],[31,-21],[-16,23]],
    ash:[[-158,0],[-132,-4],[-85,-6],[-41,-10],[14,-7],[69,-5],[165,2],[108,8],[57,11],[-3,12],[-55,8],[-106,4],[-87,2],[-34,-1],[10,3],[67,5],[14,-6],[-19,8]]
  };
  const panels=[[0,1,12,11],[1,2,3,16,13,12],[3,4,14,16],[4,5,6,15,14],[6,7,8,15],[15,8,9,17,14],[12,13,14,17,10,11],[11,10,17,9,8,15,6,14,13,12]];
  const palette=[
    ['#e6b283','#daba98','#efd7b4','#e8c09d','#cc9c7d','#ad7360','#d6a68c','#dbb396'],
    ['#c89376','#e2b592','#f3ddbc','#ccb592','#97836d','#9b7762','#b78c70','#d7b293'],
    ['#c37a69','#dc9f8a','#efd2b2','#d69a81','#b4675c','#aa5953','#c88871','#daa08b'],
    ['#4c4958','#5c5363','#635665','#514b5f','#68525b','#544658','#60535d','#4c4960'],
  ];
  const grains=Array.from({length:108},(_,i)=>{
    const x=rand(), y=rand(), power=rand(), e=document.createElementNS(ns,i%6?'ellipse':'path');
    if(i%6===0)attr(e,'d','M0 -1 Q3 -1 5 0 L1 .75Z');
    else {attr(e,'rx',.35+rand()*1.6);attr(e,'ry',.19+rand()*.65);}
    attr(e,'class','mei-grain-'+i%5); grainGroup.appendChild(e);
    return {e,x,y,power};
  });
  const lines=Array.from({length:115},()=>[rand(),rand(),rand(),rand()]);

  function path(points,close=false) {
    return (points.length?'M'+points.map(pt).join(' L'):'')+(close?' Z':'');
  }
  // Cubic interpolation with attenuated tangents; unlike easing each position
  // independently, this keeps the paper travelling instead of repeatedly stopping.
  function spline(a,b,c,d,t,tension=.44) {
    const s=t*t,u=s*t;
    return (2*u-3*s+1)*b+(u-2*s+t)*(c-a)*tension+(-2*u+3*s)*c+(u-s)*(d-b)*tension;
  }
  function spread(track,y){
    const found=track.findIndex((pt,i)=>i>0&&y<=pt.y);
    const j=found<0?track.length-2:found-1;
    const a=track[max(0,j-1)],b=track[j],c=track[j+1],d=track[min(track.length-1,j+2)];
    const t=ratio(y,b.y,c.y);
    return {
      x:spline(a.x,b.x,c.x,d.x,t), s:spline(a.s,b.s,c.s,d.s,t), a:spline(a.a,b.a,c.a,d.a,t),
      k:smooth(t), l:b, r:c,
    };
  }
  function formAt(shot,collapse=1) {
    const V=folds[shot.l.key].map((a,i)=>tuple(a,folds[shot.r.key][i],shot.k));
    if(collapse!==1) V.forEach((a,i)=>V[i]=p(a[0]*collapse, a[1]*collapse));
    return V;
  }

  let geometry, pending=0, dirty=true, lastY=-Infinity;
  const follow = () => threshold() + (innerHeight-threshold())*.47;
  const threshold=()=>nav?.offsetHeight||0;
  const removeDecorativeAttrs = () => {
    art.dataset.phase='hidden';art.dataset.chapter='0';art.dataset.milestone='static';
  };
  main.appendChild(art);
  function rebuild(){
    const b=main.getBoundingClientRect(), W=b.width, H=b.height;
    dirty=false;
    if(W<240||H<300)return;
    const box=e=>{
      const a=e.getBoundingClientRect();
      return {x:(a.left+a.right)/2-b.left,y:(a.top+a.bottom)/2-b.top,
        l:a.left-b.left,r:a.right-b.left,t:a.top-b.top,b:a.bottom-b.top,h:a.height,w:a.width};
    };
    const loc=sections.map(e=>({el:e,...box(e),p:allIn(e,'.pass-text p').map(box)}));
    function allIn(e,s){return [...e.querySelectorAll(s)];}
    if(loc.length<4||loc[3].p.length<4)return;

    const p1=loc[0].p,p2=loc[1].p,p3=loc[2].p,p4=loc[3].p;
    const focus = W>959;
    const colwidth=min(...[p1,p2,p3,p4].map(b=>b[0].w));
    const base=focus?trim(colwidth/487,.94,1.35):trim(colwidth/356,.81,1.13);
    const frac=(r,t)=>mix(r.l,r.r,t);
    const hAt=(r,t)=>mix(r.t,r.b,t);
    const yStart=loc[0].t+30;
    const riverTop=H-parseFloat(getComputedStyle(loc[3].el,'::after').height);
    if(!Number.isFinite(riverTop)||riverTop<=p4[3].t)return;
    const riverHeight=H-riverTop;
    const endReach=document.documentElement.scrollHeight-innerHeight-(b.top+window.scrollY)+follow();
    const riverEnd=min(riverTop+riverHeight*.79,endReach-4);
    const riverStart=riverEnd-trim(riverHeight*.56,162,245);
    const riverVisualY=riverTop+riverHeight*.48, sinkY=riverTop+riverHeight*.675;
    const riverX=W*.532, enterX=W*.398;
    const track=[];
    function write(key,x,y,s,a,mark=key) {
      if(track.length&&y<=track.at(-1).y+1)y=track.at(-1).y+1;
      track.push({key,x,y,s:base*s,a,mark});
    }
    write('boat',frac(p1[0],.3),yStart,.33,-14,'launch');
    write('boat',frac(p1[0],.48),hAt(p1[0],.4),1.17,14);
    write('boat',frac(p1[0],.64),hAt(p1[0],.8),1.24,-13);
    write('flood',frac(p1[1],.55),hAt(p1[1],.44),1.48,-26,'wide-fold');
    write('flood',frac(p1[1],.48),hAt(p1[1],.8),1.21,-14);
    write('staff',frac(p2[0],.43),hAt(p2[0],.25),1.18,-43,'ink-staff');
    write('staff',frac(p2[0],.63),hAt(p2[0],.82),1.33,-38);
    write('staff',frac(p2[1],.52),hAt(p2[1],.55),focus?1.42:.96,focus?34:27);
    write('boat',frac(p2[1],.42),hAt(p2[1],.91),.92,18,'refold');
    // The printed red plum stays put in the third chapter; the folded outline
    // passes through its paper, then deepens in colour across the text itself.
    write('boat',frac(p3[0],.52),loc[2].t+72,.88,-11);
    write('boat',frac(p3[0],.68),hAt(p3[0],.14),1.17,14);
    write('boat',frac(p3[0],.43),hAt(p3[0],.41),1.27,-16);
    write('flood',frac(p3[0],.57),hAt(p3[0],.64),1.29,-24,'plum-fold');
    write('flood',frac(p3[0],.52),hAt(p3[0],.86),1.26,-31);
    write('blade',frac(p3[1],.52),hAt(p3[1],.61),1.67,-40,'paper-blade');
    write('blade',frac(p4[0],.48),hAt(p4[0],.44),1.75,-35);
    write('blade',frac(p4[0],.53),hAt(p4[0],.91),1.5,-18);
    write('blade',frac(p4[1],.53),hAt(p4[1],.15),1.22,-8,'opposed-folds');
    write('ash',frac(p4[1],.5),hAt(p4[1],.48),1.44,6,'annihilation');
    write('ash',frac(p4[1],.52),hAt(p4[1],.73),1.56,13,'imprint');
    write('boat',frac(p4[2],.46),hAt(p4[2],.56),1.08,11,'refold');
    write('boat',frac(p4[2],.57),hAt(p4[2],.87),.92,-10);
    write('boat',frac(p4[3],.64),hAt(p4[3],.58),.55,5);
    write('boat',enterX,riverTop+riverHeight*.1,.285,-3,'river-shore');
    write('boat',enterX,riverStart,.21,0);
    attr(art,'viewBox','0 0 '+num(W)+' '+num(H));
    setPose(stills[0],frac(p1[0],.73),p1[0].t+27,focus?.83:.67);
    setPose(stills[1],frac(p2[1],.68),p2[1].b+35,focus?1.28:.86,-3);
    setPose(stills[2],frac(p3[0],.78),p3[0].t+27,1.19,23);
    const dry='M'+num(enterX)+','+num(riverVisualY);
    attr(reach,'d',dry+' Q'+num(W*.431)+','+num(riverVisualY+riverHeight*.095)+' '+num(riverX)+','+num(sinkY));
    attr(reach,'pathLength','1');attr(reach,'stroke-dasharray','1');
    geometry={W,H,loc,track,yStart,riverTop,riverStart,riverEnd,riverVisualY,sinkY,riverX,enterX,
      zero: hAt(p4[1],.52), opp:hAt(p4[1],.06), resolved:hAt(p4[2],.45), imprint:hAt(p4[1],.71)};
  }

  function colours(ch, ash, tier) {
    faces.forEach((e,i)=>attr(e,'fill',ash>.45&&i%3===1?(ch===3?'url(#mei-paper-purple)':'url(#mei-paper-wet)')
      : i===2&&ch!==3?'url(#mei-paper-silk)':tier&&ch!==3&&i%2===1?'url(#mei-paper-wet)':palette[ch][i]));
    attr(disc,'fill',ch===3?'url(#mei-paper-purple)':ch===2?'url(#mei-paper-red)':ch===1?'url(#mei-paper-wet)':'url(#mei-shadow-fold)');
  }
  function foldSurface(V,v,ash,split,chapter,tier) {
    const perimeter=V.slice(0,12);
    const contour=path(perimeter,true);
    for(const e of [clip,disc,outline])attr(e,'d',contour);
    faces.forEach((e,i)=>attr(e,'d',path(panels[i].map(k=>V[k]),true)));
    const seams=[[0,12,13,16,3],[12,14,15,6],[4,14,17,10],[11,12,14,8],[3,16,14,6],[12,17,15,7]];
    attr(seam,'d',seams.map(t=>path(t.map(i=>V[i]))).join(' '));
    const repairs=Array.from({length:12},(_,i)=>{
      const q=tuple(V[4],V[9],i*.026+.29), d=tuple(V[2],V[7],i*.044+.27);
      return path([tuple(q,d,.34),tuple(q,d,.38+i*.012)]);
    }).join(' ');
    attr(mend,'d',repairs);
    colorsIfNeeded(chapter,ash,tier);
    const threads=lines.map(([k,l,m,n])=>{
      const q=tuple(V[0],V[6],k), dz=tuple(V[2],V[10],l);
      const q0=tuple(q,dz,.22+.21*m);
      return path([q0,p(q0[0]+9+46*n,q0[1]+(m-.42)*14)]);
    }).join(' ');
    attr(brush,'d',threads);
    for(let i=0;i<4;i++){
      const spread=split*(i%2?.84:1);
      const a=(i%2?1:-1)*(1+(i%2?1:-1)*.07*spread);
      attr(twins[i],'d',i%2===0?contour:path([V[0],V[13],V[6],V[14],V[1]]));
      setPose(twins[i],(i%2?1:-1)*182*spread,(i%2?-1:1)*43*spread,a,(i%2?1:-1)*42*spread);
    }
    cssAlpha(duplex,split*.88);
    cssAlpha(mend,.41+.24*sin(v*.03));
  }
  let paintPalette='';
  function colorsIfNeeded(ch,ash,tier){
    const key=[ch,ash>.45,tier].join(':');
    if(key!==paintPalette){colours(ch,ash,tier);paintPalette=key;}
  }

  function currentSections(W, X,Y,A,scale,stage,light,ash) {
    const f=W>959?1.6:1.17;
    const T=.014*Y, x0=X-320*scale*f, y0=Y+95*scale*f;
    const x1=X-163*scale, y1=Y+(-52+A*.34)*scale;
    const x2=X+83*scale, y2=Y+(47+A*.31)*scale;
    const x3=X+264*scale*f, y3=Y-72*scale*f;
    const sill=24+abs(sin(T))*28+(stage==='wide-fold'?18:3);
    const burst=.76+.24*sin(T+.3);
    const d='M'+pt(p(x0,y0))+' C'+pt(p(x1,y1-sill))+' '+pt(p(x2,y2-sill))+' '+pt(p(x3,y3))+' C'
      +pt(p(x2,y2+132*burst))+' '+pt(p(x1,y1+82*burst))+' '+pt(p(x0,y0))+'Z';
    attr(washEdge,'d',d);
    attr(washThread,'d','M'+pt(p(x0,y0))+' C'+pt(p(x1,y1))+' '+pt(p(x2,y2))+' '+pt(p(x3,y3)));
    cssAlpha(wash,light*(.58+ash*.21));
    for(let i=0;i<seams.length;i++){
      const j=i-1, delta=29+j*16;
      const x=x0+(j+1)*.082*(x3-x0);
      attr(seams[i],'d','M'+pt(p(x, y0+delta))+' C'+pt(p(x1,y1+delta+j*38))+' '+pt(p(x2,y2+delta-j*35))+' '+pt(p(x3-j*57,y3+delta*.72)));
    }
    const l0=stage==='paper-blade'?.83:stage==='wide-fold'?.79:.61;
    cssAlpha(one('.mei-morph-seam'),light*l0);
  }

  function read() {
    pending=0;
    if(reduce.matches||root.classList.contains('text-only')){removeDecorativeAttrs();return;}
    if(dirty)rebuild();
    if(!geometry)return;
    const {W,loc,track,yStart,riverTop,riverStart,riverEnd,riverVisualY,sinkY,riverX,enterX,zero,opp,imprint,resolved}=geometry;
    const scrollY=follow()-main.getBoundingClientRect().top;
    if(lastY===scrollY&&!dirty)return;
    lastY=scrollY;

    const inWater=scrollY>=riverStart, arrived=scrollY>=riverEnd;
    const t=ratio(scrollY,riverStart,riverEnd);
    const chapter=trim(loc.findLastIndex(e=>scrollY>=e.t),0,3);
    const lit=smooth(ratio(scrollY,yStart-30,yStart+120));
    const blended=spread(track,scrollY);
    const rawIn=ratio(scrollY,opp,zero);
    const rawOut=ratio(scrollY,imprint,resolved);
    const vanish=smooth(ratio(rawIn,.25,.89))*(1-smooth(rawOut));
    const ash=smooth(ratio(rawIn,.53,1))*(1-smooth(ratio(rawOut,.12,.9)));
    const split=smooth(rawIn)*(1-smooth(ratio(scrollY,zero-4,zero+94)));
    const strand=blended.k>.76?blended.r.mark:blended.l.mark;
    const phase=scrollY<yStart-34?'hidden':arrived?'arrived':inWater?'river':'morphing';
    const dark=chapter===3;
    art.dataset.paperScene=dark?'deep':chapter===2?'plum':'day';
    art.dataset.phase=phase;art.dataset.chapter=scrollY<0?'0':String(chapter+1);
    art.dataset.milestone=arrived?'washed-away':inWater?'river-mouth':strand;
    art.dataset.mix=num(blended.k);

    const landEnd=smooth(ratio(scrollY,riverTop-12,riverStart+4));
    const inkShow=lit*(1-landEnd);
    const dir=blended.a;
    const V=formAt(blended);
    const ry=scrollY < riverTop ? scrollY : mix(riverTop,riverVisualY,smooth(ratio(scrollY,riverTop,riverStart)));
    const fade=1-smooth(ratio(t,.47,1));
    const showRiver=inWater?fade:smooth(ratio(scrollY,riverStart-43,riverStart));
    foldSurface(V,scrollY,ash,split,chapter,strand==='ink-staff');
    cssAlpha(form,lit*(1-vanish*.98)*(1-landEnd));
    cssAlpha(group,lit*(1-vanish*.22)*(1-landEnd));
    stills.forEach((el,i)=>cssAlpha(el,.20+(chapter===i?.42:0)));
    setPose(group,blended.x,ry,blended.s,dir);
    currentSections(W,blended.x,ry,dir,blended.s,strand,inkShow,ash);

    for(let i=0;i<grains.length;i++){
      const {e,x,y,power}=grains[i], k=x*PI*2, radius=14+(69+124*power)*ash;
      const from=-178+360*x, to=cos(k)*radius, yy=sin(k)*radius*.48;
      const gx=mix(from,to,ash*.81)+ash*27*sin(k*3+rawOut*3), gy=mix(16+(y-.48)*92,yy,ash);
      setPose(e,gx,gy,.49+(power*1.7)*(1-rawOut),x*360+gy*.31);
      cssAlpha(e,inkShow*((i<26?.16:.02)+(i<88?.75:.31)*ash));
    }
    const pet=chapter===2 ? sin(PI*ratio(scrollY,loc[2].p[0].t,loc[2].p[1].b)) : 0;
    cssAlpha(leaf,pet*(1-ash));
    if(pet>0)setPose(leaf,-130+120*pet,40+51*pet,1.41+pet*.6,dir*5+scrollY*.26);
    const bend=smooth(t), sailX=mix(enterX,riverX,bend), sailY=mix(riverVisualY,sinkY,bend);
    cssAlpha(riverBoat,showRiver);
    setPose(riverBoat,inWater?sailX:blended.x,inWater?sailY:ry+12,
      mix(.36,.091,smooth(ratio(t,.36,1))),mix(7,-3,bend));
    attr(reach,'visibility',inWater&&t>0?'visible':'hidden');
    attr(reach,'stroke-dashoffset',num(1-bend));
    cssAlpha(reach,.53-.32*bend);
    const ring=smooth(ratio(t,.49,1));
    setPose(ripples,riverX,sinkY+2,.65+ring*1.2);
    cssAlpha(ripples,ring*(1-.66*ring));
  }
  function update(layout=false){
    if(layout){dirty=true;lastY=-Infinity;}
    if(!pending)pending=requestAnimationFrame(read);
  }
  function preference(){
    const allow=!reduce.matches&&!root.classList.contains('text-only');
    if(root.classList.contains('mei-is-morphing')!==allow) root.classList.toggle('mei-is-morphing',allow);
    update(true);
  }
  addEventListener('scroll',()=>update(),{passive:true});
  for(const event of ['resize','pageshow','hashchange'])addEventListener(event,()=>update(true));
  if('ResizeObserver' in window){
    const obs=new ResizeObserver(()=>update(true));
    sections.forEach(e=>obs.observe(e)); if(nav)obs.observe(nav);
  }
  new MutationObserver(preference).observe(root,{attributes:true,attributeFilter:['class']});
  reduce.addEventListener('change',preference); document.fonts?.ready.then(()=>update(true));
  preference();
})();
