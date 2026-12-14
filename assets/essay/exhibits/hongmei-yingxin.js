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
