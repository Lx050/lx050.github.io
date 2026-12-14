// An anamorphic monogram. Each sample always keeps its 3-D coordinates.
// Only the viewing transform changes; seen straight on, the ribbons spell Lx.
(() => {
  const work = document.querySelector('.exhibit-lx');
  if (!work) return;
  const canvas = work.querySelector('canvas');
  const ctx = canvas.getContext?.('2d');
  if (!ctx) return;
  const control = work.querySelector('.lx-control');
  const slider = control.querySelector('input');
  const face = control.querySelector('button');
  const caption = work.querySelectorAll('.lx-verse span');
  const fallback = work.querySelector('.lx-flat');
  const reduced = window.matchMedia('(prefers-reduced-motion:reduce)');
  const {sin, cos, PI} = Math;
  const mix = (a,b,t) => a + (b-a)*t;
  const rgb = (p,q,t) => p.map((e,i) => mix(e,q[i],t));
  const ink = col => 'rgb(' + col.map(e => Math.round(Math.max(0,Math.min(255,e)))).join(',') + ')';

  // Successive cubic pieces: x, y, depth and the radius of the twisted selvedge.
  const filaments = [
    [[145,82,-39,1], [245,77,103,17], [322,56,163,12], [333,67,105,7],
      [354,80,32,8], [288,94,-37,19], [279,139,-154,46],
      [256,218,-347,58], [157,469,259,37], [206,478,26,29],
      [242,484,-130,27], [389,475,-295,24], [423,444,-164,33],
      [447,417,-74,24], [452,384,60,16], [460,354,93,1]],
    [[497,269,-35,1], [548,210,286,19], [589,207,312,52], [634,307,158,43],
      [696,420,-79,59], [728,574,-329,30], [816,419,-118,2]],
    [[476,452,190,3], [531,565,-60,46], [613,397,-282,27], [682,331,-94,19],
      [742,256,83,28], [798,179,250,44], [855,264,41,4]]
  ];
  const bases = [[245,207,133],[120,199,199],[223,129,86]];
  const mesh = [];
  const n = 26;
  function point(i,u) {
    const samples = filaments[i];
    const s = Math.min((samples.length-1)/3-.0000001, Math.max(0,u*(samples.length-1)/3));
    const offset = Math.floor(s)*3;
    const t = s - Math.floor(s), v = 1-t;
    return samples[offset].map((x,j) => x*v*v*v + 3*samples[offset+1][j]*t*v*v
      + 3*samples[offset+2][j]*t*t*v + samples[offset+3][j]*t*t*t);
  }
  for (let i=0; i<filaments.length; i++) {
    const spans = i===0?174:95;
    let prev;
    for (let j=0;j<=spans;j++) {
      const u=j/spans;
      const [x,y,z,w] = point(i,u);
      const a=point(i,u-.001), b=point(i,u+.001);
      const normal=Math.atan2(b[1]-a[1],b[0]-a[0])+PI/2;
      const twist=sin(u*PI*(i?3:4.6)+i*1.3);
      const ribs=[];
      for(let k=0;k<=n;k++) {
        const t=2*k/n-1;
        const dx=w*(t*(1-.19*twist*twist));
        ribs.push([x-500+dx*cos(normal),y-300+dx*sin(normal),z+w*(1.42*twist*t+.27*sin(PI*t))]);
      }
      if(prev)mesh.push({a:prev,b:ribs,i,u,j,z});
      prev=ribs;
    }
  }
  const ratio = Math.max(1, Math.min(2,window.devicePixelRatio||1));
  canvas.width = 1000 * ratio;
  canvas.height = 600 * ratio;
  ctx.scale(ratio,ratio);
  ctx.lineJoin='round';

  function draw(angle) {
    const rad=angle*PI/180, cs=cos(rad), sn=sin(rad), tilt=.35*sn, roll=-.17*sn;
    let left=Infinity,right=-Infinity,top=Infinity,base=-Infinity;
    const project = ([x,y,z]) => {
      const X=x*cs+z*sn, depth=-x*sn+z*cs;
      const Y=y*cos(tilt)-depth*sin(tilt);
      const P=X*cos(roll)-Y*sin(roll), Q=X*sin(roll)+Y*cos(roll);
      left=Math.min(left,P);right=Math.max(right,P);
      top=Math.min(top,Q);base=Math.max(base,Q);
      return [P,Q,depth*cos(tilt)+y*sin(tilt)];
    };
    const faces=[];
    let end, last;
    for (const segment of mesh) {
      const from=last===segment.a?end:segment.a.map(project);
      const to=segment.b.map(project);
      const z=(from[n/2][2]+to[n/2][2])/2;
      faces.push({from,to,z,i:segment.i,u:segment.u,j:segment.j});
      last=segment.b; end=to;
    }
    faces.sort((a,b)=>a.z-b.z);
    const scale=Math.min(800/(right-left),474/(base-top));
    ctx.clearRect(0,0,1000,600);
    ctx.save();
    ctx.translate(500,300);
    ctx.scale(scale,scale);
    ctx.translate(-(left+right)/2,-(top+base)/2);
    for (const {from:a,to:b,z,i,u,j} of faces) {
      const color=rgb(bases[i],bases[(i+1)%3],.5+.48*sin(5.2*u+sn+i*1.72));
      const depth=.72+z/1430;
      const satin=.32+.61*Math.pow(cos(4.1*u+sn+i),2);
      const paper=rgb([16,24,23],color,.42*satin*depth);
      ctx.beginPath();
      ctx.moveTo(...a[0]);
      for (let k=2;k<=n;k+=2)ctx.lineTo(...a[k]);
      for (let k=n;k>=0;k-=2)ctx.lineTo(...b[k]);
      ctx.closePath();
      ctx.fillStyle=ctx.strokeStyle=ink(paper);
      ctx.lineWidth=.94;
      ctx.fill();ctx.stroke();
      const shine=ink(rgb(paper,color,.92));
      const shade=ink(rgb(paper,color,.44));
      const white=ink(rgb(color,[255,245,212],.75));
      // Lines ride the surface; a second, crosswise engraving reveals its folds.
      for(let band=0;band<3;band++) {
        ctx.beginPath();
        for(let k=0;k<=n;k++) {
          const thread = k===0||k===n ? 2 :
            (Math.cos(k/n*PI*2.14+u*9.83+i*3.2+sn)>.21?1:0);
          if(thread!==band)continue;
          ctx.moveTo(...a[k]);
          ctx.lineTo(...b[k]);
        }
        ctx.lineWidth=band===2?1.73:1.14;
        ctx.lineCap='round';
        ctx.strokeStyle=[shade,shine,white][band];
        ctx.stroke();
      }
      if(j%4===0){
        ctx.beginPath();
        ctx.moveTo(...b[0]);
        for(let k=2;k<=n;k+=2)ctx.lineTo(...b[k]);
        ctx.strokeStyle=shade;
        ctx.lineWidth=.84;
        ctx.stroke();
      }
    }
    ctx.restore();
  }
  let frame=0, lastFace;
  function update(degrees) {
    const aligned=Math.abs(degrees)<=3;
    draw(degrees);
    if(lastFace!==aligned) {
      lastFace=aligned;
      caption[0].textContent=aligned?'定义一类流形，':'看不见，';
      caption[1].textContent=aligned?'叫它 Lx。':'不代表不存在';
      face.textContent=aligned?'侧看':'正看';
    }
    slider.setAttribute('aria-valuetext',degrees===0?'正面':(degrees<0?'向左':'向右')+Math.abs(degrees)+' 度');
  }
  slider.addEventListener('input',()=>{cancelAnimationFrame(frame);update(Number(slider.value));});
  face.addEventListener('click',()=>{
    cancelAnimationFrame(frame);
    const start=Number(slider.value), end=Math.abs(start)<=3?-48:0;
    const began=performance.now();
    function turn(now) {
      const t=reduced.matches?1:Math.min(1,Math.max(0,(now-began)/770));
      slider.value=String(Math.round(mix(start,end,t*t*(3-2*t))));
      update(Number(slider.value));
      if(t<1)frame=requestAnimationFrame(turn);
    }
    turn(began);
  });
  update(Number(slider.value));
  fallback.style.display='none';
  canvas.hidden=false;
  control.hidden=false;
})();
/* A reading projection of the same lattice. It is an illustration, not a mathematical claim. */
(() => {
 const E=document.body, $=(q,d=document)=>d.querySelector(q), all=(q,d=document)=>[...d.querySelectorAll(q)];
 if(E.dataset.essay!=='lx-origin')return;
 const T=$('#weft-tape-ribbon'), cover=$('.cover .art-manifold .ink-art'), chapters=all('main .chapter');
 if(!T||!cover||chapters.length!==3)return;
 const figs=all('figure',T);
 if(figs.length!==3)return;
 const ns='http://www.w3.org/2000/svg', make=(tag,params,p)=>{const o=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(params))o.setAttribute(k,v);p?.append(o);return o};
 const m=Math, sin=m.sin,cos=m.cos, PI=m.PI,tau=2*PI;
 const clamp=(t,a=0,b=1)=>m.max(a,m.min(b,t)), mix=(a,b,t)=>a+(b-a)*t, f=n=>n.toFixed(2);
 const ease=x=>{x=clamp(x);return x*x*(3-2*x);};
 const fade=(x,a,b)=>ease((x-a)/m.max(.0001,b-a));
 let boxes=[],coverbox,navHeight=65,frameId=0,dirty=true,prior=-1,bounds=[];
 const reduced=matchMedia('(prefers-reduced-motion:reduce)');
 const colors=[['#b87651','#e4bd81','#9fbdab'],['#bd8d69','#5c817d','#668b84'],['#f5c884','#c7b989','#81aeaa']];
 const simple=[
   [[123,44],[115,73],[120,115],[114,145],[119,174],[144,189],[187,190],[224,184]],
   [[252,96],[280,117],[303,148],[323,175],[344,201]],
   [[350,92],[319,121],[302,148],[271,178],[246,200]]
 ];
 const line=(P,k=1)=>P.filter((_,i)=>!(i%k)).map(([x,y],i)=>(i?'L':'M')+f(x)+' '+f(y)).join('');
 const phaseN=3, rows=9, count=52;
 const interp=(list,s)=>{
  s=clamp(s)*(list.length-1);const i=m.min(list.length-2,m.floor(s)),t=s-i;
  return [mix(list[i][0],list[i+1][0],t),mix(list[i][1],list[i+1][1],t)];
 };
 function sampleCore(i,t){
  const of=i*1.91+t*tau, k=tau*t;
  const x=225+(127+25*cos(3*k+i*.7))*cos(of);
  const y=139+(76+19*sin(i+k*2))*sin(of);
  const z=46*sin(of*1.71+i*.88)+30*cos(of+.75*i);
  return [x,y,z];
 }
 function makeSpine(rows){
   return Array.from({length:3},(_,i)=>Array.from({length:count},(_,n)=>Array.from({length:rows},(_,j)=>{
    const t=n/(count-1),v=2*j/(rows-1)-1;
    const w=(14+7*cos(i+3.7*t))*(.47+.53*sin(PI*t));
    const [X,Y,Z]=sampleCore(i,t),p=sampleCore(i,t-.002),q=sampleCore(i,t+.002);
    const az=m.atan2(q[1]-p[1],q[0]-p[0])+PI/2;
    const x=X+cos(az)*v*w,y=Y+sin(az)*v*w,z=Z+v*w*sin(t*10+i)+w*.22*cos(PI*v);
    const [L,M]=interp(simple[i],t);
    const pL=interp(simple[i],t-.002),qL=interp(simple[i],t+.002);
    const azL=m.atan2(qL[1]-pL[1],qL[0]-pL[0])+PI/2;
    const W=(10+6*sin(t*PI))*(.18+.82*sin(t*PI)**.56);
    const hL=L+W*v*cos(azL),kL=M+W*v*sin(azL);
    return [x-225,y-135,z,hL-225,kL-135];
   })));
 }
 const lattice=makeSpine(rows);
 const charts=figs.map((fig,i)=>{
  const p=all('.pass-text p',chapters[i])[i===0?0:i===1?1:0];
  if(!p)return null;
  if(i===2)p.after(fig);else p.before(fig);
  const target=$('.weft-mesh',fig);
  const rays=Array.from({length:3},(_,j)=>Array.from({length:rows},(_,k)=>make('path',{stroke:colors[i][j],'stroke-opacity':k===0||k===rows-1?.99:.54},target)));
  const stepping=Array.from({length:3},(_,j)=>make('path',{stroke:colors[i][j],'stroke-opacity':.32},target));
  return {fig,rays,stepping,axis:$('.weft-cut',fig),dot:$('.weft-anchor',fig),outline:$('.weft-outline',fig)};
 });
 if(charts.some(x=>!x))return;
 const fly=$('.weft-bridge',T), sky=$('svg',fly), ph=$('.weft-bridge-symbol',fly);
 T.after(fly);
 const carrier=Array.from({length:3},(_,i)=>Array.from({length:4},(_,k)=>make('path',{fill:'none',stroke:colors[0][i],'stroke-width':k===0||k===3?1.9:1.25,opacity:k===0||k===3?.84:.65},ph)));
 const flare=make('circle',{r:6.8,fill:'#edc18d','fill-opacity':.83},ph);
 function projection(i,t){
  const deg=[-.69-.25*t,-.26+.69*t,.56*(1-fade(t,.07,.77))][i];
  const flatten=[.015+.08*t,.09+.26*t,.23+.77*fade(t,.07,.59)][i];
  const zTilt=[-.32,-.16+.34*t,.17*(1-fade(t,.07,.77))][i];
  function map([x,y,z,lx,ly]){
   const sx=x*cos(deg)+z*sin(deg),SZ=-x*sin(deg)+z*cos(deg);
   const sy=y*cos(zTilt)-SZ*sin(zTilt),sp=.92+SZ*.00103;
   const o=225+mix(sx*sp,lx,flatten),p=136+mix(sy*sp,ly,flatten);
   return [o,p];
  }
  return lattice.map(L=>L.map(K=>K.map(map)));
 }
 function local(type,i,t){
  const P=projection(i,t);
  type.fig.dataset.weftProgress=f(t);
  const one=[];
  for(let j=0;j<3;j++){
    const R=P[j];
    for(let k=0;k<rows;k++) type.rays[j][k].setAttribute('d',line(R.map(points=>points[k]),2));
    let paths='';
    for(let n=3;n<count-1;n+=i===1?4:5)paths+=line(R[n],1);
    type.stepping[j].setAttribute('d',paths);
    one.push(...R.map(x=>x[4]));
  }
  const u=type.axis;
  u.setAttribute('opacity',f(i===1?.56+.58*sin(t*PI):i===2?.38*(1-fade(t,.28,.66)):.12+.2*(1-t)));
  u.setAttribute('transform','rotate('+f(i===1?-17+34*t:-11*(1-t))+' 225 137)');
  const [x,y]=P[0][Math.floor((count-1)*t)][4];
  type.dot.setAttribute('cx',f(x));type.dot.setAttribute('cy',f(y));
  if(i===2)type.outline.setAttribute('d',P.map(C=>line(C.map(x=>x[4]),2)).join(''));
  type.outline.setAttribute('opacity',f(i===2?.16+.56*fade(t,.3,.9):.2));
 }
 function build(){
  const Y=scrollY,W=innerWidth,H=innerHeight,C=cover.getBoundingClientRect();
  sky.setAttribute('viewBox','0 0 '+W+' '+H);
  navHeight=$('.chapter-nav').getBoundingClientRect().height;
  coverbox={x:C.left+C.width*.56,y:C.top+Y+C.height*.45,start:m.max(0,C.bottom+Y-H*.66)};
  boxes=charts.map(({fig})=>{
   const a=fig.getBoundingClientRect(),p=fig.parentElement.getBoundingClientRect();
   return {top:a.top+Y,end:a.bottom+Y,w:a.width,h:a.height,x:a.left+a.width*.5,cy:a.top+Y+a.height*.5,
     enter:a.top+Y-m.max(H*.5,navHeight+78),leave:a.bottom+Y-m.min(H*.26,205),edge:m.max(W<760?12:31,p.left-(W<760?14:48))};
  });
  bounds=all('.cover h1,.cover .tk,.cover .byline,.cover .start,.cover-top span,.chapter .pass-text p,.chapter h2,.chapter-hint').flatMap(el=>{
   const range=document.createRange(),w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT),out=[];
   for(let t=w.nextNode();t;t=w.nextNode()){
    if(!t.textContent.trim())continue;range.selectNodeContents(t);
    for(const r of range.getClientRects())if(r.width&&r.height)out.push([r.left-3,r.right+3,r.top+Y-4,r.bottom+Y+4]);
   }return out;
  });
 }
 function relay(a,b,t,x,y,w,opacity){
  const Y=scrollY;
  for(const [l,r,u,v] of bounds){
   const dx=m.max(x-r,l-x,0),dy=m.max(y+Y-v,u-y-Y,0);
   if(dx>w*.57+7||dy>w*.34+5)continue;
   opacity*=ease((m.hypot(dx/(w*.57+7),dy/(w*.34+5))-.04)*1.08);
   if(opacity<.07)break;
  }
  fly.hidden=opacity<.05||(Y>=coverbox.start+205&&y<navHeight+12);
  if(fly.hidden)return;
  const A=projection(a,t),B=projection(b,t),draw=(k)=>A[k].map((m,j)=>m.map(([x,y],r)=>[mix(x,B[k][j][r][0],t),mix(y,B[k][j][r][1],t)]));
  ph.setAttribute('opacity',f(opacity));
  ph.setAttribute('transform','translate('+f(x)+' '+f(y)+') scale('+(w/450).toFixed(4)+') translate(-225 -135)');
  const ps=[0,2,6,8];
  for(let i=0;i<3;i++){
    const trace=draw(i);
    carrier[i].forEach((el,k)=>{el.setAttribute('d',line(trace.map(r=>r[ps[k]]),3));el.setAttribute('stroke',colors[t>.45?b:a][i]);});
  }
  flare.setAttribute('cx',f(A[0][23][4][0]));flare.setAttribute('cy',f(A[0][23][4][1]));
 }
 function paint(){
  frameId=0;
  if(reduced.matches||E.classList.contains('text-only')){fly.hidden=true;return;}
  if(dirty){build();dirty=false;prior=-1}
  const Y=scrollY,W=innerWidth,H=innerHeight;
  if(Y===prior)return;prior=Y;
  boxes.forEach((R,i)=>{
    if(Y+H+24>=R.top&&Y-24<=R.end) local(charts[i],i,clamp((Y+H*.59-R.top)/(R.h+H*.33)));
  });
  const emerge=fade(Y,coverbox.start,coverbox.start+H*.41);
  E.style.setProperty('--at-opening',f(1-emerge*.83));
  if(Y<coverbox.start+8){fly.hidden=true;fly.dataset.phase='cover';return}
  const board=boxes.findIndex(R=>Y>=R.enter&&Y<=R.leave);
  if(board>=0){fly.hidden=true;fly.dataset.phase='page-'+(board+1);return;}
  const n=boxes.findIndex(R=>Y<R.enter);
  if(n===0){
   const R=boxes[0],t=fade(Y,coverbox.start,R.enter),path=t<.52?mix(coverbox.x,R.edge,fade(t,.06,.53)):mix(R.edge,R.x,fade(t,.53,1));
   const target=mix(coverbox.y-Y,clamp(R.cy-Y,navHeight+65,H*.56),fade(t,.09,1));
   const width=mix(m.min(W*.67,480),m.min(R.w*.94,W*.56),t)*(1-.66*sin(t*PI));
   fly.dataset.phase='launch';relay(0,0,t,path,target,width,.94*emerge);
  }else if(n>0){
   const A=boxes[n-1],B=boxes[n],t=fade(Y,A.leave,B.enter);
   const x=t<.24?mix(A.x,A.edge,fade(t,0,.24)):t>.77?mix(B.edge,B.x,fade(t,.77,1)):mix(A.edge,B.edge,t);
   const y=mix(clamp(A.cy-Y,navHeight+23,H*.47),clamp(B.cy-Y,navHeight+23,H*.457),t);
   const width=(W<760?33:112)+m.pow(m.abs(t-.5)*2,3.62)*m.min(B.w*.68,138);
   fly.dataset.phase='turn-'+n;relay(n-1,n,t,x,y,width,.82);
  }else{fly.hidden=true;fly.dataset.phase='named';}
 }
 function sweep(reflow=false){if(reflow){dirty=true;prior=-1}if(!frameId)frameId=requestAnimationFrame(paint)}
 let text=E.classList.contains('text-only');
 function adapt(){
  E.classList.toggle('has-weft',!reduced.matches&&!E.classList.contains('text-only'));
  if(reduced.matches){fly.hidden=true;E.style.removeProperty('--at-opening');}
  sweep(true);
 }
 addEventListener('scroll',()=>sweep(),{passive:true});
 ['resize','pageshow','popstate','hashchange'].forEach(e=>addEventListener(e,()=>sweep(true)));
 if('ResizeObserver' in window)new ResizeObserver(()=>sweep(true)).observe(E);
 if('MutationObserver' in window)new MutationObserver(()=>{const v=E.classList.contains('text-only');if(v!==text){text=v;adapt();}}).observe(E,{attributes:true,attributeFilter:['class']});
 if(reduced.addEventListener)reduced.addEventListener('change',adapt);else reduced.addListener(adapt);
 document.fonts?.ready.then(()=>sweep(true));
 adapt();
})();
