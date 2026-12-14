// An uneven edge transfers one impression onto the same sheet. No ink or input data is stored.
(() => {
  'use strict';
  const proof = document.querySelector('.tp-proof');
  if (!proof) return;
  const ink = proof.querySelector('#tp-tooth');
  const range = proof.querySelector('#tp-transfer');
  const sweep = proof.querySelector('.tp-sweep');
  if (!ink || !range || !sweep) return;

  function transfer() {
    const extent = range.valueAsNumber;
    ink.setAttribute('transform', 'translate(' + Math.round(6.76 * extent) + ' 0)');
    range.setAttribute('aria-valuetext', extent === 0 ? '素纸' : extent === 100 ? '全幅墨拓' : '已拓 ' + extent + '%');
  }

  range.addEventListener('input', transfer);
  range.addEventListener('change', transfer);
  transfer();
  sweep.hidden = false;
})();

/* The first action is still manual rubbing. The rubbed edge is a witness that
   persists through locating, comparing, defending and recording the evidence. */
(() => {
 'use strict';
 const B=document.body;if(B.dataset.essay!=='tapian-dao-zhishi')return;
 const $=s=>B.querySelector(s), all=s=>[...B.querySelectorAll(s)];
 const token=$('#tp-trace'), work=$('.tp-impression'), range=$('#tp-transfer'), tooth=$('#tp-tooth');
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const sections=all('main .chapter');
 if(!token||!work||!range||!tooth||sections.length!==5)return;
 const part=s=>token.querySelector(s), side=part('.tp-token-under'), face=part('.tp-token-surface'), letter=part('.tp-letter-edge'), seam=part('.tp-seam');
 const stamp=part('.tp-stamp-ghost'), dust=part('.tp-dust'), lines=part('.tp-record-lines'), shadow=part('.tp-carbon-shadow');
 const cap=(v,a=0,b=1)=>Math.min(Math.max(v,a),b), mix=(a,b,t)=>a+(b-a)*t, sm=t=>t*t*(3-2*t), f=v=>v.toFixed(2);
 const op=(e,n)=>e.style.opacity=f(n);
 const set=(e,k,v)=>e.setAttribute(k,v);
 // Each state uses the same jagged edge; its interpretation changes when it
 // is compared to the article's evidence. It is not a real artefact.
 const stock=[
  {p:[-4,-13,2,-11,4,-8,7,-4,6,1,3,7,-2,11,-6,3],v:[.14,.11,.22,.19,.10,0,.27,-6]},
  {p:[-3,-10,4,-7,6,-4,9,0,4,1,2,7,-4,6,-8,3],v:[.62,.44,.19,.49,.24,0,.44,-13]},
  {p:[-4,-15,4,-18,10,-8,13,1,9,11,3,13,-7,9,-11,2],v:[.75,.51,.47,.38,.38,.07,.47,7]},
  {p:[-6,-14,4,-18,13,-10,16,0,10,12,0,15,-11,11,-16,1],v:[.82,.69,.53,.68,.51,.18,.44,0]},
  {p:[-3,-3,10,-1,18,0,11,2,4,5,-4,6,-10,4,-14,1],v:[.36,.18,.53,.20,.75,.63,.43,5]},
  {p:[-5,-7,4,-8,7,-5,8,0,6,5,0,8,-7,5,-9,0],v:[.49,.16,.58,.31,.31,.84,.3,-5]},
  {p:[-7,-8,2,-10,7,-8,9,-1,8,6,3,9,-6,8,-9,0],v:[.34,.31,.55,.08,.09,1,.32,2]}
 ];
 let frames=[],vw=0,vh=0,frame=0,bounds=true,baseScale=1;
 const box=e=>{const r=e.getBoundingClientRect();return {x:r.left,y:r.top+scrollY,w:r.width,h:r.height}};
 const to=(x,y,focus,i,s,k,g=1)=>[y-vh*focus,x,focus*vh,i,s,k,g];
 const at=(sel,a,b,s,i,r,k,g=1)=>{
  const p=box($(sel));return to(p.x+p.w*a,p.y+p.h*b,s,i,r,k,g);
 };
 const note=(sel,f,focus,i,s,k,g=1)=>{
  const p=box($(sel)), x=vw<820?vw-13:Math.min(vw-42,p.x+p.w+32);
  return to(x,p.y+p.h*f,focus,i,s,k,g);
 };
 const pagePoint=(x,y)=>{const m=work.getScreenCTM();return [m.a*x+m.c*y+m.e,m.b*x+m.d*y+m.f+scrollY]};
 function measure(){
  vw=document.documentElement.clientWidth;vh=innerHeight;baseScale=vw<460?.77:vw<820?.86:1.05;
  const extent=range.valueAsNumber;
  const [tx,ty]=pagePoint(cap(6.76*extent,16,655),249);
  const [zx,zy]=pagePoint(560,585);
  const chart=$('.tp-candidates svg'), n=chart.getScreenCTM();
  const cx=n.a*239+n.b*25+n.e, cy=n.d*28+n.f+scrollY;
  const anchor=box(work), card='.tp-record .tp-query';
  const fifth='#ch-5 .pass-text';
  frames=[
   [0,tx,ty,0,.95,'impression',1],
   [Math.max(0,ty-vh*.56),tx,Math.min(ty,vh*.56),0,1.02,'impression',1],
   to(tx,ty+anchor.h*.26,.32,0,.91,'impression'),
   to(zx,zy,.44,0,1.04,'handoff'),
   to(cx,cy,.50,1,.84,'candidates'),
   note(card,.66,.45,1,.62,'note'),
   note('#ch-1 .chapter-heading',.49,.60,1,.89,'hall'),
   at('#ch-1 .panel-photo',.45,.68,.52,1,.95,'hall'),
   note('#ch-1 .pass-text',.51,.40,1,.73,'source'),
   note('#ch-2 .chapter-heading',.60,.61,2,.65,'compare'),
   at('#ch-2 .panel-photo',.69,.58,.56,2,.97,'compare'),
   note('#ch-2 .pass.spread .pass-text',.74,.49,2,.79,'compare'),
   note('#ch-3 .chapter-heading',.59,.60,3,.81,'trace'),
   at('#ch-3 .panel-art',.61,.46,.59,3,1.16,'trace'),
   note('#ch-3 .pass.spread .pass-text',.68,.45,3,.77,'trace'),
   note('#ch-3 .pass:last-child .pass-text',.55,.49,3,.83,'trace'),
   note('#ch-4 .chapter-heading',.50,.51,4,1.04,'question'),
   note('#ch-4 .pass-text p:first-child',.83,.51,4,1.03,'question'),
   note('#ch-4 .pass-text p:last-child',.91,.35,4,.65,'question'),
   note('#ch-5 .chapter-heading',.59,.57,5,.67,'supper'),
   at('#ch-5 .panel-photo',.18,.67,.64,5,.62,'supper'),
   at(fifth+' p:last-child',.88,.03,.45,6,.90,'record'),
   at(fifth+' p:last-child',.88,.03,.34,6,.89,'record'),
   note(fifth+' p:last-child',.82,.22,6,.57,'record',0)
  ];
  for(let i=1;i<frames.length;i++)frames[i][0]=Math.max(frames[i-1][0]+14,frames[i][0]);
  bounds=false;
 }
 function render(){
  frame=0;const active=!reduce.matches&&!B.classList.contains('text-only');
  token.toggleAttribute('hidden',!active);
  if(!active){sections[2].style.removeProperty('--tp-evidence');return}
  if(bounds||!frames.length)measure();
  let p=frames[0],r=frames[0];const y=scrollY;
  for(const item of frames){r=item;if(y<=item[0])break;p=item}
  const a=p===r?0:cap((y-p[0])/(r[0]-p[0])),k=sm(a),x=mix(p[1],r[1],k),h=mix(p[2],r[2],a);
  const s=baseScale*mix(p[4],r[4],k), A=stock[p[3]],D=stock[r[3]], phase=a<.50?p[5]:r[5];
  const [ink,abrasion,tint,speck,rule,seal,shade,rotation]=A.v.map((n,i)=>mix(n,D.v[i],k));
  const form=Array.from({length:8},(_,i)=>(i===0?'M':'L')+f(mix(A.p[i*2],D.p[i*2],k))+' '+f(mix(A.p[i*2+1],D.p[i*2+1],k))).join(' ')+'Z';
  token.style.transform='translate3d('+f(x-90)+'px,'+f(h-75)+'px,0) translate(90px,75px) rotate('+f(rotation)+'deg) scale('+f(s)+') translate(-90px,-75px)';
  token.dataset.scene=phase;
  token.style.color=seal>.37?'#bc7751':'#968258';
  op(token,mix(p[6],r[6],k));op(face,ink);op(side,.93-tint*.24);op(letter,abrasion);op(dust,speck);op(lines,rule);op(stamp,seal);op(shadow,shade*.49);op(seam,abrasion*.7);
  set(face,'d',form);set(side,'d',form);
  set(stamp,'transform','scale('+f(1.00+.39*seal)+')');
  const measureP=cap((vh*.81-sections[2].getBoundingClientRect().top)/vh);
  sections[2].style.setProperty('--tp-evidence',f(.16+measureP*.8));
 }
 const step=()=>{if(!frame)frame=requestAnimationFrame(render)};
 const refresh=()=>{bounds=true;step()};
 range.addEventListener('input',refresh);range.addEventListener('change',refresh);
 // Desktop or a horizontal dragging gesture can work the actual paper as
 // well as the visible labelled slider. A finger scrolling vertically remains native.
 let drag=null;
 const pointer=e=>{
  const m=work.getScreenCTM();if(!m)return;
  const r=new DOMPoint(e.clientX,e.clientY).matrixTransform(m.inverse());
  range.value=String(Math.round(cap(100*r.x/676,0,100)));
  range.dispatchEvent(new Event('input',{bubbles:true}));
 };
 work.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0)return;
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,h:e.pointerType==='mouse'};
  if(drag.h){work.setPointerCapture(e.pointerId);pointer(e)}
 });
 work.addEventListener('pointermove',e=>{
  if(!drag||e.pointerId!==drag.id)return;
  if(!drag.h && Math.abs(e.clientX-drag.x)>9 && Math.abs(e.clientX-drag.x)>Math.abs(e.clientY-drag.y)*1.45){drag.h=true;work.setPointerCapture(e.pointerId)}
  if(drag.h)pointer(e);
 });
 ['pointerup','pointercancel','lostpointercapture'].forEach(name=>work.addEventListener(name,e=>{
  if(drag&&e.pointerId===drag.id){if(name==='pointerup'&&drag.h)pointer(e);drag=null}
 }));
 addEventListener('scroll',step,{passive:true});
 addEventListener('resize',refresh,{passive:true});
 addEventListener('load',refresh,{once:true});addEventListener('pageshow',refresh);
 reduce.addEventListener?reduce.addEventListener('change',refresh):reduce.addListener(refresh);
 new MutationObserver(refresh).observe(B,{attributes:true,attributeFilter:['class']});
 if('ResizeObserver' in window){const r=new ResizeObserver(refresh);[$('#visual-exhibit'),...sections].forEach(e=>r.observe(e))}
 document.fonts?.ready.then(refresh);
 render();
})();
