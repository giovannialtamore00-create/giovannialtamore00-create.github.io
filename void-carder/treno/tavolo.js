/* La sfida diegetica: la partita si gioca sul tavolino della cabina.
   Qui c'è solo il disegno: le regole stanno nella pagina del gioco, che manda la "vista" (campo, mano, evidenziazioni)
   e riceve i clic (carta in mano, casella, cimitero). */
import * as THREE from 'three';

const CW = .16, CH = .215, SX = .19, SZ = .23, COLI = { A: 0, B: 1, C: 2 };
const ORDER = []; for (const r of [1, 2, 3]) for (const c of 'ABC') ORDER.push(c + r);
const slotXZ = p => [(COLI[p[0]] - 1) * SX, (2 - +p[1]) * SZ];

export function createDuel({ scene, camera, canvas, send }) {
  const root = new THREE.Group(); root.visible = false; scene.add(root);
  const hand = new THREE.Group(); hand.visible = false; camera.add(hand); scene.add(camera);
  const D = { active: false, root };
  let vr = false, dragId = null; const dragAt = new THREE.Vector3();                  /* in VR (vrtavolo.js) la mano sta sul bordo del tavolo e la camera è la testa vera */
  let view = null, meta = {}, hover = null, top = false, dirX = 1, center = new THREE.Vector3(), time = 0;
  const board = new Map(), handCards = [], oppCards = [], floaters = [];
  const plane = (w, h) => new THREE.PlaneGeometry(w, h);
  const flat = (geo, mat, y = 0) => { const m = new THREE.Mesh(geo, mat); m.rotation.x = -Math.PI / 2; m.position.y = y; return m; };

  /* ---------- texture ---------- */
  const cache = new Map();
  function canvasTex(key, w, h, draw) {
    let t = cache.get(key); if (t) return t;
    const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
    t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; cache.set(key, t); return t;
  }
  function rr(x, a, b, w, h, r) { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); }
  function wrap(x, text, cx, y, max, lh, lines) {
    const words = String(text).split(' '); let line = '', n = 0;
    for (const w of words) {
      const t = line ? line + ' ' + w : w;
      if (x.measureText(t).width > max && line) { if (++n >= lines) { x.fillText(line + '…', cx, y); return; } x.fillText(line, cx, y); y += lh; line = w; } else line = t;
    }
    x.fillText(line, cx, y);
  }
  const RAR = { legendary: ['#e8c25a', '#6a4a10'], rare: ['#b98be8', '#3d2262'], common: ['#c9c2b4', '#4a4540'] };
  function cardTex(c, owner, info) {
    const d = info || meta[c.id] || { n: c.id, r: 'common', pt: c.pts, fx: '', art: '✦' };
    const key = [c.id, c.pts, owner, c.frz ? 1 : 0, c.mute ? 1 : 0, c.dim ? 1 : 0, d.n].join('|');
    return canvasTex(key, 256, 344, (x, W, H) => {
      const [hi, lo] = RAR[d.r] || RAR.common, own = owner === 'theirs' ? (view.col.theirs || '#e0524a') : (view.col.mine || '#3f8fe0');
      rr(x, 0, 0, W, H, 18); x.fillStyle = own; x.fill();
      rr(x, 9, 9, W - 18, H - 18, 12); const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, lo); g.addColorStop(1, '#140c10'); x.fillStyle = g; x.fill();
      x.lineWidth = 4; x.strokeStyle = hi; x.stroke();
      x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff6e0';
      let fs = 24; do { x.font = `bold ${fs--}px Georgia,serif`; } while (x.measureText(d.n).width > W - 34 && fs > 13);
      x.fillText(d.n, W / 2, 34);
      x.font = '92px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif'; x.fillText(d.art || '✦', W / 2, 118);
      x.beginPath(); x.arc(W / 2, 196, 36, 0, 7); x.fillStyle = '#0d0710'; x.fill(); x.lineWidth = 4;
      x.strokeStyle = c.pts > d.pt ? '#59e08b' : c.pts < d.pt ? '#ff6b5e' : hi; x.stroke();
      x.fillStyle = c.pts > d.pt ? '#8df0b0' : c.pts < d.pt ? '#ff9a90' : '#fff6e0'; x.font = 'bold 46px Georgia,serif'; x.fillText(String(c.pts), W / 2, 199);
      x.fillStyle = '#e9dcc6'; x.font = '15px Georgia,serif'; wrap(x, d.fx, W / 2, 248, W - 36, 18, 5);
      if (c.frz) { rr(x, 0, 0, W, H, 18); x.fillStyle = 'rgba(150,210,255,.38)'; x.fill(); }
      if (c.mute || c.dim) { rr(x, 0, 0, W, H, 18); x.fillStyle = 'rgba(0,0,0,.45)'; x.fill(); }
    });
  }
  const backTex = () => canvasTex('back', 256, 344, (x, W, H) => {
    rr(x, 0, 0, W, H, 18); x.fillStyle = '#b8893a'; x.fill(); rr(x, 9, 9, W - 18, H - 18, 12); x.fillStyle = '#2a0f30'; x.fill();
    x.strokeStyle = '#d8b45a'; x.lineWidth = 4; for (const r of [62, 76]) { x.beginPath(); x.arc(W / 2, H / 2, r, 0, 7); x.stroke(); }
    x.fillStyle = '#f1d9a0'; x.font = 'bold 44px Georgia,serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('VC', W / 2, H / 2 + 2);
  });
  const basic = (map, o = {}) => new THREE.MeshBasicMaterial(Object.assign({ map, transparent: true, toneMapped: false, fog: false }, o));

  /* ---------- tavolo ---------- */
  const felt = flat(plane(.8, .76), basic(canvasTex('felt', 512, 488, (x, W, H) => {
    rr(x, 0, 0, W, H, 26); x.fillStyle = '#b8893a'; x.fill(); rr(x, 6, 6, W - 12, H - 12, 22); x.fillStyle = '#220c2c'; x.fill();
  })), .002);
  felt.renderOrder = -3; root.add(felt);   /* panno, caselle e luci vanno disegnati in quest'ordine */
  const slots = {};
  for (const pos of ORDER) {
    const [sx, sz] = slotXZ(pos);
    const bg = flat(plane(SX - .012, SZ - .01), basic(canvasTex('slot' + pos, 128, 160, (x, W, H) => {
      rr(x, 3, 3, W - 6, H - 6, 10); x.fillStyle = 'rgba(0,0,0,.35)'; x.fill(); x.strokeStyle = 'rgba(224,186,102,.6)'; x.lineWidth = 3; x.stroke();
      x.fillStyle = 'rgba(224,186,102,.7)'; x.font = '22px Georgia,serif'; x.fillText(pos, 12, H - 14);
    })), .004);
    const glow = flat(plane(SX - .004, SZ - .002), new THREE.MeshBasicMaterial({ color: 0x59e07a, transparent: true, opacity: 0, toneMapped: false, fog: false, depthWrite: false }), .006);
    const mark = flat(plane(SX - .012, SZ - .01), basic(null, { depthWrite: false }), .016); mark.visible = false;
    for (const m of [bg, glow, mark]) { m.position.x = sx; m.position.z = sz; root.add(m); }
    bg.userData = { kind: 'cell', pos }; bg.renderOrder = -2; glow.renderOrder = -1;
    slots[pos] = { bg, glow, mark };
  }
  function makePile(x, z, kind, who) {
    const g = new THREE.Group(); g.position.set(x, 0, z); root.add(g);
    const body = new THREE.Mesh(new THREE.BoxGeometry(CW * .6, 1, CH * .6), new THREE.MeshBasicMaterial({ color: 0x8a7a60, toneMapped: false }));
    const top = flat(plane(CW * .6, CH * .6), basic(null)); top.userData = { kind, who }; g.add(body, top);
    return { g, body, top, set(n, tex) { g.visible = n > 0 || kind === 'gy'; const h = Math.max(.002, n * .004); body.scale.y = h; body.position.y = h / 2; top.position.y = h + .003; if (top.material.map !== tex) { top.material.map = tex; top.material.needsUpdate = true; } } };
  }
  const deckMe = makePile(.345, .25, 'deck'), deckOp = makePile(-.345, -.25, 'deck'), gyMe = makePile(.345, .05, 'gy', 'me'), gyOp = makePile(-.345, -.05, 'gy', 'op');
  const emptyGy = () => canvasTex('gy', 128, 172, (x, W, H) => { rr(x, 4, 4, W - 8, H - 8, 12); x.fillStyle = 'rgba(0,0,0,.55)'; x.fill(); x.font = '56px "Segoe UI Emoji",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('🪦', W / 2, H / 2); });

  function makeCard(c, owner) { const m = new THREE.Mesh(plane(CW, CH), basic(cardTex(c, owner))); m.userData = { id: c.id }; return m; }
  function setTex(m, t) { if (m.material.map !== t) { m.material.map = t; m.material.needsUpdate = true; } }
  function drop(m) { m.parent && m.parent.remove(m); m.geometry.dispose(); m.material.dispose(); }

  function floatText(pos, text, color) {
    const t = canvasTex('f' + text + color, 256, 128, (x, W, H) => { x.font = 'bold 84px Georgia,serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 12; x.strokeStyle = '#000'; x.strokeText(text, W / 2, H / 2); x.fillStyle = color; x.fillText(text, W / 2, H / 2); });
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthTest: false, toneMapped: false, fog: false }));
    const [x, z] = slotXZ(pos); s.position.set(x, .08, z); s.scale.set(.2, .1, 1); s.renderOrder = 90; root.add(s); floaters.push({ s, t: 0 });
  }
  const flash = {};

  /* ---------- vista mandata dal gioco ---------- */
  function apply(v) {
    view = v; meta = v.meta;
    for (const pos of ORDER) {
      const c = v.board[pos], s = slots[pos];
      let m = board.get(pos);
      if (m && m.userData.hold > 0 && (!c || c.id !== m.userData.id)) { }
      else if (c) {
        const owner = c.mine ? 'mine' : 'theirs';
        if (!m || m.userData.id !== c.id) {
          if (m) drop(m);
          m = makeCard(c, owner); m.rotation.x = -Math.PI / 2;
          const [x, z] = slotXZ(pos); m.userData.tp = new THREE.Vector3(x, .01, z);
          m.position.set(x, .24, c.mine ? z + .22 : z - .22); m.userData.hit = { kind: 'cell', pos }; root.add(m); board.set(pos, m);
        }
        m.userData.hold = 0; setTex(m, cardTex(c, owner));
      } else if (m) { drop(m); board.delete(pos); }
      const marks = v.marks[pos];
      if (marks && marks.length) {
        const occupied = !!c;
        s.mark.material.map = canvasTex('m' + occupied + marks.join(','), 128, 160, (x, W, H) => {
          x.textAlign = 'center'; x.textBaseline = 'middle';
          marks.forEach((t, i) => {
            const cx = occupied ? (i % 2 ? W - 26 : 26) : W / 2, cy = occupied ? 26 + Math.floor(i / 2) * 46 : H / 2 + (i - (marks.length - 1) / 2) * 46;
            x.beginPath(); x.arc(cx, cy, 24, 0, 7); x.fillStyle = 'rgba(0,0,0,.75)'; x.fill(); x.font = `${t.length > 3 ? 19 : 28}px "Segoe UI Emoji",sans-serif`; x.fillStyle = '#fff'; x.fillText(t, cx, cy + 1);
          });
        }); s.mark.material.needsUpdate = true; s.mark.visible = true;
      } else s.mark.visible = false;
    }
    /* la mia mano, davanti agli occhi */
    while (handCards.length > v.hand.length) drop(handCards.pop());
    v.hand.forEach((c, i) => {
      let m = handCards[i];
      if (!m) { m = new THREE.Mesh(plane(CW, CH), basic(null, { depthTest: vr })); if (vr) m.position.set(.35, .02, .25); else m.position.set(.3, -.5, -.6); hand.add(m); handCards[i] = m; }
      m.userData = { id: c.id, sel: c.sel, hit: { kind: 'hand', id: c.id } }; setTex(m, cardTex(c, 'mine')); m.renderOrder = 100 + i;
    });
    /* le carte coperte in mano all'avversario */
    while (oppCards.length > v.opp) drop(oppCards.pop());
    while (oppCards.length < v.opp) { const m = new THREE.Mesh(plane(CW * .8, CH * .8), basic(backTex())); root.add(m); oppCards.push(m); }
    oppCards.forEach((m, i) => { const k = i - (oppCards.length - 1) / 2; m.position.set(k * Math.min(.085, .45 / oppCards.length), .2 - Math.abs(k) * .006, -.46 + i * .001); m.rotation.set(-.12, 0, -k * .08); });
    deckMe.set(v.deck, backTex()); deckOp.set(v.oppDeck, backTex());
    for (const [pile, g] of [[gyMe, v.gy.me], [gyOp, v.gy.op]]) pile.set(g.n, g.top ? cardTex(g.top, pile === gyMe ? 'mine' : 'theirs') : emptyGy());
  }

  function event(e) {
    if (!D.active || !e.pos && e.t !== 'ball') return;
    const pos = e.pos;
    if (e.t === 'pts' && e.d) floatText(pos, (e.d > 0 ? '+' : '−') + Math.abs(e.d), e.d > 0 ? '#7dff9a' : '#ff6b6b');
    else if (e.t === 'trap') floatText(pos, e.k === 'bomb' ? '💥' : e.k === 'spike' ? '🌵' : '🕸️', '#ffb060');
    else if (e.t === 'psn' && e.tick) floatText(pos, '☠️', '#9aff7a');
    else if (e.t === 'ball') floatText(pos, '⚾', '#fff');
    else if (e.t === 'destroy') {
      let m = board.get(pos);
      if (!m || m.userData.id !== e.id) {
        if (m) drop(m);
        m = makeCard({ id: e.id, pts: e.v != null ? e.v : 0 }, e.owner === view.idx ? 'mine' : 'theirs'); m.rotation.x = -Math.PI / 2;
        const [x, z] = slotXZ(pos); m.position.set(x, .012, z); m.userData.tp = m.position.clone(); m.userData.hit = { kind: 'cell', pos }; root.add(m); board.set(pos, m);
      }
      m.userData.hold = 1.5;
    }
    if (pos) flash[pos] = .5;
  }

  /* ---------- mouse ---------- */
  const ray = new THREE.Raycaster(), mouse = new THREE.Vector2(9, 9);
  function pick() {
    ray.setFromCamera(mouse, camera);
    const h = ray.intersectObjects(handCards, false);
    if (h.length) return h.sort((a, b) => b.object.renderOrder - a.object.renderOrder)[0].object.userData.hit;
    const objs = [...board.values(), ...ORDER.map(p => slots[p].bg), gyMe.top, gyOp.top];
    const hits = ray.intersectObjects(objs, false); if (!hits.length) return null;
    const u = hits[0].object.userData; return u.hit || (u.kind ? u : null);
  }
  const at = e => { const r = canvas.getBoundingClientRect(); mouse.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1); };
  function hoverNow() {
    const h = pick(), k = h ? h.kind + (h.id || h.pos || h.who) : '';
    if (k === (hover ? hover.k : '')) return;
    hover = h ? Object.assign({ k }, h) : null;
    if (h && h.kind === 'hand') send({ t: 'hover', id: h.id });
    else if (h && h.pos && view.board[h.pos]) send({ t: 'hover', id: view.board[h.pos].id, pos: h.pos });
    canvas.style.cursor = h && h.kind !== 'deck' ? 'pointer' : 'default';
  }
  canvas.addEventListener('pointermove', e => { if (D.active && !vr) { at(e); hoverNow(); } });
  canvas.addEventListener('pointerdown', e => { if (!D.active || vr || e.button) return; at(e); D.press(pick()); });
  D.press = h => {
    if (!h) return;
    if (h.kind === 'hand') send({ t: 'act', a: 'hand', d: { id: h.id } });
    else if (h.kind === 'cell') send({ t: 'act', a: 'cell', d: { pos: h.pos } });
    else if (h.kind === 'gy') send({ t: 'act', a: 'gy', d: { who: String(h.who === 'me' ? view.idx : 1 - view.idx) } });
  };

  /* ---------- VR: stesse carte e caselle, puntate col raggio di vrtavolo.js ---------- */
  D.setVR = on => {
    if (vr === on) return; vr = on; hover = null; dragId = null; top = false;
    (on ? root : camera).add(hand); hand.visible = D.active;
    for (const m of handCards) { m.material.depthTest = on; m.rotation.set(0, 0, 0); if (on) m.position.set(0, .05, .4); else m.position.set(0, -.5, -.6); }
    if (!on) camPos.set(center.x - dirX * .6, center.y + .74, center.z);
  };
  D.pickRay = (r, noHand) => {
    const objs = [...(noHand ? [] : handCards), ...board.values(), ...ORDER.map(p => slots[p].bg), gyMe.top, gyOp.top, felt];
    const h = r.intersectObjects(objs, false)[0]; if (!h) return null;
    const u = h.object.userData; return { dist: h.distance, hit: u.hit || (u.kind && u.kind !== 'deck' ? u : null) };
  };
  D.point = h => { hover = h; };
  D.legal = pos => !!view && view.hl[pos] === 'legal';
  D.selected = () => { const c = view && view.hand.find(q => q.sel); return c ? c.id : null; };
  D.info = h => {
    const c = h && view && (h.kind === 'hand' ? view.hand.find(q => q.id === h.id) : h.kind === 'cell' ? view.board[h.pos] : null), d = c && meta[c.id];
    return d ? { ...d, pts: c.pts } : null;
  };
  D.cardImage = c => cardTex(c, c.mine ? 'mine' : 'theirs', c).image;
  const tablePlane = new THREE.Plane(), UP = new THREE.Vector3(0, 1, 0), pt = new THREE.Vector3();
  D.drag = (id, r) => {                                                              /* la carta segue il raggio, appena sopra il tavolo */
    dragId = null; if (!id) return;
    tablePlane.setFromNormalAndCoplanarPoint(UP, pt.set(center.x, center.y + .05, center.z));
    if (!r.intersectPlane(tablePlane, pt)) return; root.worldToLocal(pt);
    if (Math.abs(pt.x) < .45 && pt.z > -.42 && pt.z < .4) { dragId = id; dragAt.copy(pt); }
  };
  window.addEventListener('wheel', e => { if (D.active) top = e.deltaY > 0; }, { passive: true });

  /* ---------- avvio, ciclo, fine ---------- */
  D.show = (v, seat) => {
    if (!D.active) {
      D.active = true; dirX = Math.sign(seat.tx - seat.x) || 1; center.set(seat.tx, .935, seat.tz);
      root.position.copy(center); root.rotation.y = -dirX * Math.PI / 2; root.visible = hand.visible = true; top = false; camPos.copy(camera.position);
    }
    apply(v);
  };
  D.hide = () => {
    if (!D.active) return; D.active = false; root.visible = hand.visible = false; canvas.style.cursor = 'default'; hover = null; view = null;
    board.forEach(drop); board.clear(); while (handCards.length) drop(handCards.pop()); while (oppCards.length) drop(oppCards.pop());
    floaters.splice(0).forEach(f => root.remove(f.s));
  };
  D.event = event;
  const camPos = new THREE.Vector3(), want = new THREE.Vector3(), look = new THREE.Vector3();
  D.frame = dt => {
    if (!D.active || !view) return; time += dt;
    const k = 1 - Math.exp(-dt * 10), n = handCards.length;
    if (vr) vrHand(k, n); else flatHand(dt, k, n);
    boardFrame(dt, k);
  };
  /* valori da bilanciare: la mano in VR, sul bordo del tavolo verso di te */
  const HAND = { y: -.06, z: .55, tilt: -.9, size: .62 };
  function vrHand(k, n) {
    const step = Math.min(CW * HAND.size * 1.07, .95 / Math.max(1, n));
    handCards.forEach((m, i) => {
      const id = m.userData.id, held = id === dragId, hov = hover && hover.kind === 'hand' && hover.id === id, up = hov ? .02 : m.userData.sel ? .015 : 0;
      if (held) want.set(dragAt.x, .05, dragAt.z); else want.set((i - (n - 1) / 2) * step, HAND.y + up * .8 + i * .0004, HAND.z + up * .3);
      m.position.lerp(want, held ? Math.min(1, k * 2.5) : k); m.rotation.x += ((held ? -Math.PI / 2 : HAND.tilt) - m.rotation.x) * k;
      const s = held ? .9 : HAND.size * (hov ? 1.12 : m.userData.sel ? 1.08 : 1); m.scale.setScalar(m.scale.x + (s - m.scale.x) * k); m.renderOrder = hov || held ? 30 : 10 + i;
    });
  }
  function flatHand(dt, k, n) {
    /* la testa si sporge sul tavolo; rotella = dall'alto */
    const narrow = Math.max(0, 1.3 - camera.aspect);
    const back = top ? .05 : .6 + narrow * .5, up = top ? 1.05 + narrow * .7 : .74 + narrow * .6;
    want.set(center.x - dirX * back, center.y + up, center.z); camPos.lerp(want, 1 - Math.exp(-dt * 4));
    look.set(center.x - dirX * (top ? 0 : .03), center.y - (top ? 0 : .03), center.z);
    camera.up.set(0, 1, 0); camera.position.copy(camPos); camera.lookAt(look); camera.updateMatrixWorld();
    hand.visible = !top;
    const halfH = Math.tan(camera.fov * Math.PI / 360) * .6, halfW = halfH * camera.aspect;
    const scale = Math.min(.86, halfW * 2 / (CW * 6)), step = Math.min(CW * scale * 1.03, (halfW * 1.7) / Math.max(1, n));
    handCards.forEach((m, i) => {
      const o = i - (n - 1) / 2, hov = hover && hover.kind === 'hand' && hover.id === m.userData.id, sel = m.userData.sel;
      const s = scale * (hov ? 1.55 : sel ? 1.12 : 1);
      const y = -halfH + CH * scale * .27 + (hov ? CH * scale * .55 : sel ? CH * scale * .3 : 0);   /* le carte spuntano dal basso: si alzano al passaggio */
      m.position.lerp(want.set(o * step, y, -.6), k); m.scale.setScalar(m.scale.x + (s - m.scale.x) * k); m.renderOrder = hov ? 130 : 100 + i;
    });
  }
  function boardFrame(dt, k) {
    for (const [pos, m] of board) {
      const u = m.userData; m.position.lerp(u.tp, k);
      if (u.hold > 0) { u.hold -= dt; if (u.hold <= 0 && (!view.board[pos] || view.board[pos].id !== u.id)) { drop(m); board.delete(pos); apply(view); } }
    }
    const hp = hover && hover.pos, prev = (hp && view.prev[hp]) || [];
    for (const pos of ORDER) {
      const g = slots[pos].glow.material, st = view.hl[pos]; let o = 0, col = 0x59e07a;
      if (st === 'legal') { o = .3 + Math.sin(time * 4) * .08; if (pos === hp) o = .65; }
      else if (st === 'target') { o = .45 + Math.sin(time * 5) * .1; col = 0xffc34d; if (pos === hp) o = .75; }
      else if (st === 'picked') { o = .75; col = 0xfff0a0; }
      if (prev.includes(pos)) { o = .5; col = 0xff9a3a; }
      if (flash[pos] > 0) { flash[pos] -= dt; o = Math.max(o, flash[pos] * 1.4); col = 0xffffff; }
      g.opacity = o; g.color.setHex(col); slots[pos].glow.position.y = view.board[pos] && o ? .013 : .006;
    }
    for (let i = floaters.length - 1; i >= 0; i--) { const f = floaters[i]; f.t += dt; f.s.position.y += dt * .08; f.s.material.opacity = Math.max(0, Math.min(1, 2 - f.t * 1.4)); if (f.t > 1.4) { root.remove(f.s); f.s.material.dispose(); floaters.splice(i, 1); } }
  }
  return D;
}
