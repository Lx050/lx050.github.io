// One paper has one set of creases. Only their coordinates, tension and pigment
// change; the paths do not replace one another with a succession of icons.
(() => {
  'use strict';
  const root=document.body;
  if(root.dataset.essay!=='hongmei-yingxin')return;
  const main=root.querySelector('main'), template=root.querySelector('#mei-scroll-template');
  if(!main||!template)return;
  const nav=root.querySelector('.chapter-nav'), reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const hero=root.querySelector('.mei-hero-hit'), heroSVG=hero?.querySelector('svg'), originalInk=hero?.querySelector('.mei-launch-ink');
  const heroCrop=root.querySelector('.mei-water');
  const sections=[...main.querySelectorAll('.chapter')];
  if(!hero||!heroSVG||!originalInk||!heroCrop)return;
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
  const riverBoat=one('.mei-journey-boat'),riverHull=one('.mei-journey-hull'),mainInk=one('.mei-main-ink-slot');
  const wing=one('.mei-wing-striations'), shadow=one('.mei-kunpeng-umbra'), fishScales=one('.mei-fish-scales'), eye=one('.mei-fish-eye'), birdEye=one('.mei-bird-eye'), birdTail=one('.mei-bird-tail');
  const originMarker=document.createComment('original hero skiff returns here when scrolling back');
  heroSVG.insertBefore(originMarker,originalInk);
  const launchStage=document.createElementNS('http://www.w3.org/2000/svg','svg');
  launchStage.classList.add('mei-launch-stage');
  launchStage.setAttribute('aria-hidden','true');
  launchStage.setAttribute('focusable','false');
  let inkPlace='cover', kick, kickFrame=0, bridge, refoldReady=false;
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
  // One strip, measured from the same waterline as #mei-skiff. Each entry is
  // the clockwise outline (tail, shoulder, forehead, point, belly, notch),
  // the folded centre, then four control points for each hinged paper wing.
  // Changing the station coordinates never swaps out the animated drawing.
  const folds={
    boat:[[-174,-82],[-116,-74],[-62,-66],[51,-71],[84,-78],[119,-85],[144,-91],[165,-95],[132,-56],[93,-9],[45,-3],[4,2],[-104,-7],[-140,-45],[-159,-66],[9,-26],
          [-5,-123],[-25,-106],[-42,-91],[-57,-77],[41,-3],[30,-1],[13,1],[7,1]],
    flood:[[-198,59],[-155,29],[-133,11],[36,-75],[78,-83],[134,-88],[177,-90],[211,-91],[171,-40],[121,-4],[61,31],[-51,71],[-115,82],[-166,70],[-186,63],[-15,6],
          [-24,-99],[-67,-62],[-90,-39],[-111,-16],[41,43],[11,60],[-16,73],[-39,74]],
    staff:[[-211,-1],[-166,-8],[-94,-13],[8,-16],[96,-15],[142,-13],[187,-8],[208,-3],[188,3],[132,10],[61,16],[-73,15],[-135,12],[-180,8],[-194,4],[-24,2],
          [-39,-20],[-60,-17],[-69,-16],[-83,-14],[27,19],[-4,18],[-28,17],[-55,16]],
    fish:[[-218,-79],[-129,-5],[-74,-32],[24,-53],[83,-48],[138,-34],[181,-13],[207,4],[187,17],[143,34],[62,52],[-66,43],[-129,15],[-211,81],[-181,5],[20,7],
          [-32,-100],[-58,-90],[-80,-64],[-90,-45],[38,82],[12,101],[-15,85],[-42,59]],
    peng:[[-241,42],[-112,4],[-55,-14],[45,-23],[94,-34],[149,-56],[181,-43],[216,-15],[174,-23],[110,7],[62,29],[-61,34],[-113,18],[-207,94],[-211,65],[24,0],
          [-42,-119],[-219,-189],[-235,-136],[-137,-51],[64,119],[13,198],[-103,167],[-118,82]],
    blade:[[-217,-1],[-175,-11],[-112,-12],[-63,-37],[35,-32],[133,-20],[186,-9],[223,0],[183,9],[138,17],[34,32],[-65,36],[-108,10],[-176,11],[-201,8],[-64,0],
          [-109,-47],[-115,-41],[-115,-30],[-113,-19],[-71,33],[-89,47],[-104,28],[-82,27]],
    ash:[[-163,-1],[-128,-3],[-82,-4],[-46,-6],[23,-6],[105,-4],[136,-3],[172,0],[127,3],[82,6],[24,7],[-37,7],[-84,5],[-122,3],[-151,2],[-18,0],
          [-64,-9],[-70,-7],[-74,-6],[-79,-5],[5,9],[-16,9],[-26,8],[-30,7]]
  };
  // Flax paper, wet celadon, old-lilac shadow and oxidised brass. Each
  // adjacent exposure is mixed continuously, including the small red seal.
  const stocks={
    boat:['#c59c72','#f4d9ac','#b17d57','#fff8df','#c39372','#efd5b1','#dcc4a0','#fff4d9','#7c5746','#a43429'],
    flood:['#bc886d','#d6ac81','#a2735c','#edc89f','#b58572','#e6ba90','#b88b69','#f9dfb6','#845547','#ac4031'],
    staff:['#c6987d','#e8c6a7','#977565','#e2b490','#b6876a','#c79c71','#9c785c','#f9dec0','#936247','#ae4c37'],
    fish:['#5f817f','#94af9f','#71908f','#cfd2ae','#8eaaa0','#d7c8a0','#a7b6a3','#ffe2af','#415d62','#ad4235'],
    peng:['#636675','#8e8aa0','#74687a','#cba498','#928696','#ebc6a0','#aca3a5','#ffdfb5','#544e62','#a84639'],
    blade:['#353441','#494659','#484355','#615766','#4b4658','#635462','#575461','#a08475','#393647','#9c6356'],
    ash:['#423943','#52465b','#4a4956','#574653','#4f4554','#5b4754','#61525d','#947b72','#3d3947','#936958']
  };
  // Nightfall is bound to the chapter boundary, not to the centre of the boat.
  const nightStock=['#393a48','#545965','#50495d','#726471','#634e5b','#75606b','#575266','#88746c','#4a434f','#965449'];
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
  function formAt(shot) {
    const V=folds[shot.l.key].map((a,i)=>tuple(a,folds[shot.r.key][i],shot.k));
    const {fish,peng,y}=shot;
    if(fish>0){
      // Delay the fin tips behind the peduncle, then let the short fins answer.
      for(const i of [0,1,2,11,12,13,14]) {
        const t=trim((-V[i][0]-53)/160), phase=y*.022-t*.85;
        V[i][0]+=fish*7*t*cos(phase);
        V[i][1]+=fish*28*t*sin(phase);
      }
      for(const i of [16,17,18,19,20,21,22,23])V[i][0]+=fish*7*sin(y*.019+i*.13);
    }
    if(peng>0){
      for(const i of [16,17,18,19,20,21,22,23]){
        const side=i<20?-1:1, span=trim(abs(V[i][1])/188);
        const reach=peng*sin(y*.0096-span*.74+(side>0?.25:0))*span;
        V[i][1]+=reach*side*23;
        V[i][0]-=reach*16;
      }
      for(const i of [0,13,14])V[i][1]+=peng*8*sin(y*.011);
    }
    return V;
  }
  let geometry, pending=0, dirty=true, lastY=-Infinity;
  const follow = () => threshold() + (innerHeight-threshold())*.47;
  const threshold=()=>nav?.offsetHeight||0;
  const removeDecorativeAttrs = () => {
    art.dataset.phase='hidden';art.dataset.chapter='0';art.dataset.milestone='static';
  };
  main.appendChild(art);root.appendChild(launchStage);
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
    const focus = W>960;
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
    const hm=heroSVG.getScreenCTM(), hmO=hm?new DOMPoint(103,72).matrixTransform(hm):new DOMPoint(W*.52,0);
    const hmS=hm?Math.hypot(hm.a,hm.b):.48;
    const view=innerHeight, documentMainY=b.top+window.scrollY;
    const heroTop=hmO.y+window.scrollY;
    const crop=heroCrop.getBoundingClientRect();
    const leadingScroll=trim(heroTop-view*.57,0,max(0,crop.bottom+window.scrollY-view*.42));
    const startP=hAt(p1[0],.25);
    const track=[];
    function write(key,x,y,s,a,mark=key) {
      if(track.length&&y<=track.at(-1).y+1)y=track.at(-1).y+1;
      // Keep the prow, bill, and primary tips on the page at narrow widths.
      const span=key==='peng'?480:key==='boat'?381:454;
      const size=min(base*s,focus?W*.65/span:W*.924/span);
      const half=span*size*(focus?.477:.495);
      track.push({key,x:trim(x,half+5,W-half-5),y,s:size,a,mark});
    }
    write('boat',frac(p1[0],.3),yStart,.43,-10,'launch');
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
    write('boat',frac(p3[0],.61),hAt(p3[0],.10),1.17,14);
    write('boat',frac(p3[0],.43),hAt(p3[0],.23),1.27,-16);
    write('fish',frac(p3[0],.59),hAt(p3[0],.50),focus?1.23:.85,-6,'fish');
    write('fish',frac(p3[0],focus?.65:.51),hAt(p3[0],.78),focus?1.34:.89,10,'fish');
    write('peng',frac(p3[1],.57),hAt(p3[1],.45),focus?1.47:.76,-8,'kunpeng');
    write('peng',frac(p3[1],.57),hAt(p3[1],.87),focus?1.42:.91,7,'kunpeng');
    write('blade',frac(p4[0],.48),hAt(p4[0],.44),1.75,-35);
    write('blade',frac(p4[0],.53),hAt(p4[0],.91),1.5,-18);
    write('blade',frac(p4[1],.53),hAt(p4[1],.15),1.22,-8,'opposed-folds');
    write('ash',frac(p4[1],.5),hAt(p4[1],.48),1.44,6,'annihilation');
    write('ash',frac(p4[1],.52),hAt(p4[1],.73),1.56,13,'imprint');
    write('boat',frac(p4[2],.46),hAt(p4[2],.56),1.08,11,'refold');
    write('boat',frac(p4[2],.57),hAt(p4[2],.87),.92,-10);
    write('boat',frac(p4[3],.55),p4[3].t-9,.32,-2);
    write('boat',enterX,riverTop+riverHeight*.1,.285,-3,'river-shore');
    write('boat',enterX,riverStart,.21,0);
    attr(art,'viewBox','0 0 '+num(W)+' '+num(H));
    const duskStart=min(loc[3].t-10,p3[1].b+9);
    attr(dusk,'y1',duskStart);attr(dusk,'y2',loc[3].t+27);
    for(const q of [one('.mei-kunpeng-night-zone'),one('.mei-night-emboss')]){
      attr(q,'x',0);attr(q,'y',duskStart);attr(q,'width',W);attr(q,'height',max(0,riverTop-duskStart));
    }
    setPose(stills[0],frac(p1[0],.73),p1[0].t+27,focus?.83:.67);
    setPose(stills[1],frac(p2[1],.68),p2[1].b+35,focus?1.28:.86,-3);
    setPose(stills[2],frac(p3[0],.78),p3[0].t+27,1.19,23);
    const dry='M'+num(enterX)+','+num(riverVisualY);
    attr(reach,'d',dry+' Q'+num(W*.431)+','+num(riverVisualY+riverHeight*.095)+' '+num(riverX)+','+num(sinkY));
    attr(reach,'pathLength','1');attr(reach,'stroke-dasharray','1');
    geometry={W,H,loc,track,yStart,riverTop,riverStart,riverEnd,riverVisualY,sinkY,riverX,enterX,
      zero: hAt(p4[1],.52), opp:hAt(p4[1],.06), resolved:hAt(p4[2],.45), imprint:hAt(p4[1],.71),
      startP, landScroll:max(leadingScroll+95,documentMainY+startP-follow()), leadingScroll,
      heroX: hmO.x, heroTop, heroS:hmS
    };
  }

  // Stain lives in drawing space; fold lines stay attached to their paper
  // even on reverse scroll. No filters, per-frame nodes, or timed playback.
  function node(tag, parent, props={}, before=null){
    const el=document.createElementNS(ns,tag);
    for(const [k,v] of Object.entries(props))attr(el,k,v);
    parent.insertBefore(el,before);return el;
  }
  // A vertical glaze follows the same paper-to-night transition as the
  // article. A solid rectangle here would sever the lower wing at chapter 4.
  const dusk=node('linearGradient',one('defs'),{id:'mei-wing-dusk',x1:0,x2:0,gradientUnits:'userSpaceOnUse'});
  for(const [offset,a] of [[0,0],[.29,.06],[.54,.42],[.82,.94],[1,1]]){
    node('stop',dusk,{offset,'stop-color':'#292632','stop-opacity':a});
  }
  attr(one('.mei-night-emboss'),'fill','url(#mei-wing-dusk)');
  const wells=[];
  function gradient(name,stops,dir=[0,.1,.22,1]){
    const [x1,y1,x2,y2]=dir;
    const g=node('linearGradient',one('defs'),{id:'mei-dye-'+name,x1,y1,x2,y2});
    for(const [offset,index] of stops)wells.push([node('stop',g,{offset}),index]);
    return 'url(#mei-dye-'+name+')';
  }
  const bodyDye=gradient('body',[[0,0],[.37,2],[.57,4],[.87,5],[1,1]]);
  const duskDye=gradient('shadow',[[0,2],[.55,0],[1,8]],[.9,.73,.13,.37]);
  const wingDye=gradient('wing',[[0,1],[.36,4],[.64,2],[1,0]],[.85,.16,.37,1]);
  const amberDye=gradient('rim',[[0,7],[.27,3],[.46,5],[1,4]],[.82,0,.37,.93]);
  const seaDye=gradient('tail',[[0,0],[.38,4],[.62,2],[1,5]],[.67,.18,.12,.99]);
  const swell=one('.mei-morph-colour'), grain=one('.mei-morph-fibre');
  const ornament=one('.mei-morph-ornament');
  form.appendChild(ornament);
  attr(swell,'clip-path','url(#mei-morph-edge)');
  const foldLine=(parent,style,name='')=>node('path',parent,{
    'class':'mei-filament'+(name?' mei-'+name:''),fill:'none',stroke:'none',...style
  });
  const washIn=(parent,fill,opacity=1,name)=>foldLine(parent,{fill,opacity},name);
  const pen=(parent,stroke,w,opacity=1,name)=>foldLine(parent,{stroke,'stroke-width':w,opacity},name);
  const place=(el,d)=>attr(el,'d',d);
  const polygon=(...a)=>path(a,true), line=(...a)=>path(a);
  const Q=(a,b)=>'Q'+pt(a)+' '+pt(b), L=a=>'L'+pt(a), M=a=>'M'+pt(a);
  const shift=([x,y],dx,dy)=>[x+dx,y+dy];
  const quad=(a,q,b,t)=>tuple(tuple(a,q,t),tuple(q,b,t),t);
  const lamp='var(--mei-light)', ink='var(--mei-ink)', sealInk='var(--mei-vermilion)';
  const bodyShadow=washIn(swell,duskDye,.45);
  const bodyFlash=washIn(swell,amberDye,.57);
  const boatFold=washIn(swell,amberDye,1,'inner-fold'),boatShade=washIn(swell,duskDye,.51);
  const rim=pen(swell,lamp,1.4,.9);
  const gillDye=washIn(swell,bodyDye,.8), gillCut=pen(swell,ink,1,.64);
  const extraScales=washIn(swell,lamp,.31);
  const bladeScore=pen(swell,lamp,.89,.82,'crease-inlay');
  const seal=washIn(swell,sealInk,1,'travel-seal'),sealMark=pen(swell,lamp,.92,.91);
  const tailInk=pen(swell,lamp,.88,.62);
  const eyeLine=pen(swell,ink,1.18,.77);
  const cheek=washIn(swell,amberDye,.93);
  function wingLayers(name,before){
    const g=node('g',form,{'class':'mei-fan mei-'+name},before);
    return {
      g, ground:washIn(g,name==='far'?duskDye:wingDye),
      edge:pen(g,ink,.8,.75), shadow:washIn(g,ink,.24),
      light:washIn(g,amberDye,.71), split:washIn(g,ink,.29),
      barbs:pen(g,lamp,.75,.65), veil:washIn(g,wingDye,.92),
      secondary:washIn(g,lamp,.48), shaft:pen(g,lamp,.91,.84),
      shoulder:washIn(g,amberDye,.88), fold:pen(g,ink,.81,.67),
      paper:washIn(g,'url(#mei-fold-fibre)',.42)
    };
  }
  const upper=wingLayers('far',disc), lower=wingLayers('near',outline);
  const outlineInk=outline;
  attr(disc,'fill',bodyDye);
  const faceInks=[seaDye,duskDye,wingDye,amberDye,bodyDye,amberDye,duskDye,wingDye];
  faces.forEach((e,i)=>attr(e,'fill',faceInks[i]));
  // Keep the cheek, eye, and scale strokes inside one sheet while the fins unfold.
  attr(ornament,'clip-path','url(#mei-morph-edge)');
  function stain(shot,night){
    const a=stocks[shot.l.key],b=stocks[shot.r.key];
    const dye=a.map((x,i)=>{
      const B=parseInt(b[i].slice(1),16),A=parseInt(x.slice(1),16);
      const D=parseInt(nightStock[i].slice(1),16);
      const channel=k=>Math.round(mix(mix((A>>k)&255,(B>>k)&255,shot.k),(D>>k)&255,night));
      return 'rgb('+channel(16)+','+channel(8)+','+channel(0)+')';
    });
    for(const [e,i] of wells)if(e.getAttribute('stop-color')!==dye[i])attr(e,'stop-color',dye[i]);
    form.style.setProperty('--mei-ink',dye[8]);
    form.style.setProperty('--mei-light',dye[7]);
    form.style.setProperty('--mei-vermilion',dye[9]);
  }
  // Broad (far) and foreshortened (near) wings share a shoulder but not
  // a mirror axis. The quills turn at the elbow and separate only at their tips.
  function fan(V,near,bird,fish){
    const layer=near?lower:upper, start=near?20:16;
    const shoulder=V[near?10:3], back=V[near?11:2];
    const [elbow,first,mid,inner]=V.slice(start,start+4);
    const fanAmount=bird+fish, sign=near?1:-1;
    const bow=shift(tuple(shoulder,elbow,.46),bird*(near?26:12),-bird*(near?3:13));
    const turn=shift(tuple(elbow,first,.52),bird*(near?18:-10),sign*bird*(near?8:29));
    const tips=near?[0,.069,.147,.227,.319,.413,.52,.628,.72,.797,.87,.942,1]:
                    [0,.074,.15,.246,.354,.472,.593,.688,.769,.847,.926,1];
    const leans=near?[0,.031,.044,.017,.033,.01,-.024,.012,-.019,.013,-.012,.008,0]:
                     [0,.046,.065,.026,.01,-.01,.024,-.04,.017,-.02,.018,0];
    function outer(t){
      const nodes=[first,mid,inner,back];
      const r=t<.42?t/.42:t<.8?1+(t-.42)/.38:2+(t-.8)/.2;
      const j=min(2,Math.floor(r));
      const q=tuple(nodes[j],nodes[j+1],r-j);
      const z=[0,1].map(k=>spline(nodes[max(0,j-1)][k],nodes[j][k],nodes[j+1][k],nodes[min(3,j+2)][k],r-j,.39));
      return tuple(q,z,fanAmount);
    }
    function socket(t){
      return quad(tuple(elbow,shoulder,.05),tuple(shoulder,elbow,.33),tuple(back,shoulder,.09),t);
    }
    const ends=tips.map((t,i)=>tuple(outer(t),socket(t),-leans[i]*bird));
    const lift=near?.33:.36;
    const lobe=bird+fish*.34;
    let d=M(shoulder)+Q(bow,elbow)+Q(turn,first);
    const shade=[],bright=[],shafts=[],carved=[],coverts=[],barbs=[],veils=[];
    for(let i=0;i<tips.length-1;i++){
      const t=tips[i],u=tips[i+1],a=socket(t), b=socket(u);
      const l=ends[i], r=ends[i+1], crown=outer(t+(u-t)*.81);
      const spine=tuple(a,b,.5), apex=tuple(l,r,.24);
      const cut=tuple(crown,spine,lobe*(i===tips.length-2?0:(i<5?lift:.19)*(1-t*.68)));
      const bevel=tuple(l,r,lobe*(i<6?.19:.35));
      const hinge=tuple(tuple(l,r,.51),cut,.38);
      const heel=tuple(tuple(l,r,.91),r,.45);
      d+=Q(tuple(l,bevel,.67),bevel)+Q(hinge,cut)+Q(heel,r);
      const lead=shift(tuple(a,l,.5),-sign*bird*3,sign*bird*4);
      const sides=M(a)+Q(lead,l)+L(bevel)+Q(hinge,cut)+L(b)+'Z';
      (i%3===1?bright:shade).push(sides);
      const startQ=tuple(spine,apex,.14),endQ=tuple(l,cut,.17);
      const bend=shift(tuple(startQ,endQ,.55),-sign*3*bird,sign*bird*3);
      shafts.push(M(startQ)+Q(bend,endQ));
      carved.push(M(tuple(startQ,b,.18))+Q(bend,l)+L(tuple(startQ,a,.06))+'Z');
      if(i<8){
        for(let f=0;f<4;f++){
          const s=.48+.081*f;
          const g=quad(startQ,bend,endQ,s);
          const tooth=tuple(tuple(b,cut,min(.97,s+.126)),g,.19);
          barbs.push(M(g)+Q(shift(tuple(g,tooth,.5),0,-sign*1.46),tooth));
        }
      }
      // Shorter, round-ended coverts overlap the long primaries. Secondary
      // filaments are shorter on the far wing and deliberately out of phase.
      const t0=.52+.12*sin(PI*t)+.044*cos(i*2.1);
      const scallop=tuple(spine,apex,t0);
      const root=tuple(a,l,.22),tip=tuple(b,cut,.24);
      coverts.push(M(a)+L(root)+Q(scallop,tip)+L(b)+'Z');
      const cap=tuple(spine,apex,t0*.94);
      veils.push(M(tuple(a,l,.14))+Q(cap,tuple(b,cut,.16))+
        Q(tuple(spine,apex,t0*.82),tuple(a,l,.14))+'Z');
      veils.push(M(tuple(a,l,.02))+Q(tuple(spine,apex,.58*t0),tuple(b,cut,.1))+
        Q(tuple(spine,apex,t0*.49),tuple(a,l,.02))+'Z');
    }
    d+='Z';
    place(layer.ground,d);place(layer.paper,d);place(layer.edge,d);
    place(layer.shadow,shade.join(''));place(layer.light,bright.join(''));
    place(layer.split,carved.join(''));place(layer.shaft,shafts.join(''));
    place(layer.barbs,barbs.join(''));place(layer.veil,coverts.join(''));
    place(layer.secondary,veils.join(''));
    const joint=tuple(shoulder,back,.54),weft=tuple(elbow,first,.21);
    const where=M(shoulder)+Q(bow,elbow)+L(weft)+Q(tuple(elbow,joint,.47),joint)+L(back)+'Z';
    place(layer.shoulder,where);
    place(layer.fold,line(back,elbow,shoulder)+M(joint)+Q(tuple(elbow,joint,.52),weft));
    cssAlpha(layer.barbs,bird*.38+fish*.18);cssAlpha(layer.veil,bird*.77);
    cssAlpha(layer.secondary,bird*.71);cssAlpha(layer.shaft,bird*.84+fish*.62);
    cssAlpha(layer.shadow,bird*.36+fish*.18);cssAlpha(layer.light,bird*.53+fish*.31);
    cssAlpha(layer.split,fanAmount*.22);cssAlpha(layer.fold,.44+bird*.27);
    cssAlpha(layer.shoulder,.48+bird*.19);
    return d;
  }
  function flank(V,fish,bird){
    // Scale rows ride an arched lateral line. Their centres are staggered
    // and their apertures compress towards the tail, rather than tiling a box.
    const scales=[],gleams=[];
    if(fish>.001){
      const roof=shift(V[3],0,-7*fish), floor=shift(V[10],0,10*fish);
      for(let j=0;j<6;j++){
        for(let i=0;i<11;i++){
          const t=.074+(i+(j%2)*.51)*.067;
          const a=quad(V[1],roof,V[4],t), b=quad(V[12],floor,V[9],t);
          const r=.115+.145*j+.044*sin(t*7+.17*j);
          const m=tuple(a,b,r), s=6.7+8.8*t, h=(b[1]-a[1])*.098;
          const u=shift(m,0,-h),v=shift(m,-2.1*s,-h*.05),w=shift(m,-.16*s,h);
          scales.push(M(u)+Q(v,w));
          if((j+i*3)%5<2)gleams.push(M(u)+Q(v,w)+Q(shift(v,s*.71,h*.23),u)+'Z');
        }
      }
    }
    place(fishScales,scales.join(''));place(extraScales,gleams.join(''));
    cssAlpha(fishScales,fish*.68);cssAlpha(extraScales,fish*.36);
    const at=tuple(V[4],V[9],.51), line1=tuple(V[1],V[12],.44);
    const fin=tuple(V[15],V[10],.22), plum=tuple(V[4],V[15],.23);
    const curve=tuple(V[1],V[3],.69);
    const sweep=shift(tuple(V[4],V[10],.43),-24*fish,0);
    place(gillDye,M(plum)+Q(sweep,V[10])+Q(V[9],V[7])+L(V[6])+L(V[5])+'Z');
    place(gillCut,M(plum)+Q(sweep,V[10])+M(tuple(V[4],plum,.6))+
      Q(shift(sweep,14,2),tuple(V[10],V[9],.35))+M(line1)+Q(shift(curve,0,9),at)+
      M(tuple(V[9],V[8],.39))+Q(tuple(V[7],at,.42),V[7]));
    cssAlpha(gillDye,.76*fish);cssAlpha(gillCut,.88*fish);
    const plume=tuple(V[5],V[7],.37), upperJaw=tuple(V[7],V[8],.37);
    const throat=tuple(V[9],V[10],.3), chin=tuple(V[8],V[9],.39);
    const brow=tuple(V[5],V[6],.58);
    const accent=tuple(V[3],V[9],.41);
    place(cheek,M(upperJaw)+Q(plume,brow)+L(V[6])+L(V[7])+Q(V[8],chin)+
        Q(tuple(V[4],V[8],.72),throat)+Q(tuple(accent,V[5],.54),upperJaw)+'Z');
    cssAlpha(cheek,bird*.95);
    place(wing,M(V[2])+Q(accent,V[5])+M(tuple(V[3],V[15],.22))+Q(tuple(V[4],V[9],.49),chin)+
      M(tuple(V[2],V[11],.66))+Q(V[15],V[9]));
    cssAlpha(wing,.8*bird);
    place(shadow,polygon(V[2],V[15],V[3]));cssAlpha(shadow,.55*bird);
    // One position and a single glint, from first gill to hooked beak.
    const pupil=tuple(tuple(V[5],V[6],.33),tuple(V[4],V[8],.78),.52);
    setPose(eye,...pupil,1.09);setPose(birdEye,...pupil,1.23);
    cssAlpha(eye,fish*.98);cssAlpha(birdEye,bird*.98);
    place(eyeLine,M(shift(pupil,-21,-2))+Q(shift(pupil,-2,-10),shift(pupil,10,-6))+
      M(shift(pupil,9,6))+Q(tuple(V[6],V[8],.58),V[7])+M(V[6])+Q(shift(pupil,21,-4),V[8]));
    cssAlpha(eyeLine,bird*.86+fish*.28);
    const penLines=[];
    for(let i=0;i<9;i++){
      const u=i/8;
      const tip=u<.5?tuple(V[0],V[14],u*2):tuple(V[14],V[13],u*2-1);
      const base=tuple(V[1],V[12],u);
      penLines.push(M(tuple(base,tip,.06))+Q(shift(tuple(base,tip,.48),-4,5*sin(u*2*PI)),tuple(base,tip,.94)));
    }
    place(tailInk,penLines.join(''));cssAlpha(tailInk,fish*.73);
    place(birdTail,penLines.join(''));cssAlpha(birdTail,bird*.89);
    return fin;
  }
  function foldSurface(V,shot,night,split) {
    const {fish,peng:bird}=shot, animal=bird+fish;
    const amount=key=>mix(+(shot.l.key===key),+(shot.r.key===key),shot.k);
    const boat=amount('boat'), blade=amount('blade');
    stain(shot,night);
    const bend=(i,j,dx,dy)=>shift(tuple(V[i],V[j],.5),dx,dy);
    const body=M(V[0])+Q(bend(0,1,0,fish*27),V[1])+Q(bend(1,2,-4*fish,0),V[2])+
      Q(bend(2,3,-8*fish,-fish*15-bird*5),V[3])+Q(bend(3,4,0,-6*fish+bird*3),V[4])+
      Q(bend(4,5,1*bird,-fish*6-bird*8),V[5])+Q(bend(5,6,5*bird,-fish*6-bird*8),V[6])+
      Q(bend(6,7,fish*5+bird*16,-fish*4-bird*13),V[7])+Q(bend(7,8,fish*3,-5*bird),V[8])+
      Q(bend(8,9,0,5*fish-4*bird),V[9])+Q(bend(9,10,0,fish*7+7*bird),V[10])+
      Q(bend(10,11,0,fish*18+7*bird),V[11])+Q(bend(11,12,-8*fish,-2*fish),V[12])+
      Q(bend(12,13,0,-29*fish),V[13])+Q(bend(13,14,9*fish,-7*bird),V[14])+
      Q(bend(14,0,6*fish,1*bird),V[0])+'Z';
    place(clip,body);place(disc,body);
    const far=fan(V,false,bird,fish),near=fan(V,true,bird,fish);
    const contour=body+far+near;
    place(outlineInk,contour);
    const pts=[
      [0,1,12,13,14],[1,2,15,12],[2,3,4,15],[4,5,6,7,15],
      [7,8,9,10,15],[10,11,15],[11,12,15],[0,12,11,9,7,15]
    ];
    const weight=[1,.43,.65,.49,.61,.85,.38,.18];
    faces.forEach((e,i)=>{
      place(e,polygon(...pts[i].map(k=>V[k])));
      cssAlpha(e,weight[i]*(i?.92-.28*animal:1));
    });
    const peak=V[16], center=V[15],base=tuple(V[11],center,.14);
    const port=tuple(V[12],V[1],.54),bow=tuple(V[7],V[9],.64);
    place(boatFold,polygon(peak,port,base,bow));cssAlpha(boatFold,boat);
    place(boatShade,polygon(peak,base,bow));cssAlpha(boatShade,boat*.52);
    place(bodyShadow,polygon(V[0],V[1],V[2],center,V[7],V[6],V[5],V[4],V[3],V[2],V[1]));
    cssAlpha(bodyShadow,.73-.56*animal);
    place(bodyFlash,polygon(V[0],center,V[7],V[9],V[11],V[12]));cssAlpha(bodyFlash,.27+.54*boat);
    place(rim,line(V[0],center,V[7])+line(V[12],center,V[11])+line(center,V[9]));
    cssAlpha(rim,.23+.62*boat+.46*blade);
    place(seam,line(peak,center,V[7])+line(V[1],center,V[10])+line(center,V[12]));
    cssAlpha(seam,.48-.35*animal);
    const creases=[];
    for(let i=0;i<5;i++){
      const k=i*.16+.071;
      creases.push(line(tuple(V[1],V[2],k),tuple(V[12],center,k+.03),tuple(V[1],V[2],k+.15)));
    }
    creases.push(line(V[2],center,V[3]),line(V[12],center,V[11]),line(V[16],center,V[20]));
    creases.push(line(tuple(center,V[3],.36),tuple(V[4],V[7],.57),V[7],tuple(V[10],V[7],.43),tuple(center,V[11],.28)));
    place(bladeScore,creases.join(''));cssAlpha(bladeScore,.74*blade+.26*amount('staff'));
    const fin=flank(V,fish,bird);
    // The small cinnabar mark on the bow remains readable at each change of
    // material. Its lower edge opens into the fish's folded pectoral fin.
    const mark=tuple(tuple(V[0],center,.46),V[12],.26);
    const stamp=tuple(tuple(mark,tuple(V[2],center,.34),blade),tuple(V[4],V[9],.54),animal);
    setPose(seal,...stamp,1,boat*14-bird*29);setPose(sealMark,...stamp,1,boat*14-bird*29);
    place(seal,'M-7 -6 6 -6 6 6 -7 6Z');
    place(sealMark,'M-4 -4H3V3H-4V-1H0V1M-1 -4V-2H3');
    cssAlpha(seal,.95-.15*animal);cssAlpha(sealMark,.9);
    const mendStart=tuple(V[4],V[9],.54);
    const fold=shift(fin,-42*fish,19*fish);
    const tip=tuple(fold,mendStart,.14);
    const edge=shift(tuple(fold,mendStart,.38),13*fish,12*fish);
    place(mend,M(mendStart)+Q(shift(fin,-14*fish,-8*fish),fold)+Q(edge,mendStart)+'Z'+
      M(mendStart)+Q(fin,tip));
    cssAlpha(mend,.62*fish);
    const fibres=lines.map(([k,l,m,n])=>{
      const a=tuple(V[1],V[7],k), b=tuple(V[12],V[9],l);
      const q=tuple(a,b,.14+.83*m);
      return line(q,shift(q,5+35*n,(m-.53)*8));
    });
    place(brush,fibres.join(''));cssAlpha(grain,.64-.26*animal-.34*night);
    for(let i=0;i<4;i++){
      const side=i<2?-1:1;
      const opening=split*(side<0?.95:1);
      place(twins[i],i%2?line(V[0],center,V[7]):contour);
      setPose(twins[i],side*95*opening,side*35*opening,1-.13*opening,side*30*opening);
    }
    cssAlpha(duplex,.88*sin(PI*split));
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
    const l0=stage==='blade'?.83:stage==='wide-fold'?.79:.61;
    cssAlpha(one('.mei-morph-seam'),light*l0);
  }

  function settle(location,pose) {
    const was=inkPlace;
    if(location!==inkPlace){
      if(location==='cover')heroSVG.insertBefore(originalInk,originMarker.nextSibling);
      else if(location==='launch')launchStage.appendChild(originalInk);
      else if(location==='river')riverHull.appendChild(originalInk);
      else if(location==='main')mainInk.appendChild(originalInk);
      inkPlace=location;root.dataset.meiInkPlace=location;
    }
    if(location==='cover'){attr(originalInk,'transform','translate(103 72)');cssAlpha(originalInk,1);}
    else if(location==='river')attr(originalInk,'transform','translate(0 0)');
    else if(location==='main'&&pose)setPose(originalInk,...pose);
    else if(location==='launch'&&pose) {
      launchStage.setAttribute('viewBox','0 0 '+innerWidth+' '+innerHeight);
      setPose(originalInk,...pose);
    }
    // Anchor jumps can skip every frame of the bridge. A stale launch-stage
    // node must not float above the prose, or reappear on the final river.
    originalInk.style.visibility=location==='morph'||location==='gone'?'hidden':'visible';
    if((location==='main'||location==='river')&&was!==location)cssAlpha(originalInk,1);
  }
  function startBridge(refine=false){
    if(!geometry)return;
    const s=geometry, start=refine?window.scrollY:s.leadingScroll;
    const mainBox=main.getBoundingClientRect(), at=spread(s.track,s.startP);
    // A click can take off wherever the reader happened to see and touch it.
    // Organic scrolling instead starts at the last naturally visible spot.
    bridge={
      start:min(start,s.landScroll-44),end:s.landScroll,
      x:s.heroX, y:s.heroTop-min(start,s.landScroll-44),m:s.heroS,
      dx:at.x+mainBox.left, dy:follow(),endScale:at.s*1.83,endRotate:at.a
    };
  }
  function originPose(v) {
    const b=bridge;
    if(!b)return null;
    const t=ratio(v,b.start,b.end), steer=smooth(t);
    const horizontal=mix(b.x,b.dx,steer)-sin(PI*t)*min(42,innerWidth*.08);
    const vertical=mix(b.y,b.dy,steer)+sin(PI*t)*min(115,innerHeight*.145);
    const a=mix(0,b.endRotate,smooth(ratio(t,.3,1)));
    const z=mix(b.m,max(.78,b.endScale),smooth(ratio(t,.16,1)));
    return [horizontal,vertical,z,a];
  }
  function drawingClear(){
    cssAlpha(group,0);cssAlpha(wash,0);cssAlpha(one('.mei-morph-seam'),0);cssAlpha(riverBoat,0);
    cssAlpha(one('.mei-night-emboss'),0);
    cssAlpha(ripples,0);attr(reach,'visibility','hidden');
    stills.forEach(e=>cssAlpha(e,0));
  }
  function read() {
    pending=0;
    if(reduce.matches||root.classList.contains('text-only')){settle('cover');removeDecorativeAttrs();return;}
    if(dirty){rebuild();if(!kick)startBridge(false);}
    if(!geometry)return;
    const {W,loc,track,yStart,riverTop,riverStart,riverEnd,riverVisualY,sinkY,riverX,enterX,zero,opp,imprint,resolved,landScroll,startP}=geometry;
    const sy=window.scrollY;
    const scrollY=follow()-main.getBoundingClientRect().top;
    if(lastY===scrollY&&!dirty)return;
    lastY=scrollY;
    if(bridge&&sy<bridge.end-1) {
      drawingClear();
      if((kick||sy>=bridge.start)&&!refoldReady){
        const pose=originPose(sy),pageBox=main.getBoundingClientRect();
        const rear=pose[1]-71*pose[2];
        if(rear>pageBox.top+5)settle('main',[pose[0]-pageBox.left,pose[1]-pageBox.top,pose[2],pose[3]]);
        else settle('launch',pose);
        cssAlpha(originalInk,1);
        art.dataset.phase='cover-bridge';art.dataset.milestone='launch';art.dataset.chapter='0';
      } else {
        settle('cover');
        if(sy<geometry.leadingScroll)refoldReady=false;
        art.dataset.phase='hidden';art.dataset.milestone='cover';art.dataset.chapter='0';
      }
      return;
    }

    const inWater=scrollY>=riverStart, arrived=scrollY>=riverEnd;
    const t=ratio(scrollY,riverStart,riverEnd);
    const chapter=trim(loc.findLastIndex(e=>scrollY>=e.t),0,3);
    const lit=smooth(ratio(scrollY,yStart-30,yStart+120));
    const blended=spread(track,scrollY);
    blended.y=scrollY;
    const presence=key=>mix(blended.l.key===key?1:0,blended.r.key===key?1:0,blended.k);
    blended.fish=presence('fish');blended.peng=presence('peng');
    const rawIn=ratio(scrollY,opp,zero);
    const rawOut=ratio(scrollY,imprint,resolved);
    const vanish=smooth(ratio(rawIn,.25,.89))*(1-smooth(rawOut));
    const ash=smooth(ratio(rawIn,.53,1))*(1-smooth(ratio(rawOut,.12,.9)));
    const split=smooth(rawIn);
    const strand=blended.k>.76?blended.r.mark:blended.l.mark;
    const introBlend=smooth(ratio(scrollY,startP,startP+108));
    const phase=scrollY<yStart-34?'hidden':arrived?'arrived':inWater?'river':'morphing';
    const dark=chapter===3;
    const twilight=smooth(ratio(scrollY,loc[3].t-165,loc[3].t+155));
    const inkMask=smooth(ratio(scrollY,loc[3].t-485,loc[3].t-260))*(1-twilight);
    art.dataset.paperScene=dark?'deep':chapter===2?'plum':'day';
    art.dataset.phase=phase;art.dataset.chapter=scrollY<0?'0':String(chapter+1);
    art.dataset.milestone=arrived?'washed-away':inWater?'river-mouth':strand;
    art.dataset.mix=num(blended.k);
    art.dataset.creature=blended.peng>.08||blended.fish>.08?'yes':'no';

    const landEnd=smooth(ratio(scrollY,riverTop-12,riverStart+4));
    const inkShow=lit*(1-landEnd);
    const dir=blended.a;
    const V=formAt(blended);
    const ry=scrollY < riverTop ? scrollY : mix(riverTop,riverVisualY,smooth(ratio(scrollY,riverTop,riverStart)));
    const fade=1-smooth(ratio(t,.47,1));
    const showRiver=inWater?fade:smooth(ratio(scrollY,riverStart-43,riverStart));
    const morphAlpha=lit*(1-vanish*.98)*(1-landEnd)*introBlend;
    if(!inWater && introBlend<1 && bridge) {
      settle('main',[blended.x,ry,blended.s*1.83,blended.a]);
      cssAlpha(originalInk,1-introBlend);
    } else if(showRiver>.001&&!arrived) {
      settle('river');cssAlpha(originalInk,1);
    } else {
      settle(arrived?'gone':'morph');
    }
    foldSurface(V,blended,twilight,split);
    const closeLine=loc[3].p[3];
    const hush=smooth(ratio(scrollY,closeLine.t-11,closeLine.t+24))*(1-smooth(ratio(scrollY,closeLine.b,closeLine.b+49)));
    const plumMargin=smooth(ratio(scrollY,loc[2].p[0].b-65,loc[2].p[0].b+25))*(1-twilight);
    cssAlpha(form,morphAlpha*(.665+.09*twilight-.135*plumMargin)*(1-.69*hush));
    cssAlpha(group,lit*(1-vanish*.22)*(1-landEnd));
    cssAlpha(one('.mei-night-emboss'),inkMask*.52);
    cssAlpha(launchStage,1);
    stills.forEach((el,i)=>cssAlpha(el,.20+(chapter===i?.42:0)));
    setPose(group,blended.x,ry,blended.s,dir);
    currentSections(W,blended.x,ry,dir,blended.s,strand,inkShow,ash);

    // Flecks leave the paper on opposed arcs. On a backwards scroll every
    // fleck retraces its own path instead of respawning at a random position.
    const cloud=ash*(1-.35*rawOut);
    if(cloud>.001 || !grainGroup.hasAttribute('opacity')){
      for(const {e,x,y,power} of grains){
        const side=x<.5?-1:1, radial=13+power*151;
        const theta=(x*2+rawOut*.18)*PI+side*ash*(1.3+y*.93);
        const gx=mix(-166+341*x,cos(theta)*radial,ash);
        const gy=mix((y-.5)*26,sin(theta)*radial*.72,ash);
        setPose(e,gx,gy,.49+power*(1.9-.94*rawOut),x*360+side*ash*75+gy*.47);
        cssAlpha(e,.24+.73*power);
      }
    }
    attr(grainGroup,'opacity',num(inkShow*cloud));
    const pet=chapter===2 ? sin(PI*ratio(scrollY,loc[2].p[0].t,loc[2].p[1].b)) : 0;
    cssAlpha(leaf,pet*(1-ash)*(1-blended.peng));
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
    if(!allow){interrupt();settle('cover');cssAlpha(originalInk,1);}
    update(true);
  }
  function interrupt(){
    if(!kick)return;
    cancelAnimationFrame(kickFrame);kickFrame=0;kick=null;
    root.classList.remove('mei-is-launching');
    update();
  }
  function launch(e){
    if(e.defaultPrevented||e.metaKey||e.altKey||e.ctrlKey||e.shiftKey||e.button>0||reduce.matches||root.classList.contains('text-only'))return;
    if(dirty)rebuild();
    if(!geometry||window.scrollY>=geometry.landScroll-50)return;
    e.preventDefault();
    if(kick)return;
    refoldReady=false;startBridge(true);
    const start=window.scrollY,end=geometry.landScroll;
    const from=performance.now(),duration=trim((end-start)*2.22,620,1160);
    kick={start,end};
    root.classList.add('mei-is-launching');hero.blur();
    const hash='#ch-1';
    if(location.hash!==hash)history.pushState({meiOrigin:start},'',hash);
    function fly(now){
      if(!kick)return;
      const f=trim((now-from)/duration);
      const easeOut=(1-cos(f*PI))/2;
      window.scrollTo({top:mix(start,end,easeOut),behavior:'instant'});
      update();
      if(f<1){kickFrame=requestAnimationFrame(fly);return;}
      kick=null;kickFrame=0;
      root.classList.remove('mei-is-launching');
      sections[0].focus({preventScroll:true});
    }
    lastY=-Infinity;
    read();
    kickFrame=requestAnimationFrame(fly);
  }
  hero.addEventListener('click',launch);
  addEventListener('scroll',()=>update(),{passive:true});
  for(const evt of ['wheel','touchstart','pointerdown']) addEventListener(evt,interrupt,{passive:true});
  addEventListener('keydown',e=>{if(['Tab','Escape','Home','End','ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' ','PageUp','PageDown'].includes(e.key))interrupt()});
  for(const event of ['resize','pageshow','hashchange','popstate'])addEventListener(event,()=>{
    if(event==='popstate'||event==='hashchange'){
      refoldReady=!location.hash;
      if(event==='popstate'&&refoldReady){
        bridge=null;settle('cover');
      }
    }
    interrupt();update(true);
  });
  if('ResizeObserver' in window){
    const obs=new ResizeObserver(()=>update(true));
    sections.forEach(e=>obs.observe(e)); if(nav)obs.observe(nav);
  }
  new MutationObserver(preference).observe(root,{attributes:true,attributeFilter:['class']});
  reduce.addEventListener('change',preference); document.fonts?.ready.then(()=>update(true));
  preference();
})();
