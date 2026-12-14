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
