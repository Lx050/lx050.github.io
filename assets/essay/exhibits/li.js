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


// Five original brush outlines write the article, not a looping slide on top.
(() => {
  'use strict';
  const exhibit=document.querySelector('.exhibit-li'), template=document.querySelector('#li-reading-template');
  if(!exhibit||!template||!window.ManiforldReadingBridge)return;
  const ink=exhibit.querySelector('.li-ink-object'), anchor=exhibit.querySelector('.li-ink-link');
  const originalSvg=exhibit.querySelector('.li-impression svg'), strokes=[...ink.children];
  const guide=exhibit.querySelector('.li-guide');guide.hidden=false;
  const plate=template.content.firstElementChild.cloneNode(true);
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('viewBox','0 0 880 644');
  svg.setAttribute('class','li-reading-ink');
  svg.setAttribute('focusable','false');
  plate.appendChild(svg);
  const stages=['the-first-mark','holding-the-word','upright-in-solitude','three-pauses','standing-in-truth'];
  const each=[
    [[82,51,-13,1.65],[-487,170,13,1.3],[-395,427,-16,1.6],[390,311,55,1.47],[484,328,-30,1.38]],
    [[-137,-81,-12,1.1],[0,49,-10,1.39],[-282,155,13,1.13],[318,292,34,1.16],[460,220,-18,1.08]],
    [[-122,8,13,1.06],[-74,-51,-3,1.09],[26,8,11,1.7],[189,212,22,1.18],[397,221,-26,1.02]],
    [[17,12,-4,1],[-30,18,5,1],[-39,30,-5,1.1],[-16,-26,10,1.41],[217,228,-29,1.17]],
    [[0,0,0,1],[0,0,0,1],[0,0,0,1],[0,0,0,1],[0,0,0,1]],
  ];
  const names=['paper','ink','paper','mist','temple'];
  const shadowColor=['#746351','#b8a584','#776651','#62776e','#77513e'];
  function reset(){
    for(const s of strokes){s.removeAttribute('transform');s.style.removeProperty('opacity');}
    ink.removeAttribute('opacity');ink.setAttribute('fill','url(#li-wash)');ink.setAttribute('filter','url(#li-bristles)');
  }
  function cubic(t){return t*t*(3-2*t);}
  const cut=x=>Math.min(1,Math.max(0,x)), mix=(a,b,t)=>a+(b-a)*t;
  ManiforldReadingBridge({
    layer:plate,socket:svg,origin:originalSvg,object:ink,links:[anchor],axis:.475,sag:-38,
    restored:reset,
    carried(){ink.removeAttribute('filter');},
    state({w,h,ruler,chapter,local,chapterBox}){
      const wide=chapterBox.pr-chapterBox.px;
      const sway=(chapter===0?.08:chapter===1?.13:chapter===2?-.14:chapter===3?.1:0);
      const x=chapterBox.cx+wide*(sway+Math.sin(local*2.4+chapter)*.078);
      return {beat:stages[chapter],x,y:ruler+(chapter===4?(1-local)*h*.13:h*.085*Math.sin(chapter+.26)),
        scale:Math.min(w*1.70, Math.max(450,wide*1.25))*(chapter===4?mix(1.22,.79,cubic(local)):1.21)};
    },
    paint({x,y,scale,w,h,chapter,local,phase,travel,object}){
      if(phase==='passage'){
        // Origin uses its actual SVG viewBox. The fixed stage is moved before
        // the ink separates, so its first frame is identical to the exhibit.
        svg.style.cssText='position:absolute;pointer-events:none;left:'+x+'px;top:'+y+'px;width:'+scale+'px;height:'+scale*.73182+'px;transform:translate(-50%,-50%);overflow:visible;';
        ink.setAttribute('fill','url(#li-wash)');ink.setAttribute('filter','url(#li-bristles)');
        ink.setAttribute('opacity','1');
        for(const s of strokes){s.removeAttribute('transform');s.style.removeProperty('opacity');}
        return;
      }
      const pulse=cubic(cut((local-.07)/.68)), prev=chapter===0?each[0]:each[chapter-1];
      svg.style.cssText='position:absolute;pointer-events:none;left:'+x+'px;top:'+y+'px;width:'+scale+'px;height:'+scale*.73182+'px;transform:translate(-50%,-50%);overflow:visible;';
      ink.setAttribute('fill',shadowColor[chapter]);ink.setAttribute('filter','url(#li-bristles)');
      ink.setAttribute('opacity',String(chapter===1?.31:chapter===4?.42:.37));
      for(let i=0;i<5;i++){
         const [dx,dy,r,s]=prev[i].map((v,j)=>mix(v,each[chapter][i][j],pulse));
         const hull=strokes[i], sub=chapter===0?cubic(local):1;
         const ox=[435,444,349,526,447][i],oy=[96,201,353,342,497][i];
         const drift=(i!==chapter&&chapter<4?Math.sin(local*4.2+i)*11:0);
         hull.setAttribute('transform','translate('+(dx*sub+drift)+' '+(dy*sub)+') rotate('+(r*sub)+' '+ox+' '+oy+') translate('+ox+' '+oy+') scale('+mix(1,s,sub)+') translate('+(-ox)+' '+(-oy)+')');
         hull.style.opacity=String(chapter===4?mix(i===4?.61:.8,.91,pulse):i===chapter?.94:mix(.89,i<chapter?.35:.18,sub));
      }
    }
  });
})();
