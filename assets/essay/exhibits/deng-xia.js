/* A glint is not a page-playback clock. The object follows visible, dated places
   in the prose and is given back to the dark sky in the last chapter. */
(() => {
 'use strict';
 const B=document.body;
 if(B.dataset.essay!=='deng-xia')return;
 const $=s=>B.querySelector(s), all=s=>[...B.querySelectorAll(s)];
 const emblem=$('#dx-afterlight'), plate=$('.dx-plate'), switcher=$('#dx-switch');
 const stages=all('main .chapter');
 if(!emblem||!plate||!switcher||stages.length!==5)return;
 const part=s=>emblem.querySelector(s), core=part('.dx-core');
 const warm=part('.warm'), cool=part('.cool'), hairs=part('.dx-tails'), ribs=part('.dx-ribs'), trip=part('.dx-trinity'), filament=part('.dx-filament');
 const high=part('#dx-bright-stop'), low=part('#dx-dim-stop');
 const media=matchMedia('(prefers-reduced-motion: reduce)');
 const range=(n,a=0,b=1)=>Math.max(a,Math.min(b,n)), mix=(a,b,n)=>a+(b-a)*n, sm=n=>n*n*(3-2*n), fmt=n=>n.toFixed(2);
 const alpha=(el,n)=>el.style.opacity=fmt(n);
 const pose=(el,x,y,s)=>el.setAttribute('transform','translate('+fmt(x)+' '+fmt(y)+') scale('+fmt(s)+')');
 // One recurring shape. From a flame to an oblique white edge, desk glow,
 // screen pixel, forest ember, and finally a cross of cold starlight.
 const states=[
  {p:[0,-8,5,-5,13,-1,6,3,0,4,-7,3,-14,0,-6,-4], fx:[.67,.06,.24,.75,0,.42,-19,.72], c:[255,242,206,246,208,159]},
  {p:[0,-17,4,-10,9,-2,6,7,0,10,-7,6,-8,-1,-3,-7], fx:[.93,0,.47,0,0,.86,-8,.68], c:[255,236,183,225,142,69]},
  {p:[0,-6,7,-5,17,-1,9,3,0,5,-9,3,-17,0,-8,-3], fx:[.73,.10,.27,.78,0,.42,-23,.69], c:[255,246,226,228,208,173]},
  {p:[0,-9,6,-7,11,-1,7,4,1,8,-7,6,-12,0,-6,-6], fx:[.78,.03,.28,.04,0,.53,5,.75], c:[255,224,165,232,151,104]},
  {p:[0,-5,7,-5,7,0,7,5,0,5,-7,5,-7,0,-7,-5], fx:[.42,.27,.23,.25,.92,.13,0,.66], c:[255,247,209,233,200,163]},
  {p:[0,-13,5,-8,9,-2,5,6,-1,10,-7,7,-10,0,-5,-7], fx:[.68,.11,.68,.17,0,.62,-12,.73], c:[252,221,167,159,130,81]},
  {p:[0,-15,1.8,-2.1,10,0,2.1,1.4,0,15,-1.4,1.4,-9,0,-1.5,-2.5], fx:[.06,.94,.64,0,0,0,0,.80], c:[250,251,227,153,214,229]}
 ];
 let cues=[],vh=0,vw=0,frame=0,dirty=true,scale=1;
 const box=e=>{const r=e.getBoundingClientRect();return {x:r.left,y:r.top+scrollY,w:r.width,h:r.height}};
 const cold=(n)=>'rgb('+n.map(Math.round).join(',')+')';
 function art(svg,x,y){
   const c=svg.getScreenCTM();
   return c?[c.a*x+c.c*y+c.e,c.b*x+c.d*y+c.f+scrollY]:[vw*.5,box(svg).y+box(svg).h*.3];
 }
 function cue(x,y,look,i,gain,scene,opacity=1){return [y-vh*look,x,vh*look,i,gain,scene,opacity]}
 function at(sel,x,y,look,i,gain,scene,opacity=1){
   const p=box($(sel));return cue(p.x+p.w*x,p.y+p.h*y,look,i,gain,scene,opacity);
 }
 function edge(sel,f,look,i,gain,scene,opacity=1){
   const p=box($(sel)), right=vw<720?vw-10:Math.min(vw-35,p.x+p.w+42);
   return cue(right,p.y+p.h*f,look,i,gain,scene,opacity);
 }
 function measure(){
  vw=document.documentElement.clientWidth;vh=innerHeight;scale=vw<460?.68:vw<840?.86:1.15;
  const roof=switcher.checked?art(plate,838,124):art(plate,893,122);
  const a=box(plate), garden=box($('.dx-meridian'));
  const src=switcher.checked?0:6;
  const [s1,s2]=['#ch-2 img[src*="234200-01"]','#ch-2 img[src*="234200-02"]'];
  const sash='#ch-1 .panel-art svg', lamp=box($(sash));
  const chapter5='#ch-5 .pass-text';
  cues=[
   [0,roof[0],roof[1],src,1.14,'roof',1],
   [Math.max(0,roof[1]-vh*.44),roof[0],Math.min(roof[1],vh*.44),src,1.18,'roof',1],
   cue(a.x+a.w*(switcher.checked?.67:.45),a.y+a.h*.88,.32,switcher.checked?0:6,.93,'roof'),
   cue(vw-15,garden.y+garden.h*.4,.31,1,.70,'transfer'),
   edge('#ch-1 .chapter-heading',.79,.48,1,.83,'flame'),
   cue(lamp.x+lamp.w*.50,lamp.y+lamp.h*.455,.59,1,1.20,'flame'),
   cue(lamp.x+lamp.w*.50,lamp.y+lamp.h*.50,.29,1,1.23,'flame'),
   edge('#ch-1 .pass-text',.26,.52,1,.69,'flame'),
   edge('#ch-2 .chapter-heading',.67,.48,2,.83,'eave'),
   at(s1,.64,.15,.60,2,1.44,'eave'),
   at(s1,.60,.29,.39,2,.89,'eave'),
   edge('#ch-2 .pass-text',.38,.52,2,.52,'eave'),
   at(s2,.5,.49,.57,2,1.00,'eave'),
   at(s2,.87,.35,.35,2,.85,'eave'),
   edge('#ch-3 .chapter-heading',.66,.48,3,.71,'desk'),
   at('#ch-3 img',.67,.27,.58,3,1.38,'desk'),
   at('#ch-3 img',.65,.40,.34,3,.99,'desk'),
   edge('#ch-3 .pass-text',.58,.50,3,.62,'desk'),
   edge('#ch-4 .chapter-heading',.74,.46,4,.72,'screen'),
   at('#ch-4 img',.5,.48,.57,4,1.06,'screen'),
   at('#ch-4 img',.5,.53,.32,4,1.32,'screen'),
   edge('#ch-4 .pass-text',.61,.49,4,.72,'screen'),
   edge('#ch-5 .chapter-heading',.59,.50,5,1.01,'coal'),
   edge(chapter5+' p:nth-child(1)',.62,.52,5,.96,'coal'),
   edge(chapter5+' p:nth-child(2)',.64,.50,6,.92,'sky'),
   at(chapter5+' p:last-child',.77,.03,.57,6,1.24,'sky'),
   at(chapter5+' p:last-child',.77,.03,.32,6,1.16,'sky'),
   at(chapter5+' p:last-child',.85,.9,.25,6,.9,'sky',.0)
  ];
  for(let i=1;i<cues.length;i++)cues[i][0]=Math.max(cues[i-1][0]+14,cues[i][0]);
  dirty=false;
 }
 function move(){
   frame=0;
   const can=!media.matches&&!B.classList.contains('text-only');
   emblem.toggleAttribute('hidden',!can);
   if(!can){
      stages[4].style.removeProperty('--dx-heavens');return;
   }
   if(dirty||!cues.length)measure();
   const y=scrollY;
   let u=cues[0],v=cues[0];
   for(const row of cues){v=row;if(y<=row[0])break;u=row}
   const t=u===v?0:range((y-u[0])/(v[0]-u[0])), k=sm(t), x=mix(u[1],v[1],k), ty=mix(u[2],v[2],t);
   const a=states[u[3]],b=states[v[3]], scene=t<.5?u[5]:v[5], gain=scale*mix(u[4],v[4],k);
   // Rotate positions to keep the same edges visibly connected across the transition.
   const [glow,silver,shards,rake,pixels,fire,turn,aspect]=a.fx.map((v,i)=>mix(v,b.fx[i],k));
   const coord=i=>fmt(mix(a.p[i],b.p[i],k));
   const d=Array.from({length:8},(_,i)=>(i===0?'M':'L')+coord(i*2)+' '+coord(i*2+1)).join(' ')+'Z';
   emblem.style.transform='translate3d('+fmt(x-100)+'px,'+fmt(ty-84)+'px,0) translate(100px,84px) scale('+fmt(gain)+') translate(-100px,-84px)';
   emblem.dataset.scene=scene;
   alpha(emblem,mix(u[6],v[6],k));
   pose(warm,0,2,.73+glow*.3);pose(cool,0,0,.66+silver*.4);
   alpha(warm,glow*.79);alpha(cool,silver*.83);alpha(hairs,shards*.86);alpha(ribs,rake*.9);alpha(trip,pixels);alpha(filament,fire);
   core.setAttribute('d',d);
   core.setAttribute('transform','rotate('+fmt(turn)+') scale(1 '+fmt(aspect)+')');
   high.setAttribute('stop-color',cold(a.c.slice(0,3).map((v,i)=>mix(v,b.c[i],k))));
   low.setAttribute('stop-color',cold(a.c.slice(3,6).map((v,i)=>mix(v,b.c[i+3],k))));
   const darkness=range(1-(stages[4].getBoundingClientRect().top+vh*.08)/vh);
   stages[4].style.setProperty('--dx-heavens',fmt(.17+darkness*.81));
 }
 const step=()=>{if(!frame)frame=requestAnimationFrame(move)};
 const reflow=()=>{dirty=true;step()};
 addEventListener('scroll',step,{passive:true});
 addEventListener('resize',reflow,{passive:true});
 addEventListener('load',reflow,{once:true});addEventListener('pageshow',reflow);
 switcher.addEventListener('change',reflow);
 media.addEventListener?media.addEventListener('change',reflow):media.addListener(reflow);
 new MutationObserver(reflow).observe(B,{attributes:true,attributeFilter:['class']});
 if('ResizeObserver' in window){const ro=new ResizeObserver(reflow);[$('#visual-exhibit'),...stages].forEach(e=>ro.observe(e))}
 document.fonts?.ready.then(reflow);
 move();
})();
