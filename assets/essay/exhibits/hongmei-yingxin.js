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

// Scroll-driven reading plate. Its only inputs are the actual layout and scroll
// position: reversing the scroll, navigating by anchors, or restoring a page
// never relies on elapsed animation time.
(() => {
  'use strict';
  const root = document.body;
  if (root.dataset.essay !== 'hongmei-yingxin') return;
  const main = root.querySelector('main');
  const template = root.querySelector('#mei-scroll-template');
  if (!main || !template) return;

  const nav = root.querySelector('.chapter-nav');
  const sections = [...main.querySelectorAll('.chapter')];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const art = template.content.firstElementChild.cloneNode(true);
  const get = name => art.querySelector('.mei-journey-' + name);
  const thread = art.querySelector('.mei-route-thread');
  const grain = art.querySelector('.mei-route-grain');
  const reach = art.querySelector('.mei-river-reach');
  const mask = get('mask');
  const boat = get('boat'), wake = get('wake'), petal = get('petal'), ripples = get('ripples');
  const prints = [...get('prints').children];

  const cap = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  const normalise = (v, a, b) => cap((v - a)/(b - a), 0, 1);
  const mix = (a, b, t) => a + (b-a)*t;
  const ease = t => t*t*(3-2*t);
  const pt = (x, y) => ({x,y});
  const pointMix = (a,b,t) => pt(mix(a.x,b.x,t), mix(a.y,b.y,t));
  const f = x => Math.round(x*100)/100;
  const transform = (el,x,y,scale=1,angle=0) => el.setAttribute(
    'transform','translate('+f(x)+' '+f(y)+') rotate('+f(angle)+') scale('+f(scale)+')');
  let frame=0, dirty=true, geometry, threshold;
  main.appendChild(art);

  function build() {
    dirty=false;
    const b=main.getBoundingClientRect(), w=b.width, h=b.height;
    if(w<240||h<100) return;
    const box = e => {
      const q=e.getBoundingClientRect();
      return {top:q.top-b.top, bottom:q.bottom-b.top, left:q.left-b.left, right:q.right-b.left, height:q.height, width:q.width};
    };
    const list = sections.map(e => ({
      el:e,
      ...box(e),
      h:box(e.querySelector('.chapter-heading')),
      p:[...e.querySelectorAll('.pass-text p')].map(box),
      fig:e.querySelector('.panel-art') ? box(e.querySelector('.panel-art')) : null
    }));
    const flat = list.flatMap(s=>s.p);
    const minLeft = Math.min(...flat.map(p=>p.left));
    const maxRight = Math.max(...flat.map(p=>p.right));
    const plum = list[2], last = list[3];
    const wide = w>960;
    const left = minLeft - (wide?37:Math.min(24,minLeft*.52));
    const right = maxRight + (wide?Math.min(36.5,(w-maxRight)*.57):Math.min(23,(w-maxRight)*.54));
    const lane = side => side < 0 ? left : right;
    const gap = (p,q) => (p.bottom+q.top)/2;
    const beachY = h-parseFloat(getComputedStyle(last.el,'::after').height);
    const beachEnd = h;
    const beachHeight = beachEnd-beachY;
    const riverAt = beachY+.47*beachHeight;
    const sinkAt = beachY+.665*beachHeight;
    const sinkX = w*.53;
    // The document can be shorter than the physical river on tall windows.
    // Align the last reachable scroll position with the end of the story.
    const header=nav ? nav.offsetHeight : 0;
    const reader=header+(innerHeight-header)*.31;
    const endAvailable = document.documentElement.scrollHeight-innerHeight - (b.top+window.scrollY)+reader;
    const finishScroll = Math.min(beachY+.82*beachHeight,endAvailable-2);
    const riverRun=cap(finishScroll-riverAt,155,Math.max(155,beachHeight*.37));
    const riverStart=finishScroll-riverRun;
    // Places used by milestone prints are real whitespace, not an absolute
    // estimate or spans injected amongst author text.
    const firstGap = gap(...list[0].p);
    const secondGap=gap(...list[1].p);
    const thirdGap=gap(...plum.p);
    const margins=list.map(s=>Math.min(30,(s.h.top-s.top)*.56));

    // Each straight lane is entirely to the left/right of all its paragraphs.
    // Switches are short cubic curves inside measured title/paragraph clearances.
    // Keeping the interpolation inside the endpoints' convex hull preserves
    // their clearance even at small widths or enlarged line heights.
    let path=[], d='';
    const begin = (x,y) => { path.push(pt(x,y)); d='M'+f(x)+','+f(y); };
    function curve(target, b, c) {
      const a=path.at(-1);
      const length=target.y-a.y;
      if(length<=.01)return;
      const steps=Math.max(4,Math.ceil(Math.hypot(target.x-a.x,length)/4));
      d+=' C'+f(b.x)+','+f(b.y)+' '+f(c.x)+','+f(c.y)+' '+f(target.x)+','+f(target.y);
      for(let i=1;i<=steps;i++) {
        const u=i/steps;
        path.push(pointMix(pointMix(pointMix(a,b,u),pointMix(b,c,u),u),pointMix(pointMix(b,c,u),pointMix(c,target,u),u),u));
      }
    }
    function add(x,y) {
      const a=path.at(-1), target=pt(x,y), length=target.y-a.y;
      const bend=Math.abs(a.x-target.x)>2 ? Math.min(39,length*.43) : length/3;
      curve(target,pt(a.x,a.y+bend),pt(target.x,target.y-bend));
    }
    function cross(y,to,space) {
      const a=path.at(-1), x=lane(to);
      add(a.x,y-space*.5);
      // Enter by the unobstructed margin; the middle part is almost flat.
      const at=path.at(-1), rise=space*.10;
      const aX=mix(at.x,x,.25),bX=mix(at.x,x,.75);
      curve(pt(aX,y-space*.22),pt(at.x,y-space*.28),pt(mix(at.x,aX,.52),y-space*.22));
      curve(pt(bX,y+space*.22),pt(mix(aX,bX,.43),y-rise),pt(mix(aX,bX,.57),y+rise));
      curve(pt(x,y+space*.5),pt(mix(bX,x,.48),y+space*.22),pt(x,y+space*.28));
    }
    const addStraight = (y,side) => {
      const room=Math.min(5,(w-maxRight)*.07);
      add(lane(side)+ room*Math.sin(y*.054),y);
    };
    const startY=Math.max(14,list[0].top+margins[0]*.62);
    begin(Math.min(w*.652,right-10),startY);
    add(right,list[0].h.top-10);
    let side=1;
    list.forEach((s,i)=>{
      // Desktop chapter labels start level with prose. Move out of their
      // column before entering the chapter, and only when on the inner bank.
      if(i>0 && side<0) {
        cross(s.top+margins[i],1,30);
        side=1;
      }
      // The plum plate already occupies the top of the chapter. Keep the
      // paper at the outer bank until its reading actually begins.
      if(s.fig) addStraight(s.fig.bottom-12,side);
      for(let j=0;j<s.p.length-1;j++){
        const [p,q]=[s.p[j],s.p[j+1]];
        addStraight(p.bottom-22,side);
        cross(gap(p,q),-side,Math.max(10,Math.min(30,q.top-p.bottom-38)));
        side=-side;
      }
      addStraight(s.p.at(-1).bottom+(i===3?19:18),side);
    });
    // A dry seam gets the reader from the last line to the edge of the
    // water; the rippled reach is measured separately from its scroll input.
    const entryX=mix(lane(side),w*.5,.4);
    add(entryX,riverAt);
    const dryD=d;
    const dStart=d.length;
    add(mix(entryX,sinkX,.4),beachY+.57*beachHeight);
    add(sinkX,sinkAt);
    const riverD='M'+f(entryX)+','+f(riverAt)+d.slice(dStart);
    add(sinkX+.005*w,sinkAt+15);

    const queries = [
      [firstGap+18, list[0].p[1]],
      [secondGap+18, list[1].p[1]],
      [thirdGap+18, plum.p[1]]
    ];
    const marks=queries.map(([y,p],i) => {
      // Print lies behind the wake in the same blank band, but off its path.
      const x=mix(p.left,p.right,i===1?.73:.26);
      transform(prints[i],x,y,wide?1:.93,i===2?-8:0);
      return pt(x,y);
    });

    art.setAttribute('viewBox','0 0 '+f(w)+' '+f(h));
    mask.setAttribute('width',f(w)); mask.setAttribute('height',f(h));
    thread.setAttribute('d',dryD); grain.setAttribute('d',dryD);
    reach.setAttribute('d',riverD);
    reach.setAttribute('pathLength','1'); reach.setAttribute('stroke-dasharray','1');
    geometry={w,h,path,list,startY,marks,beachY,sinkX,sinkAt,riverAt,riverStart,finishScroll};
    threshold=nav ? nav.offsetHeight : 0;
  }

  function atY(y) {
    const path=geometry.path;
    if(y<=path[0].y)return path[0];
    if(y>=path.at(-1).y)return path.at(-1);
    let l=0,r=path.length-1;
    while(r-l>1){
      const m=(l+r)>>1;
      if(path[m].y<y)l=m;else r=m;
    }
    return pointMix(path[l],path[r], normalise(y,path[l].y,path[r].y));
  }

  function paint(){
    frame=0;
    if (reduce.matches || root.classList.contains('text-only') || !root.classList.contains('mei-is-drifting')) {
      art.dataset.phase='hidden';
      return;
    }
    if(dirty)build();
    if(!geometry) return;
    const {w,list,startY,marks,beachY,sinkX,sinkAt,riverAt,riverStart,finishScroll}=geometry;
    const top=main.getBoundingClientRect().top;
    // Deliberately follow the upper third, rather than stealing the centre of
    // whatever sentence the reader is currently looking at.
    const ruler=threshold+(innerHeight-threshold)*.31;
    const readY=ruler-top;
    const launch=normalise(readY,startY-5,startY+55);
    const arrival=normalise(readY,riverStart,finishScroll);
    const isWater=readY>=riverStart;
    const sink=normalise(arrival,.54,1);
    // The last several scroll steps make the boat recede into the water,
    // not fall straight through its projection at the horizon.
    const y = isWater ? mix(riverAt,sinkAt,ease(arrival))
      : readY < beachY ? readY : mix(beachY,riverAt,normalise(readY,beachY,riverStart));
    const p=atY(y), q=atY(y+13), r=atY(y-13);
    const ratio = Math.abs(q.x-r.x)/Math.max(7,q.y-r.y);
    const cruising = w<=345?.147:w<=700?.17:w<=960?.181:.27;
    const preTurn = cap(Math.atan2(q.x-r.x,Math.max(7,q.y-r.y))*8.9,-14,14);
    const graphicWidth=185;
    const wideScale=cruising + normalise(ratio,3,12)*.045; 
    const haloWidth = isWater ? wideScale : Math.min(wideScale,(Math.min(p.x,w-p.x)-3)/(graphicWidth*.6));
    const bodyScale=(isWater?Math.max(.31,cruising):haloWidth) * mix(1,.24,ease(sink));
    const bankTurn=preTurn*(1-arrival);
    wake.style.opacity=String(isWater?.80:.26+.19*normalise(ratio,1,9));
    reach.setAttribute('visibility',isWater&&arrival>0?'visible':'hidden');
    reach.setAttribute('stroke-dashoffset',f(1-normalise(y,riverAt,sinkAt))); 
    reach.style.opacity=String(mix(.53,.21,normalise(arrival,.51,1)));
    const phase=readY<startY-5 ? 'hidden' : arrival>=1 ? 'arrived' : isWater ? 'river' : 'drifting';
    const chapter=list.filter(s=> readY>=s.top).length;
    art.dataset.phase=phase;art.dataset.chapter=String(chapter);
    const lastPrint=marks.reduce((last,m,i)=>readY>=m.y?i:last,-1);
    art.dataset.milestone=phase==='arrived'?'washed-away':isWater?'river-mouth':(['first-beat','wooden-doll','plum-petal'][lastPrint]||'launch');
    transform(boat,p.x,p.y,bodyScale,bankTurn);
    boat.style.opacity=String(ease(launch)*(1-ease(sink)));
    const lit=normalise(readY-marks[2].y,-60,35)*(1-normalise(readY-marks[2].y,95,144));
    transform(petal,p.x+(w<=700?11:22),p.y+14+5*Math.sin(readY*.036),.59,readY*.59);
    petal.setAttribute('opacity',f(lit*.91));
    // Two small rubbings light briefly; the toy keeps its place.
    prints.forEach((el,i)=> {
      const near=1-normalise(Math.abs(readY-marks[i].y),16,170);
      el.style.opacity=String(.47+.41*near);
    });
    const wave=ease(normalise(arrival,.26,1));
    transform(ripples,sinkX,sinkAt+2,.65+wave*1.15);
    ripples.style.opacity=String(wave*(1-.67*wave));
  }
  function update(rebuild=false) {
    if (rebuild) dirty=true;
    if(!frame)frame=requestAnimationFrame(paint);
  }
  function checkPreference() {
    const enable=!reduce.matches && !root.classList.contains('text-only');
    if (root.classList.contains('mei-is-drifting')!==enable)
      root.classList.toggle('mei-is-drifting',enable);
    update(true);
  }

  addEventListener('scroll',()=>update(),{passive:true});
  for (const name of ['resize','pageshow','hashchange']) addEventListener(name,()=>update(true));
  new MutationObserver(checkPreference).observe(root,{attributes:true,attributeFilter:['class']});
  if ('ResizeObserver' in window) {
    const riverObserver=new ResizeObserver(()=>update(true));
    for (const section of sections) riverObserver.observe(section);
    if (nav) riverObserver.observe(nav);
  }
  reduce.addEventListener('change',checkPreference);
  document.fonts?.ready.then(()=>update(true));
  checkPreference();
})();
