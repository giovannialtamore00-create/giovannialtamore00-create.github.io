/* Il treno in VR (WebXR, pensato per Meta Quest 3). treno.js resta padrone di P (posizione del corpo), porte e sedili;
   qui si muove il "rig", cioè la stanza reale del giocatore dentro il treno.
   Regola: quello che fa la testa vera si vede sempre 1:1; levette, sedili e teletrasporti spostano il rig. */
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

/* visore da solo (browser del Quest): modelli e luci leggeri. Col visore collegato al PC resta tutto pieno. ?light=1 per provarlo. */
export const LIGHT = /OculusBrowser|Quest/i.test(navigator.userAgent) || new URLSearchParams(location.search).has('light');

/* valori da bilanciare */
const SNAP = Math.PI / 6;        /* scatto di rotazione: 30 gradi */
const DEAD = .18;                /* zona morta della levetta */
const FADE = .16;                /* secondi per andare a nero quando ci si siede */
const STAND_MIN = 1.35;          /* testa vera più bassa di così = si gioca da seduti, si alza la vista all'altezza normale */
const DUEL_EYE = 1.45;           /* altezza degli occhi durante la partita: da 1,1 il tavolo si vede troppo di taglio */
const SEE_AHEAD = 9;            /* metri di carrozza vicina disegnati oltre quella in cui sei */

/* un modello con decine di pezzi diventa un pezzo per materiale, con materiali più economici */
export function lighten(root) {
  if (!LIGHT || !root) return root;
  root.updateMatrixWorld(true);
  const by = new Map(), out = new THREE.Group(), inv = root.matrixWorld.clone().invert();
  root.traverse(o => {
    if (!o.isMesh || Array.isArray(o.material)) return;
    const src = o.geometry, g = new THREE.BufferGeometry(), n = src.attributes.position.count;
    const copy = (a, size) => { const f = new Float32Array(n * size); for (let i = 0; i < n; i++) for (let k = 0; k < size; k++) f[i * size + k] = a ? a.getComponent(i, k) : 0; return new THREE.BufferAttribute(f, size); };
    if (!src.attributes.normal) src.computeVertexNormals();
    g.setAttribute('position', copy(src.attributes.position, 3)); g.setAttribute('normal', copy(src.attributes.normal, 3)); g.setAttribute('uv', copy(src.attributes.uv, 2));
    const idx = src.index ? Uint32Array.from(src.index.array) : Uint32Array.from({ length: n }, (_, i) => i);
    const m = new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld);
    if (m.determinant() < 0) for (let i = 0; i < idx.length; i += 3) { const t = idx[i]; idx[i] = idx[i + 1]; idx[i + 1] = t; }
    g.setIndex(new THREE.BufferAttribute(idx, 1)); g.applyMatrix4(m);
    if (!by.has(o.material)) by.set(o.material, []); by.get(o.material).push(g);
  });
  for (const [mat, list] of by) out.add(new THREE.Mesh(list.length > 1 ? mergeGeometries(list) : list[0], cheap(mat)));
  return out;
}
export function cheap(m) {
  if (!LIGHT || !m.isMeshStandardMaterial) return m;
  const n = new THREE.MeshLambertMaterial({ map: m.map, color: m.color, emissive: m.emissive, emissiveMap: m.emissiveMap, emissiveIntensity: m.emissiveIntensity, transparent: m.transparent, opacity: m.opacity, side: m.side, alphaTest: m.alphaTest, vertexColors: false });
  n.name = m.name; n.userData = m.userData; return n;
}

export function createVR(d) {
  const { renderer, scene, camera, P, G, CARS, CAR_L, GAP, SOLIDS, DOORS, doorSolid, blocked, seatNear, toggleSit, onStart, onEnd } = d;
  const rig = new THREE.Group(); scene.add(rig); rig.add(camera);
  const V = { on: false, rig };
  const hp = new THREE.Vector3(), hq = new THREE.Quaternion(), q = new THREE.Quaternion(), v = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
  let session = null, align = false, offY = 0, rec = { x: 0, z: 0, yaw: 0 }, turned = false, was = {}, pending = null, fade = 0, hintT = 0, walked = 0;

  /* ---------- schermo nero attorno agli occhi: sedersi e testa dentro un muro ---------- */
  const black = new THREE.Mesh(new THREE.SphereGeometry(.12, 12, 8), new THREE.MeshBasicMaterial({ color: 0, side: THREE.BackSide, transparent: true, opacity: 0, depthTest: false, depthWrite: false, fog: false }));
  black.renderOrder = 999; black.visible = false; black.frustumCulled = false; camera.add(black);

  /* ---------- mani: due impugnature semplici ---------- */
  for (let i = 0; i < 2; i++) {
    const g = renderer.xr.getControllerGrip(i), body = new THREE.MeshLambertMaterial({ color: 0x2a1426 }), gold = new THREE.MeshLambertMaterial({ color: 0xd9b64f });
    const h = new THREE.Mesh(new THREE.CapsuleGeometry(.016, .085, 4, 10), body); h.rotation.x = Math.PI / 2 - .5; h.position.set(0, -.005, .03);
    const top = new THREE.Mesh(new THREE.SphereGeometry(.024, 14, 10), body); top.scale.set(1, .6, 1.15); top.position.set(0, .012, -.022);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(.03, .0035, 8, 24), gold); ring.position.copy(top.position); ring.rotation.x = Math.PI / 2 - .3;
    g.add(h, top, ring); rig.add(g);
  }

  /* ---------- cartellino con i comandi ---------- */
  const hc = document.createElement('canvas'); hc.width = 768; hc.height = 192; const hx = hc.getContext('2d'), ht = new THREE.CanvasTexture(hc); ht.colorSpace = THREE.SRGBColorSpace;
  const hint = new THREE.Sprite(new THREE.SpriteMaterial({ map: ht, transparent: true, depthTest: false, fog: false, toneMapped: false })); hint.scale.set(.72, .18, 1); hint.renderOrder = 50; hint.visible = false; scene.add(hint);
  let hintText = '';
  function say(lines, x, y, z) {
    const t = lines.join('\n');
    if (t !== hintText) {
      hintText = t; hx.clearRect(0, 0, 768, 192); const h = 30 + lines.length * 52, y0 = (192 - h) / 2;
      hx.fillStyle = 'rgba(8,6,14,.86)'; hx.fillRect(4, y0, 760, h); hx.strokeStyle = '#c8a24e'; hx.lineWidth = 4; hx.strokeRect(6, y0 + 2, 756, h - 4);
      hx.fillStyle = '#f3e6c4'; hx.font = '36px Georgia,serif'; hx.textAlign = 'center'; hx.textBaseline = 'middle';
      lines.forEach((l, i) => hx.fillText(l, 384, y0 + 15 + 26 + i * 52, 730)); ht.needsUpdate = true;
    }
    hint.position.set(x, y, z); hint.visible = true;
  }

  /* ---------- posa della testa ---------- */
  const yawOf = quat => { v.set(0, 0, -1).applyQuaternion(quat); return Math.atan2(v.z, v.x); };
  function readHead() {
    const f = renderer.xr.getFrame(), sp = renderer.xr.getReferenceSpace(), p = f && sp && f.getViewerPose(sp); if (!p) return false;
    const t = p.transform; hp.set(t.position.x, t.position.y, t.position.z); hq.set(t.orientation.x, t.orientation.y, t.orientation.z, t.orientation.w); return true;
  }
  const headWorld = out => out.copy(hp).applyAxisAngle(UP, rig.rotation.y).add(rig.position);
  const turnRig = a => { headWorld(v); const x = v.x, z = v.z; rig.rotation.y += a; headWorld(v); rig.position.x += x - v.x; rig.position.z += z - v.z; };
  const headYaw = () => yawOf(q.setFromAxisAngle(UP, rig.rotation.y).multiply(hq));
  function doAlign() {                                                                /* testa sopra il corpo, sguardo dove guarda P */
    rig.rotation.y += headYaw() - P.yaw; headWorld(v); rig.position.x += P.x - v.x; rig.position.z += P.z - v.z;
    offY = P.seat ? (d.playing() ? DUEL_EYE : P.seat.eye) - hp.y : hp.y > STAND_MIN ? 0 : G.eye - hp.y; align = false; record();
  }
  function record() { rec.x = P.x; rec.z = P.z; rec.yaw = P.yaw; }

  /* la testa può sporgersi sopra i mobili, ma non guardare attraverso pareti e porte chiuse */
  const inside = (s, x, z, r) => x + r > s.x0 && x - r < s.x1 && z + r > s.z0 && z - r < s.z1;
  function headInWall() {
    headWorld(v); const dx = v.x - P.x, dz = v.z - P.z, n = Math.ceil(Math.hypot(dx, dz) / .04); if (n < 2) return false;
    for (let i = 1; i <= n; i++) {
      const x = P.x + dx * i / n, z = P.z + dz * i / n;
      for (const s of SOLIDS) if (Math.min(s.x1 - s.x0, s.z1 - s.z0) < .12 && inside(s, x, z, .06)) return true;
      for (const o of DOORS) if (o.open < .85 && inside(doorSolid(o), x, z, .06)) return true;
    }
    return false;
  }

  /* ---------- comandi ---------- */
  V.face = () => {                                                                    /* inizio e fine partita, tasto B al tavolo: di fronte al tavolo, all'altezza giusta */
    if (V.on) pending = () => { if (P.seat) { P.x = P.seat.px; P.z = P.seat.pz; P.yaw = Math.atan2(Math.cos(P.seat.ry), Math.sin(P.seat.ry)); } align = true; };
  };
  function sit() {
    if (pending || d.playing() || (!P.seat && !seatNear())) return;
    pending = () => { toggleSit(); if (P.seat) { P.x = P.seat.px; P.z = P.seat.pz; P.eyeY = P.seat.eye; hintT = 5; } else hintT = 0; align = true; };
  }
  function input() {
    P.move = null; if (!session) return;
    for (const s of session.inputSources) {
      const g = s.gamepad; if (!g) continue; const a = g.axes, x = (a.length > 3 ? a[2] : a[0]) || 0, y = (a.length > 3 ? a[3] : a[1]) || 0, b = i => !!(g.buttons[i] && g.buttons[i].pressed), w = was[s.handedness] || (was[s.handedness] = {});
      if (s.handedness === 'left') {
        const l = Math.hypot(x, y); if (l > DEAD && !P.seat && !pending) { const k = Math.min(1, (l - DEAD) / (1 - DEAD)) / l; P.move = { x: x * k, y: -y * k, run: b(1) || b(3) }; }
      } else {
        if (Math.abs(x) > .65 && !turned) { turned = true; turnRig(-Math.sign(x) * SNAP); } else if (Math.abs(x) < .3) turned = false;
      }
      const go = b(4) || (b(0) && !P.seat); if (go && !w.go) sit(); w.go = go;         /* da seduti il grilletto serve per puntare */
      const re = b(5); if (re && !w.re) { if (d.playing()) V.face(); else align = true; } w.re = re;
    }
  }

  /* ---------- solo le carrozze vicine ---------- */
  let near = null; V.keep = (...o) => d.keep.push(...o);                               /* oggetti che si mostrano da soli */
  function cull(all) {
    if (!near) {
      near = []; const skip = new Set([rig, hint, ...d.keep]), bx = new THREE.Box3(); scene.updateMatrixWorld(true);
      for (const o of scene.children) { if (o.isLight || !o.visible || skip.has(o)) continue; bx.setFromObject(o); if (!bx.isEmpty()) near.push({ o, a: bx.min.x, b: bx.max.x }); }
    }
    let a = -1e9, b = 1e9;
    if (!all) { const c = CARS.find(k => P.x >= k.X0 - GAP / 2 && P.x <= k.X0 + CAR_L + GAP / 2) || CARS[0]; a = Math.min(c.X0 - .1, P.x - SEE_AHEAD); b = Math.max(c.X0 + CAR_L + .2, P.x + SEE_AHEAD); }
    for (const n of near) n.o.visible = n.b >= a && n.a <= b;
  }

  /* ---------- ogni fotogramma: before() prima di updatePlayer, after() dopo ---------- */
  V.before = dt => {
    if (!readHead()) { P.move = null; return; }
    if (Math.hypot(P.x - rec.x, P.z - rec.z) > .5) align = true;                       /* teletrasporto (tasto R, posto assegnato) */
    if (align) doAlign();
    else { rig.position.x += P.x - rec.x; rig.position.z += P.z - rec.z; if (Math.abs(P.yaw - rec.yaw) > 1e-6) turnRig(rec.yaw - P.yaw); }
    if (!P.seat) {                                                                    /* il corpo segue i passi veri */
      headWorld(v); const dx = v.x - P.x, dz = v.z - P.z, n = Math.min(40, Math.ceil(Math.hypot(dx, dz) / .05));
      for (let i = 0; i < n; i++) { if (!blocked(P.x + dx / n, P.z)) P.x += dx / n; if (!blocked(P.x, P.z + dz / n)) P.z += dz / n; }
    }
    input(); rig.position.y = offY; P.yaw = headYaw(); v.set(0, 0, -1).applyQuaternion(hq); P.pitch = Math.asin(Math.max(-1, Math.min(1, v.y))); record();
  };
  V.after = dt => {
    const m = Math.hypot(P.x - rec.x, P.z - rec.z); walked += m; rig.position.x += P.x - rec.x; rig.position.z += P.z - rec.z; record();
    if (pending) { fade = Math.min(1, fade + dt / FADE); if (fade >= 1) { pending(); pending = null; } } else fade = Math.max(0, fade - dt / FADE);
    const o = headInWall() ? 1 : fade; black.material.opacity = o; black.visible = o > 0;
    hintT = Math.max(0, hintT - dt); hint.visible = false;
    const s = !P.seat && seatNear(), fx = Math.cos(P.yaw), fz = Math.sin(P.yaw);
    if (P.seat) { if (hintT > 0 && !d.playing()) say(['A: alzati'], P.seat.px + Math.sin(P.seat.ry) * .9, P.seat.eye - .2, P.seat.pz + Math.cos(P.seat.ry) * .9); }
    else if (hintT > 0 && walked < 1.5) say(['Levetta sinistra: cammina', 'Levetta destra: girati', 'A: siediti'], P.x + fx * 1.4, G.eye - .15, P.z + fz * 1.4);
    else if (s) say(['A: siediti'], s.x, 1.25, s.z);
    cull(false);
  };

  /* ---------- entrare e uscire ---------- */
  V.enter = async () => {
    if (session) return;
    const s = await navigator.xr.requestSession('immersive-vr', { requiredFeatures: ['local-floor'] });
    session = s; s.addEventListener('end', leave);
    try {
      renderer.xr.enabled = true; renderer.xr.setReferenceSpaceType('local-floor'); await renderer.xr.setSession(s);
      renderer.xr.setFoveation(1); renderer.xr.getReferenceSpace().addEventListener('reset', () => { align = true; });
    } catch (e) { s.end().catch(() => { }); throw e; }
    if (session !== s) return;                                                         /* chiusa mentre si preparava */
    P.top = false; P.pitch = 0; align = true; walked = 0; hintT = 14; fade = 1; pending = null; was = {}; record(); V.on = true; onStart(); if (d.playing()) V.face();
  };
  V.exit = () => { if (session) session.end().catch(() => { }); };
  function leave() {
    session = null; V.on = false; P.move = null; pending = null; renderer.xr.enabled = false; hint.visible = black.visible = false;
    rig.position.set(0, 0, 0); rig.rotation.set(0, 0, 0); cull(true); P.pitch = 0; onEnd();
  }
  V.supported = async () => { try { return !!navigator.xr && await navigator.xr.isSessionSupported('immersive-vr'); } catch (e) { return false; } };
  return V;
}
