/* SUPER ADVENTURE WORLD 3D - original game, Three.js r128, no build tools */
(function () {
'use strict';
const $ = id => document.getElementById(id);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const appr = (v, t, d) => v < t ? Math.min(v + d, t) : Math.max(v - d, t);
function rng(s) { return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

/* ---------- worlds ---------- */
const WD = [
 { n: 'Green Grassland', t: 'grass', sky: 0x8fd3ff, gr: 0x5cc24a, dt: 0x8a5a34, pl: 0xc98f4f, hl: 0x7ed957, en: 0x8b5a2b, seed: 11 },
 { n: 'Desert Adventure', t: 'desert', sky: 0xffe2a8, gr: 0xf0c874, dt: 0xd9a24f, pl: 0xc4753a, hl: 0xf2cf86, en: 0xd2691e, seed: 22, mv: 1, hz: .5 },
 { n: 'Ice Kingdom', t: 'ice', sky: 0xcfeaff, gr: 0xe8f6ff, dt: 0x9fd0f0, pl: 0x8fd8ff, hl: 0xffffff, en: 0x4aa8e8, seed: 33, slip: 1, mv: 1, hz: .5 },
 { n: 'Jungle Adventure', t: 'jungle', sky: 0xa8e6b0, gr: 0x2e9e47, dt: 0x6b4a2a, pl: 0x9a6b3a, hl: 0x1f8a3c, en: 0x6a8f2a, seed: 44, mv: 1, hz: .4, boss: 1 }
];
const G = { state: 'menu', score: 0, coins: 0, lives: 3, hp: 3, lvl: 0, s0: 0, c0: 0 };

/* ---------- three.js setup ---------- */
const renderer = new THREE.WebGLRenderer({ canvas: $('c'), antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
const scene = new THREE.Scene();
const cam = new THREE.PerspectiveCamera(55, 1, .1, 300);
scene.add(new THREE.HemisphereLight(0xffffff, 0x88aa66, .8));
const sun = new THREE.DirectionalLight(0xfff2cc, .8); sun.position.set(20, 40, 30); scene.add(sun);
function resize() { const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
addEventListener('resize', resize); resize();

const MC = {}; const M = c => MC[c] || (MC[c] = new THREE.MeshLambertMaterial({ color: c }));
function mesh(g, c, x, y, z, p) { const m = new THREE.Mesh(g, typeof c === 'number' ? M(c) : c); m.position.set(x || 0, y || 0, z || 0); if (p) p.add(m); return m; }
const bx = (w, h, d, c, x, y, z, p) => mesh(new THREE.BoxGeometry(w, h, d), c, x, y, z, p);
const sp = (r, c, x, y, z, p, sx, sy, sz) => { const m = mesh(new THREE.SphereGeometry(r, 12, 10), c, x, y, z, p); m.scale.set(sx || 1, sy || 1, sz || 1); return m; };
const cy = (a, b, h, c, x, y, z, p) => mesh(new THREE.CylinderGeometry(a, b, h, 10), c, x, y, z, p);
const co = (r, h, c, x, y, z, p) => mesh(new THREE.ConeGeometry(r, h, 10), c, x, y, z, p);

const qc = document.createElement('canvas'); qc.width = qc.height = 64;
const qx = qc.getContext('2d'); qx.fillStyle = '#ffc21a'; qx.fillRect(0, 0, 64, 64); qx.strokeStyle = '#c27a00'; qx.lineWidth = 6; qx.strokeRect(3, 3, 58, 58);
qx.fillStyle = '#fff'; qx.font = 'bold 44px sans-serif'; qx.textAlign = 'center'; qx.textBaseline = 'middle'; qx.fillText('?', 32, 35);
const QM = new THREE.MeshLambertMaterial({ map: new THREE.CanvasTexture(qc) });

/* ---------- sound ---------- */
let AC;
function snd(f, d, type, v, sl) {
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime; d = d || .1;
    o.type = type || 'square'; o.frequency.setValueAtTime(f, t); if (sl) o.frequency.exponentialRampToValueAtTime(f * sl, t + d);
    g.gain.setValueAtTime(v || .05, t); g.gain.exponentialRampToValueAtTime(.001, t + d);
    o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + d);
  } catch (e) {}
}

/* ---------- hero ---------- */
function makeHero() {
  const g = new THREE.Group(), m = new THREE.Group(); g.add(m); m.scale.setScalar(.8);
  const H = { g, m };
  const leg = x => { const p = new THREE.Group(); p.position.set(x, .55, 0); m.add(p); bx(.3, .55, .32, 0x3b5ba9, 0, -.27, 0, p); bx(.34, .16, .46, 0x7a4a2a, 0, -.55, .07, p); return p; };
  H.lL = leg(-.17); H.lR = leg(.17);
  sp(.42, 0x20b2aa, 0, .98, 0, m, 1, 1.05, .9);
  const arm = x => { const p = new THREE.Group(); p.position.set(x, 1.2, 0); m.add(p); bx(.2, .5, .2, 0x20b2aa, 0, -.22, 0, p); sp(.12, 0xffd2a8, 0, -.5, 0, p); return p; };
  H.aL = arm(-.46); H.aR = arm(.46);
  sp(.38, 0xffd2a8, 0, 1.62, 0, m);
  sp(.06, 0x222222, -.14, 1.66, .33, m); sp(.06, 0x222222, .14, 1.66, .33, m); sp(.07, 0xf0a888, 0, 1.56, .37, m);
  mesh(new THREE.SphereGeometry(.41, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), 0xffc21a, 0, 1.7, 0, m);
  bx(.5, .06, .32, 0xff8c2a, 0, 1.72, .45, m);
  bx(.5, .62, .28, 0xff8c2a, 0, 1.0, -.45, m); bx(.34, .26, .08, 0x3b5ba9, 0, .85, -.62, m);
  const au = sp(1.1, 0xfff27a, 0, 1, 0, m); au.material = new THREE.MeshBasicMaterial({ color: 0xfff27a, transparent: true, opacity: .35 }); au.visible = false; H.aura = au;
  const ring = mesh(new THREE.TorusGeometry(1.1, .09, 6, 18), 0xffffff, 0, .9, 0, g); ring.rotation.x = Math.PI / 2; ring.visible = false; H.ring = ring;
  return H;
}
const H = makeHero(); scene.add(H.g);
const shadow = mesh(new THREE.CircleGeometry(.55,14), new THREE.MeshBasicMaterial({ color: 0, transparent: true, opacity: .28 }), 0, 0, 0, scene); shadow.rotation.x = -Math.PI / 2;
const P = { x: 0, y: 0, vx: 0, vy: 0, hw: .4, h: 1.6, dir: 1, ground: null, coy: 0, buf: 0, jumps: 0, inv: 0, star: 0, spin: 0, scd: 0, hurt: 0, dead: 0, anim: 0, sq: 1, was: true };

/* ---------- level builder ---------- */
let L = null;
function build(i) {
  if (L) { scene.remove(L.root); L.root.traverse(o => { if (o.geometry) o.geometry.dispose(); }); }
  const T = WD[i], R = rng(T.seed), root = new THREE.Group(); scene.add(root);
  L = { T, R, root, solids: [], movers: [], enemies: [], coins: [], items: [], haz: [], bits: [], anim: [], clouds: [], cps: [], bg: new THREE.Group(), time: 0, cp: { x: 0 }, goal: null, boss: null, length: 0 };
  root.add(L.bg);
  scene.background = new THREE.Color(T.sky); scene.fog = new THREE.Fog(T.sky, 45, 140);
  const solid = (x0, y0, x1, y1, m, o) => { const s = Object.assign({ x0, y0, x1, y1, m }, o || {}); L.solids.push(s); return s; };
  const ground = (a, b) => { const w = b - a, cx = (a + b) / 2; bx(w, .5, 6, T.gr, cx, -.25, 0, root); bx(w, 5.5, 6, T.dt, cx, -3.25, 0, root); solid(a, -6, b, 0, null, { slip: T.slip }); };
  const plat = (cx, top, w, c, mv) => {
    const m = bx(w, .8, 3.6, c || T.pl, cx, top - .4, 0, root), s = solid(cx - w / 2, top - .8, cx + w / 2, top, m, { slip: T.slip });
    if (mv) { s.mv = 1; s.dx = s.dy = 0; L.movers.push(Object.assign({ s, cx, top, w, t: R() * 6 }, mv)); } return s;
  };
  const block = (cx, y0, type, item) => { const m = bx(1.2, 1.2, 1.2, type === 'q' ? QM : (T.t === 'ice' ? 0xbfe8ff : 0xb8742e), cx, y0 + .6, 0, root); solid(cx - .6, y0, cx + .6, y0 + 1.2, m, { b: type, item, cx }); };
  const coin = (x, y, v) => {
    const g = new THREE.Group(); g.position.set(x, y, 0); root.add(g);
    if (v > 1) mesh(new THREE.OctahedronGeometry(.38), 0xff5fd2, 0, 0, 0, g); else mesh(new THREE.CylinderGeometry(.36, .36, .1, 14), 0xffd21f, 0, 0, 0, g).rotation.x = Math.PI / 2;
    L.coins.push({ g, x, y, v });
  };
  const addCp = x => { cy(.05, .05, 3, 0xdddddd, x, 1.5, 0, root); const f = bx(.9, .6, .08, 0x3a8cff, x + .5, 2.6, 0, root); L.cps.push({ x, f, on: false }); };
  const haz = (x) => {
    const g = new THREE.Group(); g.position.set(x, 0, 0); root.add(g);
    if (T.t === 'desert') { cy(.3, .3, 1.4, 0x3d9a45, 0, .7, 0, g); cy(.15, .15, .7, 0x3d9a45, .45, .9, 0, g); sp(.12, 0xff6fa8, 0, 1.45, 0, g); }
    else if (T.t === 'ice') { co(.3, 1.1, 0xa8e6ff, -.3, .55, 0, g); co(.35, 1.5, 0xd8f4ff, .1, .75, 0, g); co(.25, .9, 0xa8e6ff, .45, .45, 0, g); }
    else { co(.25, .8, 0x4a3a2a, -.35, .4, 0, g); co(.3, 1.1, 0x5a4a2a, 0, .55, 0, g); co(.25, .8, 0x4a3a2a, .35, .4, 0, g); }
    L.haz.push({ x, w: 1.1, h: 1.1 });
  };
  const enemy = (x, x0, x1, boss) => {
    const sc = boss ? 2.3 : .9 + R() * .2, c = boss ? 0x7a2b86 : T.en, g = new THREE.Group(); g.position.set(x, 0, 0); g.scale.setScalar(sc); root.add(g);
    sp(.5, c, 0, .45, 0, g, 1, .9, 1);
    [-1, 1].forEach(s => { sp(.14, 0xffffff, s * .19, .62, .4, g); sp(.07, 0x111111, s * .19, .62, .51, g); sp(.17, 0x332211, s * .25, .1, .12, g, 1, .6, 1.4); const b = bx(.28, .07, .08, 0x221100, s * .19, .8, .46, g); b.rotation.z = -s * .45; });
    if (T.t === 'desert') [-1, 1].forEach(s => co(.1, .35, 0xf5e6b8, s * .26, 1.02, 0, g));
    else if (T.t === 'ice') co(.3, .5, 0xffffff, 0, 1.05, 0, g);
    else if (T.t === 'jungle') { const l = bx(.6, .05, .3, 0x3fc04a, 0, 1.0, 0, g); l.rotation.z = .4; }
    if (boss) [-1, 0, 1].forEach(s => co(.12, .4, 0xffd21f, s * .3, 1.0, 0, g));
    const e = { g, x, y: 0, x0, x1, dir: 1, sp: boss ? 2.6 : 1.5 + R() * .8, w: .9 * sc, h: .95 * sc, sc, alive: true, t: 0, boss: !!boss, hp: boss ? 3 : 1, inv: 0, vy: 0, jt: 2 };
    L.enemies.push(e); return e;
  };

  /* background: hills / mountains / dunes + clouds */
  for (let k = -5; k <= 5; k++) {
    const r = 14 + R() * 10, x = k * 20 + R() * 8, z = -55 - R() * 20;
    if (T.t === 'ice') { co(r, r * 2, 0xdfeefa, x, r - 6, z, L.bg); co(r * .38, r * .72, 0xffffff, x, r * 2 - 6 - r * .34, z, L.bg); }
    else if (T.t === 'desert') sp(r * 1.4, T.hl, x, -12, z, L.bg, 1.6, .5, 1);
    else sp(r, T.hl, x, -8, z, L.bg, 1.5, .9, 1);
  }
  for (let k = 0; k < 9; k++) {
    const g = new THREE.Group(), n = 3 + (R() * 3 | 0);
    for (let j = 0; j < n; j++) sp(2 + R() * 1.6, T.t === 'ice' ? 0xf2f8ff : 0xffffff, j * 2.6 - n, R() * 1.2, R() * 1.5, g, 1.3, .7, .8);
    g.position.set(-90 + k * 22, 20 + R() * 14, -38 - R() * 20); L.bg.add(g); L.clouds.push(g);
  }

  /* terrain */
  const END = 150;
  bx(1.5, 14, 6, T.dt, -6.75, 7, 0, root); solid(-7.5, 0, -6, 14, null);
  let x = 16, si = 0, mid = false; ground(-6, 16);
  while (x < END) {
    const wide = R() < (T.mv ? .45 : .25), gap = wide ? 9 : 3.4 + R() * 1.2;
    if (wide) {
      if (T.t === 'grass') { plat(x + gap / 2, 0, gap + .4, 0x9c6a36); }
      else if (R() < .3) plat(x + gap / 2, .5, 3.2, T.pl, { ax: 'y', amp: 1.5, sp: 1.2 });
      else plat(x + gap / 2, 0, 3.2, T.pl, { ax: 'x', amp: (gap - 3.2) / 2, sp: 1.1 });
    } else if (R() < .5) plat(x + gap / 2, .9, 2, T.pl);
    for (let j = 0; j < 5; j++) coin(x + gap * (j + .5) / 5, 1.8 + Math.sin(j / 4 * Math.PI) * 1.5, 1);
    const gx = x + gap, len = 10 + R() * 8; x = gx + len; ground(gx, x); si++;
    if (!mid && gx > END / 2) { mid = true; addCp(gx + 2); }
    if (si > 1) { const ne = R() < .6 ? 2 : 1; for (let k = 0; k < ne; k++) { const c = gx + 1.5 + (len * .45 - 1.5) * (k + .5) / ne; enemy(c, gx + 1.2, gx + len * .45, false).x = c; } }
    const step = si > 1 && R() < .25;
    if (step) { const a = gx + len * .55; bx(1.6, 1.4, 3, 0x9a9aa4, a + .8, .7, 0, root); solid(a, 0, a + 1.6, 1.4, null); }
    else if (T.hz && si > 1 && R() < T.hz) haz(gx + len * .72);
    if (R() < .7) {
      const n = 3 + (R() * 3 | 0), b0 = gx + 2 + R() * Math.max(0, len - n * 1.2 - 3);
      for (let j = 0; j < n; j++) { const q = j === 1 && R() < .7; block(b0 + j * 1.2 + .6, 2.8, q ? 'q' : 'b', R() < .5 ? 'heart' : (R() < .5 ? 'star' : 'life')); if (R() < .4) coin(b0 + j * 1.2 + .6, 4.6, 1); }
      const sx = b0 + n * 1.2 + 2.2;
      if (R() < .35 && sx < x - 1) { plat(sx, 5.8, 3, T.pl); for (let j = 0; j < 4; j++) coin(sx - 1.1 + j * .75, 6.9, 5); }
    }
    if (R() < .5) for (let j = 0; j < 4; j++) coin(gx + len * .5 + j * 1.2, .9, 1);
  }
  /* finale */
  const fx = x + 4, fl = T.boss ? 42 : 20; plat(x + 2, 0, fx - x + .4, 0x9c6a36); ground(fx, fx + fl);
  const gxp = T.boss ? fx + fl - 4 : fx + fl - 6;
  if (T.boss) { addCp(fx + 2); L.boss = enemy(fx + 28, fx + 6, fx + fl - 3, true); }
  const gg = new THREE.Group(); root.add(gg); cy(.08, .08, 6, 0xffffff, gxp, 3, 0, gg); sp(.22, 0xffd21f, gxp, 6.1, 0, gg); bx(1.6, 1, .1, 0xff4d4d, gxp + .85, 5.4, 0, gg);
  L.goal = { x: gxp, g: gg, active: !T.boss }; gg.visible = !T.boss;
  bx(1.6, 20, 6, T.dt, fx + fl + .4, 10, 0, root); solid(fx + fl - .6, 0, fx + fl + 1.2, 20, null);
  L.length = fx + fl;

  /* decor */
  for (let dx = -10; dx < L.length + 40; dx += 3 + R() * 5) {
    const z = -4.5 - R() * 5, s = .8 + R() * .8;
    if (T.t === 'grass') {
      cy(.25 * s, .3 * s, 2.6 * s, 0x7b4a26, dx, 1.3 * s, z, root); sp(1.4 * s, 0x2f9e3f, dx, 3.3 * s, z, root); sp(.9 * s, 0x3cb34a, dx + .6, 2.6 * s, z + .5, root);
      if (R() < .6) { const fz = -2.4 - R() * .4, fxx = dx + 1.5; cy(.04, .04, .5, 0x2f8f2f, fxx, .25, fz, root); sp(.22, [0xff5577, 0xffd23f, 0xffffff, 0xb07cff][R() * 4 | 0], fxx, .55, fz, root); }
    } else if (T.t === 'desert') {
      cy(.3 * s, .3 * s, 2.4 * s, 0x3d9a45, dx, 1.2 * s, z, root); cy(.17 * s, .17 * s, 1 * s, 0x3d9a45, dx + .55 * s, 1.6 * s, z, root); cy(.17 * s, .17 * s, .8 * s, 0x3d9a45, dx - .5 * s, 1.3 * s, z, root);
      if (R() < .4) sp(.7, 0xb08850, dx + 2, .2, z + 1, root, 1.3, .6, 1);
    } else if (T.t === 'ice') {
      cy(.15 * s, .2 * s, .8 * s, 0x6b4a2a, dx, .4, z, root); co(1.3 * s, 2.2 * s, 0x2f7f6a, dx, 2 * s, z, root); co(1 * s, 1.8 * s, 0x3a9a80, dx, 3.3 * s, z, root); co(.55 * s, 1 * s, 0xffffff, dx, 4.4 * s, z, root);
      if (R() < .4) sp(1.2, 0xffffff, dx + 2, 0, z + 1, root, 1.6, .5, 1);
    } else {
      cy(.35 * s, .5 * s, 4 * s, 0x6b4423, dx, 2 * s, z, root); sp(1.7 * s, 0x1f8a3c, dx, 4.4 * s, z, root, 1.2, .8, 1); sp(1.2 * s, 0x2aa44a, dx + 1, 3.6 * s, z + .6, root); cy(.04, .04, 2.5, 0x2a7a2a, dx + 1.2, 2.6 * s, z + 1.2, root);
      if (R() < .6) sp(.6, 0x3fc04a, dx + 2, .2, z + 2, root, 1.5, .5, 1);
    }
  }
  if (T.t === 'jungle') for (let wx = 25; wx < L.length; wx += 38) {
    bx(7, 18, 2, 0x6f7f6f, wx, 8, -11, root); bx(3.2, 16, .5, 0x58b8ff, wx, 8, -9.8, root); sp(2.4, 0xbfe9ff, wx, 0, -9, root, 1.4, .3, .6);
    for (let k = 0; k < 5; k++) { const m = bx(.3, 3, .1, 0xffffff, wx - 1.2 + k * .6, 12 - k * 2.5, -9.5, root); L.anim.push(m); }
  }
  /* start state */
  L.cp.x = 0; P.x = 0; P.y = 0;
}

function addItem(x, y, type) {
  const g = new THREE.Group(); g.position.set(x, y, 0); L.root.add(g);
  if (type === 'heart') { sp(.28, 0xff3b5c, -.2, .12, 0, g); sp(.28, 0xff3b5c, .2, .12, 0, g); const c = co(.46, .7, 0xff3b5c, 0, -.2, 0, g); c.rotation.x = Math.PI; }
  else if (type === 'star') { const o = mesh(new THREE.OctahedronGeometry(.5), 0xffe53a, 0, 0, 0, g); o.scale.set(1, 1.2, .5); }
  else { sp(.4, 0x3ddc5a, 0, 0, 0, g); bx(.5, .14, .14, 0xffffff, 0, 0, .38, g); bx(.14, .5, .14, 0xffffff, 0, 0, .38, g); }
  L.items.push({ g, x, y, type, got: false });
}
function bits(x, y, c, n) {
  for (let i = 0; i < n; i++) { const m = bx(.22, .22, .22, c, x, y, 0, L.root); L.bits.push({ m, vx: (Math.random() - .5) * 8, vy: 4 + Math.random() * 6, t: .8 }); }
}

/* ---------- game flow ---------- */
const ul = () => { try { return clamp(+localStorage.getItem('saw3d') || 0, 0, 3); } catch (e) { return 0; } };
function show(id) {
  document.querySelectorAll('.screen').forEach(e => e.classList.add('hide'));
  if (id) $(id).classList.remove('hide');
  $('hud').classList.toggle('hide', !(G.state === 'play' || G.state === 'pause'));
  $('touch').classList.toggle('hide', G.state !== 'play');
  if (G.state !== 'play') $('bossbar').classList.add('hide');
}
function hud() { $('hc').textContent = G.coins; $('hs').textContent = G.score; $('hl').textContent = G.lives; $('hh').textContent = '♥'.repeat(G.hp) + '♡'.repeat(3 - G.hp); }
let msgT; function msg(t) { const m = $('msg'); m.textContent = t; m.classList.add('on'); clearTimeout(msgT); msgT = setTimeout(() => m.classList.remove('on'), 2200); }
function addCoins(v) { const o = G.coins; G.coins += v; G.score += 10 * v; if (Math.floor(G.coins / 50) > Math.floor(o / 50)) { G.lives++; msg('1UP!'); snd(500, .4, 'square', .06, 3); } hud(); }
function respawn(first) {
  P.x = L.cp.x; P.y = 0; P.vx = P.vy = 0; P.dead = 0; P.hurt = 0; P.jumps = 0; P.ground = null; P.inv = first ? 0 : 2; P.star = 0; P.spin = 0; P.sq = 1;
  cam.position.set(Math.max(P.x + 2.5, 6), 3.4, 13);
}
function startLevel(i) {
  G.lvl = i; G.s0 = G.score; G.c0 = G.coins; G.hp = 3; build(i); respawn(true); G.state = 'play'; show(null); hud();
  $('wn').textContent = (i + 1) + '. ' + WD[i].n; msg('WORLD ' + (i + 1) + ' - ' + WD[i].n);
}
function newGame(i) { G.score = 0; G.coins = 0; G.lives = 3; startLevel(i); }
function restart() { G.score = G.s0; G.coins = G.c0; G.lives = 3; startLevel(G.lvl); }
function toMenu() { G.state = 'menu'; build(0); P.x = 0; P.y = 0; L.time = 0; show('menu'); }
function togglePause() {
  if (G.state === 'play') { G.state = 'pause'; show('pause'); } else if (G.state === 'pause') { G.state = 'play'; show(null); }
}
function lose() {
  G.lives--; hud();
  if (G.lives <= 0) { G.state = 'over'; $('gos').textContent = G.score; show('over'); }
  else { G.hp = 3; respawn(false); hud(); }
}
function win() {
  G.state = 'complete'; const b = G.lives * 500 + G.hp * 100; G.score += b; hud();
  try { localStorage.setItem('saw3d', Math.max(ul(), Math.min(3, G.lvl + 1))); } catch (e) {}
  $('dt').textContent = G.lvl >= 3 ? 'You saved the world! 🎉' : 'Level Complete!';
  $('ds').innerHTML = '🪙 ' + G.coins + ' &nbsp; ⭐ ' + G.score + '<br>Bonus: +' + b; $('nx').classList.toggle('hide', G.lvl >= 3);
  show('done'); snd(660, .5, 'square', .06, 2);
}
function hurt(fx) {
  if (P.inv > 0 || P.star > 0 || P.dead > 0) return;
  G.hp--; hud(); snd(160, .3, 'sawtooth', .07, .5);
  if (G.hp <= 0) { P.dead = .9; P.vy = 11; P.vx = 0; return; }
  P.inv = 1.6; P.hurt = .3; P.vy = 9; P.vx = (P.x < fx ? -1 : 1) * 6;
}
function killEnemy(e) {
  e.alive = false; e.t = .3; G.score += e.boss ? 1000 : 100; hud(); bits(e.x, e.y + .5, e.boss ? 0xffd21f : L.T.en, e.boss ? 20 : 6); snd(300, .15, 'square', .06, .4);
  if (e.boss) { L.goal.active = true; L.goal.g.visible = true; msg('Boss defeated! Reach the flag!'); $('bossbar').classList.add('hide'); }
}
function hitEnemy(e) { if (e.inv > 0) return; if (e.boss) { e.hp--; e.inv = 1.2; snd(200, .2, 'sawtooth', .07, .5); $('bb').style.width = Math.max(0, e.hp / 3 * 100) + '%'; if (e.hp <= 0) killEnemy(e); } else killEnemy(e); }

/* ---------- input ---------- */
const K = { l: 0, r: 0, j: 0 };
function jumpDown() { if (G.state === 'play') P.buf = .12; }
function jumpUp() { if (P.vy > 0) P.vy *= .55; }
function action() { if (G.state === 'play' && P.scd <= 0) { P.spin = .4; P.scd = .8; snd(300, .15, 'sawtooth', .05, 2); } }
addEventListener('keydown', e => {
  const c = e.code;
  if (c === 'ArrowLeft' || c === 'KeyA') K.l = 1; else if (c === 'ArrowRight' || c === 'KeyD') K.r = 1;
  else if (c === 'Space' || c === 'ArrowUp' || c === 'KeyW') { if (!K.j) jumpDown(); K.j = 1; }
  else if (c === 'ShiftLeft' || c === 'ShiftRight' || c === 'KeyX') action();
  else if ((c === 'KeyP' || c === 'Escape') && !e.repeat) togglePause(); else return;
  e.preventDefault();
});
addEventListener('keyup', e => {
  const c = e.code;
  if (c === 'ArrowLeft' || c === 'KeyA') K.l = 0; else if (c === 'ArrowRight' || c === 'KeyD') K.r = 0;
  else if (c === 'Space' || c === 'ArrowUp' || c === 'KeyW') { K.j = 0; jumpUp(); }
});
addEventListener('blur', () => { K.l = K.r = K.j = 0; if (G.state === 'play') togglePause(); });
if ('ontouchstart' in window || matchMedia('(pointer:coarse)').matches) document.body.classList.add('touch');
document.querySelectorAll('#touch button').forEach(b => {
  const k = b.dataset.k;
  const dn = e => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch (x) {} b.classList.add('on');
    if (k === 'l') K.l = 1; else if (k === 'r') K.r = 1; else if (k === 'j' || k === 'd') { K.j = 1; jumpDown(); } else action(); };
  const up = e => { e.preventDefault(); b.classList.remove('on'); if (k === 'l') K.l = 0; else if (k === 'r') K.r = 0; else if (k === 'j' || k === 'd') { K.j = 0; jumpUp(); } };
  b.addEventListener('pointerdown', dn); b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); b.addEventListener('contextmenu', e => e.preventDefault());
});
const on = (id, f) => $(id).addEventListener('click', () => { try { AC && AC.resume(); } catch (e) {} f(); });
on('bPlay', () => newGame(0)); on('bSel', () => { buildSel(); show('sel'); }); on('bMeet', () => show('intro')); on('bIntroX', () => show('menu')); on('bSelX', () => show('menu'));
on('pz', togglePause); on('bRes', togglePause); on('bRst1', restart); on('bRst2', restart); on('bRst3', restart);
on('bMen1', toMenu); on('bMen2', toMenu); on('bMen3', toMenu); on('nx', () => startLevel(G.lvl + 1));
function buildSel() {
  const box = $('lv'), u = ul(); box.innerHTML = '';
  WD.forEach((w, i) => { const b = document.createElement('button'); b.className = 'card w' + i + (i > u ? ' lock' : ''); b.innerHTML = '<b>' + (i + 1) + '</b><span>' + w.n + '</span>' + (i > u ? '<i>🔒</i>' : ''); b.onclick = () => { if (i <= u) newGame(i); }; box.appendChild(b); });
}

/* ---------- update ---------- */
function update(dt) {
  L.time += dt; const T = L.T;
  for (const m of L.movers) {
    m.t += dt * m.sp; const o = Math.sin(m.t) * m.amp, s = m.s, ncx = m.cx + (m.ax === 'x' ? o : 0), nt = m.top + (m.ax === 'y' ? o : 0);
    s.dx = ncx - (s.x0 + s.x1) / 2; s.dy = nt - s.y1; s.x0 = ncx - m.w / 2; s.x1 = ncx + m.w / 2; s.y1 = nt; s.y0 = nt - .8; s.m.position.set(ncx, nt - .4, 0);
  }
  if (P.dead > 0) { P.dead -= dt; P.vy -= 32 * dt; P.y += P.vy * dt; if (P.dead <= 0) lose(); sync(dt); return; }
  if (P.ground && P.ground.mv) { P.x += P.ground.dx; P.y += P.ground.dy; }
  P.inv = Math.max(0, P.inv - dt); P.star = Math.max(0, P.star - dt); P.spin = Math.max(0, P.spin - dt); P.scd = Math.max(0, P.scd - dt);
  const mx = K.r - K.l;
  if (mx) P.dir = mx;
  if (P.hurt > 0) P.hurt -= dt;
  else { const sl = P.ground && P.ground.slip; P.vx = appr(P.vx, mx * 7.2, (P.ground ? (sl ? (mx ? 16 : 2.5) : 70) : (mx ? 36 : 6)) * dt); }
  if (P.ground) { P.coy = .1; P.jumps = 0; } else P.coy -= dt;
  P.buf -= dt;
  if (P.buf > 0) {
    if (P.coy > 0 && P.jumps === 0) { P.vy = 13; P.jumps = 1; P.coy = 0; P.buf = 0; P.ground = null; snd(400, .15, 'square', .05, 2); }
    else if (P.jumps < 2 && P.coy <= 0) { P.vy = 11.5; P.jumps = 2; P.buf = 0; bits(P.x, P.y, 0xffffff, 4); snd(600, .15, 'square', .05, 2); }
  }
  P.vy = Math.max(P.vy - 32 * dt, -28);
  /* collision X */
  P.x += P.vx * dt;
  for (const s of L.solids) {
    if (s.x1 < P.x - 2 || s.x0 > P.x + 2) continue;
    if (P.x + P.hw > s.x0 && P.x - P.hw < s.x1 && P.y < s.y1 - .02 && P.y + P.h > s.y0 + .02) {
      if (P.vx > 0 || (P.vx === 0 && P.x < (s.x0 + s.x1) / 2)) P.x = s.x0 - P.hw; else P.x = s.x1 + P.hw; P.vx = 0;
    }
  }
  /* collision Y */
  P.was = !!P.ground; P.ground = null; const prev = P.y; P.y += P.vy * dt; const bumps = [];
  for (const s of L.solids) {
    if (s.x1 < P.x - 2 || s.x0 > P.x + 2) continue;
    if (P.x + P.hw > s.x0 && P.x - P.hw < s.x1 && P.y < s.y1 && P.y + P.h > s.y0) {
      if (P.vy <= 0 && prev >= s.y1 - .1) { P.y = s.y1; P.vy = 0; P.ground = s; }
      else if (P.vy > 0) { P.y = s.y0 - P.h; P.vy = 0; if (s.b) bumps.push(s); }
    }
  }
  if (P.ground && !P.was) P.sq = .72;
  for (const s of bumps) {
    if (s.b === 'b') { L.root.remove(s.m); L.solids.splice(L.solids.indexOf(s), 1); bits(s.cx, s.y0 + .6, 0xb8742e, 6); addCoins(1); snd(250, .12, 'square', .06, .5); }
    else if (s.b === 'q') { s.b = 'u'; s.m.material = M(0x8a8a8a); addItem(s.cx, s.y1 + .7, s.item); snd(700, .15, 'square', .05, 1.5); }
  }
  /* coins & items */
  const cy0 = P.y + .8;
  for (const c of L.coins) if (!c.got && Math.abs(c.x - P.x) < .85 && Math.abs(c.y - cy0) < 1.1) { c.got = true; c.g.visible = false; addCoins(c.v); snd(c.v > 1 ? 1300 : 950, .09, 'square', .04, 1.4); }
  for (const it of L.items) if (!it.got && Math.abs(it.x - P.x) < .9 && Math.abs(it.y - cy0) < 1.2) {
    it.got = true; it.g.visible = false; snd(800, .3, 'triangle', .08, 2);
    if (it.type === 'heart') { if (G.hp < 3) G.hp++; else G.score += 200; } else if (it.type === 'star') { P.star = 8; msg('STAR POWER!'); } else { G.lives++; msg('1UP!'); }
    hud();
  }
  /* enemies */
  const boss = L.boss; let bossNear = false;
  for (const e of L.enemies) {
    if (!e.alive) { if (e.t > 0) { e.t -= dt; e.g.scale.y = Math.max(.05, e.t / .3) * e.sc; if (e.t <= 0) e.g.visible = false; } continue; }
    if (e.boss) {
      e.dir = P.x > e.x ? 1 : -1; e.x = clamp(e.x + e.dir * (e.hp <= 1 ? 4 : 2.6) * dt, e.x0, e.x1); e.jt -= dt;
      if (e.jt <= 0 && e.y === 0) { e.vy = 11; e.jt = 2 + L.R(); }
      e.vy -= 30 * dt; e.y = Math.max(0, e.y + e.vy * dt); if (e.y === 0) e.vy = 0;
      e.g.visible = e.inv <= 0 || Math.floor(L.time * 20) % 2 === 0; if (Math.abs(P.x - e.x) < 16) bossNear = true;
    } else {
      e.x += e.dir * e.sp * dt; if (e.x > e.x1) e.dir = -1; if (e.x < e.x0) e.dir = 1; e.y = Math.abs(Math.sin(L.time * 6 + e.x)) * .08;
    }
    e.inv = Math.max(0, e.inv - dt); e.g.position.set(e.x, e.y, 0); e.g.rotation.y = e.dir > 0 ? Math.PI / 2 : -Math.PI / 2; if (!e.boss) e.g.rotation.y = e.dir > 0 ? .9 : -.9;
    if (Math.abs(P.x - e.x) < P.hw + e.w / 2 && P.y < e.y + e.h && P.y + P.h > e.y) {
      if (P.star > 0 || P.spin > 0) hitEnemy(e);
      else if (P.vy < 0 && P.y > e.y + e.h * .45) { hitEnemy(e); P.vy = 12; P.jumps = 1; P.ground = null; snd(500, .12, 'square', .06, 2); }
      else hurt(e.x);
    }
  }
  if (boss && boss.alive) { $('bossbar').classList.toggle('hide', !bossNear); }
  for (const h of L.haz) if (Math.abs(P.x - h.x) < P.hw + h.w / 2 && P.y < h.h && P.y + P.h > .1) hurt(h.x);
  for (const c of L.cps) if (!c.on && P.x > c.x) { c.on = true; L.cp.x = c.x; c.f.material = M(0x3fe06a); msg('Checkpoint!'); snd(900, .2, 'triangle', .06, 1.5); }
  if (L.goal.active && P.x > L.goal.x - .4) { win(); return; }
  if (P.y < -12) { lose(); return; }
  /* particles */
  for (let i = L.bits.length - 1; i >= 0; i--) { const b = L.bits[i]; b.t -= dt; b.vy -= 25 * dt; b.m.position.x += b.vx * dt; b.m.position.y += b.vy * dt; b.m.rotation.x += dt * 8; if (b.t <= 0) { L.root.remove(b.m); L.bits.splice(i, 1); } }
  sync(dt);
}
function sync(dt) {
  const g = H.g, run = Math.min(Math.abs(P.vx) / 7, 1), air = !P.ground;
  g.position.set(P.x, P.y, 0); P.anim += dt * (6 + run * 10); P.sq += (1 - P.sq) * Math.min(1, dt * 10);
  const sw = air ? 0 : Math.sin(P.anim) * .9 * run, k = Math.min(1, dt * 15);
  H.lL.rotation.x = air ? .6 : sw; H.lR.rotation.x = air ? -.5 : -sw;
  H.aL.rotation.x = air ? 0 : -sw * .8; H.aR.rotation.x = air ? 0 : sw * .8;
  H.aL.rotation.z += ((air ? -2.3 : -.15) - H.aL.rotation.z) * k; H.aR.rotation.z += ((air ? 2.3 : .15) - H.aR.rotation.z) * k;
  const st = air && P.vy > 0 ? 1.08 : P.sq; H.m.scale.set(.8 * (1 + (1 - st) * .5), .8 * st, .8 * (1 + (1 - st) * .5));
  const tr = P.dir > 0 ? Math.PI / 2 : -Math.PI / 2; g.rotation.y += (tr - g.rotation.y) * Math.min(1, dt * 14);
  g.visible = P.inv > 0 ? Math.floor(L.time * 20) % 2 === 0 : true;
  H.aura.visible = P.star > 0 && (P.star > 2 || Math.floor(L.time * 8) % 2 === 0); H.aura.scale.setScalar(1 + Math.sin(L.time * 10) * .08);
  H.ring.visible = P.spin > 0; H.ring.rotation.z += dt * 25;
  let gy = -99; for (const s of L.solids) if (s.x0 < P.x + .5 && s.x1 > P.x - .5 && s.y1 <= P.y + .3 && s.y1 > gy) gy = s.y1;
  shadow.visible = gy > -50; shadow.position.set(P.x, gy + .03, 0); shadow.scale.setScalar(Math.max(.3, 1 - (P.y - gy) * .1));
  const asp = cam.aspect, cz = asp >= 1.6 ? 13 : 13 * Math.min(2.2, 1.6 / asp);
  const tx = clamp(P.x + P.dir * 2.5, 6, L.length - 6), ty = Math.max(P.y, -1) + 3.4, f = Math.min(1, dt * 4);
  cam.position.x += (tx - cam.position.x) * f; cam.position.y += (ty - cam.position.y) * f; cam.position.z = cz;
  cam.lookAt(cam.position.x, cam.position.y - 1, 0);
}
function ambient(dt) {
  for (const c of L.coins) if (!c.got) c.g.rotation.y += dt * 3;
  for (const it of L.items) if (!it.got) { it.g.rotation.y += dt * 2.5; it.g.position.y = it.y + Math.sin(L.time * 4) * .1; }
  for (const c of L.clouds) { c.position.x += dt * .8; if (c.position.x > 100) c.position.x = -100; }
  for (const m of L.anim) { m.position.y -= 6 * dt; if (m.position.y < 0) m.position.y = 15; }
}

/* ---------- main loop ---------- */
let last = performance.now();
function frame(t) {
  requestAnimationFrame(frame);
  const dt = Math.min((t - last) / 1000, .05); last = t;
  if (G.state === 'play') update(dt);
  else if (G.state === 'menu') {
    L.time += dt; H.g.position.set(0, 0, 0); H.g.rotation.y += dt * 1.2; H.g.visible = true; H.aura.visible = false; H.ring.visible = false;
    H.lL.rotation.x = H.lR.rotation.x = H.aL.rotation.x = H.aR.rotation.x = 0; H.aL.rotation.z = -.15; H.aR.rotation.z = .15; H.m.scale.setScalar(.8 + Math.sin(L.time * 3) * .01);
    shadow.position.set(0, .03, 0); shadow.visible = true; shadow.scale.setScalar(1);
    cam.position.set(Math.sin(L.time * .25) * 4, 2.4, 9); cam.lookAt(0, 1.3, 0);
  }
  ambient(dt);
  L.bg.position.x = cam.position.x * .9; L.bg.position.y = cam.position.y * .3;
  renderer.render(scene, cam);
}
build(0); show('menu'); requestAnimationFrame(frame);
})();
