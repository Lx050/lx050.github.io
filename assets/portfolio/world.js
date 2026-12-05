/*
 * 灯港 · maniforld 作品集的 3D 场景
 * 数据来自 data/*.json（经 assets/portfolio/data.js 加载）：作品、媒体登记表里的雕塑模型与配乐。
 * three.js r128（vendor/three.min.js，全局 THREE；vendor/three/GLTFLoader.js 加载 GLB）。
 * 画风「宋人夜游」：分段明暗 + 墨线描边，远山薄雾；每件作品是一座亭子，亭中陈列它的雕塑，
 * 檐角挂一盏灯：走近点亮，按 E 查看。亭名写在匾额上，六个方向各立一面幡。
 */
(window.PORTFOLIO_READY || Promise.reject(new Error('data.js missing'))).then(function (P) {
  'use strict';
  const T = window.THREE;
  const $ = id => document.getElementById(id);
  const canvas = $('scene');

  function fail(msg) {
    const d = document.createElement('div');
    d.className = 'fallback';
    d.innerHTML = `<p>${msg}<br><br><a href="works/">回到作品集</a></p>`;
    document.body.appendChild(d);
  }
  if (!T || !P) return fail('资源加载失败。');

  let renderer;
  try {
    renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  } catch (e) { return fail('你的浏览器没有开启 WebGL，无法进入灯港。'); }
  const COARSE = matchMedia('(pointer: coarse)').matches;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, COARSE ? 1.5 : 1.75));
  renderer.outputEncoding = T.sRGBEncoding;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;

  // fog is mixed after tone mapping/encoding in r128, so these are display (sRGB) values
  const MIST = 0x1d2631;
  const scene = new T.Scene();
  scene.background = new T.Color(MIST);
  scene.fog = new T.FogExp2(MIST, 0.0105);
  const camera = new T.PerspectiveCamera(55, 1, 0.1, 1000);

  const col = h => new T.Color(h).convertSRGBToLinear();
  const lerp = (a, b, t) => a + (b - a) * t;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
  const glsl = h => { const c = new T.Color(h); return `vec3(${c.r.toFixed(3)},${c.g.toFixed(3)},${c.b.toFixed(3)})`; };
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  // ── persistence ─────────────────────────────────────────
  const KEY = 'lx050-lantern-harbour-v1';
  const lit = new Set();
  try { (JSON.parse(localStorage.getItem(KEY) || '[]') || []).forEach(id => { if (P.works.some(w => w.id === id)) lit.add(id); }); } catch (e) { /* private mode */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify([...lit])); } catch (e) { /* ignore */ } };

  // ── 拓字集碑: every lantern yields one character of the harbour's inscription ──
  // 《灯港记》, six lines of six, one line per direction in spirit; characters follow the catalogue order
  const STELE_TITLE = '灯港记', STELE_SIGN = '丙午冬日 集于灯港', STELE_SEAL = '星';
  const STELE_LINES = ['残卷旧拓重光', '案牍交付灵机', '灯下守候亲人', '掌上山海可游', '纸上故人长在', '暗处线路长明'];
  const GLYPHS = [...STELE_LINES.join(''), STELE_SEAL];   // six lines of six, then the seal: one per work
  const glyphIndex = w => P.works.indexOf(w) % GLYPHS.length;
  const glyphOf = w => GLYPHS[glyphIndex(w)];
  const shown = new Set(lit);   // characters already on the stone (lit minus those still in flight)

  // ── ink-wash materials ──────────────────────────────────
  // three tones of light (toon gradient) + an inverted-hull ink line around each solid
  const GRAD = new T.DataTexture(new Uint8Array([72, 150, 255]), 3, 1, T.LuminanceFormat);
  GRAD.minFilter = GRAD.magFilter = T.NearestFilter; GRAD.generateMipmaps = false; GRAD.needsUpdate = true;
  const AMBER = 0xffae58, INK = 0x0d0f12;
  const toon = (hex, o) => new T.MeshToonMaterial(Object.assign({ color: col(hex), gradientMap: GRAD }, o));
  const OUTLINES = {};
  function outlineMat(w) {
    const k = w.toFixed(3);
    if (OUTLINES[k]) return OUTLINES[k];
    const m = new T.MeshBasicMaterial({ color: col(INK), side: T.BackSide });
    m.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\n  transformed += normal * ${k};`); };
    m.customProgramCacheKey = () => 'ink-' + k;
    return (OUTLINES[k] = m);
  }
  const noRay = () => {};
  function ink(mesh, w) {
    let o;
    if (mesh.isInstancedMesh) {
      o = new T.InstancedMesh(mesh.geometry, outlineMat(w), mesh.count);
      o.instanceMatrix = mesh.instanceMatrix;
      mesh.frustumCulled = o.frustumCulled = false;
      o.position.copy(mesh.position); o.rotation.copy(mesh.rotation); o.scale.copy(mesh.scale);
      (mesh.parent || scene).add(o);
    } else { o = new T.Mesh(mesh.geometry, outlineMat(w)); mesh.add(o); }
    o.raycast = noRay;
    return mesh;
  }

  // collect primitives per material key, bake transforms, merge into one geometry per key
  const _m4 = new T.Matrix4(), _q = new T.Quaternion(), _e = new T.Euler(), _v = new T.Vector3(), _s = new T.Vector3();
  function Parts() {
    const by = {};
    return {
      add(geo, key, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) {
        _m4.compose(_v.set(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz)), _s.set(sx, sy, sz));
        return this.addM(geo, key, _m4);
      },
      addM(geo, key, m) {
        const g = (geo.index ? geo.toNonIndexed() : geo.clone()).applyMatrix4(m);
        (by[key] = by[key] || []).push(g);
        return this;
      },
      keys: () => Object.keys(by),
      geo: key => mergeGeos(by[key])
    };
  }
  function mergeGeos(list) {
    let n = 0; list.forEach(g => { n += g.attributes.position.count; });
    const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3);
    let o = 0;
    list.forEach(g => {
      pos.set(g.attributes.position.array, o * 3); nor.set(g.attributes.normal.array, o * 3);
      o += g.attributes.position.count; g.dispose();
    });
    const out = new T.BufferGeometry();
    out.setAttribute('position', new T.BufferAttribute(pos, 3));
    out.setAttribute('normal', new T.BufferAttribute(nor, 3));
    out.computeBoundingSphere(); out.computeBoundingBox();
    return out;
  }
  function buildParts(pp, mats, w, parent) {
    const out = {};
    pp.keys().forEach(k => {
      const mesh = new T.Mesh(pp.geo(k), mats[k] || mats.stone);
      if (w && k !== 'glow') ink(mesh, w);
      parent.add(mesh); out[k] = mesh;
    });
    return out;
  }
  const Box = (x, y, z) => new T.BoxGeometry(x, y, z);
  const Cyl = (a, b, h, s) => new T.CylinderGeometry(a, b, h, s || 12);
  const Sph = (r, a, b) => new T.SphereGeometry(r, a || 14, b || 10);

  // palette (sRGB) shared by the procedural pieces and the GLB sculptures' material names
  const PAL = { stone: 0x8a8475, ivory: 0xd8cfbb, dark: 0x2c2f33, wood: 0x5c4838, red: 0x9e3f2c, roof: 0x3b4147, glow: 0x6b5236,
    jade: 0x5f8574, gold: 0xb48c50, lacquer: 0x6a2e24, paper: 0xcdbf9f };
  const M = {
    grass: toon(0x3d463a), cliff: toon(0x34312c), sand: toon(0x6b6658), pave: toon(0x4d4a43), plank: toon(0x4f4033),
    trunk: toon(0x3a2f27), pine: toon(0x2e3d35), pine2: toon(0x3b4b40), rock: toon(0x3d3a35),
    roof: toon(PAL.roof, { side: T.DoubleSide }), lampHead: toon(0x3a2a1c, { emissive: col(AMBER), emissiveIntensity: 1.3 })
  };
  Object.keys(PAL).forEach(k => { if (!M[k]) M[k] = toon(PAL[k], k === 'glow' ? { emissive: col(AMBER), emissiveIntensity: 0.6 } : undefined); });

  // ── textures and plaques ────────────────────────────────
  function glowTexture() {
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.18, 'rgba(255,255,255,.55)');
    gr.addColorStop(0.5, 'rgba(255,255,255,.12)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    return new T.CanvasTexture(c);
  }
  const GLOW = glowTexture();
  const SERIF = '"Lx Serif","Noto Serif SC","Songti SC","STSong","SimSun",serif';
  const redraws = [];   // canvases are drawn again once the self-hosted serif has loaded
  function canvasTex(w, h, draw) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d');
    const tex = new T.CanvasTexture(c); tex.encoding = T.sRGBEncoding; tex.anisotropy = 4;
    const paint = () => { g.clearRect(0, 0, w, h); draw(g, w, h); tex.needsUpdate = true; };
    paint(); redraws.push(paint);
    tex.paint = paint;
    return tex;
  }
  // 匾额: dark lacquer board, pigment frame, gilt lettering
  function drawPlaque(g, W, H, title, sub, color, big) {
    const fs = big ? 64 : 50;
    g.font = `600 ${fs}px ${SERIF}`;
    let tw = g.measureText(title).width;
    if (sub) { g.font = `400 24px ${SERIF}`; tw = Math.max(tw, g.measureText(sub).width); }
    const bw = Math.min(W - 8, tw + (big ? 120 : 92)), x0 = (W - bw) / 2, y0 = 4, bh = H - 8, ch = 14;
    const path = (x, y, w, h, c) => { g.beginPath(); g.moveTo(x + c, y); g.lineTo(x + w - c, y); g.lineTo(x + w, y + c); g.lineTo(x + w, y + h - c); g.lineTo(x + w - c, y + h); g.lineTo(x + c, y + h); g.lineTo(x, y + h - c); g.lineTo(x, y + c); g.closePath(); };
    path(x0, y0, bw, bh, ch); g.fillStyle = color; g.fill();
    const gr = g.createLinearGradient(0, y0, 0, y0 + bh); gr.addColorStop(0, '#2e2420'); gr.addColorStop(1, '#1b1512');
    path(x0 + 7, y0 + 7, bw - 14, bh - 14, ch - 5); g.fillStyle = gr; g.fill();
    path(x0 + 13, y0 + 13, bw - 26, bh - 26, ch - 8); g.strokeStyle = 'rgba(196,160,96,.55)'; g.lineWidth = 1.5; g.stroke();
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = '#ead8ae'; g.font = `600 ${fs}px ${SERIF}`;
    g.fillText(title, W / 2, sub ? H * 0.43 : H / 2 + 2, bw - 40);
    if (sub) { g.fillStyle = '#a3967f'; g.font = `400 24px ${SERIF}`; g.fillText(sub, W / 2, H * 0.75, bw - 44); }
  }
  function labelSprite(title, sub, color, big) {
    const W = 512, H = big ? 168 : (sub ? 150 : 112);
    const tex = canvasTex(W, H, (g) => drawPlaque(g, W, H, title, sub, color, big));
    const s = new T.Sprite(new T.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, fog: false }));
    s.scale.set(big ? 9 : 4.2, (big ? 9 : 4.2) * H / W, 1);
    s.renderOrder = 10;
    return s;
  }
  function glowSprite(color, size, opacity) {
    const s = new T.Sprite(new T.SpriteMaterial({ map: GLOW, color: col(color), transparent: true, opacity, depthWrite: false, blending: T.AdditiveBlending }));
    s.scale.setScalar(size);
    return s;
  }

  // ── sky, moon, distant mountains, water ─────────────────
  const moonDir = new T.Vector3(-0.45, 0.42, -0.78).normalize();
  const sky = new T.Mesh(new T.SphereGeometry(600, 32, 16), new T.ShaderMaterial({
    side: T.BackSide, depthWrite: false, fog: false,
    uniforms: { uMoon: { value: moonDir } },
    vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
    fragmentShader: `uniform vec3 uMoon; varying vec3 vP;
      void main(){ vec3 d = normalize(vP); float h = d.y;
        vec3 c = mix(${glsl(MIST)}, vec3(.045,.06,.08), smoothstep(-.02,.6,h));
        c += vec3(.07,.06,.05) * pow(1.-abs(h), 14.);
        float m = max(dot(d, uMoon), 0.);
        c = mix(c, vec3(.91,.89,.83), smoothstep(.99935,.99955,m));
        c += vec3(.30,.31,.30) * pow(m, 220.) * .6 + vec3(.16,.17,.18) * pow(m, 12.) * .35;
        gl_FragColor = vec4(c, 1.); }`
  }));
  scene.add(sky);

  {
    const n = 360, pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const u = rnd() * Math.PI * 2, v = 0.25 + rnd() * 0.75;
      const y = v * v, r = Math.sqrt(1 - y * y);
      pos.set([Math.cos(u) * r * 520, y * 520, Math.sin(u) * r * 520], i * 3);
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3));
    scene.add(new T.Points(g, new T.PointsMaterial({ color: col(0xcfd3da), size: 1.3, sizeAttenuation: false, fog: false, transparent: true, opacity: 0.45 })));
  }

  // three ranges of ink mountains, darker at the ridge and dissolving into mist at the foot
  function range(radius, base, amp, ph, inkHex, mistK) {
    const n = 200, pos = [], idx = [];
    for (let i = 0; i <= n; i++) {
      const a = i / n * Math.PI * 2;
      const s1 = Math.abs(Math.sin(a * 2.5 + ph)), s2 = Math.abs(Math.sin(a * 6.3 + ph * 2.1)), s3 = Math.sin(a * 17.0 + ph * 3.7) * 0.5 + 0.5;
      // keep a low notch toward the moon so its reflection lane reads
      const notch = 1 - 0.55 * Math.exp(-Math.pow(Math.atan2(Math.sin(a - Math.atan2(moonDir.z, moonDir.x)), Math.cos(a - Math.atan2(moonDir.z, moonDir.x))) * 2.2, 2));
      const h = base + amp * notch * (0.55 * Math.pow(s1, 1.6) + 0.33 * Math.pow(s2, 2.2) + 0.12 * s3);
      const x = Math.cos(a) * radius, z = Math.sin(a) * radius;
      pos.push(x, -6, z, x, h, z);
      if (i < n) { const k = i * 2; idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); }
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
    const m = new T.Mesh(g, new T.ShaderMaterial({
      side: T.DoubleSide, fog: false, depthWrite: true,
      uniforms: { uTop: { value: base + amp * 0.8 } },
      vertexShader: 'varying float vY; void main(){ vY = position.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
      fragmentShader: `uniform float uTop; varying float vY;
        void main(){ float k = smoothstep(-2., uTop, vY);
          vec3 c = mix(${glsl(MIST)}, ${glsl(inkHex)}, pow(k, .8) * ${mistK.toFixed(2)});
          gl_FragColor = vec4(c, 1.); }`
    }));
    m.renderOrder = -5;
    scene.add(m);
  }
  range(330, 26, 80, 1.3, 0x3a4552, 0.85);
  range(250, 14, 58, 4.1, 0x222a33, 0.9);
  range(180, 6, 34, 2.2, 0x121820, 0.95);

  const waterU = T.UniformsUtils.merge([T.UniformsLib.fog, { uTime: { value: 0 }, uMoon: { value: moonDir }, uGold: { value: 0 } }]);
  const water = new T.Mesh(new T.PlaneGeometry(900, 900, 180, 180).rotateX(-Math.PI / 2), new T.ShaderMaterial({
    uniforms: waterU, fog: true,
    vertexShader: `uniform float uTime; varying vec3 vW; varying float vH;
      #include <fog_pars_vertex>
      void main(){ vec4 wp = modelMatrix * vec4(position,1.);
        float h = sin(wp.x*.11+uTime*.7)*.24 + sin(wp.z*.17+uTime*.55)*.18 + sin((wp.x-wp.z)*.37+uTime*1.4)*.06;
        wp.y += h; vH = h; vW = wp.xyz;
        vec4 mvPosition = viewMatrix * wp; gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader: `uniform float uTime; uniform vec3 uMoon; uniform float uGold; varying vec3 vW; varying float vH;
      #include <fog_pars_fragment>
      void main(){
        vec3 c = mix(vec3(.065,.085,.105), vec3(.12,.15,.17), smoothstep(-.4,.45,vH));
        // fine ripple lines, like the net pattern of painted water
        float rl = abs(sin((vW.z + sin(vW.x*.13 + uTime*.35)*2.4 + sin(vW.x*.041)*6.) * 1.15));
        c += vec3(.62,.64,.62) * smoothstep(.965, 1., rl) * .07;
        float s = sin(vW.x*1.7+uTime*1.1)*sin(vW.z*1.3-uTime*.8);
        float lane = exp(-pow((vW.x - vW.z*(uMoon.x/uMoon.z))*.035, 2.)) * smoothstep(40., -160., vW.z);
        c += vec3(.75,.74,.70) * pow(max(s,0.), 14.) * (.08 + lane*.8);
        float d = length(vW.xz);
        c += mix(vec3(.9,.6,.3), vec3(1.,.8,.4), uGold) * .05 * exp(-d*.035) * (1. + uGold * 1.4);
        gl_FragColor = vec4(c, 1.);
        #include <fog_fragment>
      }`
  }));
  water.position.y = -0.9;
  scene.add(water);

  // ── lights ──────────────────────────────────────────────
  scene.add(new T.HemisphereLight(col(0x9fb0c6), col(0x2c2720), 0.9));
  const moon = new T.DirectionalLight(col(0xd2d9e8), 0.75);
  moon.position.copy(moonDir).multiplyScalar(100);
  scene.add(moon);

  // ── layout ──────────────────────────────────────────────
  const R0 = 16, RING = 50, PAV_R = 3.6;
  const obstacles = [];  // {x, z, r}
  const pavilions = [];  // per work
  const islands = P.districts.map((d, i) => {
    const works = P.works.filter(w => w.d === d.id);
    const n = works.length;
    const r = 8 + n + (n > 6 ? 1 : 0);
    const a = i / P.districts.length * Math.PI * 2 - Math.PI / 2;
    return { d, i, works, r, a, x: Math.cos(a) * RING, z: Math.sin(a) * RING, rp: r - 3.4 };
  });

  function walkable(x, z) {
    if (x * x + z * z < (R0 - 0.7) ** 2) return true;
    for (const s of islands) {
      if ((x - s.x) ** 2 + (z - s.z) ** 2 < (s.r - 0.7) ** 2) return true;
      const t = x * Math.cos(s.a) + z * Math.sin(s.a), lat = -x * Math.sin(s.a) + z * Math.cos(s.a);
      if (t > R0 - 1.5 && t < RING - s.r + 1.5 && Math.abs(lat) < 1.25) return true;
    }
    return false;
  }

  function islandMesh(r, x, z) {
    const g = new T.Group();
    const top = new T.Mesh(new T.CylinderGeometry(r, r * 1.04 + 0.6, 2.2, 72, 1), [M.cliff, M.grass, M.cliff]);
    top.position.y = -1.1; g.add(top); ink(top, 0.12);
    const base = new T.Mesh(new T.CylinderGeometry(r * 1.04 + 0.6, r * 1.1 + 2.4, 3, 40, 1), M.cliff);
    base.position.y = -3.7; g.add(base);
    const beach = new T.Mesh(new T.CylinderGeometry(r + 1.4, r + 2.8, 1, 72), M.sand);
    beach.position.y = -0.95; g.add(beach);
    g.position.set(x, 0, z);
    scene.add(g);
    return g;
  }
  function flatRing(r1, r2, mat, x, z, y) {
    const m = new T.Mesh(new T.RingGeometry(r1, r2, 72), mat);
    m.rotation.x = -Math.PI / 2; m.position.set(x, y || 0.02, z); scene.add(m); return m;
  }
  function strip(x1, z1, x2, z2, w, mat, y) {
    const len = Math.hypot(x2 - x1, z2 - z1);
    const m = new T.Mesh(new T.PlaneGeometry(w, len), mat);
    m.rotation.x = -Math.PI / 2; m.rotation.z = Math.atan2(x2 - x1, z2 - z1);
    m.position.set((x1 + x2) / 2, y || 0.025, (z1 + z2) / 2); scene.add(m); return m;
  }
  // a curved, upturned eave roof: lathe profile from the eave lip up to the apex
  function eave(R, H, seg, flat) {
    const pts = flat
      ? [[R, H * 0.26], [R * 0.9, 0.02], [R * 0.72, H * 0.34], [R * 0.52, H * 0.78], [R * 0.4, H], [0.001, H]]
      : [[R, H * 0.2], [R * 0.9, 0.02], [R * 0.73, H * 0.19], [R * 0.54, H * 0.45], [R * 0.34, H * 0.72], [R * 0.15, H * 0.92], [0.001, H]];
    return new T.LatheGeometry(pts.map(p => new T.Vector2(p[0], p[1])), seg);
  }

  // central island + pagoda lighthouse (八角楼阁式塔)
  islandMesh(R0, 0, 0);
  flatRing(0.01, 9, M.pave, 0, 0);
  flatRing(9, 9.5, M.stone, 0, 0, 0.03);
  const lighthouse = new T.Group();
  const LAMP_Y = 11.3;
  {
    const pp = Parts(), off = Math.PI / 8;
    pp.add(Cyl(3.05, 3.35, 0.6, 8), 'stone', 0, 0.3, 0, 0, off);
    pp.add(Cyl(2.55, 2.75, 0.5, 8), 'stone', 0, 0.85, 0, 0, off);
    let y = 1.1;
    [[2.0, 2.6], [1.78, 2.1], [1.56, 1.9], [1.34, 1.7]].forEach(([r, h]) => {
      pp.add(Cyl(r * 0.94, r, h, 8), 'wall', 0, y + h / 2, 0, 0, off);
      pp.add(Cyl(r * 0.97, r * 0.97, 0.16, 8), 'red', 0, y + h - 0.2, 0, 0, off);
      pp.add(Box(0.5, h * 0.5, 0.06), 'dark', 0, y + h * 0.45, r * 0.94);   // doorway facing the bridge-less south
      pp.addM(eave(r + 1.0, 0.62, 8), 'roof', _m4.compose(_v.set(0, y + h - 0.02, 0), _q.setFromEuler(_e.set(0, off, 0)), _s.set(1, 1, 1)));
      y += h + 0.3;
    });
    // lantern chamber: eight posts round a glowing core
    for (let k = 0; k < 8; k++) { const a = off + k * Math.PI / 4; pp.add(Box(0.1, 1.5, 0.1), 'dark', Math.sin(a) * 1.08, LAMP_Y, Math.cos(a) * 1.08); }
    pp.addM(eave(2.1, 0.9, 8), 'roof', _m4.compose(_v.set(0, LAMP_Y + 0.72, 0), _q.setFromEuler(_e.set(0, off, 0)), _s.set(1, 1, 1)));
    pp.add(Cyl(0.07, 0.1, 2.6, 6), 'dark', 0, LAMP_Y + 2.6, 0);
    [0.36, 0.31, 0.26, 0.21, 0.16].forEach((r, k) => pp.add(Cyl(r, r, 0.08, 10), 'gold', 0, LAMP_Y + 1.85 + k * 0.32, 0));
    pp.add(Sph(0.2), 'gold', 0, LAMP_Y + 3.95, 0);
    buildParts(pp, Object.assign({ wall: toon(0xa39b89) }, M), 0.05, lighthouse);
    lighthouse.userData.lamp = new T.Mesh(Cyl(0.92, 0.92, 1.35, 8), toon(0x2b2014, { emissive: col(AMBER), emissiveIntensity: 2.2 }));
    lighthouse.userData.lamp.position.y = LAMP_Y; lighthouse.add(lighthouse.userData.lamp);
    const light = new T.PointLight(col(0xffc98a), 1.1, 40, 2); light.position.y = LAMP_Y; lighthouse.add(light);
    lighthouse.userData.light = light;
    const glow = glowSprite(0xffc98a, 9, 0.8); glow.position.y = LAMP_Y; lighthouse.add(glow);
    lighthouse.userData.glow = glow;
    const beamMat = new T.MeshBasicMaterial({ color: col(0xffd9a0), transparent: true, opacity: 0.075, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, fog: false });
    const beams = new T.Group(); beams.position.y = LAMP_Y;
    for (let k = 0; k < 2; k++) {
      const cone = new T.Mesh(new T.ConeGeometry(5.5, 70, 24, 1, true).translate(0, -35, 0), beamMat);
      cone.rotation.z = Math.PI / 2 + k * Math.PI; cone.rotation.x = 0.06; beams.add(cone);
    }
    lighthouse.add(beams);
    lighthouse.userData.beams = beams; lighthouse.userData.beamMat = beamMat;
  }
  scene.add(lighthouse);
  obstacles.push({ x: 0, z: 0, r: 3.4 });
  {
    const sign = labelSprite('灯港', '走近每一盏灯，把它点亮', '#9e3f2c', true);
    sign.position.set(0, 18.4, 0); scene.add(sign);
    lighthouse.userData.sign = sign;
  }

  // the stele (碑) on the central island: dark stone, the inscription appears as a white rubbing
  const stele = (() => {
    const a = -1.0, r = 12.2, x = Math.cos(a) * r, z = Math.sin(a) * r;
    const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = Math.atan2(-x, -z);   // face the pagoda
    const pp = Parts();
    pp.add(Box(3.1, 0.5, 1.6), 'base', 0, 0.25, 0);
    pp.add(Box(2.7, 0.32, 1.25), 'base', 0, 0.66, 0);
    pp.add(Box(2.3, 3.2, 0.42), 'slab', 0, 0.82 + 1.6, 0);
    pp.add(Cyl(1.15, 1.15, 0.42, 28), 'slab', 0, 4.02, 0, Math.PI / 2);
    pp.add(Box(0.9, 0.62, 0.05), 'base', 0, 4.48, 0.215);
    buildParts(pp, { base: toon(0x55524b), slab: toon(0x2a2b2c) }, 0.04, g);
    // canvas: 8 columns read right to left — title, six lines, signature
    const W = 768, H = 1097, PITCH = 84, ROW0 = 130, ROWH = (H - 220) / 6;
    const colX = c => W - 48 - 42 - c * PITCH;
    const SEAL_I = GLYPHS.length - 1;
    const cell = i => i === SEAL_I ? [colX(7), H - 65] : [colX(1 + Math.floor(i / 6)), ROW0 + ROWH / 2 + (i % 6) * ROWH];
    const bg = document.createElement('canvas'); bg.width = W; bg.height = H;
    {
      const b = bg.getContext('2d'); b.fillStyle = '#131415'; b.fillRect(0, 0, W, H);
      let sd = 11; const rr = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
      for (let k = 0; k < 900; k++) { b.fillStyle = `rgba(${rr() < 0.5 ? '40,41,42' : '8,8,9'},${0.25 + rr() * 0.35})`; b.beginPath(); b.arc(rr() * W, rr() * H, 2 + rr() * 22, 0, 7); b.fill(); }
      b.strokeStyle = 'rgba(232,226,213,.32)'; b.lineWidth = 3; b.strokeRect(22, 22, W - 44, H - 44);
      b.lineWidth = 1; b.strokeRect(34, 34, W - 68, H - 68);
      for (let c = 1; c < 8; c++) { b.strokeStyle = 'rgba(232,226,213,.06)'; b.beginPath(); b.moveTo(colX(c) + PITCH / 2, 60); b.lineTo(colX(c) + PITCH / 2, H - 60); b.stroke(); }
    }
    const erode = (g2, cx, cy, i, size) => {   // mottled, like ink not quite reaching the paper
      let sd = 97 + i * 31; const rr = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
      g2.globalCompositeOperation = 'destination-out';
      for (let k = 0; k < 26; k++) { g2.globalAlpha = 0.25 + rr() * 0.5; g2.beginPath(); g2.arc(cx + (rr() - 0.5) * size, cy + (rr() - 0.5) * size, 1 + rr() * 3.5, 0, 7); g2.fill(); }
      g2.globalAlpha = 1; g2.globalCompositeOperation = 'source-over';
    };
    const tex = canvasTex(W, H, g2 => {
      g2.drawImage(bg, 0, 0);
      g2.textAlign = 'center'; g2.textBaseline = 'middle';
      g2.fillStyle = '#ebe5d7'; g2.font = `600 58px ${SERIF}`;
      [...STELE_TITLE].forEach((ch, k) => g2.fillText(ch, colX(0), 150 + k * 84));
      g2.fillStyle = 'rgba(235,229,215,.7)'; g2.font = `400 26px ${SERIF}`;
      [...STELE_SIGN].forEach((ch, k) => g2.fillText(ch, colX(7), H - 96 - (STELE_SIGN.length - 1 - k) * 32));
      g2.fillStyle = '#a8432e'; g2.fillRect(colX(7) - 17, H - 82, 34, 34);
      g2.fillStyle = '#ebe5d7'; g2.font = `600 74px ${SERIF}`;
      P.works.forEach(w => {
        const i = glyphIndex(w), [cx, cy] = cell(i);
        if (i === SEAL_I) { if (shown.has(w.id)) { g2.font = `600 26px ${SERIF}`; g2.fillText(GLYPHS[i], cx, cy + 1); g2.font = `600 74px ${SERIF}`; } return; }
        if (shown.has(w.id)) { g2.fillText(GLYPHS[i], cx, cy); erode(g2, cx, cy, i, 70); }
        else { g2.strokeStyle = 'rgba(232,226,213,.11)'; g2.lineWidth = 1.5; g2.strokeRect(cx - 20, cy - 20, 40, 40); }
      });
    });
    const face = new T.Mesh(new T.PlaneGeometry(2.1, 3.0), new T.MeshBasicMaterial({ map: tex, color: new T.Color(0.82, 0.82, 0.82) }));
    face.position.set(0, 2.42, 0.212); g.add(face);
    const glow = glowSprite(0xf3e6c8, 5, 0); glow.position.set(0, 2.4, 0.6); g.add(glow);
    scene.add(g);
    obstacles.push({ x, z, r: 1.75 });
    // world position of a character's cell on the face (for the flying characters)
    const cellWorld = i => { const [cx, cy] = cell(i); return face.localToWorld(new T.Vector3((cx / W - 0.5) * 2.1, (0.5 - cy / H) * 3.0, 0.05)); };
    g.updateMatrixWorld(true);
    return { g, x, z, face, glow, cellWorld, paint: tex.paint, front: new T.Vector3(-x, 0, -z).normalize(), pulse: 0 };
  })();

  // bridges
  const lanternSpots = [];   // stone lanterns (GLB), placed once the model has loaded
  {
    const postGeo = Box(0.16, 1.0, 0.16), headGeo = Box(0.24, 0.26, 0.24);
    const posts = [], heads = [];
    const pp = Parts();
    for (const s of islands) {
      const a = s.a, c = Math.cos(a), sn = Math.sin(a);
      const t0 = R0 - 1, t1 = RING - s.r + 1, len = t1 - t0;
      pp.add(Box(len, 0.4, 2.8), 'plank', c * (t0 + len / 2), -0.2, sn * (t0 + len / 2), 0, -a);
      for (const side of [-1, 1]) {
        pp.add(Box(len, 0.08, 0.1), 'wood', c * (t0 + len / 2) - sn * side * 1.35, 0.85, sn * (t0 + len / 2) + c * side * 1.35, 0, -a);
        for (let t = t0 + 1; t < t1; t += 3) {
          const p = new T.Vector3(c * t - sn * side * 1.35, 0.4, sn * t + c * side * 1.35);
          posts.push(p);
          if (Math.round((t - t0 - 1) / 3) % 2 === (side > 0 ? 0 : 1)) heads.push(new T.Vector3(p.x, 1.0, p.z));
        }
        // stone lanterns flank both ends of every bridge
        for (const t of [R0 - 1.6, RING - s.r + 1.7]) {
          const lx = c * t - sn * side * 2.1, lz = sn * t + c * side * 2.1;
          lanternSpots.push([lx, lz, -a]); obstacles.push({ x: lx, z: lz, r: 0.5 });
        }
      }
      strip(c * 9.5, sn * 9.5, c * (R0 - 0.6), sn * (R0 - 0.6), 2.6, M.pave);
      strip(s.x - c * (s.r - 0.4), s.z - sn * (s.r - 0.4), s.x - c * (s.rp - 1), s.z - sn * (s.rp - 1), 2.4, M.pave);
      for (let t = t0 + 3; t < t1 - 1; t += 6) pp.add(Cyl(0.25, 0.3, 4, 8), 'wood', c * t, -2.4, sn * t);
    }
    buildParts(pp, M, 0.04, scene);
    const ip = new T.InstancedMesh(postGeo, M.wood, posts.length);
    posts.forEach((p, i) => ip.setMatrixAt(i, new T.Matrix4().makeTranslation(p.x, p.y, p.z)));
    scene.add(ip); ink(ip, 0.03);
    const ih = new T.InstancedMesh(headGeo, M.lampHead, heads.length);
    heads.forEach((p, i) => ih.setMatrixAt(i, new T.Matrix4().makeTranslation(p.x, p.y, p.z)));
    scene.add(ih); ink(ih, 0.03);
  }

  // ── pavilions ───────────────────────────────────────────
  // one roof per direction, all after Song-dynasty garden pavilions
  const ROOF = {
    heritage: { seg: 4, tiers: [[2.75, 1.25], [1.75, 1.05]] },          // 重檐四角
    tools: { seg: 4, tiers: [[2.7, 1.05]], flat: true },                 // 盝顶
    care: { seg: 16, tiers: [[2.55, 1.6]] },                             // 圆攒尖
    play: { seg: 6, tiers: [[2.65, 1.75]] },                             // 六角
    writing: { seg: 8, tiers: [[2.6, 1.7]] },                            // 八角
    infra: { seg: 4, tiers: [[2.6, 1.95]] }                              // 四角攒尖
  };
  const COL_R = 1.7, BEAM_Y = 2.4;
  function pavilionParts(did) {
    const spec = ROOF[did] || ROOF.infra, seg = spec.seg, off = Math.PI / seg;
    const nCol = seg === 16 ? 8 : seg, cOff = Math.PI / nCol;
    const pp = Parts();
    if (seg === 16) pp.add(Cyl(2.25, 2.35, 0.36, 24), 'stone', 0, 0.18, 0);
    else pp.add(Cyl(2.45, 2.55, 0.36, seg), 'stone', 0, 0.18, 0, 0, off);
    pp.add(Box(1.3, 0.18, 0.55), 'stone', 0, 0.09, 2.1);
    const beamLen = 2 * COL_R * Math.sin(Math.PI / nCol), beamR = COL_R * Math.cos(Math.PI / nCol);
    for (let k = 0; k < nCol; k++) {
      const a = cOff + k * 2 * Math.PI / nCol, am = a + Math.PI / nCol;
      pp.add(Cyl(0.085, 0.095, 2.2, 8), 'lacquer', Math.sin(a) * COL_R, 0.36 + 1.1, Math.cos(a) * COL_R);
      pp.add(Box(beamLen + 0.12, 0.17, 0.13), 'trim', Math.sin(am) * beamR, BEAM_Y, Math.cos(am) * beamR, 0, am);
      // low bench rail between columns, open at the front
      if (Math.cos(am) < 0.9) pp.add(Box(beamLen - 0.1, 0.07, 0.1), 'wood', Math.sin(am) * beamR, 0.86, Math.cos(am) * beamR, 0, am);
    }
    let y = BEAM_Y + 0.08;
    spec.tiers.forEach(([R, H], i) => {
      pp.addM(eave(R, H, seg, spec.flat), 'roof', _m4.compose(_v.set(0, y, 0), _q.setFromEuler(_e.set(0, off, 0)), _s.set(1, 1, 1)));
      if (i < spec.tiers.length - 1) { pp.add(Cyl(0.9, 0.95, 0.55, seg), 'lacquer', 0, y + H * 0.55 + 0.1, 0, 0, off); y += H * 0.55 + 0.32; }
      else y += H;
    });
    if (spec.flat) pp.add(Box(1.1, 0.14, 1.1), 'roof', 0, y + 0.02, 0, 0, Math.PI / 4);
    else pp.add(Sph(0.15), 'gold', 0, y + 0.08, 0);
    return pp;
  }
  // build each direction's pavilion once and instance it on its island
  const pavGeo = {};
  P.districts.forEach(d => { const pp = pavilionParts(d.id); pavGeo[d.id] = pp.keys().map(k => [k, pp.geo(k)]); });

  // sculptures: the repo's landmark models where a work has one, a small coded emblem otherwise
  // sculpture per work comes from data/works.json → media.model (a GLB in data/media.json)
  const MODEL = Object.fromEntries(P.works.filter(w => w.model).map(w => [w.id, w.model.url]));
  const BEAD = { R: 0x9e3f2c, Y: 0xd7a94e, I: 0xd8cfbb, J: 0x5f8574, D: 0x2c2f33 };
  function beads(parent, rows, size, pitch, y0, tilt) {
    const n = rows.length * rows[0].length;
    const im = new T.InstancedMesh(Cyl(size, size, size * 1.1, 8), toon(0xffffff), n);
    let i = 0;
    rows.forEach((row, r) => [...row].forEach((ch, c) => {
      const x = (c - (row.length - 1) / 2) * pitch, yy = ((rows.length - 1) / 2 - r) * pitch;
      _m4.compose(_v.set(x, y0 + yy * Math.cos(tilt), -yy * Math.sin(tilt) + 0.04), _q.setFromEuler(_e.set(Math.PI / 2 - tilt, 0, 0)), _s.set(1, 1, 1));
      im.setMatrixAt(i, _m4); im.setColorAt(i++, col(BEAD[ch] || BEAD.I));
    }));
    im.frustumCulled = false;
    parent.add(im);
    return im;
  }
  function tiles(parent, grid, size, y) {
    const n = grid.length * grid.length;
    const im = new T.InstancedMesh(Box(size, size * 0.45, size), toon(0xffffff), n);
    let i = 0;
    grid.forEach((row, r) => row.forEach((hex, c) => {
      im.setMatrixAt(i, _m4.makeTranslation((c - 1.5) * size * 1.15, y, (r - 1.5) * size * 1.15));
      im.setColorAt(i++, col(hex));
    }));
    parent.add(im); ink(im, 0.02);
    return im;
  }
  const EMBLEM = {
    stele(pp) {   // 无字碑
      pp.add(Box(1.0, 0.22, 0.62), 'stone', 0, 0.11, 0);
      pp.add(Box(0.7, 1.32, 0.2), 'stone', 0, 0.22 + 0.66, 0);
      pp.add(Box(0.82, 0.2, 0.26), 'stone', 0, 1.64, 0);
      pp.add(Box(0.56, 0.14, 0.22), 'stone', 0, 1.81, 0);
    },
    pd(pp, g) {   // 拼豆板 on an easel
      pp.add(Box(0.07, 1.5, 0.07), 'wood', -0.45, 0.72, -0.12, -0.18, 0, 0.08);
      pp.add(Box(0.07, 1.5, 0.07), 'wood', 0.45, 0.72, -0.12, -0.18, 0, -0.08);
      pp.add(Box(0.07, 1.3, 0.07), 'wood', 0, 0.62, -0.42, 0.42);
      pp.add(Box(1.12, 1.12, 0.05), 'ivory', 0, 1.1, 0, -0.2);
      pp.add(Box(1.0, 0.06, 0.16), 'wood', 0, 0.52, 0.11, -0.2);
      beads(g, ['IIIIIIIII', 'IRRIIIRRI', 'RRRRIRRRR', 'RRYRRRRRR', 'RRRRRRRRR', 'IRRRRRRRI', 'IIRRRRRII', 'IIIRRRIII', 'IIIIRIIII'], 0.045, 0.112, 1.1, 0.2);
    },
    xika(pp) {    // 席卡 on a small table
      pp.add(Box(1.3, 0.07, 0.72), 'wood', 0, 0.72, 0);
      for (const [x, z] of [[-0.56, -0.28], [0.56, -0.28], [-0.56, 0.28], [0.56, 0.28]]) pp.add(Box(0.07, 0.72, 0.07), 'wood', x, 0.36, z);
      pp.add(Box(0.95, 0.5, 0.025), 'ivory', 0, 0.98, 0.085, -0.33);
      pp.add(Box(0.95, 0.5, 0.025), 'ivory', 0, 0.98, -0.085, 0.33);
      pp.add(Box(0.14, 0.14, 0.035), 'red', 0, 0.98, 0.085, -0.33);
    },
    smarthub(pp) { // hub and spokes
      pp.add(Cyl(0.45, 0.55, 0.16, 10), 'dark', 0, 0.08, 0);
      pp.add(Cyl(0.06, 0.08, 0.95, 8), 'dark', 0, 0.55, 0);
      pp.add(Sph(0.28), 'jade', 0, 1.1, 0);
      const up = new T.Vector3(0, 1, 0);
      for (let k = 0; k < 6; k++) {
        const a = k * Math.PI / 3, node = new T.Vector3(Math.sin(a) * 0.72, k % 2 ? 0.88 : 1.34, Math.cos(a) * 0.72);
        const dir = node.clone().sub(new T.Vector3(0, 1.1, 0)), len = dir.length();
        const mid = node.clone().add(new T.Vector3(0, 1.1, 0)).multiplyScalar(0.5);
        pp.addM(Cyl(0.025, 0.025, len, 6), 'gold', new T.Matrix4().compose(mid, new T.Quaternion().setFromUnitVectors(up, dir.normalize()), new T.Vector3(1, 1, 1)));
        pp.addM(Sph(0.1), 'gold', new T.Matrix4().makeTranslation(node.x, node.y, node.z));
      }
    },
    aimap(pp) {   // map table and pin
      pp.add(Box(1.3, 0.07, 0.86), 'wood', 0, 0.72, 0);
      for (const [x, z] of [[-0.56, -0.34], [0.56, -0.34], [-0.56, 0.34], [0.56, 0.34]]) pp.add(Box(0.07, 0.72, 0.07), 'wood', x, 0.36, z);
      pp.add(Box(1.18, 0.025, 0.76), 'ivory', 0, 0.77, 0);
      pp.add(Box(0.9, 0.03, 0.06), 'jade', -0.05, 0.785, 0.05, 0, 0.5);
      pp.add(Box(0.5, 0.03, 0.05), 'jade', 0.3, 0.785, -0.2, 0, -0.4);
      pp.add(new T.ConeGeometry(0.09, 0.32, 10), 'red', 0.18, 0.95, 0.06, Math.PI);
      pp.add(Sph(0.1), 'red', 0.18, 1.14, 0.06);
    },
    games3d(pp) { // arcade cabinet
      pp.add(Box(0.82, 1.62, 0.72), 'dark', 0, 0.81, -0.05);
      pp.add(Box(0.64, 0.46, 0.03), 'glow', 0, 1.22, 0.32, -0.2);
      pp.add(Box(0.84, 0.08, 0.34), 'red', 0, 0.93, 0.42, 0.28);
      pp.add(Box(0.84, 0.2, 0.12), 'glow', 0, 1.72, 0.28);
      pp.add(Cyl(0.035, 0.035, 0.14, 6), 'ivory', -0.15, 1.02, 0.44);
      pp.add(Sph(0.05), 'red', -0.15, 1.1, 0.44);
    },
    cowverse(pp) { // globe on a stand
      pp.add(Cyl(0.38, 0.44, 0.1, 16), 'wood', 0, 0.05, 0);
      pp.add(Cyl(0.04, 0.05, 0.42, 8), 'wood', 0, 0.3, 0);
      pp.add(Sph(0.52, 22, 16), 'jade', 0, 1.02, 0);
      pp.add(new T.TorusGeometry(0.6, 0.028, 6, 40), 'gold', 0, 1.02, 0, 0, 0, 0.41);
      pp.add(new T.TorusGeometry(0.535, 0.012, 4, 40), 'ivory', 0, 1.02, 0, Math.PI / 2);
    },
    naiwa(pp, g) { // tile grid
      pp.add(Cyl(0.3, 0.42, 0.6, 8), 'stone', 0, 0.3, 0);
      pp.add(Box(1.3, 0.1, 1.3), 'wood', 0, 0.65, 0);
      tiles(g, [[0xd8cfbb, 0xd8cfbb, 0xd7a94e, 0x9e3f2c], [0xd8cfbb, 0xcdbf9f, 0xd7a94e, 0xd7a94e], [0x5f8574, 0xcdbf9f, 0xd8cfbb, 0xd8cfbb], [0x5f8574, 0x5f8574, 0xcdbf9f, 0xd8cfbb]], 0.26, 0.75);
    },
    bignaiwa(pp) { // merge spheres
      pp.add(Box(1.2, 0.14, 0.9), 'wood', 0, 0.07, 0);
      pp.add(Sph(0.42, 18, 12), 'red', -0.18, 0.56, 0);
      pp.add(Sph(0.3, 16, 12), 'gold', 0.34, 0.44, 0.08);
      pp.add(Sph(0.24, 14, 10), 'jade', 0.1, 1.06, 0.05);
      pp.add(Sph(0.17, 12, 10), 'ivory', 0.38, 0.86, -0.02);
      pp.add(Sph(0.12, 10, 8), 'red', -0.12, 1.35, 0.02);
    },
    longyuan(pp) { // jigsaw tile with a landscape
      pp.add(Cyl(0.3, 0.42, 0.5, 8), 'stone', 0, 0.25, 0);
      pp.add(Box(1.3, 0.12, 1.3), 'ivory', 0, 0.56, 0);
      pp.add(Cyl(0.13, 0.13, 0.12, 12), 'ivory', 0.72, 0.56, 0);
      pp.add(Cyl(0.13, 0.13, 0.12, 12), 'ivory', 0, 0.56, -0.72);
      pp.add(new T.ConeGeometry(0.36, 0.95, 5), 'jade', -0.22, 1.09, -0.12);
      pp.add(new T.ConeGeometry(0.28, 0.68, 5), 'dark', 0.26, 0.96, 0.12);
      pp.add(new T.ConeGeometry(0.2, 0.42, 5), 'jade', -0.02, 0.83, 0.36);
    },
    tunnel(pp) {  // 牌坊 gate
      pp.add(Box(1.5, 0.1, 0.4), 'stone', 0, 0.05, 0);
      for (const x of [-0.58, 0.58]) { pp.add(Box(0.14, 1.5, 0.14), 'red', x, 0.8, 0); pp.add(Box(0.3, 0.22, 0.3), 'stone', x, 0.16, 0); }
      pp.add(Box(1.45, 0.12, 0.17), 'red', 0, 1.18, 0);
      pp.add(Box(1.6, 0.13, 0.19), 'dark', 0, 1.52, 0);
      pp.add(Box(0.42, 0.2, 0.05), 'glow', 0, 1.35, 0.06);
      pp.add(Box(1.86, 0.07, 0.48), 'roof', 0, 1.64, 0);
      pp.add(Box(1.5, 0.12, 0.2), 'roof', 0, 1.73, 0);
    }
  };
  function exhibitMats() {
    const m = {};
    Object.keys(PAL).forEach(k => { m[k] = toon(PAL[k], { emissive: col(AMBER), emissiveIntensity: k === 'glow' ? 0.25 : 0 }); });
    m.trim = m.stone;
    return m;
  }
  function mountExhibit(p, pp, ex) {
    p.ex.clear();
    const mats = exhibitMats();
    const used = buildParts(pp, mats, 0.025, p.ex);
    Object.keys(used).forEach(k => { (k === 'glow' ? p.exGlow : p.exBody).push(mats[k]); });
    if (ex) p.ex.add(ex);
    p.ex.traverse(o => { if (o.isMesh) o.userData.work = p.w; });
  }

  for (const s of islands) {
    islandMesh(s.r, s.x, s.z);
    flatRing(s.rp - 1.1, s.rp + 1.1, M.pave, s.x, s.z);
    const n = s.works.length;
    const entry = Math.atan2(-s.z, -s.x); // direction from island centre toward the harbour
    const span = n === 1 ? 0 : Math.min(Math.PI * 1.45, n * 0.62);
    const pigment = s.d.color, trim = toon(pigment);
    const mats = Object.assign({}, M, { trim });
    const inst = pavGeo[s.d.id].map(([k, geo]) => {
      const im = new T.InstancedMesh(geo, mats[k] || M.stone, n);
      scene.add(im); ink(im, k === 'roof' ? 0.045 : 0.03);
      return im;
    });
    s.works.forEach((w, k) => {
      const ang = entry + Math.PI + (n === 1 ? 0 : -span / 2 + span * k / (n - 1));
      const x = s.x + Math.cos(ang) * s.rp, z = s.z + Math.sin(ang) * s.rp;
      const g = new T.Group(); g.position.set(x, 0, z);
      g.rotation.y = Math.atan2(s.x - x, s.z - z); // face the island centre
      g.updateMatrix();
      inst.forEach(im => im.setMatrixAt(k, g.matrix));

      // hanging lantern under the front-right eave corner
      const lantern = new T.Group(); lantern.position.set(1.42, 2.66, 1.42); g.add(lantern);
      const cord = new T.Mesh(Cyl(0.012, 0.012, 0.42, 4), M.dark); cord.position.y = -0.21; lantern.add(cord);
      const lampMat = toon(0x7a2e22, { emissive: col(AMBER), emissiveIntensity: 0.05 });
      const lamp = new T.Mesh(Sph(0.22, 16, 12), lampMat); lamp.position.y = -0.66; lamp.scale.y = 1.22; lantern.add(lamp); ink(lamp, 0.018);
      for (const dy of [-0.4, -0.93]) { const cap = new T.Mesh(Cyl(0.11, 0.13, 0.07, 10), M.dark); cap.position.y = dy; lantern.add(cap); }
      const tassel = new T.Mesh(Cyl(0.02, 0.05, 0.22, 6), M.red); tassel.position.y = -1.08; lantern.add(tassel);
      const glow = glowSprite(AMBER, 3.4, 0); glow.position.y = -0.66; lantern.add(glow);

      // 匾额 on the front beam, and a floating one above the roof for reading from afar
      const bw = Math.min(1.2, 2 * COL_R * Math.sin(Math.PI / (ROOF[s.d.id].seg === 16 ? 8 : ROOF[s.d.id].seg)) - 0.12);
      const boardTex = canvasTex(512, 150, (c, W, H) => drawPlaque(c, W, H, w.name, '', pigment, false));
      const board = new T.Mesh(new T.PlaneGeometry(bw, bw * 150 / 512), new T.MeshBasicMaterial({ map: boardTex, transparent: true, color: new T.Color(0.6, 0.6, 0.6) }));
      board.position.set(0, BEAM_Y - 0.25, COL_R * Math.cos(Math.PI / (ROOF[s.d.id].seg === 16 ? 8 : ROOF[s.d.id].seg)) + 0.08); g.add(board);
      const label = labelSprite(w.name, w.tag, pigment); label.position.y = 5.6; label.material.opacity = 0; g.add(label);

      // the sculpture sits on the plinth; a hidden cylinder makes the whole pavilion clickable
      const ex = new T.Group(); ex.position.y = 0.36; g.add(ex);
      const proxy = new T.Mesh(Cyl(2.1, 2.1, 4.8, 10), new T.MeshBasicMaterial({ visible: false })); proxy.position.y = 2.4; g.add(proxy);
      g.traverse(o => { if (o.isMesh) o.userData.work = w; });
      scene.add(g);
      obstacles.push({ x, z, r: 2.05 });
      const p = { w, s, g, x, z, lamp, lantern, glow, board, label, ex, exGlow: [], exBody: [], lightT: lit.has(w.id) ? 1 : 0, pulse: 0 };
      pavilions.push(p);
      if (!MODEL[w.id]) {
        const pp = Parts(), extra = new T.Group();
        (EMBLEM[w.id] || EMBLEM.stele)(pp, extra);
        mountExhibit(p, pp, extra);
      }
    });
    inst.forEach(im => { im.instanceMatrix.needsUpdate = true; });

    // 幡: a tall pole with a vertical banner bearing the direction's name
    const b = new T.Group(); b.position.set(s.x, 0, s.z);
    b.rotation.y = Math.atan2(-s.x, -s.z);     // face the harbour
    const bp = Parts();
    bp.add(Cyl(0.9, 1.1, 0.5, 8), 'stone', 0, 0.25, 0);
    bp.add(Cyl(0.1, 0.14, 8.6, 8), 'wood', 0, 4.8, 0);
    bp.add(Box(2.1, 0.11, 0.11), 'wood', 0, 8.0, 0);
    bp.add(Sph(0.16), 'gold', 0, 9.2, 0);
    buildParts(bp, M, 0.035, b);
    const banner = new T.Group(); banner.position.set(0, 7.95, 0.14); b.add(banner);
    const BW = 256, BH = 820, chars = [...s.d.name];
    const drawBanner = (g2) => {
      // silk in the direction's mineral pigment, swallow-tailed hem, name in vertical gilt script
      g2.fillStyle = pigment;
      g2.beginPath(); g2.moveTo(8, 0); g2.lineTo(BW - 8, 0); g2.lineTo(BW - 8, BH - 4); g2.lineTo(BW * 0.5, BH - 110); g2.lineTo(8, BH - 4); g2.closePath(); g2.fill();
      g2.fillStyle = 'rgba(0,0,0,.28)'; g2.fillRect(8, 0, BW - 16, 64);
      g2.fillStyle = 'rgba(0,0,0,.2)'; g2.fillRect(8, 64, 10, BH - 180); g2.fillRect(BW - 18, 64, 10, BH - 180);
      g2.strokeStyle = 'rgba(234,216,174,.5)'; g2.lineWidth = 2; g2.strokeRect(30, 84, BW - 60, BH - 260);
      const fs = Math.min(112, (BH - 300) / chars.length);
      g2.fillStyle = '#f1e4c4'; g2.font = `600 ${fs}px ${SERIF}`; g2.textAlign = 'center'; g2.textBaseline = 'middle';
      const y0 = 84 + (BH - 260) / 2 - (chars.length - 1) * fs * 0.55;
      chars.forEach((ch, k) => g2.fillText(ch, BW / 2, y0 + k * fs * 1.1));
      g2.fillStyle = 'rgba(241,228,196,.7)'; g2.font = `400 30px ${SERIF}`; g2.fillText(s.d.pigment, BW / 2, BH - 150);
    };
    const btex = canvasTex(BW, BH, drawBanner);
    for (const side of [0, 1]) {
      const cloth = new T.Mesh(new T.PlaneGeometry(1.5, 1.5 * BH / BW), new T.MeshBasicMaterial({ map: btex, alphaTest: 0.5, color: new T.Color(0.62, 0.6, 0.57) }));
      cloth.position.set(0, -1.5 * BH / BW / 2, side ? -0.02 : 0.02); cloth.rotation.y = side * Math.PI; banner.add(cloth);
    }
    const orbMat = toon(0x6a2a20, { emissive: col(s.d.lamp || pigment), emissiveIntensity: 0.3 });
    const orb = new T.Mesh(Sph(0.42, 18, 12), orbMat); orb.scale.y = 1.2; orb.position.set(0.95, 7.35, 0); b.add(orb); ink(orb, 0.02);
    const hook = new T.Mesh(Cyl(0.012, 0.012, 0.15, 4), M.dark); hook.position.set(0.95, 7.9, 0); b.add(hook);
    const orbGlow = glowSprite((s.d.lamp || pigment), 4, 0.25); orbGlow.position.copy(orb.position); b.add(orbGlow);
    const colMat = new T.MeshBasicMaterial({ color: col((s.d.lamp || pigment)), transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, fog: false, side: T.DoubleSide });
    const column = new T.Mesh(new T.CylinderGeometry(0.7, 1.4, 80, 20, 1, true), colMat); column.position.y = 45; b.add(column);
    scene.add(b);
    obstacles.push({ x: s.x, z: s.z, r: 1.2 });
    s.beacon = { orbMat, orbGlow, colMat, banner, on: 0 };
  }

  const treeSpots = [];   // [x, z, scale] — the follow camera steps in front of any pine it would end up inside
  // pines and rocks (instanced), painted the way Song landscapes stack pine needles in flat tiers
  {
    const spots = [];
    const free = (x, z, pad) => obstacles.every(o => (x - o.x) ** 2 + (z - o.z) ** 2 > (o.r + pad) ** 2);
    const onPath = (s, x, z) => { const d = Math.hypot(x - s.x, z - s.z); return Math.abs(d - s.rp) < 2.2; };
    for (const s of islands) {
      const entry = Math.atan2(-s.z, -s.x);
      for (let k = 0; k < s.r * 2.2; k++) {
        const ang = rnd() * Math.PI * 2;
        const da = Math.abs(((ang - entry + Math.PI * 3) % (Math.PI * 2)) - Math.PI);
        if (da < 0.35) continue;
        const rr = s.r - 1.2 - rnd() * 1.1;
        const x = s.x + Math.cos(ang) * rr, z = s.z + Math.sin(ang) * rr;
        if (onPath(s, x, z) || !free(x, z, 1.4)) continue;
        spots.push([x, z, 0.75 + rnd() * 0.6]);
      }
    }
    for (let k = 0; k < 40; k++) {
      const ang = rnd() * Math.PI * 2, rr = 11 + rnd() * 3.6;
      const x = Math.cos(ang) * rr, z = Math.sin(ang) * rr;
      if (islands.some(s => Math.abs(((ang - s.a + Math.PI * 3) % (Math.PI * 2)) - Math.PI) < 0.22)) continue;
      if (!free(x, z, 1)) continue;
      spots.push([x, z, 0.8 + rnd() * 0.5]);
    }
    const n = spots.length;
    treeSpots.push(...spots);
    const trunks = new T.InstancedMesh(Cyl(0.11, 0.2, 2.6, 6).translate(0, 1.3, 0), M.trunk, n);
    const tierGeo = new T.CylinderGeometry(0.9, 1.15, 0.38, 9);
    const tiers = [[M.pine, 2.55, 0.0, 1.0], [M.pine2, 3.05, 0.35, 0.78], [M.pine, 3.5, -0.2, 0.58], [M.pine2, 2.15, -0.5, 0.62]];
    const tierMeshes = tiers.map(([m]) => new T.InstancedMesh(tierGeo, m, n));
    const up = new T.Vector3(0, 1, 0);
    spots.forEach(([x, z, k], i) => {
      const yaw = rnd() * 6.28, lean = (rnd() - 0.5) * 0.35;
      _q.setFromEuler(_e.set(lean, yaw, 0));
      trunks.setMatrixAt(i, _m4.compose(_v.set(x, 0, z), _q, _s.setScalar(k)));
      tiers.forEach(([, y, off, sc], t) => {
        const ox = Math.cos(yaw + t * 2.1) * off * k, oz = Math.sin(yaw + t * 2.1) * off * k;
        _q.setFromAxisAngle(up, yaw + t);
        tierMeshes[t].setMatrixAt(i, _m4.compose(_v.set(x + ox + Math.sin(lean) * y * k * 0.3, y * k, z + oz), _q, _s.set(sc * k, k, sc * k)));
      });
      obstacles.push({ x, z, r: 0.45 * k });
    });
    scene.add(trunks); ink(trunks, 0.03);
    tierMeshes.forEach(m => { scene.add(m); ink(m, 0.05); });

    const rocks = [];
    for (let k = 0; k < 70; k++) {
      const ang = rnd() * Math.PI * 2, rr = 20 + rnd() * 110;
      const x = Math.cos(ang) * rr, z = Math.sin(ang) * rr;
      if (walkable(x, z) || islands.some(s => Math.hypot(x - s.x, z - s.z) < s.r + 5) || Math.hypot(x, z) < R0 + 4) continue;
      rocks.push([x, z, 0.6 + rnd() * 2.4]);
    }
    const rk = new T.InstancedMesh(new T.DodecahedronGeometry(1, 0), M.rock, rocks.length);
    rocks.forEach(([x, z, k], i) => {
      _q.setFromEuler(_e.set(rnd() * 0.6, rnd() * 3, rnd() * 0.6));
      rk.setMatrixAt(i, _m4.compose(_v.set(x, -0.9 + k * 0.35, z), _q, _s.set(k * 0.8, k * (1 + rnd() * 0.9), k * 0.8)));
    });
    scene.add(rk); ink(rk, 0.07);
  }

  // fireflies
  const flies = (() => {
    const n = 170, pos = new Float32Array(n * 3), base = [];
    for (let i = 0; i < n; i++) {
      const s = rnd() < 0.15 ? { x: 0, z: 0, r: R0 } : islands[Math.floor(rnd() * islands.length)];
      const ang = rnd() * Math.PI * 2, rr = Math.sqrt(rnd()) * (s.r + 2);
      base.push([s.x + Math.cos(ang) * rr, 0.6 + rnd() * 3.4, s.z + Math.sin(ang) * rr, rnd() * 10]);
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3));
    const pts = new T.Points(g, new T.PointsMaterial({ map: GLOW, color: col(0xffd59a), size: 0.42, transparent: true, depthWrite: false, blending: T.AdditiveBlending }));
    scene.add(pts);
    return { pts, pos, base };
  })();

  // characters flying from a lantern to their place on the stele
  const flights = [];
  function glyphSprite(ch) {
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const g = c.getContext('2d');
    const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,214,150,.55)'); gr.addColorStop(1, 'rgba(255,214,150,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    g.fillStyle = '#fff7e8'; g.font = `600 78px ${SERIF}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(ch, 64, 68);
    const tex = new T.CanvasTexture(c); tex.encoding = T.sRGBEncoding;
    const sp = new T.Sprite(new T.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, fog: false }));
    sp.renderOrder = 12;
    return sp;
  }
  function fly(p) {
    const a = new T.Vector3(); p.glow.getWorldPosition(a);
    const i = glyphIndex(p.w), b = stele.cellWorld(i);
    const d = a.distanceTo(b);
    const c = a.clone().add(b).multiplyScalar(0.5); c.y += 6 + d * 0.18;
    const sp = glyphSprite(GLYPHS[i]); sp.position.copy(a); sp.scale.setScalar(0.8); scene.add(sp);
    flights.push({ id: p.w.id, sp, a, b, c, t: -0.35, dur: 1.4 + d / 38 });
  }

  // particle bursts
  const bursts = [];
  function burst(x, y, z, color, n, speed, life) {
    const pos = new Float32Array(n * 3), vel = [];
    for (let i = 0; i < n; i++) {
      pos.set([x, y, z], i * 3);
      const a = Math.random() * Math.PI * 2, e = Math.random() * 0.9 + 0.2;
      vel.push([Math.cos(a) * Math.cos(e) * speed, Math.sin(e) * speed * 1.2, Math.sin(a) * Math.cos(e) * speed]);
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3));
    const mat = new T.PointsMaterial({ map: GLOW, color: col(color), size: 0.7, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false });
    const p = new T.Points(g, mat); scene.add(p);
    bursts.push({ p, pos, vel, t: 0, life });
  }

  // ── player ──────────────────────────────────────────────
  // a simple figure first; the Visitor model (straw hat, robe, hand lantern) replaces it once loaded
  const player = new T.Group();
  const body = new T.Group(); player.add(body);
  const carry = new T.Group(); carry.position.set(0.32, 1.25, 0.62); body.add(carry);   // the hand lantern's pivot
  {
    const robe = new T.Mesh(Cyl(0.26, 0.42, 1.05, 12), toon(0x3e5560)); robe.position.y = 0.72; body.add(robe); ink(robe, 0.02);
    const head = new T.Mesh(Sph(0.23, 16, 12), toon(0xe3c6a2)); head.position.y = 1.5; body.add(head);
    const hat = new T.Mesh(new T.ConeGeometry(0.56, 0.3, 18), toon(0xa1814c)); hat.position.y = 1.74; body.add(hat); ink(hat, 0.02);
    const lan = new T.Mesh(Sph(0.13, 12, 10), toon(0x332211, { emissive: col(AMBER), emissiveIntensity: 2.5 }));
    lan.scale.y = 1.25; carry.add(lan);
    body.userData.fallback = [robe, head, hat, lan];
    const shadow = new T.Mesh(new T.CircleGeometry(0.5, 20), new T.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.35, depthWrite: false }));
    shadow.rotation.x = -Math.PI / 2; shadow.position.y = 0.03; player.add(shadow);
    player.userData.shadow = shadow;
  }
  const carryGlow = glowSprite(AMBER, 1.8, 0.7); carry.add(carryGlow);
  const carryLight = new T.PointLight(col(0xffb866), 1.0, 11, 2); carryLight.position.y = 0.12; carry.add(carryLight);
  scene.add(player);
  const S = { x: 4, z: -9, y: 0, vy: 0, vx: 0, vz: 0, face: Math.PI, yaw: 0.12, pitch: 0.38, dist: 10, grounded: true, walk: 0 };
  player.position.set(S.x, 0, S.z);

  // ── models (GLB) ────────────────────────────────────────
  // material names in the repo's models (stone / ivory / dark / wood / red / glow / roof) map onto the palette
  const keyOf = m => { const k = String((m && m.name) || 'stone').replace(/\.\d+$/, '').toLowerCase(); return PAL[k] !== undefined ? k : 'stone'; };
  function partsFrom(root, rel) {
    root.updateMatrixWorld(true);
    const pp = Parts(), inv = rel ? new T.Matrix4().copy(rel.matrixWorld).invert() : null;
    root.traverse(o => {
      if (!o.isMesh || !o.geometry.attributes.normal || o.geometry.attributes.position.isInterleavedBufferAttribute) return;
      const m = inv ? new T.Matrix4().multiplyMatrices(inv, o.matrixWorld) : o.matrixWorld;
      pp.addM(o.geometry, keyOf(o.material), m);
    });
    return pp;
  }
  function fitParts(pp, maxW, maxH, maxUp) {
    // bounding box over all keys, then rescale so the sculpture fits the plinth
    const box = new T.Box3(), list = pp.keys().map(k => [k, pp.geo(k)]);
    list.forEach(([, g]) => box.union(g.boundingBox));
    const size = box.getSize(new T.Vector3());
    const k = Math.min(maxW / Math.max(size.x, size.z, 1e-3), maxH / Math.max(size.y, 1e-3), maxUp);
    const c = box.getCenter(new T.Vector3());
    const m = new T.Matrix4().makeScale(k, k, k).multiply(new T.Matrix4().makeTranslation(-c.x, -box.min.y, -c.z));
    const out = Parts();
    list.forEach(([key, g]) => { out.addM(g, key, m); g.dispose(); });
    return out;
  }
  const Loader = T.GLTFLoader ? new T.GLTFLoader() : null;
  const loadGLB = url => new Promise((res, rej) => Loader && url ? Loader.load(url, res, undefined, rej) : rej(new Error('no GLTFLoader or model')));
  const modelUrl = id => (P.media(id) || {}).url;
  let modelsLeft = 0;
  function loadModels() {
    if (!Loader) {
      pavilions.forEach(p => { if (MODEL[p.w.id]) { const pp = Parts(); EMBLEM.stele(pp); mountExhibit(p, pp); } });
      return;
    }
    const files = [...new Set(Object.values(MODEL))];
    modelsLeft = files.length;
    files.forEach(name => loadGLB(name).then(gltf => {
      const base = fitParts(partsFrom(gltf.scene), 1.5, 1.9, 1.15);
      const keys = base.keys().map(k => [k, base.geo(k)]);
      pavilions.filter(p => MODEL[p.w.id] === name).forEach(p => {
        const pp = Parts(); keys.forEach(([k, g]) => pp.addM(g, k, new T.Matrix4()));
        mountExhibit(p, pp);
      });
    }).catch(() => {
      pavilions.filter(p => MODEL[p.w.id] === name).forEach(p => { const pp = Parts(); EMBLEM.stele(pp); mountExhibit(p, pp); });
    }).then(() => { modelsLeft--; }));

    loadGLB(modelUrl('model-stone-lantern')).then(gltf => {
      const pp = fitParts(partsFrom(gltf.scene), 0.8, 1.6, 1);
      const mats = { stone: M.stone, glow: toon(0x3a2a1c, { emissive: col(AMBER), emissiveIntensity: 1.1 }) };
      pp.keys().forEach(k => {
        const im = new T.InstancedMesh(pp.geo(k), mats[k] || M.stone, lanternSpots.length);
        lanternSpots.forEach(([x, z, ry], i) => im.setMatrixAt(i, _m4.compose(_v.set(x, 0, z), _q.setFromEuler(_e.set(0, ry, 0)), _s.set(1, 1, 1))));
        im.frustumCulled = false;
        scene.add(im); if (k !== 'glow') ink(im, 0.025);
      });
    }).catch(() => {});

    loadGLB(modelUrl('model-visitor')).then(gltf => {
      const root = gltf.scene, pivot = root.getObjectByName('LanternPivot');
      root.updateMatrixWorld(true);
      const pv = pivot ? new T.Vector3().setFromMatrixPosition(pivot.matrixWorld) : new T.Vector3(0.69, 1.1, 0);
      const lanternNodes = new Set();
      if (pivot) pivot.traverse(o => lanternNodes.add(o));
      const bodyPP = Parts(), lanPP = Parts(), inv = new T.Matrix4().makeTranslation(-pv.x, -pv.y, -pv.z);
      root.traverse(o => {
        if (!o.isMesh) return;
        if (lanternNodes.has(o)) lanPP.addM(o.geometry, keyOf(o.material), new T.Matrix4().multiplyMatrices(inv, o.matrixWorld));
        else bodyPP.addM(o.geometry, keyOf(o.material), o.matrixWorld);
      });
      const mats = Object.assign({}, M, { glow: toon(0x3a2a1c, { emissive: col(AMBER), emissiveIntensity: 2.4 }), roof: toon(0x2d3236), ivory: toon(0xcfc3a8), red: toon(0x4f6270) });   // a blue-grey 青衫 robe
      body.userData.fallback.forEach(m => m.parent.remove(m));
      buildParts(bodyPP, mats, 0.02, body);
      carry.position.copy(pv);
      buildParts(lanPP, mats, 0.015, carry);
      carryLight.position.set(0, -0.5, 0); carryGlow.position.set(0, -0.55, 0);
      player.userData.visitor = true;
    }).catch(() => {});
  }
  loadModels();

  // repaint plaques and banners in the self-hosted serif once it is ready
  if (document.fonts && document.fonts.load) {
    Promise.all([document.fonts.load(`600 48px "Lx Serif"`), document.fonts.load(`400 24px "Lx Serif"`)])
      .then(() => redraws.forEach(f => f())).catch(() => {});
  }

  // ── input ───────────────────────────────────────────────
  const keys = new Set();
  const joy = { x: 0, y: 0, id: null };
  let started = false, uiOpen = null;
  addEventListener('keydown', e => {
    if (!started) { if (e.code === 'Enter' || e.code === 'Space') { e.preventDefault(); start(); } return; }
    if (e.code === 'Tab') { e.preventDefault(); toggleDir(); return; }
    if (e.code === 'Escape') { closeCard(); closeDir(); closeStele(); return; }
    if (e.code === 'KeyC' && !(e.target && /INPUT|TEXTAREA/.test(e.target.tagName))) { toggleStele(); return; }
    if (e.target && /INPUT|TEXTAREA/.test(e.target.tagName)) return;
    if (e.code === 'KeyE' || (e.code === 'Enter' && document.activeElement === canvas)) { interact(); return; }
    if (e.code === 'KeyM') { toggleMap(); return; }
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
    keys.add(e.code);
  });
  addEventListener('keyup', e => keys.delete(e.code));
  addEventListener('blur', () => keys.clear());

  let drag = null;
  canvas.addEventListener('pointerdown', e => {
    canvas.focus({ preventScroll: true });
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: 0 };
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', e => {
    if (!drag || drag.id !== e.pointerId) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    drag.x = e.clientX; drag.y = e.clientY; drag.moved += Math.abs(dx) + Math.abs(dy);
    const k = e.pointerType === 'touch' ? 0.008 : 0.005;
    S.yaw -= dx * k; S.pitch = clamp(S.pitch + dy * k * 0.8, 0.06, 1.25);
  });
  canvas.addEventListener('pointerup', e => {
    if (drag && drag.id === e.pointerId && drag.moved < 6 && started) pick(e.clientX, e.clientY);
    drag = null;
  });
  canvas.addEventListener('pointercancel', () => { drag = null; });
  canvas.addEventListener('wheel', e => { e.preventDefault(); S.dist = clamp(S.dist * (1 + e.deltaY * 0.0012), 4, 26); }, { passive: false });

  const joyEl = $('joy'), knob = joyEl.querySelector('i');
  joyEl.addEventListener('pointerdown', e => { joy.id = e.pointerId; joyEl.setPointerCapture(e.pointerId); joyMove(e); });
  joyEl.addEventListener('pointermove', e => { if (e.pointerId === joy.id) joyMove(e); });
  const joyEnd = () => { joy.id = null; joy.x = joy.y = 0; knob.style.transform = ''; };
  joyEl.addEventListener('pointerup', joyEnd); joyEl.addEventListener('pointercancel', joyEnd);
  function joyMove(e) {
    const r = joyEl.getBoundingClientRect();
    let dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
    const m = Math.hypot(dx, dy), max = r.width / 2 - 10;
    if (m > max) { dx *= max / m; dy *= max / m; }
    joy.x = dx / max; joy.y = dy / max;
    knob.style.transform = `translate(${dx}px,${dy}px)`;
  }
  $('tJump').addEventListener('click', () => jump());
  $('tAct').addEventListener('click', () => interact());

  const ray = new T.Raycaster(), ndc = new T.Vector2();
  function pick(cx, cy) {
    ndc.set(cx / innerWidth * 2 - 1, -(cy / innerHeight) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hits = ray.intersectObjects(pavilions.map(p => p.g), true);
    const h = hits.find(x => x.object.userData.work && x.distance < 90);
    if (h) openCard(h.object.userData.work);
  }

  function jump() { if (S.grounded) { S.vy = 6.4; S.grounded = false; sfx.hop(); } }

  // ── audio ───────────────────────────────────────────────
  const sfx = (() => {
    let ctx = null, master = null, on = true;
    const PENTA = [523.25, 587.33, 659.25, 783.99, 880, 1046.5];
    function init() {
      if (ctx) return;
      try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
      master = ctx.createGain(); master.gain.value = on ? 0.5 : 0; master.connect(ctx.destination);
      // soft sea: filtered brown noise with a slow swell
      const len = ctx.sampleRate * 4, buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
      let last = 0;
      for (let i = 0; i < len; i++) { last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02; d[i] = last * 3.2; }
      const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 520;
      const g = ctx.createGain(); g.gain.value = 0.09;
      const lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = 0.09; lg.gain.value = 0.08;
      lfo.connect(lg); lg.connect(g.gain); lfo.start();
      src.connect(lp); lp.connect(g); g.connect(master); src.start();
    }
    function tone(f, t0, dur, vol, type) {
      if (!ctx) return;
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = type || 'sine'; o.frequency.value = f;
      g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(vol, t0 + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      o.connect(g); g.connect(master); o.start(t0); o.stop(t0 + dur + 0.05);
    }
    return {
      init,
      toggle() { on = !on; if (master) master.gain.value = on ? 0.5 : 0; return on; },
      chime(i) { if (!ctx) return; const t = ctx.currentTime, f = PENTA[i % PENTA.length]; tone(f, t, 1.6, 0.18); tone(f * 2, t + 0.07, 1.1, 0.07); tone(f * 1.5, t + 0.16, 1.3, 0.06); },
      chord() { if (!ctx) return; const t = ctx.currentTime; [523.25, 659.25, 783.99, 1046.5].forEach((f, k) => tone(f, t + k * 0.12, 2.6, 0.12)); },
      fanfare() { if (!ctx) return; const t = ctx.currentTime; [392, 523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, k) => { tone(f, t + k * 0.16, 3.2, 0.11); tone(f / 2, t + k * 0.16, 3.2, 0.05, 'triangle'); }); },
      knock() { if (!ctx) return; const t = ctx.currentTime; tone(196, t, 0.5, 0.07, 'triangle'); tone(392, t + 0.02, 0.35, 0.03); },
      hop() { if (!ctx) return; const t = ctx.currentTime; tone(330, t, 0.15, 0.04, 'triangle'); },
      resume() { if (ctx && ctx.state === 'suspended') ctx.resume(); }
    };
  })();

  // guqin while you walk: two recordings from assets/audio/tracks, alternating, fading in on start
  const music = (() => {
    // tracks and their credits come from the media registry (data/media.json)
    const LIST = ['audio-guqin-yangguan-sandie', 'audio-guqin-zuiyu-changwan'].map(P.media).filter(Boolean);
    if (!LIST.length) return { start() {}, set() {}, tick() {}, visibility() {} };
    let el = null, i = Math.floor(Math.random() * LIST.length), on = true, vol = 0;
    const TARGET = 0.42;
    function load() {
      el.src = LIST[i].url;
      const pl = $('nowPlaying');
      pl.innerHTML = '♪ ' + creditHTML(LIST[i]);
      pl.classList.add('show'); clearTimeout(load.t); load.t = setTimeout(() => pl.classList.remove('show'), 7000);
    }
    return {
      start() {
        if (!el) {
          el = new Audio(); el.preload = 'auto';
          el.addEventListener('ended', () => { i = (i + 1) % LIST.length; load(); if (on) el.play().catch(() => {}); });
          load();
        }
        if (on && !document.hidden) el.play().catch(() => {});
      },
      set(v) { on = v; if (!el) return; if (on) el.play().catch(() => {}); else el.pause(); },
      tick(dt) { if (!el) return; vol = damp(vol, on && !document.hidden ? TARGET : 0, 0.8, dt); el.volume = clamp(vol, 0, 1); },
      visibility() { if (!el) return; if (document.hidden) el.pause(); else if (on && started) el.play().catch(() => {}); }
    };
  })();
  document.addEventListener('visibilitychange', () => music.visibility());
  // credit line from a media item: 古琴《阳关三叠》 · CharlieHuang 演奏 · CC BY-SA 3.0
  function creditHTML(m) {
    const c = m.credit || {}, esc = x => String(x || '').replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
    const ROLE = { performer: '演奏', composer: '作曲', 'composer-performer': '作曲并演奏', arranger: '整理', source: '来源' };
    const lic = /^CC-(BY(?:-SA|-NC|-ND)*)-(\d\.\d)$/.exec(c.license || '');
    const license = lic ? `<a href="https://creativecommons.org/licenses/${lic[1].toLowerCase()}/${lic[2]}/deed.zh-hans" target="_blank" rel="noopener">CC ${lic[1].replace(/-/g, ' ').replace(/ (SA|NC|ND)/g, '-$1')} ${lic[2]}</a>`
      : c.license === 'CC0-1.0' ? 'CC0' : c.license === 'LicenseRef-PublicDomain' ? '公有领域' : esc(c.license);
    return `<b>${esc(c.instrument)}《${esc(c.title)}》</b> · ${esc(c.by)} ${ROLE[c.role] || ''} · ${license}`;
  }
  {
    const tracks = ['audio-guqin-yangguan-sandie', 'audio-guqin-zuiyu-changwan'].map(P.media).filter(Boolean);
    const el = document.querySelector('#dir .credit');
    if (el && tracks.length) el.innerHTML = '配乐：' + tracks.map(creditHTML).join('；');
  }

  // ── HUD / UI ────────────────────────────────────────────
  const TOUCH = matchMedia('(pointer: coarse)').matches;
  const STATUS = { live: '在线', login: '需登录', internal: '内测', code: '后端 / 代码' };
  $('litT').textContent = P.works.length;
  $('dbars').innerHTML = islands.map(s => `<span title="${s.d.name}" style="--c:${(s.d.lamp || s.d.color)}"></span>`).join('');
  function hud() {
    $('litN').textContent = lit.size;
    const bars = $('dbars').children;
    islands.forEach((s, i) => { bars[i].style.setProperty('--p', (s.works.filter(w => lit.has(w.id)).length / s.works.length * 100) + '%'); });
    document.querySelectorAll('#dirList li').forEach(li => li.classList.toggle('lit', lit.has(li.dataset.id)));
    islands.forEach(s => { const h = document.querySelector(`#dirList h3[data-d="${s.d.id}"] span`); if (h) h.textContent = `${s.works.filter(w => lit.has(w.id)).length}/${s.works.length}`; });
  }

  let toastTimer = 0;
  function toast(title, sub, color) {
    const el = $('toast');
    el.querySelector('b').textContent = title; el.querySelector('span').textContent = sub || '';
    el.style.setProperty('--c', color || '#ffd696');
    el.classList.add('show'); clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 3600);
  }

  let cardWork = null;
  function openCard(w) {
    const d = w.district, c = $('card');
    c.style.setProperty('--c', d.lamp || d.color);
    $('cardDistrict').textContent = d.name;
    $('cardName').textContent = w.name;
    $('cardTag').textContent = w.tag;
    $('cardDesc').textContent = w.verse ? w.verse.text + (w.verse.cite ? '　' + w.verse.cite : '') : w.desc;
    $('cardStack').innerHTML = w.stack.map(s => `<span>${s}</span>`).join('');
    const isLit = lit.has(w.id);
    $('cardMeta').innerHTML = `<span class="lit-badge" style="--b:${isLit ? (d.lamp || d.color) : '#555'}">${isLit ? '已点亮' : '未点亮 · 走近即可点亮'}</span><span>${STATUS[w.status]}</span><span>${w.host}</span>`;
    const a = [];
    if (w.url) a.push(`<a class="primary" href="${w.url}" target="_blank" rel="noopener">打开作品 ↗</a>`);
    if (w.repo) a.push(`<a href="${w.repo}" target="_blank" rel="noopener">源码</a>`);
    a.push(`<a href="./#d-${d.id}">在作品集中看</a>`);
    $('cardActions').innerHTML = a.join('');
    c.classList.remove('hidden');
    cardWork = w; uiOpen = 'card';
  }
  function closeCard() { $('card').classList.add('hidden'); cardWork = null; if (uiOpen === 'card') uiOpen = null; }
  $('cardClose').addEventListener('click', closeCard);

  $('dirList').innerHTML = islands.map(s => `<h3 data-d="${s.d.id}" style="--c:${(s.d.lamp || s.d.color)}">${s.d.name}<span></span></h3><ul>` +
    s.works.map(w => `<li data-id="${w.id}" style="--c:${(s.d.lamp || s.d.color)}"><button><i></i>${w.name}<small>${w.tag.length > 12 ? w.tag.slice(0, 12) + '…' : w.tag}</small></button></li>`).join('') + '</ul>').join('');
  $('dirList').addEventListener('click', e => {
    const li = e.target.closest('li'); if (!li) return;
    const p = pavilions.find(p => p.w.id === li.dataset.id);
    closeDir(); teleport(p); openCard(p.w);
  });
  function toggleDir() { $('dir').classList.contains('hidden') ? openDir() : closeDir(); }
  function openDir() { $('dir').classList.remove('hidden'); const b = $('dirList').querySelector('button'); if (b) b.focus(); }
  function closeDir() { $('dir').classList.add('hidden'); canvas.focus({ preventScroll: true }); }
  $('btnDir').addEventListener('click', toggleDir);
  $('dirClose').addEventListener('click', closeDir);
  $('reset').addEventListener('click', () => {
    if (!confirm('清空所有已点亮的灯？')) return;
    lit.clear(); save(); shown.clear(); stele.paint();
    flights.splice(0).forEach(f => scene.remove(f.sp));
    pavilions.forEach(p => { p.lightT = 0; });
    islands.forEach(s => { s.beacon.on = 0; });
    allDone = false; hud();
  });
  let mapOn = true;
  function toggleMap() { mapOn = !mapOn; $('minimap').classList.toggle('hidden', !mapOn); $('btnMap').setAttribute('aria-pressed', mapOn); }
  $('btnMap').addEventListener('click', toggleMap);
  $('btnSound').addEventListener('click', e => { const on = sfx.toggle(); music.set(on); e.currentTarget.setAttribute('aria-pressed', on); });

  // 碑文 panel: the inscription in vertical columns, read right to left
  const byGlyph = GLYPHS.map((ch, i) => P.works.find(w => glyphIndex(w) === i));
  function renderStele() {
    const n = P.works.filter(w => shown.has(w.id)).length;
    $('steleN').textContent = `${n} / ${GLYPHS.length}`;
    $('steleText').innerHTML = STELE_LINES.map((line, r) => '<div>' + [...line].map((ch, k) => {
      const i = r * 6 + k, w = byGlyph[i];
      if (!w) return `<span class="g">${ch}</span>`;
      return shown.has(w.id)
        ? `<button class="g" data-id="${w.id}" title="拓自「${w.name}」">${ch}</button>`
        : `<button class="g blank" data-id="${w.id}" title="点亮「${w.name}」可拓得此字" aria-label="未拓：点亮「${w.name}」可拓得"></button>`;
    }).join('') + '</div>').join('') + (() => {
      const w = byGlyph[GLYPHS.length - 1];
      if (!w) return '';
      return `<div class="seal-col">` + (shown.has(w.id)
        ? `<button class="g seal" data-id="${w.id}" title="拓自「${w.name}」">${STELE_SEAL}</button>`
        : `<button class="g seal blank" data-id="${w.id}" title="点亮「${w.name}」可得此印" aria-label="未得：点亮「${w.name}」可得此印"></button>`) + '</div>';
    })();
    $('steleNote').textContent = n === GLYPHS.length
      ? '碑成。残卷旧拓重光，案牍交付灵机；灯下守候亲人，掌上山海可游；纸上故人长在，暗处线路长明。'
      : `还差 ${GLYPHS.length - n} 字。空格是还没点亮的灯，点一下就去那里。`;
  }
  function openStele() { closeCard(); closeDir(); renderStele(); $('stele').classList.remove('hidden'); uiOpen = 'stele'; }
  function closeStele() { if ($('stele').classList.contains('hidden')) return; $('stele').classList.add('hidden'); if (uiOpen === 'stele') uiOpen = null; canvas.focus({ preventScroll: true }); }
  function toggleStele() { $('stele').classList.contains('hidden') ? openStele() : closeStele(); }
  $('btnStele').addEventListener('click', toggleStele);
  $('steleClose').addEventListener('click', closeStele);
  $('steleText').addEventListener('click', e => {
    const b = e.target.closest('button[data-id]'); if (!b) return;
    const p = pavilions.find(p => p.w.id === b.dataset.id);
    closeStele(); teleport(p); openCard(p.w);
  });
  $('promptBtn').addEventListener('click', () => interact());

  function teleport(p) {
    const dx = p.s.x - p.x, dz = p.s.z - p.z, m = Math.hypot(dx, dz);
    S.x = p.x + dx / m * 3; S.z = p.z + dz / m * 3; S.y = 0; S.vy = 0; S.vx = S.vz = 0;
    S.face = Math.atan2(-dx, -dz);
    // camera off to the side of the island centre so the district beacon does not block the view
    const ux = dx / m, uz = dz / m;
    S.yaw = Math.atan2(ux * 0.55 - uz * 0.84, uz * 0.55 + ux * 0.84);
    S.pitch = 0.42; S.dist = 8.5;
    player.position.set(S.x, 0, S.z);
    snapCamera();
  }

  // ── lighting logic ──────────────────────────────────────
  let near = null, allDone = lit.size === P.works.length;
  function lightUp(p) {
    if (lit.has(p.w.id)) return;
    lit.add(p.w.id); save();
    p.pulse = 1;
    burst(p.x, 1.8, p.z, (p.s.d.lamp || p.s.d.color), 36, 3.2, 1.4);
    sfx.chime(p.s.works.indexOf(p.w));
    fly(p);
    hud();
    const done = p.s.works.every(w => lit.has(w.id));
    if (lit.size === P.works.length) {
      allDone = true; finale = 9;
      setTimeout(() => { sfx.fanfare(); toast(`${P.works.length} 盏灯全部点亮`, '灯塔变成了金色，《灯港记》碑成。', '#ffd27a'); }, 900);
      setTimeout(() => { if (!uiOpen) openStele(); }, 5200);
    } else if (done) {
      setTimeout(() => { sfx.chord(); toast(`${p.s.d.name} · 全部点亮`, `${p.s.works.length} 件作品，灯柱已升起`, (p.s.d.lamp || p.s.d.color)); }, 500);
      burst(p.s.x, 6, p.s.z, (p.s.d.lamp || p.s.d.color), 80, 6, 2.2);
    } else {
      toast(`点亮「${p.w.name}」`, `拓得「${glyphOf(p.w)}」字，飞往碑上 · 集碑 ${lit.size}/${GLYPHS.length} · ${TOUCH ? '点“查看”' : '按 E 查看'}`, (p.s.d.lamp || p.s.d.color));
    }
  }
  let atStele = false;
  function interact() {
    if (cardWork) { closeCard(); return; }
    if (uiOpen === 'stele') { closeStele(); return; }
    if (near) openCard(near.w); else if (atStele) openStele();
  }

  // ── intro / start ───────────────────────────────────────
  const hashId = decodeURIComponent((location.hash || '').slice(1));
  const hashPav = pavilions.find(p => p.w.id === hashId);
  if (hashPav) $('start').textContent = `前往「${hashPav.w.name}」`;
  function start() {
    if (started) return;
    started = true;
    $('intro').classList.add('hidden');
    sfx.init(); sfx.resume(); music.start();
    if (hashPav) { teleport(hashPav); openCard(hashPav.w); } else snapCamera();
    canvas.focus({ preventScroll: true });
  }
  $('start').addEventListener('click', start);
  addEventListener('pointerdown', () => sfx.resume());

  // ── camera ──────────────────────────────────────────────
  const camTarget = new T.Vector3(), camWant = new T.Vector3();
  function desiredCamera() {
    camTarget.set(S.x, S.y + 1.5, S.z);
    const cp = Math.cos(S.pitch);
    camWant.set(S.x + Math.sin(S.yaw) * cp * S.dist, S.y + 1.5 + Math.sin(S.pitch) * S.dist, S.z + Math.cos(S.yaw) * cp * S.dist);
    // keep the camera out of the lighthouse and above the sea
    const lr = Math.hypot(camWant.x, camWant.z);
    if (lr < 4 && camWant.y < 17) { const k = 4 / Math.max(lr, 0.01); camWant.x *= k; camWant.z *= k; }
    camWant.y = Math.max(camWant.y, 0.6);
    // if a pine stands between the player and the camera, bring the camera in front of it
    let keep = 1;
    for (const [x, z, s] of treeSpots) {
      if ((x - camTarget.x) ** 2 + (z - camTarget.z) ** 2 > (S.dist + 3) ** 2) continue;
      for (let t = 0.3; t <= 1.001; t += 0.1) {
        const px = lerp(camTarget.x, camWant.x, t), py = lerp(camTarget.y, camWant.y, t), pz = lerp(camTarget.z, camWant.z, t);
        if (py < 4.3 * s && (px - x) ** 2 + (pz - z) ** 2 < (1.3 * s) ** 2) { keep = Math.min(keep, t - 0.12); break; }
      }
    }
    if (keep < 1) camWant.lerpVectors(camTarget, camWant, Math.max(keep, 0.22));
  }
  function snapCamera() { desiredCamera(); camera.position.copy(camWant); camera.lookAt(camTarget); }

  // ── minimap ─────────────────────────────────────────────
  const mm = $('minimap'), mctx = mm.getContext('2d');
  function drawMap() {
    const W = mm.width, C = W / 2, k = (W / 2 - 8) / (RING + 22);
    mctx.clearRect(0, 0, W, W);
    mctx.save(); mctx.beginPath(); mctx.arc(C, C, C - 2, 0, 7); mctx.clip();
    mctx.fillStyle = '#121921'; mctx.fillRect(0, 0, W, W);
    const X = x => C + x * k, Z = z => C + z * k;
    mctx.strokeStyle = '#5b4632'; mctx.lineWidth = 2.8 * k;
    for (const s of islands) { mctx.beginPath(); mctx.moveTo(X(Math.cos(s.a) * R0), Z(Math.sin(s.a) * R0)); mctx.lineTo(X(s.x - Math.cos(s.a) * s.r), Z(s.z - Math.sin(s.a) * s.r)); mctx.stroke(); }
    mctx.fillStyle = '#3a4238';
    mctx.beginPath(); mctx.arc(X(0), Z(0), R0 * k, 0, 7); mctx.fill();
    for (const s of islands) { mctx.beginPath(); mctx.arc(X(s.x), Z(s.z), s.r * k, 0, 7); mctx.fill(); }
    for (const s of islands) {
      mctx.fillStyle = s.beacon.on > 0.5 ? (s.d.lamp || s.d.color) : 'rgba(255,255,255,.18)';
      mctx.beginPath(); mctx.arc(X(s.x), Z(s.z), 3.2, 0, 7); mctx.fill();
    }
    for (const p of pavilions) {
      const on = lit.has(p.w.id);
      mctx.fillStyle = on ? (p.s.d.lamp || p.s.d.color) : '#5d5a55';
      mctx.beginPath(); mctx.arc(X(p.x), Z(p.z), on ? 4 : 3, 0, 7); mctx.fill();
    }
    mctx.fillStyle = allDone ? '#ffd27a' : '#e8e2d5'; mctx.beginPath(); mctx.arc(X(0), Z(0), 4, 0, 7); mctx.fill();
    mctx.fillStyle = '#ebe5d7'; mctx.fillRect(X(stele.x) - 3, Z(stele.z) - 4, 6, 8);
    // view wedge + player
    const px = X(S.x), pz = Z(S.z), va = Math.atan2(-Math.cos(S.yaw), -Math.sin(S.yaw));
    mctx.fillStyle = 'rgba(255,214,150,.14)'; mctx.beginPath(); mctx.moveTo(px, pz); mctx.arc(px, pz, 46, va - 0.5, va + 0.5); mctx.fill();
    mctx.translate(px, pz); mctx.rotate(-S.face + Math.PI);
    mctx.fillStyle = '#ffd696'; mctx.beginPath(); mctx.moveTo(0, -9); mctx.lineTo(6, 6); mctx.lineTo(-6, 6); mctx.closePath(); mctx.fill();
    mctx.restore();
    mctx.strokeStyle = 'rgba(232,226,213,.25)'; mctx.lineWidth = 2; mctx.beginPath(); mctx.arc(C, C, C - 2, 0, 7); mctx.stroke();
  }

  // ── main loop ───────────────────────────────────────────
  let finale = 0, frame = 0, last = performance.now();
  const fwd = new T.Vector3();
  function resize() {
    renderer.setSize(innerWidth, innerHeight, false);
    camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
  }
  addEventListener('resize', resize); resize();
  hud();
  islands.forEach(s => { if (s.works.every(w => lit.has(w.id))) s.beacon.on = 1; });

  function update(dt, t) {
    // movement
    let ix = 0, iz = 0;
    if (started) {
      if (keys.has('KeyW') || keys.has('ArrowUp')) iz += 1;
      if (keys.has('KeyS') || keys.has('ArrowDown')) iz -= 1;
      if (keys.has('KeyA') || keys.has('ArrowLeft')) ix -= 1;
      if (keys.has('KeyD') || keys.has('ArrowRight')) ix += 1;
      if (keys.has('Space')) { jump(); keys.delete('Space'); }
      ix += joy.x; iz -= joy.y;
    }
    const im = Math.hypot(ix, iz);
    if (im > 1) { ix /= im; iz /= im; }
    const run = keys.has('ShiftLeft') || keys.has('ShiftRight') || Math.hypot(joy.x, joy.y) > 0.92;
    const speed = run ? 9.5 : 5.2;
    const fx = -Math.sin(S.yaw), fz = -Math.cos(S.yaw), rx = Math.cos(S.yaw), rz = -Math.sin(S.yaw);
    const tvx = (fx * iz + rx * ix) * speed, tvz = (fz * iz + rz * ix) * speed;
    S.vx = damp(S.vx, tvx, 12, dt); S.vz = damp(S.vz, tvz, 12, dt);
    let nx = S.x + S.vx * dt, nz = S.z + S.vz * dt;
    if (!walkable(nx, nz)) {
      if (walkable(nx, S.z)) nz = S.z; else if (walkable(S.x, nz)) nx = S.x; else { nx = S.x; nz = S.z; }
    }
    for (const o of obstacles) {
      const dx = nx - o.x, dz = nz - o.z, d = Math.hypot(dx, dz), min = o.r + 0.34;
      if (d < min && d > 1e-4) { nx = o.x + dx / d * min; nz = o.z + dz / d * min; }
    }
    if (walkable(nx, nz)) { S.x = nx; S.z = nz; }
    const sp = Math.hypot(S.vx, S.vz);
    if (sp > 0.4) {
      const want = Math.atan2(S.vx, S.vz);
      let da = ((want - S.face + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
      S.face += da * (1 - Math.exp(-12 * dt));
    }
    S.vy -= 18 * dt; S.y += S.vy * dt;
    if (S.y <= 0) { S.y = 0; S.vy = 0; S.grounded = true; }
    S.walk += sp * dt * 1.7;
    player.position.set(S.x, S.y, S.z);
    player.rotation.y = S.face;
    body.position.y = S.grounded ? Math.abs(Math.sin(S.walk)) * 0.08 * Math.min(sp / 5, 1) : 0;
    body.rotation.z = Math.sin(S.walk) * 0.05 * Math.min(sp / 5, 1);
    carry.rotation.x = -Math.sin(S.walk * 2) * 0.22 * Math.min(sp / 5, 1); carry.rotation.z = Math.sin(t * 1.3) * 0.04;
    player.userData.shadow.position.y = 0.03 - S.y; player.userData.shadow.scale.setScalar(1 / (1 + S.y * 0.4));

    // camera
    if (started) {
      desiredCamera();
      camera.position.x = damp(camera.position.x, camWant.x, 9, dt);
      camera.position.y = damp(camera.position.y, camWant.y, 9, dt);
      camera.position.z = damp(camera.position.z, camWant.z, 9, dt);
      camera.lookAt(camTarget);
    } else {
      const a = t * 0.05;
      camera.position.set(Math.cos(a) * 92, 38, Math.sin(a) * 92);
      camera.lookAt(0, 2, 0);
    }

    // proximity
    near = null; let nd = PAV_R;
    for (const p of pavilions) {
      const d = Math.hypot(p.x - S.x, p.z - S.z);
      if (d < nd) { nd = d; near = p; }
      const cd = camera.position.distanceTo(p.g.position);
      p.label.material.opacity = started ? clamp((24 - cd) / 8, 0, 1) : 0;
    }
    if (started && near) lightUp(near);
    atStele = !near && Math.hypot(stele.x - S.x, stele.z - S.z) < 3.9;
    const pr = $('prompt');
    if (started && (near || atStele) && !cardWork && uiOpen !== 'stele') {
      pr.classList.remove('hidden'); pr.style.setProperty('--c', near ? (near.s.d.lamp || near.s.d.color) : '#ebe5d7');
      $('promptName').textContent = near ? near.w.name : `《${STELE_TITLE}》 集碑 ${shown.size}/${GLYPHS.length}`;
      $('tAct').classList.remove('hidden');
    } else { pr.classList.add('hidden'); $('tAct').classList.add('hidden'); }
    if (cardWork && !near) {
      const cp = pavilions.find(p => p.w === cardWork);
      if (cp && Math.hypot(cp.x - S.x, cp.z - S.z) > 9) closeCard();
    }

    // pavilions
    for (const p of pavilions) {
      const target = lit.has(p.w.id) ? 1 : 0;
      p.lightT = damp(p.lightT, target, 3, dt);
      p.pulse = Math.max(0, p.pulse - dt * 0.8);
      const flick = 0.92 + 0.08 * Math.sin(t * 7 + p.x) * Math.sin(t * 3.1 + p.z);
      p.lamp.material.emissiveIntensity = 0.05 + p.lightT * 1.25 * flick + p.pulse * 2;
      p.glow.material.opacity = p.lightT * 0.8 * flick;
      p.glow.scale.setScalar(3.0 + p.pulse * 6 + (near === p ? 0.6 : 0));
      p.lantern.rotation.z = Math.sin(t * 1.1 + p.x) * 0.05; p.lantern.rotation.x = Math.sin(t * 0.8 + p.z) * 0.04;
      // the lantern wakes the sculpture and the plaque
      const wake = p.lightT + p.pulse * 0.6;
      for (const m of p.exGlow) m.emissiveIntensity = 0.2 + wake * 1.5 * flick;
      for (const m of p.exBody) m.emissiveIntensity = wake * 0.09;
      p.board.material.color.setScalar(0.55 + p.lightT * 0.45);
    }
    // district beacons
    for (const s of islands) {
      const done = s.works.every(w => lit.has(w.id));
      s.beacon.on = damp(s.beacon.on, done ? 1 : 0, 1.4, dt);
      const frac = s.works.filter(w => lit.has(w.id)).length / s.works.length;
      s.beacon.orbMat.emissiveIntensity = 0.25 + frac * 1.2 + s.beacon.on * 2.2;
      s.beacon.orbGlow.material.opacity = 0.2 + frac * 0.4 + s.beacon.on * 0.4;
      s.beacon.orbGlow.scale.setScalar(4 + s.beacon.on * 7 + Math.sin(t * 2) * 0.3 * s.beacon.on);
      const cd = camera.position.distanceTo(new T.Vector3(s.x, 8, s.z));
      s.beacon.colMat.opacity = s.beacon.on * (0.11 + Math.sin(t * 1.5 + s.i) * 0.025) * clamp((cd - 8) / 16, 0, 1);
      s.beacon.banner.rotation.x = Math.sin(t * 0.7 + s.i) * 0.035; s.beacon.banner.rotation.z = Math.sin(t * 0.53 + s.i * 2) * 0.025;
    }
    // lighthouse
    const L = lighthouse.userData;
    L.beams.rotation.y = t * 0.35;
    const gold = allDone ? 1 : 0;
    waterU.uGold.value = damp(waterU.uGold.value, gold, 0.8, dt);
    const g = waterU.uGold.value;
    L.beamMat.opacity = 0.06 + g * 0.04;
    L.beamMat.color.copy(col(0xffd9a0)).lerp(col(0xffc24a), g);
    L.light.intensity = 1.1 + g * 0.9;
    L.lamp.material.emissiveIntensity = 2.2 + g * 2.5;
    L.glow.scale.setScalar(9 + g * 8);
    L.sign.material.opacity = started ? clamp((Math.hypot(camera.position.x, camera.position.z) - 6) / 10, 0, 1) : 1;
    if (finale > 0) {
      finale -= dt;
      if (Math.random() < dt * 2.2) {
        const a = Math.random() * 6.28, r = 8 + Math.random() * 30;
        const dd = P.districts[Math.floor(Math.random() * P.districts.length)], c = dd.lamp || dd.color;
        burst(Math.cos(a) * r, 22 + Math.random() * 14, Math.sin(a) * r, c, 70, 7, 2.4);
      }
    }
    // flying characters: rise from the lantern, arc over the water, settle into the stone
    for (let i = flights.length - 1; i >= 0; i--) {
      const f = flights[i]; f.t += dt / f.dur;
      const k = clamp(f.t, 0, 1), e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2, u = 1 - e;
      if (f.t < 0) { f.sp.position.copy(f.a); f.sp.position.y += (f.t + 0.35) * 2.2; }
      else f.sp.position.set(u * u * f.a.x + 2 * u * e * f.c.x + e * e * f.b.x, u * u * f.a.y + 2 * u * e * f.c.y + e * e * f.b.y, u * u * f.a.z + 2 * u * e * f.c.z + e * e * f.b.z);
      f.sp.scale.setScalar(0.8 + Math.sin(k * Math.PI) * 1.4 - k * 0.45);
      if (f.t >= 1) {
        scene.remove(f.sp); f.sp.material.map.dispose(); f.sp.material.dispose(); flights.splice(i, 1);
        shown.add(f.id); stele.paint(); stele.pulse = 1; sfx.knock();
        if (!$('stele').classList.contains('hidden')) renderStele();
      }
    }
    stele.pulse = Math.max(0, stele.pulse - dt * 0.9);
    stele.glow.material.opacity = stele.pulse * 0.7 + (shown.size === GLYPHS.length ? 0.18 + Math.sin(t * 1.4) * 0.05 : 0);
    music.tick(dt);

    // fireflies
    const fp = flies.pos;
    flies.base.forEach((b, i) => {
      fp[i * 3] = b[0] + Math.sin(t * 0.4 + b[3]) * 1.2;
      fp[i * 3 + 1] = b[1] + Math.sin(t * 0.9 + b[3] * 2) * 0.4;
      fp[i * 3 + 2] = b[2] + Math.cos(t * 0.33 + b[3]) * 1.2;
    });
    flies.pts.geometry.attributes.position.needsUpdate = true;
    flies.pts.material.opacity = 0.6 + Math.sin(t * 2) * 0.25;
    // bursts
    for (let i = bursts.length - 1; i >= 0; i--) {
      const b = bursts[i]; b.t += dt;
      const n = b.vel.length;
      for (let k = 0; k < n; k++) {
        b.vel[k][1] -= 3.5 * dt;
        b.pos[k * 3] += b.vel[k][0] * dt; b.pos[k * 3 + 1] += b.vel[k][1] * dt; b.pos[k * 3 + 2] += b.vel[k][2] * dt;
      }
      b.p.geometry.attributes.position.needsUpdate = true;
      b.p.material.opacity = 1 - b.t / b.life;
      if (b.t > b.life) { scene.remove(b.p); b.p.geometry.dispose(); b.p.material.dispose(); bursts.splice(i, 1); }
    }
    waterU.uTime.value = t;
  }

  function loop(now) {
    const dt = Math.min((now - last) / 1000, 0.05); last = now;
    const t = now / 1000;
    update(dt, t);
    renderer.render(scene, camera);
    if (mapOn && started && (frame++ % 2 === 0)) drawMap();
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);

  // debug / test hook
  window.__harbour = { pavilions, lit, teleport, state: S, islands, walkable, start, renderer, stele, shown, flights, openStele, models: () => modelsLeft, visitor: () => !!player.userData.visitor };
}).catch(function (e) {
  console.error(e);
  const d = document.createElement('div');
  d.className = 'fallback';
  d.innerHTML = '<p>灯港数据加载失败，请刷新重试。<br><br><a href="works/">回到作品集</a></p>';
  document.body.appendChild(d);
});
