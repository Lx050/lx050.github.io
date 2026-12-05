/* 旧庭院 · touch controls for the exploration world.
   Top: place name (tap for the map) and a ⋯ menu that holds the topbar tools.
   Bottom left: the stick. Bottom right: a 2 × 2 thumb cluster
     [boost] [vehicle]
     [second][primary]
   whose buttons change with the vehicle. Above the cluster, a context button appears only
   when there is something to do: enter the nearby building, or the next step of a level. */
(function(){'use strict';
const $=id=>document.getElementById(id),body=document.body;
const bar=document.querySelector('.topbar'),tools=bar&&bar.querySelector('.tools');if(!bar||!tools)return;

// ── ⋯ menu ──
const menuBtn=document.createElement('button');menuBtn.id='hud-menu-button';menuBtn.type='button';menuBtn.textContent='⋯';
menuBtn.setAttribute('aria-label','更多：进度、天时、天气、回起点、文本目录、音乐');menuBtn.setAttribute('aria-expanded','false');menuBtn.setAttribute('aria-haspopup','true');
bar.appendChild(menuBtn);
const setMenu=open=>{body.classList.toggle('hud-menu-open',open);menuBtn.setAttribute('aria-expanded',String(open));if(open)setModes(false);};
menuBtn.addEventListener('click',e=>{e.stopPropagation();setMenu(!body.classList.contains('hud-menu-open'));});
tools.addEventListener('click',e=>{if(e.target.closest('button'))setMenu(false);});

// ── thumb cluster and context button ──
const hud=document.createElement('div');hud.id='touch-hud';
hud.innerHTML='<div id="hud-context" hidden><span id="hud-context-label"></span><div id="hud-context-actions"><button type="button" id="hud-context-main"></button><button type="button" id="hud-context-alt"></button></div></div>'+
  '<button type="button" id="hud-mode" aria-haspopup="true" aria-expanded="false" aria-controls="hud-modes"><span id="hud-mode-name">步行</span><small>切换</small></button>'+
  '<div id="hud-modes" role="group" aria-label="移动方式" hidden>'+[['WALK','步行'],['CAR','车'],['BOAT','船'],['FLY','飞行']].map(([m,n])=>'<button type="button" data-hud-travel="'+m+'">'+n+'</button>').join('')+'</div>';
document.body.appendChild(hud);
const modeBtn=$('hud-mode'),modes=$('hud-modes');
function setModes(open){modes.hidden=!open;modeBtn.setAttribute('aria-expanded',String(open));body.classList.toggle('hud-modes-open',open);}
modeBtn.addEventListener('click',e=>{e.stopPropagation();setModes(modes.hidden);if(!modes.hidden)setMenu(false);});
modes.addEventListener('click',e=>{const b=e.target.closest('[data-hud-travel]');if(!b)return;const real=document.querySelector('.explore-transports [data-travel="'+b.dataset.hudTravel+'"]');if(real)real.click();setModes(false);});
document.addEventListener('pointerdown',e=>{
  if(body.classList.contains('hud-menu-open')&&!e.target.closest('.tools,#hud-menu-button'))setMenu(false);
  if(!modes.hidden&&!e.target.closest('#hud-modes,#hud-mode'))setModes(false);
},true);
document.addEventListener('keydown',e=>{if(e.key==='Escape'){setMenu(false);setModes(false);}});

// the place name opens the map too
document.addEventListener('click',e=>{if(body.classList.contains('touch')&&e.target.closest('#explore-location')){const b=$('explore-map-button');if(b)b.click();}});

let ctxMain=null,ctxAlt=null;
$('hud-context-main').addEventListener('click',()=>{if(ctxMain)ctxMain.click();});
$('hud-context-alt').addEventListener('click',()=>{if(ctxAlt)ctxAlt.click();});
const words=el=>el?(el.firstChild&&el.firstChild.nodeType===3?el.firstChild.textContent:el.textContent).trim():'';
const NAMES={WALK:'步行',CAR:'车',BOAT:'船',FLY:'飞行'};

function sync(){
  if(!body.classList.contains('exploring')){body.removeAttribute('data-hud-mode');return;}
  const pressed=document.querySelector('.explore-transports [data-travel][aria-pressed="true"]'),mode=pressed?pressed.dataset.travel:'WALK';
  if(body.dataset.hudMode!==mode){body.dataset.hudMode=mode;$('hud-mode-name').textContent=NAMES[mode];
    modes.querySelectorAll('[data-hud-travel]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.hudTravel===mode)));
    const s=$('sprint');if(s)s.textContent=mode==='WALK'?'疾行':'加速';}
  const level=$('explore-level'),label=$('explore-level-label')?.textContent||'',inLevel=!!level&&!level.hidden&&label.startsWith('当前关卡');
  const nearby=!!level&&!level.hidden&&!inLevel,guide=$('explore-guidance'),guiding=!!guide&&!guide.hidden&&!inLevel;
  body.classList.toggle('hud-level',inLevel);body.classList.toggle('hud-sheet',!!level&&level.dataset.expanded==='true');body.classList.toggle('hud-guide',guiding);
  // context button
  const ctx=$('hud-context');let text='',main=null,alt=null;
  if(inLevel){const i=$('explore-interact'),l=$('explore-leave');if(i&&!i.hidden){main=i;}alt=l&&!l.hidden?l:null;text='关卡进行中';}
  else if(nearby&&mode==='WALK'){main=$('explore-enter');alt=$('explore-read');text='附近 · '+($('explore-level-title')?.textContent||'');}
  ctxMain=main&&!main.hidden?main:null;ctxAlt=alt&&!alt.hidden?alt:null;
  const on=!!(ctxMain||ctxAlt)&&level.dataset.expanded!=='true';
  ctx.hidden=!on;
  if(on){$('hud-context-label').textContent=text;const m=$('hud-context-main'),a=$('hud-context-alt');
    m.hidden=!ctxMain;if(ctxMain)m.textContent=words(ctxMain);a.hidden=!ctxAlt;if(ctxAlt)a.textContent=inLevel?'退出':(words(ctxAlt)==='自由阅读'?'阅读':words(ctxAlt));}
}
setInterval(sync,150);sync();
})();
