
(() => {
'use strict';
if(new URLSearchParams(location.search).has('architectureQA')){window.__courtyardErrors=[];window.addEventListener('error',e=>window.__courtyardErrors.push(e.message));window.addEventListener('unhandledrejection',e=>window.__courtyardErrors.push(String(e.reason)));}
let explorationWorld=null;
const explorationEnabled=!new URLSearchParams(location.search).has('courtyard');
let butterflySea=null; // Landmark #23 metre-space deck and collision field.
// Wave 1 · metres. Human geometry is deliberately never scaled with the world.
const WORLD=Object.freeze({PLAYER_HEIGHT:1.7,ISLAND_RADIUS:150,INNER_RING:70,OUTER_RING:124,
  TERRACE_RADIUS:15,PATH_WIDTH:3,APPROACH_LENGTH:21,STEP_HEIGHT:.15,STEP_DEPTH:.4,
  LANTERN_HEIGHT:2.4,TORII_HEIGHT:13,TORII_Z:37,WATER_Y:-18,WATER_RADIUS:1500,
  SKY_RADIUS:1800,CELESTIAL_RADIUS:1100,FOG_NIGHT:.0024,FOG_DAY:.0018,
  CAMERA_FOV:40,CAMERA_FAR:2400,CAMERA_DISTANCE:6.5,CAMERA_PITCH:.2,
  CAMERA_CLEARANCE:1.0,VIEW_K:.5,VIEW_K_PORTRAIT:.62,BLOOM_THRESHOLD:2.8,BLOOM_STRENGTH:.18,
  CAMERA_MIN_PITCH:-.62,CAMERA_MAX_PITCH:1.25,CAMERA_MIN_DISTANCE:2.5,CAMERA_MAX_DISTANCE:16,SHADOW_RADIUS:70,SHADOW_MOBILE_RADIUS:40,
  MATH_SCALE:150/31.5,INTERACT_DISTANCE:9,LABEL_DISTANCE:100,LOD_DESKTOP:210,LOD_MOBILE:115});
// Every destination owns one physical landmark, a Sprite label, and a directory link.
const LINKS = [
  {zone:0,title:'墨息',desc:'数字毛笔书写，让落笔重新有温度。',url:'https://moxi.maniforld.com',x:-20,z:-19},
  {zone:0,title:'画韵新生',desc:'以 AI 修复古画，续写纸上的岁月。',url:'https://huayun.maniforld.com',x:-14,z:-19},
  {zone:0,title:'画韵新生·旧址',desc:'旧时的入口，留住最初的一笔。',url:'https://hyxs.art',x:-8,z:-19},
  {zone:0,title:'墨生',desc:'AI 古画修复，让旧墨再生。',url:'https://mosheng.maniforld.com',x:-20,z:-13},
  {zone:0,title:'暖聆',desc:'家人守护台，让牵挂有处安放。',url:'https://nuanling.maniforld.com',x:-14,z:-13},
  {zone:0,title:'暖聆App',desc:'把家人的守护，轻轻放进口袋。',url:'https://nuanling.maniforld.com/app/',x:-8,z:-13},
  {zone:0,title:'排版助手',desc:'整理文字的秩序，让表达更清晰。',url:'https://editor.maniforld.com',x:-20,z:-7},
  {zone:0,title:'金陵专利局',desc:'金陵专利局的线上入口。',url:'https://patent.maniforld.com',x:-12,z:-7},
  {zone:1,title:'RSS',desc:'用订阅，留住值得慢慢读的声音。',url:'https://rss.maniforld.com',x:-19,z:6},
  {zone:1,title:'Vaultwarden',desc:'一座安静的密码库，收好数字钥匙。',url:'https://vault.maniforld.com',x:-12,z:6},
  {zone:1,title:'API',desc:'LLM 网关，连接想法与智能。',url:'https://api.maniforld.com',x:-19,z:13},
  {zone:1,title:'标书',desc:'智能标书，让繁复工作更有条理。',url:'https://biaoshu.maniforld.com',x:-12,z:13},
  {zone:1,title:'Reme',desc:'家中守护，为日常多留一分安心。',url:'https://reme.maniforld.com',x:-15.5,z:20},
  {zone:2,title:'AI两年',desc:'关于 AI 两年的一份记录。',url:'https://ai-two-years.maniforld.com',x:7,z:-21},
  {zone:2,title:'凝结核列传',desc:'翻开《凝结核列传》。',url:'https://biographies.maniforld.com',x:13,z:-21},
  {zone:2,title:'从因到果',desc:'沿着线索，走进《从因到果》。',url:'https://causal-web.maniforld.com',x:19,z:-21},
  {zone:2,title:'哭泣的城市',desc:'在《哭泣的城市》里停留片刻。',url:'https://crying-city.maniforld.com',x:7,z:-15},
  {zone:2,title:'双星记',desc:'翻开故事，走近《双星记》。',url:'https://double-stars.maniforld.com',x:13,z:-15},
  {zone:2,title:'思想者的五个版本',desc:'走进《思想者的五个版本》。',url:'https://five-versions.maniforld.com',x:19,z:-15},
  {zone:2,title:'置身青媒内',desc:'从内部望见青媒的日常。',url:'https://inside-qingmei.maniforld.com',x:7,z:-9},
  {zone:2,title:'月雪',desc:'翻开《月雪》，留一点安静。',url:'https://moon-snow.maniforld.com',x:13,z:-9},
  {zone:2,title:'清样之前',desc:'在成为定稿之前，再读一遍。',url:'https://qingyang-before-proof.maniforld.com',x:19,z:-9},
  {zone:2,title:'拓片',desc:'走近《拓片》，触碰文字的纹理。',url:'https://rubbing.maniforld.com',x:7,z:-3},
  {zone:2,title:'未上色的蝴蝶',desc:'为尚未上色的故事，留一点想象。',url:'https://uncolored-butterfly.maniforld.com',x:14,z:-3},
  {zone:3,title:'MindCareAI',desc:'心理健康平台，给心事一个落脚处。',url:'https://k.playe.top',x:10,z:12},
  {zone:3,title:'GitHub',desc:'@Lx050 · 代码与想法生长的地方。',url:'https://github.com/Lx050',x:19,z:12},
  {zone:0,title:'AI-MAP',desc:'把撸串通道的路程，收成一张还能出发的图。',url:'https://aimap.maniforld.com',x:-48,z:-83.1},
  {zone:0,title:'我嘞个豆',desc:'拼豆图纸的工作台，一颗颗豆子自己亮起来。',url:'https://pd.maniforld.com',x:-81.4,z:-50.9},
  {zone:0,title:'席卡',desc:'给席间的每个名字，写一张刚刚好的卡片。',url:'https://xika.maniforld.com',x:-95.9,z:3.4},
  {zone:1,title:'链证融',desc:'企业经营与协同，让同一条链上的人彼此看见。',url:'https://lianzhengrong.maniforld.com',x:-115,z:56.1},
  {zone:1,title:'智能枢纽',desc:'让来往的服务，在同一座枢纽里停靠。',url:'https://smarthub.maniforld.com',x:-67.8,z:108.6},
  {zone:2,title:'合成大奶娃',desc:'翻开《合成大奶娃》，留一点被说出来的声音。',url:'https://bignaiwa.maniforld.com',x:103.6,z:75.2}
];
const ZONES = [
  {name:'作品',note:'造物之庭',x:-14,z:-13,color:0xc0563e,spawn:[-14,-3]},
  {name:'服务',note:'常明之灯',x:-15,z:12,color:0xa39773,spawn:[-8,9]},
  {name:'项目',note:'未完之书',x:13,z:-12,color:0x78928b,spawn:[3,-7]},
  {name:'连接',note:'彼此之桥',x:14,z:12,color:0xad8d72,spawn:[14,8]}
];
// Four sectors, two rings, no random positions. The first 8 / 5 / 11 / 2 monuments
// keep this tuned court. Entrances hung later keep the x,z written beside them.
const sectorBounds=[[176,272],[272,352],[60,176],[-8,60]],innerCounts=[3,2,4,1],laidOutCounts=[8,5,11,2];
ZONES.forEach((zone,zi)=>{
  const entries=LINKS.filter(e=>e.zone===zi),[a,b]=sectorBounds[zi],ni=innerCounts[zi],laid=Math.min(entries.length,laidOutCounts[zi]);
  entries.forEach((e,j)=>{
    if(j>=laid)return;
    const inside=j<ni,n=inside?ni:laid-ni,k=inside?j:j-ni,pad=inside?18:8;
    let angle=(zi===3?(inside?20:48):(n===1?(a+b)/2:a+pad+(b-a-2*pad)*k/(n-1)))*Math.PI/180;
    if(zi===2&&inside&&j>=2)angle=(j===2?135:163)*Math.PI/180;
    const r=(zi===3?!inside:inside)?WORLD.INNER_RING:WORLD.OUTER_RING;
    e.x=Math.sin(angle)*r;e.z=Math.cos(angle)*r;
  });
  const a0=(a+b)/2*Math.PI/180;zone.x=Math.sin(a0)*90;zone.z=Math.cos(a0)*90;
  zone.spawn=[Math.sin(a0)*32,Math.cos(a0)*32];
});
const terraceSites=LINKS.map((entry,index)=>{
  const r=Math.hypot(entry.x,entry.z),ux=entry.x/r,uz=entry.z/r;
  const steps=0, rise=0;
  return {index,x:entry.x,z:entry.z,ux,uz,radius:WORLD.TERRACE_RADIUS,steps,rise,
    baseY:rawTerrain(entry.x,entry.z),groundY:rawTerrain(entry.x,entry.z)+rise,
    start:r-WORLD.TERRACE_RADIUS-WORLD.APPROACH_LENGTH,ring:r};
});
function smooth01(t){t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);}
function rawTerrain(x,z){
  const r=Math.hypot(x,z),fade=smooth01((r-14)/30)*(1-smooth01((r-130)/20));
  return fade*(1.4*Math.sin(x*.035)*Math.cos(z*.031)+.8*Math.sin((x+z)*.047));
}
// Terrain, rendered paths, steps and player all use the same height field.
function terrainHeight(x,z){
  let y=rawTerrain(x,z);
  for(const t of terraceSites){
    const dx=x-t.x,dz=z-t.z,d=Math.hypot(dx,dz),along=dx*t.ux+dz*t.uz,side=-dx*t.uz+dz*t.ux;
    const flatten=1-smooth01((d-t.radius-2)/8);
    y=y*(1-flatten)+t.baseY*flatten;
    if(along< -t.radius&&along>=-t.radius-WORLD.APPROACH_LENGTH&&Math.abs(side)<4){
      const blend=(1-smooth01((Math.abs(side)-1.5)/2.5))*smooth01((along+t.radius+WORLD.APPROACH_LENGTH)/6);y=y*(1-blend)+t.baseY*blend;
    }
  }
  return y;
}
const $ = id => document.getElementById(id);
let started=false,ready=false,failed=false,nearest=null,previousFocus=null;
// Audio owns its own clock: neither render quality nor tab visibility changes it.
const bgm=(()=>{
  const button=$('bgm-button'),storageKey='garden-bgm',volume=.22,prefix='assets/audio/tracks/';
  let audio,context,gain,unavailable=false,wanted=true,request=0,failures=0;
  let order=[],pos=0,current=-1;
  let envelope={from:0,to:0,start:0,end:0};
  try{wanted=localStorage.getItem(storageKey)!=='off';}catch(error){/* Session preference still works. */}
  function showPlaying(playing){
    button.setAttribute('aria-pressed',String(playing));
    button.title=playing?'关闭背景音乐':'开启背景音乐';
    button.setAttribute('aria-label',button.title);
  }
  function disable(){
    unavailable=true;request++;showPlaying(false);button.disabled=true;button.hidden=true;
    try{if(audio)audio.pause();}catch(error){/* Audio must never interrupt the garden. */}
    try{if(context)context.close().catch(()=>{});}catch(error){/* Already closed. */}
  }
  function fadeTo(target,seconds){
    if(!gain)return;
    const now=context.currentTime;
    const progress=envelope.end>envelope.start?Math.max(0,Math.min(1,(now-envelope.start)/(envelope.end-envelope.start))):1;
    const cv=envelope.from+(envelope.to-envelope.from)*progress;
    gain.gain.cancelScheduledValues(now);
    gain.gain.setValueAtTime(cv,now);
    gain.gain.linearRampToValueAtTime(target,now+seconds);
    envelope={from:cv,to:target,start:now,end:now+seconds};
  }
  function reshuffle(){order=TRACKS.map((_,i)=>i);for(let i=order.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[order[i],order[j]]=[order[j],order[i]];}pos=0;}
  function pickNext(){if(!order.length||pos>=order.length)reshuffle();return order[pos++];}
  function loadTrack(i,fadeIn){
    const ticket=request;current=i;failures=0;
    try{audio.src=prefix+TRACKS[i].f;}catch(error){disable();return;}
    const playing=audio.play();
    if(playing&&playing.then)playing.then(()=>{if(ticket===request&&!unavailable)fadeTo(wanted?volume:0,fadeIn);}).catch(error=>{
      if(error&&error.name==='NotAllowedError'){wanted=false;fadeTo(0,.4);showPlaying(false);}
    });
  }
  function nextTrack(fadeIn=1.1){if(unavailable)return;if(failures>TRACKS.length){disable();return;}loadTrack(pickNext(),fadeIn);}
  function playbackFailure(){failures++;if(failures>TRACKS.length){disable();return;}loadTrack(pickNext(),.5);}
  function play(seconds){
    if(unavailable)return;
    const ticket=++request;
    try{
      if(!context){
        const AudioContext=window.AudioContext||window.webkitAudioContext;
        context=new AudioContext();gain=context.createGain();gain.gain.value=0;
        source=context.createMediaElementSource(audio);source.connect(gain);gain.connect(context.destination);
      }
      // Both calls stay synchronous in the entry/click gesture, including on iOS.
      const resumed=context.resume();
      let playing;
      try{playing=audio.play();}catch(error){Promise.resolve(resumed).catch(()=>{});throw error;}
      Promise.all([resumed,playing]).then(()=>{
        if(unavailable||ticket!==request)return;
        fadeTo(wanted?volume:0,seconds);showPlaying(wanted);
      }).catch(error=>{
        if(error?.name==='NotAllowedError'){wanted=false;fadeTo(0,.4);showPlaying(false);}else disable();
      });
    }catch(error){if(error?.name==='NotAllowedError'){wanted=false;showPlaying(false);}else disable();}
  }
  let source;
  try{
    audio=new Audio();audio.preload='none';
    audio.addEventListener('error',()=>{if(audio.src&&started&&audio.error)playbackFailure();});
    audio.addEventListener('ended',()=>{if(!wanted)return;fadeTo(0,.5);setTimeout(()=>{if(wanted&&!unavailable)nextTrack(1.4);},380);});
    reshuffle();current=pickNext();audio.src=prefix+TRACKS[current].f;
  }catch(error){disable();}
  button.addEventListener('click',()=>{
    if(unavailable||!started)return;
    wanted=!wanted;
    try{localStorage.setItem(storageKey,wanted?'on':'off');}catch(error){/* Keep the choice for this visit. */}
    if(wanted){request++;play(.5);}
    else{request++;try{fadeTo(0,.4);showPlaying(false);}catch(error){disable();}}
  });
  return {start:()=>play(2.5)};
})();
const keys=new Set(),joy={x:0,y:0};
const touch=matchMedia('(pointer:coarse)').matches || navigator.maxTouchPoints>0;
const motionQuery=matchMedia('(prefers-reduced-motion:reduce)');
let reduced=motionQuery.matches;
const needsLightQuality=()=>touch || innerWidth<760 || /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent);
let lightQuality=needsLightQuality();
motionQuery.addEventListener('change',e=>{reduced=e.matches;});
document.body.classList.toggle('touch',touch);
if(touch) $('intro-controls').innerHTML='左下摇杆行走 · 右上拖动环顾 · 轻触建筑翻碑<br>点击任意位置，开始夜游';
let readingReturnState=null;
const readingRoom=window.CourtyardReading?.install({
 manifestUrl:'assets/readings/index.json?v=9fac1efe7c31ba54',entries:LINKS.map((entry,index)=>({index,title:entry.title,url:entry.url,protectSource:['anonymized','privacy-edited'].includes(window.CourtyardReadingCatalog?.[index]?.coverage)})),
 onOpen(){
  if(!readingReturnState)readingReturnState={directory:$('directory').hidden,atlas:$('atlas').hidden,hud:$('hud').inert,intro:$('intro').inert};
  if(ready){clearInput();lastTime=0;}
  $('directory').hidden=true;$('atlas').hidden=true;$('hud').inert=true;$('intro').inert=true;document.body.classList.add('reading-open');
 },
 onClose(){
  const saved=readingReturnState;readingReturnState=null;
  if(saved){$('directory').hidden=saved.directory;$('atlas').hidden=saved.atlas;$('hud').inert=saved.hud;$('intro').inert=saved.intro;}
  document.body.classList.remove('reading-open');if(ready){clearInput();lastTime=0;}
 },
 onSection(index,section){if(ready){const b=architecturalRecords.find(x=>x.index===index);b?.readingPanels?.setSection?.(section?.id);}},
 onVisit(index){if(ready)markVisited(index);}
});
window.__courtyardReader=readingRoom;
const readingQuery=new URLSearchParams(location.search),requestedReading=readingQuery.get('read');
if(requestedReading!==null&&/^\d+$/.test(requestedReading)&&Number(requestedReading)<LINKS.length)Promise.resolve().then(()=>readingRoom?.open(Number(requestedReading),readingQuery.get('chapter')||undefined));
window.CourtyardDirectory.install({grid:$('directory-grid'),entries:LINKS,zones:ZONES,reader:readingRoom,onSource(index){if(ready)markVisited(index);}});
$('music-credits').innerHTML='<h3>夜乐 · 背景音乐署名</h3><small class="mc-note">入庭后夜间随机播放，一曲播罢自动接续下一首。以下均为公有领域或 CC0 / CC-BY 授权的演奏录音。</small>'+TRACKS.map(t=>`<small>${t.n} — ${t.a}，${t.l}</small>`).join('');
function modalOpen(){return !!readingRoom?.isOpen||!$('directory').hidden||!$('atlas').hidden||!!explorationWorld?.atlasOpen;}
function clearInput(){keys.clear();resetJoystick(true);releaseSprint();currentSpeed=6.3;sprinting=false;velocity.set(0,0);if(typeof motor!=='undefined')motor.jumpBuffer=0;explorationWorld?.pauseInput();}
function showDirectory(){if(ready&&worldActive())return;previousFocus=document.activeElement;if(ready)clearInput();$('directory').hidden=false;$('hud').inert=true;$('intro').inert=true;$('close-directory').focus();}
function closeDirectory(){$('directory').hidden=true;$('hud').inert=!started;$('intro').inert=started;previousFocus?.focus();}
$('fallback-read').onclick=()=>readingRoom?.open(20);
$('list-button').onclick=showDirectory;$('fallback-list').onclick=showDirectory;$('close-directory').onclick=closeDirectory;
$('directory').addEventListener('click',e=>{if(e.target===$('directory'))closeDirectory();});
$('directory').addEventListener('keydown',e=>{
  if(e.key==='Escape'){e.preventDefault();e.stopPropagation();closeDirectory();}
  if(e.key==='Tab'){
    const all=Array.from($('directory').querySelectorAll('button,a,input')).filter(el=>el.getClientRects().length);const first=all[0],last=all[all.length-1];
    if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}
    else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}
  }
});
function fail(message){failed=true;if(ready)clearInput();$('error-message').textContent=message;$('error').hidden=false;$('intro').classList.add('gone');$('hud').inert=true;}
if(!window.THREE){fail('三维引擎未能加载。请检查网络后刷新，或从目录访问全部 32 个入口。');return;}
if(!window.CourtyardArchitecture||!window.CourtyardInfrastructure||!window.CourtyardRuntime){fail('建筑资源未能加载。请刷新重试，或从目录访问全部入口。');return;}
if(!window.CourtyardContent||![0,1,2,3,4,5,6,7,10,12,13,14,15,16,17,18,19,20,21,22,24,25].every(i=>window.CourtyardContentBuilders?.[i])){fail('内容空间资源未能完整加载。请刷新重试，或从目录直接访问。');return;}
let renderer;
try{renderer=new THREE.WebGLRenderer({antialias:!lightQuality,alpha:false,powerPreference:'high-performance'});}
catch(error){fail('当前浏览器无法开启三维场景。请尝试支持 WebGL 的浏览器，文字阅览仍可直接打开。');return;}
const scene=new THREE.Scene();scene.background=new THREE.Color(0x111b26).convertSRGBToLinear();
scene.fog=new THREE.FogExp2(0x172532,WORLD.FOG_NIGHT);scene.fog.color.convertSRGBToLinear();
const camera=new THREE.PerspectiveCamera(WORLD.CAMERA_FOV,innerWidth/innerHeight,.4,WORLD.CAMERA_FAR);
renderer.setPixelRatio(Math.min(devicePixelRatio||1,lightQuality?1.15:1.5));renderer.setSize(innerWidth,innerHeight);
// ACES belongs exclusively to the final pass. Keep ALL intermediate buffers linear.
// Using THREE.ACESFilmicToneMapping here as well would tonemap scene materials twice in r128.
renderer.info.autoReset=false;
renderer.outputEncoding=THREE.sRGBEncoding;renderer.toneMapping=THREE.NoToneMapping;renderer.toneMappingExposure=1.05;
const supportsHDR=renderer.capabilities.isWebGL2?renderer.extensions.has('EXT_color_buffer_float'):
  renderer.extensions.has('EXT_color_buffer_half_float')&&renderer.extensions.has('OES_texture_half_float_linear');
if(!supportsHDR)lightQuality=true;
const target=new THREE.WebGLRenderTarget(innerWidth,innerHeight,{type:supportsHDR?THREE.HalfFloatType:THREE.UnsignedByteType,format:THREE.RGBAFormat,encoding:THREE.LinearEncoding,depthBuffer:true});
// r128's default renderbuffer is 16-bit: a depth texture prevents coplanar path/ground banding.
if(renderer.capabilities.isWebGL2||renderer.extensions.has('WEBGL_depth_texture'))target.depthTexture=new THREE.DepthTexture(innerWidth,innerHeight,THREE.UnsignedIntType);
const composer=new THREE.EffectComposer(renderer,target);
const mainRenderPass=new THREE.RenderPass(scene,camera);
composer.setPixelRatio(renderer.getPixelRatio());composer.addPass(mainRenderPass);
let bloom=null;
if(!lightQuality){
  bloom=new THREE.UnrealBloomPass(new THREE.Vector2(innerWidth,innerHeight),WORLD.BLOOM_STRENGTH,.35,WORLD.BLOOM_THRESHOLD);
  // The bundled r128 bloom defaults to byte targets; keep highlights in HDR through its blur chain.
  [bloom.renderTargetBright,...bloom.renderTargetsHorizontal,...bloom.renderTargetsVertical].forEach(rt=>{rt.texture.type=THREE.HalfFloatType;});
  composer.addPass(bloom);
}
const finalPass=new THREE.ShaderPass({
  uniforms:{tDiffuse:{value:null},toneMappingExposure:{value:1.05}},
  vertexShader:'varying vec2 vUv; void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
  fragmentShader:`uniform sampler2D tDiffuse; varying vec2 vUv;
    #include <tonemapping_pars_fragment>
    void main(){
      vec3 linearColor=texture2D(tDiffuse,vUv).rgb;
      vec3 mapped=ACESFilmicToneMapping(max(linearColor,vec3(0.0)));
      vec3 srgb=mix(1.055*pow(mapped,vec3(1.0/2.4))-.055,mapped*12.92,vec3(lessThanEqual(mapped,vec3(.0031308))));
      gl_FragColor=vec4(srgb,1.0);
    }`
});
finalPass.material.toneMapped=false;composer.addPass(finalPass);
$('world').append(renderer.domElement);
renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();fail('三维画面暂时中断，请刷新页面重新点灯。目录中的全部入口仍然可用。');});
const hemi=new THREE.HemisphereLight(0xe8e2d5,0x303a3e,.85);scene.add(hemi);
const moon=new THREE.DirectionalLight(0xc6dcf2,1.35);moon.position.set(20,42,-45);scene.add(moon);
renderer.shadowMap.enabled=!lightQuality;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
moon.castShadow=!lightQuality;moon.shadow.mapSize.set(lightQuality?1024:2048,lightQuality?1024:2048);
Object.assign(moon.shadow.camera,{left:-WORLD.SHADOW_RADIUS,right:WORLD.SHADOW_RADIUS,top:WORLD.SHADOW_RADIUS,bottom:-WORLD.SHADOW_RADIUS,near:1,far:400});
moon.shadow.camera.updateProjectionMatrix();moon.shadow.bias=-.0005;moon.shadow.normalBias=.12;moon.shadow.radius=2;
// Sun and moon share a player-centred shadow budget; only the dominant key casts.
const sun=new THREE.DirectionalLight(0xffc890,0);sun.position.set(30,40,50);scene.add(sun);
sun.castShadow=false;sun.shadow.mapSize.set(lightQuality?1024:2048,lightQuality?1024:2048);
Object.assign(sun.shadow.camera,{left:-WORLD.SHADOW_RADIUS,right:WORLD.SHADOW_RADIUS,top:WORLD.SHADOW_RADIUS,bottom:-WORLD.SHADOW_RADIUS,near:1,far:400});
sun.shadow.camera.updateProjectionMatrix();sun.shadow.bias=-.0005;sun.shadow.normalBias=.12;sun.shadow.radius=2;
scene.add(moon.target,sun.target);
const fakeShadows=[];
const fill=new THREE.DirectionalLight(0x819baf,.35);fill.position.set(20,12,-20);scene.add(fill);
const G={box:new THREE.BoxGeometry(1,1,1),cylinder:new THREE.CylinderGeometry(1,1,1,8),cone:new THREE.ConeGeometry(1,1,4),sphere:new THREE.IcosahedronGeometry(1,0),circle:new THREE.CircleGeometry(1,32),ring:new THREE.RingGeometry(.987,1,64)};
function material(color,extra={}){const mat=new THREE.MeshStandardMaterial({color,roughness:1,flatShading:true,...extra});mat.color.convertSRGBToLinear();mat.emissive.convertSRGBToLinear();return mat;}
const M={ivory:material(0xe8e2d5),stone:material(0xaaa99b),dark:material(0x222a2c),ground:material(0x101416),edge:material(0x14191d),roof:material(0x4d5551),red:material(0xc0563e),wood:material(0x5f594b),leaf:material(0x374641),path:material(0x484b45),black:material(0x101415),glow:material(0xb18c57,{emissive:0xffbf72,emissiveIntensity:2.4}),shadow:new THREE.MeshBasicMaterial({color:0x070a0b,transparent:true,opacity:.26,depthWrite:false})};
// Fine, deterministic Canvas grain: no texture downloads and no extra files.
function grainTexture(stone){
  const canvas=document.createElement('canvas');canvas.width=canvas.height=256;const ctx=canvas.getContext('2d');
  let grainSeed=stone?819:504;const noise=()=>{grainSeed=(grainSeed*1664525+1013904223)>>>0;return grainSeed/4294967296;};
  ctx.fillStyle=stone?'#b9bbb1':'#94a6a1';ctx.fillRect(0,0,256,256);
  for(let i=0;i<16000;i++){const v=Math.floor(110+noise()*110);ctx.fillStyle=`rgba(${v},${v},${v},${stone?.16:.12})`;ctx.fillRect(noise()*256,noise()*256,noise()*1.7+.3,noise()*1.7+.3);}
  if(stone){ctx.strokeStyle='rgba(46,54,51,.18)';ctx.lineWidth=.7;for(let i=0;i<14;i++){const x=noise()*256,y=noise()*256;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+noise()*35-17,y+noise()*9);ctx.stroke();}}
  const texture=new THREE.CanvasTexture(canvas);texture.encoding=THREE.sRGBEncoding;texture.wrapS=texture.wrapT=THREE.RepeatWrapping;
  texture.repeat.set(stone?2:28,stone?2:28);texture.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());return texture;
}
M.ground.color.setHex(0x526660).convertSRGBToLinear();M.ground.map=grainTexture(false);
M.path.color.setHex(0x606f69).convertSRGBToLinear();M.path.map=grainTexture(true);
function mesh(geo,mat,parent,x,y,z,sx=1,sy=1,sz=1){
  const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.scale.set(sx,sy,sz);
  m.castShadow=mat.isMeshStandardMaterial&&geo!==G.circle;m.receiveShadow=!!mat.isMeshStandardMaterial;
  if(mat===M.shadow){fakeShadows.push(m);m.visible=lightQuality;}
  parent.add(m);return m;
}
function disc(parent,x,z,r,mat,y=.025){const m=mesh(G.circle,mat,parent,x,y,z,r,r,1);m.rotation.x=-Math.PI/2;return m;}
function ring(parent,x,z,r,color,opacity=.35,y=.035){const mat=new THREE.MeshBasicMaterial({color,transparent:true,opacity,depthWrite:false,side:THREE.DoubleSide});const m=mesh(G.ring,mat,parent,x,y,z,r,r,1);m.rotation.x=-Math.PI/2;return m;}
// Shared instance batches: all repeated scenery uses one draw per geometry/material pair.
const instanceBatches=new Map(),instanceDummy=new THREE.Object3D();
function instance(geo,mat,x,y,z,sx=1,sy=1,sz=1,ry=0,rz=0){
  const key=geo.uuid+mat.uuid;let b=instanceBatches.get(key);
  if(!b){b={geo,mat,transforms:[]};instanceBatches.set(key,b);}
  instanceDummy.position.set(x,y,z);instanceDummy.scale.set(sx,sy,sz);instanceDummy.rotation.set(0,ry,rz);instanceDummy.updateMatrix();
  b.transforms.push(instanceDummy.matrix.clone());
}
function flushInstances(){
  for(const b of instanceBatches.values()){
    if(!b.transforms.length)continue;
    const m=new THREE.InstancedMesh(b.geo,b.mat,b.transforms.length);
    b.transforms.forEach((v,i)=>m.setMatrixAt(i,v));m.instanceMatrix.needsUpdate=true;
    m.castShadow=b.mat.isMeshStandardMaterial&&b.mat!==M.glow;m.receiveShadow=!!b.mat.isMeshStandardMaterial;
    scene.add(m);b.transforms=[];
  }
}
const MATH_ISLES=[
  {key:'K',name:'柯尼斯堡洲',note:'七桥之问 · 1736',x:52,z:-2,r:12,glb:'assets/models/LM27_Konigsberg.glb',root:'Konigsberg'},
  {key:'L',name:'叙拉古洲',note:'圆柱容球 · 阿基米德',x:58,z:-26,r:6,glb:'assets/models/LM28_Syracuse.glb',root:'Syracuse'},
  {key:'S',name:'图卢兹洲',note:'页边批注 · 费马',x:36,z:-32,r:9,glb:'assets/models/LM29_Toulouse.glb',root:'Toulouse'}
];
MATH_ISLES.forEach(is=>{is.x*=WORLD.MATH_SCALE;is.z*=WORLD.MATH_SCALE;is.r*=WORLD.MATH_SCALE;});
const MAINLAND={x:0,z:0,r:WORLD.ISLAND_RADIUS};
function bridgeSpan(a,b){
  const dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz),ux=dx/d,uz=dz/d;
  return {x1:a.x+ux*a.r,z1:a.z+uz*a.r,x2:b.x-ux*b.r,z2:b.z-uz*b.r};
}
function mkBridge(id,a,b,off,name,bonus){
  off*=WORLD.MATH_SCALE;
  const inset=3+off*off/(2*Math.min(a.r,b.r));
  const s=bridgeSpan({...a,r:a.r-inset},{...b,r:b.r-inset}),nx=-(s.z2-s.z1),nz=(s.x2-s.x1),nl=Math.hypot(nx,nz)||1;
  return {id,name,bonus:!!bonus,x1:s.x1+nx/nl*off,z1:s.z1+nz/nl*off,x2:s.x2+nx/nl*off,z2:s.z2+nz/nl*off};
}
const BRIDGES=[
  mkBridge(1,MAINLAND,MATH_ISLES[0],-2.7,'森林桥'),
  mkBridge(2,MAINLAND,MATH_ISLES[0],2.7,'市民桥'),
  mkBridge(3,MATH_ISLES[2],MATH_ISLES[0],-1.25,'铁匠桥'),
  mkBridge(4,MATH_ISLES[2],MATH_ISLES[0],1.25,'人行桥'),
  mkBridge(5,MATH_ISLES[0],MATH_ISLES[1],0,'高桥'),
  mkBridge(6,MAINLAND,MATH_ISLES[1],0,'绿桥'),
  mkBridge(7,MATH_ISLES[2],MATH_ISLES[1],0,'木桥'),
  mkBridge(8,MAINLAND,MATH_ISLES[2],0,'新桥',true)
];
let bridge8Open=false;
// One causeway layout is used by the existing palace and the shoreline cut.
const shorelineSea=butterflySeaLayout(terraceSites[23]);
// Grade only the two inherited mainland bridgehead depressions. The real
// bridge endpoints define a six-metre approach, with feathered earth shoulders;
// buildings, site heights and bridge decks keep their original transforms.
function islandGroundHeight(x,z){
  let y=terrainHeight(x,z);
  for(const b of BRIDGES){if(b.id!==1&&b.id!==2)continue;
    const dx=b.x2-b.x1,dz=b.z2-b.z1,len=Math.hypot(dx,dz),rx=x-b.x1,rz=z-b.z1;
    const along=(rx*dx+rz*dz)/len,side=Math.abs((-rx*dz+rz*dx)/len);
    if(along< -7||along>7||side>5)continue;
    const shoulder=1-smooth01((side-2.4)/2.6),approach=smooth01((along+7)/6)*(1-smooth01((along-3)/4));
    const join=bridgeDeckY(-(len+2)/2,len+2,.18)-.035;
    if(join>y)y+=(join-y)*shoulder*approach;
  }
  // The original descending causeway used to disappear through the island
  // edge. Cut the earth below that unchanged deck, with broad soft shoulders.
  const along=x*shorelineSea.ux+z*shorelineSea.uz,side=Math.abs(-x*shorelineSea.uz+z*shorelineSea.ux);
  if(along>=shorelineSea.start-5&&along<=WORLD.ISLAND_RADIUS+4&&side<7.6){
    const blend=smooth01((along-shorelineSea.start+5)/3)*(1-smooth01((side-4.6)/3));
    const cut=butterflySeaDeck(along,shorelineSea)-.075;if(y>cut)y+=(cut-y)*blend;
  }
  return y;
}
const terrainGeometry=new THREE.PlaneGeometry(WORLD.ISLAND_RADIUS*2,WORLD.ISLAND_RADIUS*2,180,180);
terrainGeometry.rotateX(-Math.PI/2);
const terrainPos=terrainGeometry.attributes.position;
for(let i=0;i<terrainPos.count;i++)terrainPos.setY(i,islandGroundHeight(terrainPos.getX(i),terrainPos.getZ(i)));
const terrainIndices=[];const src=terrainGeometry.index.array;
for(let i=0;i<src.length;i+=3){if([src[i],src[i+1],src[i+2]].every(v=>Math.hypot(terrainPos.getX(v),terrainPos.getZ(v))<=WORLD.ISLAND_RADIUS+1))terrainIndices.push(src[i],src[i+1],src[i+2]);}
terrainGeometry.setIndex(terrainIndices);terrainGeometry.computeVertexNormals();
const roadSurface=CourtyardRoadSurface.create({THREE,geometry:terrainGeometry,radius:WORLD.ISLAND_RADIUS,lazy:true});
const renderedTerrainHeight=(x,z)=>roadSurface.heightAt(x,z);
mesh(terrainGeometry,M.ground,scene,0,0,0).castShadow=false;
// Retain the original 96-sided cliff everywhere. Only subdivide the two
// original shore facets at the inlet, so its upper rim follows the earth cut.
const cliffBase=new THREE.CylinderGeometry(WORLD.ISLAND_RADIUS+1,WORLD.ISLAND_RADIUS*.9533333333,8,96,1,true),cliffPoints=[],cliffNormals=[],cliffUV=[],cliffIndices=[];
const cliffPos=cliffBase.attributes.position,cliffNormal=cliffBase.attributes.normal;
for(let i=0;i<96;i++){
  const a=new THREE.Vector3().fromBufferAttribute(cliffPos,i),b=new THREE.Vector3().fromBufferAttribute(cliffPos,i+1),c=new THREE.Vector3().fromBufferAttribute(cliffPos,i+97),d=new THREE.Vector3().fromBufferAttribute(cliffPos,i+98);
  const near=[a,b].some(p=>p.x*shorelineSea.ux+p.z*shorelineSea.uz>140&&Math.abs(-p.x*shorelineSea.uz+p.z*shorelineSea.ux)<12),count=near?Math.ceil(a.distanceTo(b)/.7):1;
  for(let j=0;j<count;j++){
    const n=cliffPoints.length/3;
    for(const [t,top] of [[j/count,true],[j/count,false],[(j+1)/count,true],[(j+1)/count,false]]){
      const p=(top?a:c).clone().lerp(top?b:d,t);if(top&&near){const side=Math.abs(-p.x*shorelineSea.uz+p.z*shorelineSea.ux);if(side<7.6)p.y=Math.min(p.y,islandGroundHeight(p.x,p.z)+4.05-.012);}
      cliffPoints.push(p.x,p.y,p.z);const normal=new THREE.Vector3().fromBufferAttribute(cliffNormal,i).lerp(new THREE.Vector3().fromBufferAttribute(cliffNormal,i+1),t).normalize();cliffNormals.push(normal.x,normal.y,normal.z);cliffUV.push((i+t)/96,top?1:0);
    }
    cliffIndices.push(n,n+1,n+2,n+1,n+3,n+2);
  }
}
const cliffGeometry=new THREE.BufferGeometry();cliffGeometry.setAttribute('position',new THREE.Float32BufferAttribute(cliffPoints,3));cliffGeometry.setAttribute('normal',new THREE.Float32BufferAttribute(cliffNormals,3));cliffGeometry.setAttribute('uv',new THREE.Float32BufferAttribute(cliffUV,2));cliffGeometry.setIndex(cliffIndices);cliffBase.dispose();
mesh(cliffGeometry,M.edge,scene,0,-4.05,0).castShadow=false;
mesh(new THREE.CylinderGeometry(WORLD.ISLAND_RADIUS*.9533333333,WORLD.ISLAND_RADIUS*.7,18,48),M.dark,scene,0,-17,0).castShadow=false;
ring(scene,0,0,WORLD.ISLAND_RADIUS,0x8b8271,.23,.025);
const distantLand=[];
const distantMaterial=new THREE.MeshBasicMaterial({color:0x24333c});
// These cones are painted scenery beyond the playable world, never foreground occluders.
const backdropMaterial=distantMaterial.clone();backdropMaterial.depthWrite=false;backdropMaterial.fog=false;
for(let i=0;i<42;i++){
  const a=i/42*Math.PI*2,r=WORLD.ISLAND_RADIUS*(2.2+(i%4)*.7),h=38+(i*37%113);
  const peak=mesh(new THREE.ConeGeometry(1,1,5),backdropMaterial,scene,Math.sin(a)*r,h*.5-24,Math.cos(a)*r,48+i%5*13,h,30+i%7*8);
  peak.rotation.y=a;peak.renderOrder=-900;peak.castShadow=peak.receiveShadow=false;distantLand.push(peak);
}

// Water surrounds the suspended island; low quality swaps this shader for a flat blue disc.
const simpleWater=new THREE.MeshBasicMaterial({color:new THREE.Color(0x142938).convertSRGBToLinear(),transparent:true,opacity:.84,depthWrite:false});
const waterMaterial=new THREE.ShaderMaterial({
  transparent:true,depthWrite:false,uniforms:{time:{value:0},keyDir:{value:new THREE.Vector3(20,42,-45)},uKeyI:{value:1},uDeep:{value:new THREE.Color(.007,.017,.027)},uGlint:{value:new THREE.Color(.13,.19,.24)},uHor:{value:new THREE.Color(.0056,.011,.019)},uSkyRef:{value:new THREE.Color(.05,.08,.1)}},
  vertexShader:`varying vec3 vWorld; void main(){vec4 world=modelMatrix*vec4(position,1.0);vWorld=world.xyz;gl_Position=projectionMatrix*viewMatrix*world;}`,
  fragmentShader:`uniform float time,uKeyI;uniform vec3 keyDir,uDeep,uGlint,uHor,uSkyRef;varying vec3 vWorld;
    void main(){
      vec2 p=vWorld.xz;
      float w1=sin(p.x*.21+p.y*.14+time*.22),w2=sin(p.x*.72+p.y*.32+time*.38),w3=sin(p.y*1.5-p.x*.27-time*.25),w4=sin(p.x*1.9+p.y*1.1+time*.5);
      float ripple=w1*.4+w2*.55+w3*.3+w4*.15;
      vec3 normal=normalize(vec3(
        -.018*cos(p.x*.21+p.y*.14+time*.22)-.045*cos(p.x*.72+p.y*.32+time*.38)-.016*cos(p.x*1.9+p.y*1.1+time*.5),
        1.0,
        -.012*cos(p.x*.21+p.y*.14+time*.22)-.06*cos(p.y*1.5-p.x*.27-time*.25)-.012*cos(p.x*1.9+p.y*1.1+time*.5)));
      vec3 viewDir=normalize(cameraPosition-vWorld);vec3 keyLight=normalize(keyDir);
      float ndh=max(dot(reflect(-keyLight,normal),viewDir),0.0);
      float reflected=pow(ndh,95.0);
      float road=pow(ndh,10.0);
      vec2 camXZ=cameraPosition.xz;
      float pathAlign=pow(max(dot(normalize(p-camXZ),normalize(keyLight.xz)),0.0),18.0);
      float ribbon=pow(max(0.0,sin(p.y*2.4+ripple*2.0)),12.0);
      float fres=pow(1.0-max(dot(normal,viewDir),0.0),3.0);
      vec3 color=uDeep+ripple*.0018+uGlint*(reflected*(.35+.65*ribbon)+road*pathAlign*.5*uKeyI);
      color=mix(color,uSkyRef,fres*.45);
      float haze=smoothstep(350.0,1400.0,length(p));color=mix(color,uHor,haze);
      gl_FragColor=vec4(color,.88);
    }`
});
const water=disc(scene,0,0,WORLD.WATER_RADIUS,lightQuality?simpleWater:waterMaterial,WORLD.WATER_Y);water.castShadow=water.receiveShadow=false;
const garden=new THREE.Group();scene.add(garden);
disc(garden,0,0,4.2,M.dark,.015);ring(garden,0,0,4.25,0xaaa18e,.38);
ring(garden,0,0,3.75,0xc0563e,.32);
const jitter=n=>{const s=Math.sin(n*127.1+311.7)*43758.5453;return s-Math.floor(s);};
let seed=504;function random(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;}
const glbTrees=[],glbRingLanterns=[],glbVisitorProc=[];
// All island paving is cut to the same rendered terrain triangles as the feet.
function pathSlab(x,z,y,ry,w=3,l=1.2){roadSurface.addSlab(x,z,w,l,ry,{offset:.035,layer:'island-road-approaches',overlapGroup:'island-road-courses'});}
// Three centimetres of stone, not a raised path or hidden collision platform.
const islandRoads=(()=>{
  const radii=[WORLD.INNER_RING-WORLD.TERRACE_RADIUS-WORLD.APPROACH_LENGTH,WORLD.OUTER_RING-WORLD.TERRACE_RADIUS-WORLD.APPROACH_LENGTH];
  let state=310819;const noise=()=>{state=(state*1664525+1013904223)>>>0;return state/4294967296;};
  const stone=material(0x707e78,{roughness:.93}),edge=material(0x7b8881,{roughness:.94}),joint=material(0x353e3a);
  const canvas=document.createElement('canvas');canvas.width=canvas.height=128;
  const ctx=canvas.getContext('2d');ctx.fillStyle='#eff0ec';ctx.fillRect(0,0,128,128);
  for(let i=0;i<1600;i++){ctx.fillStyle=noise()<.5?'rgba(55,65,60,.035)':'rgba(255,255,245,.10)';ctx.fillRect(noise()*128,noise()*128,1,1);}
  stone.map=new THREE.CanvasTexture(canvas);stone.map.encoding=THREE.sRGBEncoding;
  const corridors=[],nodes=[],surfaces=[stone,edge,joint].map(material=>({material,kind:'paving',exposure:1}));
  function tint(){const v=.96+noise()*.07,w=(noise()-.5)*.018;return new THREE.Color().setRGB(v+w,v,v-w);}
  function quad(points,offset=.018){roadSurface.addPolygon(points,{offset,layer:'island-road-joint-bed',overlapGroup:'island-road-bed'});}
  function slab(x,z,w,l,angle,color=tint()){roadSurface.addSlab(x,z,w,l,angle,{offset:.035,color,layer:'island-road-stone-courses',overlapGroup:'island-road-courses'});}
  function curb(x1,z1,x2,z2){
    const x=(x1+x2)/2,z=(z1+z2)/2;
    // Open the edges at intersections, radial approaches, and bridgeheads.
    if(Math.min(Math.abs(x),Math.abs(z))<2.8&&radii.some(r=>Math.abs(Math.hypot(x,z)-r)<3))return;
    if(terraceSites.some(t=>{const dx=x-t.x,dz=z-t.z,along=dx*t.ux+dz*t.uz,side=-dx*t.uz+dz*t.ux;return Math.hypot(dx,dz)<t.radius+1||along< -t.radius&&along> -t.radius-WORLD.APPROACH_LENGTH-1.2&&Math.abs(side)<2.25;}))return;
    if(glbRingLanterns.some(p=>Math.hypot(p.x-x,p.z-z)<1.5)||colliders.some(c=>Math.hypot(c.x-x,c.z-z)<c.r+1.1))return;
    if(BRIDGES.some(b=>Math.min(Math.hypot(x-b.x1,z-b.z1),Math.hypot(x-b.x2,z-b.z2))<4))return;
    const length=Math.hypot(x2-x1,z2-z1),angle=Math.atan2(x2-x1,z2-z1);
    roadSurface.addSlab(x,z,.22,length-.025,angle,{offset:.145,depth:.14,color:tint(),layer:'island-road-low-curbs',walkable:false});
  }
  function node(x,z,angle=0,size=4.8){
    nodes.push({x,z,width:size,depth:size,yaw:angle});
    const point=(u,v)=>[x+Math.cos(angle)*u+Math.sin(angle)*v,z-Math.sin(angle)*u+Math.cos(angle)*v];
    const n=6,step=size/n;
    for(let i=0;i<n;i++)for(let j=0;j<n;j++){
      const u=-size/2+i*step,v=-size/2+j*step;
      quad([[u,v],[u,v+step],[u+step,v+step],[u+step,v]].map(([a,b])=>point(a,b)));
      const [px,pz]=point(u+step/2,v+step/2),color=tint();if(i===2||i===3||j===2||j===3)color.multiplyScalar(1.035);
      slab(px,pz,step-.045,step-.045,angle,color);
    }
  }
  function spine(id,points,width=3.8){
    corridors.push({id,kind:'avenue',width,points:points.map(([x,z])=>({x,z}))});
    for(let k=1;k<points.length;k++){
      const [x0,z0]=points[k-1],[x1,z1]=points[k],length=Math.hypot(x1-x0,z1-z0),ux=(x1-x0)/length,uz=(z1-z0)/length,angle=Math.atan2(ux,uz),vx=uz,vz=-ux;
      const count=Math.ceil(length/1.2),step=length/count,point=(d,s)=>[x0+ux*d+vx*s,z0+uz*d+vz*s];
      for(let i=0;i<count;i++){
        const lo=i*step,hi=(i+1)*step,mid=(lo+hi)/2,half=width/2;
        quad([point(lo,-half),point(hi,-half),point(hi,half),point(lo,half)]);
        const split=(noise()-.5)*.12;
        for(const [left,right] of [[-half,split],[split,half]]){const [x,z]=point(mid,(left+right)/2);slab(x,z,right-left-.045,step-(.035+noise()*.025),angle);}
        for(const side of [-half-.19,half+.19])curb(...point(lo,side),...point(hi,side));
      }
    }
    // Cover joints at the slight at-grade detours, never bridge building walls.
    for(let i=1;i<points.length-1;i++)node(...points[i],0,width);
  }
  function build(){
    for(const r of radii){
      const n=Math.ceil(2*Math.PI*r/1.2),da=2*Math.PI/n;
      corridors.push({id:'ring-'+r,kind:'ring',width:3.2,points:Array.from({length:n+1},(_,i)=>({x:Math.sin(i*da)*r,z:Math.cos(i*da)*r}))});
      for(let i=0;i<n;i++){
        const a=i*da,b=(i+1)*da,mid=(a+b)/2;
        quad([[r-1.6,a],[r+1.6,a],[r+1.6,b],[r-1.6,b]].map(([rad,t])=>[Math.sin(t)*rad,Math.cos(t)*rad]));
        const split=(noise()-.5)*.12;
        for(const [lo,hi] of [[-1.6,split],[split,1.6]]){const rad=r+(lo+hi)/2;slab(Math.sin(mid)*rad,Math.cos(mid)*rad,hi-lo-.045,da*rad-(.035+noise()*.025),mid+Math.PI/2);}
        for(const rad of [r-1.79,r+1.79])curb(Math.sin(a)*rad,Math.cos(a)*rad,Math.sin(b)*rad,Math.cos(b)*rad);
      }
    }
    spine('south-avenue',[[0,4],[0,149]]);
    // Replace the old painted line through Mosheng with a real open corridor.
    spine('north-avenue',[[0,-4],[0,-104],[4,-112],[4,-134],[0,-142],[0,-149]]);
    // Move the east outer edge away from the unchanged Five Versions facade.
    spine('east-avenue',[[4,0],[108,0],[114,-1.7],[132,-1.7],[138,0],[149,0]]);
    spine('west-avenue',[[-4,0],[-149,0]]);
    for(const [ux,uz] of [[0,1],[0,-1],[1,0],[-1,0]])for(const r of radii)node(ux*r,uz*r,Math.atan2(ux,uz));
    for(const b of BRIDGES.filter(b=>!b.bonus)){
      const dx=b.x2-b.x1,dz=b.z2-b.z1,len=Math.hypot(dx,dz),ux=dx/len,uz=dz/len;
      for(const [x,z,sign] of [[b.x1,b.z1,-1],[b.x2,b.z2,1]]){
        const px=x+ux*sign*2.52,pz=z+uz*sign*2.52;
        if(Math.hypot(px,pz)<WORLD.ISLAND_RADIUS-2||MATH_ISLES.some(is=>Math.hypot(px-is.x,pz-is.z)<is.r-2))node(px,pz,Math.atan2(ux,uz),3);
      }
    }
    for(const [name,mat] of [['island-road-terraces',M.path],['island-road-approaches',M.path],['island-road-joint-bed',joint],['island-road-stone-courses',stone],['island-road-low-curbs',edge]]){const mesh=roadSurface.buildMesh(mat,name);if(mesh)scene.add(mesh);}
  }
  return {build,stone,noise,corridors,nodes,surfaces,inspect:()=>({corridors:corridors.map(c=>({id:c.id,kind:c.kind,width:c.width,points:c.points.length})),surface:roadSurface.inspect()})};
})();
function humanTree(x,z,h=6){
  const y=terrainHeight(x,z);glbTrees.push({x,z,y,h,rot:jitter(x+z)*6.28});
}
function stoneLantern(x,z,y){glbRingLanterns.push({x,z,y});}
for(let i=0;i<96;i++){
  const a=i/96*Math.PI*2,r=WORLD.ISLAND_RADIUS-3,x=Math.sin(a)*r,z=Math.cos(a)*r;
  if(i%3===0)humanTree(x,z,5+jitter(i)*3);
  else instance(G.sphere,M.edge,x,terrainHeight(x,z)+.12,z,.3+jitter(i)*.7,.2+jitter(i)*.3,.4+jitter(i)*.6,a);
  if(i%8===0)stoneLantern(x,z,terrainHeight(x,z));
}
// Gate is the one intentionally monumental threshold, looking from the south toward the court.
const toriiFallback=new THREE.Group();toriiFallback.position.z=WORLD.TORII_Z;garden.add(toriiFallback);
for(const x of [-5.8,5.8])mesh(G.box,M.red,toriiFallback,x,6.2,0,.72,12.4,.8);
mesh(G.box,M.wood,toriiFallback,0,12.5,0,15,1,1.5);mesh(G.box,M.red,toriiFallback,0,10.4,0,13,.5,.8);
for(let i=0;i<3;i++){const z=42+i*6;stoneLantern(-3.5,z,terrainHeight(-3.5,z));stoneLantern(3.5,z,terrainHeight(3.5,z));}
const contact=disc(scene,0,0,WORLD.ISLAND_RADIUS*1.18,M.shadow,WORLD.WATER_Y+.06);contact.visible=true;

const glowCanvas=document.createElement('canvas');glowCanvas.width=glowCanvas.height=64;
const glowContext=glowCanvas.getContext('2d');const gradient=glowContext.createRadialGradient(32,32,0,32,32,32);gradient.addColorStop(0,'rgba(244,207,146,.65)');gradient.addColorStop(.3,'rgba(215,161,98,.2)');gradient.addColorStop(1,'rgba(215,161,98,0)');glowContext.fillStyle=gradient;glowContext.fillRect(0,0,64,64);
const glowTexture=new THREE.CanvasTexture(glowCanvas);glowTexture.encoding=THREE.sRGBEncoding;
function halo(parent,x,y,z,size,opacity=.3){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTexture,transparent:true,opacity,depthWrite:false,blending:THREE.AdditiveBlending}));s.position.set(x,y,z);s.scale.set(size,size,1);parent.add(s);return s;}
// A sparse upper-sky dome; no stars below the island horizon. Batch 9: cold/warm star tints + first-magnitude tier.
const starCount=lightQuality?65:360,starPositions=new Float32Array(starCount*3),starPhases=new Float32Array(starCount),starColors=new Float32Array(starCount*3),starMag=new Float32Array(starCount);
for(let i=0;i<starCount;i++){
  const a=random()*Math.PI*2,y=120+random()*1200,r=Math.sqrt((WORLD.SKY_RADIUS*.89)**2-y*y);
  starPositions.set([Math.cos(a)*r,y,Math.sin(a)*r],i*3);starPhases[i]=random()*6.28;
  const first=random()>.93;starMag[i]=first?1.8+random()*1.2:.55+random()*1.0;
  const warmStar=first&&random()>.55;
  starColors.set(warmStar?[1,.82,.6]:[.62+random()*.2,.76+random()*.14,1],i*3);
}
const starGeometry=new THREE.BufferGeometry();starGeometry.setAttribute('position',new THREE.BufferAttribute(starPositions,3));starGeometry.setAttribute('phase',new THREE.BufferAttribute(starPhases,1));
starGeometry.setAttribute('scolor',new THREE.BufferAttribute(starColors,3));starGeometry.setAttribute('mag',new THREE.BufferAttribute(starMag,1));
const starMaterial=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{time:{value:0},motion:{value:reduced?0:1},pixelRatio:{value:renderer.getPixelRatio()},fade:{value:1}},
  vertexShader:`attribute float phase;attribute float mag;attribute vec3 scolor;uniform float time,motion,pixelRatio;varying float vLight;varying vec3 vCol;
    void main(){vCol=scolor;vLight=(.5+motion*.17*sin(time*.45+phase))*(.75+.25*fract(phase*3.1));gl_PointSize=mag*pixelRatio*1.35;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
  fragmentShader:`uniform float fade;varying float vLight;varying vec3 vCol;void main(){float d=length(gl_PointCoord-.5);float a=1.0-smoothstep(.08,.5,d);a+=.35*(1.0-smoothstep(.0,.16,d));gl_FragColor=vec4(vCol,a*vLight*fade*.9);}`
});
const stars=new THREE.Points(starGeometry,starMaterial);scene.add(stars);
// Batch 9: 月面月海 + 环形坑,月外两层辉光。
const moonCanvas=document.createElement('canvas');moonCanvas.width=256;moonCanvas.height=128;
const moonCtx=moonCanvas.getContext('2d');
moonCtx.fillStyle='#d8dee6';moonCtx.fillRect(0,0,256,128);
moonCtx.fillStyle='rgba(122,136,152,.55)';
for(const[mx,my,mr]of[[52,44,26],[86,58,18],[128,40,30],[170,66,22],[210,46,16],[38,72,14],[150,88,12]]){moonCtx.beginPath();moonCtx.ellipse(mx,my,mr,mr*.72,0,0,6.28);moonCtx.fill();}
moonCtx.fillStyle='rgba(240,244,250,.5)';
for(let i=0;i<26;i++){const cx=random()*256,cy=18+random()*92,cr=1.2+random()*3.6;moonCtx.beginPath();moonCtx.arc(cx,cy,cr,0,6.28);moonCtx.fill();}
const moonTexture=new THREE.CanvasTexture(moonCanvas);moonTexture.encoding=THREE.sRGBEncoding;
const moonOrb=mesh(new THREE.SphereGeometry(30,24,16),new THREE.MeshBasicMaterial({map:moonTexture,color:new THREE.Color(1.65,1.85,2.1),fog:false}),scene,20,18,-45);
const moonHalo=halo(scene,20,18,-45,180,.16);moonHalo.material.color.setHex(0xb9d4f2);
const moonGlow=halo(scene,20,18,-45,360,.06);moonGlow.material.color.setHex(0x8fb4d8);
// Batch 9: 云朵絮状重绘(不规则软边团块)。
const cloudCanvas=document.createElement('canvas');cloudCanvas.width=256;cloudCanvas.height=96;const cloudContext=cloudCanvas.getContext('2d');
for(let i=0;i<14;i++){
  const x=18+random()*220,y=34+random()*28,rx=20+random()*34,ry=.35+random()*.3;
  const g=cloudContext.createRadialGradient(x,y,0,x,y,rx);g.addColorStop(0,`rgba(190,208,220,${.1+random()*.12})`);g.addColorStop(1,'rgba(190,208,220,0)');
  cloudContext.save();cloudContext.translate(x,y);cloudContext.scale(1,ry);cloudContext.translate(-x,-y);
  cloudContext.fillStyle=g;cloudContext.fillRect(x-rx,y-rx,rx*2,rx*2);cloudContext.restore();
}
const cloudTexture=new THREE.CanvasTexture(cloudCanvas);cloudTexture.encoding=THREE.sRGBEncoding;
const clouds=[];
for(let i=0;i<(lightQuality?1:3);i++){const cloud=new THREE.Sprite(new THREE.SpriteMaterial({map:cloudTexture,transparent:true,opacity:.3,depthWrite:false,fog:false}));cloud.position.set(-40+i*34,12+i*4,-48-i*5);cloud.scale.set(65,18,1);cloud.userData.baseX=cloud.position.x;scene.add(cloud);clouds.push(cloud);}
// Batch 9: 低空云雾带 — long flat mist banks near the horizon (山水感)。
if(!lightQuality)for(let i=0;i<2;i++){const mist=new THREE.Sprite(new THREE.SpriteMaterial({map:cloudTexture,transparent:true,opacity:.16,depthWrite:false,fog:false}));mist.position.set(i?-70:80,1.5+i*2.5,-58+i*30);mist.scale.set(150,10,1);mist.userData.baseX=mist.position.x;scene.add(mist);clouds.push(mist);}
// ===== Batch 7: 天时流转 — 日升/白天/黄昏/蓝调/夜/月落/清晨, one ~260s loop. The 夜 stop reproduces the original night look exactly. =====
const SKY=[
  {name:'日升',t:0,top:0x243548,mid:0x6e5a5c,hor:0xe09a58,fog:0x55494a,hemiS:0xd8c8b8,hemiG:0x2c3438,hemiI:.6,sunEl:4,sunAz:95,sunI:1.2,sunC:0xffc890,moonEl:-4,moonAz:272,moonI:.15,star:.05,fire:.15,warm:1},
  {name:'白天',t:.1,top:0x5f7d95,mid:0x93a8b2,hor:0xbcccd0,fog:0x93a3a8,hemiS:0xe8eef0,hemiG:0x3a4244,hemiI:.95,sunEl:52,sunAz:155,sunI:1.5,sunC:0xfff3e0,moonEl:-6,moonAz:285,moonI:0,star:0,fire:0,warm:.35},
  {name:'黄昏',t:.3,top:0x333552,mid:0x7a5a5e,hor:0xd96f3f,fog:0x69716c,hemiS:0xc6ccc6,hemiG:0x3b4947,hemiI:.62,sunEl:3,sunAz:262,sunI:1.05,sunC:0xffc491,moonEl:10,moonAz:85,moonI:.35,star:.12,fire:.35,warm:1},
  {name:'蓝调',t:.42,top:0x182846,mid:0x2c4460,hor:0x4a6a8a,fog:0x243448,hemiS:0x8aa0b8,hemiG:0x222a30,hemiI:.42,sunEl:-5,sunAz:275,sunI:0,sunC:0xffa060,moonEl:18,moonAz:78,moonI:.7,star:.4,fire:.65,warm:.45},
  {name:'夜',t:.55,top:0x0c141d,mid:0x111c27,hor:0x172532,fog:0x172532,hemiS:0xe8e2d5,hemiG:0x303a3e,hemiI:.48,sunEl:-8,sunAz:280,sunI:0,sunC:0xffc890,moonEl:21,moonAz:156,moonI:1.05,star:1,fire:1,warm:0},
  {name:'月落',t:.73,top:0x0e1826,mid:0x1a2836,hor:0x243243,fog:0x1c2a38,hemiS:0xbfc8cf,hemiG:0x2a3236,hemiI:.6,sunEl:-6,sunAz:285,sunI:0,sunC:0xffc890,moonEl:2,moonAz:188,moonI:.8,star:.75,fire:.85,warm:.15},
  {name:'清晨',t:.86,top:0x20364d,mid:0x4e6478,hor:0x7a8fa0,fog:0x44566a,hemiS:0xb8c4cc,hemiG:0x2c3438,hemiI:.55,sunEl:-2,sunAz:88,sunI:.15,sunC:0xffb37a,moonEl:-4,moonAz:200,moonI:0,star:.15,fire:.1,warm:.6}
];
// Batch 9: 穹顶三段渐变 + 朝霞辉光(随日方位) + dither 去色带。
const skyDomeMat=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:{uTop:{value:new THREE.Color()},uMid:{value:new THREE.Color()},uHor:{value:new THREE.Color()},uGlow:{value:new THREE.Color()},uGlowDir:{value:new THREE.Vector3(0,0,-1)},uGlowI:{value:0}},
  vertexShader:`varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
  fragmentShader:`uniform vec3 uTop,uMid,uHor,uGlow,uGlowDir;uniform float uGlowI;varying vec3 vP;
    void main(){
      vec3 d=normalize(vP);float h=d.y;
      vec3 col=mix(uHor,uMid,smoothstep(-.12,.12,h));col=mix(col,uTop,smoothstep(.08,.5,h));
      float az=max(dot(normalize(vec3(d.x,0.0,d.z)),normalize(vec3(uGlowDir.x,0.0,uGlowDir.z))),0.0);
      float band=smoothstep(-.2,.02,h)*exp(-max(h,0.0)*4.2);
      col+=uGlow*pow(az,3.0)*band*uGlowI;
      float dither=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);
      gl_FragColor=vec4(col+(dither-.5)*.006,1.0);
    }`});
const skyDome=new THREE.Mesh(new THREE.SphereGeometry(WORLD.SKY_RADIUS,24,16),skyDomeMat);skyDome.renderOrder=-1000;skyDome.frustumCulled=false;scene.add(skyDome);
const sunOrb=mesh(new THREE.SphereGeometry(34,24,16),new THREE.MeshBasicMaterial({color:new THREE.Color(2.1,1.35,.7),fog:false}),scene,0,-80,0);
const sunHalo=halo(scene,0,-80,0,230,.2);sunHalo.material.color.setHex(0xffb37a);
const sunCorona=halo(scene,0,-80,0,470,.07);sunCorona.material.color.setHex(0xff9a5c);
clouds.forEach(c=>{c.position.multiplyScalar(10);c.scale.multiplyScalar(8);c.userData.baseX=c.position.x;});
const LIN=h=>new THREE.Color(h).convertSRGBToLinear(),RAW=h=>new THREE.Color(h);
const SKY_LIN={top:SKY.map(s=>LIN(s.top)),mid:SKY.map(s=>LIN(s.mid)),hor:SKY.map(s=>LIN(s.hor)),fog:SKY.map(s=>LIN(s.fog))};
const glowCool=new THREE.Color(.10,.14,.2),glowWarm=new THREE.Color(1.0,.42,.16);
const SKY_RAW={hemiS:SKY.map(s=>RAW(s.hemiS)),hemiG:SKY.map(s=>RAW(s.hemiG)),sunC:SKY.map(s=>RAW(s.sunC))};
const nightGlint=new THREE.Color(.13,.19,.24),warmGlint=new THREE.Color(.42,.26,.13),nightDeep=new THREE.Color(.007,.017,.027),dayDeep=new THREE.Color(.045,.085,.1),nightHor=new THREE.Color(.0056,.011,.019),dayHor=new THREE.Color(.06,.09,.1),cloudTintW=new THREE.Color(1.3,.85,.65);
const simpNight=LIN(0x142938),simpDay=LIN(0x3a5a6a);
const mixC=(arr,i,v,out)=>out.copy(arr[i]).lerp(arr[(i+1)%SKY.length],v);
const dirPos=(el,az,R,out)=>{const e=el*Math.PI/180,a=az*Math.PI/180;out.set(Math.cos(e)*Math.sin(a)*R,Math.sin(e)*R,Math.cos(e)*Math.cos(a)*R);};
let skyT=.55,skyTarget=null,lastSkyName='',fireLevel=1;const skyState={};
const skyTmp=new THREE.Vector3();
function skyTick(dt){
  if(skyTarget!==null){let d=skyTarget-skyT;if(d<0)d+=1;skyT=(skyT+Math.min(d,dt*.4))%1;if(d<.004)skyTarget=null;}
  else skyT=(skyT+dt/260)%1;
  let i=SKY.findIndex((s,idx)=>{const nt=idx===SKY.length-1?1:SKY[idx+1].t;return skyT>=s.t&&skyT<nt;});if(i<0)i=0;
  const a=SKY[i],b=SKY[(i+1)%SKY.length],bt=b.t===0?1:b.t,v=Math.max(0,Math.min(1,(skyT-a.t)/(bt-a.t))),L=(x,y)=>x+(y-x)*v;
  const sunEl=L(a.sunEl,b.sunEl),sunAz=L(a.sunAz,b.sunAz),moonEl=L(a.moonEl,b.moonEl),moonAz=butterflySea&&butterflySeaSurface(player.position.x,player.position.z)!==null
    ?THREE.MathUtils.radToDeg(Math.atan2(butterflySea.ux,butterflySea.uz))+38+5*Math.sin(THREE.MathUtils.degToRad(L(a.moonAz,b.moonAz)-156))
    :L(a.moonAz,b.moonAz); // Only the sea approach/courts use the offset moon; the rest of the garden keeps its sky path.
  const sunI=Math.max(0,L(a.sunI,b.sunI)),moonI=Math.max(0,L(a.moonI,b.moonI)),warm=L(a.warm,b.warm),star=L(a.star,b.star),dayF=Math.min(1,sunI/1.3);
  fireLevel=L(a.fire,b.fire);
  mixC(SKY_LIN.top,i,v,scene.background);mixC(SKY_LIN.hor,i,v,skyDomeMat.uniforms.uHor.value);mixC(SKY_LIN.top,i,v,skyDomeMat.uniforms.uTop.value);mixC(SKY_LIN.mid,i,v,skyDomeMat.uniforms.uMid.value);
  const glowI=warm*Math.max(0,1-Math.abs(sunEl-1)/20)*Math.max(0,Math.min(1,sunI*2+.25));
  skyDomeMat.uniforms.uGlowI.value=glowI;
  skyDomeMat.uniforms.uGlow.value.copy(glowCool).lerp(glowWarm,Math.min(1,warm*1.2));
  dirPos(sunEl,sunAz,1,skyDomeMat.uniforms.uGlowDir.value);
  mixC(SKY_LIN.fog,i,v,scene.fog.color);scene.fog.density=WORLD.FOG_NIGHT+(WORLD.FOG_DAY-WORLD.FOG_NIGHT)*dayF;distantMaterial.color.copy(scene.fog.color).multiplyScalar(.72);
  // Muted mid-sky paint reduces mountain contrast without altering foreground LODs.
  backdropMaterial.color.copy(skyDomeMat.uniforms.uMid.value).multiplyScalar(.82);
  mixC(SKY_RAW.hemiS,i,v,hemi.color);mixC(SKY_RAW.hemiG,i,v,hemi.groundColor);hemi.intensity=L(a.hemiI,b.hemiI);
  mixC(SKY_RAW.sunC,i,v,sun.color);sun.intensity=sunI;moon.intensity=moonI;
  dirPos(Math.max(22,sunEl),sunAz,220,sun.position);dirPos(Math.max(22,moonEl),moonAz,220,moon.position);
  waterMaterial.uniforms.keyDir.value.copy(sunI>=moonI?sun.position:moon.position);
  for(const light of [sun,moon]){light.position.add(player.position);light.target.position.copy(player.position);light.target.updateMatrixWorld();}
  skyDome.position.copy(camera.position);stars.position.copy(camera.position);
  dirPos(sunEl,sunAz,WORLD.CELESTIAL_RADIUS,sunOrb.position);sunOrb.position.add(camera.position);sunHalo.position.copy(sunOrb.position);sunCorona.position.copy(sunOrb.position);
  dirPos(moonEl,moonAz,WORLD.CELESTIAL_RADIUS,moonOrb.position);moonOrb.position.add(camera.position);moonHalo.position.copy(moonOrb.position);moonGlow.position.copy(moonOrb.position);
  const sunUp=sunEl>-1.5,moonUp=moonEl>-1.5;
  sunOrb.visible=sunHalo.visible=sunCorona.visible=sunUp;moonOrb.visible=moonHalo.visible=moonGlow.visible=moonUp;
  sunHalo.material.opacity=.16*Math.min(1,sunI);moonHalo.material.opacity=.12*moonI;
  sunCorona.material.opacity=.06*Math.min(1,sunI)*(.6+warm*.8);moonGlow.material.opacity=.05*moonI;
  if(!lightQuality&&!qualityReduced){const dom=sunI>moonI+.08;if(sun.castShadow!==dom){sun.castShadow=dom;moon.castShadow=!dom;}}
  starMaterial.uniforms.fade.value=star;stars.visible=star>.02;
  particles.material.opacity=.7*fireLevel;

  waterMaterial.uniforms.uKeyI.value=Math.max(sunUp?sunI:0,moonUp?moonI:0);
  waterMaterial.uniforms.uSkyRef.value.copy(skyDomeMat.uniforms.uMid.value);
  waterMaterial.uniforms.uGlint.value.copy(nightGlint).lerp(warmGlint,warm);
  waterMaterial.uniforms.uDeep.value.copy(nightDeep).lerp(dayDeep,dayF*.85);
  waterMaterial.uniforms.uHor.value.copy(nightHor).lerp(dayHor,dayF*.8);
  simpleWater.color.copy(simpNight).lerp(simpDay,dayF);
  clouds.forEach(cl=>cl.material.color.setRGB(1+warm*cloudTintW.r*.22,1-warm*.06,1-warm*.12));
  Object.assign(skyState,{sunEl:+sunEl.toFixed(1),moonEl:+moonEl.toFixed(1),sunI:+sunI.toFixed(2),moonI:+moonI.toFixed(2)});
  if(a.name!==lastSkyName){lastSkyName=a.name;$('sky-button').textContent='天时 · '+a.name;}
}
$('sky-button').onclick=()=>{if(worldActive())return;const nx=b=>b.t===0?.0001:b.t;skyTarget=nx(SKY[(SKY.findIndex(s=>s.name===lastSkyName)+1)%SKY.length]);};

function label(text){
  const canvas=document.createElement('canvas');const ctx=canvas.getContext('2d');
  ctx.font='500 34px "PingFang SC","Microsoft YaHei",sans-serif';const width=Math.ceil(ctx.measureText(text).width)+48;
  canvas.width=width;canvas.height=80;
  ctx.fillStyle='rgba(12,14,16,.66)';ctx.beginPath();ctx.moveTo(6,9);ctx.lineTo(width-6,9);ctx.quadraticCurveTo(width,9,width,15);ctx.lineTo(width,61);ctx.quadraticCurveTo(width,67,width-6,67);ctx.lineTo(6,67);ctx.quadraticCurveTo(0,67,0,61);ctx.lineTo(0,15);ctx.quadraticCurveTo(0,9,6,9);ctx.fill();
  ctx.font='500 34px "PingFang SC","Microsoft YaHei",sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#ffffff';ctx.fillText(text,width/2,39);
  const texture=new THREE.CanvasTexture(canvas);texture.minFilter=THREE.LinearFilter;texture.generateMipmaps=false;
  const sprite=new THREE.Sprite(new THREE.SpriteMaterial({map:texture,color:0xe8e2d5,transparent:true,depthWrite:false,depthTest:true,toneMapped:false}));
  sprite.scale.set(width/80*1.08,1.08,1);sprite.userData.baseWidth=sprite.scale.x;return sprite;
}
// Architectural trim follows actual coplanar mesh faces, including inclined walls.
// It never replaces a sculpture with a bounding-box cage. All dimensions below are metres.
const dressingMaterial=material(0x303d3d),dressingBase=material(0x222b2c);
function monumentFaces(root){
  const faces=[];root.updateWorldMatrix(true,true);
  root.traverse(o=>{if(!o.isMesh||o.isInstancedMesh)return;
    const p=o.geometry.attributes.position,idx=o.geometry.index,planes=new Map();
    for(let i=0;i<(idx?idx.count:p.count);i+=3){
      const v=[0,1,2].map(k=>new THREE.Vector3().fromBufferAttribute(p,idx?idx.getX(i+k):i+k).applyMatrix4(o.matrixWorld));
      const n=new THREE.Vector3().subVectors(v[1],v[0]).cross(new THREE.Vector3().subVectors(v[2],v[0]));if(n.lengthSq()<1e-10)continue;n.normalize();
      const d=n.dot(v[0]),key=[n.x,n.y,n.z,d].map(x=>x.toFixed(3)).join('/');
      let f=planes.get(key);if(!f){const up=Math.abs(n.y)<.95?new THREE.Vector3(0,1,0):new THREE.Vector3(0,0,1),u=new THREE.Vector3().crossVectors(up,n).normalize(),vv=new THREE.Vector3().crossVectors(n,u);f={n,u,v:vv,d,points:[],source:o.uuid};planes.set(key,f);}f.points.push(...v);
    }
    for(const f of planes.values()){f.minU=f.minV=Infinity;f.maxU=f.maxV=-Infinity;for(const p of f.points){const u=p.dot(f.u),v=p.dot(f.v);f.minU=Math.min(f.minU,u);f.maxU=Math.max(f.maxU,u);f.minV=Math.min(f.minV,v);f.maxV=Math.max(f.maxV,v);}faces.push(f);}
  });return faces;
}
function dressMonument(wrap){
  const host=wrap.parent,layer=new THREE.Group();layer.name='monument-dressing';host.add(layer);
  const worldToLocal=new THREE.Matrix4().copy(host.matrixWorld).invert(),rows=[];
  for(const f of monumentFaces(wrap)){
    const w=f.maxU-f.minU,h=f.maxV-f.minV;if(w<6||h<6)continue;
    const basis=new THREE.Matrix4().makeBasis(f.u,f.v,f.n),q=new THREE.Quaternion().setFromRotationMatrix(basis);
    // Clip each rail to the actual polygon at its centreline (triangular roofs keep their outline).
    function rail(axis,t,thickness){
      const spans=[];
      for(let i=0;i<f.points.length;i+=3){
        const hits=[];
        for(let j=0;j<3;j++){
          const a=f.points[i+j],b=f.points[i+(j+1)%3],av=a.dot(axis==='u'?f.u:f.v),bv=b.dot(axis==='u'?f.u:f.v);
          if((t-av)*(t-bv)<=0&&Math.abs(bv-av)>1e-7){const at=a.clone().lerp(b,(t-av)/(bv-av));hits.push(at.dot(axis==='u'?f.v:f.u));}
        }
        if(hits.length>1)spans.push([Math.min(...hits),Math.max(...hits)]);
      }
      // Union triangle intervals rather than bridging holes in coplanar rings/arches.
      spans.sort((a,b)=>a[0]-b[0]);const joined=[];
      for(const span of spans){const previous=joined[joined.length-1];if(previous&&span[0]<=previous[1]+.001)previous[1]=Math.max(previous[1],span[1]);else joined.push(span);}
      for(const [low,high] of joined){
        if(high-low<.4)continue;
        const u=axis==='u'?t:(low+high)/2,v=axis==='v'?t:(low+high)/2;
        const position=f.u.clone().multiplyScalar(u).addScaledVector(f.v,v).addScaledVector(f.n,f.d+.055);
        const scale=new THREE.Vector3(axis==='u'?thickness:high-low,axis==='v'?thickness:high-low,.14);
        rows.push(new THREE.Matrix4().compose(position,q,scale).premultiply(worldToLocal));
      }
    }
    rail('v',f.minV+.22,.42);rail('v',f.maxV-.22,.42);
    const belts=Math.min(3,Math.floor(h/10));for(let j=1;j<=belts;j++)rail('v',f.minV+h*j/(belts+1),.18);
    if(w>12&&h>12){const modules=Math.ceil(w/3.5);for(let j=1;j<modules;j++)rail('u',f.minU+w*j/modules,.16);}
  }
  if(rows.length){const im=new THREE.InstancedMesh(G.box,dressingMaterial,rows.length);rows.forEach((m,i)=>im.setMatrixAt(i,m));im.name='face-trim';im.receiveShadow=true;im.castShadow=false;layer.add(im);}
  const box=new THREE.Box3().setFromObject(wrap),footprints=[];
  // Footings belong to real grounded supports. A single AABB-wide slab would seal
  // the void under MindCare's arch and other open monuments when seen from below.
  wrap.traverse(o=>{if(!o.isMesh)return;if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();const part=o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld);if(part.min.y-box.min.y<(box.max.y-box.min.y)*.05)footprints.push(part);});
  const base=new THREE.InstancedMesh(G.box,dressingBase,footprints.length);
  footprints.forEach((part,i)=>{const size=part.getSize(new THREE.Vector3()),c=part.getCenter(new THREE.Vector3()).sub(host.position),m=new THREE.Matrix4().makeScale(size.x+.12,.04,size.z+.12);m.setPosition(c.x,box.min.y-host.position.y+.02,c.z);base.setMatrixAt(i,m);});
  base.name='dark-footing';base.receiveShadow=true;layer.add(base);
  layer.updateWorldMatrix(true,true);wrap.userData.dressing=layer;
  // r128 Box3.setFromObject ignores instanceMatrix: explicitly union every instance.
  const bounds=new THREE.Box3().setFromObject(wrap);
  layer.traverse(o=>{if(!o.isInstancedMesh)return;o.geometry.computeBoundingBox();for(let i=0;i<o.count;i++){const matrix=new THREE.Matrix4();o.getMatrixAt(i,matrix);matrix.premultiply(o.matrixWorld);bounds.union(o.geometry.boundingBox.clone().applyMatrix4(matrix));}});
  wrap.userData.bounds=bounds;
}
const lodWarm=new THREE.MeshBasicMaterial({color:new THREE.Color(.32,.17,.045)});
function monumentLOD(group,size){
  const lod=new THREE.Group();group.add(lod);
  const mass=mesh(G.box,distantMaterial,lod,0,size.y/2,0,size.x*.65,size.y,size.z*.65);mass.castShadow=mass.receiveShadow=false;
  const tip=mesh(G.sphere,lodWarm,lod,0,size.y+.25,0,.28,.28,.28);tip.castShadow=tip.receiveShadow=false;
  lod.visible=false;return lod;
}
function setHingeAngle(hinge,angle){hinge.quaternion.setFromAxisAngle(hinge.userData.axis,angle);hinge.userData.angle=angle;}
const BUTTERFLY={idlePeriod:16,activePeriod:4.8};
// Shared root-origin curves for the four roof wings.
function roofSurfaceAt(geometry,x,z){
  const a=geometry.attributes.position,index=geometry.index;
  for(let n=0;n<(index?index.count:a.count);n+=3){const ids=[0,1,2].map(j=>index?index.getX(n+j):n+j),[i,j,k]=ids,ax=a.getX(i),az=a.getZ(i),bx=a.getX(j),bz=a.getZ(j),cx=a.getX(k),cz=a.getZ(k),den=(bz-cz)*(ax-cx)+(cx-bx)*(az-cz);if(Math.abs(den)<1e-8)continue;const u=((bz-cz)*(x-cx)+(cx-bx)*(z-cz))/den,v=((cz-az)*(x-cx)+(ax-cx)*(z-cz))/den,w=1-u-v;if(u>=-1e-6&&v>=-1e-6&&w>=-1e-6)return u*a.getY(i)+v*a.getY(j)+w*a.getY(k);}
  return null;
}
function roofCutRange(geometry,x){
  const a=geometry.attributes.position,index=geometry.index,zs=[];
  for(let n=0;n<(index?index.count:a.count);n+=3)for(let e=0;e<3;e++){const i=index?index.getX(n+e):n+e,j=index?index.getX(n+(e+1)%3):n+(e+1)%3,dx=a.getX(j)-a.getX(i);if(Math.abs(dx)<1e-7)continue;const t=(x-a.getX(i))/dx;if(t>=0&&t<=1)zs.push(a.getZ(i)+(a.getZ(j)-a.getZ(i))*t);}
  return {min:Math.min(...zs),max:Math.max(...zs)};
}
function butterflyWingShape(upper){
  const s=new THREE.Shape();s.moveTo(0,0);
  if(upper){
    s.bezierCurveTo(.015,.25,.23,.61,.59,.60); // arched leading edge, broad shoulder
    s.bezierCurveTo(.65,.63,.68,.56,.66,.49);
    s.bezierCurveTo(.67,.44,.63,.40,.64,.36);
    s.bezierCurveTo(.65,.31,.60,.29,.60,.25);
    s.bezierCurveTo(.59,.19,.53,.14,.46,.12);
    s.bezierCurveTo(.30,.06,.12,.045,0,0);
  }else{
    s.bezierCurveTo(.14,.015,.38,-.015,.49,-.10);
    s.bezierCurveTo(.57,-.17,.52,-.28,.45,-.32);
    s.bezierCurveTo(.43,-.35,.43,-.42,.39,-.44); // modest swallowtail lobe
    s.bezierCurveTo(.37,-.43,.37,-.38,.33,-.39);
    s.bezierCurveTo(.24,-.43,.15,-.38,.11,-.29);
    s.bezierCurveTo(.06,-.20,.035,-.07,0,0);
  }
  s.closePath();return s;
}
// A connected branching graph: central trunk, two levels of side branches, and
// transverse joins enclosing silk cells. Travel is shortest distance along this graph.
function butterflyVeinField(){
  const nodes=[[0,0],[.20,.23],[.43,.46],[.66,.70],[.90,.94],
    [.29,.08],[.56,.18],[.80,.30],[.94,.49],[.97,.72],
    [.12,.32],[.29,.53],[.48,.73],[.68,.91],
    [.33,.27],[.58,.39],[.77,.57],[.82,.79]];
  const cells=[[0,5,14,1],[5,6,15,14],[6,7,16,15],[7,8,16],[8,9,17,16],
    [9,4,17],[4,13,3,17],[13,12,2,3],[12,11,1,2],[11,10,0,1],
    [1,14,15,2],[2,15,16,3],[3,16,17]];
  const edges=[],seen=new Set();for(const cell of cells)cell.forEach((a,i)=>{const b=cell[(i+1)%cell.length],key=[a,b].sort((a,b)=>a-b).join(':');if(!seen.has(key)){seen.add(key);edges.push([a,b]);}});
  const distance=nodes.map(()=>Infinity);distance[0]=0;
  for(let pass=0;pass<nodes.length;pass++)for(const [a,b] of edges){const d=Math.hypot(nodes[a][0]-nodes[b][0],nodes[a][1]-nodes[b][1]);distance[a]=Math.min(distance[a],distance[b]+d);distance[b]=Math.min(distance[b],distance[a]+d);}
  const f=n=>Number(n).toFixed(5),v=i=>`vec2(${nodes[i].map(f).join(',')})`;
  const veins=edges.map(([a,b])=>`wingSegment(w,${v(a)},${v(b)},${f(distance[a])},${f(distance[b])},veinDistance,arrival);`).join('\n');
  // Winding-independent half-plane tests for each convex cell; no image/texture input.
  const regions=cells.map((cell,i)=>{const crosses=cell.map((a,j)=>`wingCross(${v(cell[(j+1)%cell.length])}-${v(a)},w-${v(a)})`);return `if((${crosses.map(c=>c+'>=0.0').join('&&')})||(${crosses.map(c=>c+'<=0.0').join('&&')}))cellTone=${f((i*7%11)/10)};`;}).join('\n');
  return {veins,regions,nodes,edges,cells,distance};
}
const butterflyVeins=butterflyVeinField();
function makeRevealWingMaterial({side,upper}){
  const mat=material(0xaca99e,{side:THREE.DoubleSide,transparent:true,opacity:.97,roughness:.94,flatShading:false});
  mat.name='butterfly-cloisonne';mat.userData.monument=true;mat.userData.revealWing=true;
  const palette=upper?(side<0?[0x365b65,0x558575]:[0xa65342,0xb99a52]):[0x78617e,0x365b65];
  mat.userData.palette=palette;
  const uniforms={uReveal:{value:0},uTime:{value:0},uVisited:{value:0},uNight:{value:1},uSide:{value:side},uUpper:{value:upper?1:0},uPigmentA:{value:new THREE.Color(palette[0]).convertSRGBToLinear()},uPigmentB:{value:new THREE.Color(palette[1]).convertSRGBToLinear()}};
  mat.userData.revealUniforms=uniforms;mat.customProgramCacheKey=()=> 'wing-cloisonne-v2';
  mat.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,uniforms);
    shader.vertexShader='varying vec2 vWingXY;\n'+shader.vertexShader;
    shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vWingXY=position.xy;');
    shader.fragmentShader=`varying vec2 vWingXY;
      uniform float uReveal,uTime,uVisited,uNight,uSide,uUpper;
      uniform vec3 uPigmentA,uPigmentB;
      float wingCross(vec2 a,vec2 b){return a.x*b.y-a.y*b.x;}
      void wingSegment(vec2 p,vec2 a,vec2 b,float da,float db,inout float nearest,inout float arrival){
        vec2 d=b-a;float t=clamp(dot(p-a,d)/dot(d,d),0.0,1.0);float gap=length(p-a-t*d);
        if(gap<nearest){nearest=gap;arrival=min(da+t*length(d),db+(1.0-t)*length(d));}
      }
      `+shader.fragmentShader;
    shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      vec2 w=vec2(vWingXY.x*uSide/.68,vWingXY.y/mix(-.46,.64,uUpper));
      w+=vec2(.018*sin(w.y*8.0)*w.y,.012*sin(w.x*9.0)*w.x);
      float veinDistance=2.0,arrival=2.0,cellTone=.45;
      ${butterflyVeins.veins}
      ${butterflyVeins.regions}
      float aa=max(fwidth(veinDistance),.0008);
      float vein=1.0-smoothstep(.0012,.0012+aa,veinDistance);
      // Continuous silk grain only modulates reflectance; it never emits sparkles.
      float silk=.97+.018*sin(w.x*680.0+w.y*210.0)*sin(w.y*590.0);
      float travel=arrival*.51+veinDistance*1.45+.025*cellTone;
      float growth=smoothstep(travel,travel+.14,uReveal)*smoothstep(0.0,.08,uReveal);
      float memory=uVisited*.085*(1.0-smoothstep(.0,.38,length(w)));
      float tone=clamp(.12+.76*cellTone+.025*sin(uTime*.045+w.y*3.0),0.0,1.0);
      vec3 pigment=mix(uPigmentA,uPigmentB,tone);
      float wash=max(memory,growth*(.50+.46*uNight));
      vec3 silkColor=mix(diffuseColor.rgb*.48,pigment*1.45,wash)*silk;
      vec3 wire=mix(vec3(.038,.029,.018),vec3(.15,.10,.037),growth);
      float grazing=pow(1.0-abs(dot(normalize(vNormal),normalize(vViewPosition))),3.0);
      diffuseColor.rgb=mix(silkColor+pigment*grazing*.045*growth,wire,vein*.68);
      vec3 wingEmission=vec3(.10,.060,.018)*vein*growth*uNight;
      `);
    shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n totalEmissiveRadiance+=wingEmission;');
  };return mat;
}
function advanceReveal(state,dt,activation,wasVisited,night){
  state.phase+=dt*2*Math.PI/THREE.MathUtils.lerp(BUTTERFLY.idlePeriod,BUTTERFLY.activePeriod,activation);
  // A raised cosine cubed pauses at the open pose, then breathes in and releases.
  state.breath=Math.pow((1-Math.cos(state.phase))*.5,3);
  const target=activation*(.88+.12*state.breath);
  state.reveal+=(target-state.reveal)*(1-Math.exp(-dt*(target>state.reveal?1.5:.9)));
  state.visited+=(Number(wasVisited)-state.visited)*(1-Math.exp(-dt*2));
  state.night+=(night-state.night)*(1-Math.exp(-dt*3));
}
function butterflySeaLayout(old){const {ux,uz}=old;return {x:ux*330,z:uz*330,ux,uz,radius:56,y:-14.4,start:139,end:276,startY:old.groundY,cameraBoxes:[],collisions:[]};}
function prepareButterflySea(lm){
  const root=new THREE.Group(),old=lm.site,ux=old.ux,uz=old.uz;
  const b=lm.butterfly={root,phase:0,breath:0,reveal:0,visited:0,night:1};
  root.name='sea-butterfly-palace';root.rotation.y=Math.atan2(-ux,-uz);
  // Keep the original terrace as the shore landing; no neighbour is translated.
  const sea=butterflySea=butterflySeaLayout(old);
  lm.site={...old,x:sea.x,z:sea.z,radius:56,groundY:sea.y,baseY:WORLD.WATER_Y,steps:0,ring:330};
  lm.entry.x=sea.x;lm.entry.z=sea.z;lm.group.position.set(sea.x,sea.y,sea.z);
  Object.assign(b,{wings:[],gateLocal:new THREE.Vector3(0,0,25),sea});
  const stone=material(0x8e958d,{roughness:.93}),bronze=material(0x867a60,{metalness:.4,roughness:.69}),timber=material(0x64695e),edge=material(0x575f59,{metalness:.08,roughness:.85});
  // Visual-only paving: project Canvas joints onto the EXISTING deck vertices.
  // Neither the deck matrices nor the analytical walking/camera surfaces change.
  function seaPavingMaterial(base,altar=false){
    const canvas=document.createElement('canvas');canvas.width=altar?2048:256;canvas.height=altar?2048:4096;
    const ctx=canvas.getContext('2d'),w=canvas.width,h=canvas.height,length=sea.end-sea.start;
    let seed=altar?3103:819;const noise=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
    ctx.fillStyle='#f0f1ee';ctx.fillRect(0,0,w,h);
    if(altar){
      const unit=w/112,c=w/2;
      // Broad quiet rings, aligned with the approach axis; stagger radial joints.
      const rings=[0,12,15.5,22,29,36,43,49.65,51.7,53.7,55.1,55.8];
      for(let k=1;k<rings.length;k++){
        const inner=rings[k-1],outer=rings[k],count=outer>49?48:24;
        for(let j=0;j<count;j++){
          const a=(j+(k%2)*.5)*Math.PI*2/count,b=a+Math.PI*2/count;
          ctx.beginPath();ctx.arc(c,c,outer*unit,a,b);ctx.arc(c,c,inner*unit,b,a,true);ctx.closePath();
          const v=235+Math.floor(noise()*12);ctx.fillStyle=`rgb(${v},${v+1},${v})`;ctx.fill();
        }
      }
      ctx.strokeStyle='rgba(37,47,46,.42)';ctx.lineWidth=.065*unit;
      for(const r of rings.slice(1)){ctx.beginPath();ctx.arc(c,c,r*unit,0,Math.PI*2);ctx.stroke();}
      for(let k=2;k<rings.length;k++){
        const count=rings[k]>49?48:24;
        for(let j=0;j<count;j++){
          const a=(j+(k%2)*.5)*Math.PI*2/count;
          ctx.beginPath();ctx.moveTo(c+Math.sin(a)*rings[k-1]*unit,c+Math.cos(a)*rings[k-1]*unit);
          ctx.lineTo(c+Math.sin(a)*rings[k]*unit,c+Math.cos(a)*rings[k]*unit);ctx.stroke();
        }
      }
      // A quiet axial ribbon joins the transverse bridge stones to the annuli.
      ctx.strokeStyle='rgba(87,96,91,.12)';ctx.lineWidth=.045*unit;
      ctx.beginPath();ctx.moveTo(c,c+15.5*unit);ctx.lineTo(c,c+55.8*unit);ctx.stroke();
    }else{
      let r=0;while(r<length){
        const end=Math.min(length,r+1.7+noise()*.6),v=235+Math.floor(noise()*12);
        ctx.fillStyle=`rgb(${v},${v+1},${v})`;ctx.fillRect(0,r/length*h,w,(end-r)/length*h+1);
        ctx.fillStyle='rgba(31,42,42,.58)';ctx.fillRect(0,r/length*h,w,.035/length*h);r=end;
      }
      ctx.fillStyle='rgba(99,107,99,.10)';ctx.fillRect(w/2-.5,0,1,h);
      // Two flush threshold joints at either end, without a raised landing.
      ctx.fillStyle='rgba(45,55,52,.40)';for(const r of [.32,.52,length-.52,length-.32])ctx.fillRect(0,r/length*h,w,.04/length*h);
    }
    for(let i=0;i<(altar?38000:18000);i++){ctx.fillStyle=noise()<.5?'rgba(55,65,60,.035)':'rgba(255,255,245,.10)';ctx.fillRect(noise()*w,noise()*h,1+noise(),1+noise());}
    const texture=new THREE.CanvasTexture(canvas);texture.encoding=THREE.sRGBEncoding;
    texture.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());
    const mat=base.clone();mat.map=texture;mat.roughness=altar?.87:.79;mat.metalness=0;
    mat.onBeforeCompile=shader=>{
      shader.vertexShader='varying vec2 vSeaStoneUV;\n'+shader.vertexShader;
      shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
        vec4 stonePoint=vec4(transformed,1.0);
        #ifdef USE_INSTANCING
          stonePoint=instanceMatrix*stonePoint;
        #endif
        stonePoint=modelMatrix*stonePoint;
        float stoneAlong=dot(stonePoint.xz,vec2(${ux},${uz}));
        float stoneSide=dot(stonePoint.xz,vec2(${-uz},${ux}));
        vSeaStoneUV=${altar?'vec2((stoneSide+56.0)/112.0,(stoneAlong-274.0)/112.0)':`vec2((stoneSide+2.8)/5.6,1.0-(stoneAlong-${sea.start.toFixed(1)})/${length.toFixed(1)})`};`);
      shader.fragmentShader='varying vec2 vSeaStoneUV;\n'+shader.fragmentShader;
      shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',
        'diffuseColor *= mapTexelToLinear(texture2D(map,vSeaStoneUV));');
    };
    mat.customProgramCacheKey=()=>altar?'sea-annular-paving-3a':'sea-transverse-paving-3a';return mat;
  }
  const bridgeStone=seaPavingMaterial(stone),altarStone=seaPavingMaterial(stone,true);
  const walkStone=material(0x444e4b,{roughness:.98}),roofGlaze=material(0xb9c0af,{metalness:.08,roughness:.73,side:THREE.DoubleSide});
  const innerWalkStone=altarStone.clone();innerWalkStone.color.copy(walkStone.color);
  innerWalkStone.onBeforeCompile=altarStone.onBeforeCompile;innerWalkStone.customProgramCacheKey=altarStone.customProgramCacheKey;
  const lamp=material(0xb5aa85,{emissive:0xe4b66f,emissiveIntensity:.6});b.lampMaterial=lamp;
  const structure=new THREE.Group();structure.name='four-roof-courts';root.add(structure);b.creature=structure;
  b.left=new THREE.Group();b.right=new THREE.Group();
  [b.left,b.right].forEach((h,i)=>{h.name=i?'roof-hinge-right':'roof-hinge-left';h.userData.axis=new THREE.Vector3(0,0,1);structure.add(h);});
  // Coalesce by parent + geometry + material; animated wings retain their own batches.
  const batches=new Map();
  function batch(parent,geo,mat,rows,name){
    if(!rows.length)return;const key=parent.uuid+geo.uuid+mat.uuid;
    if(!batches.has(key))batches.set(key,{parent,geo,mat,rows:[],names:[]});
    const item=batches.get(key);item.rows.push(...rows);item.names.push(name);
  }
  function block(rows,x,y,z,sx,sy,sz,rotation=0){const q=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),rotation);rows.push(new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),q,new THREE.Vector3(sx,sy,sz)));}
  function beam(rows,a,c,width,depth=width){const A=new THREE.Vector3(...a),C=new THREE.Vector3(...c),d=C.clone().sub(A);rows.push(new THREE.Matrix4().compose(A.add(C).multiplyScalar(.5),new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.clone().normalize()),new THREE.Vector3(width,d.length(),depth)));}
  const pillars=[],shoes=[],brackets=[],lamps=[],caps=[],paving=[],walkwayVertices=[];
  function support(x,z,h,r=.62){block(pillars,x,h/2,z,r*2,h,r*2);block(shoes,x,.28,z,r*3.4,.56,r*3.4);block(brackets,x,h-.16,z,1.5,.22,.8);sea.collisions.push({x,z,r:r*1.42,h});}
  function lantern(x,z,y=0){block(shoes,x,y+.14,z,.8,.28,.8);block(pillars,x,y+.9,z,.25,1.5,.25);block(lamps,x,y+1.8,z,.55,.65,.55);block(caps,x,y+2.25,z,1,.22,1,Math.PI/4);}
  // The round altar sits 3.6m above the sea. Two inset annular treads meet the causeway.
  mesh(new THREE.CylinderGeometry(56,57,3.6,128),stone,root,0,-1.8,0).name='sea-altar-foundation';
  // Matching 128-segment boundaries remove the exposed foundation's sawtooth band.
  const deckFace=mesh(new THREE.CircleGeometry(55.8,128),altarStone,root,0,.02,0);deckFace.rotation.x=-Math.PI/2;deckFace.name='unbroken-altar-deck';
  const rim=mesh(new THREE.RingGeometry(55.15,55.5,128),bronze,root,0,.045,0);rim.rotation.x=-Math.PI/2;rim.name='flush-annular-inlay';
  // A shallow water film over the safe continuous altar; dry routes remain legible.
  const pond=mesh(new THREE.CircleGeometry(49.5,128),material(0x293f43,{metalness:.7,roughness:.21}),root,0,.075,0);pond.rotation.x=-Math.PI/2;pond.name='sea-mirror-pond';b.pool=pond;
  // The shore axis ends at the gate apron. An inner ring leads around the body.
  block(paving,0,.10,41,5.8,.20,28);block(paving,0,.10,24,17,.20,8);
  const innerWalk=mesh(new THREE.RingGeometry(12,15.5,128),innerWalkStone,root,0,.20,0);innerWalk.rotation.x=-Math.PI/2;innerWalk.name='body-circumambulatory-walk';
  block(paving,0,.10,18,5,.20,8);
  // A low round lotus court closes the composition without an axial north exit.
  const bodyCourt=mesh(new THREE.CylinderGeometry(7.6,8,.20,64),stone,root,0,.10,-9);bodyCourt.name='lotus-body-court';
  for(const side of [-1,1])block(paving,side*6,.10,-9,5,.20,3.4);
  // Two unequal Bezier lobes per side, in one axial frame: forewings reach seaward.
  // The very same coordinates drive the silk shader and the branching structural ribs.
  // The raised ribs must reveal too: otherwise their solid bronze faces mask the
  // membrane's coloured vein lines, especially when viewing the upper roofs.
  const ribGlaze=material(0xb3a58a,{metalness:.16,roughness:.68});
  ribGlaze.onBeforeCompile=shader=>{
    const u=b.wings[0].material.userData.revealUniforms;
    for(const key of ['uReveal','uTime','uNight','uPigmentA','uPigmentB'])shader.uniforms[key]=u[key];
    shader.vertexShader='varying vec3 vSeaRib;\n'+shader.vertexShader;
    shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n vSeaRib=(instanceMatrix*vec4(transformed,1.0)).xyz;');
    shader.fragmentShader='varying vec3 vSeaRib;uniform float uReveal,uTime,uNight;uniform vec3 uPigmentA,uPigmentB;\n'+shader.fragmentShader;
    shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      float upper=step(vSeaRib.z,1.0);
      vec2 p=vec2(max(0.0,abs(vSeaRib.x)-3.5)/mix(39.44,46.92,upper),abs(vSeaRib.z-1.0)/mix(29.9,44.8,upper));
      float arrival=length(p)*.43;
      float veinGrowth=smoothstep(arrival,arrival+.12,uReveal)*smoothstep(0.0,.08,uReveal);
      vec3 veinPigment=mix(uPigmentA,uPigmentB,.5+.18*sin(p.y*6.0));
      diffuseColor.rgb=mix(diffuseColor.rgb*.68,veinPigment*1.65,veinGrowth);
      float veinFlow=.5+.5*sin(length(p)*24.0-uTime*.85);
      vec3 ribEmission=vec3(.009,.012,.011)+veinPigment*veinGrowth*(.16+.12*veinFlow)*uNight;
    `);
    shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n totalEmissiveRadiance+=ribEmission;');
  };ribGlaze.customProgramCacheKey=()=> 'sea-raised-vein-enamel-ivory-d5';
  for(const side of [-1,1])for(const upper of [true,false]){
    const shape=butterflyWingShape(upper),sx=upper?76:66,sz=upper?74:68;
    const parent=side<0?b.left:b.right,rafters=[],eaves=[],verts=[],wingUV=[];
    const roofY=(x,z)=>upper?9+x*.42-z*.23+2.4*Math.sin(x/48*Math.PI):7+x*.10-z*.045+1.2*Math.sin(x/32*Math.PI);
    const point=(p,dy=0)=>{const x=3.5+p.x*sx,z=1-p.y*sz;return new THREE.Vector3(x*side,roofY(x,z)+dy,z);};
    const poly=shape.getPoints(14);
    const flat=new THREE.ShapeGeometry(shape,14).toNonIndexed(),pos=flat.attributes.position;
    const tri=(a,c,d,depth)=>{if(depth){const ac=a.clone().lerp(c,.5),cd=c.clone().lerp(d,.5),da=d.clone().lerp(a,.5);tri(a,ac,da,depth-1);tri(ac,c,cd,depth-1);tri(da,cd,d,depth-1);tri(ac,cd,da,depth-1);}else for(const p of (side<0?[a,d,c]:[a,c,d])){verts.push(...point(p).toArray());wingUV.push(p.x*side,p.y);}};
    for(let i=0;i<pos.count;i+=3)tri(...[0,1,2].map(j=>new THREE.Vector2(pos.getX(i+j),pos.getY(i+j))),1);
    flat.dispose();
    const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));geometry.setAttribute('wingCoord',new THREE.Float32BufferAttribute(wingUV,2));geometry.computeVertexNormals();geometry.computeBoundingBox();
    const mat=makeRevealWingMaterial({side,upper});mat.opacity=.94;mat.depthWrite=true;
    // Uncoloured silk is warm ivory; later pigment reveal is unchanged.
    mat.color.setHex(0xe1d9c5).convertSRGBToLinear();
    mat.metalness=.04;mat.roughness=.82;
    const u=mat.userData.revealUniforms;
    // Four restrained enamels on EVERY lobe; cells vary, never a spectral gradient.
    const palette=[0x345c99,0x38998e,0xb29152,0x9d4c70];
    mat.userData.palette=palette;
    u.uPigmentA.value.setHex(palette[0]).convertSRGBToLinear();
    u.uPigmentB.value.setHex(palette[1]).convertSRGBToLinear();
    u.uOchre={value:new THREE.Color(palette[2]).convertSRGBToLinear()};
    u.uMadder={value:new THREE.Color(palette[3]).convertSRGBToLinear()};
    const compile=mat.onBeforeCompile;mat.onBeforeCompile=shader=>{
      compile(shader);
      shader.vertexShader='attribute vec2 wingCoord;\n'+shader.vertexShader;
      shader.vertexShader=shader.vertexShader.replace('vWingXY=position.xy;','vWingXY=wingCoord;');
      shader.fragmentShader=shader.fragmentShader.replace('uniform vec3 uPigmentA,uPigmentB;','uniform vec3 uPigmentA,uPigmentB,uOchre,uMadder;');
      const start=shader.fragmentShader.indexOf('      float aa=max(fwidth(veinDistance)');
      const end=shader.fragmentShader.indexOf('#include <alphamap_fragment>',start);
      shader.fragmentShader=shader.fragmentShader.slice(0,start)+`
      float aa=max(fwidth(veinDistance),.0012);
      float vein=1.0-smoothstep(.003,.003+aa*1.5,veinDistance);
      float root=1.0-smoothstep(.035,.32,length(w));
      // First the root, then geodesic main/branch veins, finally their enclosed cells.
      // At departure the shared reveal source also extinguishes the root, without memory.
      float travel=arrival*.42+veinDistance*1.85+.055*cellTone;
      float growth=smoothstep(travel,travel+.15,uReveal)*smoothstep(0.0,.08,uReveal);
      float veinGrowth=smoothstep(arrival*.40,arrival*.40+.12,uReveal)*smoothstep(0.0,.08,uReveal);
      float rootGrowth=root*smoothstep(0.0,.15,uReveal);
      float stain=max(growth,max(rootGrowth,vein*veinGrowth));
      vec3 pigment=mix(uPigmentA,uPigmentB,smoothstep(.18,.72,cellTone));
      pigment=mix(pigment,mix(uOchre,uMadder,uUpper*.65),smoothstep(.80,.96,cellTone)*.65);
      pigment=mix(pigment,uPigmentB,root*.35);
      float grainPhase=w.x*570.0+w.y*180.0;
      float silk=1.0+.016*sin(grainPhase)*sin(w.y*510.0)/(1.0+fwidth(grainPhase)*2.0);
      float grazing=pow(1.0-abs(dot(normalize(vNormal),normalize(vViewPosition))),3.0);
      vec3 ink=diffuseColor.rgb*.90;
      vec3 glaze=mix(ink,pigment*(1.30+root*.28),stain*.91)*silk;
      vec3 wire=mix(vec3(.18,.15,.09),mix(pigment,uOchre,.28)*1.65,veinGrowth);
      diffuseColor.rgb=mix(glaze,wire,vein*.64);
      // A soft silk backlight is bilateral: the upper roof cannot lose all its colour.
      float flow=.5+.5*sin(arrival*15.0-uTime*.65);
      vec3 wingEmission=vec3(.035,.031,.023)*(1.0+grazing*.6)
        +pigment*(growth*(.12+.38*uNight)+rootGrowth*.16)
        +vec3(1.0,.61,.20)*vein*(.55+.45*veinGrowth)*(.55+.35*flow);
      `+shader.fragmentShader.slice(end);
      shader.fragmentShader=shader.fragmentShader.replace('#include <roughnessmap_fragment>',
        '#include <roughnessmap_fragment>\n roughnessFactor=clamp(.86-stain*.20-vein*.12,.48,.88);');
    };mat.customProgramCacheKey=()=> 'sea-silk-enamel-grand-gold-v1';
    const skin=mesh(geometry,mat,parent,0,0,0);skin.name='silk-enamel-'+(upper?'upper':'lower')+(side<0?'-left':'-right');skin.castShadow=false;skin.receiveShadow=false;b.wings.push(skin);
    // A continuous deep fascia and fine rolled copper lip retain architectural thickness.
    poly.forEach((p,i)=>{if(i===poly.length-1)return;const q=poly[i+1];beam(eaves,point(p,-.24).toArray(),point(q,-.24).toArray(),.48,.64);beam(rafters,point(p,.10).toArray(),point(q,.10).toArray(),.12,.16);});
    const inside=p=>{let c=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if((a.y>p.y)!==(b.y>p.y)&&p.x<(b.x-a.x)*(p.y-a.y)/(b.y-a.y)+a.x)c=!c;}return c;};
    for(const [ia,ib] of butterflyVeins.edges){
      const A=butterflyVeins.nodes[ia],B=butterflyVeins.nodes[ib],main=ib===ia+1&&ia<4;
      let prev=null;
      for(let j=0;j<=8;j++){const t=j/8,x=THREE.MathUtils.lerp(A[0],B[0],t),y=THREE.MathUtils.lerp(A[1],B[1],t);const p=new THREE.Vector2((x-.018*Math.sin(y*8)*y)*.68,(y-.012*Math.sin(x*9)*x)*(upper?.64:-.46));
        if(inside(p)){if(prev)beam(rafters,point(prev,.13).toArray(),point(p,.13).toArray(),main?.31:.17,main?.42:.24);prev=p;}else prev=null;
      }
    }
    batch(parent,G.box,ribGlaze,rafters,'branching-vein-ribs');batch(parent,G.box,edge,eaves,'continuous-thick-eaves');
    const columns=upper?[[15,-18],[36,-28]]:[[10,12],[25,16]];
    for(const [x,z] of columns)support(x*side,z,(roofSurfaceAt(geometry,x*side,z)??roofY(x,z))-.8,upper?.29:.25);
    // One curved stylobate under each cloister, connected to the axial terrace.
    const curve=new THREE.CatmullRomCurve3([[3.5,upper?-3:6],...columns].map(([x,z])=>new THREE.Vector3(side*x,.12,z)));
    const screen=[],strip=[];
    for(let j=0;j<=32;j++){
      const p=curve.getPoint(j/32),t=curve.getTangent(j/32).normalize(),n=new THREE.Vector3(t.z,0,-t.x).multiplyScalar(1.9);
      strip.push([p.clone().add(n),p.clone().sub(n)]);
    }
    // One continuous ribbon, without overlapping coplanar box ends / white slivers.
    const triangle=(a,b,c)=>walkwayVertices.push(a.x,.22,a.z,b.x,.22,b.z,c.x,.22,c.z);
    for(let j=0;j<32;j++){const [a,b]=strip[j],[c,d]=strip[j+1];triangle(a,b,c);triangle(b,d,c);}
    // Low stone balustrades interrupt the ribbon silhouette; the roof remains the wing.
    for(let j=4;j<29;j+=5){
      const [a,c]=strip[j],[d,e]=strip[j+4];
      for(const [v,w] of [[a,d],[c,e]]){
        block(shoes,v.x,.48,v.z,.22,.52,.22);
        beam(brackets,[v.x,.72,v.z],[w.x,.72,w.z],.11,.14);
      }
    }
    if(!upper){for(let j=4;j<30;j+=6){const p=curve.getPoint(j/32);block(screen,p.x,1.0,p.z,.12,1.5,.16);}batch(root,G.box,bronze,screen,'cloister-open-screen');}
  }
  const walkGeometry=new THREE.BufferGeometry();walkGeometry.setAttribute('position',new THREE.Float32BufferAttribute(walkwayVertices,3));walkGeometry.computeVertexNormals();
  const cloister=mesh(walkGeometry,walkStone,root,0,0,0);cloister.name='four-dark-stone-cloister-walks';cloister.castShadow=false;
  // Paired que: split lintels leave the entire central sightline open to the sky.
  for(const side of [-1,1]){
    support(side*6,25,10.8,.26);
    block(brackets,side*6,10.8,25,3.8,.22,1.05);
    block(brackets,side*6,11.18,25,4.5,.16,1.25);
    block(lamps,side*6,9.95,25,.18,.7,.18);
  }
  const gateLight=new THREE.PointLight(0xffd6a2,.85,22,2);gateLight.position.set(0,5,25);gateLight.castShadow=false;root.add(gateLight);
  // Butterfly-body sutra pillar: unequal storeys, octagonal facets, gathered veins.
  // All repetitive ornaments join existing batches; three canopies share ONE geometry.
  const axis=structure,oct=new THREE.CylinderGeometry(.82,1,1,8),drums=[],shafts=[],veinRelief=[],canopies=[],petals=[],bells=[];
  function drum(y,r,h){block(drums,0,y,-9,r,h,r,Math.PI/8);}
  // Sumeru plinth: spreading foot / recessed waist / inverted and upright lotus lips.
  drum(.65,4.8,.9);drum(1.35,4.25,.5);drum(2.05,3.45,.9);drum(2.75,4.05,.48);drum(3.25,3.5,.52);
  const storeys=[{lo:3.5,hi:19,r:2.8,eave:6.6,rise:3.0},{lo:22,hi:33.2,r:2.08,eave:5.0,rise:2.5},{lo:35.7,hi:43.5,r:1.46,eave:3.65,rise:2.1}];
  for(const [k,t] of storeys.entries()){
    const h=t.hi-t.lo;
    drum(t.lo+h/2,t.r,h);drum(t.lo+.25,t.r*1.14,.5);drum(t.hi-.28,t.r*1.05,.48);
    // Fine face mullions frame the warm incised windows; no smooth central mast.
    for(let j=0;j<8;j++){
      const a=j*Math.PI/4+Math.PI/8,rad=(r,y)=>[Math.sin(a)*r,y,-9+Math.cos(a)*r];
      beam(shafts,rad(t.r*1.06,t.lo+.4),rad(t.r*.88,t.hi-.4),.13-k*.018);
      // On the middle of each facet, a slim luminous opening with a timber surround.
      const f=a+Math.PI/8,rr=t.r*.89,x=Math.sin(f)*rr,z=-9+Math.cos(f)*rr;
      block(pillars,x,t.lo+h*.55,z,.40-k*.055,h*.53,.20,f);
      block(lamps,x+Math.sin(f)*.115,t.lo+h*.55,z+Math.cos(f)*.115,.14-k*.016,h*.47,.06,f);
      const v0=rad(t.r*1.01,t.lo+.65),v1=rad(t.r*.96,t.lo+h*.42),v2=rad(t.r*.85,t.hi-.4);
      beam(veinRelief,v0,v1,.075);beam(veinRelief,v1,v2,.065);
      for(const sign of [-1,1]){
        const f=a+sign*.23;
        beam(veinRelief,[Math.sin(f)*t.r*.96,t.lo+h*.30,-9+Math.cos(f)*t.r*.96],v1,.055);
      }
    }
    block(canopies,0,t.hi,-9,t.eave,t.rise,t.eave);
  }
  // A ridged octagonal canopy: hollow below, folded thin edge, gently lifted corners.
  const roofVertices=[],roofTri=(a,b,c)=>roofVertices.push(...a,...b,...c);
  function roofPoint(sector,t,r,y){
    const a=sector*Math.PI/4,b=(sector+1)*Math.PI/4;
    return [THREE.MathUtils.lerp(Math.sin(a),Math.sin(b),t)*r,y,THREE.MathUtils.lerp(Math.cos(a),Math.cos(b),t)*r];
  }
  const rings=[[.19,1],[.43,.48],[.74,.06],[1,.11]];
  for(let j=0;j<8;j++)for(let h=0;h<3;h++)for(let n=0;n<4;n++){
    const t=n/4,q=(n+1)/4;
    const p=(i,u)=>roofPoint(j,u,rings[i][0],rings[i][1]+Math.pow(Math.abs(u-.5)*2,3)*Math.pow(rings[i][0],3)*.22);
    const a=p(h,t),b=p(h,q),c=p(h+1,t),d=p(h+1,q);
    roofTri(a,c,b);roofTri(b,c,d);
    if(h===2){const e=c.map((v,i)=>i===1?v-.065:v),f=d.map((v,i)=>i===1?v-.065:v);roofTri(c,e,d);roofTri(d,e,f);}
  }
  const canopyGeo=new THREE.BufferGeometry();canopyGeo.setAttribute('position',new THREE.Float32BufferAttribute(roofVertices,3));canopyGeo.computeVertexNormals();
  batch(axis,canopyGeo,roofGlaze,canopies,'three-upswept-octagonal-canopies');
  // The copper corner ridges and four small bell-lamps per canopy share box/light batches.
  for(const t of storeys)for(let j=0;j<8;j++){
    const a=j*Math.PI/4,p=(r,y)=>[Math.sin(a)*t.eave*r,t.hi+t.rise*y,-9+Math.cos(a)*t.eave*r];
    for(let i=0;i<3;i++)beam(veinRelief,p(rings[i][0],rings[i][1]+Math.pow(rings[i][0],3)*.22+.025),p(rings[i+1][0],rings[i+1][1]+Math.pow(rings[i+1][0],3)*.22+.025),.07);
    if(j%2===0){
      const tip=p(.98,.31),bottom=[tip[0],tip[1]-.85,tip[2]];
      beam(veinRelief,tip,bottom,.035);
      block(bells,bottom[0],bottom[1]-.17,bottom[2],.23,.34,.23);
      block(lamps,bottom[0],bottom[1]-.35,bottom[2],.10,.13,.10);
    }
    // Warm, recessed eave throat; no opaque black parasol underside.
    const throat=p(.26,.14);block(lamps,...throat,.14,.65,.14,a);
  }
  // Wing roots gather into the same branching relief on the lower body.
  for(const side of [-1,1])for(const front of [-1,1]){
    const pts=[[side*2.8,11.2,front*2],[side*2.65,13.4,-3],[side*2.4,16.4,-7.5]];
    beam(veinRelief,pts[0],pts[1],.14);beam(veinRelief,pts[1],pts[2],.11);
  }
  // Pointed lotus petals have a convex midrib; top view reads a flower, not a nut.
  const petalGeo=new THREE.BufferGeometry(),pv=[];
  const petalPoints=[[0,0,0],[-.46,.23,.46],[0,.42,.60],[.46,.23,.46],[0,1,1]];
  for(const [a,b,c] of [[0,2,1],[0,3,2],[1,2,4],[2,3,4]])pv.push(...petalPoints[a],...petalPoints[b],...petalPoints[c]);
  petalGeo.setAttribute('position',new THREE.Float32BufferAttribute(pv,3));petalGeo.computeVertexNormals();
  function lotus(y,r,rise,count){for(let j=0;j<count;j++){const a=j*Math.PI*2/count;block(petals,Math.sin(a)*r*.55,y,-9+Math.cos(a)*r*.55,r*.65,rise,r*.67,a);}}
  lotus(2.8,3.1,.95,16);lotus(21.4,1.7,.65,8);lotus(35.1,1.28,.6,8);
  drum(46.25,1.15,1.15);drum(47.35,.86,1.05);drum(48.15,1.4,.55);
  lotus(48.25,1.85,2.25,8);drum(49.3,.85,1.2);
  batch(axis,oct,stone,drums,'faceted-sutra-body-sumeru-waists');
  batch(axis,G.box,timber,shafts,'octagonal-body-mullions');
  batch(axis,G.box,bronze,veinRelief,'gathered-wing-relief-and-canopy-ridges');
  batch(axis,petalGeo,roofGlaze,petals,'lotus-petal-seats-and-finial');
  batch(axis,oct,bronze,bells,'twelve-suspended-bells');
  sea.collisions.push({x:0,z:-9,r:4.6,h:53.5});
  const finial=material(0xafcec7,{emissive:0xabcfc8,emissiveIntensity:.65,roughness:.36});b.finialMaterial=finial;
  const pearl=mesh(new THREE.SphereGeometry(1,16,12),finial,axis,0,51.15,-9);pearl.scale.set(1.32,2.05,1.32);pearl.name='lotus-held-eternal-chrysalis-lamp';
  b.seal=ring(root,0,25,2.2,0xb9a575,.18,.24);b.seal.name='future-gate-seal';
  for(const z of [-4,4])for(const side of [-1,1])lantern(side*6.3,z);
  for(let i=0;i<12;i++){const a=(i+.5)*Math.PI*2/12;lantern(Math.sin(a)*53.2,Math.cos(a)*53.2);}
  for(let z=34;z<51;z+=14)for(const side of [-1,1])lantern(side*4,z);
  batch(root,G.box,altarStone,paving,'axis-and-court-paving');batch(root,G.box,stone,shoes,'column-shoes-and-lamp-bases');batch(root,G.box,timber,pillars,'colonnade-columns');batch(root,G.box,bronze,brackets,'dougong-brackets');batch(root,G.box,lamp,lamps,'architectural-lights');batch(root,G.box,bronze,caps,'stone-lamp-caps');
  // Visual enclosure stays outside the existing analytical half-width of 2.55m.
  const bridge=new THREE.Group();bridge.name='butterfly-sea-causeway';scene.add(bridge);b.causeway=bridge;
  const deck=[],posts=[],lights=[],pier=[],stonework=[],crowns=[];
  const toWorld=(r,side,y)=>[ux*r-uz*side,y,uz*r+ux*side];
  const angle=Math.atan2(ux,uz),L=sea.end-sea.start,N=Math.ceil(L/2);
  for(let i=0;i<N;i++){const r=sea.start+(i+.5)*L/N,y=butterflySeaDeck(r),next=butterflySeaDeck(r+L/N/2),prev=butterflySeaDeck(r-L/N/2),m=new THREE.Matrix4().compose(new THREE.Vector3(...toWorld(r,0,y-.25)),new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.atan2(next-prev,L/N),angle,0,'YXZ')),new THREE.Vector3(5.6,.5,L/N+.03));deck.push(m);}
  // Read the top planes of the EXISTING Float32 box instances. Their tilted
  // ends are not the old 30cm analytical cap, and do not create invisible floor.
  sea.deckSamples=deck.map(matrix=>{
    const actual=new THREE.Matrix4().fromArray(new Float32Array(matrix.elements));
    const a=new THREE.Vector3(0,.5,-.5).applyMatrix4(actual),b=new THREE.Vector3(0,.5,.5).applyMatrix4(actual);
    return {lo:a.x*ux+a.z*uz,hi:b.x*ux+b.z*uz,yLo:a.y,yHi:b.y};
  });
  for(let r=sea.start+2;r<sea.end;r+=14){
    const y=butterflySeaDeck(r);
    for(const side of [-3,3]){
      block(posts,...toWorld(r,side,y+.35),.14,.7,.14);
      block(lights,...toWorld(r,side,y+.79),.24,.18,.24);

    }
  }
  // All enclosure is instanced, non-colliding, and absent from cameraBoxes.
  // Curbs: inner edge 2.66m; posts/plinths: >=2.66m; lamps keep their old places.
  function stoneSpan(r,end,side,height,width,depth){
    const y=butterflySeaDeck(r),next=butterflySeaDeck(end),length=end-r;
    stonework.push(new THREE.Matrix4().compose(new THREE.Vector3(...toWorld((r+end)/2,side,(y+next)/2+height)),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.atan2(next-y,length),angle,0,'YXZ')),
      new THREE.Vector3(width,depth,Math.hypot(length,next-y))));
  }
  for(const sign of [-1,1]){
    for(let r=sea.start;r<sea.end;r+=1){
      const end=Math.min(r+1,sea.end);
      stoneSpan(r,end,sign*2.82,.075,.32,.15);
    }
    // 2.8m bays: lamps (every 14m) fall at bay centres, clear of the posts.
    const stops=[sea.start];for(let r=sea.start+3.4;r<sea.end-1;r+=2.8)stops.push(r);stops.push(sea.end);
    for(let i=0;i<stops.length;i++){
      const r=stops[i],y=butterflySeaDeck(r),terminal=i===0||i===stops.length-1;
      block(stonework,...toWorld(r,sign*3.3,y+.53),terminal?.46:.36,1.06,terminal?.46:.36,angle);
      block(stonework,...toWorld(r,sign*3.08,y+.095),.84,.19,.64,angle);
      block(stonework,...toWorld(r,sign*3.3,y+1.06),.50,.12,.50,angle);
      // A four-sided, flattened lotus-bud cap; no ornament above eye level.
      block(crowns,...toWorld(r,sign*3.3,y+1.20),.25,.17,.25,angle+Math.PI/4);
      if(i===stops.length-1)continue;
      const end=stops[i+1];
      for(const height of [.27,.96])stoneSpan(r,end,sign*3.3,height,.19,.16);
      for(const f of [1/3,2/3]){
        const q=THREE.MathUtils.lerp(r,end,f);
        // Leave a little air around the preserved stone lamps.
        if(Math.abs(((q-sea.start-2)%14+14)%14-7)>6.55)continue;
        block(stonework,...toWorld(q,sign*3.3,butterflySeaDeck(q)+.60),.14,.58,.14,angle);
      }
    }
  }
  batch(bridge,G.box,stone,stonework,'stone-curbs-plinths-posts-open-balustrades');
  batch(bridge,G.cone,stone,crowns,'low-lotus-post-crowns');
  // Four slender, dark supports instead of the repeated heavy pier wall.
  for(let r=sea.start+18;r<sea.end;r+=36){const h=butterflySeaDeck(r)-WORLD.WATER_Y;block(pier,...toWorld(r,0,WORLD.WATER_Y+h/2),.42,h,.42,angle);}
  batch(bridge,G.box,bridgeStone,deck,'continuous-ramped-stone-deck');batch(bridge,G.box,stone,posts,'causeway-balusters');batch(bridge,G.box,lamp,lights,'processional-lights');batch(bridge,G.box,timber,pier,'sea-piers');
  for(const {parent,geo,mat,rows,names} of batches.values()){
    const im=new THREE.InstancedMesh(geo,mat,rows.length);im.name=names.join('+');im.userData.components=names;
    rows.forEach((m,i)=>im.setMatrixAt(i,m));im.instanceMatrix.needsUpdate=true;
    // r128 tests only the unit geometry's sphere for instances: avoid false culling.
    im.frustumCulled=false;im.castShadow=false;im.receiveShadow=false;parent.add(im);
  }
}
function clipRoofGeometry(geometry,matrix,side,cut,outer){
  const names=Object.keys(geometry.attributes),out=Object.fromEntries(names.map(k=>[k,[]])),index=geometry.index,normalMatrix=new THREE.Matrix3().getNormalMatrix(matrix);
  function vertex(i){const v={};for(const k of names){const a=geometry.attributes[k];v[k]=Array.from({length:a.itemSize},(_,j)=>a.array[i*a.itemSize+j]);}const p=new THREE.Vector3(...v.position).applyMatrix4(matrix);v.position=p.toArray();if(v.normal)v.normal=new THREE.Vector3(...v.normal).applyMatrix3(normalMatrix).normalize().toArray();return v;}
  const inside=v=>outer?v.position[0]*side>=cut+.055:v.position[0]*side<=cut-.055;
  for(let i=0;i<(index?index.count:geometry.attributes.position.count);i+=3){let poly=[0,1,2].map(j=>vertex(index?index.getX(i+j):i+j)),next=[];
    for(let j=0;j<poly.length;j++){const a=poly[j],b=poly[(j+1)%poly.length],ia=inside(a),ib=inside(b);if(ia)next.push(a);if(ia!==ib){const plane=cut+(outer?.055:-.055),t=(plane-a.position[0]*side)/((b.position[0]-a.position[0])*side),v={};for(const k of names)v[k]=a[k].map((x,n)=>x+(b[k][n]-x)*t);next.push(v);}}
    for(let j=1;j+1<next.length;j++)for(const v of [next[0],next[j],next[j+1]])for(const k of names)out[k].push(...v[k]);
  }
  const result=new THREE.BufferGeometry();for(const k of names)result.setAttribute(k,new THREE.Float32BufferAttribute(out[k],geometry.attributes[k].itemSize));result.computeBoundingBox();return result;
}
function installRoofMechanism(b){
  CourtyardButterflyCrown.build(THREE,b,material);
  b.flight=CourtyardButterflyFlight.create();b.creature.position.y=b.flight.height;
  const rig=b.mechanical={target:0,progress:0,velocity:0,state:'展开',skeleton:false,locked:true,mainAngle:0,outerAngle:0,joints:[],links:[],skins:[],structureMeshes:[]};
  const gold=material(0xc4a36b,{metalness:.60,roughness:.42,emissive:0xb4863a,emissiveIntensity:.22}),steel=material(0x59666a,{metalness:.72,roughness:.38}),rodMaterial=material(0xc7c0a7,{metalness:.82,roughness:.25});
  const fixed=new THREE.Group();fixed.name='mechanical-fixed-bearings';b.creature.add(fixed);
  function cylinder(parent,name,radius,length,position,axis,mat){const o=new THREE.Mesh(new THREE.CylinderGeometry(radius,radius,1,12),mat);o.name=name;o.scale.y=length;o.position.copy(position);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),axis.clone().normalize());parent.add(o);return o;}
  function link(name,aParent,a,bParent,c){
    const barrel=cylinder(b.creature,name+'-barrel',.34,1,new THREE.Vector3(),new THREE.Vector3(0,1,0),steel),rod=cylinder(b.creature,name+'-rod',.16,1,new THREE.Vector3(),new THREE.Vector3(0,1,0),rodMaterial);
    const ends=[aParent,bParent].map((parent,i)=>{const ball=new THREE.Mesh(new THREE.SphereGeometry(.47,10,6),gold);ball.name=name+'-pin-'+i;ball.position.copy(i?c:a);parent.add(ball);return ball;});
    rig.links.push({name,aParent,a:a.clone(),bParent,b:c.clone(),barrel,rod,rest:0,ends});
  }
  const oldWings=[...b.wings];b.wings=[];
  for(const side of [-1,1]){
    const main=side<0?b.left:b.right,mainOrigin=new THREE.Vector3(side*3.5,24,1),mainAxis=new THREE.Vector3(0,-.12,1).normalize(),oldChildren=[...main.children];
    main.position.copy(mainOrigin);main.userData.axis=mainAxis;rig.joints.push({object:main,side,kind:'main'});
    for(const upper of [true,false]){
      const skin=oldWings.find(w=>w.parent===main&&w.name.includes(upper?'upper':'lower'));skin.geometry.computeBoundingBox();const extent=side<0?-skin.geometry.boundingBox.min.x:skin.geometry.boundingBox.max.x,cut=3.5+(extent-3.5)*2/3,range=roofCutRange(skin.geometry,side*cut);
      const roofY=(x,z)=>upper?9+x*.42-z*.23+2.4*Math.sin(x/48*Math.PI):7+x*.10-z*.045+1.2*Math.sin(x/32*Math.PI);
      const origin=new THREE.Vector3(side*cut,roofY(cut,1),1),axis=new THREE.Vector3(0,upper?-.23:-.045,1).normalize();
      const outer=new THREE.Group();outer.name='outer-hinge-'+(side<0?'left':'right')+'-'+(upper?'upper':'lower');outer.position.copy(origin).sub(mainOrigin);outer.userData.axis=axis;main.add(outer);rig.joints.push({object:outer,side,kind:'outer'});
      for(const outside of [false,true]){
        const geo=clipRoofGeometry(skin.geometry,new THREE.Matrix4(),side,cut,outside);geo.translate(...(outside?origin:mainOrigin).clone().negate().toArray());
        const panel=new THREE.Mesh(geo,skin.material);panel.name=skin.name+(outside?'-outer':'-inner');(outside?outer:main).add(panel);b.wings.push(panel);rig.skins.push(panel);
      }
      // Bearings lie on the actual sloping cut line. Panels and beams never span the hinge gap.
      for(const z of [THREE.MathUtils.lerp(range.min,range.max,.25),THREE.MathUtils.lerp(range.min,range.max,.75)]){
        const p=new THREE.Vector3(side*cut,roofY(cut,z)-.4,z).sub(mainOrigin);cylinder(main,outer.name+'-bearing-'+z,.55,1.3,p,axis,gold);
      }
      const outerX=cut+(extent-cut)*.45,innerX=cut-5,outerRange=roofCutRange(skin.geometry,side*outerX),innerRange=roofCutRange(skin.geometry,side*innerX),anchorZ=(Math.max(outerRange.min,innerRange.min)+Math.min(outerRange.max,innerRange.max))/2;
      const innerAnchor=new THREE.Vector3(side*innerX,(roofSurfaceAt(skin.geometry,side*innerX,anchorZ)??roofY(innerX,anchorZ))-.45,anchorZ).sub(mainOrigin);
      const outerAnchor=new THREE.Vector3(side*outerX,(roofSurfaceAt(skin.geometry,side*outerX,anchorZ)??roofY(outerX,anchorZ))-.45,anchorZ).sub(origin);
      outer.userData.cut=cut;outer.userData.extent=extent;
      link(outer.name+'-actuator',main,innerAnchor,outer,outerAnchor);
    }
    for(const z of [-2,4]){
      cylinder(fixed,'main-bearing-'+side+'-'+z,.8,2,new THREE.Vector3(side*3.5,24-.12*(z-1),z),mainAxis,gold);
      const foot=new THREE.Vector3(side*3.5,.25,z),head=new THREE.Vector3(side*3.5,24-.12*(z-1),z);
      cylinder(fixed,'fixed-hinge-tower-'+side+'-'+z,.32,head.distanceTo(foot),foot.clone().add(head).multiplyScalar(.5),head.clone().sub(foot),steel);
      const roof=oldWings.find(w=>w.parent===main&&w.name.includes(z<1?'upper':'lower')),crankEnd=new THREE.Vector3(side*7,(roofSurfaceAt(roof.geometry,side*7,z)??(z<1?13.6:8.3))-.45,z).sub(mainOrigin),crankStart=new THREE.Vector3(0,-.12*(z-1),z-1);
      cylinder(main,'rigid-main-crank-'+side+'-'+z,.38,crankEnd.distanceTo(crankStart),crankEnd.clone().add(crankStart).multiplyScalar(.5),crankEnd.clone().sub(crankStart),gold);
      link('main-actuator-'+side+'-'+z,fixed,new THREE.Vector3(side*3.5,.8,z),main,crankEnd);
    }
    for(const object of oldChildren){
      if(oldWings.includes(object)){main.remove(object);continue;}
      if(!object.isInstancedMesh){object.position.sub(mainOrigin);continue;}
      const partName=object.name,upper=partName.includes('upper');
      // Original batches contain both lobes; split each rigid rib by its own lobe and cut.
      const groups=new Map();
      for(let i=0;i<object.count;i++){
        const m=new THREE.Matrix4();object.getMatrixAt(i,m);const centre=new THREE.Vector3().setFromMatrixPosition(m),lobe=centre.z<1?'upper':'lower',cut=main.getObjectByName('outer-hinge-'+(side<0?'left':'right')+'-'+lobe).userData.cut;
        for(const outside of [false,true]){
          const geo=clipRoofGeometry(object.geometry,m,side,cut,outside);if(!geo.attributes.position.count){geo.dispose();continue;}
          const key=lobe+'-'+outside;if(!groups.has(key))groups.set(key,[]);groups.get(key).push(geo);
        }
      }
      for(const [key,parts] of groups){const [lobe,outside]=key.split('-'),outer=main.getObjectByName('outer-hinge-'+(side<0?'left':'right')+'-'+lobe),origin=outside==='true'?outer.position.clone().add(mainOrigin):mainOrigin;
        const geo=new THREE.BufferGeometry();for(const k of Object.keys(parts[0].attributes)){const arrays=parts.map(g=>g.attributes[k].array),buffer=new Float32Array(arrays.reduce((n,a)=>n+a.length,0));let at=0;for(const a of arrays){buffer.set(a,at);at+=a.length;}geo.setAttribute(k,new THREE.BufferAttribute(buffer,parts[0].attributes[k].itemSize));}geo.translate(...origin.clone().negate().toArray());geo.computeBoundingBox();parts.forEach(g=>g.dispose());
        const beam=new THREE.Mesh(geo,partName.includes('vein')?gold:object.material);beam.name='rigid-rib-'+side+'-'+key+'-'+rig.structureMeshes.length;(outside==='true'?outer:main).add(beam);rig.structureMeshes.push(beam);
      }
      main.remove(object);
    }
  }
  for(const side of [-1,1])for(const z of [-2,4])b.sea.collisions.push({x:side*3.5,z,r:.36,h:24.5});
  updateRoofMechanism(b,0);
}
function setRoofState(state){const b=landmarks[23].butterfly,rig=b.mechanical;if(!rig)return;if(!['open','half','closed'].includes(state))return;b.flight.enabled=false;rig.target={open:0,half:.65,closed:1}[state]??rig.target;rig.state={open:'展开',half:'半收',closed:'收拢'}[state]||rig.state;document.querySelectorAll('[data-roof]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.roof===state)));}
function updateRoofMechanism(b,dt){
  const rig=b.mechanical;if(!rig)return;const h=Math.min(.12,Math.max(0,dt)),omega=1.05,offset=rig.progress-rig.target,c=rig.velocity+omega*offset,e=Math.exp(-omega*h);
  rig.progress=THREE.MathUtils.clamp(rig.target+(offset+c*h)*e,0,1);rig.velocity=(rig.velocity-omega*c*h)*e;
  rig.locked=Math.abs(rig.progress-rig.target)<.0005&&Math.abs(rig.velocity)<.0005;if(rig.locked){rig.progress=rig.target;rig.velocity=0;}
  const outer=18*smooth01(rig.progress/.35),main=22*smooth01((rig.progress-.35)/.65);rig.outerAngle=outer;rig.mainAngle=main;
  for(const joint of rig.joints)joint.object.quaternion.setFromAxisAngle(joint.object.userData.axis,joint.side*THREE.MathUtils.degToRad(joint.kind==='main'?main:outer));
  b.root.updateWorldMatrix(true,true);
  for(const l of rig.links){
    const a=b.creature.worldToLocal(l.aParent.localToWorld(l.a.clone())),c=b.creature.worldToLocal(l.bParent.localToWorld(l.b.clone())),direction=c.clone().sub(a),length=direction.length();if(!l.rest)l.rest=length*.90;
    direction.normalize();const barrelLength=l.rest,rodLength=Math.max(.02,length-barrelLength);
    l.barrel.position.copy(a).addScaledVector(direction,barrelLength/2);l.barrel.scale.y=barrelLength;l.barrel.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),direction);
    l.rod.position.copy(a).addScaledVector(direction,barrelLength+rodLength/2);l.rod.scale.y=rodLength;l.rod.quaternion.copy(l.barrel.quaternion);l.length=length;
  }
  for(const skin of rig.skins)skin.visible=!rig.skeleton;
  const flightButton=$('roof-flight');if(flightButton){flightButton.setAttribute('aria-pressed',String(b.flight.enabled));flightButton.textContent=b.flight.enabled?'自动飞行 · 暂停':'继续自动飞行';}
  const controls=$('mechanical-controls');if(controls){controls.hidden=!started||worldActive()||!$('craft-controls').hidden||player.position.distanceTo(b.root.getWorldPosition(new THREE.Vector3()))>95;$('mechanical-status').textContent=b.flight.enabled?(reduced?'自动飞行 · 减少动态已静止':'自动飞行 · 悬浮振翅'):rig.state+(rig.locked?' · 已锁止':' · 机构运行中');}
}

function butterflySeaDeck(r,s=butterflySea){const t=THREE.MathUtils.clamp((r-s.start)/((s.end-s.start)*.72),0,1);return THREE.MathUtils.lerp(s.startY,s.y+.20,smooth01(t));}
function butterflySeaSurface(x,z){
  const s=butterflySea,along=x*s.ux+z*s.uz,side=-x*s.uz+z*s.ux,d=Math.hypot(x-s.x,z-s.z);
  if(d<=55.8){
    // A shallow water film between the continuous courts; deck/bridge tops agree.
    return s.y+.20;
  }
  if(Math.abs(side)<=2.55&&s.deckSamples){
    const rows=s.deckSamples,index=Math.floor((along-s.start)/(s.end-s.start)*rows.length);let top=null,before=null,after=null;
    for(let i=Math.max(0,index-1);i<=Math.min(rows.length-1,index+1);i++){
      const row=rows[i];
      if(row.hi<along&&(!before||row.hi>before.hi))before=row;
      if(row.lo>along&&(!after||row.lo<after.lo))after=row;
      if(along<row.lo||along>row.hi)continue;
      const y=row.yLo+(row.yHi-row.yLo)*(along-row.lo)/(row.hi-row.lo);top=top===null?y:Math.max(top,y);
    }
    if(top!==null)return top;
    // A human foot spans the original centimetre joints between tilted boxes.
    // Bridge those internal joints only, never extend the outer deck footprint.
    if(before&&after&&after.lo-before.hi<.05)return before.yHi+(after.yLo-before.yHi)*(along-before.hi)/(after.lo-before.hi);
  }
  return null;
}
function butterflyFlightBounds(b){
  // Conservative framing envelope for every manual/automatic joint pose and hover height.
  const r=b.mechanical,saved={progress:r.progress,target:r.target,velocity:r.velocity,height:b.creature.position.y},box=new THREE.Box3();
  b.creature.position.y=CourtyardButterflyFlight.maxHeight;
  for(let i=0;i<=20;i++){r.progress=r.target=i/20;r.velocity=0;updateRoofMechanism(b,0);box.union(butterflySeaBounds(b.creature));}
  Object.assign(r,{progress:saved.progress,target:saved.target,velocity:saved.velocity});b.creature.position.y=saved.height;updateRoofMechanism(b,0);
  box.min.y-=CourtyardButterflyFlight.maxHeight-CourtyardButterflyFlight.minHeight;
  return box.expandByScalar(.75);
}
function finishButterflySea(lm){
  const b=lm.butterfly;CourtyardButterflyContent.build(THREE,b,material);const reading=window.CourtyardReadingPanels?.attachButterfly({THREE,butterfly:b,index:23,entry:lm.entry,preview:window.CourtyardReadingCatalog?.[23]});if(reading)for(const face of reading.faces){face.userData.landmark=lm;pickables.push(face);}installRoofMechanism(b);lm.model.updateWorldMatrix(true,true);
  lm.bounds=butterflyFlightBounds(b);lm.model.userData.bounds=lm.bounds;lm.bboxHeight=lm.bounds.max.y-lm.site.groundY;lm.groundY=lm.site.groundY;
  b.wingBounds=new THREE.Box3();b.wings.forEach(w=>b.wingBounds.union(new THREE.Box3().setFromObject(w)));b.wingBounds.expandByScalar(.4);
  b.observationTargets=b.wings.map(w=>w.localToWorld(w.geometry.boundingBox.getCenter(new THREE.Vector3())));
  const g=b.root.localToWorld(b.gateLocal.clone());lm.gatePoint={x:g.x,y:lm.site.groundY+.20,z:g.z};
  lm.lod=new THREE.Group();lm.lod.visible=false;lm.group.add(lm.lod);
  for(const c of b.sea.collisions){const p=b.root.localToWorld(new THREE.Vector3(c.x,0,c.z));colliders.push({x:p.x,z:p.z,r:c.r});b.sea.cameraBoxes.push(new THREE.Box3(new THREE.Vector3(p.x-c.r,p.y,p.z-c.r),new THREE.Vector3(p.x+c.r,p.y+c.h+CourtyardButterflyFlight.maxHeight,p.z+c.r)));}
  // A planar mirror on BOTH quality tiers. Separate render scene contains no deck,
  // below-water geometry or duplicate coplanar surfaces; projective UVs keep it whole.
  b.reflectionScene=new THREE.Scene();b.reflectionClone=b.creature.clone(true);b.reflectionScene.add(b.reflectionClone);
  b.reflectionHemi=hemi.clone();b.reflectionKey=moon.clone();b.reflectionKey.castShadow=false;b.reflectionScene.add(b.reflectionHemi,b.reflectionKey);
  b.reflectionMoon=moonOrb.clone();b.reflectionMoon.castShadow=false;b.reflectionScene.add(b.reflectionMoon);
  const size=lightQuality?384:640;b.reflectionTarget=new THREE.WebGLRenderTarget(size,size);
  b.reflectionCamera=new THREE.PerspectiveCamera();b.reflectionClearColor=new THREE.Color();b.reflectionClock=1;
  b.reflectionTextureMatrix=new THREE.Matrix4();
  b.reflectionPlane=new THREE.Plane();b.reflectionClip=new THREE.Vector4();b.reflectionQ=new THREE.Vector4();
  b.pool.receiveShadow=false;b.pool.castShadow=false;
  b.pool.material=new THREE.ShaderMaterial({uniforms:{reflection:{value:b.reflectionTarget.texture},textureMatrix:{value:b.reflectionTextureMatrix},time:{value:0}},
    vertexShader:'uniform mat4 textureMatrix;varying vec4 mirrorCoord;varying vec2 p;void main(){vec4 world=modelMatrix*vec4(position,1.0);p=position.xy;mirrorCoord=textureMatrix*world;gl_Position=projectionMatrix*viewMatrix*world;}',
    fragmentShader:'uniform sampler2D reflection;uniform float time;varying vec4 mirrorCoord;varying vec2 p;void main(){vec2 uv=mirrorCoord.xy/mirrorCoord.w;uv.x+=.00015*sin(p.y*18.0+time*.4);vec4 r=texture2D(reflection,clamp(uv,0.0,1.0));float valid=step(.0001,mirrorCoord.w)*step(0.0,uv.x)*step(uv.x,1.0)*step(0.0,uv.y)*step(uv.y,1.0);gl_FragColor=vec4(mix(vec3(.024,.043,.045),r.rgb*.73,r.a*.8*valid),1.0);}',polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
}

function updateButterflySea(dt,lm){
  const b=lm.butterfly,local=b.root.worldToLocal(player.position.clone());
  // One continuous activation corridor, gate -> heart -> paired wing roots.
  const axialZ=THREE.MathUtils.clamp(local.z,-9,25),d=Math.hypot(local.x,local.z-axialZ);
  const arrival=THREE.MathUtils.lerp(1,.86,smooth01((local.z-2)/23));
  const active=started?(1-smooth01((d-8)/28))*arrival:0;
  advanceReveal(b,dt,active,false,1-Math.min(1,(skyState.sunI||0)/1.3));
  const flight=CourtyardButterflyFlight.step(b.flight,dt,reduced);
  b.creature.position.y=flight.height;
  CourtyardButterflyCrown.update(b);
  if(flight.enabled&&!reduced){b.mechanical.target=flight.target;b.mechanical.state='自动飞行';}
  // Rigid original hinges and actuator endpoints follow the floating body.
  updateRoofMechanism(b,flight.enabled&&reduced?0:dt);
  CourtyardButterflyContent.update(b,dt,player.position,reduced,elapsed);
  for(const w of b.wings){const u=w.material.userData.revealUniforms;u.uReveal.value=b.reveal;u.uTime.value=reduced?0:elapsed;u.uVisited.value=0;u.uNight.value=b.night;}
  b.lampMaterial.emissiveIntensity=.6+b.reveal*.6;b.finialMaterial.emissiveIntensity=.65+b.reveal*.48;b.seal.material.opacity=.18+b.reveal*.55;
}
function updateButterflySeaReflection(dt){
  const b=landmarks[23].butterfly;if(!b?.reflectionTarget)return;
  const activeCamera=camera;
  b.reflectionClock+=dt;if(b.reflectionClock<1/15)return;b.reflectionClock=0;
  b.root.updateWorldMatrix(true,true);b.reflectionClone.matrixAutoUpdate=false;b.reflectionClone.matrix.copy(b.creature.matrixWorld);
  b.reflectionClone.getObjectByName('roof-hinge-left').quaternion.copy(b.left.quaternion);b.reflectionClone.getObjectByName('roof-hinge-right').quaternion.copy(b.right.quaternion);
  if(b.mechanical)for(const source of [...b.mechanical.joints.map(j=>j.object),...b.mechanical.links.flatMap(l=>[l.barrel,l.rod]),...b.mechanical.skins]){const copy=b.reflectionClone.getObjectByName(source.name);if(copy){copy.position.copy(source.position);copy.quaternion.copy(source.quaternion);copy.scale.copy(source.scale);copy.visible=source.visible;}}
  const reflectedCrown=b.reflectionClone.getObjectByName('suspended-butterfly-crown');if(reflectedCrown&&b.crown)reflectedCrown.quaternion.copy(b.crown.root.quaternion);
  b.reflectionHemi.intensity=hemi.intensity;b.reflectionKey.intensity=moon.intensity;b.reflectionKey.position.copy(moon.position);
  // Keep the reflected celestial direction identical to the visible moon.
  b.reflectionMoon.position.copy(moonOrb.position).sub(camera.position).add(activeCamera.position);b.reflectionMoon.visible=moonOrb.visible;
  const rc=b.reflectionCamera,waterY=b.sea.y+.075,direction=new THREE.Vector3();activeCamera.getWorldDirection(direction);
  rc.copy(activeCamera);rc.position.y=2*waterY-activeCamera.position.y;
  const target=activeCamera.position.clone().add(direction);target.y=2*waterY-target.y;
  rc.up.copy(activeCamera.up);rc.up.y*=-1;rc.lookAt(target);rc.updateMatrixWorld(true);
  b.reflectionTextureMatrix.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(rc.projectionMatrix).multiply(rc.matrixWorldInverse);
  // Oblique near plane clips the submerged bases before they become white shards.
  // The texture projection above keeps the original XY projection (clip changes Z only).
  b.reflectionPlane.set(new THREE.Vector3(0,1,0),-waterY-.015).applyMatrix4(rc.matrixWorldInverse);
  const clip=b.reflectionClip,plane=b.reflectionPlane,projection=rc.projectionMatrix.elements,q=b.reflectionQ;
  clip.set(plane.normal.x,plane.normal.y,plane.normal.z,plane.constant);
  q.set((Math.sign(clip.x)+projection[8])/projection[0],(Math.sign(clip.y)+projection[9])/projection[5],-1,(1+projection[10])/projection[14]);
  const denominator=clip.dot(q);
  if(Math.abs(denominator)>1e-6){clip.multiplyScalar(2/denominator);projection[2]=clip.x;projection[6]=clip.y;projection[10]=clip.z+1;projection[14]=clip.w;rc.projectionMatrixInverse.copy(rc.projectionMatrix).invert();}
  b.pool.material.uniforms.time.value=elapsed;
  const old=renderer.getRenderTarget(),alpha=renderer.getClearAlpha();renderer.getClearColor(b.reflectionClearColor);
  renderer.setRenderTarget(b.reflectionTarget);renderer.setClearColor(0,0);renderer.render(b.reflectionScene,rc);renderer.setRenderTarget(old);renderer.setClearColor(b.reflectionClearColor,alpha);
}

function butterflySeaBounds(root){
  root.updateWorldMatrix(true,true);const box=new THREE.Box3();
  root.traverse(o=>{if(!o.isMesh)return;if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();
    if(o.isInstancedMesh){const matrix=new THREE.Matrix4();for(let i=0;i<o.count;i++){o.getMatrixAt(i,matrix);matrix.premultiply(o.matrixWorld);box.union(o.geometry.boundingBox.clone().applyMatrix4(matrix));}}
    else box.union(o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld));
  });return box;
}
// Normalise from world bounds, including nested GLB transforms; never assume its authored origin.
function placeMonument(glb,group,{targetHeight,tier}){
  if(tier!=='butterfly-sea'&&tier!=='threshold'){const bases=[];glb.traverse(o=>{if(o.isMesh&&/^(Base(?:\.\d+)?|Steps?)$/.test(o.name))bases.push(o);});for(const o of bases)if(o.parent)o.parent.remove(o);}
  const wrap=new THREE.Group();wrap.add(glb);group.add(wrap);group.updateWorldMatrix(true,true);
  if(tier==='butterfly-sea'){wrap.userData.tier=tier;wrap.userData.dressing=new THREE.Group();wrap.userData.bounds=butterflySeaBounds(wrap);return wrap;}
  let box=new THREE.Box3().setFromObject(wrap),h=box.max.y-box.min.y;
  if(!Number.isFinite(h)||h<=0)throw new Error('Invalid monument bounds');
  wrap.scale.multiplyScalar(targetHeight/h);group.updateWorldMatrix(true,true);box.setFromObject(wrap);
  const centre=box.getCenter(new THREE.Vector3()),base=group.getWorldPosition(new THREE.Vector3());
  // All monument parents have identity rotation/scale, so world deltas equal local metre deltas.
  wrap.position.add(new THREE.Vector3(base.x-centre.x,base.y-box.min.y,base.z-centre.z));
  wrap.updateWorldMatrix(true,true);wrap.userData.tier=tier;
  if(tier!=='threshold'){
    const materials=new Map(),scale=targetHeight/h;
    wrap.traverse(o=>{if(!o.isMesh)return;o.material=(Array.isArray(o.material)?o.material:[o.material]).map(original=>{
      if(!materials.has(original)){const m=original.clone();const glowing=m.emissive&&m.emissive.getHex()>0;
        m.color.multiplyScalar(glowing?.28:.34);if(glowing)m.emissiveIntensity=Math.min(.3,(m.emissiveIntensity||1)*.36/Math.sqrt(Math.max(1,scale)));
        m.userData.monument=true;m.userData.baseEmission=m.emissiveIntensity;materials.set(original,m);}
      return materials.get(original);
    });if(o.material.length===1)o.material=o.material[0];});
    if(['standard','major','math'].includes(tier))prepareBuildingNavigation(wrap);
    dressMonument(wrap);
  }
  return wrap;
}
function prepareBuildingNavigation(wrap){
  // Two authored box houses get actual hollow walls and open doorways, not disabled collision.
  wrap.updateWorldMatrix(true,true);
  const rooms=[];wrap.traverse(o=>{if(o.isMesh&&/^(House|Room)$/.test(o.name))rooms.push(o);});
  for(const room of rooms){
    room.geometry.computeBoundingBox();const b=room.geometry.boundingBox,d=b.getSize(new THREE.Vector3()),c=b.getCenter(new THREE.Vector3());
    const scale=room.getWorldScale(new THREE.Vector3()),wall=.22/Math.max(scale.x,scale.z),doorW=Math.min(d.x*.6,2.8/scale.x),doorH=Math.min(d.y*.85,2.6/scale.y);
    const pieces=[],add=(x,y,z,w,h,l)=>{if(w>0&&h>0&&l>0)pieces.push(new THREE.BoxGeometry(w,h,l).toNonIndexed().translate(x,y,z));};
    add(b.min.x+wall/2,c.y,c.z,wall,d.y,d.z);add(b.max.x-wall/2,c.y,c.z,wall,d.y,d.z);add(c.x,c.y,b.min.z+wall/2,d.x,d.y,wall);
    const jamb=(d.x-doorW)/2;for(const side of [-1,1])add(c.x+side*(doorW/2+jamb/2),c.y,b.max.z-wall/2,jamb,d.y,wall);
    add(c.x,b.max.y-(d.y-doorH)/2,b.max.z-wall/2,doorW,d.y-doorH,wall);
    add(c.x,b.min.y+.015/scale.y,c.z,d.x,.03/scale.y,d.z);
    const geometry=new THREE.BufferGeometry();for(const key of ['position','normal','uv']){const size=key==='uv'?2:3,arrays=pieces.map(g=>g.attributes[key].array),buffer=new Float32Array(arrays.reduce((n,a)=>n+a.length,0));let offset=0;for(const a of arrays){buffer.set(a,offset);offset+=a.length;}geometry.setAttribute(key,new THREE.BufferAttribute(buffer,size));}
    for(const g of pieces)g.dispose();room.geometry=geometry;room.userData.openRoom=true;
    wrap.traverse(o=>{if(o.isMesh&&/^Door(?:\.\d+)?$/.test(o.name))o.visible=false;});
  }
  wrap.updateWorldMatrix(true,true);const meshes=[];wrap.traverse(o=>{if(o.isMesh&&o.visible&&!o.material?.transparent&&!o.userData.dressing)meshes.push(o);});
  navigationBuildings.push({root:wrap,bounds:new THREE.Box3().setFromObject(wrap),meshes});
}
function buildTerrace(lm){
  const t=lm.site,angle=Math.atan2(t.ux,t.uz),point=(d,side=0)=>[t.x+t.ux*d-t.uz*side,t.z+t.uz*d+t.ux*side];
  // Ground-level forecourt: no raised cylinder or mandatory stair approach.
  roadSurface.addPolygon(Array.from({length:32},(_,i)=>[t.x+Math.cos(i*Math.PI/16)*t.radius,t.z+Math.sin(i*Math.PI/16)*t.radius]),{offset:.012,layer:'island-road-terraces'});
  const stairRun=t.steps*WORLD.STEP_DEPTH;
  for(let k=0;k<t.steps;k++){
    const [x,z]=point(-t.radius-stairRun+(k+.5)*WORLD.STEP_DEPTH),h=(k+1)*WORLD.STEP_HEIGHT;
    instance(G.box,M.stone,x,t.baseY+h/2,z,3,h,WORLD.STEP_DEPTH,angle);
  }
  for(let d=-t.radius-WORLD.APPROACH_LENGTH;d< -t.radius-stairRun;d+=.8){const [x,z]=point(d);pathSlab(x,z,terrainHeight(x,z)+.025,angle,3,.85);}
  for(let d=-t.radius-WORLD.APPROACH_LENGTH;d< -t.radius-stairRun;d+=6)for(const side of [-2.3,2.3]){
    const [x,z]=point(d,side);stoneLantern(x,z,terrainHeight(x,z));
    if(d< -t.radius-18){const [tx,tz]=point(d,side*1.9);humanTree(tx,tz,5+(lm.index%4));}
  }
  for(const side of [-2.25,2.25]){const [x,z]=point(-t.radius+1,side);stoneLantern(x,z,t.groundY);}
  // Human-size 2.7m threshold before the release onto the circular terrace.
  for(const side of [-1.65,1.65]){const [x,z]=point(-t.radius+1,side);instance(G.box,M.wood,x,t.groundY+1.25,z,.15,2.5,.18,angle);}
  const [gx,gz]=point(-t.radius+1);instance(G.box,M.wood,gx,t.groundY+2.6,gz,3.5,.2,.3,angle);
  lm.entryPoint={x:gx,z:gz};
}
const landmarks=[],pickables=[],colliders=[],navigationBuildings=[],architecturalRecords=[],architecturalObstacles=[];
let activeCraft=null;
function craftedNavigation(b){
 const collisionRoot=new THREE.Group();collisionRoot.name='physical-query-only';collisionRoot.visible=false;b.root.add(collisionRoot);
 const meshes=[],mat=new THREE.MeshBasicMaterial({side:THREE.DoubleSide});
 const add=box=>{const size=box.getSize(new THREE.Vector3()),center=box.getCenter(new THREE.Vector3());if(Math.min(size.x,size.y,size.z)<=0)return;const m=new THREE.Mesh(G.box,mat);m.position.copy(center);m.scale.copy(size);m.name='physical-collider';collisionRoot.add(m);meshes.push(m);};
 b.collisionBoxes.forEach(add);
 if(b.index!==99)add(new THREE.Box3(new THREE.Vector3(-b.width/2,-.025,-b.depth/2),new THREE.Vector3(b.width/2,.045,b.depth/2)));
 b.root.updateWorldMatrix(true,true);navigationBuildings.push({root:b.root,bounds:b.bounds.clone(),meshes,crafted:true});
}
function setupCraftedLandmark(lm){
 const b=CourtyardArchitecture.build({THREE,index:lm.index,title:lm.entry.title,zone:lm.entry.zone,materials:M});
 for(let i=pickables.length-1;i>=0;i--)if(pickables[i].userData.landmark===lm&&pickables[i]!==lm.name)pickables.splice(i,1);
 if(lm.fallback){lm.fallback.visible=false;lm.fallback.parent?.remove(lm.fallback);lm.fallback.userData.dressing?.parent?.remove(lm.fallback.userData.dressing);}
 b.root.rotation.y=Math.atan2(lm.site.ux,lm.site.uz);lm.group.add(b.root);
 b.readingPanels=window.CourtyardReadingPanels?.attach({THREE,building:b,index:lm.index,entry:lm.entry,preview:window.CourtyardReadingCatalog?.[lm.index]});
 CourtyardRuntime.register(THREE,b,b.root,lm.index,lm.entry.title);architecturalRecords.push(b);craftedNavigation(b);
 b.root.userData.tier='crafted-building';b.root.userData.dressing=b.detail||new THREE.Group();b.root.userData.bounds=b.bounds;
 lm.model=b.root;lm.crafted=b;lm.bounds=b.bounds;lm.targetHeight=b.height;lm.bboxHeight=b.height;lm.groundY=lm.site.groundY;
 const point=b.point(0,-b.depth/2-1.2);lm.entryPoint={x:point.x,z:point.z};lm.name.position.set(0,b.height+1.6,0);lm.name.scale.multiplyScalar(.5);lm.name.userData.baseWidth=lm.name.scale.x;
 lm.beacon.position.set(lm.site.uz*1.2,b.height+.5,-lm.site.ux*1.2);lm.marker.visible=false;lm.lightHalo.position.set(point.x-lm.entry.x,1.8,point.z-lm.entry.z);lm.lightHalo.scale.set(3.5,3.5,1);
 b.root.traverse(c=>{if(c.isMesh&&c.name!=='physical-collider'){c.userData.landmark=lm;pickables.push(c);}});
 // Flush-laid approach stones and paired bronze inlays meet the actual threshold.
 const run=Math.max(0,15-b.depth/2),angle=b.yaw;
 for(let z=-15;z< -b.depth/2;z+=.82){const q=b.point(0,z);instance(G.box,M.path,q.x,lm.site.groundY+.019,q.z,3.3,.032,.77,angle);}
 for(const side of [-1.65,1.65])for(let z=-15;z< -b.depth/2;z+=1.2){const q=b.point(side,z);instance(G.box,M.wood,q.x,lm.site.groundY+.042,q.z,.055,.018,1.04,angle);}
}
// Each building foregrounds its characteristic experience; all 78 phase actions remain available.
const CRAFT_PRIMARY_PHASES=[0,2,1,0,1,1,1,1,0,0,1,0,1,1,1,1,1,1,1,1,1,1,1,0,0,0];
function arrangeCraftActions(next,previous){
 const controls=$('craft-controls'),more=$('craft-more'),primary=$('craft-primary'),secondary=$('craft-secondary-actions');
 if(next===previous)return; // Never collapse the visitor's disclosure during animation frames.
 const ownedFocus=controls.contains(document.activeElement);
 more.open=false;
 if(!next){if(ownedFocus)$('world').focus({preventScroll:true});return;}
 const phase=CRAFT_PRIMARY_PHASES[next.index]??2;
 const buttons=[...controls.querySelectorAll('[data-craft]')].sort((a,b)=>Number(a.dataset.craft)-Number(b.dataset.craft));
 for(const button of buttons)(Number(button.dataset.craft)*2===phase?primary:secondary).appendChild(button);
 if(ownedFocus)primary.querySelector('button').focus({preventScroll:true});
}
function updateCraftControls(){
 let best=15,next=null;
 if(started&&!worldActive())for(const b of architecturalRecords){const d=Math.hypot(player.position.x-b.origin.x,player.position.z-b.origin.z);if(d<best){best=d;next=b;}}
 const previous=activeCraft;activeCraft=next;const controls=$('craft-controls');controls.hidden=!next;controls.toggleAttribute('data-content',!!next?.metadata.contentGrounded);
 arrangeCraftActions(next,previous);
 $('read-entry').hidden=!!next&&nearest?.index===next.index;
 if(next){const description=buildingActions?.describe(next.index),state=buildingActions?.inspect(next.index);$('craft-status').textContent=next.title;$('craft-status').title=next.metadata.interactionHint||next.metadata.mechanism||'建筑构件';
 const feedback=buildingActions?.feedback(next.index);if($('craft-feedback').textContent!==(feedback?.text||''))$('craft-feedback').textContent=feedback?.text||'';const pause=$('craft-pause'),reset=$('craft-reset');pause.hidden=!feedback||[3,24].includes(next.index)||!(feedback.canPause||feedback.canResume);pause.textContent=feedback?.canResume?'继续':'暂停';reset.hidden=!feedback?.canReset;
 controls.querySelectorAll('[data-craft]').forEach(el=>{const n=Number(el.dataset.craft)*2;el.setAttribute('aria-pressed',String(state?state.phase===n:Number(el.dataset.craft)===next.targetOpen));el.textContent=description?.labels?.[n]||next.metadata.shortPhaseLabels?.[n]||next.metadata.phaseLabels?.[n]||['收合','半开','开启'][n];el.title=description?.actions?.[n]?.description||next.metadata.phaseLabels?.[n]||el.textContent;});}
}
document.querySelectorAll('[data-craft]').forEach(el=>el.onclick=()=>{if(activeCraft)applyBuildingAction(activeCraft,Math.round(Number(el.dataset.craft)*2));});
$('craft-pause').onclick=()=>{if(!activeCraft)return;const f=buildingActions.feedback(activeCraft.index);const result=f.canResume?buildingActions.resume(activeCraft):buildingActions.pause(activeCraft);if(result?.ok)gardenWeather?.invalidateShelter();updateCraftControls();};
$('craft-reset').onclick=()=>{if(!activeCraft)return;const result=buildingActions.reset(activeCraft);if(result?.ok){gardenWeather?.invalidateShelter();$('craft-primary').querySelector('button')?.focus({preventScroll:true});}updateCraftControls();};

LINKS.forEach((entry,index)=>{
  const group=new THREE.Group();group.position.set(entry.x,terraceSites[index].groundY,entry.z);scene.add(group);
  const tint=ZONES[entry.zone].color;const glow=material(0xc9a672,{emissive:0xffbf72,emissiveIntensity:2.3});
  disc(group,0,0,15,M.shadow);
  let height=3.1;const zproc=[];
  if(index===23){
    // The sea palace is built directly; no gallery slab or generic monument placeholder.
  }else if(entry.zone===0){
    height=3.4;zproc.push(mesh(G.box,M.ivory,group,0,1.2,0,2.15,2,1.65));
    const zroof=mesh(G.cone,index%3===0?M.red:M.roof,group,0,2.65,0,1.9,1.15,1.6);zroof.rotation.y=Math.PI/4;zproc.push(zroof);
    zproc.push(mesh(G.box,M.wood,group,-.4,.78,.84,.48,1.35,.05));
    zproc.push(mesh(G.box,glow,group,.54,1.37,.85,.62,.7,.06));
    zproc.push(mesh(G.box,M.wood,group,.54,1.37,.91,.045,.75,.06));
    zproc.push(mesh(G.box,M.wood,group,.54,1.37,.91,.66,.04,.06));
    zproc.push(mesh(G.box,M.stone,group,0,.19,1.4,1.2,.18,.55));
  }else if(entry.zone===1){
    height=3.8;zproc.push(mesh(G.cylinder,M.stone,group,0,.35,0,.85,.4,.85));
    zproc.push(mesh(G.box,M.ivory,group,0,1.5,0,.62,2.4,.62));
    zproc.push(mesh(G.box,glow,group,0,2.7,0,1.04,1.1,1.04));
    for(const x of [-.56,.56])for(const z of [-.56,.56])zproc.push(mesh(G.box,M.wood,group,x,2.7,z,.09,1.2,.09));
    zproc.push(mesh(G.box,M.roof,group,0,3.33,0,1.5,.2,1.5));
    const zroof=mesh(G.cone,M.roof,group,0,3.6,0,.95,.45,.95);zroof.rotation.y=Math.PI/4;zproc.push(zroof);
  }else if(entry.zone===2){
    height=3.1+(index%3)*.22;const zslab=mesh(G.box,M.ivory,group,0,height/2-.1,0,1.55,height-.4,.7);zslab.rotation.z=(index%2?1:-1)*.035;zproc.push(zslab);
    zproc.push(mesh(G.box,glow,group,-.56,height/2,.38,.07,height-.9,.04));
    for(let j=0;j<3;j++)zproc.push(mesh(G.box,M.stone,group,.08,1+j*.35,.4,.72-j*.13,.035,.02));
    zproc.push(mesh(G.box,M.red,group,.4,.55,.41,.23,.25,.025));
    zproc.push(mesh(G.box,M.stone,group,0,.28,0,2.1,.3,1.3));
  }else{
    height=4;for(const x of [-1,1])zproc.push(mesh(G.box,M.ivory,group,x,1.75,0,.5,3.2,.65));
    zproc.push(mesh(G.box,M.ivory,group,0,3.4,0,2.8,.4,.8));
    zproc.push(mesh(G.box,M.roof,group,0,3.7,0,3.2,.22,1.15));
    zproc.push(mesh(G.cylinder,glow,group,0,2.5,0,.4,.8,.4));
    zproc.push(mesh(G.box,M.wood,group,0,3,0,.05,.4,.05));
  }
  const lightHalo=halo(group,0,entry.zone===1?2.8:1.6,.5,3,.28);
  const marker=ring(group,0,0,1.85,tint,.2);
  const name=label(entry.title);name.position.set(0,height+.8,0);group.add(name);
  const beacon=new THREE.Group();beacon.position.set(0,height+.15,0);group.add(beacon);beacon.visible=false;
  mesh(G.cylinder,M.wood,beacon,0,0,0,.07,.27,.07);
  mesh(G.sphere,M.glow,beacon,0,.2,0,.11,.16,.11);halo(beacon,0,.2,0,1.35,.4);
  // An emissive miniature lantern avoids adding 26 expensive PointLights.
  const targetHeight=({7:54,9:60,10:56,23:50,24:48})[index]||[32,36,30,30,30,38,34,36,36,36,36,30,42,30,30,30,32,30,34,36,30,34,34,36,36,32][index]||34;
  const lm={entry,group,name,glow,lightHalo,marker,beacon,index,zproc,activation:0,site:terraceSites[index],targetHeight};landmarks.push(lm);
  if(index!==23){
    const fallback=new THREE.Group();zproc.forEach(m=>fallback.add(m));
    lm.fallback=placeMonument(fallback,group,{targetHeight,tier:'fallback'});
    lm.fallbackBox=lm.fallback.userData.bounds;lm.bounds=lm.fallbackBox;
  }
  lm.bboxHeight=targetHeight;lm.groundY=lm.site.groundY;
  name.position.set(-lm.site.ux*2,targetHeight+5,-lm.site.uz*2);name.scale.multiplyScalar(3);name.userData.baseWidth=name.scale.x;
  beacon.position.set(lm.site.uz*2,targetHeight+1,-lm.site.ux*2);beacon.scale.setScalar(1.5);lightHalo.position.y=targetHeight*.65;lightHalo.scale.set(12,12,1);
  marker.scale.set(15,15,1);
  buildTerrace(lm);
  group.traverse(child=>{if(child.isMesh){child.userData.landmark=lm;pickables.push(child);}});
  name.userData.landmark=lm;pickables.push(name);

});

// ===== Batch 5: Konigsberg seven-bridge archipelago (Euler 1736). Main island + 3 math isles = 4 land masses, degrees (5,3,3,3): no Euler trail until the 8th bridge. =====
MATH_ISLES.forEach(is=>{
  mesh(new THREE.CylinderGeometry(is.r+1.2,is.r,1.2,56),M.ground,scene,is.x,-.6,is.z);
  const rim=mesh(new THREE.CylinderGeometry(is.r+1.3,is.r+1.05,.3,56),M.edge,scene,is.x,-.16,is.z);rim.castShadow=false;
  const s=label(is.name+' · '+is.note);is.label=s;s.position.set(is.x,is.key==='K'?70:42,is.z);s.scale.multiplyScalar(3);s.material.opacity=.55;scene.add(s);
  const len=Math.hypot(is.x,is.z),site={index:26+MATH_ISLES.indexOf(is),x:is.x,z:is.z,ux:is.x/len,uz:is.z/len,radius:15,steps:0,rise:0,baseY:0,groundY:0};
  is.site=site;terraceSites.push(site);buildTerrace({site,index:site.index});
});
// Continuous metre-scale decks, shared by the renderer and surfaceHeight().
function bridgeDeckY(x,L,rise){return .04+rise*Math.cos(Math.max(-1,Math.min(1,x/(L/2)))*Math.PI/2);}
function buildBridge(b){
  const g=new THREE.Group();scene.add(g);
  const dx=b.x2-b.x1,dz=b.z2-b.z1,len=Math.hypot(dx,dz),ang=-Math.atan2(dz,dx),L=len+2;
  b.length=L;b.rise=.18;b.halfWidth=2.2;
  g.position.set((b.x1+b.x2)/2,0,(b.z1+b.z2)/2);g.rotation.y=ang;
  const geo=new THREE.PlaneGeometry(L,4.4,Math.ceil(L/.5),1);geo.rotateX(-Math.PI/2);
  const pos=geo.attributes.position;for(let i=0;i<pos.count;i++)pos.setY(i,bridgeDeckY(pos.getX(i),L,b.rise));geo.computeVertexNormals();
  b.deckSamples=Array.from({length:Math.ceil(L/.5)+1},(_,i)=>({x:pos.getX(i),y:pos.getY(i)}));
  // Road 3a transverse Canvas joints, now in each bridge's own UV space.
  // Material-only paving sits exactly on the old sampled arch (zero height offset).
  const canvas=document.createElement('canvas');canvas.width=2048;canvas.height=256;
  const ctx=canvas.getContext('2d');let seed=819+b.id*3103;
  const noise=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
  ctx.fillStyle='#56605a';ctx.fillRect(0,0,2048,256);
  for(let x=0;x<L;){const end=Math.min(L,x+1.05+noise()*.25),v=233+Math.floor(noise()*12);
    ctx.fillStyle=`rgb(${v},${v+1},${v})`;ctx.fillRect((x+.025)/L*2048,0,Math.max(0,end-x-.05)/L*2048,256);x=end;}
  ctx.fillStyle='rgba(45,55,52,.55)';for(const x of [.32,.52,L-.52,L-.32])ctx.fillRect(x/L*2048,0,.04/L*2048,256);
  const texture=new THREE.CanvasTexture(canvas);texture.encoding=THREE.sRGBEncoding;texture.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());
  const paving=islandRoads.stone.clone();paving.map=texture;mesh(geo,paving,g,0,0,0).name='bridge-transverse-stone-deck';
  // Same wangzhu / xunzhang / intermediate posts / ground sill as the causeway.
  // Innermost edge >= 2.21m, beyond BOTH walking half-width 2.1 and deck half-width 2.2.
  const records=[[],[]],colors=[[],[]],mats=[material(b.id===7?0x777d6b:0x92998f,{roughness:.93}),M.glow];
  function block(x,y,z,w,h,d,rz=0,ry=0,light=false){
    const i=light?1:0;records[i].push(new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(0,ry,rz)),new THREE.Vector3(w,h,d)));
    const v=.96+noise()*.07;colors[i].push(new THREE.Color().setRGB(v,v,v));
  }
  function span(x,end,z,height,width,depth){const y=bridgeDeckY(x,L,b.rise),next=bridgeDeckY(end,L,b.rise);block((x+end)/2,(y+next)/2+height,z,Math.hypot(end-x,next-y)-.012,depth,width,Math.atan2(next-y,end-x));}
  const bays=Math.ceil(L/2.8),step=L/bays;
  for(const sign of [-1,1]){
    for(let x=-L/2;x<L/2;x+=1)span(x,Math.min(x+1,L/2),sign*2.36,.075,.30,.15);
    for(let i=0;i<=bays;i++){
      const x=-L/2+i*step,y=bridgeDeckY(x,L,b.rise),terminal=i===0||i===bays,z=sign*2.65;
      block(x,y+.085,z,terminal?.62:.46,.17,.58);
      block(x,y+.49,z,terminal?.36:.28,.98,terminal?.36:.28);
      block(x,y+1.00,z,.44,.10,.44);
      block(x,y+1.10,z,.23,.12,.23,0,Math.PI/4);
      // Small stepped drum silhouette at the end; the entire foot stays outside 2.2m.
      if(terminal){block(x,y+.29,z,.54,.28,.50);block(x,y+.47,z,.42,.10,.42);}
      if(i===bays)continue;const end=x+step;
      for(const h of [.26,.89])span(x,end,z,h,.15,.13);
      for(const f of [1/3,2/3]){const q=x+step*f;block(q,bridgeDeckY(q,L,b.rise)+.56,z,.12,.54,.12);}
    }
    // Warm light cadence is retained without putting luminous caps on every post.
    for(let x=-L/2+step/2;x<L/2;x+=step*3)block(x,bridgeDeckY(x,L,b.rise)+.95,sign*2.65,.16,.10,.18,0,0,true);
  }
  records.forEach((rows,i)=>{const im=new THREE.InstancedMesh(G.box,mats[i],rows.length);im.name=i?'bridge-warm-markers':'bridge-posts-sills-open-balustrade';rows.forEach((m,n)=>{im.setMatrixAt(n,m);if(i===0)im.setColorAt(n,colors[i][n]);});im.instanceMatrix.needsUpdate=true;if(im.instanceColor)im.instanceColor.needsUpdate=true;im.frustumCulled=false;im.receiveShadow=true;g.add(im);});
  g.visible=!b.bonus;b.mesh=g;return g;
}

BRIDGES.forEach(buildBridge);
BRIDGES.forEach(bridge=>bridge.mesh.add(CourtyardInfrastructure.embellishBridge({THREE,bridge})));
islandRoads.build();

function onBridgeSeg(x,z,b,half){
  const dx=b.x2-b.x1,dz=b.z2-b.z1,l2=dx*dx+dz*dz;let t=((x-b.x1)*dx+(z-b.z1)*dz)/l2;t=Math.max(0,Math.min(1,t));
  return Math.hypot(x-(b.x1+dx*t),z-(b.z1+dz*t))<half;
}
function walkable(x,z){
  if(butterflySea&&butterflySeaSurface(x,z)!==null)return true;
  if(Math.hypot(x,z)<=MAINLAND.r)return true;
  for(const b of BRIDGES){if(b.bonus&&!bridge8Open)continue;if(onBridgeSeg(x,z,b,b.halfWidth-.1))return true;}
  for(const is of MATH_ISLES){if(Math.hypot(x-is.x,z-is.z)<=is.r)return true;}
  return false;
}
function bridgeSurfaceHeight(x,z,b,half=b.halfWidth){
  const dx=b.x2-b.x1,dz=b.z2-b.z1,len=Math.hypot(dx,dz),rx=x-(b.x1+b.x2)/2,rz=z-(b.z1+b.z2)/2;
  const along=(rx*dx+rz*dz)/len,side=(-rx*dz+rz*dx)/len,samples=b.deckSamples;
  // Match the rendered RECTANGLE, not the old capsule around bridge endpoints.
  if(!samples||along<samples[0].x||along>samples[samples.length-1].x||Math.abs(side)>half)return null;
  const f=(along-samples[0].x)/(samples[samples.length-1].x-samples[0].x)*(samples.length-1),i=Math.min(samples.length-2,Math.floor(f)),a=samples[i],q=samples[i+1];
  return a.y+(q.y-a.y)*(along-a.x)/(q.x-a.x);
}
function surfaceHeight(x,z){
  if(butterflySea){const y=butterflySeaSurface(x,z);if(y!==null)return y;}
  // Follow visible terrain/paving, not the first overlapping flat terrace.
  // The former circle override caused a 1.05m phantom drop on the east spine.
  const ground=Math.hypot(x,z)>WORLD.ISLAND_RADIUS?0:renderedTerrainHeight(x,z),road=roadSurface.roadHeightAt(x,z);
  let y=road===null?ground:Math.max(ground,road);
  for(const b of BRIDGES){if(b.bonus&&!bridge8Open)continue;const deck=bridgeSurfaceHeight(x,z,b);if(deck!==null)y=Math.max(y,deck);}
  return y;
}

const mathMonuments=[];
MATH_ISLES.forEach((is,i)=>{
  const group=new THREE.Group();group.position.set(is.x,is.site.groundY,is.z);scene.add(group);
  const b=CourtyardInfrastructure.buildMath({THREE,index:i,materials:M});b.root.rotation.y=Math.atan2(is.site.ux,is.site.uz);group.add(b.root);
  CourtyardRuntime.register(THREE,b,b.root,26+i,is.name);architecturalRecords.push(b);craftedNavigation(b);
  const record={index:26+i,title:is.name,site:is.site,name:is.label,group,model:b.root,crafted:b,bounds:b.bounds,bboxHeight:b.height,groundY:is.site.groundY,platformY:is.site.groundY,x:is.x,z:is.z};mathMonuments.push(record);
  is.label.position.y=is.site.groundY+b.height+2.3;
});

// Seven-bridge challenge: cross each bridge exactly once. Euler 1736: 4 odd vertices make it impossible.
const bridgesWalked=new Set();let currentBridge=0,toastTimer=0;
function bridgeToast(text){const el=$('bridge-toast');el.textContent=text;el.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),2600);}
function updateBridgeCount(){const el=$('bridge-count');el.textContent=bridgesWalked.size>=7?'七桥 7/7':'七桥 '+bridgesWalked.size+'/7';if(bridgesWalked.size>=7)el.classList.add('done');}
function showEuler(){$('euler-text').textContent='七桥走遍，重逢难免。欧拉 1736 年证明：四块陆地皆奇点，每桥恰走一次的路线并不存在——图论由此而生。';$('euler-card').hidden=false;}
$('euler-action').onclick=()=>{bridge8Open=true;BRIDGES[7].mesh.visible=true;$('euler-text').textContent='新桥落成（柯尼斯堡后来真的这样做了）：奇点只剩两个——从任意奇点出发，八桥可以一笔画。';$('euler-action').hidden=true;bridgeToast('新桥落成 · 八桥可一笔画');};
function bridgeTick(){
  const bb=BRIDGES.find(b=>(!b.bonus||bridge8Open)&&onBridgeSeg(player.position.x,player.position.z,b,b.halfWidth-.1));
  const bid=bb?bb.id:0;
  if(bid&&bid!==currentBridge){
    if(!bridgesWalked.has(bid)){
      bridgesWalked.add(bid);if(!bb.bonus){updateBridgeCount();bridgeToast('渡 '+bb.name+' · 七桥 '+bridgesWalked.size+'/7');if(bridgesWalked.size>=7)showEuler();}
      else bridgeToast('渡 '+bb.name);
    }else if(!bb.bonus)bridgeToast(bb.name+' · 此桥已渡');
  }
  currentBridge=bid;
}
// The visitor: a little paper-coloured figure carrying a warm, faceted lantern.
const player=new THREE.Group();player.position.set(0,0,3);scene.add(player);
const body=new THREE.Group();player.add(body);
glbVisitorProc.push(mesh(G.cylinder,M.red,body,0,.78,0,.34,.8,.3));
glbVisitorProc.push(mesh(G.sphere,M.ivory,body,0,1.48,0,.29,.32,.28));
glbVisitorProc.push(mesh(G.cylinder,M.dark,body,0,1.69,0,.35,.1,.34));
let legL=mesh(G.box,M.dark,body,-.15,.22,0,.16,.46,.19),legR=mesh(G.box,M.dark,body,.15,.22,0,.16,.46,.19);
glbVisitorProc.push(legL,legR);
const arm=mesh(G.box,M.ivory,body,.43,.93,0,.48,.15,.15);arm.rotation.z=-.2;glbVisitorProc.push(arm);
const lanternSwing=new THREE.Group();lanternSwing.position.set(.69,1.1,0);body.add(lanternSwing);
glbVisitorProc.push(mesh(G.box,M.wood,lanternSwing,0,-.25,0,.025,.55,.025));
glbVisitorProc.push(mesh(G.cylinder,M.glow,lanternSwing,0,-.55,0,.18,.33,.18));
halo(lanternSwing,0,-.55,0,2.1,.44);
// A tiny exposed wick supplies HDR bloom while the paper lantern retains its ribs.
mesh(G.sphere,new THREE.MeshBasicMaterial({color:new THREE.Color(6,3.5,1.2)}),lanternSwing,0,-.38,.17,.035,.055,.035);
const playerLight=new THREE.PointLight(0xf0bd7e,1.25,6,2);playerLight.position.set(0,-.4,0);lanternSwing.add(playerLight);
disc(player,0,0,.65,M.shadow);
ring(player,0,0,.85,0xe8e2d5,.15);
// The jointed lantern-bearer (assets/visitor-rig.js). The lantern, its light and halo hang from the right hand
// through a holder that cancels the arm's rotation, so it stays plumb while the arm moves.
const visitorRig=window.CourtyardVisitorRig?CourtyardVisitorRig.build(THREE,body):null;
const visitorQ=new THREE.Quaternion(),visitorQ2=new THREE.Quaternion();
if(visitorRig){glbVisitorProc.forEach(m=>m.visible=false);legL=visitorRig.legL;legR=visitorRig.legR;
  { // paper lantern on a short pole; the existing wick, halo and point light already sit inside it
    const pole=new THREE.Mesh(new THREE.CylinderGeometry(.014,.014,.36,6),M.wood);pole.position.y=-.18;lanternSwing.add(pole);
    const prof=[[.0,-.355],[.05,-.37],[.13,-.41],[.17,-.49],[.175,-.56],[.16,-.64],[.11,-.7],[.05,-.725],[.0,-.725]].map(q=>new THREE.Vector2(q[0],q[1]));
    lanternSwing.add(new THREE.Mesh(new THREE.LatheGeometry(prof,12),M.glow));
    for(const [y,r] of [[-.43,.148],[-.555,.177],[-.67,.142]]){const rib=new THREE.Mesh(new THREE.TorusGeometry(r,.007,4,16),M.wood);rib.rotation.x=Math.PI/2;rib.position.y=y;lanternSwing.add(rib);}
    const cap=new THREE.Mesh(new THREE.CylinderGeometry(.06,.07,.035,10),M.wood);cap.position.y=-.36;lanternSwing.add(cap);
    const foot=cap.clone();foot.position.y=-.73;lanternSwing.add(foot);
    const tassel=new THREE.Mesh(new THREE.ConeGeometry(.022,.09,6),M.red);tassel.position.y=-.79;tassel.rotation.x=Math.PI;lanternSwing.add(tassel);}
  const holder=new THREE.Group();holder.name='lantern-holder';visitorRig.handR.add(holder);holder.add(lanternSwing);lanternSwing.position.set(0,.02,0);visitorRig.holder=holder;
  body.userData.rig=visitorRig;
  body.userData.plumb=()=>{body.updateMatrixWorld(true);visitorRig.handR.getWorldQuaternion(visitorQ).invert();body.getWorldQuaternion(visitorQ2);holder.quaternion.copy(visitorQ.multiply(visitorQ2));};}
// Own the visitor's materials: GLB/procedural meshes otherwise share M with scenery.
// Keep mesh visibility (including replaced placeholders), lights and ground marks intact.
const avatarMeshes=new WeakSet(),avatarMaterials=[],avatarReadingMeshes=[],avatarReadingPanels=[];
let avatarFade=1,avatarHidden=false,avatarReadingHold=0;
function prepareAvatarFade(){
  body.traverse(o=>{
    if(!o.isMesh||avatarMeshes.has(o))return;
    avatarMeshes.add(o);avatarReadingMeshes.push(o);
    const clone=source=>{const material=source.clone();avatarMaterials.push({material,opacity:source.opacity,
      transparent:source.transparent,depthWrite:source.depthWrite,visible:source.visible});return material;};
    o.material=Array.isArray(o.material)?o.material.map(clone):clone(o.material);
  });
}
// A nearby, visible inscription can be hidden by the visitor even with the
// full camera boom. Trace its physical face through the actual avatar meshes;
// keep the writing on its wall/rest and leave every camera input untouched.
const inscriptionRay=new THREE.Raycaster(),inscriptionPoint=new THREE.Vector3(),inscriptionProjected=new THREE.Vector3(),
  inscriptionCenter=new THREE.Vector3(),inscriptionNormal=new THREE.Vector3(),inscriptionDirection=new THREE.Vector3();
const inscriptionSamples=[.18,.5,.82],inscriptionMeshes=[],inscriptionObstacles=[],inscriptionHits=[];
function visibleInScene(object){for(let p=object;p;p=p.parent)if(!p.visible)return false;return true;}
function avatarBlocksInscription(){
  camera.updateMatrixWorld(true);let prepared=false;
  for(const panel of avatarReadingPanels){
      const face=panel.face;
      if(!face.material.map||!face.material.visible||!visibleInScene(face))continue;
      face.updateWorldMatrix(true,false);inscriptionCenter.setFromMatrixPosition(face.matrixWorld);
      if(Math.hypot(inscriptionCenter.x-player.position.x,inscriptionCenter.z-player.position.z)>3.2)continue;
      inscriptionNormal.set(0,0,1).transformDirection(face.matrixWorld);
      if(inscriptionDirection.copy(camera.position).sub(inscriptionCenter).dot(inscriptionNormal)<=.03)continue;
      if(!prepared){
        inscriptionMeshes.length=0;
        for(const mesh of avatarReadingMeshes)if(visibleInScene(mesh))inscriptionMeshes.push(mesh);
        if(!inscriptionMeshes.length)return false;
        body.updateWorldMatrix(true,true);prepared=true;
      }
      const box=face.geometry.boundingBox;
      // Nine inset samples cover the text body on both sloped and vertical faces.
      // Material visibility is deliberately ignored for avatar rays: our fade
      // must not switch its own detection off or reveal replaced placeholders.
      for(const x of inscriptionSamples)for(const y of inscriptionSamples){
        inscriptionPoint.set(THREE.MathUtils.lerp(box.min.x,box.max.x,x),THREE.MathUtils.lerp(box.min.y,box.max.y,y),box.max.z).applyMatrix4(face.matrixWorld);
        inscriptionProjected.copy(inscriptionPoint).project(camera);
        if(Math.abs(inscriptionProjected.x)>.98||Math.abs(inscriptionProjected.y)>.98||inscriptionProjected.z< -1||inscriptionProjected.z>1)continue;
        inscriptionDirection.copy(inscriptionPoint).sub(camera.position);
        inscriptionRay.far=inscriptionDirection.length()-.025;inscriptionRay.near=camera.near;
        inscriptionRay.set(camera.position,inscriptionDirection.normalize());inscriptionHits.length=0;
        if(!inscriptionRay.intersectObjects(inscriptionMeshes,false,inscriptionHits).length)continue;
        // A wall or furnishing in front of the text is not an avatar problem.
        inscriptionObstacles.length=0;
        for(const obstacle of panel.obstacles)if(obstacle!==face&&visibleInScene(obstacle))inscriptionObstacles.push(obstacle);
        inscriptionHits.length=0;
        if(inscriptionRay.intersectObjects(inscriptionObstacles,false,inscriptionHits).length)continue;
        return true;
      }
  }
  return false;
}
function updateAvatarFade(dt,distance,readingBlocked=false){
  if(distance<2.4)avatarHidden=true;else if(distance>2.8)avatarHidden=false;
  avatarReadingHold=readingBlocked ? .18 : reduced ? 0 : Math.max(0,avatarReadingHold-dt);
  const hide=avatarHidden||avatarReadingHold>0;
  avatarFade=reduced?(hide?0:1):THREE.MathUtils.clamp(avatarFade+(hide?-1:1)*dt/.15,0,1);
  const opacity=avatarFade*avatarFade*(3-2*avatarFade);
  for(const entry of avatarMaterials){
    const m=entry.material,transparent=entry.transparent||avatarFade<1;
    if(m.transparent!==transparent){m.transparent=transparent;m.needsUpdate=true;}
    m.opacity=entry.opacity*opacity;m.depthWrite=entry.depthWrite&&avatarFade===1;
    m.visible=entry.visible&&avatarFade>0;
  }
}
prepareAvatarFade();
// ===== GLB 精建模型:加载成功即替换占位基元,失败则静默保留程序化版本 =====
const gltfLoader=new THREE.GLTFLoader();
function glbRefine(root,glowOverride){
  root.traverse(o=>{if(o.isMesh){
    const base=(o.material&&o.material.name||'').replace(/\.\d+$/,'');
    o.material=(base==='glow'&&glowOverride)?glowOverride:(M[base]||M.stone);
    o.castShadow=true;o.receiveShadow=true;
  }});
  return root;
}
const modelLoads={loaded:[],failed:[]};
function glbLoad(url){return new Promise((resolve,reject)=>gltfLoader.load(url,g=>{modelLoads.loaded.push(url);resolve(g.scene);},undefined,e=>{modelLoads.failed.push(url);reject(e);}));}
const sceneryBounds=[];
function instancePrototype(proto,placements,heightOf,refine=glbRefine,cameraObstacle=false){
  const root=refine(proto.clone(true));root.updateWorldMatrix(true,true);
  const box=new THREE.Box3().setFromObject(root),size=box.getSize(new THREE.Vector3()),center=box.getCenter(new THREE.Vector3());
  const byGeometry=new Map();
  root.traverse(o=>{if(!o.isMesh)return;const key=o.geometry.uuid+o.material.uuid;if(!byGeometry.has(key))byGeometry.set(key,{geo:o.geometry,mat:o.material,parts:[]});byGeometry.get(key).parts.push(o.matrixWorld.clone());});
  for(const b of byGeometry.values()){
    const im=new THREE.InstancedMesh(b.geo,b.mat,placements.length*b.parts.length);let n=0;
    for(const p of placements){const k=heightOf(p)/size.y,base=new THREE.Matrix4().makeTranslation(p.x,p.y,p.z);
      base.multiply(new THREE.Matrix4().makeRotationY(p.rot||0)).multiply(new THREE.Matrix4().makeScale(k,k,k)).multiply(new THREE.Matrix4().makeTranslation(-center.x,-box.min.y,-center.z));
      for(const part of b.parts)im.setMatrixAt(n++,new THREE.Matrix4().multiplyMatrices(base,part));
    }
    im.castShadow=true;im.receiveShadow=true;scene.add(im);
    if(cameraObstacle){b.geo.computeBoundingBox();for(let i=0;i<im.count;i++){const m=new THREE.Matrix4();im.getMatrixAt(i,m);sceneryBounds.push(b.geo.boundingBox.clone().applyMatrix4(m));}}
  }
}
function glbPlace(proto,parent,x,y,z,s,rotY,glowOverride){
  const wrap=new THREE.Group();wrap.position.set(x,y,z);wrap.scale.setScalar(s);if(rotY)wrap.rotation.y=rotY;
  wrap.add(glbRefine(proto.clone(true),glowOverride));(parent||scene).add(wrap);return wrap;
}
glbLoad('assets/models/Tree.glb').then(g=>instancePrototype(g,glbTrees,p=>p.h,glbRefine,true)).catch(e=>{
  glbTrees.forEach(p=>{instance(G.cylinder,M.wood,p.x,p.y+p.h*.25,p.z,.18,p.h*.5,.18);instance(G.sphere,M.leaf,p.x,p.y+p.h*.7,p.z,p.h*.26,p.h*.3,p.h*.26);});flushInstances();console.warn('Tree fallback',e);
});
glbLoad('assets/models/SteppingStone.glb').then(g=>{
  const stones=[];for(let i=0;i<8;i++)stones.push({x:4+i*.8,y:terrainHeight(4+i*.8,7),z:7});instancePrototype(g,stones,()=>.12);
}).catch(e=>console.warn('SteppingStone.glb 未加载',e));
{
  toriiFallback.visible=false;
  const b=CourtyardInfrastructure.buildTorii({THREE,materials:M});b.root.position.set(0,terrainHeight(0,WORLD.TORII_Z),WORLD.TORII_Z);garden.add(b.root);
  CourtyardRuntime.register(THREE,b,b.root,99,'庭门');architecturalObstacles.push(b);craftedNavigation(b);
}
// Distance falloff applies in world metres to both instanced fire rooms and small wicks.
function pathLightMaterial(intensity){
  const mat=material(0x634521,{emissive:0xffb45b,emissiveIntensity:intensity});
  mat.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec3 vLampWorld;\n'+shader.vertexShader;
    shader.vertexShader=shader.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
      vec4 lampP=vec4(transformed,1.0);
      #ifdef USE_INSTANCING
      lampP=instanceMatrix*lampP;
      #endif
      vLampWorld=(modelMatrix*lampP).xyz;`);
    shader.fragmentShader='varying vec3 vLampWorld;\n'+shader.fragmentShader;
    shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n totalEmissiveRadiance*=mix(.18,1.0,exp(-distance(cameraPosition,vLampWorld)/38.0));');
  };return mat;
}
const pathRoom=pathLightMaterial(.24),pathWick=pathLightMaterial(2.9);
BRIDGES.forEach(b=>b.mesh.traverse(o=>{if(o.isInstancedMesh&&o.material===M.glow)o.material=pathRoom;}));
function lanternPrototype(g){
  const root=glbRefine(g,pathRoom),fire=root.getObjectByName('FireGlow');
  if(fire){for(const axis of ['x','z'])for(const sign of [-1,1]){const wick=fire.clone();wick.material=pathWick;wick.scale.multiply(new THREE.Vector3(.12,.32,.12));wick.position[axis]+=sign*.25;fire.parent.add(wick);}}
  return root;
}
glbLoad('assets/models/StoneLantern.glb').then(g=>instancePrototype(g,glbRingLanterns,()=>WORLD.LANTERN_HEIGHT,lanternPrototype)).catch(e=>{
  glbRingLanterns.forEach(p=>{instance(G.cylinder,M.stone,p.x,p.y+.8,p.z,.14,1.6,.14);instance(G.box,pathRoom,p.x,p.y+1.9,p.z,.4,.6,.4);instance(G.box,pathWick,p.x,p.y+1.9,p.z,.06,.25,.41);instance(G.cone,M.roof,p.x,p.y+2.3,p.z,.5,.2,.5);});flushInstances();console.warn('StoneLantern fallback',e);
});
flushInstances();

if(visitorRig)setTimeout(()=>{prepareAvatarFade();updateAvatarFade(0,cameraState.effectiveDistance);},0);else glbLoad('assets/models/Visitor.glb').then(g=>{
  const proto=g.getObjectByName('Visitor')||g;
  const wrap=glbPlace(proto,body,0,0,0,1,0);
  glbVisitorProc.forEach(m=>m.visible=false);
  const nl=wrap.getObjectByName('LegL'),nr=wrap.getObjectByName('LegR'),pivot=wrap.getObjectByName('LanternPivot');
  const fl=wrap.getObjectByName('FootL'),fr=wrap.getObjectByName('FootR');
  if(nl){legL=nl;if(fl)nl.attach(fl);}
  if(nr){legR=nr;if(fr)nr.attach(fr);}
  if(pivot)lanternSwing.attach(pivot);
  prepareAvatarFade();updateAvatarFade(0,cameraState.effectiveDistance);
}).catch(e=>console.warn('Visitor.glb 未加载',e));
// Per-entry landmark models (batch 1: zone 0, entries 0-7; batch 2: zone 1, entries 8-12; batch 3: zone 2, entries 13-23; batch 4: zone 3, entries 24-25). Falls back to procedural meshes on failure.
const glbPerEntry={0:['assets/models/LM01_Moxi.glb','Moxi',1],1:['assets/models/LM02_Huayun.glb','Huayun',1],
  2:['assets/models/LM03_HuayunOld.glb','HuayunOld',1],3:['assets/models/LM04_Mosheng.glb','Mosheng',1],
  4:['assets/models/LM05_Nuanling.glb','Nuanling',1],5:['assets/models/LM06_NuanlingApp.glb','NuanlingApp',1],
  6:['assets/models/LM07_Paiban.glb','Paiban',1],7:['assets/models/LM08_Patent.glb','Patent',1],
  8:['assets/models/LM09_RSS.glb','RSS',1],9:['assets/models/LM10_Vault.glb','Vault',1],
  10:['assets/models/LM11_Gateway.glb','Gateway',1],11:['assets/models/LM12_Dossier.glb','Dossier',1],
  12:['assets/models/LM13_Lighthouse.glb','Lighthouse',1],13:['assets/models/LM14_TwoYears.glb','TwoYears',1],
  14:['assets/models/LM15_Biography.glb','Biography',1],15:['assets/models/LM16_CausalChain.glb','CausalChain',1],
  16:['assets/models/LM17_CryingCity.glb','CryingCity',1],17:['assets/models/LM18_DoubleStars.glb','DoubleStars',1],
  18:['assets/models/LM19_FiveLayers.glb','FiveLayers',1],19:['assets/models/LM20_Newsroom.glb','Newsroom',1],
  20:['assets/models/LM21_MoonSnow.glb','MoonSnow',1],21:['assets/models/LM22_ProofDesk.glb','ProofDesk',1],
  22:['assets/models/LM23_Rubbing.glb','Rubbing',1],23:['assets/models/LM24_Butterfly.glb','Butterfly',1],
  24:['assets/models/LM25_MindCareAI.glb','MindCare',1],25:['assets/models/LM26_GitHub.glb','GitHub',1]};
Object.keys(glbPerEntry).forEach(k=>{
  const lm=landmarks[Number(k)],spec=glbPerEntry[k];
  if(!lm)return;
  if(lm.index===23){
    prepareButterflySea(lm);
    lm.model=placeMonument(lm.butterfly.root,lm.group,{tier:'butterfly-sea'});
    finishButterflySea(lm);
    lm.entryPoint={x:lm.entry.x-lm.site.ux*(lm.site.radius-2),z:lm.entry.z-lm.site.uz*(lm.site.radius-2)};
    // Retain the 34-model loading contract; the palace needs no authored panel meshes.
    glbLoad(spec[0]).catch(e=>console.warn(spec[0]+' 未加载',e));
    return;
  }
  setupCraftedLandmark(lm);
});
flushInstances();
// The flat courtyard's district plan, road hierarchy and road scenery belong to ?courtyard=1 only; the
// exploration world never shows that scene, so skipping them also leaves its deferred paving unbuilt.
const courtyardMasterplan=explorationEnabled&&!window.__buildCourtyardExtras?null:window.CourtyardMasterplan?.build({THREE,entries:LINKS,sites:terraceSites,terrainHeight:renderedTerrainHeight,surface:roadSurface,surfaceHeight,buildings:architecturalRecords,butterflySea,scenery:[...glbTrees,...glbRingLanterns]});
const courtyardRoadHierarchy=explorationEnabled&&!window.__buildCourtyardExtras?null:window.CourtyardRoadHierarchy?.build({THREE,surface:roadSurface,pockets:courtyardMasterplan?.pockets||[],islandRoads});
if(courtyardRoadHierarchy)scene.add(courtyardRoadHierarchy.root);
if(courtyardMasterplan){
 scene.add(courtyardMasterplan.root);
 for(const b of courtyardMasterplan.obstacles){CourtyardRuntime.register(THREE,b,b.root,99,'庭间歇脚');architecturalObstacles.push(b);craftedNavigation(b);}
}
const courtyardRoadScenery=explorationEnabled&&!window.__buildCourtyardExtras?null:window.CourtyardRoadScenery?.apply({THREE,trees:glbTrees,lanterns:glbRingLanterns,nodes:islandRoads.nodes,corridors:[...islandRoads.corridors,...(courtyardRoadHierarchy?.corridors||[])],sites:terraceSites,buildings:architecturalRecords,pockets:courtyardMasterplan?.pockets||[],forecourts:courtyardMasterplan?.forecourts||[],height:renderedTerrainHeight,approachLength:WORLD.APPROACH_LENGTH,lanternHeight:WORLD.LANTERN_HEIGHT,islandRadius:WORLD.ISLAND_RADIUS,obstacles:architecturalObstacles,masterplanRoot:courtyardMasterplan?.root,scene});
const particleCount=lightQuality?16:80,particlePositions=new Float32Array(particleCount*3),particleBase=[];
for(let i=0;i<particleCount;i++){const a=random()*Math.PI*2,r=Math.sqrt(random())*WORLD.ISLAND_RADIUS;particleBase.push([Math.cos(a)*r,terrainHeight(Math.cos(a)*r,Math.sin(a)*r)+.7+random()*4,Math.sin(a)*r,random()*6]);particlePositions.set(particleBase[i].slice(0,3),i*3);}
const particleGeometry=new THREE.BufferGeometry();particleGeometry.setAttribute('position',new THREE.BufferAttribute(particlePositions,3));
const particles=new THREE.Points(particleGeometry,new THREE.PointsMaterial({color:new THREE.Color(5,3.7,1.8),map:glowTexture,size:lightQuality?.15:.18,transparent:true,opacity:.7,depthWrite:false,sizeAttenuation:true}));scene.add(particles);
// Reused dust sprites: bounded allocations, one or two quiet puffs per occasional footfall.
const dustPool=[];
for(let i=0;i<(lightQuality?0:10);i++){const puff=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTexture,color:0x9c9c86,transparent:true,opacity:0,depthWrite:false}));puff.visible=false;puff.userData.life=0;scene.add(puff);dustPool.push(puff);}
let dustElapsed=0,dustCursor=0,lookActive=0,lastLookAt=-10;
const velocity=new THREE.Vector2(),desired=new THREE.Vector2(),camTarget=new THREE.Vector3(),camPosition=new THREE.Vector3(),cameraLook=new THREE.Vector3();
const cameraState={yaw:0,pitch:WORLD.CAMERA_PITCH,distance:WORLD.CAMERA_DISTANCE,framing:0,
  anchor:camTarget,effectiveDistance:WORLD.CAMERA_DISTANCE,renderYaw:0,renderPitch:WORLD.CAMERA_PITCH,initialized:false};
const visited=new Set();
try{const saved=JSON.parse(localStorage.getItem('garden-visited-v1')||'[]');if(Array.isArray(saved))saved.forEach(url=>{const i=LINKS.findIndex(entry=>entry.url===url);if(i>=0)visited.add(i);});}catch(error){/* Storage may be unavailable in private mode. */}
function updateVisited(){$('visited').textContent=String(visited.size).padStart(2,'0')+' / '+String(LINKS.length).padStart(2,'0');}
function markVisited(index){
  if(index<0||visited.has(index))return;visited.add(index);updateVisited();
  try{localStorage.setItem('garden-visited-v1',JSON.stringify([...visited].map(i=>LINKS[i].url)));}catch(error){/* Keep progress for this session. */}
}
updateVisited();
let walkPhase=0,mapElapsed=0,elapsed=0,lastTime=0,lastUIZone=-2,slowFrames=0,qualityReduced=false;
function setNear(next){
  if(next===nearest)return;
  nearest=next;document.body.classList.toggle('nearby',!!next);$('interaction').classList.toggle('visible',!!next);
  if(next){
    $('read-entry-label').textContent=architecturalRecords.some(b=>b.index===next.index)?(buildingActions?.describe(next.index)?.labels?.[CRAFT_PRIMARY_PHASES[next.index]??0]||'翻阅碑文'):'翻阅碑文';
    $('read-entry').hidden=activeCraft?.index===next.index;
    $('entry-title').textContent=next.entry.title;$('entry-desc').textContent=next.entry.desc;$('entry-zone').textContent=ZONES[next.entry.zone].name+' / '+String(next.index+1).padStart(2,'0');$('enter-link').href=next.entry.url;$('enter-link').hidden=true;
  }else $('enter-link').removeAttribute('href');
}
function visit(lm,sectionId){
 if(!lm||!started||modalOpen()||worldActive())return;
 // Inscriptions remain attached to their architecture; no panel or navigation.
 markVisited(lm.index);const b=architecturalRecords.find(b=>b.index===lm.index);
 if(sectionId){b?.readingPanels?.setSection?.(sectionId);return;}
 // The butterfly has no craft card: keep its three reading/wing phases reachable.
 const phase=b?(CRAFT_PRIMARY_PHASES[lm.index]??0):((buildingActions?.inspect(lm.index)?.phase??-1)+1)%3;
 applyBuildingAction(b||lm.index,phase);
}
$('read-entry').onclick=()=>visit(nearest);
$('world-read').hidden=true;
$('enter-link').addEventListener('click',e=>{if(nearest&&!e.defaultPrevented)markVisited(nearest.index);});
$('enter-link').addEventListener('auxclick',e=>{if(e.button===1&&nearest&&!e.defaultPrevented)markVisited(nearest.index);});
function start(){
  if(!ready||started||failed)return;started=true;clearInput();$('intro').classList.add('gone');$('intro').inert=true;$('hud').inert=false;document.body.classList.add('playing');$('world').focus();
  bgm.start();explorationWorld?.start();
}
$('intro').addEventListener('click',start);
function teleport(x,z){
  if(worldActive())return false;
  clearInput();velocity.set(0,0);if(!walkable(x,z))return false;
  player.position.set(x,surfaceHeight(x,z),z);motor.vy=0;motor.grounded=true;motor.jumpBuffer=0;setNear(null);
  cameraState.yaw=butterflySea&&butterflySeaSurface(x,z)!==null?Math.atan2(-butterflySea.ux,-butterflySea.uz):0;
  cameraState.pitch=WORLD.CAMERA_PITCH;cameraState.framing=0;cameraState.initialized=false;viewCache=null;
  // Seed the same shoulder-height orbit used while walking, without a cross-world sweep.
  updateCamera(0);if(started)$('world').focus({preventScroll:true});
}
$('home').onclick=()=>teleport(0,3);
document.querySelectorAll('[data-zone]').forEach(button=>button.onclick=()=>{const zone=ZONES[Number(button.dataset.zone)];teleport(...zone.spawn);});
const moveKeys=['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'];
window.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey||modalOpen()||failed||e.target.closest('input,textarea,select,[contenteditable="true"]'))return;
  if(!started){if(!['Shift','Control','Alt','Meta','Tab'].includes(e.key)){e.preventDefault();start();}return;}
  if(e.code==='KeyE'&&!e.repeat){e.preventDefault();if(WorldHost.state==='WORLD')WorldHost.current?.requestExit();else if(atButterflyGate())WorldHost.enter('butterfly');else visit(nearest);return;}
  if(worldActive()&&WorldHost.state!=='WORLD')return;
  if(e.target.closest('#viewpad'))return;
  if(e.target.closest('button,a,summary')&&(e.code==='Enter'||e.code==='Space'))return;
  if(moveKeys.includes(e.code)||e.code==='ShiftLeft'||e.code==='ShiftRight'){e.preventDefault();if(!e.repeat)interruptWorldReveal();keys.add(e.code);}
  if(e.code==='Space'&&!e.repeat){e.preventDefault();requestJump();}
  if(e.code==='Enter'&&!e.repeat){e.preventDefault();visit(nearest);}
  if(e.code==='KeyR'&&!e.repeat)teleport(0,3);
});
window.addEventListener('keyup',e=>keys.delete(e.code));
window.addEventListener('blur',()=>{clearInput();velocity.set(0,0);});
document.addEventListener('visibilitychange',()=>{clearInput();velocity.set(0,0);lastTime=0;});
let joyPointer=null,joyReturnTimer=null,sprintPointer=null,currentSpeed=6.3,sprinting=false;
const joystick=$('joystick'),sprintButton=$('sprint');
$('jump').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();if(!worldInputBlocked())requestJump();});
const floatingJoystick=()=>matchMedia('(pointer:coarse)').matches||document.body.classList.contains('touch');
function resetJoystick(immediate=false){
  const id=joyPointer;joyPointer=null;joy.x=joy.y=0;$('stick').style.transform='';
  if(id!==null&&joystick.hasPointerCapture(id))joystick.releasePointerCapture(id);
  clearTimeout(joyReturnTimer);joystick.classList.remove('active');
  const home=()=>{joystick.style.left='';joystick.style.top='';joystick.style.bottom='';joystick.classList.remove('returning');};
  if(immediate||!floatingJoystick())home();else{joystick.classList.add('returning');joyReturnTimer=setTimeout(home,180);}
}
function updateJoystick(e){interruptWorldReveal();const rect=joystick.getBoundingClientRect();let x=e.clientX-rect.left-rect.width/2,y=e.clientY-rect.top-rect.height/2;const max=rect.width*.34,length=Math.hypot(x,y);if(length>max){x*=max/length;y*=max/length;}joy.x=x/max;joy.y=y/max;$('stick').style.transform=`translate(${x}px,${y}px)`;}
function joystickZoneTop(){return Math.max(96,innerHeight*.28,worldActive()?$('world-hud').querySelector('.world-title').getBoundingClientRect().bottom+14:0);}
function inJoystickZone(e){
  if(e.target.closest('#touch-hud,#viewpad,#interaction,#craft-controls,.mapbox,#sprint,button,a,input,summary,#directory,#atlas,#intro'))return false;
  return e.target.closest('#joystick')||floatingJoystick()&&e.clientX<=innerWidth*.52&&e.clientY>=joystickZoneTop();
}
// Capture before the canvas look/pick handlers, only for our owned pointer.
document.addEventListener('pointerdown',e=>{
  if(!started||worldInputBlocked()||e.button!==0||!inJoystickZone(e))return;
  e.preventDefault();e.stopPropagation();if(joyPointer!==null)return;
  clearTimeout(joyReturnTimer);joystick.classList.remove('returning');
  if(floatingJoystick()){
    const r=joystick.getBoundingClientRect().width/2,css=getComputedStyle(joystick);
    const left=r+28+(parseFloat(css.getPropertyValue('--safe-left'))||0),bottom=r+40+(parseFloat(css.getPropertyValue('--safe-bottom'))||0);
    // In the scroll, keep the entire floating base inside its left-hand hot zone.
    const worldZone=worldActive(),right=(worldZone?innerWidth*.52:innerWidth)-r-28;
    const x=Math.max(left,Math.min(right,e.clientX));
    let y=Math.max((worldZone?joystickZoneTop():96)+r,Math.min(innerHeight-bottom,e.clientY));
    const card=$('interaction').getBoundingClientRect();
    if($('interaction').classList.contains('visible')&&x+r>card.left&&x-r<card.right&&y+r>card.top&&y-r<card.bottom){
      y=card.bottom+12+r<=innerHeight-bottom?card.bottom+12+r:Math.max(96+r,card.top-r-12);
    }
    joystick.style.left=`${x-r}px`;joystick.style.top=`${y-r}px`;joystick.style.bottom='auto';
  }
  joyPointer=e.pointerId;joystick.classList.add('active');
  try{joystick.setPointerCapture(e.pointerId);}catch(error){/* Synthetic tests have no native capture. */}
  updateJoystick(e);
},{capture:true,passive:false});
for(const type of ['pointermove','pointerup','pointercancel','lostpointercapture'])document.addEventListener(type,e=>{
  if(e.pointerId!==joyPointer)return;e.stopPropagation();if(e.cancelable)e.preventDefault();
  if(type==='pointermove')updateJoystick(e);else resetJoystick();
},{capture:true,passive:false});
function releaseSprint(){const id=sprintPointer;sprintPointer=null;sprintButton.classList.remove('active');sprintButton.setAttribute('aria-pressed','false');if(typeof id==='number'&&sprintButton.hasPointerCapture(id))sprintButton.releasePointerCapture(id);}
sprintButton.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();if(!started||worldInputBlocked()||e.button!==0)return;if(document.body.classList.contains('touch')){if(sprintPointer==='latch')releaseSprint();else if(sprintPointer===null){sprintPointer='latch';sprintButton.classList.add('active');sprintButton.setAttribute('aria-pressed','true');}return;}if(sprintPointer!==null)return;sprintPointer=e.pointerId;sprintButton.classList.add('active');sprintButton.setAttribute('aria-pressed','true');try{sprintButton.setPointerCapture(e.pointerId);}catch(error){/* Synthetic pointer. */}});
for(const type of ['pointerup','pointercancel','lostpointercapture'])document.addEventListener(type,e=>{if(e.pointerId===sprintPointer){e.stopPropagation();releaseSprint();}},true);
window.addEventListener('resize',()=>{resetJoystick(true);releaseSprint();});
const raycaster=new THREE.Raycaster(),pointer=new THREE.Vector2();
function pick(e){if(worldActive()||modalOpen())return null;const rect=renderer.domElement.getBoundingClientRect();pointer.set((e.clientX-rect.left)/rect.width*2-1,-(e.clientY-rect.top)/rect.height*2+1);raycaster.setFromCamera(pointer,camera);const hits=raycaster.intersectObjects(pickables,false);const hit=hits.find(hit=>{let o=hit.object;while(o){if(!o.visible)return false;o=o.parent;}return !hit.object.isSprite||hit.object.material.opacity>.2;});return hit?{landmark:hit.object.userData.landmark,sectionId:hit.object.userData.readingPanel?.sectionId}:null;}
function interruptWorldReveal(){if(WorldHost.state==='WORLD')WorldHost.current.interruptReveal?.();}
function orbitMinPitch(){return WorldHost.state==='WORLD'?WorldHost.current.minPitch:WORLD.CAMERA_MIN_PITCH;}
function bindLook(element,canPick){
  let drag=null;
  element.addEventListener('pointerdown',e=>{if(!started||worldInputBlocked()||e.button!==0||drag)return;e.preventDefault();interruptWorldReveal();if(canPick)$('world').focus({preventScroll:true});lookActive++;lastLookAt=elapsed;drag={id:e.pointerId,x:e.clientX,y:e.clientY,travel:0};element.setPointerCapture(e.pointerId);});
  element.addEventListener('pointermove',e=>{
    if(worldInputBlocked()){if(drag){if(element.hasPointerCapture(drag.id))element.releasePointerCapture(drag.id);drag=null;lookActive=Math.max(0,lookActive-1);}return;}
    if(!drag){if(canPick&&e.pointerType==='mouse')element.style.cursor=pick(e)?'pointer':'grab';return;}
    if(drag.id!==e.pointerId)return;lastLookAt=elapsed;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.travel+=Math.hypot(dx,dy);cameraState.yaw-=dx*.0045;cameraState.pitch=THREE.MathUtils.clamp(cameraState.pitch+dy*.0035,orbitMinPitch(),WORLD.CAMERA_MAX_PITCH);drag.x=e.clientX;drag.y=e.clientY;
  });
  element.addEventListener('pointerup',e=>{if(!drag||drag.id!==e.pointerId)return;const click=drag.travel<7;drag=null;lookActive=Math.max(0,lookActive-1);lastLookAt=elapsed;if(canPick&&click){const selected=pick(e);if(selected)visit(selected.landmark,selected.sectionId);}});
  ['pointercancel','lostpointercapture'].forEach(type=>element.addEventListener(type,()=>{const pointerId=drag?.id;if(drag)lookActive=Math.max(0,lookActive-1);drag=null;lastLookAt=elapsed;if(pointerId!==undefined&&element.hasPointerCapture(pointerId))element.releasePointerCapture(pointerId);}));
}
bindLook(renderer.domElement,true);bindLook($('viewpad'),false);
renderer.domElement.addEventListener('wheel',e=>{e.preventDefault();if(worldInputBlocked())return;interruptWorldReveal();lastLookAt=elapsed;cameraState.distance=THREE.MathUtils.clamp(cameraState.distance+e.deltaY*.008,WORLD.CAMERA_MIN_DISTANCE,WORLD.CAMERA_MAX_DISTANCE);},{passive:false});
$('viewpad').addEventListener('keydown',e=>{if(worldInputBlocked())return;if(!e.key.startsWith('Arrow')&&e.key!=='Home')return;e.preventDefault();e.stopPropagation();interruptWorldReveal();lastLookAt=elapsed;if(e.key==='ArrowLeft')cameraState.yaw+=.14;if(e.key==='ArrowRight')cameraState.yaw-=.14;if(e.key==='ArrowUp')cameraState.pitch=Math.max(orbitMinPitch(),cameraState.pitch-.08);if(e.key==='ArrowDown')cameraState.pitch=Math.min(WORLD.CAMERA_MAX_PITCH,cameraState.pitch+.08);if(e.key==='Home'){cameraState.yaw=0;cameraState.pitch=WORLD.CAMERA_PITCH;}});
function reduceQuality(){
  if(!lightQuality){lightQuality=true;if(bloom){bloom.enabled=false;composer.removePass(bloom);bloom.dispose();bloom=null;}
    renderer.shadowMap.enabled=false;moon.castShadow=false;sun.castShadow=false;for(const l of [moon,sun])if(l.shadow.map){l.shadow.map.dispose();l.shadow.map=null;}
    scene.traverse(object=>{if(object.material)object.material.needsUpdate=true;});
  }
  distantLand.forEach((m,i)=>m.visible=i%2===0);
  for(const light of [moon,sun]){const r=WORLD.SHADOW_MOBILE_RADIUS;Object.assign(light.shadow.camera,{left:-r,right:r,top:r,bottom:-r});light.shadow.camera.updateProjectionMatrix();}
  fakeShadows.forEach(shadow=>shadow.visible=true);starGeometry.setDrawRange(0,Math.min(65,starCount));particleGeometry.setDrawRange(0,Math.min(16,particleCount));
  clouds.forEach((cloud,i)=>cloud.visible=i===0);dustPool.forEach(puff=>{puff.visible=false;puff.userData.life=0;});water.material=simpleWater;
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,qualityReduced?1:1.15));composer.setPixelRatio(renderer.getPixelRatio());starMaterial.uniforms.pixelRatio.value=renderer.getPixelRatio();
}
// A small upward framing bias puts the standing torso at about 2/3 of the screen.
function resize(){
  camera.aspect=innerWidth/innerHeight;camera.setViewOffset(innerWidth,innerHeight,0,-innerHeight*.025,innerWidth,innerHeight);camera.updateProjectionMatrix();
  if(lightQuality||needsLightQuality()||qualityReduced)reduceQuality();
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,lightQuality?(qualityReduced?1:1.15):1.5));
  renderer.setSize(innerWidth,innerHeight);composer.setPixelRatio(renderer.getPixelRatio());composer.setSize(innerWidth,innerHeight);
  starMaterial.uniforms.pixelRatio.value=renderer.getPixelRatio();
}
window.addEventListener('resize',resize);resize();
const mapContext=$('map').getContext('2d');
// Canvas uses +x right, +z down. Forward=(-sin(yaw),-cos(yaw));
// R(yaw) maps it to (0,-1). North's counterclockwise bearing is -yaw.
const mapZoneColors=['#849e96','#939eb1','#ad927e','#a092ad'];
// Maps use the exact physical corridor polylines, including both repaired
// detours and the quiet/branch curves. No old straight line through a facade.
function drawRoadMap(ctx,px,pz,unit){
  ctx.save();ctx.lineCap='round';ctx.lineJoin='round';
  for(const road of [...islandRoads.corridors,...(courtyardRoadHierarchy?.corridors||[])]){
    ctx.strokeStyle=road.kind==='quiet'?'#abbba5aa':road.kind==='branch'?'#c1b59b99':'#aab5a899';
    ctx.lineWidth=Math.max(.65,road.width*unit*.65);ctx.beginPath();
    road.points.forEach((p,i)=>i?ctx.lineTo(px(p.x),pz(p.z)):ctx.moveTo(px(p.x),pz(p.z)));ctx.stroke();
  }
  ctx.restore();
}

function drawMap(){
  const ctx=mapContext,size=288,c=size/2,r=c-18,scale=.62,yaw=cameraState.yaw;
  ctx.clearRect(0,0,size,size);ctx.save();ctx.translate(c,c);
  ctx.save();ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.clip();
  ctx.rotate(yaw);ctx.translate(-player.position.x*scale,-player.position.z*scale);
  ctx.fillStyle='rgba(42,57,59,.28)';ctx.strokeStyle='rgba(174,190,183,.32)';ctx.lineWidth=1;
  ctx.beginPath();ctx.arc(0,0,WORLD.ISLAND_RADIUS*scale,0,Math.PI*2);ctx.fill();ctx.stroke();
  drawRoadMap(ctx,x=>x*scale,z=>z*scale,scale);
  ctx.strokeStyle='rgba(180,157,117,.65)';ctx.lineWidth=1.4;ctx.beginPath();
  for(const b of BRIDGES){if(b.bonus&&!bridge8Open)continue;ctx.moveTo(b.x1*scale,b.z1*scale);ctx.lineTo(b.x2*scale,b.z2*scale);}ctx.stroke();
  for(const isle of MATH_ISLES){ctx.strokeStyle='rgba(174,190,183,.28)';ctx.beginPath();ctx.arc(isle.x*scale,isle.z*scale,isle.r*scale,0,Math.PI*2);ctx.stroke();ctx.fillStyle='#849e96';ctx.beginPath();ctx.arc(isle.x*scale,isle.z*scale,2,0,Math.PI*2);ctx.fill();}
  const pulse=reduced?.5:(1+Math.sin(elapsed*1.6))/2;
  for(const lm of landmarks){const x=lm.entry.x*scale,z=lm.entry.z*scale;
    ctx.fillStyle=nearest===lm?'#f1eee5':visited.has(lm.index)?'#c9ad78':mapZoneColors[lm.entry.zone];
    ctx.beginPath();ctx.arc(x,z,nearest===lm?3.6:2.6,0,Math.PI*2);ctx.fill();
    if(nearest===lm){ctx.strokeStyle=`rgba(241,238,229,${.25+pulse*.3})`;ctx.lineWidth=1;ctx.beginPath();ctx.arc(x,z,6+pulse*3,0,Math.PI*2);ctx.stroke();}
  }
  ctx.restore();
  // A rim marker shares the world rotation, but its letter stays upright.
  const northX=Math.sin(yaw)*(c-10),northY=-Math.cos(yaw)*(c-10);
  ctx.font='12px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#c5cec8';ctx.fillText('N',northX,northY);
  ctx.fillStyle='#c0563e';ctx.strokeStyle='#eee7d9';ctx.lineWidth=1.5;
  ctx.beginPath();ctx.moveTo(0,-9);ctx.lineTo(6,7);ctx.lineTo(0,4);ctx.lineTo(-6,7);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();
}


const atlasState={scales:[.85,1.1,1.45],level:0,scale:.85,offsetX:0,offsetZ:0,unit:1,focus:null};
const atlasCanvas=$('atlas-map'),atlasContext=atlasCanvas.getContext('2d'),mapButton=document.querySelector('.mapbox');
let atlasFocus=null,atlasDrag=null;
const atlasItems=[];
ZONES.forEach((zone,index)=>{
  const section=document.createElement('section');section.style.setProperty('--zone',mapZoneColors[index]);
  const h=document.createElement('h3');h.textContent=zone.name;section.append(h);
  landmarks.filter(lm=>lm.entry.zone===index).forEach(lm=>{
    const button=document.createElement('button');button.type='button';button.textContent=lm.entry.title;button.dataset.index=lm.index;
    button.onclick=()=>{atlasState.offsetX=lm.entry.x;atlasState.offsetZ=lm.entry.z;atlasState.focus=lm.index;drawAtlas();};
    section.append(button);atlasItems.push({button,lm});
  });$('atlas-list').append(section);
  const legend=document.createElement('span');legend.style.setProperty('--zone',mapZoneColors[index]);const dot=document.createElement('i');legend.append(dot,zone.name);$('atlas-legend').append(legend);
});
for(const text of ['━ 通衢 · ∿ 曲径 · 细线支路','━ 七桥（金）','▲ 当前位置','↑ N 北','金点：已访 · 白圈：最近']){const span=document.createElement('span');span.textContent=text;$('atlas-legend').append(span);}
function selectCourtyardRoute(id){
 const selected=courtyardMasterplan?.selectRoute(id);$('route-pilot').setAttribute('aria-pressed',String(selected==='pilot'));$('route-first').setAttribute('aria-pressed',String(selected==='firstVisit'));$('route-clear').hidden=!selected;
 $('route-status').textContent=selected?courtyardMasterplan.routes[selected].name+' · 沿金色虚线自由走，不自动移动；可随时取消。':'游线可选，不会自动移动；随时继续自由漫游。';drawAtlas();return selected;
}
$('route-pilot').onclick=()=>selectCourtyardRoute('pilot');$('route-first').onclick=()=>selectCourtyardRoute('firstVisit');$('route-clear').onclick=()=>{selectCourtyardRoute(null);$('route-first').focus({preventScroll:true});};
function showAtlas(){
  if(!started||modalOpen()||worldActive())return;atlasFocus=document.activeElement;clearInput();
  // Cancel any look pointer that began before opening the dialog.
  for(const el of [renderer.domElement,$('viewpad')])el.dispatchEvent(new Event('pointercancel'));
  $('atlas').hidden=false;$('hud').inert=true;$('intro').inert=true;mapButton.setAttribute('aria-expanded','true');
  drawAtlas();$('close-atlas').focus();
}
function closeAtlas(){
  if(atlasDrag&&atlasCanvas.hasPointerCapture(atlasDrag.id))atlasCanvas.releasePointerCapture(atlasDrag.id);
  atlasDrag=null;$('atlas').hidden=true;$('hud').inert=!started;$('intro').inert=started;mapButton.setAttribute('aria-expanded','false');clearInput();atlasFocus?.focus();
}
mapButton.onclick=showAtlas;mapButton.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();showAtlas();}});
$('close-atlas').onclick=closeAtlas;$('atlas-home').onclick=()=>{teleport(0,3);closeAtlas();};
$('atlas').addEventListener('click',e=>{if(e.target===$('atlas'))closeAtlas();});
$('atlas').addEventListener('keydown',e=>{
  if(e.key==='Escape'){e.preventDefault();e.stopPropagation();closeAtlas();}
  if(e.key==='Tab'){const all=[...$('atlas').querySelectorAll('button:not(:disabled)')],i=all.indexOf(document.activeElement);if(e.shiftKey&&i<=0){e.preventDefault();all.at(-1).focus();}else if(!e.shiftKey&&i===all.length-1){e.preventDefault();all[0].focus();}}
});
function zoomAtlas(delta){atlasState.level=Math.max(0,Math.min(2,atlasState.level+delta));atlasState.scale=atlasState.scales[atlasState.level];drawAtlas();}
$('atlas-plus').onclick=()=>zoomAtlas(1);$('atlas-minus').onclick=()=>zoomAtlas(-1);
atlasCanvas.addEventListener('pointerdown',e=>{if(e.button!==0||atlasDrag)return;e.preventDefault();atlasDrag={id:e.pointerId,x:e.clientX,y:e.clientY};try{atlasCanvas.setPointerCapture(e.pointerId);}catch(error){/* Synthetic pointer. */}});
atlasCanvas.addEventListener('pointermove',e=>{if(!atlasDrag||e.pointerId!==atlasDrag.id)return;e.preventDefault();atlasState.offsetX-=(e.clientX-atlasDrag.x)/atlasState.unit;atlasState.offsetZ-=(e.clientY-atlasDrag.y)/atlasState.unit;atlasDrag.x=e.clientX;atlasDrag.y=e.clientY;drawAtlas();});
for(const type of ['pointerup','pointercancel','lostpointercapture'])atlasCanvas.addEventListener(type,e=>{if(atlasDrag?.id!==e.pointerId)return;atlasDrag=null;if(atlasCanvas.hasPointerCapture(e.pointerId))atlasCanvas.releasePointerCapture(e.pointerId);});
window.addEventListener('resize',()=>{if(!$('atlas').hidden)drawAtlas();});
function drawAtlas(){
  if($('atlas').hidden)return;
  const ctx=atlasContext,rect=atlasCanvas.getBoundingClientRect(),w=rect.width,h=rect.height,dpr=Math.min(devicePixelRatio||1,2);
  if(!w||!h)return;
  if(atlasCanvas.width!==Math.round(w*dpr)||atlasCanvas.height!==Math.round(h*dpr)){atlasCanvas.width=Math.round(w*dpr);atlasCanvas.height=Math.round(h*dpr);}
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
  const extent=Math.max(WORLD.ISLAND_RADIUS,...MATH_ISLES.map(i=>Math.hypot(i.x,i.z)+i.r),...landmarks.map(l=>Math.hypot(l.entry.x,l.entry.z)+45));
  const unit=Math.min(w,h)/(extent*2+50)*atlasState.scale;atlasState.unit=unit;
  const px=x=>w/2+(x-atlasState.offsetX)*unit,pz=z=>h/2+(z-atlasState.offsetZ)*unit;
  const circle=(x,z,r)=>{ctx.beginPath();ctx.arc(px(x),pz(z),r*unit,0,Math.PI*2);};
  ctx.fillStyle='#243336';ctx.strokeStyle='#73847b';ctx.lineWidth=1;circle(0,0,WORLD.ISLAND_RADIUS);ctx.fill();ctx.stroke();
  for(const isle of MATH_ISLES){circle(isle.x,isle.z,isle.r);ctx.fill();ctx.stroke();}
  drawRoadMap(ctx,px,pz,unit);
  ctx.strokeStyle='#c9ad78';ctx.lineWidth=1.6;ctx.beginPath();for(const b of BRIDGES){if(b.bonus)continue;ctx.moveTo(px(b.x1),pz(b.z1));ctx.lineTo(px(b.x2),pz(b.z2));}ctx.stroke();
  const routeId=courtyardMasterplan?.inspect().selectedRoute,route=routeId&&courtyardMasterplan.routes[routeId];
  if(route){ctx.save();ctx.strokeStyle='#e5c586';ctx.lineWidth=2;ctx.setLineDash([5,4]);ctx.beginPath();route.points.forEach((p,i)=>i?ctx.lineTo(px(p.x),pz(p.z)):ctx.moveTo(px(p.x),pz(p.z)));ctx.stroke();ctx.restore();}
  ctx.font='11px sans-serif';ctx.textBaseline='middle';ctx.textAlign='left';
  const occupied=[],labels=landmarks.slice().sort((a,b)=>(b.index===atlasState.focus)-(a.index===atlasState.focus));
  for(const lm of labels){const x=px(lm.entry.x),y=pz(lm.entry.z),color=nearest===lm?'#ffffff':visited.has(lm.index)?'#c9ad78':mapZoneColors[lm.entry.zone];
    ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,3,0,Math.PI*2);ctx.fill();
    if(nearest===lm){ctx.strokeStyle=`rgba(255,255,255,${.4+.25*Math.sin(elapsed*1.6)})`;ctx.beginPath();ctx.arc(x,y,6+Math.sin(elapsed*1.6),0,Math.PI*2);ctx.stroke();}
    const text=lm.entry.title,tw=ctx.measureText(text).width+6;let box;
    // Greedy label lanes retain every full name; panning and list focus resolve dense views.
    for(let lane=0;lane<30;lane++){const dy=lane===0?0:Math.ceil(lane/2)*15*(lane%2?1:-1),bx=Math.max(3,Math.min(w-tw-3,x+7)),by=y+dy-7;
      const candidate={x:bx,y:by,w:tw,h:14};box=candidate;
      if(!occupied.some(b=>bx<b.x+b.w&&bx+tw>b.x&&by<b.y+b.h&&by+14>b.y))break;
    }
    occupied.push(box);ctx.strokeStyle=color+'88';ctx.lineWidth=.6;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(box.x,box.y+7);ctx.stroke();
    ctx.fillStyle='#0b1216e8';ctx.fillRect(box.x,box.y,box.w,box.h);ctx.fillStyle=color;ctx.fillText(text,box.x+3,box.y+7);
  }
  ctx.save();ctx.translate(px(player.position.x),pz(player.position.z));ctx.rotate(-(cameraState.yaw+Math.PI));ctx.fillStyle='#c0563e';ctx.strokeStyle='#eee7d9';ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(0,8);ctx.lineTo(5,-6);ctx.lineTo(0,-3);ctx.lineTo(-5,-6);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();
  ctx.fillStyle='#eee7d9';ctx.font='bold 12px sans-serif';ctx.fillText('↑ N',12,18);
  $('atlas-scale').value=atlasState.scale.toFixed(2)+'×';$('atlas-minus').disabled=atlasState.level===0;$('atlas-plus').disabled=atlasState.level===2;
  for(const {button,lm} of atlasItems){button.classList.toggle('visited',visited.has(lm.index));button.classList.toggle('nearest',nearest===lm);button.setAttribute('aria-label',lm.entry.title+(visited.has(lm.index)?' · 已访':'')+(nearest===lm?' · 最近':''));}
}

function move(dt){stepWalker(dt);}
const motor={vy:0,grounded:true,jumpBuffer:0,coyote:.1,stepHeight:.35};
function requestJump(){if(!started||modalOpen())return;interruptWorldReveal();motor.jumpBuffer=.16;}
const navRay=new THREE.Raycaster(),navNormal=new THREE.Vector3(),navMatrix=new THREE.Matrix3();
function nearbyNavigation(x,z,space){
  if(space)return space.navigation||[];
  return navigationBuildings.filter(b=>x>b.bounds.min.x-1&&x<b.bounds.max.x+1&&z>b.bounds.min.z-1&&z<b.bounds.max.z+1);
}
function supportedHeight(x,z,foot,floor,nearby){
  let y=floor(x,z);navRay.set(new THREE.Vector3(x,foot+motor.stepHeight+.04,z),new THREE.Vector3(0,-1,0));navRay.near=0;navRay.far=Math.max(1,foot+motor.stepHeight-y+.2);
  for(const b of nearby)for(const hit of navRay.intersectObjects(b.meshes,false)){
    if(!hit.face||hit.point.y<y-.02)continue;navMatrix.getNormalMatrix(hit.object.matrixWorld);navNormal.copy(hit.face.normal).applyMatrix3(navMatrix).normalize();
    if(navNormal.y>.55&&hit.point.y<=foot+motor.stepHeight+.04)y=Math.max(y,hit.point.y);
  }
  return y;
}
function wallHit(x,z,dx,dz,foot,nearby){
  const length=Math.hypot(dx,dz);if(length<1e-7)return null;
  const direction=new THREE.Vector3(dx/length,0,dz/length);navRay.near=0;navRay.far=length+.38;
  let best=null;
  for(const height of [.42,1.05,1.55])for(const side of [-.27,0,.27]){
    navRay.set(new THREE.Vector3(x-direction.z*side,foot+height,z+direction.x*side),direction);
    for(const b of nearby)for(const hit of navRay.intersectObjects(b.meshes,false)){
      if(!hit.face)continue;navMatrix.getNormalMatrix(hit.object.matrixWorld);navNormal.copy(hit.face.normal).applyMatrix3(navMatrix).normalize();
      if(Math.abs(navNormal.y)>.5)continue;
      if(navNormal.dot(direction)>0)navNormal.negate();
      if(navNormal.dot(direction)>-.001)continue;
      if(!best||hit.distance<best.distance)best={distance:hit.distance,normal:navNormal.clone()};
    }
  }
  return best;
}
function stepWalker(dt,space=null){
  const floor=space?space.surfaceHeight:surfaceHeight,allowed=space?space.walkable:walkable;
  if(!started||modalOpen()){clearInput();return;}
  const amplitude=Math.min(1,Math.hypot(joy.x,joy.y)),keyboardMoving=moveKeys.some(key=>keys.has(key));
  sprinting=keys.has('ShiftLeft')||keys.has('ShiftRight')||sprintPointer!==null||amplitude>=.92;
  const targetSpeed=sprinting?10.6:6.3;
  const ix=(keys.has('KeyD')||keys.has('ArrowRight')?1:0)-(keys.has('KeyA')||keys.has('ArrowLeft')?1:0)+joy.x;
  const iz=(keys.has('KeyS')||keys.has('ArrowDown')?1:0)-(keys.has('KeyW')||keys.has('ArrowUp')?1:0)+joy.y;
  const input=new THREE.Vector2(ix,iz);if(input.length()<.08)input.set(0,0);else input.multiplyScalar(Math.min(1,input.length())/input.length());
  const sin=Math.sin(cameraState.yaw),cos=Math.cos(cameraState.yaw),count=Math.max(1,Math.ceil(Math.min(dt,.12)*120)),h=Math.min(dt,.12)/count;
  for(let n=0;n<count;n++){
    currentSpeed+=(targetSpeed-currentSpeed)*(1-Math.exp(-8*h));
    desired.set(input.x*cos+input.y*sin,-input.x*sin+input.y*cos).multiplyScalar(currentSpeed);space?.easeArrival?.(desired);
    velocity.lerp(desired,1-Math.exp(-(desired.lengthSq()?14:26)*h));if(velocity.lengthSq()<.0005)velocity.set(0,0);
    const ox=player.position.x,oz=player.position.z,nearby=nearbyNavigation(ox,oz,space),support=supportedHeight(ox,oz,player.position.y,floor,nearby);
    motor.grounded=player.position.y<=support+.045&&motor.vy<=0;
    if(motor.grounded){player.position.y=support;motor.vy=0;motor.coyote=.1;}else motor.coyote=Math.max(0,motor.coyote-h);
    if(motor.jumpBuffer>0&&motor.coyote>0){motor.vy=6.1;motor.grounded=false;motor.coyote=0;motor.jumpBuffer=0;}
    motor.jumpBuffer=Math.max(0,motor.jumpBuffer-h);
    let dx=velocity.x*h,dz=velocity.y*h;
    for(let contact=0;contact<3;contact++){const hit=wallHit(ox,oz,dx,dz,player.position.y,nearby);if(!hit)break;const inward=dx*hit.normal.x+dz*hit.normal.z;if(inward<0){dx-=hit.normal.x*inward;dz-=hit.normal.z*inward;}const v=velocity.x*hit.normal.x+velocity.y*hit.normal.z;if(v<0){velocity.x-=hit.normal.x*v;velocity.y-=hit.normal.z*v;}}
    const valid=(x,z)=>allowed(x,z)&&supportedHeight(x,z,player.position.y,floor,nearby)<=player.position.y+motor.stepHeight+.01;
    let nx=ox+dx,nz=oz+dz;
    if(!valid(nx,nz)){if(valid(ox+dx,oz))nz=oz;else if(valid(ox,oz+dz))nx=ox;else{nx=ox;nz=oz;}if(nx===ox)velocity.x=0;if(nz===oz)velocity.y=0;}
    for(const c of (space?space.colliders:colliders)){
      const x=nx-c.x,z=nz-c.z,d=Math.hypot(x,z),r=c.r+.38;if(d<r){const a=d>1e-5?x/d:1,b=d>1e-5?z/d:0,px=c.x+a*r,pz=c.z+b*r;if(valid(px,pz)){nx=px;nz=pz;}else{nx=ox;nz=oz;}const inward=velocity.x*a+velocity.y*b;if(inward<0){velocity.x-=a*inward;velocity.y-=b*inward;}}
    }
    player.position.x=nx;player.position.z=nz;
    const target=supportedHeight(nx,nz,player.position.y,floor,nearby);
    if(motor.grounded&&target>=player.position.y-.07&&target<=player.position.y+motor.stepHeight+.01)player.position.y=target;
    else{
      motor.grounded=false;motor.vy-=16*h;const beforeY=player.position.y;player.position.y+=motor.vy*h;
      if(motor.vy>0){
        // Sweep the head during ascent so a jump cannot pass through a lintel/ceiling.
        navRay.near=0;navRay.far=player.position.y-beforeY+.08;navRay.set(new THREE.Vector3(nx,beforeY+1.65,nz),new THREE.Vector3(0,1,0));
        for(const b of nearby)for(const hit of navRay.intersectObjects(b.meshes,false))if(hit.face){navMatrix.getNormalMatrix(hit.object.matrixWorld);navNormal.copy(hit.face.normal).applyMatrix3(navMatrix).normalize();if(Math.abs(navNormal.y)>.55){player.position.y=Math.min(player.position.y,hit.point.y-1.65-.02);motor.vy=0;}}
      }
      if(player.position.y<=target){player.position.y=target;motor.vy=0;motor.grounded=true;}
    }
  }
  const speed=velocity.length();if(speed>.05){const target=Math.atan2(velocity.x,velocity.y),diff=Math.atan2(Math.sin(target-body.rotation.y),Math.cos(target-body.rotation.y));body.rotation.y+=diff*(reduced?1:1-Math.exp(-18*dt));}
  walkPhase+=speed*dt*2.5;
  if(visitorRig){body.position.y=0;visitorRig.update(dt,{mode:'WALK',speed,sprint:sprinting,grounded:motor.grounded,vy:motor.vy,reduced});body.userData.plumb();}
  else{body.position.y=reduced||!motor.grounded?0:Math.abs(Math.sin(walkPhase))*.04*Math.min(speed,1);legL.rotation.x=reduced?0:Math.sin(walkPhase)*.45*Math.min(speed,1);legR.rotation.x=-legL.rotation.x;}
  lanternSwing.rotation.z=reduced?0:Math.sin(walkPhase+.65)*.13*Math.min(speed/3,1);lanternSwing.rotation.x=reduced?0:Math.cos(walkPhase*.5)*.06*Math.min(speed,1);
  if(!space)bridgeTick();
}

function updateLandmarks(dt){
  CourtyardRuntime.update([...architecturalRecords,...architecturalObstacles],player.position,dt,lightQuality,camera);
  updateCraftControls();
  let closest=null,best=WORLD.INTERACT_DISTANCE;
  for(const lm of landmarks){const entryDistance=Math.hypot(player.position.x-lm.entryPoint.x,player.position.z-lm.entryPoint.z),d=lm.gatePoint?Math.min(entryDistance,Math.hypot(player.position.x-lm.gatePoint.x,player.position.z-lm.gatePoint.z)):entryDistance;if(d<best){best=d;closest=lm;}}
  setNear(started?closest:null);
  updateWorldGate();
  for(const lm of landmarks){
    const d=Math.hypot(player.position.x-lm.entry.x,player.position.z-lm.entry.z),active=lm===nearest;
    const labelTier=window.CourtyardMasterplan?.labelPolicy(lm.index,d,active);
    lm.name.visible=started&&(labelTier?labelTier.visible:d<WORLD.LABEL_DISTANCE);lm.name.material.opacity=labelTier?.opacity??(active?1:.75);
    lm.name.material.color.setHex(active?0xffd6a3:lm.index===0?0xd9bd8c:lm.index===20?0xbacbc3:0xe8e2d5);const factor=labelTier?.scale??(active?1.1:1);lm.name.scale.set(lm.name.userData.baseWidth*factor,(lm.crafted?1.4:3.24)*factor,1);
    lm.activation+=(Number(active)-lm.activation)*(reduced?1:1-Math.exp(-7*dt));
    // Keep the measured model base immovable; activation belongs to light, never to foundations.
    if(lm.model&&!lm.crafted){const limit=lightQuality?WORLD.LOD_MOBILE:WORLD.LOD_DESKTOP;
      const far=lm.index===23?false:d>limit+(lm.model.visible?12:-12);lm.model.visible=!far;lm.model.userData.dressing.visible=!far;lm.lod.visible=far;
    }
    const lit=visited.has(lm.index),breath=reduced?0:Math.sin(elapsed*1.2+lm.index*.7)*.045;
    const body=lm.model||lm.fallback;if(!lm.crafted)body.traverse(o=>{if(o.isMesh){for(const mat of (Array.isArray(o.material)?o.material:[o.material]))if(mat.userData.baseEmission)mat.emissiveIntensity=mat.userData.baseEmission*(lit?1.08:1);}});
    lm.lightHalo.material.opacity=(lit?.065:.04)+lm.activation*.015+breath*.1;lm.marker.material.opacity=active?.7:lit?.4:.16;
    lm.beacon.visible=lit;
    // Blob shadows stay on the ground while the building lifts.
    lm.group.children.forEach(child=>{if(child.material===M.shadow)child.position.y=.025;});
  }
  for(const m of mathMonuments)if(m.model&&!m.crafted){const d=Math.hypot(player.position.x-m.x,player.position.z-m.z),limit=lightQuality?WORLD.LOD_MOBILE:WORLD.LOD_DESKTOP,far=!(viewCache?.lm===m&&cameraState.framing>.01)&&d>limit+(m.model.visible?12:-12);m.model.visible=!far;m.model.userData.dressing.visible=!far;m.lod.visible=far;}
  let zone=-1,min=80;ZONES.forEach((item,i)=>{const d=Math.hypot(player.position.x-item.x,player.position.z-item.z);if(d<min){zone=i;min=d;}});
  const inIsle=MATH_ISLES.find(is=>Math.hypot(player.position.x-is.x,player.position.z-is.z)<is.r+2.5);
  const locationText=nearest?nearest.entry.title:inIsle?inIsle.note:zone<0?'庭心':ZONES[zone].note;
  if($('location').textContent!==locationText)$('location').textContent=locationText;
  const uiKey=inIsle?'isle:'+inIsle.key:zone;
  if(uiKey!==lastUIZone){lastUIZone=uiKey;document.querySelectorAll('[data-zone]').forEach((button,i)=>{const on=!inIsle&&i===zone;button.classList.toggle('active',on);button.setAttribute('aria-pressed',String(on));});}
}
// AABBs include actual face trim and footing, independent of visual LOD.
function subjectBounds(){
 const boxes=[];for(const b of [...architecturalRecords,...architecturalObstacles])if(Math.hypot(player.position.x-b.origin.x,player.position.z-b.origin.z)<Math.max(b.width,b.depth)+25)boxes.push(...b.cameraBoxes);
 if(landmarks[23]?.bounds)boxes.push(landmarks[23].bounds);return boxes;
}
const cameraRay=new THREE.Ray(),rayPoint=new THREE.Vector3(),architectureCameraRay=new THREE.Raycaster();
function segmentHit(a,b,box,margin=0){
  const expanded=margin?box.clone().expandByScalar(margin):box,direction=new THREE.Vector3().subVectors(b,a),length=direction.length();
  if(length<1e-6)return null;cameraRay.set(a,direction.divideScalar(length));
  const hit=cameraRay.intersectBox(expanded,rayPoint);return hit&&hit.distanceTo(a)<length-1e-5?hit.clone():null;
}
function clearCamera(position,target,pad=WORLD.CAMERA_CLEARANCE,space=null){
  const boxes=space?space.cameraBoxes:butterflySea?subjectBounds().filter(b=>b!==landmarks[23].bounds).concat(butterflySea.cameraBoxes):subjectBounds();
  const direction=position.clone().sub(target),requested=direction.length();if(requested<1e-6)return 0;
  direction.divideScalar(requested);let distance=requested;
  // Expanded AABB sweep: only retract along the boom; never move the shoulder target.
  for(const box of boxes){
    const expanded=box.clone().expandByScalar(pad);
    // These are conservative building masses (including open arches). An embedded
    // anchor cannot be solved by ejecting the camera or aiming away from the player.
    if(box.containsPoint(target))continue;
    if(expanded.containsPoint(target)){
      // Inside the clearance shell: allow looking away; looking into the wall retracts.
      if(segmentHit(target,position,box))distance=Math.min(distance,.6);
      continue;
    }
    const hit=segmentHit(target,position,expanded);
    if(hit)distance=Math.min(distance,Math.max(.6,hit.distanceTo(target)-.05));
  }
  if(!space){
    architectureCameraRay.set(target,direction);architectureCameraRay.near=.12;architectureCameraRay.far=distance;
    for(const b of [...architecturalRecords,...architecturalObstacles]){
      if(Math.hypot(target.x-b.origin.x,target.z-b.origin.z)>Math.max(b.width,b.depth)+distance+2)continue;
      const hits=architectureCameraRay.intersectObjects(b.cameraMeshes,false);if(hits.length)distance=Math.min(distance,Math.max(.6,hits[0].distance-Math.max(.18,pad)));
    }
  }
  distance=cameraGroundDistance(target,direction,distance,pad,space);
  position.copy(target).addScaledVector(direction,distance);return distance;
}
function cameraGroundDistance(target,direction,distance,pad=WORLD.CAMERA_CLEARANCE,space=null){
  // Sweep walkable ground/decks too, so upward looks cannot put the eye underground.
  // Open sea uses the water plane, never surfaceHeight's off-island fallback of zero.
  const probe=new THREE.Vector3(),blocked=d=>{
    probe.copy(target).addScaledVector(direction,d);
    const floor=space?space.surfaceHeight(probe.x,probe.z):walkable(probe.x,probe.z)?surfaceHeight(probe.x,probe.z):WORLD.WATER_Y;
    // Near-plane padding varies with aspect ratio; ground clearance must not.
    return probe.y<floor+Math.max(.6,pad);
  };
  for(let d=.25;d<distance+.25;d+=.25){
    const end=Math.min(d,distance);if(!blocked(end))continue;
    let lo=Math.max(0,d-.25),hi=end;
    for(let i=0;i<8;i++){const mid=(lo+hi)/2;if(blocked(mid))hi=mid;else lo=mid;}
    distance=Math.min(distance,Math.max(.6,lo-.05));break;
  }
  return distance;
}
let viewCache=null;
function monumentView(lm){
  if(viewCache&&viewCache.lm===lm&&viewCache.aspect===camera.aspect&&viewCache.box===lm.bounds)return viewCache;
  const box=lm.bounds,size=box.getSize(new THREE.Vector3()),center=box.getCenter(new THREE.Vector3());
  const k=camera.aspect<1?WORLD.VIEW_K_PORTRAIT:WORLD.VIEW_K;
  const minDistance=Math.max(k*size.y,Math.hypot(size.x,size.z)*.5+2);
  const preview=camera.clone(),corners=[];
  // A wider observation lens keeps this 50m sculpture on its unobstructed axial
  // approach; pulling a telephoto portrait camera back enters the inner-ring buildings.
  const viewFov=lm.butterfly?(camera.aspect<1?132:84):WORLD.CAMERA_FOV;preview.fov=viewFov;preview.updateProjectionMatrix();
  for(const x of [box.min.x,box.max.x])for(const y of [box.min.y,box.max.y])for(const z of [box.min.z,box.max.z])corners.push(new THREE.Vector3(x,y,z));
  const base=Math.atan2(-lm.site.ux,-lm.site.uz),boxes=subjectBounds();let chosen=null,bestScore=Infinity;
  // Centre-axis first; only step sideways when another monument obstructs that sightline.
  for(let ring=0;ring<3&&!chosen;ring++)for(let step=0;step<(lm.butterfly?145:49);step++){
    const angle=base+(step?Math.ceil(step/2)*(step%2?1:-1)*Math.PI/(lm.butterfly?72:24):0),dir=new THREE.Vector3(Math.sin(angle),0,Math.cos(angle));
    let distance=Math.max(minDistance,size.y*((lm.butterfly?.68:1.12)+ring*.35));
    for(let attempt=0;attempt<24;attempt++,distance*=1.08){
      const position=center.clone().addScaledVector(dir,distance);position.y=surfaceHeight(position.x,position.z)+2.1;
      const focus=center.clone();focus.y=box.min.y+size.y*(lm.butterfly?(camera.aspect<1?.28:.40):.42);
      // Target ends in free space, immediately outside this building's facing surface.
      cameraRay.set(position,focus.clone().sub(position).normalize());const hit=cameraRay.intersectBox(box,rayPoint);
      const target=hit?hit.clone().addScaledVector(position.clone().sub(hit).normalize(),1.3):focus;
      preview.position.copy(position);preview.lookAt(target);preview.updateMatrixWorld(true);
      const fits=corners.every(c=>{const n=c.clone().project(preview);return n.z<1&&Math.abs(n.x)<.87&&n.y<.82&&n.y>-.90;});
      if(!fits)continue;
      if(boxes.some(b=>b.clone().expandByScalar(1).containsPoint(position)||segmentHit(position,target,b,1)))break;
      const occluded=corners.filter(c=>boxes.some(b=>b!==box&&segmentHit(position,c,b,1))).length;
      const turn=Math.ceil(step/2)*Math.PI/(lm.butterfly?72:24);
      // Architecture favours its processional front; distant islands favour an open panorama.
      const wingOccluded=lm.butterfly?lm.butterfly.observationTargets.filter(point=>[...boxes,...sceneryBounds].some(b=>b!==box&&segmentHit(position,point,b,.2))).length:0;
      const score=wingOccluded*10+turn+occluded*(lm.index>=26?1:.16)+(lm.index<26?Math.max(0,turn-.6)*3:0);
      if(score<bestScore){chosen={position,target,distance,k,fov:viewFov};bestScore=score;}break;
    }
  }
  if(!chosen){const position=center.clone().add(new THREE.Vector3(-lm.site.ux*size.y*2,0,-lm.site.uz*size.y*2));position.y=surfaceHeight(position.x,position.z)+2.1;const target=center.clone();clearCamera(position,target);chosen={position,target,distance:position.distanceTo(center),k};}
  viewCache={...chosen,lm,box,aspect:camera.aspect};return viewCache;
}
const framingRay=new THREE.Raycaster();
function framingSubject(){
  if(butterflySea&&butterflySeaSurface(player.position.x,player.position.z)!==null)return null;
  if(butterflySea){const lm=landmarks[23],t=lm.site,dx=player.position.x-t.x,dz=player.position.z-t.z,along=dx*t.ux+dz*t.uz,side=-dx*t.uz+dz*t.ux;
    if(Math.abs(side)<5&&along>=-t.radius-WORLD.APPROACH_LENGTH-5&&along<3&&Math.cos(cameraState.yaw-Math.atan2(-t.ux,-t.uz))>.65)return lm;}
  if(nearest)return nearest;
  const forward=new THREE.Vector3(-Math.sin(cameraState.yaw),0,-Math.cos(cameraState.yaw));
  let chosen=null,best=Infinity;
  for(const lm of landmarks){const delta=new THREE.Vector3(lm.entry.x-player.position.x,0,lm.entry.z-player.position.z),distance=delta.length();
    if(distance<best&&Math.hypot(player.position.x-lm.entryPoint.x,player.position.z-lm.entryPoint.z)<WORLD.APPROACH_LENGTH+WORLD.INTERACT_DISTANCE&&delta.normalize().dot(forward)>.65){
      // An open arch keeps the close, ceremonial approach; a solid facade releases
      // early so it cannot become a wall-filling view before the interaction radius.
      const eye=player.position.clone();eye.y+=1.6;const aim=new THREE.Vector3(lm.entry.x,lm.groundY+lm.bboxHeight*.25,lm.entry.z),ray=aim.sub(eye);
      framingRay.set(eye,ray.clone().normalize());framingRay.far=ray.length();
      if(framingRay.intersectObject(lm.model||lm.fallback,true).length){chosen=lm;best=distance;}
    }}
  if(chosen)return chosen;
  // At an obstructed shore-side boom, release toward the forward distant monument
  // instead of shrinking the camera into the visitor's back. User look still wins.
  const eye=player.position.clone();eye.y+=1.6;const boom=player.position.clone().addScaledVector(forward,-cameraState.distance);boom.y=surfaceHeight(boom.x,boom.z)+2.1;
  if(subjectBounds().some(b=>b.clone().expandByScalar(1).containsPoint(boom)||segmentHit(eye,boom,b,1))){
    for(const lm of [...landmarks,...mathMonuments]){const center=lm.bounds.getCenter(new THREE.Vector3()),delta=center.sub(player.position);delta.y=0;const distance=delta.length();if(distance<180&&distance<best&&delta.normalize().dot(forward)>.8){chosen=lm;best=distance;}}
  }
  return chosen;
}
function updateCamera(dt){stepOrbit(dt);}
function stepOrbit(dt,space=null){
  if(!started){
    camPosition.set(1.5+Math.sin(elapsed*.045)*.35,2.7,WORLD.TORII_Z+24);
    camTarget.set(0,10,-75);camera.position.copy(camPosition);cameraLook.copy(camTarget);camera.lookAt(camTarget);return;
  }
  if(!space&&butterflySea)document.body.classList.toggle('sea-palace-view',butterflySeaSurface(player.position.x,player.position.z)!==null);
  if(space)cameraState.pitch=THREE.MathUtils.clamp(cameraState.pitch,space.minPitch,WORLD.CAMERA_MAX_PITCH);
  // Input owns yaw/pitch/distance forever. Only the rendered orbit is damped.
  cameraState.framing=0;cameraState.framedPitch=cameraState.pitch;
  const snap=reduced||!cameraState.initialized,turn=snap?1:1-Math.exp(-18*dt);
  const yawDelta=Math.atan2(Math.sin(cameraState.yaw-cameraState.renderYaw),Math.cos(cameraState.yaw-cameraState.renderYaw));
  cameraState.renderYaw+=yawDelta*turn;
  cameraState.renderPitch+=(cameraState.pitch-cameraState.renderPitch)*turn;
  const yaw=cameraState.renderYaw,pitch=cameraState.renderPitch,d=cameraState.distance;
  camTarget.copy(player.position);camTarget.y+=1.55;
  const direction=new THREE.Vector3(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch));
  camPosition.copy(camTarget).addScaledVector(direction,d);
  let softDistance=clearCamera(camPosition,camTarget,WORLD.CAMERA_CLEARANCE,space);
  // Start retracting for an upward input before the damped pitch reaches the floor.
  // This keeps fast tilts on the same 20/s spring instead of hitting the safety clamp.
  if(cameraState.pitch<pitch&&cameraState.pitch<0){
    const aim=new THREE.Vector3(Math.sin(yaw)*Math.cos(cameraState.pitch),Math.sin(cameraState.pitch),Math.cos(yaw)*Math.cos(cameraState.pitch));
    softDistance=Math.min(softDistance,cameraGroundDistance(camTarget,aim,d,WORLD.CAMERA_CLEARANCE,space));
  }
  // The outer clearance shell starts a fast, smooth pull-in before the near plane
  // reaches the wall. A tighter safety sweep also protects abrupt turns/teleports.
  const halfFov=Math.tan(camera.fov*Math.PI/360);
  const nearPad=Math.min(WORLD.CAMERA_CLEARANCE,camera.near*Math.sqrt(1+halfFov*halfFov*(1+camera.aspect*camera.aspect))+.05);
  camPosition.copy(camTarget).addScaledVector(direction,d);
  const safeDistance=clearCamera(camPosition,camTarget,nearPad,space);
  const rate=softDistance<cameraState.effectiveDistance?20:4;
  cameraState.effectiveDistance+=(softDistance-cameraState.effectiveDistance)*(snap?1:1-Math.exp(-rate*dt));
  cameraState.effectiveDistance=Math.max(.6,Math.min(d,safeDistance,cameraState.effectiveDistance));
  camera.position.copy(camTarget).addScaledVector(direction,cameraState.effectiveDistance);
  cameraLook.copy(camTarget);camera.lookAt(cameraLook);cameraState.initialized=true;
  // Portrait WORLD preserves a 56-degree horizontal window for the 40m+ terminal wings.
  // HUB retains its original vertical FOV and sprint behavior exactly.
  const portraitFov=space&&camera.aspect<1?Math.max(WORLD.CAMERA_FOV,THREE.MathUtils.radToDeg(2*Math.atan(Math.tan(THREE.MathUtils.degToRad(28))/camera.aspect))):WORLD.CAMERA_FOV;
  const baseFov=space?THREE.MathUtils.lerp(WORLD.CAMERA_FOV,portraitFov,THREE.MathUtils.smoothstep(-player.position.z,76,100)):WORLD.CAMERA_FOV;
  const viewFov=space?.viewFov?space.viewFov(baseFov):baseFov;
  const targetFov=sprinting&&!modalOpen()?viewFov+6:viewFov;
  if(Math.abs(camera.fov-targetFov)>.001){camera.fov+=(targetFov-camera.fov)*(space&&reduced?1:1-Math.exp(-8*dt));camera.updateProjectionMatrix();}
  updateAvatarFade(dt,cameraState.effectiveDistance,!space&&avatarBlocksInscription());
}

const labelWorld=new THREE.Vector3();
function layoutLabels(){
  const occupied=[];camera.updateMatrixWorld(true);
  for(const m of mathMonuments)m.name.visible=started;
  for(const lm of [nearest,...landmarks.filter(l=>l!==nearest),...mathMonuments]){
    if(!lm||!lm.name.visible)continue;
    // Above the camera-facing top edge: a deep roof cannot cut through the text.
    const b=lm.bounds,c=b.getCenter(new THREE.Vector3()),dx=camera.position.x-c.x,dz=camera.position.z-c.z;
    const reach=Math.min((b.max.x-b.min.x)/2/Math.max(Math.abs(dx),1e-6),(b.max.z-b.min.z)/2/Math.max(Math.abs(dz),1e-6));
    labelWorld.set(c.x+dx*reach,b.max.y+5,c.z+dz*reach);lm.name.parent.worldToLocal(labelWorld);lm.name.position.copy(labelWorld);
    lm.name.getWorldPosition(labelWorld);labelWorld.project(camera);
    const distance=camera.position.distanceTo(lm.name.getWorldPosition(new THREE.Vector3())),unit=innerHeight/(2*Math.tan(camera.fov*Math.PI/360)*Math.max(distance,.1));
    const w=lm.name.scale.x*unit,h=lm.name.scale.y*unit,x=(labelWorld.x+1)*innerWidth/2,y=(1-labelWorld.y)*innerHeight/2;
    const rect={x0:x-w/2-6,x1:x+w/2+6,y0:y-h/2-4,y1:y+h/2+4};
    if(labelWorld.z>1||rect.y0<(innerWidth<760?80:95)||rect.x0<12||rect.x1>innerWidth-12||rect.y1>innerHeight-120||occupied.some(r=>rect.x0<r.x1&&rect.x1>r.x0&&rect.y0<r.y1&&rect.y1>r.y0)){lm.name.visible=false;continue;}
    occupied.push(rect);
    // The portrait sea gate already names this landmark in the interaction card.
    // Keep its layout slot so every other label retains the default placement.
    if(lm.index===23&&lm===nearest&&innerWidth<=760&&camera.aspect<1&&butterflySea&&butterflySeaSurface(player.position.x,player.position.z)!==null)lm.name.visible=false;
  }
}

// ===== Wave2B: scene ownership, scroll transition, and the deliberately empty first world =====
function worldActive(){return WorldHost.state!=='HUB';}
function worldInputBlocked(){return modalOpen()||(worldActive()&&WorldHost.state!=='WORLD');}
function atButterflyGate(){const g=landmarks[23].gatePoint;return started&&!worldActive()&&g&&Math.hypot(player.position.x-g.x,player.position.z-g.z)<=3.6;}
function updateWorldGate(){
  const active=nearest?.index===23&&atButterflyGate();
  $('world-enter').hidden=!active;$('interaction').classList.toggle('world-gate',active);
}
const TransitionDirector=(()=>{
  let phase='idle',time=0,cover=0,failedLoad=false;
  const el=$('world-scroll');
  function paint(v){cover=v;el.style.setProperty('--spread',v);el.style.setProperty('--ink',THREE.MathUtils.smoothstep(v,.15,.95));}
  return {
    get phase(){return phase;},get cover(){return cover;},
    begin(out=false,gate=null){
      reduced=motionQuery.matches;
      phase='cover';time=0;failedLoad=false;el.hidden=false;el.style.transform='';
      const g=gate,p=g?new THREE.Vector3(g.x,g.y+2,g.z).project(camera):new THREE.Vector3();
      const origin=out?50:THREE.MathUtils.clamp((p.x+1)*50,20,80);
      el.style.setProperty('--left',origin+'%');el.style.setProperty('--right',(100-origin)+'%');
      $('scroll-verse').textContent=out?'合卷归途 · 灯火仍在':'一灯入卷 · 万象未生';paint(0);
    },
    tick(dt,ready,swap,done,onFailure){
      time+=dt;
      if(phase==='cover'){
        paint(THREE.MathUtils.smoothstep(Math.min(1,time/(reduced?.28:1.7)),0,1));
        if(cover===1){phase='hold';time=0;}
      }else if(phase==='hold'){
        if(ready==='failed'||time>20){failedLoad=true;onFailure();$('world-notice').textContent='稍后再试';phase='failure';time=0;}
        else if(ready===true){try{swap();phase='reveal';time=0;}catch(error){failedLoad=true;onFailure();$('world-notice').textContent='稍后再试';phase='failure';time=0;}}
      }else if(phase==='reveal'){
        paint(1-THREE.MathUtils.smoothstep(Math.min(1,time/(reduced?.22:.8)),0,1));
        if(cover===0){phase='idle';el.hidden=true;done(!failedLoad);}
      }else if(phase==='failure'){
        // A failed scroll remains open: lift the entire sheet away instead of closing it.
        el.style.transform=`translateY(${-Math.max(0,Math.min(1,(time-.8)/.8))*105}%)`;
        if(time>=1.6){phase='idle';el.hidden=true;done(false);}
      }
    }
  };
})();
window.WorldS=window.WorldS||{};
window.WorldS.butterfly=(()=>{
  let ownScene=null,ctx=null,moonCopy=null,moonDirection=null,moonBaseScale=null,owned=[],exitSign=null,paint=null,monument=null,reveal=null,homeward=null;
  // At [0,0,-120], the 64m sightline frames the full flap envelope with a gentle upward look.
  const terminal={z:-184,y:22,inner:26,outer:65,viewZ:-120};
  const space={minPitch:-1.45,surfaceHeight:()=>0,walkable:(x,z)=>{
    const r=Math.hypot(x,z-terminal.z);
    const platform=Math.abs(x)<=15&&z<=-113&&z>=terminal.viewZ;
    const shoulder=Math.abs(x)>=10&&Math.abs(x)<=15&&z<=-113&&z>=-139;
    const sideCourt=shoulder||r<=terminal.outer&&(z<=-148||z>=terminal.viewZ||Math.abs(x)>=10);
    return r>=terminal.inner&&((Math.abs(x)<=3.8&&z<=2&&z>=terminal.viewZ)||platform||sideCourt);
  },colliders:[{x:0,z:terminal.z,r:terminal.inner-.38}],cameraBoxes:[],
    easeArrival(v){
      // A low rim ends the axial walk; the two open shoulders lead into the court.
      if(Math.abs(player.position.x)<10&&player.position.z>=terminal.viewZ&&v.y<0)
        v.y*=Math.min(1,Math.sqrt(Math.max(0,player.position.z-terminal.viewZ)/8));
    },
    viewFov(base){
      // The biological display no longer needs the giant sculpture's wide lens.
      // Narrow the portrait arrival lens smoothly, without changing look input.
      const arrival=THREE.MathUtils.smoothstep(-player.position.z,76,104);
      return THREE.MathUtils.lerp(base,Math.min(base,camera.aspect<1?60:WORLD.CAMERA_FOV),arrival);
    }};
  function interruptReveal(){
    if(!reveal?.active)return;
    reveal.active=false;reveal.interrupted=true;
    // Hand off the visible pose, not the ahead-of-spring target; no residual automated tilt.
    cameraState.yaw=cameraState.renderYaw;cameraState.pitch=cameraState.renderPitch;
  }
  function updateReveal(dt){
    if(!reveal.seen&&Math.abs(player.position.x)<9&&player.position.z<-118.5&&player.position.z>=terminal.viewZ-.1){
      reveal.seen=true;
      if(lookActive){reveal.interrupted=true;return;}
      Object.assign(reveal,{active:true,time:0,duration:reduced?.32:3.2,
        yaw:cameraState.yaw,pitch:cameraState.pitch});
      monument.awakened=1;
    }
    if(!reveal.active)return;
    reveal.time+=Math.max(0,dt);
    if(reduced)reveal.duration=Math.min(reveal.duration,.32);
    const t=Math.min(1,reveal.time/reveal.duration),ease=t*t*t*(t*(t*6-15)+10);
    const turn=Math.atan2(Math.sin(-reveal.yaw),Math.cos(-reveal.yaw));
    cameraState.yaw=reveal.yaw+turn*ease;
    cameraState.pitch=THREE.MathUtils.lerp(reveal.pitch,-.24,ease);
    if(reduced){monument.awakened=1;monument.bloom=Math.max(monument.bloom,.12+.88*ease);}
    if(t===1)reveal.active=false;
  }
  const own=o=>{owned.push(o);return o;};
  const pigments=['#345c99','#38998e','#b29152','#9d4c70'];
  // Wave2B-3b — 月白 / 暖萤 / 朱砂, four owned batches, no textures or camera writes.
  // Gate: 18x8m additive, distance transmission >=.72; soft HDR jambs feed existing bloom and clear the distant avatar.
  // Near compensation and zero-alpha borders keep the moonlight soft when walking into it.
  // Guide: four open lobes, 1.33m wingspan at y=4.1..4.5; warm tips share its single mesh.
  // Thread: .24m feathered ribbon at y=.04, meanders +/-1.05m past the avatar silhouette.
  // Fireflies: 120 desktop / 48 mobile, one Points, slow +Z flow. Reduced holds all motion.
  // Finite nonvisual QA: /tmp/w2b3b-check.cjs -> /tmp/w2b3-report.json; no rAF/server/capture.
  function createHomeward(){
    const mobile=paint.settings.mobile,fade={value:0},time={value:0};
    const material=(vertexShader,fragmentShader,extra={})=>own(new THREE.ShaderMaterial({
      uniforms:{fade,time,...extra},vertexShader,fragmentShader,
      transparent:true,depthWrite:false,side:THREE.DoubleSide,toneMapped:false,fog:false
    }));
    const vertex=`varying vec3 vPaper;varying vec2 vUv;varying float vDistance;
      void main(){vPaper=position;vUv=uv;vec4 mvPosition=modelViewMatrix*vec4(position,1.);
        vDistance=length(mvPosition.xyz);gl_Position=projectionMatrix*mvPosition;}`;
    // Four leaf-shaped open strokes plus five soft warm tips, all in the same geometry/material.
    const strokes=[],colors=[],halos=[],uvs=[],blue=new THREE.Color(pigments[0]).convertSRGBToLinear(),gold=new THREE.Color(2.6,1.8,.72);
    function stroke(a,b,width=.010,warm=false){
      const dx=b[0]-a[0],dy=b[1]-a[1],s=width/Math.max(.001,Math.hypot(dx,dy)),d=[-dy*s,dx*s,0];
      const A=a.map((v,i)=>v+d[i]),B=a.map((v,i)=>v-d[i]),C=b.map((v,i)=>v+d[i]),D=b.map((v,i)=>v-d[i]);
      for(const p of [A,B,C,B,D,C]){strokes.push(...p);colors.push(...(warm?gold:blue).toArray());halos.push(0);uvs.push(0,0);}
    }
    function glow(x,y,r){
      for(const [u,v] of [[-1,-1],[1,-1],[-1,1],[1,-1],[1,1],[-1,1]]){
        strokes.push(x+u*r,y+v*r,-.015);colors.push(2.6,1.8,.72);halos.push(1);uvs.push(u,v);
      }
    }
    for(const side of [-1,1])for(const upper of [false,true]){
      let last=[0,0,0];
      for(let j=1;j<=18;j++){
        const t=j/18*Math.PI,next=[side*Math.sin(t)*(upper?.35:.25),Math.sin(t)*(upper?.29:-.22)+Math.sin(2*t)*.076,0];
        if(j%8!==0&&j<18)stroke(last,next,.009,j>=7&&j<=10);last=next;
      }
      stroke([0,0,0],[side*.20,upper?.15:-.09,0],.005);
      glow(side*(upper?.34:.24),upper?.29:-.22,.065);
    }
    stroke([0,-.09,0],[0,.10,0],.012,true);glow(0,0,.09);
    for(const side of [-1,1])stroke([0,.075,0],[side*.065,.18,0],.005,true);
    const guideGeometry=own(new THREE.BufferGeometry());
    for(const [name,data,size] of [['position',strokes,3],['color',colors,3],['halo',halos,1],['uv',uvs,2]])guideGeometry.setAttribute(name,new THREE.Float32BufferAttribute(data,size));
    const guide=new THREE.Mesh(guideGeometry,material(`uniform float time;attribute vec3 color;attribute float halo;varying vec3 vColor;varying float vHalo;varying vec2 vUv;
      void main(){vColor=color;vHalo=halo;vUv=uv;vec3 p=position;float flap=.25+.22*sin(time*3.4);p.x*=cos(flap);p.z+=abs(position.x)*sin(flap);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }`,`uniform float fade;varying vec3 vColor;varying float vHalo;varying vec2 vUv;
      void main(){float soft=1.-smoothstep(.05,1.,length(vUv));
        gl_FragColor=vec4(vColor,fade*mix(.94,soft*.68,vHalo));
        #include <encodings_fragment>
      }`));guide.name='scroll-return-guide';guide.scale.setScalar(1.9);
    const ribbon=[],ribbonUV=[];
    for(let i=0;i<240;i++)for(const [step,side] of [[0,-1],[0,1],[1,-1],[0,1],[1,1],[1,-1]]){
      const z=1+(terminal.z+3)*(i+step)/240;
      ribbon.push(Math.cos(z*.14)*1.05*THREE.MathUtils.smoothstep(Math.abs(z-1),0,8)+side*.12,.04,z);ribbonUV.push((side+1)/2,(i+step)/240);
    }
    const threadGeometry=own(new THREE.BufferGeometry());threadGeometry.setAttribute('position',new THREE.Float32BufferAttribute(ribbon,3));threadGeometry.setAttribute('uv',new THREE.Float32BufferAttribute(ribbonUV,2));
    const thread=new THREE.Mesh(threadGeometry,material(vertex,`uniform float fade;uniform float time;varying vec3 vPaper;varying vec2 vUv;varying float vDistance;
      void main(){float edge=1.-smoothstep(.20,.5,abs(vUv.x-.5));
        float breath=.68+.20*sin(vPaper.z*2.7-time*.45);
        float transmission=.40+.60*exp(-.016*.016*vDistance*vDistance);
        gl_FragColor=vec4(1.6,.13,.045,fade*.58*edge*breath*transmission);
        #include <encodings_fragment>
      }`));thread.name='scroll-return-thread';thread.material.blending=THREE.AdditiveBlending;
    const count=mobile?48:120,points=[];
    for(let i=0;i<count;i++)points.push((i%2?1:-1)*(1.15+(i%9)*.19),.50+(i%7)*.17,-120+(i+.5)*121/count);
    const flyGeometry=own(new THREE.BufferGeometry());flyGeometry.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
    const fireflies=new THREE.Points(flyGeometry,material(`uniform float time;uniform float pixels;varying float vGlow;varying float vDistance;
      void main(){vec3 p=position;p.z=-120.+mod(position.z+120.+time*.62,121.);p.x+=sin(time*.43+position.z)*.12;p.y+=sin(time*.65+position.z*.3)*.16;
        vGlow=.58+.16*sin(time*.85+position.z);vec4 mvPosition=modelViewMatrix*vec4(p,1.);vDistance=length(mvPosition.xyz);gl_Position=projectionMatrix*mvPosition;
        gl_PointSize=pixels*clamp(160./max(1.,-mvPosition.z),4.5,12.);
      }`,`uniform float fade;varying float vGlow;varying float vDistance;
      void main(){float a=1.-smoothstep(.02,.5,length(gl_PointCoord-.5));
        float transmission=.35+.65*exp(-.016*.016*vDistance*vDistance);
        gl_FragColor=vec4(1.7,1.08,.34,fade*vGlow*a*transmission);
        #include <encodings_fragment>
      }`,{pixels:{value:Math.min(renderer.getPixelRatio(),mobile?1.25:2)}}));fireflies.name='scroll-return-fireflies';fireflies.frustumCulled=false;fireflies.material.blending=THREE.AdditiveBlending;
    const homeGate=new THREE.Mesh(own(new THREE.PlaneGeometry(18,8)),material(vertex,`uniform float fade;varying vec2 vUv;varying float vDistance;
      void main(){vec2 p=vUv*2.-1.;
        float edge=(1.-smoothstep(.52,1.,abs(p.x)))*(1.-smoothstep(.58,1.,abs(p.y)));
        float veil=.52*exp(-1.7*p.x*p.x-1.1*p.y*p.y);
        float curtain=3.15*exp(-.65*p.x*p.x-2.4*p.y*p.y);
        float foot=.22*exp(-2.2*p.x*p.x-45.*(p.y+.70)*(p.y+.70));
        // Distance loss has a floor. The approach softens the core without a temporal pulse.
        float transmission=.72+.28*exp(-vDistance*.025);
        float approach=.55+.45*smoothstep(8.,35.,vDistance);
        gl_FragColor=vec4(vec3(1.,.94,.78)*(veil+curtain+foot)*transmission*approach,fade*edge);
        #include <encodings_fragment>
      }`));homeGate.name='scroll-return-home-gate';homeGate.position.set(0,4,1);homeGate.material.blending=THREE.AdditiveBlending;
    // Paper is transparent too: explicit ordering preserves the light, depth test preserves the avatar.
    for(const o of [guide,thread,fireflies,homeGate]){o.visible=false;o.renderOrder=o===homeGate?2:3;ownScene.add(o);}
    homeward={returning:false,exiting:false,elapsed:0,front:-Infinity,launch:null,guide,thread,fireflies,homeGate,fade,time};
  }
  function beginHomeward(){
    const h=homeward;h.returning=true;h.front=player.position.z;
    h.launch=new THREE.Vector3(.55,4.3,player.position.z+5);
    h.guide.position.copy(h.launch);
    for(const o of [h.guide,h.thread,h.fireflies,h.homeGate])o.visible=true;
    // Returning cannot start a deferred reveal or write any camera pose, even if E interrupted arrival.
    if(reveal.active){reveal.active=false;reveal.interrupted=true;}reveal.seen=true;
    $('world-exit-hint').textContent='随蝶归来 · 至月白处合卷';$('world-exit').textContent='即刻合卷 · E';
    updateHomeward(0);
  }
  function updateHomeward(dt){
    const h=homeward;if(!h?.returning||h.exiting)return;
    h.elapsed+=Math.max(0,dt);h.fade.value=THREE.MathUtils.smoothstep(h.elapsed,0,reduced?.3:1.6);
    if(!reduced)h.time.value+=Math.max(0,dt);
    const t=reduced?0:h.time.value;h.front=Math.max(h.front,player.position.z);
    // Monotone progress: wait for a backtracking walker instead of following them to the far end.
    const near=h.front>-7;
    const x=reduced?.55:.55+Math.sin(t*.62)*.16+Math.sin(t*.21)*.03,y=near?3.4:4.3;
    const arrival=reduced?1:THREE.MathUtils.smoothstep(h.elapsed,0,1.8);
    h.guide.position.set(THREE.MathUtils.lerp(h.launch.x,x,arrival),THREE.MathUtils.lerp(h.launch.y,y+(reduced?0:Math.sin(t*.9)*.20),arrival),Math.min(h.homeGate.position.z,h.front+THREE.MathUtils.lerp(5,6,arrival)));
    h.guide.rotation.set(0,reduced?0:Math.sin(t*.55)*.22,reduced?0:Math.sin(t*.62)*.12);
    // Armed only at the far end; the enter spawn at z=0 can never close an outbound scroll.
    if(player.position.z>=-.8&&Math.abs(player.position.x)<=3.8){h.exiting=true;ctx.requestExit();}
  }
  // The history is spatial, shared by every brush mark, and belongs only to this scroll.
  function createInkScroll(){
    const mobile=touch||matchMedia('(pointer:coarse)').matches;
    // Portrait sightlines meet the margins farther ahead: extend the brush length, not the camera.
    const settings={mobile,radius:mobile?7:11,stretchZ:mobile?3.2:1.4,extent:mobile?12:20,width:mobile?32:64,height:mobile?72:144,canvas:mobile?256:512,
      mountainLayers:mobile?2:3,plantClusters:mobile?108:156,butterflies:mobile?34:48,retention:.54,retentionMax:.68,progress:0};
    // Cover every reachable lamp footprint; tighter lateral texels preserve the mobile edge wash.
    const {width,height}=settings,data=new Uint8Array(width*height*4),peak=new Float32Array(width*height),stored=new Float32Array(width*height);
    const texture=own(new THREE.DataTexture(data,width,height,THREE.RGBAFormat));
    texture.minFilter=texture.magFilter=THREE.LinearFilter;texture.generateMipmaps=false;texture.needsUpdate=true;
    const lamp=new THREE.Vector3(),colors=pigments.map(c=>new THREE.Color(c).convertSRGBToLinear());
    const uniforms=THREE.UniformsUtils.merge([THREE.UniformsLib.fog]);
    Object.assign(uniforms,{scrollHistory:{value:texture},scrollLamp:{value:lamp},scrollRadius:{value:settings.radius},scrollStretchZ:{value:settings.stretchZ},scrollExtent:{value:settings.extent}});
    const material=own(new THREE.ShaderMaterial({uniforms,transparent:true,depthWrite:false,side:THREE.DoubleSide,fog:true,toneMapped:false,
      vertexShader:`attribute vec3 ink;attribute vec3 pigment;attribute float wash;attribute float receptive;
        varying vec3 vInk;varying vec3 vPigment;varying float vWash;varying float vReceptive;varying vec3 vPaper;
        #include <fog_pars_vertex>
        void main(){vInk=ink;vPigment=pigment;vWash=wash;vReceptive=receptive;vPaper=(modelMatrix*vec4(position,1.)).xyz;
          vec4 mvPosition=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mvPosition;
          #include <fog_vertex>
        }`,
      fragmentShader:`uniform sampler2D scrollHistory;uniform vec3 scrollLamp;uniform float scrollRadius;uniform float scrollStretchZ;uniform float scrollExtent;
        varying vec3 vInk;varying vec3 vPigment;varying float vWash;varying float vReceptive;varying vec3 vPaper;
        #include <fog_pars_fragment>
        void main(){vec2 uv=vec2((vPaper.x+scrollExtent)/(scrollExtent*2.),(8.-vPaper.z)/144.);
          float memory=texture2D(scrollHistory,uv).r;
          // Broad near-road core, feathered along the paper; identical metric in updateInk/inkAt.
          float light=1.-smoothstep(scrollRadius*.62,scrollRadius,length((vPaper.xz-scrollLamp.xz)/vec2(1.3,scrollStretchZ)));
          float painted=max(memory,light)*vReceptive;
          float alpha=mix(vWash*.78,min(.98,vWash*1.75+.22),painted);
          gl_FragColor=vec4(mix(vInk,vPigment,painted),alpha);
          #include <tonemapping_fragment>
          #include <encodings_fragment>
          #include <fog_fragment>
        }` }));
    const batches=[{name:'scroll-mountain-washes',p:[],ink:[],pigment:[],wash:[],receptive:[]},{name:'scroll-brush-lines',p:[],ink:[],pigment:[],wash:[],receptive:[]}];
    const marks=[];let receptive=0;
    let seed=2381;const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
    function vertex(batch,p,tone,color,alpha){batch.p.push(...p);batch.ink.push(tone,tone,tone);batch.pigment.push(...colors[color].toArray());batch.wash.push(alpha);batch.receptive.push(receptive);}
    function triangle(batch,a,b,c,tone,color,alpha){for(const [i,p]of [a,b,c].entries())vertex(batch,p,tone,color,Array.isArray(alpha)?alpha[i]:alpha);}
    function stroke(a,b,width,color=0,alpha=.65,tone=.10){
      const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2];
      // Upright strokes spread in XY; ground calligraphy spreads in XZ.
      const ground=Math.abs(dy)<.001&&a[1]<.15,scale=width/Math.max(.001,Math.hypot(dx,ground?dz:dy));
      const d=ground?[-dz*scale,0,dx*scale]:[-dy*scale,dx*scale,0];
      const A=a.map((v,i)=>v+d[i]),B=a.map((v,i)=>v-d[i]),C=b.map((v,i)=>v+d[i]),D=b.map((v,i)=>v-d[i]);
      triangle(batches[1],A,B,C,tone,color,alpha);triangle(batches[1],B,D,C,tone,color,alpha*.88);
    }
    // Broken ridges, broad empty intervals, and washes that disappear toward their feet.
    for(let layer=settings.mountainLayers-1;layer>=0;layer--)for(const side of [-1,1])for(let bay=0;bay<5;bay++){
      const start=7-bay*29-random()*7,length=19+random()*13,ridge=[];
      for(let j=0;j<=12;j++){
        const t=j/12,z=start-t*length,x=side*(5.8+layer*8+Math.sin(t*4+bay)*1.1);
        const y=.12+Math.pow(Math.sin(t*Math.PI),.8)*(2.4+layer*2.8)*( .65+random()*.65 );ridge.push([x,y,z]);
      }
      for(let j=0;j<12;j++){
        const A=ridge[j],B=ridge[j+1],C=[A[0]+side*3,-.035,A[2]],D=[B[0]+side*3,-.035,B[2]],alpha=.27-layer*.065;
        triangle(batches[0],A,C,B,.13+layer*.05,0,[alpha,0,alpha]);triangle(batches[0],C,D,B,.13+layer*.05,0,[0,0,alpha]);
        if(j%5!==3)stroke(A,B,.016-layer*.003,0,.30-layer*.055,.12+layer*.06);
      }
      marks.push({kind:'mountain',position:ridge[6],color:0});
    }
    // Nearby brushwork stays in the same two batches; distant ridges remain unpainted.
    // On phones the low hems and open butterflies sit nearer the visible paper center.
    receptive=1;
    for(let i=0;i<settings.plantClusters;i++){
      const z=1-i*118/settings.plantClusters+(random()-.5)*1.8,side=i%2?1:-1,x=side*(settings.mobile?2.8+random()*.8:3.65+random()*1.6),color=i%7===0?3:i%5===0?0:i%3===0?2:1;
      const h=.4+random()*1.45,base=[x,.025,z];
      for(let twig=0;twig<3+Math.floor(random()*3);twig++){
        const tip=[x+(random()-.5)*1.3,h*(.45+random()*.7),z+(random()-.5)*.6];
        const mid=base.map((v,k)=>v+(tip[k]-v)*.52);mid[0]+=side*.12;
        stroke(base,mid,.024,color,.66);stroke(mid,tip,.016,color,.53);
        const leaf=[tip[0]+side*.20,tip[1]-.16,tip[2]+.10];stroke(mid,leaf,.029,color,.54);
        // Tapered leaf washes give the awakened ink area, without closing the open butterflies.
        const blade=[leaf[0]+side*.28,leaf[1]+.13,leaf[2]],belly=[mid[0]+side*.16,mid[1]+.16,mid[2]+.02];
        triangle(batches[1],mid,belly,blade,.13,color,[.24,.40,.22]);
      }
      if(i%8===0){const tip=[x+side*.65,h+1.4,z];stroke(base,tip,.035,color,.48);for(let k=1;k<5;k++){
        const node=base.map((v,j)=>v+(tip[j]-v)*k/5);stroke(node,[node[0]-side*.6,node[1]+.35,node[2]+.12],.013,color,.5);
      }}
      marks.push({kind:'plant',position:[x,h*.5,z],color});
    }
    // Four open lobes, missing pen strokes and a few unfinished veins; never solid wings.
    for(let i=0;i<settings.butterflies;i++){
      const z=-3-i*111/settings.butterflies,x=(i%2?1:-1)*(settings.mobile?1.25+random()*.85:2.65+random()*1.6),y=1.0+random()*1.5,size=.48+random()*.48,color=i%4===0?3:i%3===0?2:0;
      const point=(u,v)=>[x+u*size,y+v*size,z+u*size*.25];
      for(const side of [-1,1])for(const upper of [false,true]){
        let last=point(0,0);
        for(let j=1;j<=18;j++){
          const t=j/18*Math.PI,spread=Math.sin(t)*(upper?1.15:.82),lift=Math.sin(t)*(upper?.95:-.70)+Math.sin(2*t)*.25;
          const next=point(side*spread,lift);if((j+i)%8!==0&&j<18)stroke(last,next,.019,color,.60);last=next;
        }
        if((i+side)%3!==0)stroke(point(0,0),point(side*.65,upper?.5:-.3),.011,color,.40);
      }
      stroke(point(0,-.30),point(0,.32),.012,color,.58);
      stroke(point(0,.25),point(-.22,.58),.007,color,.37);
      marks.push({kind:'butterfly',position:[x,y,z],color});
    }
    // Broken ochre hems and paired leaves stitch the corridor together, with breathing gaps.
    for(let i=0;i<120;i++)for(const side of [-1,1]){
      if(i%9>6)continue;const z=1-i,x=side*((settings.mobile?2.7:3.79)+Math.sin(i*.34)*.08);
      stroke([x,.014,z],[x+side*.035,.014,z-.72],.027,2,.44);
      if(i%3===0)for(const k of [0,1])stroke([x,.018,z-k*.26],[x+side*.24,.018,z-k*.26-.18],.042,i%4,.38);
      marks.push({kind:'edge',position:[x,.014,z],color:2});
    }
    for(const batch of batches){
      const geometry=own(new THREE.BufferGeometry());
      for(const [name,values,size]of [['position',batch.p,3],['ink',batch.ink,3],['pigment',batch.pigment,3],['wash',batch.wash,1],['receptive',batch.receptive,1]])geometry.setAttribute(name,new THREE.Float32BufferAttribute(values,size));
      geometry.computeBoundingSphere();const mesh=new THREE.Mesh(geometry,material);mesh.name=batch.name;mesh.renderOrder=batch===batches[0]?1:2;ownScene.add(mesh);
    }
    paint={settings,data,peak,stored,texture,lamp,marks,material};
  }
  function updateInk(dt){
    player.updateWorldMatrix(true,true);playerLight.getWorldPosition(paint.lamp);
    const {settings:s,peak,stored,data,lamp}=paint;let dirty=false;
    // Only touched texels mature: the unvisited paper stays exactly ink, even at the finale.
    s.progress=Math.max(s.progress,THREE.MathUtils.clamp(-player.position.z/118,0,1));
    const retention=THREE.MathUtils.lerp(s.retention,s.retentionMax,Math.pow(s.progress,1.4));
    for(let row=0;row<s.height;row++)for(let col=0;col<s.width;col++){
      const i=row*s.width+col,x=(col+.5)*s.extent*2/s.width-s.extent,z=8-(row+.5)*144/s.height;
      const light=1-THREE.MathUtils.smoothstep(Math.hypot((x-lamp.x)/1.3,(z-lamp.z)/s.stretchZ),s.radius*.62,s.radius);
      peak[i]=Math.max(peak[i],light);
      stored[i]=Math.max(light,Math.min(retention,peak[i]),stored[i]-Math.max(0,dt)*.38);
      const value=Math.round(stored[i]*255);if(value!==data[i*4]){data[i*4]=value;dirty=true;}
    }
    if(dirty)paint.texture.needsUpdate=true;
  }
  // Lazy CPU-only templates. Each visit owns and releases its GPU resources.
  const monumentTemplates=new Map();
  const monumentLoads={requests:0,loaded:0,failed:0};
  function monumentSource(){
    return (touch||innerWidth<=600||lightQuality)?'PapilioMachaon-Web-Compact.glb':'PapilioMachaon-Web.glb';
  }
  function loadMonumentTemplate(source){
    if(!monumentTemplates.has(source)){
      monumentLoads.requests++;
      const pending=new Promise((resolve,reject)=>gltfLoader.load('assets/models/'+source,g=>{
        monumentLoads.loaded++;resolve(g.scene);
      },undefined,error=>{monumentLoads.failed++;reject(error);}));
      monumentTemplates.set(source,pending);
      pending.catch(()=>{if(monumentTemplates.get(source)===pending)monumentTemplates.delete(source);});
    }
    return monumentTemplates.get(source);
  }
  function mountMonument(template,m){
    if(monument!==m||!ownScene)return;
    const model=template.clone(true);
    // Authored in metres (6.8cm). This gallery display is enlarged, not life-size.
    // Rotate the dorsal surface toward +Z and the head upward, without deforming anatomy.
    model.rotation.x=Math.PI/2;model.scale.setScalar(8/.068);
    const box=new THREE.Box3().setFromObject(model),center=box.getCenter(new THREE.Vector3());
    model.position.sub(center);
    const geometries=new Map(),materials=new Map(),textures=new Map();
    function ownedMaterial(source){
      if(materials.has(source))return materials.get(source);
      const material=own(source.clone());materials.set(source,material);
      for(const key of Object.keys(material))if(material[key]?.isTexture){
        const sourceTexture=material[key];
        if(!textures.has(sourceTexture)){
          const texture=own(sourceTexture.clone());texture.needsUpdate=true;textures.set(sourceTexture,texture);
        }
        material[key]=textures.get(sourceTexture);
      }
      material.fog=false;material.transparent=true;material.opacity=0;m.materials.push(material);
      return material;
    }
    model.traverse(o=>{
      if(!o.isMesh)return;
      if(!geometries.has(o.geometry))geometries.set(o.geometry,own(o.geometry.clone()));
      o.geometry=geometries.get(o.geometry);
      o.material=Array.isArray(o.material)?o.material.map(ownedMaterial):ownedMaterial(o.material);
    });
    model.name='scroll-papilio-machaon';
    m.model=model;m.root.add(model);updateMonument(0);
  }
  function createMonument(){
    const mobile=paint.settings.mobile;
    const root=new THREE.Group();root.name='scroll-biological-butterfly';root.position.set(0,8.7,-151);ownScene.add(root);
    const m=monument={root,model:null,materials:[],time:0,bloom:.12,awakened:0,fade:0,source:monumentSource(),displayWingspan:8};
    // Local diffuse illumination keeps the photograph-derived pigment legible.
    const accent=new THREE.SpotLight(0xfff4dc,mobile?1.05:1.25,45,.65,.7,1);
    accent.name='scroll-biological-accent';accent.position.set(8,10,-131);accent.target.position.copy(root.position);
    ownScene.add(accent,accent.target);
    loadMonumentTemplate(m.source).then(template=>mountMonument(template,m)).catch(error=>{
      if(monument===m){$('butterfly-source').textContent='金凤蝶暂未加载 · 返回后可重试';console.warn('金凤蝶未加载',error);}
    });
    const courtMaterial=own(new THREE.MeshBasicMaterial({color:0xded4b9,transparent:true,depthWrite:false,side:THREE.DoubleSide}));
    courtMaterial.onBeforeCompile=shader=>{shader.vertexShader='varying vec2 vCourt;\n'+shader.vertexShader;shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vCourt=uv*2.-1.;');shader.fragmentShader='varying vec2 vCourt;\n'+shader.fragmentShader;shader.fragmentShader=shader.fragmentShader.replace('#include <dithering_fragment>','gl_FragColor.a*=1.-smoothstep(.88,1.,length(vCourt));\n#include <dithering_fragment>');};
    const court=new THREE.Mesh(own(new THREE.RingGeometry(terminal.inner,terminal.outer+.6,mobile?48:80)),courtMaterial);court.name='scroll-terminal-silk';court.rotation.x=-Math.PI/2;court.position.set(0,-.018,terminal.z);ownScene.add(court);
    const platform=new THREE.Mesh(own(new THREE.CircleGeometry(1,mobile?48:80)),courtMaterial);
    platform.name='scroll-observation-platform';platform.rotation.x=-Math.PI/2;platform.scale.set(15,5,1);platform.position.set(0,-.006,-116);ownScene.add(platform);
    const rim=[];
    for(let i=0;i<32;i++){const a=-9+i*18/32,b=-9+(i+1)*18/32;rim.push(a,.16,-120,b,.16,-120);}
    const rimGeometry=own(new THREE.BufferGeometry());rimGeometry.setAttribute('position',new THREE.Float32BufferAttribute(rim,3));
    const rimLines=new THREE.LineSegments(rimGeometry,own(new THREE.LineBasicMaterial({color:0xa89875,transparent:true,opacity:.55})));
    rimLines.name='scroll-platform-rim';ownScene.add(rimLines);
  }
  function updateMonument(dt){
    const m=monument;m.time+=Math.max(0,dt);
    const proximity=1-THREE.MathUtils.smoothstep(Math.hypot(player.position.x,player.position.z-terminal.z),65,88);
    // Once kindled, color remains on the return walk, even if the GLB is still loading.
    m.awakened=Math.max(m.awakened,proximity);const target=.12+.88*m.awakened;
    m.bloom+=(target-m.bloom)*(1-Math.exp(-Math.max(0,dt)*1.6));
    if(!m.model)return;
    m.fade=Math.min(1,m.fade+Math.max(0,dt)/.55);
    for(const material of m.materials){
      material.opacity=m.fade;
      if(material.transparent&&m.fade===1){material.transparent=false;material.needsUpdate=true;}
    }
  }

  function updateInscription(){
    // Aspect-only world placement: the title rests centered below the wings, above the silk.
    // It never follows the camera pose; all aspects share the same arrival axis.
    const compact=THREE.MathUtils.smoothstep(camera.aspect,.75,1);
    exitSign.scale.setScalar(1-.4*compact);
    exitSign.position.set(0,3.4+2.3*compact,terminal.z+3);
  }
  function updateScrollMoon(){
    // Only this owned sky moves to the butterfly's upper-right; HUB sky is untouched.
    moonCopy.position.copy(camera.position).add(moonDirection);
    moonCopy.scale.copy(moonBaseScale);
  }
  // Read-only evidence uses the same texel interpolation and pigment values as the GPU.
  function inkAt(x,z,color=0){
    if(!paint)return null;const {settings:s,data,lamp}=paint;
    const u=THREE.MathUtils.clamp((x+s.extent)/(s.extent*2)*s.width-.5,0,s.width-1),v=THREE.MathUtils.clamp((8-z)/144*s.height-.5,0,s.height-1);
    const a=Math.floor(u),b=Math.floor(v),sample=(c,r)=>data[(Math.min(s.height-1,r)*s.width+Math.min(s.width-1,c))*4]/255;
    const memory=THREE.MathUtils.lerp(THREE.MathUtils.lerp(sample(a,b),sample(a+1,b),u-a),THREE.MathUtils.lerp(sample(a,b+1),sample(a+1,b+1),u-a),v-b);
    const light=1-THREE.MathUtils.smoothstep(Math.hypot((x-lamp.x)/1.3,(z-lamp.z)/s.stretchZ),s.radius*.62,s.radius),amount=Math.max(memory,light);
    const target=new THREE.Color(pigments[color]).convertSRGBToLinear(),rgb=new THREE.Color(.10,.10,.10).lerp(target,amount).convertLinearToSRGB().toArray().map(v=>Math.round(v*255));
    return {x,z,memory,light,amount,pigment:pigments[color],rgb};
  }
  return {
    get minPitch(){return space.minPitch;},title:'素墨长卷',get gatePoint(){return landmarks[23].gatePoint;},
    get scene(){return ownScene;},get resources(){return owned.length;},get monumentLoads(){return {...monumentLoads};},get biologicalButterfly(){return monument?{source:monument.source,loaded:!!monument.model,displayWingspan:monument.displayWingspan,position:monument.root.position.toArray(),fade:monument.fade}:null;},interruptReveal,
    get ink(){return paint?{settings:{...paint.settings},lamp:paint.lamp.toArray(),marks:paint.marks.map(m=>({...m,position:[...m.position]}))}:null;},inkAt,
    preload(onProgress){onProgress?.(1);return Promise.resolve();},
    enter(context){
      ctx=context;reveal={seen:false,active:false,interrupted:false,time:0,input:''};ownScene=new THREE.Scene();ownScene.name='butterfly-ink-scroll';
      ownScene.background=new THREE.Color(0xd4cfbd).convertSRGBToLinear();ownScene.fog=new THREE.FogExp2(ownScene.background,.016);
      createInkScroll();createMonument();createHomeward();
      $('world-exit').textContent='合卷归途 · E';$('world-exit-hint').textContent='卷尽处，亦是来处';
      $('butterfly-source').innerHTML='金凤蝶 · 观览放大 · <a href="assets/models/PapilioMachaon-ATTRIBUTION.md?v=60a6257775714399" target="_blank" rel="noopener">照片：Didier Descouens / MHNT · CC BY-SA 4.0</a>';
      const paper=document.createElement('canvas');paper.width=paper.height=paint.settings.canvas;const pc=paper.getContext('2d');
      pc.fillStyle='#ded4b9';pc.fillRect(0,0,paper.width,paper.height);
      for(let i=0;i<2600;i++){const x=(i*73.31)%paper.width,y=(i*137.17)%paper.height;pc.fillStyle=i%3?'rgba(84,77,62,.025)':'rgba(255,252,239,.12)';pc.fillRect(x,y,1,i%4+1);}
      const paperMap=own(new THREE.CanvasTexture(paper));paperMap.encoding=THREE.sRGBEncoding;paperMap.wrapS=paperMap.wrapT=THREE.RepeatWrapping;paperMap.repeat.set(1,16);
      const road=new THREE.Mesh(own(new THREE.PlaneGeometry(8,124)),own(new THREE.MeshStandardMaterial({color:0xffffff,map:paperMap,roughness:1,metalness:0,side:THREE.DoubleSide,transparent:true,depthWrite:false})));
      road.material.onBeforeCompile=shader=>{
        shader.vertexShader='varying float vScrollEdge;\n'+shader.vertexShader;
        shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vScrollEdge=uv.x;');
        shader.fragmentShader='varying float vScrollEdge;\n'+shader.fragmentShader;
        shader.fragmentShader=shader.fragmentShader.replace('#include <dithering_fragment>','gl_FragColor.a*=1.0-smoothstep(.34,.5,abs(vScrollEdge-.5));\n#include <dithering_fragment>');
      };
      road.rotation.x=-Math.PI/2;road.position.set(0,-.012,-59);ownScene.add(road);
      // An unmarked paper floor dissolves the road's outer edge into the same mist.
      const mistFloor=new THREE.Mesh(own(new THREE.PlaneGeometry(600,600)),own(new THREE.MeshBasicMaterial({color:0xc7c2b1})));
      mistFloor.rotation.x=-Math.PI/2;mistFloor.position.y=-.055;ownScene.add(mistFloor);
      ownScene.add(new THREE.HemisphereLight(0xebe7d9,0x77766d,1.05));
      const key=new THREE.DirectionalLight(moon.color.clone(),.75);key.position.copy(moon.position).sub(player.position);ownScene.add(key);
      // The scroll runs toward -Z, independent of the hub's changing celestial azimuth.
      // Keep the same moon image/color in owned GPU copies, above the far end of the road.
      // Camera-relative translation gives a fixed sky direction without travel parallax.
      moonCopy=moonOrb.clone();moonCopy.geometry=own(moonOrb.geometry.clone());moonCopy.material=own(moonOrb.material.clone());
      moonCopy.material.map=own(moonOrb.material.map.clone());moonCopy.material.map.needsUpdate=true;moonCopy.material.fog=false;moonCopy.visible=true;
      moonCopy.name='scroll-moon';moonBaseScale=moonCopy.scale.clone();
      moonDirection=new THREE.Vector3(.38,.64,-1).normalize().multiplyScalar(WORLD.CELESTIAL_RADIUS);ownScene.add(moonCopy);
      const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=256;const c=canvas.getContext('2d');c.scale(canvas.width/512,canvas.height/128);
      c.fillStyle='#534e40';c.textAlign='center';c.font='52px serif';c.fillText('合卷归途',256,55);c.font='46px serif';c.fillText('灯火仍在',256,114);
      const map=own(new THREE.CanvasTexture(canvas));map.encoding=THREE.sRGBEncoding;
      // Fixed one-sided silk inscription: readable on arrival, culled from the return view.
      exitSign=new THREE.Mesh(own(new THREE.PlaneGeometry(paint.settings.mobile?25.2:18,paint.settings.mobile?6.3:4.5)),own(new THREE.MeshBasicMaterial({map,transparent:true,depthWrite:false,color:0xffffff,fog:false,side:THREE.FrontSide})));
      exitSign.name='scroll-exit-inscription';exitSign.position.set(-16,8.5,terminal.z+3);ownScene.add(exitSign);
      // The return inscription rests off the corridor axis, facing +Z travel from the far ring.
      const returnSign=new THREE.Mesh(exitSign.geometry,exitSign.material);
      returnSign.name='scroll-return-inscription';returnSign.rotation.y=Math.PI;
      returnSign.position.set(21,4,terminal.z+25);ownScene.add(returnSign);
      ownScene.add(player);player.position.set(0,0,0);body.rotation.y=Math.PI;
      cameraState.yaw=0;cameraState.pitch=WORLD.CAMERA_PITCH;cameraState.distance=WORLD.CAMERA_DISTANCE;cameraState.initialized=false;
      stepOrbit(0,space);updateInscription();updateScrollMoon();updateInk(0);updateMonument(0);return ownScene;
    },
    update(dt,input){
      // Live controls already populate the shared input bus; explicit input is for deterministic tests.
      if(input){
        const signature=JSON.stringify([input.keys||[],input.x||0,input.y||0]);
        if(reveal.active&&signature!==reveal.input&&((input.keys||[]).length||input.x||input.y))interruptReveal();
        reveal.input=signature;keys.clear();for(const key of input.keys||[])keys.add(key);joy.x=input.x||0;joy.y=input.y||0;
      }
      stepWalker(dt,space);updateReveal(dt);stepOrbit(dt,space);updateInscription();updateScrollMoon();updateInk(dt);updateMonument(dt);updateHomeward(dt);
      if(!homeward.returning)$('world-exit-hint').textContent=player.position.z<-113?'合卷归途 · 按 E':'卷尽处，亦是来处';
    },
    requestExit(){
      if(!ctx)return Promise.resolve(false);
      if(!homeward.returning&&player.position.z<-113){beginHomeward();return Promise.resolve(false);}
      homeward.exiting=true;return ctx.requestExit();
    },
    dispose(){
      if(player.parent===ownScene)ownScene.remove(player);
      // Detach before disposal; pending loads cannot attach to this retired entry.
      if(monument?.model)monument.root.remove(monument.model);
      monument=null;
      for(const resource of owned)resource.dispose();owned=[];
      ownScene?.clear();ownScene=null;ctx=null;moonCopy=null;moonDirection=null;moonBaseScale=null;exitSign=null;paint=null;monument=null;reveal=null;homeward=null;
    }
  };
})();
const WorldHost=(()=>{
  let state='HUB',key=null,current=null,saved=null,loadReady=false,operation=null,resolveOperation=null,generation=0;
  function saveHub(){
    const pose=[];player.traverse(o=>pose.push({o,p:o.position.clone(),q:o.quaternion.clone(),s:o.scale.clone(),visible:o.visible}));
    const materials=avatarMaterials.map(({material:m})=>({m,opacity:m.opacity,visible:m.visible,transparent:m.transparent,depthWrite:m.depthWrite}));
    const orbit={};for(const [k,v] of Object.entries(cameraState))orbit[k]=v?.isVector3?v.clone():v;
    return {pose,materials,orbit,position:camera.position.clone(),quaternion:camera.quaternion.clone(),look:cameraLook.clone(),fov:camera.fov,
      parent:player.parent,index:player.parent.children.indexOf(player),fade:avatarFade,hidden:avatarHidden,readingHold:avatarReadingHold,walkPhase,camPosition:camPosition.clone()};
  }
  function restoreHub(){
    if(!saved)return;
    saved.parent.add(player);const children=saved.parent.children;children.splice(children.indexOf(player),1);children.splice(saved.index,0,player);
    for(const p of saved.pose){p.o.position.copy(p.p);p.o.quaternion.copy(p.q);p.o.scale.copy(p.s);p.o.visible=p.visible;}
    // Return precisely to the registered gate, retaining the hub orbit and its relative shoulder pose.
    const g=saved.gatePoint;
    const shift=new THREE.Vector3();if(g){shift.set(g.x,g.y,g.z).sub(player.position);player.position.set(g.x,g.y,g.z);}
    for(const [k,v] of Object.entries(saved.orbit)){if(v?.isVector3)cameraState[k].copy(v);else cameraState[k]=v;}
    camTarget.add(shift);camera.position.copy(saved.position).add(shift);camera.quaternion.copy(saved.quaternion);cameraLook.copy(saved.look).add(shift);camPosition.copy(saved.camPosition).add(shift);
    camera.fov=saved.fov;camera.updateProjectionMatrix();avatarFade=saved.fade;avatarHidden=saved.hidden;avatarReadingHold=saved.readingHold;walkPhase=saved.walkPhase;
    for(const {m,...values} of saved.materials){if(m.transparent!==values.transparent)m.needsUpdate=true;Object.assign(m,values);}
    mainRenderPass.scene=scene;mainRenderPass.camera=camera;clearInput();
  }
  function cleanup(){current?.dispose();renderer.renderLists.dispose();}
  function finish(ok){
    if(state==='TRANSITION_IN'&&ok){state='WORLD';$('world-hud').hidden=false;$('world-exit').focus({preventScroll:true});}
    else{state='HUB';document.body.classList.remove('world-active');$('world-hud').hidden=true;current=null;key=null;saved=null;$('world').focus({preventScroll:true});updateWorldGate();}
    clearInput();const resolve=resolveOperation;resolveOperation=null;resolve?.(ok);
  }
  const api={
    get state(){return state;},get key(){return key;},get scene(){return current?.scene||null;},get current(){return current;},get promise(){return operation;},
    enter(nextKey){
      if(state!=='HUB')return operation||Promise.resolve(false);
      const next=window.WorldS[nextKey];if(!started||!next)return Promise.resolve(false);
      if(!$('directory').hidden)closeDirectory();if(!$('atlas').hidden)closeAtlas();
      saved=saveHub();saved.gatePoint=next.gatePoint?{...next.gatePoint}:null;clearInput();for(const el of [renderer.domElement,$('viewpad')])el.dispatchEvent(new Event('pointercancel'));
      key=nextKey;current=next;state='TRANSITION_IN';loadReady=false;const token=++generation;
      document.body.classList.add('world-active');$('world-notice').textContent='';$('world-hud').hidden=true;
      $('scroll-title').textContent=next.title||nextKey;$('world-hud').querySelector('.world-title').firstChild.textContent=next.title||nextKey;
      operation=new Promise(resolve=>resolveOperation=resolve);TransitionDirector.begin(false,saved.gatePoint);
      Promise.resolve().then(()=>next.preload(()=>{})).then(()=>{if(token===generation)loadReady=true;},()=>{if(token===generation)loadReady='failed';});
      return operation;
    },
    exit(){
      if(state!=='WORLD')return operation||Promise.resolve(false);
      clearInput();state='TRANSITION_OUT';$('world-hud').hidden=true;TransitionDirector.begin(true);
      operation=new Promise(resolve=>resolveOperation=resolve);return operation;
    },
    tick(dt,input){
      if(state==='WORLD'){current.update(dt,input||{keys:[...keys],x:joy.x,y:joy.y,sprint:sprintPointer!==null});return;}
      if(state==='HUB')return;
      TransitionDirector.tick(dt,state==='TRANSITION_OUT'?true:loadReady,()=>{
        if(state==='TRANSITION_IN'){const child=current.enter({renderer,camera,composer,player,cameraState,stepWalker,stepOrbit,requestExit:api.exit});mainRenderPass.scene=child;mainRenderPass.camera=camera;}
        else{restoreHub();cleanup();}
      },finish,()=>{++generation;restoreHub();cleanup();});
    }
  };
  return Object.freeze(api);
})();
Object.defineProperty(window,'WorldHost',{value:WorldHost,writable:false});
$('world-enter').onclick=()=>{if(atButterflyGate())WorldHost.enter('butterfly');};
$('world-exit').onclick=()=>WorldHost.current?.requestExit();
// Test-only, finite stepping; never schedules a frame or advances the hub sky implicitly.
function w2bTest(action='step',dt=1/60,input){
  if(action==='step')WorldHost.tick(dt,input);
  else if(action==='render'){renderer.info.reset();composer.render(0);}
  else if(action==='hub'){if(!worldActive()){move(dt);updateCamera(dt);}}
  else if(action==='prepare'){if(!worldActive()){skyTick(0);updateLandmarks(0);updateButterflySea(0,landmarks[23]);updateCamera(0);layoutLabels();}}
  return {state:WorldHost.state,key:WorldHost.key,phase:TransitionDirector.phase,cover:TransitionDirector.cover,speed:currentSpeed,sprinting,skyT};
}

const actionRecords=architecturalRecords.filter(b=>b.index<26).concat([{index:23,title:LINKS[23].title,root:landmarks[23].butterfly.root,readingPanels:landmarks[23].butterfly.readingPanels,mechanisms:[],metadata:{}}]);
const buildingActions=window.CourtyardBuildingActions?.create({THREE,records:actionRecords,catalog:window.CourtyardReadingCatalog,
 onSection(index,sectionId){const panels=actionRecords.find(b=>b.index===index)?.readingPanels;if(!panels?.setSection)return false;return panels.setSection(sectionId)!==false;},
 onButterflyPhase(phase,state){setRoofState(state);},reducedMotion:()=>reduced});
// Fixed local inscription/obstacle registry; no scene traversal or list allocation per frame.
for(const record of actionRecords){
  const controller=record.readingPanels,obstacles=controller?.building.cameraMeshes;
  // The separate sea plaque has no registered local blocker set. Keep its
  // existing close-camera behavior rather than guess through its architecture.
  if(!obstacles)continue;
  for(const panel of controller.panels){
    if(!panel.face.geometry.boundingBox)panel.face.geometry.computeBoundingBox();
    avatarReadingPanels.push({face:panel.face,obstacles});
  }
}
function applyBuildingAction(building,phase){const index=typeof building==='number'?building:building.index;if(index>=26&&typeof building==='object'){building.targetOpen=phase/2;gardenWeather?.invalidateShelter();return;}if(!buildingActions)return;const result=buildingActions.apply(building,phase);markVisited(index);gardenWeather?.invalidateShelter();return result;}
// The sea pavilion deliberately has custom walking collisions. Its articulated
// roof must nevertheless participate in weather, using the actual current skins.
const butterflyWeatherShelter={root:landmarks[23].butterfly.creature,dynamic:true,meshes:()=>landmarks[23].butterfly.mechanical?.skins||[]};
const gardenWeather=window.CourtyardWeather?.create({THREE,scene,camera,player,surfaceHeight,buildings:()=>[...navigationBuildings,butterflyWeatherShelter],lightQuality});
gardenWeather?.bindSurfaces([{material:M.ground,kind:'ground'}, {material:M.path,kind:'paving'}, ...islandRoads.surfaces, {material:M.leaf,kind:'vegetation'}, ...(courtyardMasterplan?.surfaces||[]),...(courtyardRoadHierarchy?.surfaces||[])]);
$('weather-select').addEventListener('change',e=>{clearInput();gardenWeather?.setMode(e.target.value);});
$('weather-select').addEventListener('focus',()=>clearInput());

let qaFramePaused=false;
function frame(now){
  requestAnimationFrame(frame);if(qaFramePaused){lastTime=0;return;}if(readingRoom?.isOpen){lastTime=0;return;}if(failed||document.hidden){lastTime=0;return;}
  const raw=lastTime?(now-lastTime)/1000:1/60,dt=Math.min(raw,.12);lastTime=now;
  if(worldActive()){WorldHost.tick(dt);renderer.info.reset();composer.render(dt);return;}
  if(explorationWorld?.active){elapsed+=dt;explorationWorld.tick(dt);renderer.info.reset();composer.render(dt);return;}
  elapsed+=dt;
  skyTick(dt);
  buildingActions?.update(dt);
  if(started&&!modalOpen())move(dt);
  updateLandmarks(dt);updateButterflySea(dt,landmarks[23]);updateCamera(dt);gardenWeather?.update(dt,{reduced,lightQuality});layoutLabels();window.CourtyardReadingPanels?.update([...architecturalRecords,landmarks[23].butterfly.readingPanels].filter(Boolean),player.position);
  particles.visible=!reduced&&fireLevel>.02;starMaterial.uniforms.motion.value=reduced?0:1;
  if(!reduced){for(let i=0;i<(lightQuality?Math.min(16,particleCount):particleCount);i++){const b=particleBase[i];particlePositions[i*3]=b[0]+Math.sin(elapsed*.25+b[3])*.3;particlePositions[i*3+1]=b[1]+Math.sin(elapsed*.6+b[3])*.35;}particleGeometry.attributes.position.needsUpdate=true;}
  mapElapsed+=dt;if(mapElapsed>.08){drawMap();drawAtlas();mapElapsed=0;}
  if(!reduced){starMaterial.uniforms.time.value=elapsed;if(!lightQuality)waterMaterial.uniforms.time.value=elapsed;clouds.forEach((cloud,i)=>{if(cloud.visible)cloud.position.x=cloud.userData.baseX+Math.sin(elapsed*.025+i)*4;});}
  for(const puff of dustPool){if(reduced||lightQuality){puff.visible=false;puff.userData.life=0;continue;}if(puff.userData.life>0){puff.userData.life=Math.max(0,puff.userData.life-dt);const life=puff.userData.life/.65;puff.position.y+=dt*.17;puff.scale.setScalar(.16+(1-life)*.4);puff.material.opacity=life*.15;puff.visible=life>0;}}
  renderer.info.reset();if(butterflySea)updateButterflySeaReflection(dt);composer.render(dt);
  // Ignore tab resumes and one-off stalls. Sustained slow frames downgrade the entire effect budget.
  if(!qualityReduced&&elapsed>3){slowFrames=raw>.029?slowFrames+1:Math.max(0,slowFrames-2);if(slowFrames>90){qualityReduced=true;reduceQuality();}}
}
// Read-mostly handle for automated smoke tests (batch 5 seven-bridge verification).
document.querySelectorAll('[data-roof]').forEach(button=>button.onclick=()=>{setRoofState(button.dataset.roof);gardenWeather?.invalidateShelter();});
$('roof-flight').onclick=()=>{const b=landmarks[23].butterfly;b.flight.enabled=!b.flight.enabled;if(!b.flight.enabled){b.mechanical.target=b.mechanical.progress;b.mechanical.velocity=0;b.mechanical.state='悬浮暂停';}document.querySelectorAll('[data-roof]').forEach(button=>button.setAttribute('aria-pressed','false'));updateRoofMechanism(b,0);};
$('roof-skeleton').onclick=()=>{const r=landmarks[23].butterfly.mechanical;r.skeleton=!r.skeleton;$('roof-skeleton').setAttribute('aria-pressed',String(r.skeleton));updateRoofMechanism(landmarks[23].butterfly,0);};
window.__garden={get exploration(){return explorationWorld;},get roadScenery(){return courtyardRoadScenery;},get roadHierarchy(){return courtyardRoadHierarchy;},get masterplan(){return courtyardMasterplan;},get weather(){return gardenWeather;},get buildingActions(){return buildingActions;},get reader(){return readingRoom;},get readingPanels(){return architecturalRecords.map(b=>({index:b.index,panels:b.readingPanels}));},mechanicalStep(dt){updateButterflySea(dt,landmarks[23]);},setRoofState,get worldHost(){return WorldHost;},get transitionDirector(){return TransitionDirector;},get renderPass(){return mainRenderPass;},__w2bTest:w2bTest,get skyT(){return skyT;},get atlas(){return {...atlasState,scales:[...atlasState.scales]};},get motor(){return {...motor,speed:velocity.length(),currentSpeed,sprinting};},get navigation(){return navigationBuildings;},requestJump,stepWalker,WORLD,scene,renderer,camera,composer,cameraLook,subjectBounds,monumentFaces,walkable,surfaceHeight,terrainHeight,renderedTerrainHeight,roadSurface,islandRoads,bridgeSurfaceHeight,teleport,start,player,cameraState,modelLoads,
  get butterfly(){return landmarks[23].butterfly;},get sharedIvory(){return M.ivory;},BUTTERFLY,
  get landmarks(){return landmarks.map(lm=>({index:lm.index,title:lm.entry.title,bboxHeight:lm.bboxHeight,groundY:lm.groundY,x:lm.entry.x,z:lm.entry.z,bounds:lm.bounds,platformY:lm.site.groundY,targetHeight:lm.targetHeight,entryPoint:lm.entryPoint,...(lm.gatePoint?{gatePoint:lm.gatePoint}:{}),site:lm.site,labelY:lm.group.position.y+lm.name.position.y}));},
  get mathMonuments(){return mathMonuments.map(({group,model,lod,fallback,bounds,site,name,...r})=>r);},
  get quality(){return {lightQuality,qualityReduced,pixelRatio:renderer.getPixelRatio(),drawCalls:renderer.info.render.calls,triangles:renderer.info.render.triangles};},
  get observation(){return viewCache?{position:viewCache.position,target:viewCache.target,k:viewCache.k}:null;},
  get nearest(){return nearest?.index??null;},get cameraHeight(){return camera.position.y-surfaceHeight(camera.position.x,camera.position.z);},BRIDGES,MATH_ISLES,bridgesWalked,get bridge8Open(){return bridge8Open;},setSky(v){skyT=((v%1)+1)%1;skyTarget=null;},skyInfo(){return {t:+skyT.toFixed(3),name:lastSkyName,...skyState};}};
// Development harness is opt-in and never changes production navigation/camera control.
if(new URLSearchParams(location.search).has('architectureQA'))window.__garden.architectureQA={
 buildings:architecturalRecords,
 inscriptionSightline(){return {blocked:avatarBlocksInscription(),fade:avatarFade,nearCameraHidden:avatarHidden,hold:avatarReadingHold};},
 pauseRendering(value=true){qaFramePaused=!!value;lastTime=0;clearInput();return qaFramePaused;},
 renderFrame(dt=0,options={}){if(options.weather)gardenWeather?.update(dt,{reduced:options.reduced??reduced,lightQuality:options.lightQuality??lightQuality});if(options.actions)buildingActions?.update(dt);scene.updateMatrixWorld(true);renderer.info.reset();if(butterflySea)updateButterflySeaReflection(dt);composer.render(dt);return renderer.info.render.frame;},
 clear(){clearInput();},
 step(dt,input=[]){keys.clear();input.forEach(k=>keys.add(k));stepWalker(dt);updateCamera(dt);CourtyardRuntime.update(architecturalRecords,player.position,dt,lightQuality);},
 mechanism(index,value,snap=false){const b=architecturalRecords.find(b=>b.index===index);if(!b)return;b.targetOpen=value;if(snap){b.open=value;for(const m of b.mechanisms)if(m.update)m.update(value);}CourtyardRuntime.update([b],player.position,.2,lightQuality);},
 get views(){return [{name:'court-overview',position:[85,58,185],target:[0,2,0]},{name:'mechanical-butterfly',position:landmarks[23].butterfly.root.localToWorld(new THREE.Vector3(95,48,-150)).toArray(),target:landmarks[23].butterfly.root.localToWorld(new THREE.Vector3(0,15,0)).toArray()},...architecturalRecords.flatMap(b=>{
 const p=b.point(b.width*.75,-b.depth*.78-7),t=b.point(0,0),inside=b.point(.3,-b.depth*.32);p.y=b.origin.y+Math.min(8,b.height*.48);t.y=b.origin.y+3.4;inside.y=b.origin.y+1.68;
 return [{name:'exterior-'+b.index,position:p.toArray(),target:t.toArray()},...([0,1,3,4,6,7,9,10,12,13,14,15,16,17,18,19,20,21,22,24,25,26,27,28].includes(b.index)?[{name:'interior-'+b.index,position:inside.toArray(),target:[t.x,b.origin.y+2.5,t.z]}]:[])];})];},
 renderView(view){
  // Place the visitor behind the camera, never on the inscription being inspected.
  const eye=new THREE.Vector3().fromArray(view.position),target=new THREE.Vector3().fromArray(view.target),back=eye.clone().sub(target);back.y=0;if(back.lengthSq()<.001)back.set(0,0,1);back.normalize();
  const visitor=view.visitor||[eye.x+back.x*2.2,eye.z+back.z*2.2];teleport(visitor[0],visitor[1]);skyT=view.sky??.28;skyTick(0);scene.updateMatrixWorld(true);camera.position.copy(eye);cameraLook.copy(target);camera.lookAt(cameraLook);camera.fov=view.fov||48;camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
  for(const b of [...architecturalRecords,...architecturalObstacles]){b.root.visible=true;b.detail.visible=camera.position.distanceTo(b.origin)<65;}
  window.CourtyardReadingPanels?.update([...architecturalRecords,landmarks[23].butterfly.readingPanels].filter(Boolean),camera.position);this.renderFrame(0);
 },
 butterflyAudit(){const b=landmarks[23].butterfly,r=b.mechanical,body=b.creature.position.clone(),rows=[];for(const state of ['open','half','closed','open','closed','half','open']){setRoofState(state);for(let i=0;i<180;i++)updateRoofMechanism(b,.1);rows.push({state,progress:r.progress,locked:r.locked,mainAngle:r.mainAngle,outerAngle:r.outerAngle,scales:r.skins.every(s=>s.scale.equals(new THREE.Vector3(1,1,1))),links:r.links.every(l=>Number.isFinite(l.length)&&l.rod.scale.y>0&&l.barrel.scale.y>0)});}r.skeleton=true;updateRoofMechanism(b,0);const skeleton=r.skins.every(s=>!s.visible);r.skeleton=false;updateRoofMechanism(b,0);return{passed:rows.every(r=>r.locked&&r.scales&&r.links)&&skeleton&&b.creature.position.equals(body),rows,skeleton,fixedBody:b.creature.position.equals(body),joints:r.joints.length,links:r.links.length};},
 movementAudit(){
  const travel=run=>{teleport(0,3);cameraState.yaw=0;keys.clear();keys.add('KeyW');if(run)keys.add('ShiftLeft');for(let i=0;i<120;i++)stepWalker(1/60);const d=3-player.position.z;clearInput();return d;};
  const walking=travel(false),running=travel(true);teleport(0,3);const floor=player.position.y;requestJump();let peak=0;for(let i=0;i<160;i++){stepWalker(1/60);peak=Math.max(peak,player.position.y-floor);}const landed=motor.grounded&&Math.abs(player.position.y-floor)<.06;
  const b=architecturalRecords.find(b=>b.index===0),box=b.collisionBoxes.find(q=>q.max.y-q.min.y>2&&q.max.x< -1.5);let wallBlocked=false;
  if(box){const c=box.getCenter(new THREE.Vector3()),p=b.point(box.max.x+1,c.z),end=b.point(c.x,c.z);p.y=b.origin.y;wallBlocked=!!wallHit(p.x,p.z,end.x-p.x,end.z-p.z,p.y,nearbyNavigation(p.x,p.z));}
  let wallSliding=false,slideDisplacement=0,slideSample=null;
  // Choose a measured clear exterior wall bay; furniture/columns are valid stops,
  // so a fixed coordinate from an earlier building layout is not a motor test.
  outer:for(const r of architecturalRecords)for(const wall of r.collisionBoxes){
    const width=wall.max.x-wall.min.x,length=wall.max.z-wall.min.z,cx=(wall.min.x+wall.max.x)/2;
    if(width>.36||length<4||wall.max.y<2.4||Math.abs(cx)<3)continue;
    const side=Math.sign(cx),face=side<0?wall.min.x:wall.max.x,x=face+side*.43;
    const clear=z=>!r.collisionBoxes.some(q=>q!==wall&&q.max.y>.4&&q.min.y<1.8&&x>q.min.x-.38&&x<q.max.x+.38&&z>q.min.z-.38&&z<q.max.z+.38);
    let begin=null;
    for(let zz=wall.min.z+.5;zz<wall.max.z-.5;zz+=.1){if(clear(zz)){if(begin===null)begin=zz;}else begin=null;if(begin!==null&&zz-begin>2){slideSample={r,side,face,z:begin+.1};break outer;}}
  }
  if(slideSample){const q=slideSample,start=q.r.point(q.face+q.side*.7,q.z);teleport(start.x,start.z);cameraState.yaw=q.r.yaw;keys.clear();keys.add(q.side<0?'KeyD':'KeyA');keys.add('KeyS');for(let i=0;i<42;i++)stepWalker(1/60);clearInput();const end=q.r.local(player.position);slideDisplacement=end.z-q.z;wallSliding=q.side*(end.x-q.face)>.25&&slideDisplacement>.7;}
  teleport(0,3);cameraState.yaw=.91;cameraState.pitch=.31;for(let i=0;i<100;i++)updateCamera(1/60);const freeCamera=Math.abs(cameraState.yaw-.91)<1e-8&&Math.abs(cameraState.pitch-.31)<1e-8;
  clearInput();return{passed:walking>11&&running>walking*1.4&&peak>.9&&peak<1.4&&landed&&wallBlocked&&wallSliding&&freeCamera,walking,running,jumpPeak:peak,landed,wallBlocked,wallSliding,slideDisplacement,freeCamera};
 }
};

if(explorationEnabled){
 try{explorationWorld=window.CourtyardExplorationWorld.create({sprintHeld:()=>sprintPointer!==null,THREE,scene,player,body,camera,cameraLook,cameraState,motor,keys,joy,records:architecturalRecords,landmarks,navigation:navigationBuildings,
  environment:[hemi,moon,moon.target,sun,sun.target,fill,skyDome,stars,sunOrb,sunHalo,sunCorona,moonOrb,moonHalo,moonGlow,...clouds],renderPass:mainRenderPass,
  skyTick,stepWalker,stepOrbit,clear:clearInput,cancelLook(){for(const el of [renderer.domElement,$('viewpad')])el.dispatchEvent(new Event('pointercancel'));},modalOpen,reader:readingRoom,actions:buildingActions,updateButterfly:dt=>updateButterflySea(dt,landmarks[23]),updateButterflyReflection:updateButterflySeaReflection,lightQuality:()=>lightQuality,reduced:()=>reduced});}catch(error){console.warn('Exploration initialization failed',error);fail('探索世界暂时无法完整加载。请刷新重试，或从目录直接阅读全部 32 处内容。');return;}
 $('world').setAttribute('aria-label','可探索的海陆空世界。WASD 或摇杆移动，M 地图与自由传送，E 进入建筑关卡，F 飞行，V 载具，B 登船。');$('home').textContent='回起点';$('home').title='安全返回起航岛（R）';document.querySelector('.subtitle').textContent='数字庭院 · 远行';
 document.querySelector('.intro-kicker').textContent='A WORLD OF THOUGHTS / 海 · 陆 · 空';
 document.querySelector('.intro-description').innerHTML='作品与故事，散落在大陆、群岛和云端。<br>步行、驾车、乘船，或者展开翼远行。';
 $('intro-controls').innerHTML=touch?'左下摇杆移动 · 拖动环顾 · 地图直达所有入口<br>不必完成关卡，也可随时自由阅读':'WASD 移动 · F 飞行 · V 载具 · B 登船 · M 地图<br>所有地点自由传送，原文始终开放';
}
ready=true;$('start').disabled=false;$('start').innerHTML=(explorationEnabled?'提灯远行':'提灯入庭')+'<span class="arrow">↗</span>';
drawMap();requestAnimationFrame(frame);
})();
