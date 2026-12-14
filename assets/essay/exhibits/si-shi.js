/* The four chapters swing the lens as different exposures of time, not an
   invented four-point chronology. The snow at the end is outside and inside. */
;(() => {
  'use strict';
  const b=document.body;
  if(b.dataset.essay!=='si-shi')return;
  const source=b.querySelector('#ss-season-lenses'), nav=b.querySelector('.chapter-nav');
  const telescope=b.querySelector('.ss-clock');
  const ref=b.querySelector('.cover-art');
  if(!source||!telescope||!ref)return;
  const reduce=matchMedia('(prefers-reduced-motion:reduce)');
  const controls=[...telescope.querySelectorAll('input')];
  const passages=[...b.querySelectorAll('main .chapter')];
  const all=[...source.content.children];
  const ns='http://www.w3.org/2000/svg';
  const dark='#f5f6e7';
  function make(i,exit=false){
    const frame=document.createElement('figure');
    frame.className='season-exposure'+(exit?' open-ring':'');frame.dataset.lens=String(i+1);frame.setAttribute('aria-hidden','true');
    const svg=all[i].cloneNode(true);
    if(exit)svg.querySelectorAll('[id]').forEach(node=>{
      const id=node.id;node.id='coda-'+id;
      svg.querySelectorAll('*').forEach(child=>{
        for(const attr of child.attributes){
          if(attr.value.includes('url(#'+id+')'))attr.value=attr.value.replace('url(#'+id+')','url(#coda-'+id+')');
        }
      });
    });
    frame.append(svg);
    if(!exit){
      const film=document.createElement('div');film.className='lens-film';
      const img=passages[i].querySelector(i===3?'.pass:last-child img':'.pass img').cloneNode();
      delete img.dataset.src;
      img.alt='';img.removeAttribute('srcset');img.removeAttribute('sizes');img.removeAttribute('class');
      film.append(img);frame.append(film);
    }else{
      const flakes=document.createElementNS(ns,'svg');
      flakes.classList.add('lens-snowfall');
      flakes.setAttribute('viewBox','0 0 600 440');
      let seed=4155;
      const rnd=()=>{seed=seed*48271%2147483647;return seed/2147483647};
      for(let n=0;n<84;n++){
        const flake=document.createElementNS(ns,'circle');
        const x=rnd()*730-30,y=rnd()*660-140;
        flake.setAttribute('cx',x.toFixed(1));flake.setAttribute('cy',y.toFixed(1));
        flake.setAttribute('r',(.7+rnd()*2.37).toFixed(2));
        flake.setAttribute('opacity',(.22+rnd()*.59).toFixed(2));
        flake.setAttribute('fill',dark);flakes.append(flake);
      }
      frame.append(flakes);
    }
    return frame;
  }
  const lands=passages.map((section,i)=>{
    const view=make(i);
    section.querySelector('.chapter-heading').after(view);
    return {section,view,texts:[...section.querySelectorAll('.pass-text')]};
  });
  const last=make(3,true); lands.at(-1).section.querySelector('.chapter-prose').append(last);
  const clamp=x=>Math.min(1,Math.max(0,x));
  const smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
  let frame=0,measured=null;
  function rect(el){const r=el.getBoundingClientRect();return {top:r.top+scrollY,bottom:r.bottom+scrollY,height:r.height}}
  function measure(){
    measured={h:innerHeight,rail:nav?.offsetHeight||0,last:rect(last),
      list:lands.map(({view,texts})=>({view:rect(view),ps:texts.map(rect)}))
    };
  }
  function paint(){
    frame=0;
    if(!measured)measure();
    const quiet=reduce.matches||b.classList.contains('text-only');
    const {list,h,rail,last:at}=measured, y=scrollY,eye=y+rail+(h-rail)*.55;
    lands.forEach(({view,texts},i)=>{
      const {view:r,ps}=list[i];
      if(quiet){
        view.style.setProperty('--phase','1');view.style.setProperty('--aperture','28.25%');
        texts.forEach(t=>t.style.removeProperty('--season-reader'));
        return;
      }
      const f=smooth((eye-r.top+r.height*.09)/Math.max(120,r.height*.81));
      view.style.setProperty('--phase',f.toFixed(3));
      // clip-path percentages are relative to the normalized screen diagonal.
      view.style.setProperty('--aperture',(18.8+9.45*f).toFixed(2)+'%');
      texts.forEach((t,j)=>{
        const p=ps[j];
        if(y<p.bottom&&y+h>p.top)t.style.setProperty('--season-reader',smooth(1-Math.abs(eye-p.top-p.height*.5)/Math.max(p.height,h*.58)).toFixed(3));
      });
    });
    if(quiet){last.style.removeProperty('--snowfall');last.style.setProperty('--phase','1')}
    else{
      const now=smooth((eye-at.top+at.height*.16)/Math.max(130,at.height*.85));
      last.style.setProperty('--snowfall',now.toFixed(3));last.style.setProperty('--phase',now.toFixed(3));
    }
  }
  function queue(){if(!frame)frame=requestAnimationFrame(paint)}
  function reset(){measured=null;queue()}
  addEventListener('scroll',()=>{if(!reduce.matches&&!b.classList.contains('text-only'))queue()},{passive:true});
  addEventListener('resize',reset,{passive:true});
  addEventListener('pageshow',reset);
  reduce.addEventListener?.('change',reset);
  b.querySelector('.mode')?.addEventListener('click',reset);
  document.fonts?.ready.then(reset);
  if('ResizeObserver' in window){
    const ob=new ResizeObserver(reset);
    [telescope,last,...lands.map(s=>s.section)].forEach(e=>ob.observe(e));
  }
  // Returning to the "view" links chooses the corresponding exposure. Manual
  // input keeps the focus and keyboard behavior of the native radio group.
  const link=b.querySelector('.cover a.visual-link');
  link?.addEventListener('click',()=>{
    const active=nav?.querySelector('a[aria-current="location"]');
    const n=Number(active?.hash?.slice(4)||0);
    if(n>0&&controls[n-1])controls[n-1].checked=true;
  });
  reset();
})();
