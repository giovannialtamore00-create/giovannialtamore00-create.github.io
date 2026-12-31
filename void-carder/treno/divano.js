/* Divanetto: la poltrona di Tripo allargata. Si allunga solo la fascia centrale (seduta e schienale), i bracciali restano com'erano.
   Dimensioni originali ~0,88 m; aggiungendo 2*d si ottiene la larghezza voluta. */
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { lighten } from './vr.js';
export const SOFA_EXTRA = .62;   /* metri aggiunti per lato (in scala 1) */
export async function loadSofa(url = 'assets/poltrona.glb', d = SOFA_EXTRA, c = .22) {
  const g = await new GLTFLoader().loadAsync(url);
  g.scene.traverse(o => {
    if (!o.isMesh) return;
    const m = o.material; m.normalMap = null; m.metalness = 0; m.metalnessMap = null; m.roughness = .7; m.roughnessMap = null; m.side = THREE.FrontSide; m.needsUpdate = true;
    const p = o.geometry.attributes.position, k = 1 + d / c;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), a = Math.abs(x); p.setX(i, a <= c ? x * k : Math.sign(x) * (a + d)); }
    p.needsUpdate = true; o.geometry.computeBoundingBox(); o.geometry.computeBoundingSphere();
  });
  return lighten(g.scene);
}
