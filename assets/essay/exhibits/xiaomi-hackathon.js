(() => {
  const root = document.querySelector('.reme-threshold')
  if (!root || !CSS.supports('clip-path', 'inset(0 0 0 50%)')) return
  const slider = root.querySelector('input')
  const knob = root.querySelector('.rm-knob')
  const hint = root.querySelector('.rm-instruction')
  function unveil() {
    const portion = Number(slider.value)
    root.style.setProperty('--cut', portion + '%')
    slider.setAttribute('aria-valuetext', portion === 0 ? '只留十七个点' : portion === 100 ? '完整居家画意' : '居家画意展开' + portion + '%')
    knob.style.opacity = (portion <= 5 || portion >= 95) ? '0' : '1'
  }
  slider.hidden = knob.hidden = false
  hint.textContent = '左右拖动画面'
  slider.addEventListener('input', unveil)
  window.addEventListener('pageshow', unveil)
  unveil()
})()

;
// The last plug is deliberately never shown connected; the essay asks a question rather than awarding an answer.
(() => {
 const entry=document.body;
 if(entry.dataset.essay!=='xiaomi-hackathon')return;
 const plates=[...document.querySelectorAll('main .re-reading')];
 if(!plates.length)return;
 const quiet=matchMedia('(prefers-reduced-motion:reduce)');
 let frame;
 const clamp=(n)=>Math.min(1,Math.max(0,n));
 function paint(){
   frame=0;
   if(quiet.matches||entry.classList.contains('text-only'))return;
   for(let i=0;i<plates.length;i++){
    const shape=plates[i],r=shape.getBoundingClientRect(),v=window.innerHeight;
    if(r.top>v||r.bottom<0)continue;
    const t=clamp((v-r.top)/(v*.63)); const p=t*t*(3-2*t);
    shape.style.setProperty('--re-run',(0.25+.75*p).toFixed(3));
    shape.style.setProperty('--re-veil',(.27+.73*p).toFixed(3));
    shape.style.setProperty('--re-figure',(.17+.83*p).toFixed(3));
    shape.style.setProperty('--re-separates',(23*(1-p)).toFixed(2)+'px');
   }
 }
 const tick=()=>{if(!frame)frame=requestAnimationFrame(paint);};
 addEventListener('scroll',tick,{passive:true});
 addEventListener('resize',tick,{passive:true});
 addEventListener('pageshow',tick);
 quiet.addEventListener?.('change',tick);
 tick();
})();
