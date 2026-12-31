/* La partita in VR: raggio dalle mani, pannelli con testi e tasti attorno al tavolino.
   Le regole restano nella pagina del gioco: manda la vista (tavolo.js) e i testi coi tasti ({t:'ui'}), riceve {t:'act'} e {t:'press'}. */
import * as THREE from 'three';

const SIDE = { w: .5, h: .62, px: 800 }, BIG = { w: 1, h: .9, px: 1280 };
const TABLE_Y = .935, RAY = 2.5;
const DRAG_MIN = .09;            /* radianti: sotto è una pressione, sopra è un trascinamento (così un tocco non gioca la carta per sbaglio) */
const SERIF = 'Georgia,serif';

export function createVRTable({ renderer, scene, rig, duel, P, send }) {
  const root = new THREE.Group(); root.visible = false; scene.add(root);
  const T = { root, active: false };
  let ui = null, main = 'right', drag = null, info = null, on = false;
  const was = {};

  /* ---------- pannelli disegnati ---------- */
  function panel({ w, h, px }) {
    const c = document.createElement('canvas'); c.width = px; c.height = Math.round(px * h / w); const x = c.getContext('2d');
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false, fog: false }));
    m.renderOrder = 60; m.visible = false; m.rotation.order = 'YXZ'; root.add(m);
    return { m, c, x, t, hits: [], box: null, hot: null, key: '' };
  }
  const side = panel(SIDE), card = panel(SIDE), big = panel(BIG), panels = [side, card, big];

  /* dispone righe, carte e tasti; se non ci stanno, rimpicciolisce tutto */
  function layout(p, s, k) {
    const { x, c } = p, W = c.width, pad = 36, ops = [], hits = []; let y = pad;
    const text = (str, size, color, bold) => {
      x.font = `${bold ? 'bold ' : ''}${Math.round(size * k)}px ${SERIF}`; const font = x.font, lh = size * k * 1.28; let line = '';
      const put = l => { const yy = y; ops.push(() => { x.font = font; x.fillStyle = color; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(l, W / 2, yy + lh / 2); }); y += lh; };
      for (const w of String(str).split(' ')) { const t = line ? line + ' ' + w : w; if (line && x.measureText(t).width > W - pad * 2) { put(line); line = w; } else line = t; }
      put(line); y += size * k * .22;
    };
    for (const l of s.rows) text(l.t, l.s || 36, l.c || '#f3e6c4', l.b);
    if (s.cards && s.cards.length) {
      const cw = 200 * k, ch = cw * 344 / 256, per = Math.max(1, Math.floor((W - pad * 2 + 16) / (cw + 16)));
      for (let i = 0; i < s.cards.length; i += per) {
        const r = s.cards.slice(i, i + per), x0 = (W - r.length * (cw + 16) + 16) / 2, yy = y;
        r.forEach((cd, j) => {
          const a = x0 + j * (cw + 16); hits.push({ x: a, y: yy, w: cw, h: ch, k: cd.k, card: cd });
          ops.push(() => { x.drawImage(duel.cardImage(cd), a, yy, cw, ch); if (cd.k && p.hot === cd.k) { x.strokeStyle = '#fff0a0'; x.lineWidth = 8; x.strokeRect(a, yy, cw, ch); } });
        });
        y += ch + 16;
      }
    }
    if (s.bt && s.bt.length) {
      y += 10 * k; const bh = 92 * k, rows = [[]]; x.font = `bold ${Math.round(38 * k)}px ${SERIF}`; const font = x.font; let rw = 0;
      for (const b of s.bt) { const w = Math.min(W - pad * 2, x.measureText(b.l).width + 56 * k); if (rows[rows.length - 1].length && rw + w + 18 > W - pad * 2) { rows.push([]); rw = 0; } rows[rows.length - 1].push({ b, w }); rw += w + 18; }
      for (const r of rows) {
        let a = (W - r.reduce((n, q) => n + q.w + 18, -18)) / 2; const yy = y;
        for (const { b, w } of r) {
          const ax = a; hits.push({ x: ax, y: yy, w, h: bh, k: b.k });
          ops.push(() => {
            const hot = p.hot === b.k; x.fillStyle = hot ? '#f1d9a0' : b.p ? '#b8893a' : '#3a2230'; x.fillRect(ax, yy, w, bh); x.strokeStyle = '#d8b45a'; x.lineWidth = 4; x.strokeRect(ax, yy, w, bh);
            x.fillStyle = hot || b.p ? '#140c06' : '#f3e6c4'; x.font = font; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(b.l, ax + w / 2, yy + bh / 2, w - 16);
          });
          a += w + 18;
        }
        y += bh + 18;
      }
    }
    return { ops, hits, h: y + pad - 18 };
  }
  function draw(p, s) {
    if (!s) { p.m.visible = false; p.key = ''; p.hits = []; p.box = null; return; }
    p.m.visible = true; const key = JSON.stringify(s) + p.hot; if (key === p.key) return; p.key = key;
    let k = 1, l = layout(p, s, k); while (l.h > p.c.height && k > .4) l = layout(p, s, k -= .06);
    const { x, c } = p, h = Math.min(l.h, c.height), y0 = (c.height - h) / 2;
    x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, c.width, c.height); x.setTransform(1, 0, 0, 1, 0, y0);
    x.fillStyle = 'rgba(14,8,18,.93)'; x.fillRect(4, 4, c.width - 8, h - 8); x.strokeStyle = '#c8a24e'; x.lineWidth = 5; x.strokeRect(6, 6, c.width - 12, h - 12);
    l.ops.forEach(f => f()); p.hits = l.hits.map(q => ({ ...q, y: q.y + y0 })); p.box = [y0, y0 + h]; p.t.needsUpdate = true;
  }

  function redraw() {
    const D = duel.active, u = ui || { lines: [], bt: [] };
    const rows = []; if (u.score) rows.push({ t: u.score, s: 46, b: 1 }); if (u.turn) rows.push({ t: u.turn, s: 38, c: u.my ? '#8df0b0' : '#c9b48a' });
    for (const l of u.lines) rows.push({ t: l }); if (u.say) rows.push({ t: u.say, c: '#ffd978' });
    draw(side, rows.length || u.bt.length ? { rows, bt: u.bt } : null);
    draw(big, D && u.box ? { rows: u.box.lines.map((t, i) => i ? { t } : { t, s: 60, b: 1 }), cards: u.box.cards, bt: u.box.bt } : null);
    const i = info;
    draw(card, !D ? null : { rows: i ? [{ t: i.n, s: 50, b: 1 }, { t: `${i.r} · ${i.pts}` + (i.pts !== i.pt ? ` (base ${i.pt})` : ''), c: '#c9b48a' }, { t: i.fx, s: 38 }] : [{ t: 'Punta una carta per leggerla', s: 38 }, { t: 'Grilletto: scegli la carta, poi la casella. Puoi anche tenerlo premuto e trascinarla.' }] });
  }

  /* ---------- raggio ---------- */
  const hands = [0, 1].map(i => {
    const c = renderer.xr.getController(i); rig.add(c);
    const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3(0, 0, -1)]), new THREE.LineBasicMaterial({ color: 0xf1d9a0, transparent: true, opacity: .7, toneMapped: false, fog: false }));
    line.visible = false; line.frustumCulled = false; line.renderOrder = 200; c.add(line);
    c.addEventListener('connected', e => { c.userData.src = e.data; }); c.addEventListener('disconnected', () => { c.userData.src = null; });
    return { c, line };
  });
  const dot = new THREE.Mesh(new THREE.SphereGeometry(.006, 10, 8), new THREE.MeshBasicMaterial({ color: 0xfff0a0, toneMapped: false, fog: false, depthTest: false, transparent: true })); dot.renderOrder = 201; dot.visible = false; scene.add(dot); T.dot = dot;
  const ray = new THREE.Raycaster(); ray.far = RAY;

  function pickPanel() {
    let best = null;
    for (const p of panels) {
      if (!p.m.visible) continue; const h = ray.intersectObject(p.m, false)[0]; if (!h || (best && best.dist < h.distance)) continue;
      const px = h.uv.x * p.c.width, py = (1 - h.uv.y) * p.c.height; if (py < p.box[0] || py > p.box[1]) continue;
      best = { panel: p, dist: h.distance, hit: p.hits.find(q => px >= q.x && px <= q.x + q.w && py >= q.y && py <= q.y + q.h) || null };
    }
    return best;
  }
  const pressed = src => { const g = src && src.gamepad; return !!(g && [0, 1].some(i => g.buttons[i] && g.buttons[i].pressed)); };

  function release(h) {
    const d = drag; drag = null; duel.drag(null); if (!d) return;
    if (d.moved) { if (h && h.kind === 'cell' && duel.legal(h.pos)) duel.press(h); }
    else if (d.again) duel.press({ kind: 'hand', id: d.id });                           /* seconda pressione sulla stessa carta: la si rimette giù */
  }
  function press(o) {
    if (o.panel) { if (o.panel.hit && o.panel.hit.k) send({ t: 'press', k: o.panel.hit.k }); return; }
    const h = o.table; if (!h) return;
    if (h.kind === 'hand') { const again = duel.selected() === h.id; drag = { id: h.id, again, dir: ray.ray.direction.clone(), moved: false }; if (!again) duel.press(h); }
    else duel.press(h);
  }

  /* ---------- ogni fotogramma ---------- */
  T.frame = () => {
    const s = P.seat; T.active = !!(s && s.tx != null && (duel.active || (ui && ui.bt.length)));
    root.visible = T.active; hands.forEach(h => { h.line.visible = false; }); dot.visible = false;
    if (!duel.active) { info = null; if (drag) { drag = null; duel.drag(null); } }
    if (T.active) {
      const dir = Math.sign(s.tx - s.x) || 1, D = duel.active;
      root.position.set(s.tx, TABLE_Y, s.tz); root.rotation.y = -dir * Math.PI / 2;
      side.m.position.set(D ? .68 : .42, D ? .27 : .22, D ? .02 : .12); side.m.rotation.set(D ? -.3 : 0, D ? -.65 : -.4, 0);
      card.m.position.set(-.68, .27, .02); card.m.rotation.set(-.3, .65, 0); big.m.position.set(0, .47, -.1); big.m.rotation.set(-.12, 0, 0);
      redraw(); rig.updateMatrixWorld(true); root.updateMatrixWorld(true);
    }
    const edge = {};
    for (const { c } of hands) { const src = c.userData.src; if (!src) continue; const b = pressed(src), k = src.handedness; edge[k] = b && !was[k]; if (was[k] && !b) edge[k + 'Up'] = true; was[k] = b; }
    if (!T.active) return;
    for (const k of ['left', 'right']) if (edge[k] && !drag) main = k;                  /* comanda l'ultima mano che ha premuto */
    const h = hands.find(q => q.c.userData.src && q.c.userData.src.handedness === main) || hands.find(q => q.c.userData.src);
    if (!h || !h.c.visible) { if (drag) release(null); duel.point(null); return; }
    main = h.c.userData.src.handedness;
    ray.ray.origin.setFromMatrixPosition(h.c.matrixWorld); ray.ray.direction.set(0, 0, -1).transformDirection(h.c.matrixWorld);
    const pan = drag ? null : pickPanel(), tab = duel.active && !(ui && ui.box) ? duel.pickRay(ray, !!drag) : null, usePan = pan && (!tab || pan.dist < tab.dist);
    const o = usePan ? { panel: pan } : { table: tab && tab.hit }, dist = usePan ? pan.dist : tab ? tab.dist : RAY;
    h.line.visible = true; h.line.scale.z = dist; if (dist < RAY) { dot.visible = true; ray.ray.at(dist, dot.position); }
    for (const p of panels) p.hot = usePan && pan.panel === p && pan.hit && pan.hit.k || null;
    if (duel.active) { duel.point(o.table || null); const i = (usePan && pan.hit && pan.hit.card) || duel.info(o.table); if (i) info = i; }
    if (edge[main]) press(o);
    if (drag) { if (!drag.moved && drag.dir.angleTo(ray.ray.direction) > DRAG_MIN) drag.moved = true; if (drag.moved) duel.drag(drag.id, ray.ray); if (edge[main + 'Up'] || !was[main]) release(o.table); }
  };
  T.ui = u => { ui = u; };
  T.start = () => { on = true; };
  T.stop = () => { on = false; drag = null; duel.drag(null); T.active = root.visible = dot.visible = false; hands.forEach(h => { h.line.visible = false; }); for (const k in was) was[k] = false; };
  T.debug = () => ({ on, main, drag, info, ui, hits: panels.map(p => p.hits), panels, hands, ray });
  return T;
}
