/* Un Quest 3 finto per provare la VR senza visore: test/vr.html lo carica prima del treno.
   FINTO.head = {x,y,z,yaw,pitch} testa nella stanza vera (yaw positivo = verso sinistra), FINTO.left/right = {axes:[x,y], buttons:Set, ray:{x,y,z,yaw,pitch} per puntare},
   FINTO.step(n, dt) fa scorrere n fotogrammi. Niente audio, nessuna attesa di tempo vero. */
(() => {
  window.AudioContext = window.webkitAudioContext = undefined;
  const real = performance.now.bind(performance); let clock = real(), seen = clock;
  performance.now = () => { const r = real(), F = window.FINTO; if (!(F && F.session)) clock += r - seen; seen = r; return clock; };   /* fermo in VR (avanza con step), vero fuori */
  const F = window.FINTO = { head: { x: 0, y: 1.65, z: 0, yaw: 0, pitch: 0 }, left: { axes: [0, 0], buttons: new Set() }, right: { axes: [0, 0], buttons: new Set() }, tracked: true, session: null };
  const xf = (p, yaw, pitch) => {
    const a = Math.sin(yaw / 2), b = Math.cos(yaw / 2), c = Math.sin(pitch / 2), d = Math.cos(pitch / 2), o = { x: b * c, y: a * d, z: -a * c, w: b * d };
    const { x, y, z, w } = o, m = [1 - 2 * (y * y + z * z), 2 * (x * y + z * w), 2 * (x * z - y * w), 0, 2 * (x * y - z * w), 1 - 2 * (x * x + z * z), 2 * (y * z + x * w), 0, 2 * (x * z + y * w), 2 * (y * z - x * w), 1 - 2 * (x * x + y * y), 0, p[0], p[1], p[2], 1];
    return { position: { x: p[0], y: p[1], z: p[2], w: 1 }, orientation: o, matrix: new Float32Array(m) };
  };
  const proj = (() => { const n = .05, f = 160, t = Math.tan(48 * Math.PI / 180); return new Float32Array([1 / t, 0, 0, 0, 0, 1 / t, 0, 0, 0, 0, -(f + n) / (f - n), -1, 0, 0, -2 * f * n / (f - n), 0]); })();
  const hand = h => ({ handedness: h, targetRayMode: 'tracked-pointer', targetRaySpace: { h }, gripSpace: { h }, profiles: ['meta-quest-touch-plus'], get gamepad() { const s = F[h]; return { axes: [0, 0, ...s.axes], buttons: Array.from({ length: 6 }, (_, i) => ({ pressed: s.buttons.has(i), touched: false, value: +s.buttons.has(i) })) }; } });
  class Session extends EventTarget {
    constructor() { super(); this.inputSources = [hand('left'), hand('right')]; this.renderState = { layers: undefined, baseLayer: null }; this.enabledFeatures = ['local-floor']; this.cb = null; this.visibilityState = 'visible'; this.environmentBlendMode = 'opaque'; }
    updateRenderState(s) { Object.assign(this.renderState, s); }
    async requestReferenceSpace() { return F.space = new EventTarget(); }
    requestAnimationFrame(cb) { this.cb = cb; return 1; } cancelAnimationFrame() { this.cb = null; }
    async end() { if (F.session !== this) throw new Error('già chiusa'); F.session = null; this.dispatchEvent(Object.assign(new Event('end'), { session: this })); }
  }
  window.XRWebGLBinding = undefined;
  window.XRWebGLLayer = class { constructor(s, gl) { this.framebuffer = null; this.framebufferWidth = gl.drawingBufferWidth; this.framebufferHeight = gl.drawingBufferHeight; this.fixedFoveation = 0; } getViewport(v) { const w = this.framebufferWidth / 2; return { x: v.eye === 'left' ? 0 : w, y: 0, width: w, height: this.framebufferHeight }; } };
  for (const C of [WebGL2RenderingContext]) C.prototype.makeXRCompatible = async () => { };
  const frame = s => ({
    session: s,
    getViewerPose() {
      if (!F.tracked) return null; const h = F.head, e = .032, c = Math.cos(h.yaw), n = Math.sin(h.yaw);
      return { transform: xf([h.x, h.y, h.z], h.yaw, h.pitch), views: [['left', -e], ['right', e]].map(([eye, d]) => ({ eye, projectionMatrix: proj, transform: xf([h.x + c * d, h.y, h.z - n * d], h.yaw, h.pitch) })) };
    },
    getPose(sp) { const r = F[sp.h].ray; if (r && F.tracked) return { transform: xf([r.x, r.y, r.z], r.yaw, r.pitch), emulatedPosition: false }; const h = F.head, s = sp.h === 'left' ? -1 : 1, c = Math.cos(h.yaw), n = Math.sin(h.yaw), dx = .2 * s, dz = -.4; return F.tracked ? { transform: xf([h.x + c * dx + n * dz, h.y - .3, h.z - n * dx + c * dz], h.yaw, 0), emulatedPosition: false } : null; }
  });
  Object.defineProperty(navigator, 'xr', { configurable: true, value: Object.assign(new EventTarget(), { isSessionSupported: async m => m === 'immersive-vr', requestSession: async () => F.session = new Session() }) });
  F.step = (n = 1, dt = 1 / 72) => { for (let i = 0; i < n; i++) { clock += dt * 1000; const s = F.session, cb = s && s.cb; if (!cb) return i; if (!s.said) { s.said = true; s.dispatchEvent(Object.assign(new Event('inputsourceschange'), { added: s.inputSources, removed: [] })); } s.cb = null; cb(clock, frame(s)); } return n; };
})();
