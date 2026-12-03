/*
 * 灯港 · Lx050 作品集的 3D 场景
 * 数据来自 assets/portfolio/works.js；three.js r128（vendor/three.min.js，全局 THREE）。
 * 夜海上一座灯塔岛 + 六座方向岛，每件作品是一座亭子里的一盏灯：走近点亮，按 E 查看。
 */
(function () {
  'use strict';
  const P = window.PORTFOLIO;
  const T = window.THREE;
  const $ = id => document.getElementById(id);
  const canvas = $('scene');

  function fail(msg) {
    const d = document.createElement('div');
    d.className = 'fallback';
    d.innerHTML = `<p>${msg}<br><br><a href="./">回到作品集</a></p>`;
    document.body.appendChild(d);
  }
  if (!T || !P) return fail('资源加载失败。');

  let renderer;
  try {
    renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  } catch (e) { return fail('你的浏览器没有开启 WebGL，无法进入灯港。'); }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.outputEncoding = T.sRGBEncoding;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;

  const FOG = 0x0e1828;
  const scene = new T.Scene();
  scene.background = new T.Color(FOG);
  scene.fog = new T.FogExp2(FOG, 0.0095);
  const camera = new T.PerspectiveCamera(55, 1, 0.1, 1000);

  const col = h => new T.Color(h).convertSRGBToLinear();
  const lerp = (a, b, t) => a + (b - a) * t;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  // ── persistence ─────────────────────────────────────────
  const KEY = 'lx050-lantern-harbour-v1';
  const lit = new Set();
  try { (JSON.parse(localStorage.getItem(KEY) || '[]') || []).forEach(id => { if (P.works.some(w => w.id === id)) lit.add(id); }); } catch (e) { /* private mode */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify([...lit])); } catch (e) { /* ignore */ } };

  // ── textures ────────────────────────────────────────────
  function glowTexture() {
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.18, 'rgba(255,255,255,.55)');
    gr.addColorStop(0.5, 'rgba(255,255,255,.12)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    return new T.CanvasTexture(c);
  }
  const GLOW = glowTexture();
  const FONT = '"PingFang SC","Hiragino Sans GB","Microsoft YaHei","Noto Sans SC","Noto Sans CJK SC",sans-serif';

  function labelSprite(title, sub, color, big) {
    const c = document.createElement('canvas');
    const W = 512, H = big ? 150 : 128; c.width = W; c.height = H;
    const g = c.getContext('2d');
    g.font = `600 ${big ? 56 : 44}px ${FONT}`;
    const tw = Math.min(W - 40, Math.max(g.measureText(title).width, sub ? (g.font = `400 24px ${FONT}`, g.measureText(sub).width) : 0) + 56);
    const x0 = (W - tw) / 2;
    g.fillStyle = 'rgba(9,13,18,.74)';
    const r = 18; g.beginPath();
    g.moveTo(x0 + r, 6); g.arcTo(x0 + tw, 6, x0 + tw, H - 6, r); g.arcTo(x0 + tw, H - 6, x0, H - 6, r);
    g.arcTo(x0, H - 6, x0, 6, r); g.arcTo(x0, 6, x0 + tw, 6, r); g.fill();
    g.fillStyle = color; g.fillRect(x0 + 22, 6, 46, 5);
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = '#efe9dc'; g.font = `600 ${big ? 56 : 44}px ${FONT}`;
    g.fillText(title, W / 2, sub ? H * 0.42 : H / 2, W - 60);
    if (sub) { g.fillStyle = '#a9a294'; g.font = `400 24px ${FONT}`; g.fillText(sub, W / 2, H * 0.76, W - 60); }
    const tex = new T.CanvasTexture(c); tex.encoding = T.sRGBEncoding; tex.anisotropy = 4;
    const s = new T.Sprite(new T.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, fog: false }));
    s.scale.set(big ? 9 : 4.4, (big ? 9 : 4.4) * H / W, 1);
    s.renderOrder = 10;
    return s;
  }
  function glowSprite(color, size, opacity) {
    const s = new T.Sprite(new T.SpriteMaterial({ map: GLOW, color: col(color), transparent: true, opacity, depthWrite: false, blending: T.AdditiveBlending }));
    s.scale.setScalar(size);
    return s;
  }

  // ── sky, stars, water ───────────────────────────────────
  const moonDir = new T.Vector3(-0.45, 0.42, -0.78).normalize();
  const sky = new T.Mesh(new T.SphereGeometry(600, 32, 16), new T.ShaderMaterial({
    side: T.BackSide, depthWrite: false, fog: false,
    uniforms: { uMoon: { value: moonDir } },
    vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
    fragmentShader: `uniform vec3 uMoon; varying vec3 vP;
      void main(){ vec3 d = normalize(vP); float h = d.y;
        vec3 c = mix(vec3(.055,.094,.157), vec3(.012,.02,.045), smoothstep(-.02,.55,h));
        c += vec3(.20,.12,.10) * pow(1.-abs(h), 10.) * .5;
        float m = max(dot(d, uMoon), 0.);
        c += vec3(.92,.94,1.) * smoothstep(.9993,.9996,m) + vec3(.35,.42,.6) * pow(m, 60.) * .5 + vec3(.15,.2,.3) * pow(m, 6.) * .18;
        gl_FragColor = vec4(c, 1.); }`
  }));
  scene.add(sky);

  {
    const n = 1400, pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const u = rnd() * Math.PI * 2, v = 0.04 + rnd() * 0.96;
      const y = v * v, r = Math.sqrt(1 - y * y);
      pos.set([Math.cos(u) * r * 520, y * 520, Math.sin(u) * r * 520], i * 3);
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3));
    scene.add(new T.Points(g, new T.PointsMaterial({ color: col(0xdfe6ff), size: 1.6, sizeAttenuation: false, fog: false, transparent: true, opacity: 0.85 })));
  }

  const waterU = T.UniformsUtils.merge([T.UniformsLib.fog, { uTime: { value: 0 }, uMoon: { value: moonDir }, uGold: { value: 0 } }]);
  const water = new T.Mesh(new T.PlaneGeometry(900, 900, 180, 180).rotateX(-Math.PI / 2), new T.ShaderMaterial({
    uniforms: waterU, fog: true,
    vertexShader: `uniform float uTime; varying vec3 vW; varying float vH;
      #include <fog_pars_vertex>
      void main(){ vec4 wp = modelMatrix * vec4(position,1.);
        float h = sin(wp.x*.11+uTime*.7)*.28 + sin(wp.z*.17+uTime*.55)*.22 + sin((wp.x-wp.z)*.37+uTime*1.4)*.07;
        wp.y += h; vH = h; vW = wp.xyz;
        vec4 mvPosition = viewMatrix * wp; gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader: `uniform float uTime; uniform vec3 uMoon; uniform float uGold; varying vec3 vW; varying float vH;
      #include <fog_pars_fragment>
      void main(){
        vec3 c = mix(vec3(.012,.04,.07), vec3(.05,.12,.16), smoothstep(-.45,.5,vH));
        float s = sin(vW.x*1.7+uTime*1.1)*sin(vW.z*1.3-uTime*.8);
        float lane = exp(-pow((vW.x - vW.z*(uMoon.x/uMoon.z))*.03, 2.));
        c += vec3(.55,.62,.8) * pow(max(s,0.), 18.) * (.18 + lane*.9);
        float d = length(vW.xz);
        c += mix(vec3(.9,.6,.3), vec3(1.,.8,.4), uGold) * .06 * exp(-d*.035) * (1. + uGold);
        gl_FragColor = vec4(c, 1.);
        #include <fog_fragment>
      }`
  }));
  water.position.y = -0.9;
  scene.add(water);

  // ── lights ──────────────────────────────────────────────
  scene.add(new T.HemisphereLight(col(0x7f93b8), col(0x1a1410), 0.55));
  const moon = new T.DirectionalLight(col(0xa9bcff), 0.55);
  moon.position.copy(moonDir).multiplyScalar(100);
  scene.add(moon);

  // ── shared materials ────────────────────────────────────
  const M = {
    grass: new T.MeshStandardMaterial({ color: col(0x24382a), roughness: 1 }),
    rock: new T.MeshStandardMaterial({ color: col(0x37322d), roughness: 1, flatShading: true }),
    sand: new T.MeshStandardMaterial({ color: col(0x6f6450), roughness: 1 }),
    pave: new T.MeshStandardMaterial({ color: col(0x4a463f), roughness: .95 }),
    stone: new T.MeshStandardMaterial({ color: col(0x6c665c), roughness: .9 }),
    wood: new T.MeshStandardMaterial({ color: col(0x5e3d27), roughness: .85 }),
    plank: new T.MeshStandardMaterial({ color: col(0x4b3424), roughness: .9 }),
    white: new T.MeshStandardMaterial({ color: col(0xd8d0c0), roughness: .7 }),
    red: new T.MeshStandardMaterial({ color: col(0x9a3a2b), roughness: .7 }),
    dark: new T.MeshStandardMaterial({ color: col(0x22262b), roughness: .6, metalness: .3 }),
    trunk: new T.MeshStandardMaterial({ color: col(0x3b2a1f), roughness: 1 }),
    leaf: new T.MeshStandardMaterial({ color: col(0x1d3a2c), roughness: 1, flatShading: true }),
    lamp: new T.MeshStandardMaterial({ color: col(0x2a2118), emissive: col(0xffb35c), emissiveIntensity: 1.6 })
  };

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
    const top = new T.Mesh(new T.CylinderGeometry(r, r * 1.04 + 0.6, 2.2, 72, 1), [M.rock, M.grass, M.rock]);
    top.position.y = -1.1; g.add(top);
    const base = new T.Mesh(new T.CylinderGeometry(r * 1.04 + 0.6, r * 1.1 + 2.4, 3, 40, 1), M.rock);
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

  // central island + lighthouse
  islandMesh(R0, 0, 0);
  flatRing(0.01, 9, M.pave, 0, 0);
  flatRing(9, 9.5, M.stone, 0, 0, 0.03);
  const lighthouse = new T.Group();
  {
    const add = (geo, mat, y) => { const m = new T.Mesh(geo, mat); m.position.y = y; lighthouse.add(m); return m; };
    add(new T.CylinderGeometry(2.4, 2.8, 1.2, 16), M.stone, 0.6);
    add(new T.CylinderGeometry(1.35, 1.9, 11, 20), M.white, 6.7);
    add(new T.CylinderGeometry(1.62, 1.72, 1.1, 20), M.red, 4.2);
    add(new T.CylinderGeometry(1.45, 1.53, 1.1, 20), M.red, 8.2);
    add(new T.CylinderGeometry(1.9, 1.9, 0.3, 20), M.dark, 12.3);
    lighthouse.userData.lamp = add(new T.CylinderGeometry(1.05, 1.05, 1.5, 12), new T.MeshStandardMaterial({ color: col(0x2b2014), emissive: col(0xffc477), emissiveIntensity: 2.2 }), 13.2);
    add(new T.ConeGeometry(1.45, 1.4, 12), M.dark, 14.6);
    add(new T.SphereGeometry(0.22, 10, 8), M.red, 15.4);
    const light = new T.PointLight(col(0xffc98a), 2.2, 46, 2); light.position.y = 13.2; lighthouse.add(light);
    lighthouse.userData.light = light;
    const glow = glowSprite(0xffc98a, 9, 0.8); glow.position.y = 13.2; lighthouse.add(glow);
    lighthouse.userData.glow = glow;
    const beamMat = new T.MeshBasicMaterial({ color: col(0xffd9a0), transparent: true, opacity: 0.075, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, fog: false });
    const beams = new T.Group(); beams.position.y = 13.2;
    for (let k = 0; k < 2; k++) {
      const cone = new T.Mesh(new T.ConeGeometry(5.5, 70, 24, 1, true).translate(0, -35, 0), beamMat);
      cone.rotation.z = Math.PI / 2 + k * Math.PI; cone.rotation.x = 0.06; beams.add(cone);
    }
    lighthouse.add(beams);
    lighthouse.userData.beams = beams; lighthouse.userData.beamMat = beamMat;
  }
  scene.add(lighthouse);
  obstacles.push({ x: 0, z: 0, r: 2.7 });
  {
    const sign = labelSprite('灯港', '走近每一盏灯，把它点亮', '#ffb060', true);
    sign.position.set(0, 18, 0); scene.add(sign);
    lighthouse.userData.sign = sign;
  }

  // bridges
  {
    const postGeo = new T.BoxGeometry(0.16, 1.0, 0.16), headGeo = new T.BoxGeometry(0.26, 0.26, 0.26);
    const posts = [], heads = [];
    for (const s of islands) {
      const a = s.a, c = Math.cos(a), sn = Math.sin(a);
      const t0 = R0 - 1, t1 = RING - s.r + 1, len = t1 - t0;
      const deck = new T.Mesh(new T.BoxGeometry(len, 0.4, 2.8), M.plank);
      deck.position.set(c * (t0 + len / 2), -0.2, sn * (t0 + len / 2)); deck.rotation.y = -a; scene.add(deck);
      for (const side of [-1, 1]) {
        const rail = new T.Mesh(new T.BoxGeometry(len, 0.08, 0.1), M.wood);
        rail.position.set(c * (t0 + len / 2) - sn * side * 1.35, 0.85, sn * (t0 + len / 2) + c * side * 1.35);
        rail.rotation.y = -a; scene.add(rail);
        for (let t = t0 + 1; t < t1; t += 3) {
          const p = new T.Vector3(c * t - sn * side * 1.35, 0.4, sn * t + c * side * 1.35);
          posts.push(p);
          if (Math.round((t - t0 - 1) / 3) % 2 === (side > 0 ? 0 : 1)) heads.push(new T.Vector3(p.x, 1.0, p.z));
        }
      }
      // spoke paths on the central plaza and into the island
      strip(c * 9.5, sn * 9.5, c * (R0 - 0.6), sn * (R0 - 0.6), 2.6, M.pave);
      strip(s.x - c * (s.r - 0.4), s.z - sn * (s.r - 0.4), s.x - c * (s.rp - 1), s.z - sn * (s.rp - 1), 2.4, M.pave);
      // pillars into the water
      for (let t = t0 + 3; t < t1 - 1; t += 6) {
        const pil = new T.Mesh(new T.CylinderGeometry(0.25, 0.3, 4, 8), M.wood);
        pil.position.set(c * t, -2.4, sn * t); scene.add(pil);
      }
    }
    const ip = new T.InstancedMesh(postGeo, M.wood, posts.length);
    posts.forEach((p, i) => ip.setMatrixAt(i, new T.Matrix4().makeTranslation(p.x, p.y, p.z)));
    scene.add(ip);
    const ih = new T.InstancedMesh(headGeo, M.lamp, heads.length);
    heads.forEach((p, i) => ih.setMatrixAt(i, new T.Matrix4().makeTranslation(p.x, p.y, p.z)));
    scene.add(ih);
  }

  // ── pavilions ───────────────────────────────────────────
  function roofFor(d, color) {
    const g = new T.Group();
    const roofMat = new T.MeshStandardMaterial({ color: col(color).lerp(col(0x16191e), 0.62), roughness: .7, flatShading: true });
    const trimMat = new T.MeshStandardMaterial({ color: col(color), emissive: col(color), emissiveIntensity: 0.25, roughness: .6 });
    const add = (geo, mat, y, ry) => { const m = new T.Mesh(geo, mat); m.position.y = y; if (ry) m.rotation.y = ry; g.add(m); return m; };
    switch (d) {
      case 'heritage': // two-tier pagoda
        add(new T.BoxGeometry(2.9, 0.12, 2.9), trimMat, 2.6);
        add(new T.ConeGeometry(2.25, 1.0, 4), roofMat, 3.15, Math.PI / 4);
        add(new T.BoxGeometry(1.2, 0.5, 1.2), M.wood, 3.6);
        add(new T.ConeGeometry(1.4, 0.8, 4), roofMat, 4.15, Math.PI / 4);
        add(new T.SphereGeometry(0.14, 8, 6), trimMat, 4.65);
        break;
      case 'tools': // flat modern slab
        add(new T.BoxGeometry(3.1, 0.24, 3.1), roofMat, 2.66);
        add(new T.BoxGeometry(3.12, 0.06, 3.12), trimMat, 2.5);
        add(new T.BoxGeometry(1.6, 0.5, 1.6), roofMat, 3.0);
        break;
      case 'care': // dome
        add(new T.CylinderGeometry(1.75, 1.75, 0.12, 24), trimMat, 2.58);
        add(new T.SphereGeometry(1.7, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), roofMat, 2.62);
        add(new T.SphereGeometry(0.16, 8, 6), trimMat, 4.38);
        break;
      case 'play': { // ring + spinning gem
        add(new T.CylinderGeometry(1.9, 1.9, 0.18, 24), roofMat, 2.62);
        add(new T.TorusGeometry(1.9, 0.07, 6, 32), trimMat, 2.62).rotation.x = Math.PI / 2;
        const gem = add(new T.OctahedronGeometry(0.62), trimMat, 3.7);
        g.userData.spin = gem;
        break;
      }
      case 'writing': { // gable roof like an open book
        const prism = add(new T.CylinderGeometry(1.7, 1.7, 3.1, 3), roofMat, 3.1);
        prism.rotation.z = Math.PI / 2; prism.rotation.x = Math.PI / 2; prism.scale.set(1, 1, 0.75);
        add(new T.BoxGeometry(3.15, 0.08, 0.08), trimMat, 3.98);
        add(new T.BoxGeometry(3.0, 0.1, 3.0), trimMat, 2.55);
        break;
      }
      default: { // infra: hex tower + antenna
        add(new T.CylinderGeometry(1.5, 1.7, 0.5, 6), roofMat, 2.75);
        add(new T.CylinderGeometry(0.05, 0.07, 2.2, 6), M.dark, 4.1);
        const blink = add(new T.SphereGeometry(0.11, 8, 6), new T.MeshBasicMaterial({ color: col(0xff4a3a) }), 5.25);
        g.userData.blink = blink;
      }
    }
    return g;
  }

  for (const s of islands) {
    islandMesh(s.r, s.x, s.z);
    flatRing(s.rp - 1.1, s.rp + 1.1, M.pave, s.x, s.z);
    const n = s.works.length;
    const entry = Math.atan2(-s.z, -s.x); // direction from island centre toward the harbour
    const span = n === 1 ? 0 : Math.min(Math.PI * 1.45, n * 0.62);
    s.works.forEach((w, k) => {
      const ang = entry + Math.PI + (n === 1 ? 0 : -span / 2 + span * k / (n - 1));
      const x = s.x + Math.cos(ang) * s.rp, z = s.z + Math.sin(ang) * s.rp;
      const g = new T.Group(); g.position.set(x, 0, z);
      g.rotation.y = Math.atan2(s.x - x, s.z - z); // face the island centre
      const base = new T.Mesh(new T.CylinderGeometry(1.75, 1.95, 0.36, 8), M.stone); base.position.y = 0.18; g.add(base);
      for (const [px, pz] of [[1.05, 1.05], [-1.05, 1.05], [1.05, -1.05], [-1.05, -1.05]]) {
        const post = new T.Mesh(new T.BoxGeometry(0.16, 2.2, 0.16), M.wood); post.position.set(px, 1.46, pz); g.add(post);
      }
      const roof = roofFor(s.d.id, (s.d.lamp || s.d.color)); g.add(roof);
      const cord = new T.Mesh(new T.CylinderGeometry(0.015, 0.015, 0.7, 4), M.dark); cord.position.y = 2.2; g.add(cord);
      const lampMat = new T.MeshStandardMaterial({ color: col(0x2a2622), emissive: col((s.d.lamp || s.d.color)), emissiveIntensity: 0.05, roughness: .5 });
      const lamp = new T.Mesh(new T.SphereGeometry(0.3, 16, 12), lampMat); lamp.position.y = 1.72; lamp.scale.y = 1.2; g.add(lamp);
      const cap = new T.Mesh(new T.CylinderGeometry(0.12, 0.2, 0.1, 10), M.dark); cap.position.y = 2.1; g.add(cap);
      const glow = glowSprite((s.d.lamp || s.d.color), 3.4, 0); glow.position.y = 1.72; g.add(glow);
      // a small plaque at the foot, facing outward to the path
      const plaque = new T.Mesh(new T.BoxGeometry(0.9, 0.5, 0.08), new T.MeshStandardMaterial({ color: col((s.d.lamp || s.d.color)).lerp(col(0x111111), 0.5), roughness: .8 }));
      plaque.position.set(0, 0.62, 1.6); plaque.rotation.x = -0.25; g.add(plaque);
      const label = labelSprite(w.name, w.tag, (s.d.lamp || s.d.color)); label.position.y = 5.3; label.material.opacity = 0; g.add(label);
      g.traverse(o => { if (o.isMesh) o.userData.work = w; });
      scene.add(g);
      obstacles.push({ x, z, r: 1.45 });
      pavilions.push({ w, s, g, x, z, lamp, glow, label, roof, lightT: lit.has(w.id) ? 1 : 0, pulse: 0 });
    });

    // district beacon at the island centre
    const b = new T.Group(); b.position.set(s.x, 0, s.z);
    const foot = new T.Mesh(new T.CylinderGeometry(0.9, 1.1, 0.5, 8), M.stone); foot.position.y = 0.25; b.add(foot);
    const pole = new T.Mesh(new T.CylinderGeometry(0.12, 0.18, 5, 8), M.dark); pole.position.y = 2.9; b.add(pole);
    const orbMat = new T.MeshStandardMaterial({ color: col(0x1a1a1a), emissive: col((s.d.lamp || s.d.color)), emissiveIntensity: 0.3 });
    const orb = new T.Mesh(new T.SphereGeometry(0.55, 20, 14), orbMat); orb.position.y = 5.7; b.add(orb);
    const orbGlow = glowSprite((s.d.lamp || s.d.color), 4, 0.25); orbGlow.position.y = 5.7; b.add(orbGlow);
    const colMat = new T.MeshBasicMaterial({ color: col((s.d.lamp || s.d.color)), transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, fog: false, side: T.DoubleSide });
    const column = new T.Mesh(new T.CylinderGeometry(0.7, 1.4, 80, 20, 1, true), colMat); column.position.y = 45; b.add(column);
    const name = labelSprite(s.d.name, s.d.en, (s.d.lamp || s.d.color), true); name.position.y = 8.6; b.add(name);
    scene.add(b);
    obstacles.push({ x: s.x, z: s.z, r: 1.2 });
    s.beacon = { orbMat, orbGlow, colMat, name, on: 0 };
  }

  // trees and rocks (instanced)
  {
    const spots = [];
    const free = (x, z, pad) => obstacles.every(o => (x - o.x) ** 2 + (z - o.z) ** 2 > (o.r + pad) ** 2);
    const onPath = (s, x, z) => { const d = Math.hypot(x - s.x, z - s.z); return Math.abs(d - s.rp) < 1.6; };
    for (const s of islands) {
      const entry = Math.atan2(-s.z, -s.x);
      for (let k = 0; k < s.r * 2.2; k++) {
        const ang = rnd() * Math.PI * 2;
        let da = Math.abs(((ang - entry + Math.PI * 3) % (Math.PI * 2)) - Math.PI);
        if (da < 0.35) continue;
        const rr = rnd() < 0.7 ? s.r - 1.2 - rnd() * 1.2 : 2 + rnd() * (s.rp - 3.5);
        const x = s.x + Math.cos(ang) * rr, z = s.z + Math.sin(ang) * rr;
        if (onPath(s, x, z) || !free(x, z, 1.4)) continue;
        spots.push([x, z, 0.75 + rnd() * 0.6]);
      }
    }
    for (let k = 0; k < 40; k++) {
      const ang = rnd() * Math.PI * 2, rr = 11 + rnd() * 3.6;
      const x = Math.cos(ang) * rr, z = Math.sin(ang) * rr;
      if (islands.some(s => Math.abs(((ang - s.a + Math.PI * 3) % (Math.PI * 2)) - Math.PI) < 0.22)) continue;
      spots.push([x, z, 0.8 + rnd() * 0.5]);
    }
    const trunks = new T.InstancedMesh(new T.CylinderGeometry(0.12, 0.18, 1.4, 6), M.trunk, spots.length);
    const leaves = new T.InstancedMesh(new T.ConeGeometry(0.95, 2.6, 7), M.leaf, spots.length);
    const leaves2 = new T.InstancedMesh(new T.ConeGeometry(0.7, 1.8, 7), M.leaf, spots.length);
    const m4 = new T.Matrix4(), q = new T.Quaternion(), sc = new T.Vector3();
    spots.forEach(([x, z, k], i) => {
      sc.setScalar(k); q.setFromAxisAngle(new T.Vector3(0, 1, 0), rnd() * 6);
      trunks.setMatrixAt(i, m4.compose(new T.Vector3(x, 0.7 * k, z), q, sc));
      leaves.setMatrixAt(i, m4.compose(new T.Vector3(x, 2.2 * k, z), q, sc));
      leaves2.setMatrixAt(i, m4.compose(new T.Vector3(x, 3.3 * k, z), q, sc));
      obstacles.push({ x, z, r: 0.45 * k });
    });
    scene.add(trunks, leaves, leaves2);

    const rocks = [];
    for (let k = 0; k < 60; k++) {
      const ang = rnd() * Math.PI * 2, rr = 20 + rnd() * 110;
      const x = Math.cos(ang) * rr, z = Math.sin(ang) * rr;
      if (walkable(x, z) || islands.some(s => Math.hypot(x - s.x, z - s.z) < s.r + 5) || Math.hypot(x, z) < R0 + 4) continue;
      rocks.push([x, z, 0.6 + rnd() * 2.2]);
    }
    const rk = new T.InstancedMesh(new T.DodecahedronGeometry(1, 0), M.rock, rocks.length);
    rocks.forEach(([x, z, k], i) => {
      q.setFromEuler(new T.Euler(rnd() * 3, rnd() * 3, rnd() * 3)); sc.set(k, k * 0.7, k);
      rk.setMatrixAt(i, m4.compose(new T.Vector3(x, -0.8, z), q, sc));
    });
    scene.add(rk);
  }

  // fireflies
  const flies = (() => {
    const n = 260, pos = new Float32Array(n * 3), base = [];
    for (let i = 0; i < n; i++) {
      const s = rnd() < 0.15 ? { x: 0, z: 0, r: R0 } : islands[Math.floor(rnd() * islands.length)];
      const ang = rnd() * Math.PI * 2, rr = Math.sqrt(rnd()) * (s.r + 2);
      base.push([s.x + Math.cos(ang) * rr, 0.6 + rnd() * 3.4, s.z + Math.sin(ang) * rr, rnd() * 10]);
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3));
    const pts = new T.Points(g, new T.PointsMaterial({ map: GLOW, color: col(0xffe7a8), size: 0.5, transparent: true, depthWrite: false, blending: T.AdditiveBlending }));
    scene.add(pts);
    return { pts, pos, base };
  })();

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
  const player = new T.Group();
  const body = new T.Group(); player.add(body);
  {
    const robe = new T.Mesh(new T.CylinderGeometry(0.26, 0.42, 1.05, 12), new T.MeshStandardMaterial({ color: col(0x2f5163), roughness: .9 }));
    robe.position.y = 0.72; body.add(robe);
    const sash = new T.Mesh(new T.CylinderGeometry(0.29, 0.31, 0.1, 12), M.red); sash.position.y = 0.95; body.add(sash);
    const head = new T.Mesh(new T.SphereGeometry(0.23, 16, 12), new T.MeshStandardMaterial({ color: col(0xe3c6a2), roughness: .8 }));
    head.position.y = 1.5; body.add(head);
    const hat = new T.Mesh(new T.ConeGeometry(0.56, 0.3, 18), new T.MeshStandardMaterial({ color: col(0xa1814c), roughness: .9 }));
    hat.position.y = 1.74; body.add(hat);
    const arm = new T.Mesh(new T.CylinderGeometry(0.02, 0.02, 0.9, 5), M.wood);
    arm.position.set(0.32, 1.15, 0.28); arm.rotation.x = 0.9; body.add(arm);
    const lan = new T.Mesh(new T.SphereGeometry(0.13, 12, 10), new T.MeshStandardMaterial({ color: col(0x332211), emissive: col(0xffb866), emissiveIntensity: 2.5 }));
    lan.position.set(0.32, 1.25, 0.62); lan.scale.y = 1.25; body.add(lan);
    const lg = glowSprite(0xffb866, 1.8, 0.7); lg.position.copy(lan.position); body.add(lg);
    const pl = new T.PointLight(col(0xffb866), 1.5, 14, 2); pl.position.set(0.32, 1.4, 0.62); body.add(pl);
    const shadow = new T.Mesh(new T.CircleGeometry(0.5, 20), new T.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.35, depthWrite: false }));
    shadow.rotation.x = -Math.PI / 2; shadow.position.y = 0.03; player.add(shadow);
    player.userData.shadow = shadow;
  }
  scene.add(player);
  const S = { x: 4, z: -9, y: 0, vy: 0, vx: 0, vz: 0, face: Math.PI, yaw: 0.12, pitch: 0.38, dist: 10, grounded: true, walk: 0 };
  player.position.set(S.x, 0, S.z);

  // ── input ───────────────────────────────────────────────
  const keys = new Set();
  const joy = { x: 0, y: 0, id: null };
  let started = false, uiOpen = null;
  addEventListener('keydown', e => {
    if (!started) { if (e.code === 'Enter' || e.code === 'Space') { e.preventDefault(); start(); } return; }
    if (e.code === 'Tab') { e.preventDefault(); toggleDir(); return; }
    if (e.code === 'Escape') { closeCard(); closeDir(); return; }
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
      const g = ctx.createGain(); g.gain.value = 0.16;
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
      hop() { if (!ctx) return; const t = ctx.currentTime; tone(330, t, 0.15, 0.04, 'triangle'); },
      resume() { if (ctx && ctx.state === 'suspended') ctx.resume(); }
    };
  })();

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
    $('cardDesc').textContent = w.desc;
    $('cardStack').innerHTML = w.stack.map(s => `<span>${s}</span>`).join('');
    const isLit = lit.has(w.id);
    $('cardMeta').innerHTML = `<span class="lit-badge" style="--b:${isLit ? (d.lamp || d.color) : '#555'}">${isLit ? '已点亮' : '未点亮 · 走近即可点亮'}</span><span>${STATUS[w.status]}</span><span>${w.host}</span>`;
    const a = [];
    if (w.url) a.push(`<a class="primary" href="${w.url}" target="_blank" rel="noopener">打开作品 ↗</a>`);
    if (w.repo) a.push(`<a href="https://github.com/${w.repo}" target="_blank" rel="noopener">源码</a>`);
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
    lit.clear(); save();
    pavilions.forEach(p => { p.lightT = 0; });
    islands.forEach(s => { s.beacon.on = 0; });
    allDone = false; hud();
  });
  let mapOn = true;
  function toggleMap() { mapOn = !mapOn; $('minimap').classList.toggle('hidden', !mapOn); $('btnMap').setAttribute('aria-pressed', mapOn); }
  $('btnMap').addEventListener('click', toggleMap);
  $('btnSound').addEventListener('click', e => { e.currentTarget.setAttribute('aria-pressed', sfx.toggle()); });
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
    hud();
    const done = p.s.works.every(w => lit.has(w.id));
    if (lit.size === P.works.length) {
      allDone = true; finale = 9;
      setTimeout(() => { sfx.fanfare(); toast(`${P.works.length} 盏灯全部点亮`, '灯塔变成了金色。谢谢你走完整座灯港。', '#ffd27a'); }, 900);
    } else if (done) {
      setTimeout(() => { sfx.chord(); toast(`${p.s.d.name} · 全部点亮`, `${p.s.works.length} 件作品，灯柱已升起`, (p.s.d.lamp || p.s.d.color)); }, 500);
      burst(p.s.x, 6, p.s.z, (p.s.d.lamp || p.s.d.color), 80, 6, 2.2);
    } else {
      toast(`点亮「${p.w.name}」`, `${p.s.d.name} ${p.s.works.filter(w => lit.has(w.id)).length}/${p.s.works.length} · ${TOUCH ? '点“查看”' : '按 E 查看'}`, (p.s.d.lamp || p.s.d.color));
    }
  }
  function interact() {
    if (cardWork) { closeCard(); return; }
    if (near) openCard(near.w);
  }

  // ── intro / start ───────────────────────────────────────
  const hashId = decodeURIComponent((location.hash || '').slice(1));
  const hashPav = pavilions.find(p => p.w.id === hashId);
  if (hashPav) $('start').textContent = `前往「${hashPav.w.name}」`;
  function start() {
    if (started) return;
    started = true;
    $('intro').classList.add('hidden');
    sfx.init(); sfx.resume();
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
    if (lr < 3.2 && camWant.y < 16) { const k = 3.2 / Math.max(lr, 0.01); camWant.x *= k; camWant.z *= k; }
    camWant.y = Math.max(camWant.y, 0.6);
  }
  function snapCamera() { desiredCamera(); camera.position.copy(camWant); camera.lookAt(camTarget); }

  // ── minimap ─────────────────────────────────────────────
  const mm = $('minimap'), mctx = mm.getContext('2d');
  function drawMap() {
    const W = mm.width, C = W / 2, k = (W / 2 - 8) / (RING + 22);
    mctx.clearRect(0, 0, W, W);
    mctx.save(); mctx.beginPath(); mctx.arc(C, C, C - 2, 0, 7); mctx.clip();
    mctx.fillStyle = '#08121b'; mctx.fillRect(0, 0, W, W);
    const X = x => C + x * k, Z = z => C + z * k;
    mctx.strokeStyle = '#5b4632'; mctx.lineWidth = 2.8 * k;
    for (const s of islands) { mctx.beginPath(); mctx.moveTo(X(Math.cos(s.a) * R0), Z(Math.sin(s.a) * R0)); mctx.lineTo(X(s.x - Math.cos(s.a) * s.r), Z(s.z - Math.sin(s.a) * s.r)); mctx.stroke(); }
    mctx.fillStyle = '#23382a';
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
    const pr = $('prompt');
    if (started && near && !cardWork) {
      pr.classList.remove('hidden'); pr.style.setProperty('--c', (near.s.d.lamp || near.s.d.color));
      $('promptName').textContent = near.w.name; $('tAct').classList.remove('hidden');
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
      p.lamp.material.emissiveIntensity = 0.06 + p.lightT * 2.6 * flick + p.pulse * 3;
      p.glow.material.opacity = p.lightT * 0.85 * flick;
      p.glow.scale.setScalar(3.2 + p.pulse * 6 + (near === p ? 0.6 : 0));
      p.lamp.position.y = 1.72 + Math.sin(t * 1.3 + p.x) * 0.025;
      if (p.roof.userData.spin) { p.roof.userData.spin.rotation.y = t * 1.2; p.roof.userData.spin.position.y = 3.7 + Math.sin(t * 2 + p.z) * 0.12; }
      if (p.roof.userData.blink) p.roof.userData.blink.visible = Math.sin(t * 3 + p.x) > 0.2;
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
      s.beacon.name.material.opacity = started ? clamp((130 - cd) / 40, 0, 1) * clamp((cd - 9) / 8, 0, 1) : 0.9;
    }
    // lighthouse
    const L = lighthouse.userData;
    L.beams.rotation.y = t * 0.35;
    const gold = allDone ? 1 : 0;
    waterU.uGold.value = damp(waterU.uGold.value, gold, 0.8, dt);
    const g = waterU.uGold.value;
    L.beamMat.opacity = 0.07 + g * 0.12;
    L.beamMat.color.copy(col(0xffd9a0)).lerp(col(0xffc24a), g);
    L.light.intensity = 2.2 + g * 2;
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
  window.__harbour = { pavilions, lit, teleport, state: S, islands, walkable, start };
})();
