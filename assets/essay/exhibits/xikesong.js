

;// Leaf through the exposure, not the body copy. Existing contact-sheet radio controls remain native.
(() => {
 const book=document.body;
 if(book.dataset.essay!=='xikesong')return;
 const shots=[...document.querySelectorAll('main .ck-reel')];
 if(!shots.length)return;
 const m=matchMedia('(prefers-reduced-motion:reduce)');
 let waiting=0; let did=new Set();
 const clamp=(n)=>Math.min(1,Math.max(0,n));
 function update(){
  waiting=0;
  if(m.matches||book.classList.contains('text-only'))return;
  const viewport=window.innerHeight;
  for(let i=0;i<shots.length;i++){
    const shot=shots[i],r=shot.getBoundingClientRect();
    if(r.top>viewport||r.bottom<0)continue;
    const worth=clamp((viewport-r.top)/(viewport*.53));
    const p=worth*worth*(3-2*worth);
    shot.style.setProperty('--ck-reveal',(0.36+.64*p).toFixed(3));
    shot.style.setProperty('--ck-progress',(0.28+.72*p).toFixed(3));
    shot.style.setProperty('--ck-slide',(Math.min(79,77*p)).toFixed(2)+'%');
    if(i===3&&p>.72&&!did.has(shot)){
      did.add(shot);shot.closest('.chapter').dataset.ckLit='yes';
    }
  }
 }
 const tick=()=>{if(!waiting)waiting=requestAnimationFrame(update);};
 addEventListener('scroll',tick,{passive:true});
 addEventListener('resize',tick,{passive:true});
 addEventListener('pageshow',tick);
 m.addEventListener?.('change',tick);
 tick();
})();
