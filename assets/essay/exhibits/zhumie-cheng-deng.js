// Woven volume without a WebGL dependency. Two helical families alternate at crossings.
(() => {
  const root = document.querySelector('.exhibit-bamboo');
  if (!root) return;
  const canvas = root.querySelector('canvas');
  const ctx = canvas.getContext?.('2d');
  if (!ctx) return;
  const fallback = root.querySelector('.bamboo-baked');
  const buttons = [...root.querySelectorAll('.bamboo-steps button')];
  const photos = [...root.querySelectorAll('.bamboo-contact img')];
  const label = [...root.querySelectorAll('.bamboo-label span')];
  const verses = [...root.querySelectorAll('.bamboo-quote span')];
  const pagination = root.querySelector('.bamboo-no');
  const reduced = matchMedia('(prefers-reduced-motion:reduce)');
  const scenes = [
    { t:0, tilt:-.12, heat:.08, lit:0, photo:1, index:'01', label:'散着竹条', words:['一把竹篾','向四面八方','散开，'] },
    { t:.78, tilt:.06, heat:.28, lit:0, photo:0, index:'02', label:'穿之压之', words:verses.map(x=>x.textContent) },
    { t:1, tilt:.29, heat:1, lit:1, photo:0, index:'02', label:'旁人只见牛已解', words:['旁人只见牛已解，','不见那十九年。'] },
    { t:1, tilt:-.26, heat:.68, lit:.24, photo:2, index:'03', label:'伸出手', words:['得之于手','而应于心，','口不能言。'] }
  ];
  const { PI, sin, cos } = Math;
  const N=17, V=82, W=690, H=570;
  const mix=(a,b,t)=>a+(b-a)*t;
  const clamp=(v)=>Math.max(0,Math.min(1,v));
  const ratio=Math.min(2,Math.max(1,devicePixelRatio||1));
  canvas.width=W*ratio;canvas.height=H*ratio;ctx.scale(ratio,ratio);
  ctx.lineCap='round';ctx.lineJoin='round';

  function raw(i,g,t) {
    const a=i/N*PI*2+(g?1:-1)*3.1*(t-.5)+.07*sin(2*PI*t);
    const r=84+114*Math.pow(sin(PI*t),.68)+(g?1:-1)*3*cos(N*3.1*t);
    return [cos(a)*r,-214+417*t,sin(a)*r];
  }
  function scattered(i,g,t){
    const a=(g?i+N:i)*2.39996323;
    const scale=120+220*(.5+.5*sin(i*3.61+g*1.915));
    const x=cos(a), y=sin(a);
    const off=68*cos(i*2.68104+g), step=t-.5+.17*sin(a*2), arc=19*t*t*cos(i+g);
    return [2.13*x*scale*step-y*off+arc,
            2.13*y*scale*step+x*off+8*t*t*sin(i*2),
            94*cos(a)*sin(PI*t+g)+cos(t*4+i)*31];
  }
  function project(x,y,z,turn){
    const T=.16+.13*turn;
    const X=x*cos(turn)+z*sin(turn);
    const Y=y*cos(T)-(z*cos(turn)-x*sin(turn))*sin(T);
    const Z=z*cos(turn)-x*sin(turn);
    const f=920/(920-Z*.66);
    const rot=.156-.14*turn;
    return [344+(X*cos(rot)-Y*sin(rot))*f,284+(Y*cos(rot)+X*sin(rot))*f,Z];
  }
  const palettes = [];
  for(let i=0;i<16;i++){
    const b=i/15;
    palettes.push([
      'rgb('+Math.round(128+86*b)+','+Math.round(125+39*b)+','+Math.round(63+31*b)+')',
      'rgb('+Math.round(149+88*b)+','+Math.round(132+52*b)+','+Math.round(75+36*b)+')'
    ]);
  }

  function sceneDraw(p){
    const {t,tilt,heat,lit}=p;
    ctx.clearRect(0,0,W,H);
    const gl=ctx.createRadialGradient(350,319,7,347,302,278);
    gl.addColorStop(0,'rgba(249,179,82,'+(.06+heat*.57)+')');
    gl.addColorStop(.37,'rgba(206,125,47,'+(.03+heat*.29)+')');
    gl.addColorStop(.84,'rgba(178,97,39,.02)');
    gl.addColorStop(1,'rgba(159,83,36,0)');
    ctx.fillStyle=gl;ctx.fillRect(15,12,664,551);
    ctx.globalAlpha=.12+.25*heat;
    ctx.beginPath();ctx.ellipse(344,528,195,22,-.03,0,2*PI);ctx.strokeStyle='#bb955b';ctx.lineWidth=1;ctx.stroke();
    for(let j=0;j<4;j++){ctx.beginPath();ctx.ellipse(344,530,199+j*8,29+j*3,-.03,PI*.93,PI*(1.17+j*.11));ctx.stroke();}
    ctx.globalAlpha=1;

    const segments=[];
    for(let g=0;g<2;g++)for(let i=0;i<N;i++){
      const arrive=.13*(.5+.5*cos(i*3.81+g*2.13));
      const shape=clamp((t-arrive)/(1-arrive));
      let prev=null;
      for(let j=0;j<=V;j++){
        const s=j/V, to=raw(i,g,s), from=scattered(i,g,s);
        const a=project(mix(from[0],to[0],shape),mix(from[1],to[1],shape),mix(from[2],to[2],shape),tilt);
        if(prev) {
          const d=(prev[2]+a[2])*.5;
          segments.push({a:prev,b:a,d,g,i,s});
        }
        prev=a;
      }
    }
    segments.sort((a,b)=>a.d-b.d);
    const line=(a,b,w,ink,alpha)=>{
      ctx.globalAlpha=alpha;
      ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.lineWidth=w;ctx.strokeStyle=ink;ctx.stroke();
    };
    const rims=[];
    if(t>.71){
      for(let j=0;j<2;j++) for(let k=0;k<72;k++){
        const s=j?.984:.016;
        const a=project(...raw(k*N/72,0,s),tilt), b=project(...raw((k+1)*N/72,0,s),tilt);
        rims.push({a,b,d:(a[2]+b[2])/2});
      }
    }
    let flameDrawn=false;
    const flame=()=>{
      if(lit<.02)return;
      ctx.globalAlpha=lit;
      const lamp=ctx.createRadialGradient(352,343,3,352,343,75);
      lamp.addColorStop(0,'#fce6a9bc');lamp.addColorStop(.22,'#f7a14785');lamp.addColorStop(.59,'#d8793d22');lamp.addColorStop(1,'#ba693300');
      ctx.fillStyle=lamp;ctx.fillRect(270,261,162,164);
      const hot=ctx.createLinearGradient(352,309,352,365);
      hot.addColorStop(0,'#ffd789');hot.addColorStop(.38,'#fff6cf');hot.addColorStop(.78,'#ffc566');hot.addColorStop(1,'#e08049');
      ctx.fillStyle=hot;ctx.beginPath();ctx.moveTo(352,307);ctx.bezierCurveTo(345,330,336,342,346,355);ctx.bezierCurveTo(359,367,369,345,359,328);ctx.quadraticCurveTo(352,317,352,307);ctx.fill();
      ctx.globalAlpha=1;
    };
    for(const {a,b,d,g,i,s} of segments){
      if(!flameDrawn&&d>0){flame();flameDrawn=true;}
      const front=clamp(.5+d/360);
      const shine=clamp((.56+.24*cos(i*4.026+g*.71)+.19*sin(s*8+i))*mix(.74,1.35,front));
      const color=palettes[Math.round(15*shine)][g];
      const taper=.62+.4*Math.pow(sin(PI*s),.45);
      const sw=(1.32+1.76*t+.67*front)*taper;
      const fade=clamp(.18+.67*front+.17*heat);
      line(a,b,sw+1.4,'#28241a',fade*.86);
      line(a,b,sw,color,fade);
      if(d>95&&t>.52){
        let f=.39;
        line([a[0]+f,a[1]-.48],[b[0]+f,b[1]-.48],.51,'#ffdf9e',fade*.44);
      }
    }
    for(const {a,b,d} of rims){
      const f=clamp((t-.71)/.24)*(.61+.18*d/150);
      line(a,b,4.2,'#261e1b',f);
      line(a,b,2.3,'#d3a962',f);
      line([a[0],a[1]+3],[b[0],b[1]+3],1.6,'#bd9255',f*.72);
    }
    ctx.globalAlpha=1;
  }
  let data=scenes[1], frame=0;
  function go(k){
    const s=scenes[k], from=data;
    cancelAnimationFrame(frame);
    root.dataset.phase=String(k);
    photos.forEach((p,i)=>p.hidden=i!==s.photo);
    verses.forEach((v,i)=>v.textContent=s.words[i]||'');
    label[0].textContent=s.index+' / 03';
    label[1].textContent=s.label;
    pagination.firstChild.nodeValue='0'+(k+1)+' ';
    buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===k)));
    const then=performance.now();
    function run(now) {
      const u=reduced.matches?1:clamp((now-then)/980);
      const ease=u*u*(3-2*u);
      data={t:mix(from.t,s.t,ease),tilt:mix(from.tilt,s.tilt,ease),heat:mix(from.heat,s.heat,ease),lit:mix(from.lit,s.lit,ease)};
      sceneDraw(data);
      if(u<1)frame=requestAnimationFrame(run);
    }
    run(then);
  }
  buttons.forEach((button,i)=>button.addEventListener('click',()=>go(i)));
  sceneDraw(data);
  fallback.style.display='none';
  canvas.hidden=false;
  root.querySelector('.bamboo-steps').hidden=false;
})();

;
// During a read, tone and tension change along the very same weave.
(() => {
  const root=document.body;
  if(root.dataset.essay!=='zhumie-cheng-deng') return;
  const paint=[...document.querySelectorAll('main .bm-reading')];
  if(!paint.length) return;
  const settle=matchMedia('(prefers-reduced-motion:reduce)');
  let raf=0;
  const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n));
  function update(){
    raf=0;
    if(root.classList.contains('text-only')||settle.matches)return;
    const height=window.innerHeight;
    for(let i=0;i<paint.length;i++){
      const plate=paint[i], r=plate.getBoundingClientRect();
      if(r.top>height||r.bottom<0)continue;
      const approach=clamp((height-r.top)/(height*.76));
      const pace=approach*approach*(3-2*approach);
      plate.style.setProperty('--bm-open',String(.31+.69*pace));
      plate.style.setProperty('--bm-shift',((1-pace)*(i===0?32:i===3?14:22)).toFixed(2)+'px');
      plate.style.setProperty('--bm-size',String(.92+.08*pace));
      plate.style.setProperty('--bm-angle',((1-pace)*(i===1?-9:i===2?4:0)).toFixed(2)+'deg');
      plate.style.setProperty('--bm-shine',String(.72+.28*pace));
    }
  }
  const request=()=>{if(!raf)raf=requestAnimationFrame(update);};
  addEventListener('scroll',request,{passive:true});
  addEventListener('resize',request,{passive:true});
  addEventListener('pageshow',request);
  settle.addEventListener?.('change',request);
  request();
})();
