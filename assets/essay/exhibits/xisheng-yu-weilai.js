// 同一组星点不移动；随观看的先后，显现的是星座、叶脉或水纹。
(() => {
  const work = document.querySelector('.exhibit-xisheng');
  if (!work) return;
  const phases = work.querySelector('.dew-phases');
  const verses = [...work.querySelectorAll('.dew-lines span')];
  const passages = [
    ['如脊梁竖挺，', '如浩然之气充塞，', '如与万物的呼吸共振。'],
    verses.map(line => line.textContent),
    ['面对焦虑，允许它存在，', '但不去管它，让它表现出来，', '而不是被积压。']
  ];
  [...phases.children].forEach((step, index) => {
    step.addEventListener('click', () => {
      work.dataset.phase = String(index);
      [...phases.children].forEach(item => item.setAttribute('aria-pressed', String(item === step)));
      verses.forEach((line, i) => { line.textContent = passages[index][i]; });
    });
  });
  phases.hidden = false;
})();
/* One group of points travels out of the cover and through the five chapters. */
(() => {
 const E=document.body, $$=(sel,c=document)=>[...c.querySelectorAll(sel)], $=(sel,c=document)=>c.querySelector(sel);
 if(E.dataset.essay!=='xisheng-yu-weilai')return;
 const T=$('#weft-tape-dew'), canvas=$('.cover .art-constellation .ink-art'), chapters=$$('main .chapter');
 if(!T || !canvas || chapters.length!==5)return;
 const figs=$$('figure',T);
 if(figs.length!==5)return;
 const svgNS='http://www.w3.org/2000/svg';
 const make=(name,attrs,container)=>{const el=document.createElementNS(svgNS,name);Object.entries(attrs).forEach(([k,v])=>el.setAttribute(k,v));container?.appendChild(el);return el;};
 const f=x=>x.toFixed(2), m=Math, clamp=(n,a=0,b=1)=>m.max(a,m.min(b,n)), mix=(a,b,t)=>a+(b-a)*t;
 const smooth=t=>{t=clamp(t);return t*t*(3-2*t)};
 const ease=(v,l,u)=>smooth((v-l)/m.max(u-l,.01));
 const variation=(i,j)=>{const n=m.sin((i+1)*92.763+(j+1)*38.413)*43758.5453;return n-m.floor(n)};
 const interior=[
    'M56 196Q167 188 226 161Q252 126 244 66M222 162Q252 148 275 143M228 146Q191 125 177 116M229 131Q263 113 300 114M237 110Q214 87 203 84M240 99Q257 77 283 77',
    'M65 191Q128 187 163 191Q197 197 224 189T347 184M91 209Q155 212 191 206M271 205Q319 202 379 198M223 182Q228 151 223 120M224 174Q212 158 205 155',
    'M53 127Q161 200 315 115Q351 100 379 151M71 167Q176 62 274 171Q322 184 359 163M127 88Q183 146 229 138Q262 130 300 95M149 191Q173 161 212 158T342 153',
    'M76 199Q222 152 382 130M120 189Q166 149 187 111M164 174Q206 176 229 192M183 167Q219 131 243 88M220 156Q254 164 293 183M254 146Q287 113 306 79M279 143Q317 146 340 163M319 134Q342 114 352 106',
    'M60 193Q119 202 190 193T388 195M90 210Q161 225 209 210T355 209M164 175Q190 170 212 177M240 178Q273 171 311 173'
 ];
 const palette=['#f2ce9e','#a76547','#507466','#edd19a','#7a8e85'];
 const salt=['#9bb5a6','#ae8062','#809486','#83aea1','#8a8674'];
 const N=96, seed=Array.from({length:N},(_,i)=>[variation(i,0),variation(i,1),variation(i,2)]);
 const guide=[
  [[54,200],[121,198],[169,192],[215,178],[231,151],[229,129],[238,107],[249,83],[243,57],[275,78],[316,87],[333,123],[307,157],[278,174],[248,193],[214,213],[156,220],[114,214],[68,209]],
  [[46,182],[90,176],[130,175],[173,178],[211,186],[225,170],[235,153],[229,122],[222,102],[220,141],[236,177],[273,183],[305,178],[337,173],[382,177],[398,184],[342,194],[279,205],[141,203]],
  [[53,127],[88,104],[119,93],[155,109],[199,131],[222,136],[244,116],[267,85],[298,94],[335,130],[381,149],[399,150],[365,171],[325,176],[292,156],[267,144],[238,160],[204,177],[167,194],[137,193],[94,165],[58,139]],
  [[60,211],[120,183],[145,144],[179,99],[225,84],[266,71],[310,81],[346,97],[375,120],[386,128],[357,151],[323,167],[280,189],[240,197],[190,197],[154,190],[110,198],[74,206]],
  [[54,190],[106,194],[151,194],[193,190],[226,187],[251,193],[289,198],[331,196],[385,189],[361,180],[313,174],[267,175],[225,177],[180,183],[134,187],[110,188],[72,189]]
 ];
 function point(path,u){
  u=clamp(u)*(path.length-1);
  const i=m.min(path.length-2,m.floor(u)),t=u-i;
  return [mix(path[i][0],path[i+1][0],t),mix(path[i][1],path[i+1][1],t)];
 }
 function pattern(i,t){
  return seed.map(([a,b,c],j)=>{
   let [x,y]=point(guide[i],j<62?j/61:a);
   if(i===0){if(j>=62){x=mix(x,38+377*a,c*.82);y=mix(y,37+190*b,c*.87);}y+=m.sin(j*.28+t*1.92)*3.1;x+=m.sin(j*.52+t*.94)*1.8;}
   if(i===1){y+=m.sin(j*1.9+t*4.1)*3.4+(j<62?0:(c-.42)*(87-41*t));x+=m.sin(j*.38+t*2.72)*2.8;}
   if(i===2){x+=m.cos(j*.3+t*2.49)*22*c;y+=m.sin(j*.48+t*(.67+j*.013)+c*4)*25*(.3+c*.88);if(j>=62){x=mix(x,98+252*a,c);y=mix(y,76+126*b,.85);}}
   if(i===3){y+=m.sin(j*.21+t*2.1)*2.1;if(j>=62){x+=(a-.5)*139*c;y+=(b-.47)*96*c;}}
   if(i===4){y+=m.sin(x*.087-t*4-c)*(2+10*c)*(1-t*.46);if(j>=58&&j<78){x=225+(a-.5)*(9+10*t);y=mix(107,187,clamp(t*.7+(j-58)/24));}if(j>=78){x=mix(225+5*(b-.5),x,.6+t*.16);y+=8+10*c;}}
   return [x,y,.42+c*(i===2?1.54:.93)+(j%19===0?.89:0)];
  });
 }
 const line=(pts,step=3)=>pts.filter((_,j)=>j%step===0).map(([x,y],j)=>(j?'L':'M')+f(x)+' '+f(y)).join('');
 const holders=figs.map((F,i)=>{
  const p=$$('.pass-text p',chapters[i])[i===2||i===3?1:0];
  if(!p)return null;
  if(i===3)p.after(F);else p.before(F);
  const ring=$('.weft-rings',F);
  const dots=seed.map(([a,b,c],j)=>make('circle',{r:.4+c,fill:j%7===0?'#faded0':palette[i],opacity:.35+.6*c},$('.weft-grains',F)));
  return {F,dots,structure:$('.weft-structure',F),pool:$('.weft-pool',F),drop:$('.weft-drop',F),curve:$('.weft-thread',F),reflect:$('.weft-reflect',F),anchor:$('.weft-anchor',F),ring};
 });
 if(holders.some(x=>!x))return;
 const fly=$('.weft-bridge',T), sky=$('svg',fly), shape=$('.weft-bridge-symbol',fly);
 T.after(fly);
 const trail=make('path',{fill:'none',stroke:'currentColor','stroke-width':1.35,'stroke-linecap':'round','stroke-linejoin':'round'},shape);
 const dots=seed.slice(0,44).map(([a,b,c],i)=>make('circle',{r:.85+c*1.18,opacity:.45+c*.55},shape));
 const pulse=make('circle',{r:5,fill:'currentColor'},shape);
 const red=matchMedia('(prefers-reduced-motion:reduce)');
 let motion=0,last=-1,dirty=true,charts=[],bounds=[],origin,navH=65;
 function local(board,i,t,light){
  const P=pattern(i,t),p=line(P.slice(0,61));
  board.structure.setAttribute('d',interior[i]);
  board.structure.style.strokeDasharray=i===2?'2 5':'none';
  board.structure.style.opacity=f(.26+.68*t);
  const highlights=[
    [243,81,31],[225,117,58*(1-(t*.7))],[227,136,38],[253,151,58],[225,188,52]
  ];
  const [ax,ay,ar]=highlights[i];
  board.pool.setAttribute('cx',ax);board.pool.setAttribute('cy',ay);board.pool.setAttribute('r',f(ar));
  board.pool.setAttribute('opacity',f((i===1?.83:.38)*(1-t*.62)));
  if(i===4){
   board.drop.setAttribute('transform','translate(225 '+f(mix(113,188,t))+') scale('+f(1-.57*t)+')');
   board.drop.setAttribute('opacity',f(1-ease(t,.66,.92)));
  }else board.drop.setAttribute('opacity','0');
  board.F.dataset.weftProgress=f(t);
  board.curve.setAttribute('d',p);board.reflect.setAttribute('d',p);
  board.curve.setAttribute('opacity',f(i===4?.31+.42*(1-t):.36+.6*light));
  board.dots.forEach((el,j)=>{
    el.setAttribute('cx',f(P[j][0]));el.setAttribute('cy',f(P[j][1]));
    el.setAttribute('r',f(P[j][2]));el.setAttribute('opacity',f(.33+.65*seed[j][2]));
  });
  const [x,y]=P[[26,27,38,28,14][i]];
  board.anchor.setAttribute('cx',f(x));board.anchor.setAttribute('cy',f(y));board.anchor.setAttribute('r',f(2.5+.64*light));
  if(board.ring){
    board.ring.setAttribute('transform','translate(225 188) scale('+f(.18+.9*t)+' '+f(.26+.78*t)+') translate(-225 -188)');
    board.ring.setAttribute('opacity',f(.73-.45*t));
  }
 }
 function build(){
  const Y=scrollY,H=innerHeight,W=innerWidth;
  sky.setAttribute('viewBox','0 0 '+W+' '+H);
  navH=$('.chapter-nav').getBoundingClientRect().height;
  const C=canvas.getBoundingClientRect();
  origin={x:C.left+C.width*.73,y:C.top+Y+C.height*.42,start:m.max(0,C.bottom+Y-H*.6)};
  charts=holders.map(({F},i)=>{
   const R=F.getBoundingClientRect(),P=F.parentElement.getBoundingClientRect();
   return {top:R.top+Y,end:R.bottom+Y,enter:R.top+Y-m.max(H*.51,navH+81),
     leave:R.bottom+Y-m.min(H*.252,209), x:R.left+R.width*.5,cy:R.top+Y+R.height*.48,
     w:R.width,h:R.height,edge:m.max(W<760?13:29,P.left-(W<760?13:43))};
  });
  bounds=$$('.cover h1,.cover .byline,.cover .tk,.cover-top span,.cover .start,.chapter .pass-text p,.chapter h2,.chapter-hint').flatMap(el=>{
   const r=document.createRange(),it=document.createTreeWalker(el,NodeFilter.SHOW_TEXT),a=[];
   for(let t=it.nextNode();t;t=it.nextNode()){
    if(!t.textContent.trim())continue;
    r.selectNodeContents(t);
    for(const z of r.getClientRects())if(z.width>0&&z.height>0)a.push([z.left-4,z.right+4,z.top+Y-3,z.bottom+Y+3]);
   }return a;
  });
 }
 function travel(i,j,k,x,y,width,alpha){
  const W=innerWidth,H=innerHeight,Y=scrollY;
  const radius=width*.54, vertical=width*.36;
  for(const [l,r,t,b] of bounds){
   const dx=m.max(x-r,l-x,0),dy=m.max(y+Y-b,t-y-Y,0);
   if(dx>radius+10||dy>vertical+7)continue;
   alpha*=smooth((m.hypot(dx/(radius+10),dy/(vertical+7))-.07)*1.1);
   if(alpha<.08)break;
  }
  fly.hidden=alpha<.06||y<navH+6&&Y>origin.start+145;
  if(fly.hidden)return;
  const A=pattern(i,k),B=pattern(j,k), P=A.map(([x,y,r],n)=>[mix(x,B[n][0],k),mix(y,B[n][1],k),r]);
  shape.setAttribute('color',k<.55?palette[i]:palette[j]);
  shape.setAttribute('opacity',f(alpha));
  shape.setAttribute('transform','translate('+f(clamp(x,11,W-11))+' '+f(y)+') scale('+f(width/450)+') translate(-225 -135)');
  trail.setAttribute('d',line(P.slice(0,60),3));
  dots.forEach((e,n)=>{
   const [x,y]=P[n];e.setAttribute('cx',f(x));e.setAttribute('cy',f(y));e.setAttribute('fill',n%11===0?'#fff0d9':k<.55?palette[i]:salt[j]);
  });
  pulse.setAttribute('cx',f(P[37][0]));pulse.setAttribute('cy',f(P[37][1]));
 }
 function frame(){
  motion=0;
  if(red.matches||E.classList.contains('text-only')){fly.hidden=true;return}
  if(dirty){build();dirty=false;last=-1}
  const Y=scrollY,H=innerHeight,W=innerWidth;
  if(last===Y)return;last=Y;
  charts.forEach((R,i)=>{
    if(Y+H+24<R.top||Y-24>R.end)return;
    const t=clamp((Y+H*(i===4?.72:.66)-R.top)/(R.h+H*(i===4?.13:.43)));
    local(holders[i],i,t,t);
  });
  const leave=ease(Y,origin.start,origin.start+H*.49);
  E.style.setProperty('--at-opening',f(1-.68*leave));
  if(Y<origin.start+8){fly.hidden=true;fly.dataset.phase='cover';return}
  const current=charts.findIndex(R=>Y>=R.enter&&Y<=R.leave);
  if(current>=0){fly.hidden=true;fly.dataset.phase='page-'+(current+1);return}
  const next=charts.findIndex(R=>Y<R.enter);
  if(next===0){
   const R=charts[0], t=ease(Y,origin.start,R.enter), mid=R.edge, up=origin.y-Y;
   const x=t<.52?mix(origin.x,mid,ease(t,.04,.52)):mix(mid,R.x,ease(t,.59,1));
   const y=mix(up,clamp(R.cy-Y,navH+57,H*.54),ease(t,.1,1));
   const w=mix(m.min(W*.63,410),m.min(W*.43,R.w*.88),t)*(1-.7*m.sin(t*m.PI));
   fly.dataset.phase='launch';travel(0,0,t,x,y,w,.97*leave);
  }else if(next>0){
   const A=charts[next-1],B=charts[next],t=ease(Y,A.leave,B.enter);
   const x=t<.24?mix(A.x,A.edge,ease(t,0,.24)):t>.77?mix(B.edge,B.x,ease(t,.77,1)):mix(A.edge,B.edge,t);
   const y=mix(clamp(A.cy-Y,navH+21,H*.47),clamp(B.cy-Y,navH+21,H*.45),t);
   const w=(W<760?29:94)+m.pow(m.abs(t-.5)*2,3.6)*m.min(B.w*.65,132);
   fly.dataset.phase='travel-'+next;travel(next-1,next,t,x,y,w,.93);
  }else{fly.hidden=true;fly.dataset.phase='water';}
 }
 function ask(reflow=false){if(reflow){dirty=true;last=-1}if(!motion)motion=requestAnimationFrame(frame)}
 let text=E.classList.contains('text-only');
 function adapt(){
   E.classList.toggle('has-weft',!red.matches&&!E.classList.contains('text-only'));
   if(red.matches){fly.hidden=true;E.style.removeProperty('--at-opening');}
   ask(true);
 }
 addEventListener('scroll',()=>ask(),{passive:true});
 ['resize','pageshow','hashchange','popstate'].forEach(e=>addEventListener(e,()=>ask(true)));
 if('ResizeObserver' in window)new ResizeObserver(()=>ask(true)).observe(E);
 if('MutationObserver' in window)new MutationObserver(()=>{const v=E.classList.contains('text-only');if(text!==v){text=v;adapt();}}).observe(E,{attributes:true,attributeFilter:['class']});
 if(red.addEventListener)red.addEventListener('change',adapt);else red.addListener(adapt);
 document.fonts?.ready.then(()=>ask(true));
 adapt();
})();
