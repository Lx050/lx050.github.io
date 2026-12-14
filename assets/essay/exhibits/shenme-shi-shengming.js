// A moving magnification within the original cell. What is uncovered remains
// as a thin gold trace even after returning the lens to the original scale.
(() => {
  'use strict';
  const root = document.querySelector('.microcosm');
  if(!root) return;
  const field=root.querySelector('.micro-field'), img=field.querySelector('img');
  const ctx=field.querySelector('canvas').getContext('2d');
  const input=root.querySelector('input'), controls=root.querySelector('.micro-controls');
  if(!ctx)return;
  const {sin,cos,PI} = Math, turn=2*PI;
  const cx=953,cy=425, step=2.399963229728653;
  let frontier=0,frame;
  function draw(){
    frame=0;
    const t=Number(input.value)/100;
    frontier=Math.max(t,frontier);
    ctx.clearRect(0,0,1536,850);
    if(frontier<=0)return;
    const radius=77+258*t;
    if(t>0){
      const ratio=1+5*t,source=radius/ratio;
      ctx.save();ctx.beginPath();ctx.arc(cx,cy,radius,0,turn);ctx.clip();
      ctx.drawImage(img,cx-source,cy-source,2*source,2*source,cx-radius,cy-radius,2*radius,2*radius);
      const dye=ctx.createRadialGradient(cx,cy,0,cx,cy,radius);
      dye.addColorStop(0,'rgba(9,42,45,'+t*.72+')');
      dye.addColorStop(.65,'rgba(3,20,23,'+t*.86+')');
      dye.addColorStop(1,'rgba(20,52,54,.56)');
      ctx.fillStyle=dye;ctx.fillRect(cx-radius,cy-radius,radius*2,radius*2);
      // Growth is not a zoom on the bitmap: two crowded membranes pull apart.
      for (let side of [-1,1]){
        const x0=cx+side*radius*t*.443, y0=cy+side*radius*t*.16;
        const R=radius*(.52-.18*t);
        for(let i=0;i<16;i++){
          ctx.beginPath();
          for(let j=0;j<220;j++){
            const a=j*turn/220;
            const rr=R*(1+i*.009+.069*sin(a*3+t*8)+.027*sin(a*13+i*.17)+.017*cos(a*31));
            ctx.lineTo(x0+rr*cos(a),y0+rr*sin(a));
          }
          ctx.closePath();ctx.strokeStyle=i%2?'#e5d299':'#b4f4d0';ctx.lineWidth=.78;
          ctx.globalAlpha=t*(.23+.19*cos(i));ctx.stroke();
        }
        for(let i=0;i<1270;i++){
          const a=i*step+side*t+.083*cos(i*.17),rr=R*(.065+Math.sqrt(i/1270))*(.98+.085*sin(a*3+t*8));
          const d=1+.94*cos(i*4.62);
          ctx.fillStyle=i%4?'#ffdd92':'#b4fbd1';ctx.globalAlpha=t*(.45+.32*sin(i));
          ctx.beginPath();ctx.ellipse(x0+rr*cos(a),y0+rr*sin(a),d+.22,d*.86,a,0,turn);ctx.fill();
        }
        const spark=ctx.createRadialGradient(x0,y0,0,x0,y0,R*.67);
        spark.addColorStop(0,'#fff9c5');spark.addColorStop(.31,'#e6b458a6');spark.addColorStop(1,'#d3761900');
        ctx.fillStyle=spark;ctx.globalAlpha=t;ctx.fillRect(x0-R,y0-R,R*2,R*2);
      }
      ctx.restore();
      ctx.strokeStyle='#ffe8bd99';ctx.lineWidth=1.4;
      ctx.beginPath();ctx.arc(cx,cy,radius,0,turn);ctx.stroke();
    }
    // Irreversibility: the reader's furthest reach becomes an orbit of motes.
    for(let i=0;i<frontier*400;i++){
      const p=i/400,r=89+262*p,q=turn*2.3*p-.6,rr=r+4*cos(i*step);
      ctx.fillStyle=i%6?'#ffe9aa':'#ceffdd';
      ctx.globalAlpha=.34+.29*sin(i*step);
      ctx.beginPath();ctx.arc(cx+cos(q)*rr,cy+sin(q)*rr,.7+1.5*Math.abs(sin(i*step)),0,turn);ctx.fill();
    }
    ctx.globalAlpha=1;
  }
  function update(){
    const value=Number(input.value);
    input.style.setProperty('--scale',value+'%');
    input.setAttribute('aria-valuetext',value===0?(frontier?'回望星河，已见的轨迹仍在':'细胞与星河'):value+'%，'+(value<45?'细胞放大':value<86?'细胞逐渐分开':'两个细胞各自成形'));
    if(!frame)frame=requestAnimationFrame(draw);
  }
  function start(){
    if(!img.naturalWidth||!controls.hidden)return;
    controls.hidden=false;
    input.addEventListener('input',update);
    controls.querySelector('button').addEventListener('click',()=>{input.value='0';update()});
  }
  if(img.complete)start();else img.addEventListener('load',start,{once:true});
})();
