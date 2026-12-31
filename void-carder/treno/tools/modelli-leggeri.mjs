/* Rifà assets/vr/*.glb: gli stessi modelli con meno triangoli e texture più piccole, per il Quest da solo.
   node modelli-leggeri.mjs <cartella node_modules con three> <cartella node_modules con sharp>
   Da rilanciare quando arriva una nuova versione dei modelli. */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { pathToFileURL, fileURLToPath } from 'node:url';
const [threeDir, sharpDir] = process.argv.slice(2);
const { MeshoptSimplifier: S } = await import(pathToFileURL(path.join(threeDir, 'three/examples/jsm/libs/meshopt_simplifier.module.js')));
const sharp = createRequire(import.meta.url)(path.join(sharpDir, 'sharp'));
await S.ready;
const A = path.join(path.dirname(fileURLToPath(import.meta.url)), '../assets');
/* modello: [triangoli voluti, lato massimo delle texture, scarto massimo in metri]. Con lo scarto comanda la forma e non il numero:
   serve al bar, fatto di tanti pezzi semplici che a tagliarli tutti in proporzione si strappano */
const JOBS = { 'bar': [18000, 1024, .003], 'Bonsai/bonsai_anomalo': [18000, 1024], 'poltrona': [6000, 1024], 'tavolino': [4000, 512], 'lampada': [3000, 256], 'tenda': [2500, 512], 'specchio': [4000, 512], 'lavandino': [4000, 512] };
const N = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 }, T = { 5120: Int8Array, 5121: Uint8Array, 5122: Int16Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array };
for (const [name, [want, side, tol]] of Object.entries(JOBS)) {
  const b = fs.readFileSync(path.join(A, name + '.glb')), n = b.readUInt32LE(12), j = JSON.parse(b.subarray(20, 20 + n)), bin = b.subarray(28 + n);
  const read = i => {
    const a = j.accessors[i], v = j.bufferViews[a.bufferView], C = T[a.componentType], k = N[a.type], st = v.byteStride || k * C.BYTES_PER_ELEMENT, o = (v.byteOffset || 0) + (a.byteOffset || 0), out = new C(a.count * k);
    if (a.sparse) throw new Error(name + ': sparse');
    const dv = new DataView(bin.buffer, bin.byteOffset), g = { 5120: 'getInt8', 5121: 'getUint8', 5122: 'getInt16', 5123: 'getUint16', 5125: 'getUint32', 5126: 'getFloat32' }[a.componentType];
    for (let e = 0; e < a.count; e++) for (let c = 0; c < k; c++) out[e * k + c] = dv[g](o + e * st + c * C.BYTES_PER_ELEMENT, true);
    return { a, out, k };
  };
  let total = 0, after = 0; const prims = j.meshes.flatMap(m => m.primitives);
  for (const p of prims) total += (p.indices != null ? j.accessors[p.indices].count : j.accessors[p.attributes.POSITION].count) / 3;
  const keep = Math.min(1, want / total), chunks = [], views = [], acc = []; let off = 0;
  const push = buf => { const pad = (4 - buf.length % 4) % 4; chunks.push(buf, Buffer.alloc(pad)); views.push({ buffer: 0, byteOffset: off, byteLength: buf.length }); off += buf.length + pad; return views.length - 1; };
  const raw = t => Buffer.from(t.buffer, t.byteOffset, t.byteLength);
  for (const p of prims) {
    if ((p.mode ?? 4) !== 4) throw new Error(name + ': mode');
    const pos = read(p.attributes.POSITION); if (!(pos.out instanceof Float32Array)) throw new Error(name + ': posizioni compresse');
    let idx = p.indices != null ? Uint32Array.from(read(p.indices).out) : Uint32Array.from({ length: pos.a.count }, (_, i) => i);
    const goal = Math.max(12, Math.floor(idx.length / 3 * keep)) * 3;
    if (goal < idx.length) {
      const nor = p.attributes.NORMAL != null ? read(p.attributes.NORMAL).out : null, uv = p.attributes.TEXCOORD_0 != null ? read(p.attributes.TEXCOORD_0).out : null, c = pos.a.count;
      const at = new Float32Array(c * 5); for (let i = 0; i < c; i++) { if (nor) at.set(nor.subarray(i * 3, i * 3 + 3), i * 5); if (uv && uv instanceof Float32Array) at.set(uv.subarray(i * 2, i * 2 + 2), i * 5 + 3); }
      idx = S.simplifyWithAttributes(idx, pos.out, 3, at, 5, [.3, .3, .3, .6, .6], null, tol ? 0 : goal, tol || .05, tol ? ['ErrorAbsolute'] : [])[0];
      if (!tol && idx.length > goal * 1.6) idx = S.simplifySloppy(idx, pos.out, 3, null, goal, .1)[0];
    }
    after += idx.length / 3;
    const map = new Map(), re = new Uint32Array(idx.length); idx.forEach((x, i) => { if (!map.has(x)) map.set(x, map.size); re[i] = map.get(x); }); const old = [...map.keys()];
    for (const key of Object.keys(p.attributes)) {
      if (!['POSITION', 'NORMAL', 'TEXCOORD_0'].includes(key)) { delete p.attributes[key]; continue; }
      const { a, out, k } = read(p.attributes[key]), w = new out.constructor(old.length * k); old.forEach((x, i) => { for (let c = 0; c < k; c++) w[i * k + c] = out[x * k + c]; });
      const na = { bufferView: push(raw(w)), componentType: a.componentType, count: old.length, type: a.type }; if (a.normalized) na.normalized = true;
      if (key === 'POSITION') { na.min = [0, 1, 2].map(c => { let m = Infinity; for (let i = c; i < w.length; i += 3) m = Math.min(m, w[i]); return m; }); na.max = [0, 1, 2].map(c => { let m = -Infinity; for (let i = c; i < w.length; i += 3) m = Math.max(m, w[i]); return m; }); }
      acc.push(na); p.attributes[key] = acc.length - 1;
    }
    acc.push({ bufferView: push(raw(re)), componentType: 5125, count: re.length, type: 'SCALAR' }); p.indices = acc.length - 1; delete p.targets;
  }
  /* in VR servono solo colore e luce propria: rilievo, metallo e riflessi non si leggono con i materiali leggeri */
  for (const m of j.materials || []) { delete m.normalTexture; delete m.occlusionTexture; if (m.pbrMetallicRoughness) delete m.pbrMetallicRoughness.metallicRoughnessTexture; for (const [k, e] of Object.entries(m.extensions || {})) for (const q of Object.keys(e)) if (/Texture$/.test(q)) delete m.extensions[k][q]; }
  const used = new Set(JSON.stringify(j.materials || []).match(/"index":\d+/g)?.map(s => +s.slice(8)) || []), imgs = [];
  const liveImg = new Set([...used].map(t => j.textures[t].source));
  for (const [i, im] of (j.images || []).entries()) {
    if (!liveImg.has(i)) { imgs.push(null); continue; }
    const v = j.bufferViews[im.bufferView], src = Buffer.from(bin.subarray(v.byteOffset || 0, (v.byteOffset || 0) + v.byteLength)), s = sharp(src).resize(side, side, { fit: 'inside', withoutEnlargement: true });
    const alpha = !(await sharp(src).stats()).isOpaque, out = alpha ? await s.png().toBuffer() : await s.jpeg({ quality: 85 }).toBuffer();
    imgs.push({ name: im.name, bufferView: push(out), mimeType: alpha ? 'image/png' : 'image/jpeg' });
  }
  if (j.images) { const re = []; const list = []; imgs.forEach((x, i) => { if (x) { re[i] = list.length; list.push(x); } }); j.images = list; const first = list.length ? 0 : undefined; j.textures = (j.textures || []).map(t => ({ ...t, source: re[t.source] ?? first })); if (!list.length) { delete j.images; delete j.textures; } }
  delete j.animations; delete j.skins; for (const o of j.nodes || []) delete o.skin;
  j.accessors = acc; j.bufferViews = views; const body = Buffer.concat(chunks); j.buffers = [{ byteLength: body.length }];
  let js = Buffer.from(JSON.stringify(j)); js = Buffer.concat([js, Buffer.alloc((4 - js.length % 4) % 4, 32)]);
  const head = Buffer.alloc(20); head.write('glTF', 0); head.writeUInt32LE(2, 4); head.writeUInt32LE(28 + js.length + body.length, 8); head.writeUInt32LE(js.length, 12); head.write('JSON', 16);
  const h2 = Buffer.alloc(8); h2.writeUInt32LE(body.length, 0); h2.write('BIN\0', 4);
  const to = path.join(A, 'vr', name + '.glb'); fs.mkdirSync(path.dirname(to), { recursive: true }); fs.writeFileSync(to, Buffer.concat([head, js, h2, body]));
  console.log(name, Math.round(total), '->', Math.round(after), 'triangoli,', (b.length / 1024 | 0), '->', (fs.statSync(to).size / 1024 | 0), 'K');
}
