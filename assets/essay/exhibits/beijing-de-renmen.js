// The crowd stays put. Only the two people we have learned to recognise move.
(() => {
  'use strict';
  const root=document.querySelector('.crowd-night');
  if(!root)return;
  const reed=root.querySelector('.crowd-reed'),silk=root.querySelector('.crowd-silk');
  const lines=root.querySelectorAll('.crowd-couplet span');
  const acts=root.querySelector('.crowd-acts'),buttons=[...acts.querySelectorAll('button')];
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const ctx=root.querySelector('canvas').getContext('2d');
  if(!ctx)return;
  const words=[['暗也是背景，','人也是背景。'],['但你我','可以相识。'],['即为离人，','不再相聚。']];
  const states=[[.64,1,1,0],[.338,1.16,1,1],[1.93,.72,0,0]];
  let at=states[0],stage=0,frame;
  function paint([distance,scale,visibility,light],arrival){
    for(const [person,side] of [[reed,-1],[silk,1]]){
      person.style.transform='translateX('+(distance*100*side)+'%) scale('+scale+') rotate('+(-side*light*3)+'deg)';
      person.style.opacity=visibility;
    }
    ctx.clearRect(0,0,1536,850);
    // The night, overpainted in ink. Two small stars remain after the figures go.
    ctx.globalAlpha=light*.53;
    const veil=ctx.createRadialGradient(768,610,131,768,610,699);
    veil.addColorStop(0,'#06112400');veil.addColorStop(1,'#030915');
    ctx.fillStyle=veil;ctx.fillRect(0,0,1536,850);
    ctx.globalAlpha=light*.72;
    const lightspot=ctx.createRadialGradient(768,528,0,768,528,230);
    lightspot.addColorStop(0,'#ffd3929e');lightspot.addColorStop(1,'#e48e2300');
    ctx.fillStyle=lightspot;ctx.fillRect(538,298,460,460);
    for(const side of [-1,1]){
      const gap=1-visibility, pos=768+side*(103-69*light+155*gap);
      const y=221-47*light+side*(gap*69+8);
      for(let i=0;i<202;i++){
        const t=i/201,q=i*2.399963,d=Math.sin(q)*13.5*Math.sin(t*12);
        const x=pos+side*(54*Math.sin(6*t)+d+112*gap*t);
        ctx.globalAlpha=(1-t)*(.28+.63*light+.44*gap);
        ctx.fillStyle=i%3?'#ffe8b7':'#f3ba77';
        ctx.beginPath();ctx.arc(x,y+t*381+Math.sin(q)*8,.68+.85*Math.abs(Math.cos(q)),0,Math.PI*2);ctx.fill();
      }
      ctx.globalAlpha=.78+light*.2;
      const star=ctx.createRadialGradient(pos,y,0,pos,y,30+light*14);
      star.addColorStop(0,'#fff4cb');star.addColorStop(.15,'#ffdf95a3');star.addColorStop(1,'#ffbe5900');
      ctx.fillStyle=star;ctx.fillRect(pos-46,y-46,92,92);
      ctx.fillStyle='#fff8d8';ctx.beginPath();ctx.arc(pos,y,3+light*2,0,Math.PI*2);ctx.fill();
    }
    if(arrival>0&&arrival<1){
      ctx.globalAlpha=Math.sin(arrival*Math.PI)*.72;
      for(let i=0;i<127;i++){
        const x=arrival*1700-200+160*Math.sin(2.399*i),y=565+Math.cos(i*5)*113+32*Math.sin(x/270+i);
        ctx.fillStyle=i%3?'#ffd8a6':'#fef2d6';
        ctx.beginPath();ctx.ellipse(x,y,1.5+i%6,.87,Math.sin(x/170+i)*.3,0,Math.PI*2);ctx.fill();
      }
    }
    ctx.globalAlpha=1;
  }
  function select(i){
    if(stage===i)return;
    stage=i;cancelAnimationFrame(frame);
    buttons.forEach((button,k)=>button.setAttribute('aria-pressed',String(k===i)));
    lines.forEach((line,k)=>line.textContent=words[i][k]);
    const start=performance.now(),prior=at;
    function move(now){
      const t=reduce.matches?1:Math.max(0,Math.min(1,(now-start)/(i===2?1830:1340)));
      const smooth=(1-Math.cos(t*Math.PI))*.5;
      at=states[i].map((value,k)=>prior[k]+(value-prior[k])*smooth);
      paint(at,t);if(t<1)frame=requestAnimationFrame(move);
    }
    move(start);
  }
  buttons.forEach((button,i)=>button.addEventListener('click',()=>select(i)));
  const art=root.querySelector('.crowd-frame');
  art.style.cursor='pointer';art.addEventListener('click',()=>select((stage+1)%3));
  acts.hidden=false;paint(at,1);
})();
