/* VOID CARDER · IL TRENO. Copia di RAILWAY_MAP/map.js usata come lobby: in fondo c'è il collegamento con la pagina del gioco
   (index_n.html), che tiene il database. Qui si cammina, ci si siede e si vede l'amico. */
import * as THREE from './vendor/three.module.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { loadSofa } from './divano.js';
import { createDuel } from './tavolo.js';
import { createVR, LIGHT, lighten, cheap } from './vr.js';
import { createVRTable } from './vrtavolo.js';
const SFX = window.SFX;
const $ = id => document.getElementById(id);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t, rand = (a, b) => a + Math.random() * (b - a);

/* ===================== dimensioni (metri) ===================== */
const W = 2.75 * 1.3, H = 2.35, T = .06, CORR = .8, CAR_L = 27.2, GAP = 1.5;       /* larghezza interna, altezza interna, spessore pareti, corridoio, lunghezza carrozza, soffietto */
const K = W / 2.75;                                                           /* fattore di allargamento rispetto al treno originale (corridoio invariato) */
const ZOUT = -W / 2, ZW = W / 2, CABD = W - CORR - T, ZC = ZOUT + CABD + T / 2;   /* ZC = asse della parete tra cabine e corridoio */
const ZC0 = ZC - T / 2, ZC1 = ZC + T / 2, ZD = (ZC1 + ZW) / 2;               /* ZD = asse del corridoio (e delle porte di testata) */
const CAB_W = 4.0, SVC_L = 3.2;                                              /* larghezza di una cabina lungo il treno; zona servizi a inizio carrozza */
const CARS = [
  { name: 'Salone bar', type: 'lounge' }, { name: 'Carrozza ristorante', type: 'dining' },
  { name: 'Carrozza letto A', type: 'sleeper', first: 1 }, { name: 'Carrozza letto B', type: 'sleeper', first: 7 },
  { name: 'Salone panoramico', type: 'obs' }
];
CARS.forEach((c, i) => { c.i = i; c.X0 = i * (CAR_L + GAP); });
const TRAIN_L = CARS.length * CAR_L + (CARS.length - 1) * GAP;

/* ===================== renderer ===================== */
const canvas = $('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x07080c);
scene.fog = new THREE.FogExp2(0x07080c, .035);
const camera = new THREE.PerspectiveCamera(70, 1, .05, 160);
camera.rotation.order = 'YXZ';

/* ===================== impostazioni (menu di regia) ===================== */
const G0 = { amb: .45, exposure: 1.0, fog: .035, lampGain: 1, sceneryBright: 1, tod: .35, speed: 90, fov: 70, eye: 1.65, walk: 1.5, run: 3.0, sens: 1, noclip: false, autodoor: true, labels: true, minimap: true, topH: 18 };
const G = Object.assign({}, G0);
const ROOMS = {};                                                           /* id -> {id,name,kind,lamp,amb,tint,boxes} */
function room(id, name, kind, box) {
  if (!ROOMS[id]) ROOMS[id] = { id, name, kind, lamp: 1, amb: 1, tint: 0, boxes: [] };
  if (box) ROOMS[id].boxes.push(box); return id;
}

/* ===================== texture e materiali ===================== */
function tex(w, h, fn) { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t; }
const noise = (c, W2, H2, n, a) => { for (let i = 0; i < n; i++) { c.fillStyle = Math.random() < .5 ? `rgba(0,0,0,${a})` : `rgba(255,240,210,${a * .7})`; c.fillRect(Math.random() * W2, Math.random() * H2, 1 + Math.random() * 2, 1 + Math.random() * 2); } };
const TEX = {
  wood: tex(256, 256, (c, w, h) => { c.fillStyle = '#5a3822'; c.fillRect(0, 0, w, h); for (let k = 0; k < 70; k++) { c.strokeStyle = `rgba(${Math.random() < .5 ? '25,10,2' : '140,90,50'},${rand(.06, .18)})`; c.lineWidth = rand(.6, 2.2); const x = Math.random() * w; c.beginPath(); c.moveTo(x, 0); c.bezierCurveTo(x + rand(-10, 10), h * .3, x + rand(-10, 10), h * .6, x + rand(-6, 6), h); c.stroke(); } noise(c, w, h, 1500, .06); }),
  wall: tex(256, 256, (c, w, h) => { c.fillStyle = '#cdbb94'; c.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 32) { c.fillStyle = 'rgba(255,245,215,.35)'; c.fillRect(x, 0, 14, h); c.fillStyle = 'rgba(150,120,70,.22)'; c.fillRect(x + 14, 0, 2, h); } c.fillStyle = 'rgba(160,125,60,.28)'; for (let y = 16; y < h; y += 64) for (let x = 16; x < w; x += 32) { c.beginPath(); c.moveTo(x, y - 6); c.lineTo(x + 5, y); c.lineTo(x, y + 6); c.lineTo(x - 5, y); c.fill(); } noise(c, w, h, 1500, .05); }),
  wall2: tex(256, 256, (c, w, h) => { c.fillStyle = '#2f4a3c'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(210,180,100,.3)'; c.lineWidth = 2; for (let y = 0; y < h; y += 64) for (let x = 0; x < w; x += 64) { c.beginPath(); c.moveTo(x + 32, y + 8); c.quadraticCurveTo(x + 52, y + 32, x + 32, y + 56); c.quadraticCurveTo(x + 12, y + 32, x + 32, y + 8); c.stroke(); } noise(c, w, h, 1500, .06); }),
  carpet: tex(256, 256, (c, w, h) => { c.fillStyle = '#4a1a26'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(205,165,90,.5)'; c.lineWidth = 3; c.strokeRect(14, 14, w - 28, h - 28); c.lineWidth = 1.5; c.strokeRect(26, 26, w - 52, h - 52); c.beginPath(); c.moveTo(w / 2, 40); c.lineTo(w - 40, h / 2); c.lineTo(w / 2, h - 40); c.lineTo(40, h / 2); c.closePath(); c.stroke(); noise(c, w, h, 4000, .09); }),
  ceil: tex(128, 128, (c, w, h) => { c.fillStyle = '#e6dcc4'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(190,150,70,.5)'; c.lineWidth = 2; c.strokeRect(6, 6, w - 12, h - 12); noise(c, w, h, 600, .04); }),
  leather: tex(128, 128, (c, w, h) => { c.fillStyle = '#5a1e22'; c.fillRect(0, 0, w, h); for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) { const cx = x * 64 + 32 + (y % 2) * 32, cy = y * 64 + 32; const g = c.createRadialGradient(cx, cy, 1, cx, cy, 40); g.addColorStop(0, 'rgba(255,170,150,.16)'); g.addColorStop(1, 'rgba(0,0,0,.3)'); c.fillStyle = g; c.fillRect(cx - 40, cy - 40, 80, 80); c.fillStyle = '#c8a24e'; c.beginPath(); c.arc(cx, cy, 2.5, 0, 7); c.fill(); } noise(c, w, h, 600, .06); }),
  linen: tex(64, 64, (c, w, h) => { c.fillStyle = '#ece7da'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(70,100,150,.18)'; for (let y = 0; y < h; y += 16) c.fillRect(0, y, w, 3); noise(c, w, h, 300, .03); }),
  tile: tex(128, 128, (c, w, h) => { for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) { c.fillStyle = (x + y) % 2 ? '#1a1a1e' : '#e9e6dc'; c.fillRect(x * 64, y * 64, 64, 64); } c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 2; c.strokeRect(0, 0, w, h); c.strokeRect(0, 0, w / 2, h / 2); noise(c, w, h, 500, .04); }),
  marble: tex(128, 128, (c, w, h) => { c.fillStyle = '#e8e4dc'; c.fillRect(0, 0, w, h); for (let k = 0; k < 14; k++) { c.strokeStyle = `rgba(90,90,100,${rand(.06, .2)})`; c.lineWidth = rand(.5, 2); c.beginPath(); c.moveTo(rand(0, w), 0); c.bezierCurveTo(rand(0, w), h * .3, rand(0, w), h * .7, rand(0, w), h); c.stroke(); } }),
  velvet: tex(64, 64, (c, w, h) => { c.fillStyle = '#23365e'; c.fillRect(0, 0, w, h); noise(c, w, h, 600, .08); }),
  curtain: tex(128, 128, (c, w, h) => { c.fillStyle = '#6a1a26'; c.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 16) { const g = c.createLinearGradient(x, 0, x + 16, 0); g.addColorStop(0, 'rgba(0,0,0,.4)'); g.addColorStop(.5, 'rgba(255,120,120,.14)'); g.addColorStop(1, 'rgba(0,0,0,.4)'); c.fillStyle = g; c.fillRect(x, 0, 16, h); } }),
  steel: tex(64, 64, (c, w, h) => { c.fillStyle = '#6a6e76'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(0,0,0,.3)'; c.lineWidth = 2; for (let y = 0; y < h; y += 16) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); } noise(c, w, h, 300, .08); }),
  lattice: tex(128, 128, (c, w, h) => { c.fillStyle = '#2a120a'; c.fillRect(0, 0, w, h); c.lineCap = 'round'; for (const [col, lw] of [['#d2a94f', 7], ['rgba(255,235,170,.55)', 2]]) { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.moveTo(-4, -4); c.lineTo(w + 4, h + 4); c.moveTo(w + 4, -4); c.lineTo(-4, h + 4); c.stroke(); } c.fillStyle = '#e6c466'; for (const [x, y] of [[w / 2, h / 2], [0, 0], [w, 0], [0, h], [w, h]]) { c.beginPath(); c.arc(x, y, 7, 0, 7); c.fill(); } }),
  paint: tex(256, 340, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#c9bfa6'); g.addColorStop(.6, '#e3d9c0'); g.addColorStop(1, '#9a9078'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    const ridgeP = (base, amp, col, s) => { let r = s; const rr = () => (r = (r * 16807) % 2147483647) / 2147483647; c.fillStyle = col; c.beginPath(); c.moveTo(0, h); let y = base; for (let x = 0; x <= w; x += 8) { y = clamp(y + (rr() - .5) * amp, base - amp * 2, base + amp * 2); c.lineTo(x, y); } c.lineTo(w, h); c.fill(); };
    ridgeP(130, 34, '#a8a08a', 3); ridgeP(170, 26, '#847c68', 7); ridgeP(215, 18, '#5e5848', 11);
    c.fillStyle = '#3a3628'; for (let i = 0; i < 26; i++) { const x = rand(0, w), y = rand(240, 330), s = rand(14, 30); c.beginPath(); c.moveTo(x, y - s * 2); c.lineTo(x + s * .55, y); c.lineTo(x - s * .55, y); c.fill(); }
    c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(120, 200, 110, 14, 0, 0, 7); c.fill(); noise(c, w, h, 1500, .05);
  }),
  carpetO: tex(768, 400, (c, w, h) => {
    const gold = '#d2a94f', navy = '#1d2858', cream = '#e6d4a4', red = '#6e1722', dia = (x, y) => { c.fillStyle = cream; c.beginPath(); c.moveTo(x, y - 6); c.lineTo(x + 6, y); c.lineTo(x, y + 6); c.lineTo(x - 6, y); c.fill(); };
    c.fillStyle = red; c.fillRect(0, 0, w, h); c.fillStyle = navy; c.fillRect(14, 14, w - 28, h - 28); c.fillStyle = red; c.fillRect(38, 38, w - 76, h - 76);
    c.strokeStyle = gold; c.lineWidth = 3; c.strokeRect(8, 8, w - 16, h - 16); c.strokeRect(22, 22, w - 44, h - 44); c.strokeRect(46, 46, w - 92, h - 92);
    for (let x = 60; x < w - 50; x += 26) { dia(x, 30); dia(x, h - 30); } for (let y = 60; y < h - 50; y += 26) { dia(30, y); dia(w - 30, y); }
    const cx = w / 2, cy = h / 2; for (let i = 0; i < 3; i++) { const R = 250 - i * 60, Rh = 130 - i * 30; c.fillStyle = i % 2 ? red : navy; c.strokeStyle = gold; c.lineWidth = 3; c.beginPath(); c.moveTo(cx - R, cy); c.lineTo(cx, cy - Rh); c.lineTo(cx + R, cy); c.lineTo(cx, cy + Rh); c.closePath(); c.fill(); c.stroke(); }
    c.fillStyle = cream; for (let k = 0; k < 8; k++) { const a = k / 8 * 6.283; c.beginPath(); c.ellipse(cx + Math.cos(a) * 30, cy + Math.sin(a) * 30, 8, 16, a, 0, 7); c.fill(); } c.fillStyle = gold; c.beginPath(); c.arc(cx, cy, 12, 0, 7); c.fill();
    noise(c, w, h, 7000, .09);
  }),
  rubber: tex(64, 64, (c, w, h) => { c.fillStyle = '#1c1c20'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(255,255,255,.08)'; c.lineWidth = 3; for (let x = 0; x < w; x += 10) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); } })
};
const MATDEF = {
  wood: { map: 'wood', tile: .8, rough: .5 }, wall: { map: 'wall', tile: 1 }, wall2: { map: 'wall2', tile: 1 }, carpet: { map: 'carpet', tile: 1.1, rough: .95 },
  ceil: { map: 'ceil', tile: 1.5, rough: .9 }, leather: { map: 'leather', tile: .5, rough: .5 }, linen: { map: 'linen', tile: .8, rough: .9 }, tile: { map: 'tile', tile: .6, rough: .35 },
  marble: { map: 'marble', tile: 1, rough: .25 }, velvet: { map: 'velvet', tile: 1, rough: .9 }, curtain: { map: 'curtain', tile: .8, rough: .95 },
  steel: { map: 'steel', tile: .8, rough: .4, metal: .5 }, rubber: { map: 'rubber', tile: .5, rough: .9 },
  mahog: { map: 'wood', tile: .9, rough: .42, color: 0xcdb09c }, mahogF: { map: 'wood', tile: .9, rough: .45, color: 0xa87a5c }, mahogD: { map: 'wood', tile: 1.1, rough: .55, color: 0x8a5e46 }, floorw: { map: 'wood', tile: .7, rough: .5, color: 0x6b4a38 },
  lattice: { map: 'lattice', tile: .11, rough: .35, metal: .3 }, paint: { map: 'paint', tile: 1, rough: .6 }, carpetO: { map: 'carpetO', tile: 1, rough: .95 },
  brass: { tile: 1, color: 0xc8a24e, rough: .35, metal: .6 }, white: { tile: 1, color: 0xf2eee4, rough: .8 }, dark: { tile: 1, color: 0x1a1a1f, rough: .5 },
  glassy: { tile: 1, color: 0xbfd2de, rough: .2 }, gold: { tile: 1, color: 0xd9b64f, rough: .3, metal: .5 }, red: { tile: 1, color: 0x8a1c22, rough: .6 }, green: { tile: 1, color: 0x2f5a3c, rough: .7 },
  bottle1: { tile: 1, color: 0x2a6a3a, rough: .2 }, bottle2: { tile: 1, color: 0x7a3a1a, rough: .2 }, bottle3: { tile: 1, color: 0xb8a24a, rough: .2 }, lamp: { tile: 1 }
};
const RM = new Map();
function roomMat(rid, key) {
  const id = rid + '|' + key; if (RM.has(id)) return RM.get(id);
  const d = MATDEF[key]; let m;
  if (key === 'lamp') m = new THREE.MeshBasicMaterial({ color: 0xffe2b0 });
  else m = new THREE.MeshStandardMaterial({ map: d.map ? TEX[d.map] : null, color: d.color || 0xffffff, roughness: d.rough ?? .7, metalness: d.metal ?? 0 });
  m = cheap(m); m.userData = { key, room: rid, base: new THREE.Color(d.color || 0xffffff) }; RM.set(id, m); return m;
}

/* ===================== costruttore di geometria (scatole unite per stanza e materiale) ===================== */
const _bx = new THREE.BoxGeometry(1, 1, 1), BOXP = _bx.attributes.position.array, BOXN = _bx.attributes.normal.array, BOXUV = _bx.attributes.uv.array, BOXI = _bx.index.array;
const geo = new Map(), SOLIDS = [], LAMPS = [], DOORS = [], PLATES = [], LABELS = [], WINDOWS = [], ceilMeshes = [];
function box(rid, mat, x, y, z, w, h, d, ry = 0) {                              /* scatola con centro (x,y,z) e dimensioni w,h,d */
  const k = rid + '|' + mat; let e = geo.get(k); if (!e) { e = { rid, mat, pos: [], nor: [], uv: [], idx: [] }; geo.set(k, e); }
  const tile = MATDEF[mat].tile, base = e.pos.length / 3, c = Math.cos(ry), s = Math.sin(ry);
  for (let i = 0; i < 24; i++) {
    const lx = BOXP[i * 3] * w, ly = BOXP[i * 3 + 1] * h, lz = BOXP[i * 3 + 2] * d;
    e.pos.push(x + lx * c + lz * s, y + ly, z - lx * s + lz * c);
    const nx = BOXN[i * 3], nz = BOXN[i * 3 + 2]; e.nor.push(nx * c + nz * s, BOXN[i * 3 + 1], -nx * s + nz * c);
    const f = (i / 4) | 0, du = f < 2 ? d : w, dv = f < 2 ? h : f < 4 ? d : h; e.uv.push(BOXUV[i * 2] * du / tile, BOXUV[i * 2 + 1] * dv / tile);
  }
  for (const k2 of BOXI) e.idx.push(base + k2);
}
function solid(x0, x1, z0, z1) { SOLIDS.push({ x0, x1, z0, z1 }); }
const sbox = (rid, mat, x, y, z, w, h, d) => { box(rid, mat, x, y, z, w, h, d); solid(x - w / 2, x + w / 2, z - d / 2, z + d / 2); };   /* mobile con ingombro */
function finishGeometry() {
  for (const e of geo.values()) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(e.pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(e.nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(e.uv, 2));
    g.setIndex(new THREE.BufferAttribute(new Uint32Array(e.idx), 1));
    const m = new THREE.Mesh(g, roomMat(e.rid, e.mat)); m.matrixAutoUpdate = false; m.userData = { rid: e.rid, mat: e.mat }; scene.add(m);
    if (e.mat === 'ceil') ceilMeshes.push(m);
  }
}

/* pareti: la fascia bassa è in legno, quella alta in carta da parati; le aperture (porte b=0, finestre b>0) interrompono la parete */
const BAND = .95;
function band(rid, axis, a0, a1, y0, y1, c, t, low, hi, one) {
  const put = (ya, yb, mat) => { if (yb - ya < .001) return; if (axis === 'x') box(rid, mat, (a0 + a1) / 2, (ya + yb) / 2, c, a1 - a0, yb - ya, t); else box(rid, mat, c, (ya + yb) / 2, (a0 + a1) / 2, t, yb - ya, a1 - a0); };
  if (one) return put(y0, y1, one);
  if (y1 <= BAND) put(y0, y1, low); else if (y0 >= BAND) put(y0, y1, hi); else { put(y0, BAND, low); put(BAND, y1, hi); }
}
function wall(rid, axis, a0, a1, c, ops = [], o = {}) {
  const t = o.t || T, low = o.low || 'wood', hi = o.hi || 'wall', one = o.one;
  const sol = (s, e) => axis === 'x' ? solid(s, e, c - t / 2, c + t / 2) : solid(c - t / 2, c + t / 2, s, e);
  ops = ops.slice().sort((p, q) => p.c - q.c); let cur = a0;
  const full = (s, e) => { if (e - s > .002) { band(rid, axis, s, e, 0, H, c, t, low, hi, one); sol(s, e); } };
  for (const op of ops) {
    const s = op.c - op.w / 2, e = op.c + op.w / 2, b = op.b || 0, tp = op.t || 2.05; full(cur, s);
    if (b > 0) { band(rid, axis, s, e, 0, b, c, t, low, hi, one); band(rid, axis, s, e, tp, H, c, t, low, hi, one); sol(s, e); }
    else band(rid, axis, s, e, tp, H, c, t, low, hi, one);
    cur = e;
  }
  full(cur, a1);
}
function frame(rid, axis, c, op, t = T) {                                          /* cornice in ottone attorno a una finestra */
  const s = op.c - op.w / 2, e = op.c + op.w / 2, b = op.b, tp = op.t, th = .035, tt = t + .03;
  if (axis === 'x') { box(rid, 'brass', op.c, b, c, op.w + th, th, tt); box(rid, 'brass', op.c, tp, c, op.w + th, th, tt); box(rid, 'brass', s, (b + tp) / 2, c, th, tp - b, tt); box(rid, 'brass', e, (b + tp) / 2, c, th, tp - b, tt); }
}
function floorCeil(rid, x0, x1, z0, z1, floorMat = 'carpet') {
  box(rid, floorMat, (x0 + x1) / 2, -.05, (z0 + z1) / 2, x1 - x0, .1, z1 - z0); box(rid, 'ceil', (x0 + x1) / 2, H + .05, (z0 + z1) / 2, x1 - x0, .1, z1 - z0);
  box(rid, 'brass', (x0 + x1) / 2, H - .03, (z0 + z1) / 2, x1 - x0 - .1, .015, .04);
}
function lamp(rid, x, y, z, base, dist = 7) { LAMPS.push({ rid, x, y, z, base, dist }); box(rid, 'lamp', x, y + .02, z, .26, .04, .26); box(rid, 'brass', x, y + .05, z, .3, .02, .3); }

/* ===================== porte scorrevoli (si aprono da sole) ===================== */
function addDoor(rid, axis, cx, cz, w, h) {                                           /* axis 'x': porta in una parete lungo x (la foglia scorre lungo x); 'z': parete lungo z */
  const g = axis === 'x' ? new THREE.BoxGeometry(w - .02, h, .045) : new THREE.BoxGeometry(.045, h, w - .02);
  const m = new THREE.Mesh(g, roomMat(rid, 'wood')); m.position.set(cx, h / 2, cz); scene.add(m);
  const hd = new THREE.Mesh(axis === 'x' ? new THREE.BoxGeometry(.16, .03, .06) : new THREE.BoxGeometry(.06, .03, .16), roomMat(rid, 'brass')); hd.position.set(0, 0, 0); m.add(hd); hd.position.set(axis === 'x' ? w / 2 - .14 : 0, 0, axis === 'x' ? 0 : w / 2 - .14);
  const d = { rid, axis, cx, cz, w, m, open: 0, target: 0 }; DOORS.push(d); return d;
}
const doorSolid = d => d.axis === 'x' ? { x0: d.cx - d.w / 2, x1: d.cx + d.w / 2, z0: d.cz - .04, z1: d.cz + .04 } : { x0: d.cx - .04, x1: d.cx + .04, z0: d.cz - d.w / 2, z1: d.cz + d.w / 2 };

/* ===================== targhette numerate (ottone, sempre leggibili) ===================== */
const plateCache = new Map();
function plateTex(label) { if (plateCache.has(label)) return plateCache.get(label); const t = tex(128, 96, (c, w, h) => { const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#e6c978'); g.addColorStop(.5, '#a8812e'); g.addColorStop(1, '#dcbd68'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.strokeStyle = '#4a3410'; c.lineWidth = 4; c.strokeRect(5, 5, w - 10, h - 10); c.fillStyle = '#2a1c06'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `bold ${String(label).length > 2 ? 34 : 60}px Georgia,serif`; c.fillText(String(label), w / 2, h / 2 + 3); }); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; plateCache.set(label, t); return t; }
function plate(label, x, y, z, ry) { const m = new THREE.Mesh(new THREE.PlaneGeometry(.2, .15), new THREE.MeshBasicMaterial({ map: plateTex(label) })); m.position.set(x, y, z); m.rotation.y = ry; scene.add(m); PLATES.push(m); return m; }
function topLabel(text, x, z, size = 1.1) {
  const t = tex(256, 128, (c, w, h) => { c.font = 'bold 84px Georgia,serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 12; c.strokeStyle = '#000'; c.strokeText(text, w / 2, h / 2); c.fillStyle = '#ffe9a8'; c.fillText(text, w / 2, h / 2); }); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthTest: false })); sp.scale.set(size * 2, size, 1); sp.position.set(x, H + .6, z); sp.renderOrder = 30; sp.visible = false; scene.add(sp); LABELS.push(sp); return sp;
}

/* ===================== scenario fuori dai finestrini (notte/tramonto, scorre in base alla velocità) ===================== */
const WWd = 1024, WHd = 440;
function mkCanvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; return { c, ctx: c.getContext('2d'), t }; }
const SC = [mkCanvas(WWd, WHd), mkCanvas(WWd, WHd)], REAR = mkCanvas(512, 256);
function rnd(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }
function ridge(seed, amp, base) { const r = rnd(seed), ks = [1, 2, 3, 5, 8, 13], ph = ks.map(() => r() * 6.28), am = ks.map((k, i) => amp / (1 + i * .9) * (.6 + r() * .8)); return x => base + ks.reduce((s, k, i) => s + am[i] * Math.sin(6.2832 * k * x / WWd + ph[i]), 0); }
function treeList(seed, n, L, hmin, hmax) { const r = rnd(seed); return Array.from({ length: n }, (_, i) => ({ x: (i + r() * .8) * L / n, h: hmin + r() * (hmax - hmin), w: .22 + r() * .12, k: r() < .7 ? 0 : 1 })); }
function pine(c, x, base, h, wr) { const w = h * wr; c.fillRect(x - 4, base - h * .18, 8, h * .18); for (let i = 0; i < 4; i++) { const y1 = base - h * (.12 + i * .2), y0 = y1 - h * .42, ww = w * (1 - i * .18); c.beginPath(); c.moveTo(x, y0); c.lineTo(x + ww, y1); c.lineTo(x - ww, y1); c.closePath(); c.fill(); } }
function roundT(c, x, base, h, wr) { c.fillRect(x - 5, base - h * .4, 10, h * .4); c.beginPath(); c.ellipse(x, base - h * .62, h * wr * 1.15, h * .4, 0, 0, 7); c.fill(); }
const mixc = (a, b, t) => { const p = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)); const A = p(a), B = p(b); return 'rgb(' + A.map((v, i) => Math.round(lerp(v, B[i], t))).join(',') + ')'; };
let winT = 0;
/* Paesaggio serale (l'ordine è dal fondo al davanti): cielo al crepuscolo con nuvole morbide, una montagna innevata appena visibile,
   colline basse, un prato scuro con filari di alberi lontani e qualche albero isolato a metà distanza. Nulla di grande passa davanti al vetro. */
const ridgeHill = ridge(19, 8, 292);
const pk = (k, ph, x) => Math.pow(1 - Math.abs(Math.sin(Math.PI * k * x / WWd + ph)), 1.8);
const mtnY = x => 284 - (78 * pk(2, .4, x) + 40 * pk(3, 1.7, x) + 22 * pk(5, 2.9, x) + 9 * pk(9, .9, x) + 6 * pk(14, 2.2, x));
const treeRows = [{ list: treeList(5, 80, WWd, 9, 22), y: 298, sp: 26 }, { list: treeList(12, 44, WWd, 22, 40), y: 310, sp: 55 }];
const treesSolo = [treeList(31, 5, 2048, 52, 88), treeList(57, 5, 2048, 52, 88)];
const BG = [mkCanvas(WWd, WHd), mkCanvas(WWd, WHd)]; let bgTod = [-1, -1];
const cloudSprite = (() => { const c = document.createElement('canvas'); c.width = 256; c.height = 64; const g = c.getContext('2d'); for (let i = 0; i < 14; i++) { const x = 40 + Math.random() * 176, y = 22 + Math.random() * 20, r = 14 + Math.random() * 18, gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(255,255,255,.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.save(); g.translate(x, y); g.scale(2.2, .55); g.translate(-x, -y); g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.restore(); } return c; })();
const CLOUDS = [[40, 110, 1.4, .8], [330, 150, 1.0, .6], [560, 98, 1.7, .7], [800, 140, 1.2, .55], [190, 185, .9, .45], [690, 190, 1.1, .5]];
function drawBg(k) {                                                                    /* cielo, montagna, colline, prato: cambiano solo con l'ora */
  const c = BG[k].ctx, t = G.tod, H = 288;
  const sky = c.createLinearGradient(0, 0, 0, H + 10);
  sky.addColorStop(0, mixc('#0b1230', '#26397a', t)); sky.addColorStop(.45, mixc('#1c2a5c', '#7d5a94', t)); sky.addColorStop(.8, mixc('#363a72', '#d8806a', t)); sky.addColorStop(1, mixc('#5a4f86', '#ffb878', t));
  c.fillStyle = sky; c.fillRect(0, 0, WWd, WHd);
  if (t < .8) { c.fillStyle = `rgba(255,255,255,${.7 - t * .8})`; const r = rnd(k + 3); for (let i = 0; i < 70; i++) { const y = r() * 150; c.fillRect(r() * WWd, y, 1.3, 1.3); } }
  c.fillStyle = `rgba(255,244,220,${.85 - t * .5})`; c.beginPath(); c.arc(k ? 260 : 760, 120, 16, 0, 7); c.fill();
  /* montagna: roccia quasi come il cielo, neve appena più chiara, foschia alla base */
  c.save(); c.beginPath(); c.moveTo(0, H + 10); for (let x = 0; x <= WWd; x += 4) c.lineTo(x, mtnY(x + k * 430)); c.lineTo(WWd, H + 10); c.closePath();
  c.fillStyle = mixc('#242b56', '#5c4a7c', t); c.fill(); c.clip();
  c.fillStyle = mixc('#4b5688', '#e2aeb6', t); c.beginPath(); c.moveTo(0, 0); for (let x = 0; x <= WWd; x += 6) c.lineTo(x, 206 + 16 * Math.sin(x * .07) + 9 * Math.sin(x * .21 + 1) + 22 * pk(4, 1, x)); c.lineTo(WWd, 0); c.closePath(); c.globalAlpha = .8; c.fill(); c.globalAlpha = 1;
  const hz = c.createLinearGradient(0, 190, 0, H + 6); hz.addColorStop(0, 'rgba(0,0,0,0)'); hz.addColorStop(1, mixc('#4a4a80', '#f0a070', t)); c.fillStyle = hz; c.globalAlpha = .75; c.fillRect(0, 190, WWd, 110); c.globalAlpha = 1; c.restore();
  /* prato */
  const gr = c.createLinearGradient(0, H, 0, WHd); gr.addColorStop(0, mixc('#27363a', '#5c6a42', t)); gr.addColorStop(.25, mixc('#18262a', '#34452e', t)); gr.addColorStop(1, mixc('#0a121a', '#161f1a', t));
  c.fillStyle = gr; c.fillRect(0, H, WWd, WHd - H); BG[k].t.needsUpdate = true; bgTod[k] = t;
}
function drawScenery(k, spd) {
  const { ctx: c } = SC[k], t = G.tod; if (bgTod[k] !== t) drawBg(k);
  const o0 = Math.round((winT * 2 * spd) % WWd); c.drawImage(BG[k].c, -o0, 0); c.drawImage(BG[k].c, WWd - o0, 0);
  for (const [cx, cy, s, a] of CLOUDS) { const x = (((cx - winT * 6 * spd + k * 300) % (WWd + 300)) + WWd + 300) % (WWd + 300) - 150; c.globalAlpha = a * (.6 + t * .4); for (const d of [-WWd, 0, WWd]) c.drawImage(cloudSprite, x + d, cy, 256 * s, 64 * s); } c.globalAlpha = 1;
  /* colline basse con alberelli lontanissimi */
  const o2 = winT * 14 * spd + k * 300; c.fillStyle = mixc('#151b3a', '#352c52', t); c.beginPath(); c.moveTo(0, 296); for (let x = 0; x <= WWd; x += 8) c.lineTo(x, ridgeHill(x + o2)); c.lineTo(WWd, 296); c.closePath(); c.fill();
  c.fillStyle = mixc('#10163a', '#2c2548', t);
  for (let n = Math.floor(o2 / 5); n * 5 <= o2 + WWd + 10; n++) { const wx = n * 5; if (((n * 37) % 11) < 4.4) pine(c, wx - o2, ridgeHill(wx) + 3, 6 + (n * 7) % 8, .26); }   /* alberelli ancorati a una griglia del mondo: prima la scelta cambiava a ogni frame e sfarfallavano */
  /* filari di alberi lontani sul prato e alberi isolati a metà distanza */
  c.fillStyle = mixc('#0c1226', '#1d1a2c', t);
  treeRows.forEach(({ list, y, sp }, i) => { const o = winT * sp * spd + k * 211 * (i + 1); for (const tr of list) { const x = ((tr.x - o) % WWd + WWd) % WWd; for (const d of [0, -WWd]) (tr.k && i ? roundT : pine)(c, x + d, y, tr.h, tr.w); }   /* ripetuto di una larghezza: un albero a cavallo del bordo non viene più tagliato */ c.fillRect(0, y - 1, WWd, 4); });
  const o3 = winT * 120 * spd; c.fillStyle = mixc('#090d1c', '#17151f', t);
  for (const tr of treesSolo[k]) { const x = ((tr.x - o3) % 2048 + 2048) % 2048 - 100; for (const d of [-WWd, 0, WWd]) if (x + d > -60 && x + d < WWd + 60) (tr.k ? roundT : pine)(c, x + d, 336, tr.h, tr.w); }
  c.fillStyle = 'rgba(255,255,255,.035)'; for (let i = 0; i < 4; i++) { const x = ((i * 300 - winT * 260 * spd) % WWd + WWd) % WWd; c.fillRect(x, 340 + i * 9, 160, 1.5); c.fillRect(x - WWd, 340 + i * 9, 160, 1.5); }
  SC[k].t.needsUpdate = true;
}
function drawRear(spd) {                                                              /* binari che si allontanano dal finale panoramico */
  const c = REAR.ctx, w = 512, h = 256, hy = 118, g = c.createLinearGradient(0, 0, 0, hy); g.addColorStop(0, mixc('#0c1430', '#27407a', G.tod)); g.addColorStop(1, mixc('#6a4a78', '#e8825a', G.tod)); c.fillStyle = g; c.fillRect(0, 0, w, hy);
  c.fillStyle = '#10142a'; c.fillRect(0, hy, w, h - hy); c.fillStyle = '#1b1d28'; c.beginPath(); c.moveTo(w / 2 - 6, hy); c.lineTo(w / 2 + 6, hy); c.lineTo(w / 2 + 230, h); c.lineTo(w / 2 - 230, h); c.fill();
  c.strokeStyle = '#8a8f9c'; c.lineWidth = 3; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(w / 2 + s * 3, hy); c.lineTo(w / 2 + s * 110, h); c.stroke(); }
  c.strokeStyle = '#3a2a1e'; c.lineWidth = 4; for (let i = 0; i < 12; i++) { const f = ((i / 12 + winT * .6 * spd) % 1), y = hy + Math.pow(f, 2) * (h - hy); const half = 8 + f * f * 130; c.beginPath(); c.moveTo(w / 2 - half, y); c.lineTo(w / 2 + half, y); c.stroke(); }
  REAR.t.needsUpdate = true;
}
function addWindow(side, x, yc, w, h, rid) {                                         /* piano con il paesaggio, appena fuori dalla parete */
  const g = new THREE.PlaneGeometry(w, h), uv = g.attributes.uv, u0 = ((x * .137) % 1 + 1) % 1, du = w / 5.5;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, u0 + uv.getX(i) * du, .16 + uv.getY(i) * .66);
  const k = side < 0 ? 0 : 1, m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: SC[k].t, color: 0xffffff, fog: false }));
  m.position.set(x, yc, side < 0 ? ZOUT - .12 : ZW + .12); if (side > 0) m.rotation.y = Math.PI; scene.add(m); WINDOWS.push(m); return m;
}
function curtains(rid, axis, side, x, yc, w, h) {                                    /* tende ai lati della finestra (lungo x) */
  if (WCM.curtain) { putModel(WCM.curtain, x, 0, side < 0 ? ZOUT + T / 2 : ZW - T / 2, side < 0 ? 0 : Math.PI); return; }   /* tenda 3D (tende.js → assets/tenda.glb) */
  const zc = side < 0 ? ZOUT + .06 : ZW - .06;
  box(rid, 'curtain', x - w / 2 - .09, yc, zc, .16, h + .3, .08); box(rid, 'curtain', x + w / 2 + .09, yc, zc, .16, h + .3, .08); box(rid, 'brass', x, yc + h / 2 + .2, zc, w + .5, .025, .03);
}

/* ===================== le carrozze ===================== */
const cabinInfo = [];                                                                /* per mappa e menu */
function endWall(rid, x, door, W2 = .8) {
  wall(rid, 'z', ZOUT, ZW, x, door ? [{ c: ZD, w: W2 }] : [], { t: T });
  if (door) addDoor(rid, 'z', x, ZD, W2, 2.05);
}
function windowsRow(rid, side, ops, curt = true) {                                   /* finestre lungo una fiancata (z fissato) */
  const z = side < 0 ? ZOUT : ZW; ops.forEach(op => { frame(rid, 'x', z, op); addWindow(side, op.c, (op.b + op.t) / 2, op.w, op.t - op.b, rid); if (curt) curtains(rid, 'x', side, op.c, (op.b + op.t) / 2, op.w, op.t - op.b); });
}
/* ===================== cabine: mogano, finestra con tende, lampade (VUOTE: niente letto, bagno o arredi) =====================
   Ricostruite dalla foto IMMAGINI_REFERENZE/CABINA.jpg. Ogni parete è descritta da un sistema locale f: u lungo la parete, y in alto, nn verso l'interno della cabina. */
const WINC = { w: 1.3, b: .86, t: 1.94 }, CURT_X = 1.0, CAB_WI = CAB_W - T;
function segs(a0, a1, skips) {
  let out = [[a0, a1]];
  for (const [s, e] of skips) out = out.flatMap(([p, q]) => e <= p || s >= q ? [[p, q]] : [[p, Math.min(s, q)], [Math.max(e, p), q]].filter(([x, y]) => y - x > .02));
  return out;
}
function lbox(rid, mat, f, u, y, nn, w, h, d) { const x = f.ox + u * f.ux + nn * f.nx, z = f.oz + u * f.uz + nn * f.nz; if (f.ux) box(rid, mat, x, y, z, w, h, d); else box(rid, mat, x, y, z, d, h, w); }
const lpos = (f, u, nn) => [f.ox + u * f.ux + nn * f.nx, f.oz + u * f.uz + nn * f.nz];
function cabPanels(rid, f, W, y0, y1, target, skips) {
  for (const [p, q] of segs(-W / 2 + .05, W / 2 - .05, skips)) {
    const L = q - p; if (L < .25) continue; const n = Math.max(1, Math.round(L / target)), pw = L / n;
    for (let i = 0; i < n; i++) {
      const cx = p + pw * (i + .5), fw = pw - .1, fh = y1 - y0 - .1, cy = (y0 + y1) / 2;
      lbox(rid, 'mahog', f, cx, cy, .007, fw, fh, .014);
      lbox(rid, 'mahogF', f, cx, cy + fh / 2, .014, fw + .06, .03, .028); lbox(rid, 'mahogF', f, cx, cy - fh / 2, .014, fw + .06, .03, .028);
      lbox(rid, 'mahogF', f, cx - fw / 2, cy, .014, .03, fh, .028); lbox(rid, 'mahogF', f, cx + fw / 2, cy, .014, .03, fh, .028);
    }
  }
}
function cabWall(rid, f, W, lo = [], up = lo) {                       /* zoccolo, specchiature, corrimano, fregio a traliccio, cornicione */
  for (const [p, q] of segs(-W / 2, W / 2, lo)) {
    const L = q - p, c = (p + q) / 2; lbox(rid, 'mahogF', f, c, .065, .02, L, .13, .04); lbox(rid, 'mahogF', f, c, .14, .025, L, .02, .05);
    lbox(rid, 'mahogF', f, c, .80, .025, L, .06, .05); lbox(rid, 'brass', f, c, .834, .026, L, .012, .052);
  }
  cabPanels(rid, f, W, .17, .76, .55, lo); cabPanels(rid, f, W, .87, 2.02, .85, up);
  lbox(rid, 'mahogF', f, 0, 2.05, .025, W, .04, .05); lbox(rid, 'lattice', f, 0, 2.175, .015, W, .21, .03); lbox(rid, 'brass', f, 0, 2.275, .016, W, .01, .034); lbox(rid, 'mahogF', f, 0, 2.315, .0375, W, .07, .075);
}
function cabSash(rid, f) {                                           /* telaio con traversa, cornice, davanzale */
  const { w, b, t } = WINC, ym = 1.58, fw = .05, fz = -.03;
  for (const sx of [-1, 1]) { lbox(rid, 'mahogF', f, sx * (w / 2 - .03 - fw / 2), (b + t) / 2, fz, fw, t - b, .04); lbox(rid, 'mahogF', f, sx * (w / 2 + .04), (b + t) / 2 + .02, .017, .08, t - b + .16, .034); }
  lbox(rid, 'mahogF', f, 0, t - .03 - fw / 2, fz, w - .06, fw, .04); lbox(rid, 'mahogF', f, 0, b + .03 + fw / 2, fz, w - .06, fw, .04);
  lbox(rid, 'mahogF', f, 0, ym, fz, w - .06, .04, .045); lbox(rid, 'mahogF', f, 0, (ym + t - .03 - fw) / 2, fz, .035, t - .03 - fw - ym, .04);
  lbox(rid, 'mahogF', f, 0, t + .06, .021, w + .24, .08, .042); lbox(rid, 'mahogF', f, 0, b, .06, w + .28, .035, .17); lbox(rid, 'brass', f, 0, b + .02, .06, w + .28, .008, .172); lbox(rid, 'mahogF', f, 0, b - .06, .015, w + .14, .07, .03);
}
/* applique della cabina: modello 3D (assets/lampada.glb, origine al centro della placca sul muro, +Z verso la stanza). Se non si carica resta la lampada a globo. */
let LAMPM = null;
function cabSconce(rid, f, u) {
  const y = 1.58, [px, pz] = lpos(f, u, .004);
  if (LAMPM) {
    const m = LAMPM.clone(true); m.position.set(px, y, pz); m.rotation.y = Math.atan2(f.nx, f.nz); scene.add(m);
    const [lx, lz] = lpos(f, u, .17); LAMPS.push({ rid, x: lx, y: y + .13, z: lz, base: 2.0, dist: 4.5 }); return;
  }
  lbox(rid, 'brass', f, u, y, .008, .1, .1, .016); lbox(rid, 'brass', f, u, y - .01, .07, .024, .024, .12); lbox(rid, 'brass', f, u, y + .03, .15, .02, .06, .02); lbox(rid, 'brass', f, u, y + .075, .15, .07, .04, .07);
  const [gx, gz] = lpos(f, u, .15), g = new THREE.Mesh(new THREE.SphereGeometry(.09, 20, 14), roomMat(rid, 'lamp')); g.position.set(gx, y + .17, gz); scene.add(g);
  const [lx, lz] = lpos(f, u, .24); LAMPS.push({ rid, x: lx, y: y + .17 + .05, z: lz, base: 2.0, dist: 4.5 });
}
function cabCurtain(rid, f, s) {                                     /* tenda raccolta, stretta alla fascia fermatende, con nappa */
  const yTop = 2.0, yBot = .1, yTie = 1.05, wTie = .13, geo = new THREE.PlaneGeometry(1, 1, 24, 56), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i) + .5, v = .5 - p.getY(i), y = yTop - v * (yTop - yBot), tie = Math.exp(-(((y - yTie) / .3) ** 2));
    const ww = .42 - .29 * tie, fold = Math.sin(u * Math.PI * 2 * 5 + v * 1.4), amp = .05 * (ww / .42) + .014 * tie, [X, Z] = lpos(f, s * CURT_X - s * ww * u, .07 + amp * (.5 + .5 * fold) + .035 * tie + .02 * Math.sin(v * 5 + u * 2));
    p.setXYZ(i, X, y, Z);
  }
  geo.computeVertexNormals(); const cm = roomMat(rid, 'curtain'); cm.side = THREE.DoubleSide; scene.add(new THREE.Mesh(geo, cm));
  const gm = roomMat(rid, 'gold'), cu = s * CURT_X - s * wTie / 2, tu = cu - s * .07, add = (g, u, y, nn) => { const m = new THREE.Mesh(g, gm); const [X, Z] = lpos(f, u, nn); m.position.set(X, y, Z); scene.add(m); return m; };
  add(new THREE.TorusGeometry(.085, .01, 10, 28), cu, yTie, .115).rotation.x = Math.PI / 2;
  add(new THREE.CylinderGeometry(.007, .007, .14, 8), tu, yTie - .07, .13); add(new THREE.SphereGeometry(.024, 14, 10), tu, yTie - .16, .13);
  add(new THREE.CylinderGeometry(.02, .045, .15, 16), tu, yTie - .25, .13); add(new THREE.TorusGeometry(.045, .006, 8, 18), tu, yTie - .325, .13).rotation.x = Math.PI / 2;
}
/* quadri veri appesi nelle testate (per cabina: sinistra, destra); le cabine non elencate hanno il quadro di montagna segnaposto */
const ART = { cab1: [{ src: 'assets/turner-incendio-parlamento.webp', w: .9, h: .687, y: 1.5 }, { src: 'assets/bacon-painting-1946.webp', w: .55, h: .82, y: 1.45 }], cab2: [{ src: 'assets/bacon-two-figures-monkey.webp', w: .61, h: .82, y: 1.5 }, { src: 'assets/bacon-figure-umbrella.webp', w: .66, h: .76, y: 1.5 }], cab3: [{ src: 'assets/bacon-cabina3.webp', w: .62, h: .82, y: 1.5 }] };
const artLoader = new THREE.TextureLoader();
function artMat(rid, i, src) {
  const k = rid + '|art' + i; if (RM.has(k)) return RM.get(k);
  const t = artLoader.load(src); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const m = new THREE.MeshStandardMaterial({ map: t, roughness: .55 });
  m.userData = { key: 'art', room: rid, base: new THREE.Color(1, 1, 1) }; RM.set(k, m); return m;
}
function buildCabinInterior(r, cx0, cx1, xd) {
  const xc = (cx0 + cx1) / 2, zm = (ZOUT + T / 2 + ZC0) / 2, WE = ZC0 - ZOUT - T / 2, ud = xd - xc;
  const FO = { ox: xc, oz: ZOUT + T / 2, ux: 1, uz: 0, nx: 0, nz: 1 }, FC = { ox: xc, oz: ZC0, ux: 1, uz: 0, nx: 0, nz: -1 };
  const FL = { ox: cx0 + T / 2, oz: zm, ux: 0, uz: 1, nx: 1, nz: 0 }, FR = { ox: cx1 - T / 2, oz: zm, ux: 0, uz: 1, nx: -1, nz: 0 };
  /* parete della finestra */
  cabWall(r, FO, CAB_WI, [], [[-WINC.w / 2 - .12, WINC.w / 2 + .12]]); cabSash(r, FO); cabSconce(r, FO, -1.16); cabSconce(r, FO, 1.16); cabCurtain(r, FO, -1); cabCurtain(r, FO, 1);
  lbox(r, 'brass', FO, 0, 2.0, .09, 2.0, .026, .026); for (const sx of [-1, 1]) { lbox(r, 'brass', FO, sx * 1.0, 2.0, .09, .06, .06, .06); lbox(r, 'brass', FO, sx * .86, 2.0, .05, .02, .02, .07); }
  /* parete del corridoio con la porta */
  const dk = [[ud - .5, ud + .5]]; cabWall(r, FC, CAB_WI, dk, dk);
  for (const sx of [-1, 1]) lbox(r, 'mahogF', FC, ud + sx * .43, 1.0, .0225, .08, 2.0, .045); lbox(r, 'mahogF', FC, ud, 2.02, .0225, .96, .06, .045);
  /* pareti di testata con un quadro ciascuna */
  [[FL, Math.PI / 2], [FR, -Math.PI / 2]].forEach(([f, ry], idx) => {
    const a = ART[r]?.[idx] || { w: .5, h: .68, y: 1.55 };
    cabWall(r, f, WE); lbox(r, 'mahogD', f, 0, a.y, .0175, a.w + .12, a.h + .12, .035); lbox(r, 'brass', f, 0, a.y, .019, a.w + .05, a.h + .05, .038);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(a.w, a.h), a.src ? artMat(r, idx, a.src) : roomMat(r, 'paint')), [X, Z] = lpos(f, 0, .0425); m.position.set(X, a.y, Z); m.rotation.y = ry; scene.add(m);
  });
  /* tappeto */
  const cp = new THREE.Mesh(new THREE.PlaneGeometry(CAB_W - .6, CABD - .45), roomMat(r, 'carpetO')); cp.rotation.x = -Math.PI / 2; cp.position.set(xc, .006, zm); scene.add(cp);
}
/* bagno (WC): gabinetto a terra contro la parete della finestra, lavandino con specchio sopra sulla parete corta a sinistra.
   Modelli in assets/ (gabinetto.glb, lavandino.glb, specchio.glb, generati da bagno.js): origine a filo muro, +Z verso la stanza. Se mancano restano le scatole. */
function putModel(m, x, y, z, ry) { const c = m.clone(true); c.position.set(x, y, z); c.rotation.y = ry; scene.add(c); }
function placeWC(r, a, xc) {
  const zt = ZOUT + T / 2, xt = xc + .1, xw = a + T / 2, zs = -.25;
  if (WCM.toilet) { putModel(WCM.toilet, xt, 0, zt, 0); solid(xt - .22, xt + .22, zt, zt + .6); }
  else { sbox(r, 'white', xt, .22, ZOUT + .4, .4, .44, .5); box(r, 'white', xt, .65, ZOUT + .1, .4, .5, .1); }
  if (WCM.sink) { putModel(WCM.sink, xw, .85, zs, Math.PI / 2); solid(xw, xw + .46, zs - .33, zs + .33); }
  else sbox(r, 'white', xw + .2, .8, zs, .4, .12, .6);
  if (WCM.mirror) putModel(WCM.mirror, xw, 1.58, zs, Math.PI / 2);
}
function buildSleeper(car) {
  const { X0, i: ci, name } = car, corr = room('corr' + ci, 'Corridoio · ' + name, 'corridor'), xs = X0 + SVC_L;
  ROOMS[corr].boxes.push({ x0: X0, x1: X0 + CAR_L, z0: ZC1, z1: ZW });
  /* testate con porta di passaggio verso la carrozza vicina */
  endWall(corr, X0, true); endWall(corr, X0 + CAR_L, true);
  /* corridoio: pavimento, soffitto, finestre sulla fiancata, luci */
  floorCeil(corr, X0, X0 + CAR_L, ZC1, ZW);
  const cops = []; for (let i = 0; i < 6; i++) cops.push({ c: xs + i * CAB_W + CAB_W / 2, w: 1.3, b: .85, t: 1.75 }); cops.push({ c: X0 + .75, w: .6, b: 1.1, t: 1.85 }, { c: X0 + 2.35, w: .6, b: 1.1, t: 1.85 });
  wall(corr, 'x', X0, X0 + CAR_L, ZW, cops); windowsRow(corr, 1, cops, false);
  for (let i = 0; i < 6; i++) lamp(corr, xs + i * CAB_W + CAB_W / 2, H - .08, ZD, 2.2, 5);
  lamp(corr, X0 + 1.5, H - .08, ZD, 2.2, 5);
  /* WC e servizio (prima dei numeri) */
  [['wc' + ci, 'WC', X0, X0 + 1.5], ['svc' + ci, 'Servizio', X0 + 1.5, X0 + SVC_L]].forEach(([id, label, a, b], k) => {
    const r = room(id, `${label} · ${name}`, 'service', { x0: a, x1: b, z0: ZOUT, z1: ZC0 }); const xc = (a + b) / 2;
    floorCeil(r, a, b, ZOUT, ZC0, 'tile'); wall(r, 'x', a, b, ZOUT, [{ c: xc, w: .5, b: 1.2, t: 1.8 }], { one: 'tile' }); frame(r, 'x', ZOUT, { c: xc, w: .5, b: 1.2, t: 1.8 }); addWindow(-1, xc, 1.5, .5, .6, r);
    wall(r, 'x', a, b, ZC, [{ c: xc, w: .7 }]); wall(r, 'z', ZOUT, ZC0, b, [], { one: 'tile' }); addDoor(r, 'x', xc, ZC, .7, 2.0);
    lamp(r, xc, H - .08, (ZOUT + ZC0) / 2, 2.2, 4); plate(label === 'WC' ? 'WC' : 'S', xc - .5, 1.5, ZC1 + .002, 0);
    if (k === 0) placeWC(r, a, xc);
    else { sbox(r, 'wood', xc, .45, ZOUT + .35, 1.3, .9, .5); box(r, 'steel', xc - .3, .96, ZOUT + .35, .3, .12, .25); box(r, 'red', xc + .3, 1.0, ZOUT + .35, .2, .2, .2); }
  });
    /* cabine (vuote, stile della foto di riferimento) */
  for (let i = 0; i < 6; i++) {
    const n = car.first + i, cx0 = xs + i * CAB_W, cx1 = cx0 + CAB_W, xc = (cx0 + cx1) / 2, r = room('cab' + n, 'Cabina ' + n, 'cabin', { x0: cx0, x1: cx1, z0: ZOUT, z1: ZC0 }), xd = cx0 + 2.2;
    cabinInfo.push({ n, rid: r, x0: cx0, x1: cx1, car: ci, xd });
    floorCeil(r, cx0, cx1, ZOUT, ZC0, 'floorw'); wall(r, 'z', ZOUT, ZC, cx1, [], { t: T, one: 'mahogD' });
    const w1 = { c: xc, w: WINC.w, b: WINC.b, t: WINC.t }; wall(r, 'x', cx0, cx1, ZOUT, [w1], { one: 'mahogD' }); addWindow(-1, xc, (WINC.b + WINC.t) / 2, WINC.w, WINC.t - WINC.b, r);
    wall(r, 'x', cx0, cx1, ZC, [{ c: xd, w: .76 }], { one: 'mahogD' }); addDoor(r, 'x', xd, ZC, .76, 2.0);
    lamp(r, xc, H - .08, (ZOUT + ZC0) / 2, 3.0, 4.5);
    plate(n, xd + .52, 1.55, ZC1 + .002, 0); topLabel(String(n), xc, (ZOUT + ZC0) / 2);
    buildCabinInterior(r, cx0, cx1, xd);
    { const zm = (ZOUT + ZC0) / 2; placeChair(cx0 + .98, zm, Math.PI / 2); placeChair(cx1 - .98, zm, -Math.PI / 2); for (const q of SEATS.slice(-2)) { q.cab = n; q.tx = xc; q.tz = zm; } }
    { const tz = (ZOUT + ZC0) / 2; if (TABLE) placeTable(xc, tz); else { sbox(r, 'wood', xc, .72, tz, .8, .06, .66); box(r, 'white', xc, .745, tz, .84, .02, .7); box(r, 'brass', xc, .8, tz, .08, .12, .08); box(r, 'lamp', xc, .88, tz, .06, .06, .06); box(r, 'steel', xc, .36, tz, .08, .72, .08); } }   /* tavolino 3D tra le poltrone */   /* due poltrone una di fronte all'altra, ~1,3 m in mezzo per il tavolo */
  }
}
/* poltrona del vagone ristorante: modello 3D (Tripo, assets/poltrona.glb, ~0,88 x 1,0 x 0,99 m, fronte verso +Z). Se non si carica, restano le sedie a scatole.
   Materiale: la normal map di Tripo (tangenti sballate) e il metallo rendevano il modello nero senza mappa ambientale, quindi si usano solo colore e texture. */
const CHAIR_S = .945, CHAIR_DX = .85;                                                  /* scala .7 x 1,35 */
/* i modelli si scaricano tutti insieme, con il conteggio a schermo; uno che non arriva lascia il posto alle forme semplici */
const loadEl = document.getElementById('load'), LOADS = 11; let loaded = 0;
const soft = (p, name, msg) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error('tempo scaduto')), 45000))])
  .catch(e => { console.warn(name + ' ' + msg, e); return null; })
  .finally(() => { if (loaded < LOADS && loadEl.isConnected) loadEl.textContent = `Carico il treno… ${++loaded}/${LOADS}`; });
const VRGLB = ['poltrona', 'lampada', 'tavolino', 'bar', 'lavandino', 'specchio', 'tenda', 'Bonsai/bonsai_anomalo'];   /* copie leggere per il visore (tools/modelli-leggeri.mjs) */
const glbUrl = f => `assets/${LIGHT && VRGLB.includes(f) ? 'vr/' : ''}${f}.glb`, glb = f => new GLTFLoader().loadAsync(glbUrl(f));
loadEl.textContent = `Carico il treno… 0/${LOADS}`;
const pChair = soft(glb('poltrona').then(g => { g.scene.traverse(o => { if (o.isMesh) { const m = o.material; m.normalMap = null; m.metalness = 0; m.metalnessMap = null; m.roughness = .7; m.roughnessMap = null; m.side = THREE.FrontSide; m.needsUpdate = true; } }); return lighten(g.scene); }), 'poltrona', 'non caricata');
const pSofa = soft(loadSofa(glbUrl('poltrona')),'divanetto', 'non creato');
const pLamp = soft(glb('lampada').then(g => { g.scene.traverse(o => { if (o.isMesh && o.material.name === 'BronzoAnticato') { o.material.metalness = .25; } }); return lighten(g.scene); }), 'lampada', 'non caricata');
const pTable = soft(glb('tavolino').then(g => lighten(g.scene)), 'tavolino', 'non caricato');
const pBar = soft(glb('bar').then(g => lighten(g.scene)), 'bar', 'non caricato');
/* divanetto del salone bar: la poltrona allargata (divano.js), schiena alla parete */
/* tavolino 3D (assets/tavolino.glb, 0,80 x 0,60 x 0,64 m, origine al centro sul pavimento). Se non si carica restano i tavolini a scatole. */
/* angolo bar 3D (assets/bar.glb, ~2,9 x 1,8 x 2,3 m, origine a terra al centro del retrobanco, retro contro il muro, fronte verso +Z). Se non si carica resta il bancone a scatole. */
/* arredi del bagno (bagno.js → assets/*.glb): ottone meno metallico e specchio chiaro, perché senza mappa ambientale il metallo puro resterebbe nero */
const WCM = {};
const pWc = Promise.all([['toilet', 'gabinetto'], ['sink', 'lavandino'], ['mirror', 'specchio'], ['island', 'bancone'], ['wall', 'bancone-muro'], ['curtain', 'tenda']].map(async ([k, f]) => { WCM[k] = await soft(glb(f).then(g => { g.scene.traverse(o => { if (!o.isMesh) return; const m = o.material; if (m.name === 'OttoneDorato') { m.metalness = .35; m.roughness = .4; m.emissive.set(0x1a1204); } else if (m.name === 'VetroForno') { m.emissive.set(0x06090b); } else if (m.name === 'Display') { m.emissive.set(0x2fd0b8); } else if (m.name === 'AcciaioInox') { m.metalness = .25; m.emissive.set(0x202224); } else if (m.name === 'Antracite' || m.name === 'Calcestruzzo') { m.emissive.set(0x0c0d0e); } else if (m.name === 'LegnoMassello') { m.emissive.set(0x1a1108); } else if (m.name === 'FerroNero') { m.metalness = .15; m.emissive.set(0x0a0a0b); } else if (m.name === 'CeramicaBianca') { m.roughness = .5; m.emissive.set(0x4a4944); } else if (m.name === 'VelluttoBordeaux') { m.emissive.set(0x2a0508); } else if (m.name === 'Passamaneria') { m.metalness = .3; m.emissive.set(0x1a1204); } else if (m.name === 'SpecchioVetro') { m.metalness = 0; m.roughness = .08; m.color.set(0x9db8b2); m.emissive.set(0x0f1f1b); } }); return lighten(g.scene); }), f, 'non caricato'); }));
const CHAIR = await pChair, SOFA = await pSofa, TABLE = await pTable, BARM = await pBar;
LAMPM = await pLamp; await pWc;
/* bonsai (assets/Bonsai/bonsai_anomalo.glb): misure ignote, quindi lo scalo a un'altezza voluta e lo appoggio sul piano (y=0) centrato sull'origine */
const loadBonsai = () => glb('Bonsai/bonsai_anomalo').then(g => {
  const s = lighten(g.scene), b = new THREE.Box3().setFromObject(s), c = b.getCenter(new THREE.Vector3()), h = b.max.y - b.min.y;
  const w = new THREE.Group(); s.position.set(-c.x, -b.min.y, -c.z); w.add(s); w.scale.setScalar(.65 / h); return w;
}).catch(e => { console.warn('bonsai non caricato', e); return null; });
function placeBar(x, z) {
  const b = BARM.clone(true); b.position.set(x, 0, z); scene.add(b);
  solid(x - 1.2, x + 1.2, z, z + .47);                                                 /* retrobanco */
  const AM = 1.2, BM = 1.0, ZC = .45, g0 = Math.PI / 2 + .03, g1 = Math.PI / 2 + .57;   /* banco a ferro di cavallo, con il varco tra g0 e g1 */
  for (let t = 0; t <= Math.PI + .001; t += .17) { if (t > g0 - .1 && t < g1 + .1) continue; for (const o of [-.2, 0, .2]) { const px = x + (AM + o) * Math.cos(t), pz = z + ZC + (BM + o) * Math.sin(t); solid(px - .13, px + .13, pz - .13, pz + .13); } }
}
function placeTable(x, z, sx = 1, sy = .90 / .64, sz = 1) {                          /* altezza di default 90 cm (il modello è alto 64) */
  const t = TABLE.clone(true); t.scale.set(sx, sy, sz); t.position.set(x, 0, z); scene.add(t);
  solid(x - .4 * sx, x + .4 * sx, z - .3 * sz, z + .3 * sz);
}
const SEATS = [];                                                                    /* posti a sedere: x, z del centro, ry = direzione del fronte (stesso angolo del modello) */
function placeSofa(x, z, ry) {
  for (const o of [-.7, 0, .7]) SEATS.push({ x: x + Math.cos(ry) * o, z: z - Math.sin(ry) * o, ry, eye: 1.1 });   /* tre posti per divanetto */
  const c = SOFA.clone(true); c.position.set(x, 0, z); c.rotation.y = ry; scene.add(c);
  solid(x - 1.06, x + 1.06, z - .5, z + .5);
}
function placeChair(x, z, ry) {
  SEATS.push({ x, z, ry, eye: 1.1 });
  let c;
  if (CHAIR) { c = CHAIR.clone(true); c.scale.setScalar(CHAIR_S); }
  else { c = new THREE.Group(); const m = new THREE.MeshStandardMaterial({ color: 0x6e1426, roughness: .8 }); for (const [w, h, d, y, bz] of [[.8, .45, .75, .24, 0], [.8, .7, .16, .8, -.34]]) { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(0, y, bz); c.add(b); } }
  c.position.set(x, 0, z); c.rotation.y = ry; scene.add(c);
  solid(x - .47, x + .47, z - .4, z + .4);
}
function buildHall(car) {                                                           /* ristorante, salone bar, panoramico */
  const { X0, i: ci, name, type } = car, id = type === 'lounge' ? 'lounge' : type === 'dining' ? 'dining' : 'obs', hall = room(id, name, type), wall1 = type === 'lounge' ? 'wall2' : 'wall';
  const hx0 = type === 'dining' ? X0 + 4 : X0; ROOMS[hall].boxes.push({ x0: hx0, x1: X0 + CAR_L, z0: ZOUT, z1: ZW });
  endWall(hall, X0, ci > 0); if (type !== 'obs') endWall(hall, X0 + CAR_L, true);
  if (type === 'obs') { box(hall, 'wood', X0 + CAR_L, .5, 0, T, 1, W); box(hall, 'wood', X0 + CAR_L, H - .25, 0, T, .5, W); solid(X0 + CAR_L - T / 2, X0 + CAR_L + T / 2, ZOUT, ZW); }
  floorCeil(hall, hx0, X0 + CAR_L, ZOUT, ZW);
  const wops = []; for (let x = hx0 + 1.9; x < X0 + CAR_L - 1.2; x += 2.35) wops.push({ c: x, w: 1.25, b: .8, t: 1.8 });
  const wopsN = type === 'lounge' ? wops.filter(o => Math.abs(o.c - (X0 + 4.6)) > 3) : wops;   /* salone: niente finestre (né tende) attorno e dietro al bar */
  wall(hall, 'x', X0 + (type === 'dining' ? 4 : 0), X0 + CAR_L, ZOUT, wopsN, { hi: wall1 }); wall(hall, 'x', X0 + (type === 'dining' ? 4 : 0), X0 + CAR_L, ZW, wops, { hi: wall1 });
  windowsRow(hall, -1, wopsN); windowsRow(hall, 1, wops);
  for (let x = hx0 + 2.4; x < X0 + CAR_L - 1; x += 4.7) { lamp(hall, x, H - .08, -.45 * K, 3.2, 6); lamp(hall, x, H - .08, .45 * K, 3.2, 6); }
  topLabel(name, X0 + CAR_L / 2, 0, 1.6);
  if (type === 'dining') {
    const k = room('kitchen', 'Cucina', 'service', { x0: X0, x1: X0 + 4, z0: ZOUT, z1: ZW }); floorCeil(k, X0, X0 + 4, ZOUT, ZW, 'tile');
    wall(k, 'x', X0, X0 + 4, ZOUT, [{ c: X0 + 2, w: 1.0, b: .9, t: 1.7 }], { one: 'tile' }); wall(k, 'x', X0, X0 + 4, ZW, [{ c: X0 + 2, w: 1.0, b: .9, t: 1.7 }], { one: 'tile' });
    windowsRow(k, -1, [{ c: X0 + 2, w: 1.0, b: .9, t: 1.7 }], false); windowsRow(k, 1, [{ c: X0 + 2, w: 1.0, b: .9, t: 1.7 }], false);
    wall(k, 'z', ZOUT, ZW, X0 + 4, [{ c: ZD, w: .9 }], { t: T }); addDoor(k, 'z', X0 + 4, ZD, .9, 2.05); lamp(k, X0 + 2, H - .08, 0, 3.5, 5);
    if (WCM.wall) { putModel(WCM.wall, X0 + 2, 0, ZOUT + T / 2, 0); solid(X0 + .05, X0 + 3.95, ZOUT + T / 2, ZOUT + T / 2 + .65); }   /* bancone a muro 3D (cucina.js → assets/bancone-muro.glb): cassettiere, lavastoviglie, forno con piano cottura e cappa */
    else { sbox(k, 'steel', X0 + 1.6, .45, ZOUT + .4, 2.8, .9, .6); box(k, 'dark', X0 + 1.0, .93, ZOUT + .4, .8, .05, .5); sbox(k, 'steel', X0 + 3.4, .55, ZOUT + .4, .6, 1.1, .6); } if (WCM.island) { putModel(WCM.island, X0 + 2, 0, .2, 0); solid(X0 + 2 - 1.0, X0 + 2 + 1.0, .2 - .47, .2 + .47); } else sbox(k, 'steel', X0 + 2, .45, .2, 1.6, .9, .8);   /* bancone 3D (cucina.js → assets/bancone.glb, 2,0 x 0,94 m), lato legno verso la porta */
    for (let j = 2; j < 7; j += 2) {                                                  /* tavolino solo sotto una finestra su due; niente prima fila davanti alla porta d'ingresso */
      const x = X0 + 5.9 + j * 2.35;
      for (const s of [-1, 1]) {
        const z = s * .95 * K;
        if (TABLE) placeTable(x, z); else { sbox(hall, 'wood', x, .72, z, .8, .06, .66); box(hall, 'white', x, .745, z, .84, .02, .7); box(hall, 'brass', x, .8, z, .08, .12, .08); box(hall, 'lamp', x, .88, z, .06, .06, .06); box(hall, 'steel', x, .36, z, .08, .72, .08); }
        for (const dx of [-.62, .62]) {
          if (CHAIR) placeChair(x + Math.sign(dx) * CHAIR_DX, z, -Math.sign(dx) * Math.PI / 2);          /* poltrona 3D, rivolta verso il tavolo */
          else { sbox(hall, 'velvet', x + dx, .42, z, .44, .08, .44); box(hall, 'wood', x + dx + Math.sign(dx) * .2, .75, z, .05, .6, .42); box(hall, 'wood', x + dx, .2, z, .38, .4, .38); }
        }
      }
    }
  } else if (type === 'lounge') {
    if (BARM) placeBar(X0 + 4.6, ZOUT);
    else {
      sbox(hall, 'wood', X0 + 4.6, .52, ZOUT + .425, 4.6, 1.04, .7); box(hall, 'marble', X0 + 4.6, 1.06, ZOUT + .425, 4.7, .05, .78); box(hall, 'brass', X0 + 4.6, .08, ZOUT + .795, 4.5, .04, .06);
      box(hall, 'wood', X0 + 4.6, 1.1, ZOUT + .035, 4.5, 2.2, .06);
      for (let j = 0; j < 4; j++) { box(hall, 'wood', X0 + 4.6, 1.2 + j * .35, ZOUT + .095, 4.4, .03, .16); for (let q = 0; q < 14; q++) box(hall, 'bottle' + (1 + q % 3), X0 + 2.5 + q * .31, 1.3 + j * .35, ZOUT + .095, .08, .2 + (q % 2) * .06, .08); }
      for (let j = 0; j < 5; j++) sbox(hall, 'leather', X0 + 3.0 + j * .85, .36, ZOUT + .875, .3, .72, .3);
      }
    {                                                                    /* bonsai su un piedistallo di legno, dove c'era il cassone nero */
      const bx = X0 + 19.4, bz = ZOUT + .675; sbox(hall, 'wood', bx, .35, bz, .6, .7, .6); loadBonsai().then(m => m && putModel(m, bx, .7, bz, 0)); solid(bx - .3, bx + .3, bz - .3, bz + .3);
    }
    for (const [x, s] of [[X0 + 9, -1], [X0 + 12, -1], [X0 + 9, 1], [X0 + 12, 1], [X0 + 15.5, 1]]) {
      if (SOFA) { placeSofa(x, s * (ZW - .53), s < 0 ? 0 : Math.PI); continue; }
      sbox(hall, 'leather', x, .24, s * 1.03 * K, 2.1, .48, .7); box(hall, 'leather', x, .7, s * 1.31 * K, 2.1, .9, .14); box(hall, 'leather', x - 1.0, .45, s * 1.03 * K, .12, .5, .7); box(hall, 'leather', x + 1.0, .45, s * 1.03 * K, .12, .5, .7);
    }
  } else {
    for (let j = 0; j < 5; j++) for (const s of [-1, 1]) {
      const x = X0 + 4.2 + j * 2.7, z = s * .98 * K; sbox(hall, 'velvet', x, .25, z, .72, .5, .72); box(hall, 'velvet', x - .32, .72, z, .12, .8, .72); box(hall, 'wood', x - .32, .25, z, .1, .5, .74);
      if (TABLE) placeTable(x + 1.0, z, .56, .95, .75); else { sbox(hall, 'wood', x + 1.0, .3, z, .45, .6, .45); box(hall, 'lamp', x + 1.0, .64, z, .08, .08, .08); }
    }
    const rc = new THREE.Mesh(new THREE.PlaneGeometry(2.4 * K, 1.6), new THREE.MeshBasicMaterial({ map: REAR.t, fog: false })); rc.position.set(X0 + CAR_L + .15, 1.2, 0); rc.rotation.y = -Math.PI / 2; scene.add(rc);
  }
}
function buildGangway(i) {
  const x0 = CARS[i].X0 + CAR_L, x1 = x0 + GAP, id = 'gw' + i, r = room(id, `Passaggio ${i + 1}-${i + 2}`, 'gangway', { x0, x1, z0: ZD - .6, z1: ZD + .6 });
  box(r, 'steel', (x0 + x1) / 2, -.05, ZD, GAP + .1, .1, 1.2); box(r, 'rubber', (x0 + x1) / 2, H + .05, ZD, GAP + .1, .1, 1.3);
  for (const s of [-1, 1]) { box(r, 'rubber', (x0 + x1) / 2, H / 2, ZD + s * .62, GAP + .1, H, .05); solid(x0, x1, ZD + s * .62 - .03, ZD + s * .62 + .03); }
  lamp(r, (x0 + x1) / 2, H - .08, ZD, 1.8, 3.5);
}
CARS.forEach(c => c.type === 'sleeper' ? buildSleeper(c) : buildHall(c));
for (let i = 0; i < CARS.length - 1; i++) buildGangway(i);
finishGeometry();

/* le stanze fisse del menu: ordine di presentazione */
const ROOM_ORDER = Object.keys(ROOMS);
const ROOM_AT = Object.values(ROOMS).flatMap(r => r.boxes.map(b => ({ r, b }))).sort((a, b) => (a.b.x1 - a.b.x0) * (a.b.z1 - a.b.z0) - (b.b.x1 - b.b.x0) * (b.b.z1 - b.b.z0));
const roomAt = (x, z) => { for (const o of ROOM_AT) { const b = o.b; if (x >= b.x0 && x <= b.x1 && z >= b.z0 && z <= b.z1) return o.r; } return null; };
CARS.forEach(c => { c.cabins = cabinInfo.filter(k => k.car === c.i); });

/* ===================== luci: un gruppo di luci puntiformi che segue il giocatore ===================== */
const hemi = new THREE.HemisphereLight(0xc8d0ff, 0x4a3426, G.amb); scene.add(hemi);
const POOL = Array.from({ length: LIGHT ? 6 : 12 }, () => { const l = new THREE.PointLight(0xffe0b0, 0, 6, 2); scene.add(l); return l; });
const warm = new THREE.Color(1, .72, .46), neutral = new THREE.Color(1, .88, .7), cool = new THREE.Color(.62, .78, 1), tmpC = new THREE.Color();
const tintColor = (t, out) => out.copy(neutral).lerp(t >= 0 ? warm : cool, Math.abs(t));
function applyRoom(id) {
  const r = ROOMS[id];
  for (const [k, m] of RM) { if (m.userData.room !== id) continue; if (m.userData.key === 'lamp') { tintColor(r.tint, m.color).multiplyScalar(.2 + .8 * clamp(r.lamp, 0, 1.4)); } else m.color.copy(m.userData.base).multiplyScalar(r.amb); }
}
function applyGlobals() {
  hemi.intensity = G.amb; renderer.toneMappingExposure = G.exposure; scene.fog.density = G.fog; camera.fov = G.fov; camera.updateProjectionMatrix();
  WINDOWS.forEach(w => w.material.color.setScalar(G.sceneryBright)); SFX.setSpeed(clamp(G.speed / 90, .3, 1.8));
}
function updatePool() {
  const c = P;
  const dx = Math.cos(c.yaw), dz = Math.sin(c.yaw), px = c.x + dx * 1.8, pz = c.z + dz * 1.8;
  const order = LAMPS.map((l, i) => ({ i, d: (l.x - px) ** 2 + (l.z - pz) ** 2 + (l.y - c.eyeY) ** 2 * .3 })).sort((a, b) => a.d - b.d);
  POOL.forEach((pl, k) => {
    const o = order[k]; if (!o) { pl.intensity = 0; return; } const l = LAMPS[o.i], r = ROOMS[l.rid];
    pl.position.set(l.x, l.y - .05, l.z); tintColor(r.tint, pl.color); pl.intensity = l.base * r.lamp * G.lampGain; pl.distance = l.dist; pl.decay = 2;
  });
}

/* ===================== giocatore ===================== */
const P = { x: CARS[0].X0 + 8, z: 0, yaw: 0, pitch: 0, eyeY: G.eye, vx: 0, vz: 0, step: 0, locked: false, top: false };
const SPAWN = { x: P.x, z: P.z, yaw: 0 };
const keys = {};
const RAD = .2;
function blocked(x, z) {
  if (G.noclip) return false;
  for (const s of SOLIDS) if (x + RAD > s.x0 && x - RAD < s.x1 && z + RAD > s.z0 && z - RAD < s.z1) return true;
  for (const d of DOORS) if (d.open < .85) { const s = doorSolid(d); if (x + RAD > s.x0 && x - RAD < s.x1 && z + RAD > s.z0 && z - RAD < s.z1) return true; }
  return false;
}
function updatePlayer(dt) {
  const K = P.seat ? { ArrowLeft: keys.ArrowLeft, ArrowRight: keys.ArrowRight, ArrowUp: keys.ArrowUp, ArrowDown: keys.ArrowDown } : keys;   /* da seduto non si cammina */
  const f = (K.KeyW ? 1 : 0) - (K.KeyS ? 1 : 0), s = (K.KeyD ? 1 : 0) - (K.KeyA ? 1 : 0);
  if (K.ArrowLeft) P.yaw -= 1.8 * dt; if (K.ArrowRight) P.yaw += 1.8 * dt; if (K.ArrowUp) P.pitch = clamp(P.pitch + 1.2 * dt, -1.4, 1.4); if (K.ArrowDown) P.pitch = clamp(P.pitch - 1.2 * dt, -1.4, 1.4);
  const sp = (K.ShiftLeft || K.ShiftRight || P.move?.run ? G.run : G.walk), fx = Math.cos(P.yaw), fz = Math.sin(P.yaw), rx = -fz, rz = fx;
  let mx = fx * (K.KeyW ? 1 : 0) - fx * (K.KeyS ? 1 : 0) + rx * s, mz = fz * (K.KeyW ? 1 : 0) - fz * (K.KeyS ? 1 : 0) + rz * s; const l = Math.hypot(mx, mz) || 1; mx = mx / l * sp * (f || s ? 1 : 0); mz = mz / l * sp * (f || s ? 1 : 0);
  if (P.move && !P.seat) { mx = (fx * P.move.y + rx * P.move.x) * sp; mz = (fz * P.move.y + rz * P.move.x) * sp; }   /* levetta del visore (vr.js) */
  const tx = P.x + mx * dt, tz = P.z + mz * dt;
  if (!blocked(tx, P.z)) P.x = tx; if (!blocked(P.x, tz)) P.z = tz;
  P.x = clamp(P.x, .3, TRAIN_L - .3); P.z = clamp(P.z, -6, 6);
  const moving = Math.hypot(mx, mz) > .1; if (moving) { P.step += dt * (sp > 2 ? 2.4 : 1.7) * 1.0; if (P.step > 1) { P.step = 0; SFX.ui.step(); } }
  P.eyeY = lerp(P.eyeY, G.eye + (moving ? Math.sin(performance.now() * (sp > 2 ? .016 : .011)) * .012 : 0), .2);
  if (P.seat) { P.x = lerp(P.x, P.seat.px, .15); P.z = lerp(P.z, P.seat.pz, .15); P.eyeY = lerp(P.eyeY, P.seat.eye, .12); }   /* da seduto: la testa va sul cuscino, la visuale resta libera */
  /* porte automatiche */
  for (const d of DOORS) {
    const near = d.axis === 'x' ? Math.abs(P.x - d.cx) < d.w / 2 + .9 && Math.abs(P.z - d.cz) < 1.25 : Math.abs(P.z - d.cz) < d.w / 2 + .9 && Math.abs(P.x - d.cx) < 1.25;
    const nt = G.autodoor ? (near ? 1 : 0) : (near && keys.KeyE ? 1 : d.target); if (nt !== d.target) { d.target = nt; if (nt && Math.hypot(P.x - d.cx, P.z - d.cz) < 4) SFX.ui.door(); }
    d.open += (d.target - d.open) * (1 - Math.exp(-dt * 6)); const sh = d.open * (d.w - .04) * (d.axis === 'x' ? 1 : -1);
    d.m.position.set(d.axis === 'x' ? d.cx + sh : d.cx, 1.025, d.axis === 'x' ? d.cz : d.cz + sh); d.m.visible = d.open < .98;
  }
}

/* ===================== mappa (minimappa e mappa grande) ===================== */
const mapC = $('map'), mapX = mapC.getContext('2d');
function drawMap() {
  if (!G.minimap) { mapC.classList.add('hidden'); return; } mapC.classList.remove('hidden');
  const big = mapC.classList.contains('big'), k = big ? 2 : 1, cw = 560 * k, ch = 150 * k; if (mapC.width !== cw) { mapC.width = cw; mapC.height = ch; mapC.style.width = big ? 'min(96vw,1120px)' : ''; mapC.style.height = big ? 'auto' : ''; }
  const c = mapX; c.clearRect(0, 0, cw, ch); c.textBaseline = 'middle';
  const sc = (cw - 20 * k) / TRAIN_L, cur = CARS.find(cr => P.x >= cr.X0 - .01 && P.x <= cr.X0 + CAR_L + GAP) || CARS[0], cr = roomAt(P.x, P.z);
  CARS.forEach(car => { c.fillStyle = car === cur ? '#6a4fa0' : '#3a3050'; c.fillRect(10 * k + car.X0 * sc, 8 * k, CAR_L * sc, 18 * k); c.fillStyle = '#ecdfc4'; c.font = `${9 * k}px Georgia`; c.textAlign = 'center'; c.fillText(car.name, 10 * k + (car.X0 + CAR_L / 2) * sc, 17 * k); });
  c.fillStyle = '#ffd978'; c.beginPath(); c.arc(10 * k + P.x * sc, 32 * k, 3 * k, 0, 7); c.fill();
  const zs = (cw - 20 * k) / CAR_L, oy = 52 * k, ox = 10 * k - cur.X0 * zs; /* pianta della carrozza corrente */
  c.fillStyle = '#17121f'; c.fillRect(10 * k, oy, CAR_L * zs, W * zs); c.strokeStyle = '#8a6a2e'; c.lineWidth = k; c.strokeRect(10 * k, oy, CAR_L * zs, W * zs);
  const Z = z => oy + (z - ZOUT) * zs, Xs = x => ox + x * zs;
  if (cur.type === 'sleeper') {
    c.strokeStyle = '#8a6a2e'; c.beginPath(); c.moveTo(Xs(cur.X0), Z(ZC)); c.lineTo(Xs(cur.X0 + CAR_L), Z(ZC)); c.stroke();
    c.fillStyle = 'rgba(120,100,60,.18)'; c.fillRect(Xs(cur.X0), Z(ZC1), CAR_L * zs, CORR * zs);
    cur.cabins.forEach(cb => { c.beginPath(); c.moveTo(Xs(cb.x0), Z(ZOUT)); c.lineTo(Xs(cb.x0), Z(ZC)); c.stroke(); if (cr && cr.id === 'cab' + cb.n) { c.fillStyle = 'rgba(185,156,240,.3)'; c.fillRect(Xs(cb.x0), Z(ZOUT), CAB_W * zs, CABD * zs); } c.fillStyle = '#ffd978'; c.font = `bold ${20 * k}px Georgia`; c.textAlign = 'center'; c.fillText(String(cb.n), Xs((cb.x0 + cb.x1) / 2), Z(ZOUT) + CABD * zs * .5); c.fillStyle = '#c8a24e'; c.fillRect(Xs(cb.xd) - .38 * zs, Z(ZC) - k, .76 * zs, 3 * k); });
    c.fillStyle = '#8a8f9c'; c.font = `${10 * k}px Georgia`; c.fillText('WC', Xs(cur.X0 + .75), Z(ZOUT) + CABD * zs * .5); c.fillText('serv.', Xs(cur.X0 + 2.35), Z(ZOUT) + CABD * zs * .5);
  } else { c.fillStyle = '#ecdfc4'; c.font = `${14 * k}px Georgia`; c.textAlign = 'center'; c.fillText(cur.name, 10 * k + CAR_L * zs / 2, oy + W * zs / 2); }
  const px = Xs(P.x), pz = Z(P.z); c.fillStyle = '#ffd978'; c.beginPath(); c.arc(px, pz, 4 * k, 0, 7); c.fill(); c.strokeStyle = '#ffd978'; c.lineWidth = 2 * k; c.beginPath(); c.moveTo(px, pz); c.lineTo(px + Math.cos(P.yaw) * 14 * k, pz + Math.sin(P.yaw) * 14 * k); c.stroke();
  $('loc').innerHTML = (cr ? cr.name : 'Fuori') + `<small>${cur.name.toUpperCase()} · x ${P.x.toFixed(1)} m</small>`; P.room = cr;
}

/* ===================== menu di regia ===================== */
const dir = $('dir'), SAVE_KEY = 'vcg_map_v1';
const SCHEMA = [
  ['Luce', [['amb', 'Luce ambiente base', 0, 1.5, .01], ['exposure', 'Esposizione', .4, 2.2, .01], ['lampGain', 'Guadagno lampade (tutte)', 0, 3, .01], ['fog', 'Nebbia', 0, .12, .002]]],
  ['Fuori dal finestrino', [['sceneryBright', 'Luminosità paesaggio', 0, 2, .01], ['tod', 'Notte ↔ tramonto', 0, 1, .01], ['speed', 'Velocità treno (km/h)', 0, 160, 1]]],
  ['Giocatore', [['fov', 'Campo visivo (FOV)', 50, 100, 1], ['eye', 'Altezza occhi (m)', 1.3, 1.95, .01], ['walk', 'Velocità cammino (m/s)', .5, 3, .05], ['run', 'Velocità corsa (m/s)', 1, 6, .05], ['sens', 'Sensibilità mouse', .3, 3, .05], ['topH', 'Altezza vista dall\'alto', 6, 40, 1]]]
];
function toast(t) { const e = $('toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove('on'), 2200); }
function slider(label, min, max, step, val, cb) { const row = document.createElement('div'); row.className = 'row'; const id = 's' + Math.random().toString(36).slice(2, 7); row.innerHTML = `<label for="${id}">${label}</label><input id="${id}" type="range" min="${min}" max="${max}" step="${step}" value="${val}"><output>${(+val).toFixed(step < .1 ? 2 : step < 1 ? 2 : 0)}</output>`; const inp = row.querySelector('input'), out = row.querySelector('output'); inp.oninput = () => { out.textContent = (+inp.value).toFixed(step < .1 ? 2 : step < 1 ? 2 : 0); cb(+inp.value); }; row.set = v => { inp.value = v; out.textContent = (+v).toFixed(step < .1 ? 2 : step < 1 ? 2 : 0); }; return row; }
const mixRows = {};
function buildDir() {
  dir.innerHTML = '<h2>REGIA</h2><div class="note">Tab apre/chiude. Qui regoli luci e parametri; "Copia parametri" mi dice i valori giusti.</div>';
  const tp = document.createElement('div'); tp.innerHTML = '<h3>Vai a…</h3><div class="btns"><select id="tpsel"></select><button id="tpgo">VAI</button><button id="tpstart">INIZIO</button></div>'; dir.appendChild(tp);
  const sel = tp.querySelector('#tpsel'); ROOM_ORDER.forEach(id => { const o = document.createElement('option'); o.value = id; o.textContent = ROOMS[id].name; sel.appendChild(o); });
  tp.querySelector('#tpgo').onclick = () => teleport(sel.value); tp.querySelector('#tpstart').onclick = () => { P.x = SPAWN.x; P.z = SPAWN.z; P.yaw = SPAWN.yaw; };
  const cur = document.createElement('div'); cur.innerHTML = '<h3>Stanza in cui sei</h3><div id="curname" style="color:#f1d9a0;margin-bottom:4px"></div>'; dir.appendChild(cur);
  const cs = { lamp: slider('Lampade', 0, 3, .01, 1, v => setRoom(P.room, 'lamp', v)), amb: slider('Ambiente / superfici', 0, 2, .01, 1, v => setRoom(P.room, 'amb', v)), tint: slider('Tinta (freddo↔caldo)', -1, 1, .01, 0, v => setRoom(P.room, 'tint', v)) };
  Object.values(cs).forEach(r => cur.appendChild(r)); dir.curSliders = cs;
  const bt = document.createElement('div'); bt.className = 'btns'; bt.innerHTML = '<button id="allcab">Copia valori su tutte le cabine</button><button id="alltrain">…su tutto il treno</button>'; cur.appendChild(bt);
  bt.querySelector('#allcab').onclick = () => { if (!P.room) return; for (const r of Object.values(ROOMS)) if (r.kind === 'cabin') { r.lamp = P.room.lamp; r.amb = P.room.amb; r.tint = P.room.tint; applyRoom(r.id); } syncMix(); toast('Valori copiati su tutte le cabine'); };
  bt.querySelector('#alltrain').onclick = () => { if (!P.room) return; for (const r of Object.values(ROOMS)) { r.lamp = P.room.lamp; r.amb = P.room.amb; r.tint = P.room.tint; applyRoom(r.id); } syncMix(); toast('Valori copiati su tutto il treno'); };
  SCHEMA.forEach(([title, items]) => { const h = document.createElement('h3'); h.textContent = title; dir.appendChild(h); items.forEach(([k, l, mn, mx, st]) => { const r = slider(l, mn, mx, st, G[k], v => { G[k] = v; applyGlobals(); }); r.dataset.k = k; dir.appendChild(r); mixRows['g_' + k] = r; }); });
  const ch = document.createElement('div'); ch.innerHTML = '<h3>Opzioni</h3>'; dir.appendChild(ch);
  [['noclip', 'Attraversa le pareti (modalità fantasma)'], ['autodoor', 'Porte automatiche'], ['labels', 'Numeri e nomi visibili dall\'alto'], ['minimap', 'Mostra la mappa in basso a sinistra']].forEach(([k, l]) => { const d = document.createElement('label'); d.className = 'chk'; d.innerHTML = `<input type="checkbox" ${G[k] ? 'checked' : ''}> ${l}`; d.querySelector('input').onchange = e => { G[k] = e.target.checked; }; ch.appendChild(d); });
  const mx = document.createElement('div'); mx.innerHTML = '<h3>Mixer: luci di tutte le stanze</h3><div class="note">Clic sul nome per andarci. Prima colonna = lampade, seconda = ambiente.</div><table class="mix"></table>'; dir.appendChild(mx);
  const tb = mx.querySelector('table'); ROOM_ORDER.forEach(id => { const r = ROOMS[id], tr = document.createElement('tr'); tr.innerHTML = `<td>${r.name.replace('Carrozza ', 'Car. ').replace(' · Carrozza', ' ·')}</td><td><input type="range" min="0" max="3" step=".01" value="${r.lamp}" title="lampade"></td><td><input type="range" min="0" max="2" step=".01" value="${r.amb}" title="ambiente"></td>`; const [a, b] = tr.querySelectorAll('input'); a.oninput = () => { r.lamp = +a.value; applyRoom(id); }; b.oninput = () => { r.amb = +b.value; applyRoom(id); }; tr.firstChild.onclick = () => teleport(id); tb.appendChild(tr); mixRows[id] = { tr, a, b }; });
  const sv = document.createElement('div'); sv.innerHTML = '<h3>Salva</h3><div class="btns"><button id="svb">Salva nel browser</button><button id="cpy">Copia parametri</button><button id="rst">Ripristina tutto</button></div><textarea id="jt" readonly placeholder="Qui compaiono i parametri da incollarmi"></textarea>'; dir.appendChild(sv);
  sv.querySelector('#svb').onclick = () => { saveSettings(); toast('Salvato nel browser'); };
  sv.querySelector('#cpy').onclick = () => { const j = JSON.stringify(exportSettings()); sv.querySelector('#jt').value = j; navigator.clipboard?.writeText(j).then(() => toast('Parametri copiati'), () => toast('Seleziona e copia il testo')); sv.querySelector('#jt').select(); };
  sv.querySelector('#rst').onclick = () => { Object.assign(G, G0); for (const r of Object.values(ROOMS)) { r.lamp = r.amb = 1; r.tint = 0; applyRoom(r.id); } applyGlobals(); buildDir(); localStorage.removeItem(SAVE_KEY); toast('Ripristinato'); };
}
function setRoom(r, k, v) { if (!r) return; r[k] = v; applyRoom(r.id); syncMix(); }
function syncMix() { for (const id of ROOM_ORDER) { const m = mixRows[id]; if (m) { m.a.value = ROOMS[id].lamp; m.b.value = ROOMS[id].amb; } } }
function exportSettings() { return { G: Object.assign({}, G), rooms: Object.fromEntries(Object.values(ROOMS).map(r => [r.id, { lamp: +r.lamp.toFixed(2), amb: +r.amb.toFixed(2), tint: +r.tint.toFixed(2) }])) }; }
function saveSettings() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(exportSettings())); } catch (e) { } }
function loadSettings() { try { const s = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'); if (!s) return; Object.assign(G, s.G); for (const [id, v] of Object.entries(s.rooms || {})) if (ROOMS[id]) Object.assign(ROOMS[id], v); } catch (e) { } }
function teleport(id) {
  P.seat = null;
  const r = ROOMS[id]; if (!r || !r.boxes.length) return; const b = r.boxes[0];
  P.x = (b.x0 + b.x1) / 2; P.z = (b.z0 + b.z1) / 2; if (r.kind === 'cabin') { P.x = b.x0 + 2.0; P.z = (b.z0 + b.z1) / 2 + .1; P.yaw = Math.PI / 2 * 0; } P.pitch = 0; toast(r.name);
}
let dirOpen = false;
function toggleDir(v) {
  dirOpen = v ?? !dirOpen; dir.classList.toggle('hidden', !dirOpen); if (dirOpen) { document.exitPointerLock?.(); buildDirIfNeeded(); }
}
function buildDirIfNeeded() { if (!dir.dataset.built) { buildDir(); dir.dataset.built = 1; } }

/* ===================== input ===================== */
let started = false;
function lock() { try { const p = canvas.requestPointerLock?.(); if (p && p.catch) p.catch(() => { }); } catch (e) { } }
function startNow(noLock) {
  if (started) return; started = true; $('start').classList.add('hidden'); ['hud', 'cross', 'hint'].forEach(i => $(i).classList.remove('hidden'));
  SFX.init(); SFX.startAmbient(); SFX.drone(.03); if (noLock !== true) lock();
}
$('start').onclick = () => startNow();
$('dirbtn').onclick = () => toggleDir();
canvas.addEventListener('click', () => { if (started && !P.locked && !duel.active) lock(); });
document.addEventListener('pointerlockchange', () => { P.locked = document.pointerLockElement === canvas; });
let drag = false;
canvas.addEventListener('pointerdown', e => { drag = true; });
window.addEventListener('pointerup', () => { drag = false; });
window.addEventListener('mousemove', e => { if (!started || !(P.locked || drag)) return; P.yaw += e.movementX * .0022 * G.sens; P.pitch = clamp(P.pitch - e.movementY * .0022 * G.sens, -1.45, 1.45); });
window.addEventListener('keydown', e => {
  if (['INPUT', 'SELECT', 'TEXTAREA', 'BUTTON'].includes(e.target.tagName) && e.code !== 'Tab') return;
  if (e.code === 'Tab') { e.preventDefault(); return; }
  if (duel.active) return;
  keys[e.code] = true; if (e.code.startsWith('Arrow') || e.code === 'Space') e.preventDefault();
  if (!started) return;
  if (e.code === 'KeyE' && !e.repeat && !P.top) toggleSit();
  if (e.code === 'KeyM') { mapC.classList.toggle('big'); }
  if (e.code === 'KeyF' && !e.repeat) send({ t: 'challenge' });
  if (e.code === 'KeyR') { P.seat = null; P.x = SPAWN.x; P.z = SPAWN.z; P.yaw = SPAWN.yaw; P.pitch = 0; }
});
/* ===================== sedersi (E) ===================== */
const sitHint = document.createElement('div'); sitHint.style.cssText = 'position:fixed;left:50%;bottom:22vh;transform:translateX(-50%);z-index:4;background:rgba(8,6,14,.8);border:1px solid #c8a24e;border-radius:6px;padding:7px 16px;color:#f3e6c4;font:15px Georgia,serif;opacity:0;transition:opacity .25s;pointer-events:none;text-shadow:0 1px 3px #000'; document.body.appendChild(sitHint);
function seatNear() { let b = null, bd = 1.25; for (const s of SEATS) { if (SEATS.indexOf(s) === peerSeat) continue; const d = Math.hypot(P.x - s.x, P.z - s.z); if (d < bd) { bd = d; b = s; } } return b; }
function toggleSit() {
  if (P.seat) {                                                                      /* alzarsi: primo punto libero davanti, dietro o di lato */
    const s = P.seat, fx = Math.sin(s.ry), fz = Math.cos(s.ry), lx = Math.cos(s.ry), lz = -Math.sin(s.ry);
    /* un punto vale solo se libero E raggiungibile in linea retta dal sedile senza attraversare muri (prima si finiva nel bagno oltre la parete) */
    const reach = (x, z, d) => { for (let k = .62; k <= d + .001; k += .06) if (blocked(s.x + (x - s.x) * k / d, s.z + (z - s.z) * k / d)) return false; return true; };
    let done = false;
    for (const d of [.8, .95, 1.1]) {
      for (const [dx, dz] of [[fx, fz], [lx, lz], [-lx, -lz], [-fx, -fz]]) { const x = s.x + dx * d, z = s.z + dz * d; if (reach(x, z, d)) { P.x = x; P.z = z; done = true; break; } }
      if (done) break;
    }
    if (!done && s.from && !blocked(s.from.x, s.from.z)) { P.x = s.from.x; P.z = s.from.z; }   /* altrimenti torna dov'eri prima di sederti */
    P.seat = null; return;
  }
  const s = seatNear(); if (!s) return;
  const fx = Math.sin(s.ry), fz = Math.cos(s.ry); P.seat = { ...s, px: s.x - fx * .08, pz: s.z - fz * .08, from: { x: P.x, z: P.z } };
  P.yaw = Math.atan2(fz, fx); P.pitch = -.08;                                          /* ti siedi rivolto come la poltrona; poi il mouse guarda dove vuoi */
}
function updateSitHint() {
  const show = started && !P.top && !dirOpen && (P.seat || seatNear());
  sitHint.textContent = P.seat ? 'Premi E per alzarti' : 'Premi E per sederti'; sitHint.style.opacity = show ? 1 : 0;
}
window.addEventListener('keyup', e => { keys[e.code] = false; });
window.addEventListener('wheel', e => { if (P.top) G.topH = clamp(G.topH + e.deltaY * .02, 5, 45); }, { passive: true });
function resize() { if (renderer.xr.isPresenting) return; renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); }
window.addEventListener('resize', resize); resize();

/* ===================== marcatore del giocatore (vista dall'alto) ===================== */
const marker = new THREE.Mesh(new THREE.ConeGeometry(.28, .7, 12), new THREE.MeshBasicMaterial({ color: 0xffd978, depthTest: false })); marker.renderOrder = 40; marker.visible = false; scene.add(marker);

/* ===================== ciclo ===================== */
for (const id of ROOM_ORDER) applyRoom(id); applyGlobals();
let last = performance.now(), fpsT = 0, frameN = 0;
function tick() {
  if (paused) { last = performance.now(); return; }
  const now = performance.now(), dt = Math.min((now - last) / 1000, .1); last = now;
  const spd = G.speed / 90; winT += dt * (G.speed > 0 ? 1 : 0); frameN++;
  if (!LIGHT) { drawScenery(0, spd); drawScenery(1, spd); drawRear(spd); }
  else if (frameN % 3 < 2) drawScenery(frameN % 3, spd); else if (P.x > CARS[4].X0 - 10) drawRear(spd);   /* visore da solo: un paesaggio per fotogramma */
  if (vr.on) vr.before(dt);
  if (started) updatePlayer(dt);
  if (vr.on) vr.after(dt);
  labelsVisible();
  if (vr.on) marker.visible = false;                                                   /* in VR la camera segue la testa vera */
  else if (P.top) {
    camera.up.set(0, 0, -1); camera.position.set(P.x, G.topH, P.z + .001); camera.lookAt(P.x, 0, P.z); marker.visible = true; marker.position.set(P.x, 2.2, P.z); marker.rotation.set(0, 0, 0); marker.rotation.z = -Math.PI / 2; marker.rotation.y = -P.yaw;
    marker.rotation.set(0, -P.yaw, -Math.PI / 2, 'YXZ');
  } else {
    camera.up.set(0, 1, 0); marker.visible = false; camera.position.set(P.x, P.eyeY, P.z); camera.rotation.set(P.pitch, -P.yaw - Math.PI / 2, 0, 'YXZ');
  }
  updatePeer(dt); updateSitHint(); updatePool(); if (vr.on) vrTable.frame(); if (duel.active) duel.frame(dt); else if (!vr.on) drawMap();
  if (dirOpen && dir.curSliders) { const r = P.room; $('curname') && ($('curname').textContent = r ? r.name : '—'); if (r && dir.lastRoom !== r.id) { dir.lastRoom = r.id; dir.curSliders.lamp.set(r.lamp); dir.curSliders.amb.set(r.amb); dir.curSliders.tint.set(r.tint); for (const id of ROOM_ORDER) mixRows[id]?.tr.classList.toggle('cur', id === r.id); } }
  renderer.render(scene, camera);
}
function labelsVisible() { const v = P.top && G.labels; LABELS.forEach(l => l.visible = v); }
buildDirIfNeeded();
/* ===================== lobby: l'amico e il dialogo con la pagina del gioco ===================== */
const duel = createDuel({ scene, camera, canvas, send: m => send(m) });
let paused = false, peerSeat = -1, peer = null, mySeat = -1;
const send = m => { if (window.parent !== window) window.parent.postMessage(Object.assign({ treno: 1 }, m), '*'); };
function mkAvatar() {
  const g = new THREE.Group(), suit = new THREE.MeshStandardMaterial({ color: 0x8e1f3a, roughness: .7 }), skin = new THREE.MeshStandardMaterial({ color: 0xd9ab86, roughness: .8 });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(.17, .24, .75, 16), suit); body.position.y = -.55;
  const head = new THREE.Mesh(new THREE.SphereGeometry(.15, 20, 16), skin); head.position.y = 0;
  const nose = new THREE.Mesh(new THREE.SphereGeometry(.035, 8, 8), skin); nose.position.set(.15, -.01, 0);
  const eyes = new THREE.MeshBasicMaterial({ color: 0x111111 });
  for (const z of [-.055, .055]) { const e = new THREE.Mesh(new THREE.SphereGeometry(.018, 8, 8), eyes); e.position.set(.138, .035, z); g.add(e); }
  const legs = new THREE.Mesh(new THREE.CylinderGeometry(.19, .14, .72, 12), new THREE.MeshStandardMaterial({ color: 0x1d1a24, roughness: .8 })); legs.position.y = -1.28;
  g.add(body, head, nose, legs); g.userData.legs = legs; g.visible = false; scene.add(g); return g;
}
const avatar = mkAvatar(); let nameSprite = null, nameText = null;
function setName(n) {
  if (n === nameText) return; nameText = n; if (nameSprite) avatar.remove(nameSprite);
  const t = tex(256, 64, (c, w, h) => { c.font = 'bold 34px Georgia,serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 6; c.strokeStyle = '#000'; c.strokeText(n, w / 2, h / 2); c.fillStyle = '#ffe9a8'; c.fillText(n, w / 2, h / 2); }); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  nameSprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true })); nameSprite.scale.set(.8, .2, 1); nameSprite.position.y = .34; avatar.add(nameSprite);
}
function updatePeer(dt) {
  if (!peer) { avatar.visible = false; return; }
  const seat = peerSeat >= 0 ? SEATS[peerSeat] : null;
  const tx = seat ? seat.x - Math.sin(seat.ry) * .08 : peer.x, tz = seat ? seat.z - Math.cos(seat.ry) * .08 : peer.z, ty = seat ? seat.eye : G.eye - .05;
  const k = avatar.visible ? 1 - Math.exp(-dt * 8) : 1;
  avatar.position.set(lerp(avatar.position.x, tx, k), lerp(avatar.position.y, ty, k), lerp(avatar.position.z, tz, k));
  avatar.rotation.y = -(seat ? Math.atan2(Math.cos(seat.ry), Math.sin(seat.ry)) : peer.yaw); avatar.userData.legs.visible = !seat; avatar.visible = true;
}
/* mentre si gioca la mappa, il mirino e i suggerimenti spariscono */
function duelHud(on) {
  document.body.classList.toggle('duel', on); sitHint.classList.toggle('hidden', on); if (on) { document.exitPointerLock?.(); for (const k in keys) keys[k] = false; }
}
function showDuel(v) {
  if (!duel.active) {
    if (!started) startNow();
    if (!P.seat) {                                                                   /* rientro a partita in corso: ci si rimette al proprio posto */
      const s = SEATS[mySeat] || SEATS.find((q, i) => q.cab && i !== peerSeat); if (!s) return;
      P.seat = { ...s, px: s.x - Math.sin(s.ry) * .08, pz: s.z - Math.cos(s.ry) * .08 }; P.x = P.seat.px; P.z = P.seat.pz; P.yaw = Math.atan2(Math.cos(s.ry), Math.sin(s.ry)); P.pitch = -.08;
    }
    mySeat = SEATS.findIndex(q => q.x === P.seat.x && q.z === P.seat.z); duelHud(true); vr.face();
  }
  duel.show(v, P.seat);
}
const myState = () => ({ x: +P.x.toFixed(2), z: +P.z.toFixed(2), yaw: +P.yaw.toFixed(2), seat: P.seat ? SEATS.findIndex(q => q.x === P.seat.x && q.z === P.seat.z) : -1, cab: P.seat && P.seat.cab || 0 });
setInterval(() => { if (started && !paused) send({ t: 'state', s: myState() }); }, 150);
window.addEventListener('message', e => {
  const m = e.data; if (e.source !== window.parent || !m || !m.treno) return;
  if (m.t === 'peer') { if (!m.s && duel.active) return; peer = m.s; peerSeat = m.s ? m.s.seat : -1; if (m.s) setName(m.name || 'Amico'); }
  if (m.t === 'pause') { paused = !!m.v; for (const k in keys) keys[k] = false; if (started) SFX.setMuted(paused); if (paused) { document.exitPointerLock?.(); vr.exit(); } else resize(); }
  if (m.t === 'duel') showDuel(m.v);
  if (m.t === 'noduel' && duel.active) { duel.hide(); duelHud(false); vr.face(); }
  if (m.t === 'ui') vrTable.ui(m.u);                                                   /* testi e tasti della pagina, per i pannelli in VR */
  if (m.t === 'ev') duel.event(m.e);
  if (m.t === 'spawn') { P.x = SPAWN.x + (m.side ? 1.2 : 0); P.z = SPAWN.z; }
});
/* ===================== visore (vr.js) ===================== */
const vr = createVR({
  renderer, scene, camera, P, G, CARS, CAR_L, GAP, SOLIDS, DOORS, doorSolid, blocked, seatNear, toggleSit, keep: [avatar, marker, ...LABELS, ...DOORS.map(d => d.m)], playing: () => duel.active,
  onStart() { duel.setVR(true); vrTable.start(); toggleDir(false); document.exitPointerLock?.(); for (const k in keys) keys[k] = false; },
  onEnd() { vrTable.stop(); duel.setVR(false); setTimeout(() => { resize(); applyGlobals(); }, 0); }                    /* dopo che three ha chiuso la sessione */
});
const vrTable = createVRTable({ renderer, scene, rig: vr.rig, duel, P, send }); vr.keep(duel.root, vrTable.root, vrTable.dot);
const vrBtn = $('vrbtn'), vrCheck = () => vr.supported().then(ok => vrBtn.classList.toggle('hidden', !ok));
vrBtn.onclick = () => { startNow(true); vrBtn.blur(); vr.enter().catch(e => { console.warn('VR', e); toast('Il visore non risponde: ' + e.message); }); };
vrCheck(); navigator.xr?.addEventListener?.('devicechange', vrCheck);                 /* visore collegato al PC dopo aver aperto la pagina */
document.getElementById('load').remove();
send({ t: 'ready' });
window.__map = { SEATS, toggleSit, keys, blocked, updatePlayer, P, G, ROOMS, CARS, SOLIDS, DOORS, LAMPS, scene, camera, renderer, teleport, toggleDir, startNow, vr, duel, vrTable };
renderer.setAnimationLoop(tick);
