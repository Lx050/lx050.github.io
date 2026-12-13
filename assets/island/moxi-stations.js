/* Independent workbench; positions are the aisle side of the real tables. */
(function(global){
  'use strict';
  const stations=[
    {id:'write',x:-1.4,z:-5.95,label:'前桌 · 亲手留一笔'},
    {id:'select',x:1.4,z:.1,label:'中桌 · 选一段笔意'},
    {id:'archive',x:1.4,z:6.7,label:'后架 · 收好样张'}
  ];
  function locate(x,z){
    return stations.find(p=>Math.hypot(x-p.x,z-p.z)<1.9)||null;
  }
  function create({pause,focus}){
    const $=id=>document.getElementById(id), dialog=$('explore-ink-dialog'),frame=$('explore-ink-frame'),openButton=$('explore-ink-workbench');
    let station=null,trigger=null;
    function close(){
      if(!dialog.open)return;
      dialog.close();
    }
    dialog.addEventListener('close',()=>{
      frame.removeAttribute('src');pause();
      if(trigger&&!trigger.hidden)trigger.focus();else focus();
      trigger=null;
    });
    openButton.onclick=()=>{
      if(!station||dialog.open)return;
      trigger=openButton;pause();frame.src='prototypes/moxi-workbench.html?station='+station.id;
      dialog.showModal();$('explore-ink-close').focus();
    };
    $('explore-ink-close').onclick=close;
    global.addEventListener('message',e=>{
      if(e.origin===global.location.origin&&e.source===frame.contentWindow&&e.data==='close-moxi-station')close();
    });
    return {get isOpen(){return dialog.open;},update(x,z){
      station=locate(x,z);openButton.hidden=!station;
      if(station)openButton.textContent=station.label;
    }};
  }
  global.IslandMoxiStations={locate,create};
})(typeof window==='object'?window:globalThis);
