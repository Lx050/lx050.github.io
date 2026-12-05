/* 旧庭院 · folds the topbar tools (time of day, weather, return, text view, music) into one menu on touch screens. */
(function(){'use strict';
const bar=document.querySelector('.topbar'),tools=bar&&bar.querySelector('.tools');if(!bar||!tools)return;
const btn=document.createElement('button');btn.id='hud-menu-button';btn.type='button';btn.textContent='⋯';
btn.setAttribute('aria-label','更多：天时、天气、回起点、文本目录、音乐');btn.setAttribute('aria-expanded','false');btn.setAttribute('aria-haspopup','true');
bar.appendChild(btn);
const set=open=>{document.body.classList.toggle('hud-menu-open',open);btn.setAttribute('aria-expanded',String(open));};
btn.addEventListener('click',e=>{e.stopPropagation();set(!document.body.classList.contains('hud-menu-open'));});
// a choice in the menu closes it, except the weather picker which needs its own tap
tools.addEventListener('click',e=>{if(e.target.closest('button'))set(false);});
document.addEventListener('pointerdown',e=>{if(document.body.classList.contains('hud-menu-open')&&!e.target.closest('.tools,#hud-menu-button'))set(false);},true);
document.addEventListener('keydown',e=>{if(e.key==='Escape')set(false);});
})();
