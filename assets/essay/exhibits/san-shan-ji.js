(() => {
  const screen = document.querySelector('.ss-leaves')
  if (!screen) return
  const strip = screen.querySelector('.ss-panels')
  const controls = [...strip.querySelectorAll('button')]
  const close = () => {
    strip.removeAttribute('data-unfolded')
    controls.forEach(item => {
      item.setAttribute('aria-pressed','false')
      item.closest('figure').removeAttribute('data-open')
    })
  }
  controls.forEach(item => {
    item.hidden = false
    item.addEventListener('click', () => {
      const previous = item.getAttribute('aria-pressed') === 'true'
      close()
      if (previous) return
      item.setAttribute('aria-pressed','true')
      strip.setAttribute('data-unfolded','')
      item.closest('figure').setAttribute('data-open','')
    })
    item.addEventListener('keydown', e => { if(e.key === 'Escape') close() })
  })
  screen.querySelector('.ss-hint').hidden = false
})()

/* Photo files are never painted over: the illustrated vistas occupy their own paper.
   Observer-driven geometry follows scroll only, so going back recalls an earlier view. */
;(() => {
  'use strict';
  const b=document.body,reduced=matchMedia('(prefers-reduced-motion:reduce)');
  if(b.dataset.essay!=='san-shan-ji')return;
  const source=b.querySelector('#ss-vantages');
  const exhibit=b.querySelector('.ss-leaves');
  const cuts=[...b.querySelectorAll('main .chapter')];
  if(!source||!exhibit||cuts.length!==3)return;
  const sections=cuts.map((section,i)=>{
    const pane=document.createElement('figure');pane.className='vantage';pane.setAttribute('aria-hidden','true');
    pane.append(source.content.children[i].cloneNode(true));
    const open=document.createElement('div');open.className='vantage-opening';pane.append(open);
    section.querySelector('.chapter-heading').after(pane);
    const texts=[...section.querySelectorAll('.pass-text')];
    const pos=exhibit.querySelectorAll('.ss-frame')[i];
    const line=document.createElement('span');line.className='vantage-line';line.setAttribute('aria-hidden','true');pos.append(line);
    return {section,pane,open,texts,line,pos};
  });
  const nav=b.querySelector('.chapter-nav');
  const clamp=v=>Math.min(1,Math.max(0,v)),ease=v=>{v=clamp(v);return v*v*(3-2*v)};
  let frame=0,geom=null;
  const around=el=>{const br=el.getBoundingClientRect();return {top:br.top+scrollY,bottom:br.bottom+scrollY,h:br.height}};
  function measure(){
    geom={h:innerHeight,rail:nav?.offsetHeight||0,list:sections.map(({section,pane,texts,pos})=>({
      outer:around(section),view:around(pane),near:texts.map(around),pos:around(pos)
    }))};
  }
  function paint(){
    frame=0;
    if(!geom)measure();
    const quiet=reduced.matches||b.classList.contains('text-only');
    const {h,rail,list}=geom,y=scrollY;
    const eye=y+rail+(h-rail)*.52;
    sections.forEach(({pane,texts,line},i)=>{
      const {view,near,pos}=list[i];
      if(quiet){
        pane.style.setProperty('--hold','1');pane.style.setProperty('--slope','0');
        pane.dataset.still='true';texts.forEach((t)=>t.style.removeProperty('--near'));
        return;
      }
      const f=ease((eye-view.top+view.h*.13)/Math.max(view.h*.95,h*.23));
      // At Wudang we crane upwards; Lishan's gaze levels with the city. At the
      // unnamed mountain we settle into a lower eye line and stay there.
      const slope=i===0?1-f:i===1?.44-f*.76:(-1+f)*.8;
      const hold=i===2?ease(f*1.25):f;
      pane.style.setProperty('--hold',hold.toFixed(3));
      pane.style.setProperty('--slope',slope.toFixed(3));
      pane.dataset.still=String(i===2&&hold>.998);
      texts.forEach((t,j)=>{
        const r=near[j];
        if(y<=r.bottom&&y+h>=r.top)t.style.setProperty('--near',ease(1-Math.abs(eye-(r.top+r.h*.5))/Math.max(r.h,h*.55)).toFixed(3));
      });
      if(y<pos.bottom&&y+h>pos.top)line.style.opacity=(.3+.68*ease(1-Math.abs(eye-(pos.top+pos.h*.54))/Math.max(200,pos.h*.66))).toFixed(3);
    });
  }
  function queue(){if(!frame)frame=requestAnimationFrame(paint)}
  function reset(){geom=null;queue()}
  addEventListener('scroll',()=>{if(!reduced.matches&&!b.classList.contains('text-only'))queue()},{passive:true});
  addEventListener('resize',reset,{passive:true});
  addEventListener('pageshow',reset);
  reduced.addEventListener?.('change',reset);
  b.querySelector('.mode')?.addEventListener('click',reset);
  document.fonts?.ready.then(reset);
  if('ResizeObserver' in window){
    const ob=new ResizeObserver(reset);
    [exhibit,...sections.map(s=>s.section)].forEach(e=>ob.observe(e));
  }
  reset();
})();
