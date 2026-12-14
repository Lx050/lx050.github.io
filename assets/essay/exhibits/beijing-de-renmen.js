// The same SVG/portrait/ink object is transferred between its wrappers.
// Page sections and their text are never reparented or put under the pointer.
(() => {
  'use strict';
  const clamp=(x,l=0,h=1)=>Math.max(l,Math.min(h,x));
  const mix=(a,b,t)=>a+(b-a)*t;
  const ease=t=>t*t*(3-2*t);
  window.ManiforldReadingBridge=(setup)=>{
    const root=document.body, main=root.querySelector('main'), nav=root.querySelector('.chapter-nav');
    const reduce=matchMedia('(prefers-reduced-motion: reduce)'), chapters=[...main.querySelectorAll('.chapter')];
    const stage=setup.layer, socket=setup.socket, origin=setup.origin, links=setup.links;
    root.dataset.readingContinuity=root.dataset.essay;
    const field=stage.querySelector('canvas'), marker=document.createComment('original exhibit object');
    if(!main||!stage||!origin||!links.length)return;
    let object=setup.object, place='cover', moving=0, animation=null, dirty=true, last=-Infinity, bridge=null;
    let lastLayout=null, inLaunch=0;
    let baseWrapper=object.parentElement, pendingStart=null;
    baseWrapper.insertBefore(marker,object);
    const guide=document.createElement('div');
    guide.className='reading-projector reading-projector-'+root.dataset.essay;
    guide.setAttribute('aria-hidden','true');guide.appendChild(stage);root.appendChild(guide);
    function box(q){return q.getBoundingClientRect();}
    const ruler=()=> (nav?.offsetHeight||0)+(innerHeight-(nav?.offsetHeight||0))*(setup.axis||.48);
    function size(){
      const [w,h]=[document.documentElement.clientWidth,innerHeight];
      const px=Math.min(devicePixelRatio||1,1.65);
      if(field&&(field.width!==Math.round(w*px)||field.height!==Math.round(h*px))){
        field.width=Math.round(w*px);field.height=Math.round(h*px);
      }
      if(setup.resize)setup.resize(w,h,px);
      const sy=window.scrollY;
      const sec=box(main), target=box(chapters[0].querySelector('.pass-text p'));
      const top=target.top+sy-ruler(), enter=top+Math.min(89,target.height*(setup.landingRatio||.32));
      const art=box(origin);
      const cover=[art.x,art.y+sy,art.width,art.height];
      const actualLink=box(links[0]);
      const autoStart=Math.max(28,art.y+sy+art.height*.63-ruler(),actualLink.top+sy+actualLink.height/2-30);
      const last=box(chapters.at(-1));
      const bounds=chapters.map((ch,i)=>{
        const x=box(ch), y=box(ch.querySelector('.chapter-prose'));
        return {start:x.top+sy,end:x.bottom+sy, pTop:y.top+sy,pEnd:y.bottom+sy, cx:y.left+y.width*.49, px:y.left, pr:y.right,
          el:ch,no:i+1};
      });
      const end=Math.max(bounds.at(-1).start+50,Math.min(last.bottom+sy-ruler(),document.documentElement.scrollHeight-h));
      lastLayout={w,h,px,bounds,end,cover,autoStart,enter,mainStart:sec.top+sy};
      dirty=false;
    }
    function setObject(next){
      if(!next||next===object)return;
      restore();marker.remove();
      object=next;baseWrapper=object.parentElement;baseWrapper.insertBefore(marker,object);
    }
    function restore(){
      if(place==='cover')return;
      baseWrapper.insertBefore(object,marker.nextSibling);
      object.style.removeProperty('display');
      place='cover';
      if(setup.restored)setup.restored(object);
      root.dataset.originLocation='cover';
    }
    function attach(){
      if(place!=='scene'){
        socket.appendChild(object);
        place='scene';root.dataset.originLocation='scene';
        if(setup.carried)setup.carried(object);
      }
    }
    function stop(){
      if(!animation)return;
      cancelAnimationFrame(inLaunch);inLaunch=0;animation=null;
      root.removeAttribute('data-object-launch');
    }
    function tick(){
      moving=0;
      if(reduce.matches||root.classList.contains('text-only')){
        guide.hidden=true;restore();
        return;
      }
      if(dirty)size();
      const {w,h,bounds,enter,autoStart,cover,end,mainStart}=lastLayout;
      const sy=window.scrollY,activeFrom=bridge?bridge.start:autoStart;
      if(sy===last&&!pendingStart)return;
      last=sy;
      const followed=sy+ruler();
      const c=clamp(bounds.findLastIndex(x=>followed>=x.start),0,bounds.length-1);
      const goal=bounds[c];
      const phase=(sy<3||sy<activeFrom)&&!animation?'cover':sy<enter?'passage':sy>=end?'end':'reading';
      guide.dataset.phase=phase;guide.dataset.beat=String(c+1);
      root.dataset.continuityPhase=phase;
      if(phase==='cover'){
        guide.hidden=true;restore();
        if(!animation)bridge=null;
        root.dataset.continuityBeat='cover';
        return;
      }
      guide.hidden=false;attach();
      const loc=clamp((followed-goal.start)/(goal.end-goal.start));
      const total=clamp((sy-enter)/(Math.max(enter+10,end)-enter));
      const launch=bridge||{start:autoStart,x:cover[0],y:cover[1]-autoStart,w:cover[2],h:cover[3]};
      const t=clamp((sy-launch.start)/(enter-launch.start));
      const args={w,h,ruler:ruler(),chapter:c,local:loc,total,chapterBox:goal,layout:lastLayout};
      const story=setup.state(args);
      if(c>0 && loc<.24){
        const before=setup.state({...args,chapter:c-1,local:1,chapterBox:bounds[c-1]});
        const u=ease(clamp(loc/.24));
        story.x=mix(before.x,story.x,u);story.y=mix(before.y,story.y,u);story.scale=mix(before.scale,story.scale,u);
      }
      const merged=phase==='passage'?{
        x:mix(launch.x+launch.w/2,story.x,ease(t)),
        y:mix(launch.y+launch.h/2,story.y,ease(t))+Math.sin(Math.PI*t)*(setup.sag||39),
        scale:mix(launch.w,story.scale,ease(t)),
      }:story;
      root.dataset.continuityBeat=phase==='passage'?'origin':story.beat;
      guide.style.clipPath=phase==='passage'?'':`inset(${Math.max(0,mainStart-sy)}px 0 0)`;
      guide.style.zIndex=phase==='passage'&&merged.y+merged.scale*.22<mainStart-sy?'18':'1';
      setup.paint({
        ...merged,w,h,sy,chapter:c,local:loc,total,phase,travel:t,event:story,
        layout:lastLayout,ruler:ruler(),object,socket,stage
      });
      pendingStart=null;
    }
    function refresh(rebuild=false){
      if(rebuild){dirty=true;last=-Infinity;}
      if(!moving)moving=requestAnimationFrame(tick);
    }
    function changePreference(){
      if(reduce.matches||root.classList.contains('text-only')){stop();restore();}
      refresh(true);
    }
    for(const link of links)link.addEventListener('click',e=>{
      if(reduce.matches||root.classList.contains('text-only')||e.defaultPrevented||e.button>0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
      if(animation||place!=='cover')return;
      if(setup.choose){const next=setup.choose(link);if(next)setObject(next);}
      if(dirty)size();
      const start=window.scrollY, target=lastLayout.enter;
      if(target<start+30)return;
      e.preventDefault();
      const b=box(object); bridge={x:b.x,y:b.y,w:b.width,h:b.height,start};
      pendingStart=true;
      animation={t:performance.now()};root.dataset.objectLaunch='yes';
      last=-Infinity;tick();link.blur();
      if(location.hash!=='#ch-1')history.pushState(null,'','#ch-1');
      function glide(now){
        if(!animation)return;
        const t=clamp((now-animation.t)/clamp((target-start)*1.87,590,1020));
        scrollTo({top:mix(start,target,(1-Math.cos(t*Math.PI))*.5),behavior:'instant'});
        refresh();
        if(t>=1){stop();chapters[0].focus({preventScroll:true});return;}
        inLaunch=requestAnimationFrame(glide);
      }
      inLaunch=requestAnimationFrame(glide);
    });
    addEventListener('scroll',()=>refresh(),{passive:true});
    for(const e of ['wheel','touchstart','pointerdown'])addEventListener(e,stop,{passive:true});
    addEventListener('keydown',e=>{if(['Home','End','Tab','Escape','ArrowUp','ArrowDown','PageUp','PageDown',' '].includes(e.key))stop();});
    for(const e of ['resize','hashchange','pageshow','popstate'])addEventListener(e,()=>{
      if(e!=='hashchange'||!animation)stop();
      if(e==='popstate'){bridge=null;restore();}
      refresh(true);
    });
    if('ResizeObserver'in window){
      const obs=new ResizeObserver(()=>refresh(true));chapters.forEach(e=>obs.observe(e));obs.observe(origin);
    }
    new MutationObserver(changePreference).observe(root,{attributes:true,attributeFilter:['class']});
    reduce.addEventListener('change',changePreference);document.fonts?.ready.then(()=>refresh(true));
    refresh(true);
    return {refresh,stop,object:()=>object};
  };
})();


// The crowd stays put. Only the two people we have learned to recognise move.
(() => {
  'use strict';
  const root=document.querySelector('.crowd-night');
  if(!root)return;
  const reed=root.querySelector('.crowd-reed'),silk=root.querySelector('.crowd-silk');
  const lines=root.querySelectorAll('.crowd-couplet span');
  const acts=root.querySelector('.crowd-acts'),buttons=[...acts.querySelectorAll('button')];
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const ctx=root.querySelector('canvas').getContext('2d');
  if(!ctx)return;
  const words=[['暗也是背景，','人也是背景。'],['但你我','可以相识。'],['即为离人，','不再相聚。']];
  const states=[[.64,1,1,0],[.338,1.16,1,1],[1.93,.72,0,0]];
  let at=states[0],stage=0,frame;
  function paint([distance,scale,visibility,light],arrival){
    for(const [person,side] of [[reed,-1],[silk,1]]){
      person.style.transform='translateX('+(distance*100*side)+'%) scale('+scale+') rotate('+(-side*light*3)+'deg)';
      person.style.opacity=visibility;
    }
    ctx.clearRect(0,0,1536,850);
    // The night, overpainted in ink. Two small stars remain after the figures go.
    ctx.globalAlpha=light*.53;
    const veil=ctx.createRadialGradient(768,610,131,768,610,699);
    veil.addColorStop(0,'#06112400');veil.addColorStop(1,'#030915');
    ctx.fillStyle=veil;ctx.fillRect(0,0,1536,850);
    ctx.globalAlpha=light*.72;
    const lightspot=ctx.createRadialGradient(768,528,0,768,528,230);
    lightspot.addColorStop(0,'#ffd3929e');lightspot.addColorStop(1,'#e48e2300');
    ctx.fillStyle=lightspot;ctx.fillRect(538,298,460,460);
    for(const side of [-1,1]){
      const gap=1-visibility, pos=768+side*(103-69*light+155*gap);
      const y=221-47*light+side*(gap*69+8);
      for(let i=0;i<202;i++){
        const t=i/201,q=i*2.399963,d=Math.sin(q)*13.5*Math.sin(t*12);
        const x=pos+side*(54*Math.sin(6*t)+d+112*gap*t);
        ctx.globalAlpha=(1-t)*(.28+.63*light+.44*gap);
        ctx.fillStyle=i%3?'#ffe8b7':'#f3ba77';
        ctx.beginPath();ctx.arc(x,y+t*381+Math.sin(q)*8,.68+.85*Math.abs(Math.cos(q)),0,Math.PI*2);ctx.fill();
      }
      ctx.globalAlpha=.78+light*.2;
      const star=ctx.createRadialGradient(pos,y,0,pos,y,30+light*14);
      star.addColorStop(0,'#fff4cb');star.addColorStop(.15,'#ffdf95a3');star.addColorStop(1,'#ffbe5900');
      ctx.fillStyle=star;ctx.fillRect(pos-46,y-46,92,92);
      ctx.fillStyle='#fff8d8';ctx.beginPath();ctx.arc(pos,y,3+light*2,0,Math.PI*2);ctx.fill();
    }
    if(arrival>0&&arrival<1){
      ctx.globalAlpha=Math.sin(arrival*Math.PI)*.72;
      for(let i=0;i<127;i++){
        const x=arrival*1700-200+160*Math.sin(2.399*i),y=565+Math.cos(i*5)*113+32*Math.sin(x/270+i);
        ctx.fillStyle=i%3?'#ffd8a6':'#fef2d6';
        ctx.beginPath();ctx.ellipse(x,y,1.5+i%6,.87,Math.sin(x/170+i)*.3,0,Math.PI*2);ctx.fill();
      }
    }
    ctx.globalAlpha=1;
  }
  function select(i){
    if(stage===i)return;
    stage=i;cancelAnimationFrame(frame);
    buttons.forEach((button,k)=>button.setAttribute('aria-pressed',String(k===i)));
    lines.forEach((line,k)=>line.textContent=words[i][k]);
    const start=performance.now(),prior=at;
    function move(now){
      const t=reduce.matches?1:Math.max(0,Math.min(1,(now-start)/(i===2?1830:1340)));
      const smooth=(1-Math.cos(t*Math.PI))*.5;
      at=states[i].map((value,k)=>prior[k]+(value-prior[k])*smooth);
      paint(at,t);if(t<1)frame=requestAnimationFrame(move);
    }
    move(start);
  }
  buttons.forEach((button,i)=>button.addEventListener('click',()=>select(i)));
  const art=root.querySelector('.crowd-frame');
  art.style.cursor='pointer';art.addEventListener('click',()=>select((stage+1)%3));
  acts.hidden=false;paint(at,1);
})();

// Two people from the cover, not two player tokens. The selected portrait is
// moved as-is, its companion gradually resolves from the same printing plate.
(() => {
 'use strict';
 const template=document.querySelector('#crowd-reading-template');
 const silk=document.querySelector('.crowd-silk'),reed=document.querySelector('.crowd-reed');
 const links=[...document.querySelectorAll('.crowd-portrait-link')];
 if(!template||!silk||!reed||!window.ManiforldReadingBridge)return;
 const layer=template.content.firstElementChild.cloneNode(true), socket=layer.querySelector('.crowd-reading-portrait'), canvas=layer.querySelector('canvas');
 const c=canvas.getContext('2d');if(!c)return;
 const image=new Image();
 const currentScript=[...document.scripts].find(s=>/beijing-de-renmen\.js/.test(s.src));
 if(currentScript)image.src=new URL('renmen-two.webp',currentScript.src).href;
 const names=['under-one-night','meeting','the-stage','parting','four-facets','one-trace'];
 const {sin,cos,PI,pow}=Math,T=PI*2,clamp=x=>Math.max(0,Math.min(1,x));
 const ease=t=>t*t*(3-2*t),aMix=(a,b,t)=>a+(b-a)*t;
 let px=1;
 let state={dark:true,mode:0,local:0};
 let seed=1810;
 const random=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);
 const grit=Array.from({length:615},()=>[random(),random(),random(),random(),random()]);
 const scatter=(x,y,r,a,rgb)=>{
   c.fillStyle='rgba('+rgb+','+clamp(a)+')';c.beginPath();c.ellipse(x,y,r,.48*r,0,0,T);c.fill();
 };
 function skyline(w,h,y,alpha) {
   const fade=c.createLinearGradient(0,y-125,0,y+146);
   fade.addColorStop(0,'transparent'); fade.addColorStop(.38,'rgba(72,83,87,'+alpha*.22+')');fade.addColorStop(.62,'rgba(86,82,77,'+alpha*.38+')');fade.addColorStop(1,'transparent');
   c.fillStyle=fade;c.fillRect(0,y-125,w,271);
   for(let row=0;row<6;row++){
    const y1=y+19*row, r0=.25+row*.19;
    for(let i=0;i<38;i++){
      const d=grit[(i+53*row)%grit.length],x=(i+d[1]*.65)*w/38,rx=(2.7+d[3]*4)*r0;
      c.fillStyle=state.dark?'rgba(173,149,119,'+alpha*(.054+.047*d[4])+')':'rgba(59,65,66,'+alpha*(.044+.039*d[4])+')';
      c.beginPath();c.ellipse(x,y1,rx,rx*1.19,(d[0]-.5)*.22,0,T);c.fill();
      c.beginPath();c.moveTo(x-.3*rx,y1);c.quadraticCurveTo(x-rx*1.8,y1+rx,x-rx*1.8,y1+4*rx);
      c.lineTo(x+1.8*rx,y1+4*rx);c.quadraticCurveTo(x+rx*1.72,y1+rx,x+rx*.3,y1);c.fill();
    }
   }
 }
 function draw(m){
   const {w,h,x,y,scale,chapter,local,total,travel,phase,sy,event,layout,object}=m;
   c.setTransform(px,0,0,px,0,0);c.clearRect(0,0,w,h);
   state={dark:chapter!==4,mode:chapter,local};
   const posed=phase!=='passage', deep=state.dark;
   const col=deep?'234,191,131':'96,106,102', pale=deep?'223,202,168':'107,116,107';
   const tight=chapter===1?1-ease(local*.57):0;
   const depart=chapter===3?ease(local):chapter>=4?1:0;
   const dissolve=chapter===3?ease(clamp((local-.27)/.76)):chapter>3?1:0;
   const opacity=phase==='passage'?1:chapter===1?.53:chapter===3?.45*(1-dissolve):chapter>=4?.05*(1-total):.42;
   const personW=scale, personH=scale*1.25,dir=object.classList.contains('crowd-reed')?-1:1;
   socket.style.cssText='position:absolute;left:'+x+'px;top:'+y+'px;width:'+personW+'px;height:'+personH+'px;transform:translate(-50%,-50%);opacity:'+opacity+';';
   if(!posed){
     for(let i=0;i<47;i++){
       const r=grit[i],n=ease(travel);
       scatter(x+(r[0]-.5)*(38+n*scale),y+(r[1]-.56)*n*105,r[2]*1.3+.55,n*r[3]*.72,col);
     }
     return;
   }
   // Six scenes progressively lower the foreground until even the outline is
   // part of the night. Three different perspectives, not separate slides.
   const middle=layout.bounds[chapter], width=middle.pr-middle.px;
   const bgY=y+personH*.35;
   if(chapter===0||chapter===1||chapter===4)skyline(w,h,bgY,chapter===1?.83:.67);
   if(chapter===2 || chapter===4 || chapter===5){
     for(let j=0;j<9;j++){
       const R=(w<520?54:85)+j*(w<520?9:14), a=chapter===2?.35:.18;
       c.strokeStyle='rgba('+pale+','+a*(.2+.77*j/9)+')';c.lineWidth=.61;c.beginPath();
       if(chapter===2){c.ellipse(x+17,y,R,R*.57,-.21,T*.06,T*.935);}
       else{
         const v=(j%2===0?-1:1),Q=chapter===5?.57:.88;
         c.moveTo(x-R*Q,y+v*R*.43);c.quadraticCurveTo(x+v*R*.2,y+R*.56,x+R*Q,y-v*R*.23);
       }
       c.stroke();
     }
   }
   if(chapter===3){ // floating raft and a wake that bends away from both people
     const almost=1-ease(local),sz=(w<560?101:157)*(1+.23*local);
     const yy=bgY+20, xx=x-dir*15;
     c.beginPath();c.moveTo(xx-sz*.59,yy);c.quadraticCurveTo(xx+sz*.05,yy+12,xx+sz*.67,yy-4);
     c.quadraticCurveTo(xx+sz*.39,yy+20,xx-sz*.33,yy+15);c.closePath();
     c.fillStyle='rgba(184,144,110,'+(.3*almost+.09)+')';c.fill();
     for(let j=0;j<7;j++){
       const z=j/7; c.beginPath();c.moveTo(xx-sz*.52-z*31,yy+z*8);
       c.bezierCurveTo(xx-sz*.21,yy+z*20,xx+sz*.13,yy+z*26,xx+sz*.62+z*37,yy+z*13);
       c.strokeStyle='rgba('+pale+','+(.084+almost*.13)*(1-z)+')';c.lineWidth=.67;c.stroke();
     }
   }
   const companionGap=personW*(chapter===1?aMix(.86,.46,tight):chapter===3?.99+depart*2.04:1.2);
   const companion=chapter===1?.57:chapter===3?.4*(1-dissolve):chapter===0?.24:0;
   if(companion>.03&&image.complete&&image.naturalWidth>0){
      // Original craft-side illustration uses a two-up transparent WebP.
      const ix=image.naturalWidth*(dir===1?0:.5),iw=image.naturalWidth*.5,ih=image.naturalHeight;
      c.globalAlpha=companion;c.drawImage(image,ix,0,iw,ih,x-dir*companionGap-personW*.5,y-personH*.5+8,personW,personH);c.globalAlpha=1;
   }
   const space=Math.min(w*.43,width*.75)+(chapter===3?90*depart:0);
   for(let i=0;i<grit.length;i++){
    const [a,b,k,d,e]=grit[i],r=.45+k*(chapter===1?1.45:1.1);
    const sx=x+(a-.5)*space*2+sin(b*T*1.64+total*T)*d*35,sy=y+(b-.5)*(144+personH*.77)+sin(a*T*1.29+local)*18;
    scatter(sx,sy,r,d*(chapter===5?.17:.28)+(chapter===3?dissolve*.14:0),i%5===0?pale:col);
    if(i%37===0&&chapter<=1){
      c.strokeStyle='rgba('+col+','+d*.21+')';c.lineWidth=.55;
      c.beginPath(); c.ellipse(sx,sy,2+k*4,2+k*4,0,T*.03,T*.78);c.stroke();
    }
   }
 }
 ManiforldReadingBridge({
  layer,socket,origin:links[1],object:silk,links,axis:.50,sag:43,
  choose(link){return link.matches('.crowd-portrait-reed')?reed:silk;},
  resize(w,h,ratio){px=ratio;},
  carried(o){o.dataset.readingPortrait='yes';},
  restored(o){delete o.dataset.readingPortrait;},
  state({w,h,ruler,chapter,local,chapterBox}){
    const cx=chapterBox.cx;
    const side=(chapter%2===0?-.16:.16);
    const width=chapterBox.pr-chapterBox.px;
    const wave=sin(local*T*.66+chapter*.85)*width*.11;
    const x=Math.max(w*.15,Math.min(w*.85,cx+side*width+wave));
    return {beat:names[chapter],x,y:ruler+Math.cos(local*T*.34+chapter)*h*.073,
      scale:(w<550?Math.max(94,w*.237):Math.min(width*.31,215))*(chapter>=4?.83:1)*(.77+local*.290)};
  },
  paint:draw
 });
})();
