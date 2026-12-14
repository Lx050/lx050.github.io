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


// A moving magnification within the original cell. What is uncovered remains
// as a thin gold trace even after returning the lens to the original scale.
(() => {
  'use strict';
  const root = document.querySelector('.microcosm');
  if(!root) return;
  const field=root.querySelector('.micro-field'), img=field.querySelector('img');
  const ctx=field.querySelector('canvas').getContext('2d');
  const input=root.querySelector('input'), controls=root.querySelector('.micro-controls');
  if(!ctx)return;
  const {sin,cos,PI} = Math, turn=2*PI;
  const cx=953,cy=425, step=2.399963229728653;
  let frontier=0,frame;
  function draw(){
    frame=0;
    const t=Number(input.value)/100;
    frontier=Math.max(t,frontier);
    ctx.clearRect(0,0,1536,850);
    if(frontier<=0)return;
    const radius=77+258*t;
    if(t>0){
      const ratio=1+5*t,source=radius/ratio;
      ctx.save();ctx.beginPath();ctx.arc(cx,cy,radius,0,turn);ctx.clip();
      ctx.drawImage(img,cx-source,cy-source,2*source,2*source,cx-radius,cy-radius,2*radius,2*radius);
      const dye=ctx.createRadialGradient(cx,cy,0,cx,cy,radius);
      dye.addColorStop(0,'rgba(9,42,45,'+t*.72+')');
      dye.addColorStop(.65,'rgba(3,20,23,'+t*.86+')');
      dye.addColorStop(1,'rgba(20,52,54,.56)');
      ctx.fillStyle=dye;ctx.fillRect(cx-radius,cy-radius,radius*2,radius*2);
      // Growth is not a zoom on the bitmap: two crowded membranes pull apart.
      for (let side of [-1,1]){
        const x0=cx+side*radius*t*.443, y0=cy+side*radius*t*.16;
        const R=radius*(.52-.18*t);
        for(let i=0;i<16;i++){
          ctx.beginPath();
          for(let j=0;j<220;j++){
            const a=j*turn/220;
            const rr=R*(1+i*.009+.069*sin(a*3+t*8)+.027*sin(a*13+i*.17)+.017*cos(a*31));
            ctx.lineTo(x0+rr*cos(a),y0+rr*sin(a));
          }
          ctx.closePath();ctx.strokeStyle=i%2?'#e5d299':'#b4f4d0';ctx.lineWidth=.78;
          ctx.globalAlpha=t*(.23+.19*cos(i));ctx.stroke();
        }
        for(let i=0;i<1270;i++){
          const a=i*step+side*t+.083*cos(i*.17),rr=R*(.065+Math.sqrt(i/1270))*(.98+.085*sin(a*3+t*8));
          const d=1+.94*cos(i*4.62);
          ctx.fillStyle=i%4?'#ffdd92':'#b4fbd1';ctx.globalAlpha=t*(.45+.32*sin(i));
          ctx.beginPath();ctx.ellipse(x0+rr*cos(a),y0+rr*sin(a),d+.22,d*.86,a,0,turn);ctx.fill();
        }
        const spark=ctx.createRadialGradient(x0,y0,0,x0,y0,R*.67);
        spark.addColorStop(0,'#fff9c5');spark.addColorStop(.31,'#e6b458a6');spark.addColorStop(1,'#d3761900');
        ctx.fillStyle=spark;ctx.globalAlpha=t;ctx.fillRect(x0-R,y0-R,R*2,R*2);
      }
      ctx.restore();
      ctx.strokeStyle='#ffe8bd99';ctx.lineWidth=1.4;
      ctx.beginPath();ctx.arc(cx,cy,radius,0,turn);ctx.stroke();
    }
    // Irreversibility: the reader's furthest reach becomes an orbit of motes.
    for(let i=0;i<frontier*400;i++){
      const p=i/400,r=89+262*p,q=turn*2.3*p-.6,rr=r+4*cos(i*step);
      ctx.fillStyle=i%6?'#ffe9aa':'#ceffdd';
      ctx.globalAlpha=.34+.29*sin(i*step);
      ctx.beginPath();ctx.arc(cx+cos(q)*rr,cy+sin(q)*rr,.7+1.5*Math.abs(sin(i*step)),0,turn);ctx.fill();
    }
    ctx.globalAlpha=1;
  }
  function update(){
    const value=Number(input.value);
    input.style.setProperty('--scale',value+'%');
    input.setAttribute('aria-valuetext',value===0?(frontier?'回望星河，已见的轨迹仍在':'细胞与星河'):value+'%，'+(value<45?'细胞放大':value<86?'细胞逐渐分开':'两个细胞各自成形'));
    if(!frame)frame=requestAnimationFrame(draw);
  }
  function start(){
    if(!img.naturalWidth||!controls.hidden)return;
    controls.hidden=false;
    input.addEventListener('input',update);
    controls.querySelector('button').addEventListener('click',()=>{input.value='0';update()});
  }
  if(img.complete)start();else img.addEventListener('load',start,{once:true});
})();

// A gold point is retained through each scale rather than resetting the lens.
(() => {
  'use strict';
  const template=document.querySelector('#life-scroll-template'), hero=document.querySelector('.life-seed-link');
  if(!template||!hero||!window.ManiforldReadingBridge)return;
  const layer=template.content.firstElementChild.cloneNode(true), socket=document.createElementNS('http://www.w3.org/2000/svg','svg');
  socket.setAttribute('class','life-seed-carrier');socket.setAttribute('viewBox','-50 -50 100 100');layer.appendChild(socket);
  const canvas=layer.querySelector('canvas'),g=canvas.getContext('2d');
  if(!g)return;
  const motion=document.querySelector('.life-seed-original'), origin=hero.querySelector('svg');
  const metrics={width:0,height:0,ratio:1};
  const names=['division','dream-fiber','time-imprint','parallel-courses','broken-symmetry','living-order','expanding-microcosm'];
  const {sin,cos,sqrt,exp,PI}=Math,T=PI*2;
  const ease=t=>t*t*(3-2*t), cut=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
  const fract=v=>v-Math.floor(v), between=(a,b,t)=>a+(b-a)*t;
  let seed=4951;
  const random=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);
  const dust=Array.from({length:790},()=>[random(),random(),random(),random()]);
  const offsets=[.15,.22,.12,-.08,.11,-.12,.018];
  const acts=[52,87,117,65,86,115,194];

  function fill(rgb,alpha){
    g.fillStyle='rgba('+rgb+','+cut(alpha)+')';
  }
  function stroke(rgb,alpha,weight=.8){
    g.strokeStyle='rgba('+rgb+','+cut(alpha)+')';
    g.lineWidth=weight;
  }
  function point(x,y,r,rgb,a) {
    fill(rgb,a); g.beginPath();g.arc(x,y,Math.max(.13,r),0,T);g.fill();
  }
  function halo(x,y,k,rgba){
    if(k<1)return;
    const gradient=g.createRadialGradient(x,y,0,x,y,k);gradient.addColorStop(0,rgba);gradient.addColorStop(1,'transparent');
    g.fillStyle=gradient;g.fillRect(x-k,y-k,k*2,k*2);
  }
  function trace(n,fn,colour,alpha,weight=1,close=false) {
    let down=false;
    g.beginPath();
    for(let i=0;i<=n;i++){
      const q=fn(i/n);
      if(!q){down=false;continue;}
      if(down)g.lineTo(q[0],q[1]);else {g.moveTo(q[0],q[1]);down=true;}
    }
    if(close)g.closePath();stroke(colour,alpha,weight);g.stroke();
  }
  function petals(cx,cy,r,second,s,palette,a) {
    const cyc=s*.015,bend=.2*s,spores=1+second*7;
    const chart=(q,k)=>1+.10*sin(q*3+cyc)+.053*cos(q*7+bend)+.054*sin(q*15+k*1.81)+.017*cos(q*31-k);
    for(let l=0;l<13;l++){
      trace(160,t=> {
        const q=t*T,k=l*.043,R=r*(.87+k)*chart(q,l);
        return [cx+cos(q)*R,cy+sin(q)*R*.81];
      },l%4===2?palette.gold:palette.ink,a*(.11+.22*(l%3)/2),.61,true);
    }
    for(let j=0;j<380;j++){
      const [t,k,v,z]=dust[j],q=t*T,R=r*chart(q,j*.023)*(.24+.75*sqrt(k));
      const x=cx+cos(q)*R,y=cy+sin(q)*R*.81;
      point(x,y,.35+v*1.15,j%7===1?palette.gold:palette.ink,a*z*.76);
      if(j%24===0)trace(5,t0=>[x+t0*spores*cos(q+.35),y+t0*spores*sin(q-.18)],palette.ink,a*k*.43,.67);
    }
  }
  function render(ch,x,y,R,t,alpha,dark,palette){
    const phi=t*PI,spread=cut((t-.17)*1.65),colour=palette.ink,gold=palette.gold;
    if(ch===0||ch===1||ch===6) {
      const d=spread*R*.54, height=spread*R*.28;
      const bend=ch===1?-1:1, rg=ch===6?R*(.77+t*.61):R*(1-spread*.26);
      halo(x,y,rg*.91,dark?'#d1ac6d1e':'#8266470d');
      petals(x-d,y-height*bend,rg,.15,t*100,palette,alpha*(1-(ch===1?t*.55:0)));
      if(spread>.04)petals(x+d,y+height*bend,rg*.87,.31,t*85+91,palette,alpha*spread*.84);
    }
    if(ch===1||ch===2||ch===3||ch===4||ch===5){
      const open=ch===1?.87:ch===2?2.43:ch===3?1.3:ch===4?1.15:1.86;
      for(let j=0;j<35;j++) {
        const a=j*.173,k=j%3;
        trace(145,u=>{
          if(ch===1&&fract(u*11+j*.93)<.21)return null;
          const angle=open*u*T+a+t*.73, radius=R*(.07+.63*u+.28*u*u+((j%5)-2)*.023);
          const wave=sin(u*(11+k*2)+t*3+a), shift=ch===4?1+.26*wave:1;
          const p=ch===3?(k===0?-1:1):1;
          return [x+cos(p*angle)*radius*shift+(ch===3?u*.79*R*(k===0?-1:1):0),
                  y+sin(angle)*radius*(.33+.38*u)+wave*R*(ch===1?.18:.044)*(k===0?-1:1)];
        },k===0?gold:colour,alpha*(ch===1?.13:.13+j%4*.044),.76);
      }
      for(let i=0;i<dust.length;i++){
        const [t0,u,v,k]=dust[i],a=open*t0*T+t*.63+k*.37;
        const d=R*(.09+t0*.95)+R*(u-.5)*.16;
        const x0=x+cos(a)*d*(1+(ch===4?.34*sin(a*3+t):0)),y0=y+sin(a)*d*(.28+t0*.51)+(v-.5)*R*.24;
        const tint=i%7===1?gold:colour;
        point(x0,y0,.38+k*1.45,tint,alpha*v*(.22+.32*u));
      }
    }
    if(ch===2||ch===4||ch===5){ // events persist on an orbit or at branch nodes
      for(let j=0;j<7;j++){
        const tt=j/7,ang=tt*T*1.7+.42*t,R0=R*(.35+.63*tt);
        const x0=x+R0*cos(ang),y0=y+R0*.66*sin(ang);
        halo(x0,y0,8+j,dark?'#f7d4a733':'#9356401a');
        point(x0,y0,1.27+j*.39,gold,alpha*.45);
        if(ch!==2) for(let k=0;k<4;k++){
          const a=ang+(k-1.5)*.71,r=R*.19+k*1.3;
          trace(9,q=>[x0+cos(a+.5*q)*r*q,y0+sin(a+.5*q)*r*q],colour,alpha*.31,.8);
          point(x0+cos(a+.5)*r,y0+sin(a+.5)*r,1.9,colour,alpha*.58);
        }
      }
    }
  }
  ManiforldReadingBridge({
    layer,socket,origin,object:motion,links:[hero],landingRatio:.32,axis:.51,sag:-34,
    restored(){motion.style.opacity='1';},
    resize(w,h,ratio){Object.assign(metrics,{w,h,ratio});},
    state({w,h,ruler,chapter,local,chapterBox}){
      const span=chapterBox.pr-chapterBox.px;
      const wiggle=sin(local*T*.77+chapter*1.21);
      const x=cut(chapterBox.cx + span*(offsets[chapter]+wiggle*.17),w*.16,w*.83);
      return {beat:names[chapter],x,y:cut(ruler+sin(local*PI+.2)*h*.09,h*.29,h*.68),
        scale:(w<550?.77:1.133)*(chapter===6?92:68)*(1+local*.22)};
    },
    paint(data){
      const {w,h,travel,event,phase,chapter,local,total,layout,x,y,scale}=data,d=metrics.ratio;
      g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,w,h);
      const dark=[0,1,2,6].includes(chapter);
      const palette=dark?{gold:'226,193,116',ink:'152,205,190'}:{gold:'139,101,62',ink:'75,108,88'};
      socket.style.cssText='position:absolute;left:'+x+'px;top:'+y+'px;width:'+scale+'px;height:'+scale+'px;transform:translate(-50%,-50%);z-index:2;';
      data.object.style.opacity=String(phase==='passage'?1:.71+local*.16);
      socket.style.filter=phase==='passage'?'none':dark?'brightness(.77) saturate(.89)':'sepia(.63) brightness(.92)';
      if(phase==='passage'){
        const trail=ease(travel)*.54;
        for(let i=0;i<5;i++){
          const t=i/5;trace(66,k=>[x+Math.cos(k*T*1.3+t*5)*scale*k*.76,y+Math.sin(k*T*1.3+t*5)*scale*k*.51],
            palette.gold,trail*(1-t)*.44,.81);
        }
        return;
      }
      const size=(w<520?.88:1.31)*(acts[chapter]+48+local*50);
      g.save();
      g.beginPath();
      for (const b of layout.bounds) if(b.end>data.sy&&b.start<data.sy+h){
        g.rect(0,Math.max(0,b.start-data.sy),w,Math.max(0,Math.min(h,b.end-data.sy)-Math.max(0,b.start-data.sy)));
      }
      g.clip();
      const f=.71+(dark?.28:0);
      render(chapter,x,y,size,local,f,dark,palette);
      if(chapter===6) {
        const extent=18+size*1.34*total;
        for(let i=0;i<6;i++)
          trace(130,k=>[x+cos(k*T)*extent*(1+i*.032),y+sin(k*T)*extent*(.67+i*.04)],palette.ink,.11+(i%2)*.038,.7);
      }
      g.restore();
    }
  });
})();
