/* ===================== S3NSITIVE GROUP — 3D LOGO STING =====================
 BEAT SHEET (12 s)
 0.0  Dark studio. Camera hugs the mark edge-on; red light sweeps its bevel   | low drone, air
 1.2  Mark whips into a decelerating 1¼ spin as camera pulls back             | spinning whoosh
 3.5  Lands face-on: shockwave ring, glow flash                               | BIG impact + metal ring
 4.5  Specular glint sweeps across the white face                             | shing
 6.0  Mark lifts & shrinks; wordmark letters flip in one by one               | whoosh, letter ticks
 7.0  Dashes draw out either side of GROUP                                    | swish
 8.4  Glint sweeps across the full lockup; tagline + URL fade up             | shing, chord
11.4  Fade to black                                                           | ring out
============================================================================ */
const SHAPES = __SHAPES__;
const PORTRAIT = location.search.includes('v=portrait');
const W = PORTRAIT ? 1080 : 1920, H = PORTRAIT ? 1920 : 1080;
window.VIDEO = { w: W, h: H, duration: 12 };
const RENDER = location.search.includes('render');

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = x => (x = clamp(x), x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const easeOut = x => (x = clamp(x), 1 - Math.pow(1 - x, 3));
const easeOut4 = x => (x = clamp(x), 1 - Math.pow(1 - x, 4));
const back = (x, c = 1.4) => { x = clamp(x); return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const lerp = (a, b, k) => a + (b - a) * k;
const seg = (t, a, b) => clamp((t - a) / (b - a));
const kf = keys => t => { if (t <= keys[0][0]) return keys[0][1]; for (let i = 1; i < keys.length; i++) { const [a, va] = keys[i - 1], [b, vb, e = ease] = keys[i]; if (t <= b) return lerp(va, vb, e((t - a) / (b - a))); } return keys[keys.length - 1][1]; };
const rng = s => () => (s = (s + 0x6D2B79F5) | 0, s = Math.imul(s ^ (s >>> 15), 1 | s), s ^= s + Math.imul(s ^ (s >>> 7), 61 | s), ((s ^ (s >>> 14)) >>> 0) / 4294967296);
const PI = Math.PI;

/* ---------- renderer ---------- */
const stageEl = document.getElementById('stage');
stageEl.style.width = W + 'px'; stageEl.style.height = H + 'px';
const renderer = new WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, alpha: false });
renderer.setPixelRatio(1); renderer.setSize(W, H);
renderer.toneMapping = ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
renderer.outputColorSpace = SRGBColorSpace;
stageEl.insertBefore(renderer.domElement, stageEl.firstChild);

const scene = new Scene();
const camera = new PerspectiveCamera(PORTRAIT ? 42 : 32, W / H, 0.1, 200);

/* background: radial charcoal with red heart */
{
  const c = document.createElement('canvas'); c.width = 1024; c.height = 1024; const g = c.getContext('2d');
  const gr = g.createRadialGradient(512, 470, 30, 512, 512, 720);
  gr.addColorStop(0, '#3a0f0c'); gr.addColorStop(.35, '#1d0d0c'); gr.addColorStop(1, '#070506');
  g.fillStyle = gr; g.fillRect(0, 0, 1024, 1024);
  const tx = new CanvasTexture(c); tx.colorSpace = SRGBColorSpace; scene.background = tx;
}

/* studio environment for reflections */
{
  const env = new Scene();
  const room = new Mesh(new BoxGeometry(30, 30, 30), new MeshBasicMaterial({ color: 0x0c0a0b, side: BackSide })); env.add(room);
  const panel = (w, h, col, x, y, z, ry = 0, rx = 0) => { const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color: col, side: DoubleSide })); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); env.add(m); };
  panel(14, 3, 0xffffff, 0, 12, 0, 0, PI / 2);
  panel(3, 16, 0xffffff, -13, 0, 4, PI / 2);
  panel(2, 16, 0xff3a24, 13, 0, 2, -PI / 2);
  panel(16, 2, 0xd92b1b, 0, -6, -13);
  panel(4, 10, 0xffe6dc, 6, 2, 13, PI);
  const pm = new PMREMGenerator(renderer);
  scene.environment = pm.fromScene(env, 0.02).texture;
}

/* lights */
scene.add(new HemisphereLight(0xffffff, 0x220806, 0.25));
const key = new DirectionalLight(0xffffff, 1.6); key.position.set(4, 6, 9); scene.add(key);
const rimL = new PointLight(0xff2a14, 90, 40, 2); rimL.position.set(-6, 3, -3.5); scene.add(rimL);
const rimR = new PointLight(0xff4a26, 70, 40, 2); rimR.position.set(6, -3, -3); scene.add(rimR);
const fill = new DirectionalLight(0xfff4ee, 1.1); scene.add(fill); scene.add(fill.target);
const sweep = new DirectionalLight(0xffffff, 0); scene.add(sweep); scene.add(sweep.target);

/* materials */
const faceMat = new MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.22, metalness: 0.0, clearcoat: 1, clearcoatRoughness: 0.06, envMapIntensity: 0.9 });
const sideMat = new MeshPhysicalMaterial({ color: 0xc62e1f, roughness: 0.26, metalness: 0.9, clearcoat: 0.7, clearcoatRoughness: 0.15, envMapIntensity: 1.4 });

/* ---------- geometry from traced outlines ---------- */
function area(l) { let a = 0; for (let i = 0; i < l.length; i++) { const [x1, y1] = l[i], [x2, y2] = l[(i + 1) % l.length]; a += x1 * y2 - x2 * y1; } return a / 2; }
function inside(p, l) { let c = false; for (let i = 0, j = l.length - 1; i < l.length; j = i++) { const [xi, yi] = l[i], [xj, yj] = l[j]; if (((yi > p[1]) !== (yj > p[1])) && (p[0] < (xj - xi) * (p[1] - yi) / (yj - yi) + xi)) c = !c; } return c; }
function toV(l, s, ox, oy) { return l.map(([x, y]) => new Vector2((x - ox) * s, -(y - oy) * s)); }
function buildShapes(D, s, ox, oy) {
  const solids = [], holes = [];
  D.loops.forEach((l, i) => (D.areas[i] > 0 ? solids : holes).push(l));
  return solids.map(sl => {
    const sh = new Shape(toV(sl, s, ox, oy));
    holes.filter(h => inside(h[0], sl)).forEach(h => sh.holes.push(new Path(toV(h, s, ox, oy))));
    let minx = 1e9, maxx = -1e9, miny = 1e9, maxy = -1e9; sl.forEach(([x, y]) => { minx = Math.min(minx, x); maxx = Math.max(maxx, x); miny = Math.min(miny, y); maxy = Math.max(maxy, y); });
    return { sh, minx: (minx - ox) * s, maxx: (maxx - ox) * s, cy: -((miny + maxy) / 2 - oy) * s, aspect: (maxx - minx) / (maxy - miny + 1e-6) };
  });
}

// MARK: 4.2 world units wide
const MS = 4.2 / SHAPES.mark.w;
const markGroup = new Group(); scene.add(markGroup);
const markPivot = new Group(); markGroup.add(markPivot);
{
  const [m] = buildShapes(SHAPES.mark, MS, SHAPES.mark.w / 2, SHAPES.mark.h / 2);
  const depth = 0.62;
  const geo = new ExtrudeGeometry(m.sh, { depth, bevelEnabled: true, bevelThickness: 0.1, bevelSize: 0.065, bevelSegments: 8, steps: 1 });
  geo.translate(0, 0, -depth / 2); geo.computeVertexNormals();
  markPivot.add(new Mesh(geo, [faceMat, sideMat]));
}

// WORDMARK: 6.2 world units wide, letters as separate meshes
const WS = 6.2 / SHAPES.word.w;
const wordGroup = new Group(); scene.add(wordGroup);
const letters = [];
{
  const parts = buildShapes(SHAPES.word, WS, SHAPES.word.w / 2, SHAPES.word.h / 2);
  const depth = 0.22;
  parts.forEach(p => {
    const dash = p.aspect > 6;
    const geo = new ExtrudeGeometry(p.sh, { depth, bevelEnabled: true, bevelThickness: 0.035, bevelSize: 0.022, bevelSegments: 4, steps: 1 });
    const cx = dash ? (p.minx < 0 ? p.maxx : p.minx) : (p.minx + p.maxx) / 2;
    geo.translate(-cx, -p.cy, -depth / 2); geo.computeVertexNormals();
    const mesh = new Mesh(geo, [faceMat, sideMat]);
    const holder = new Group(); holder.position.set(cx, p.cy, 0); holder.add(mesh); wordGroup.add(holder);
    letters.push({ holder, mesh, cx, cy: p.cy, dash, row: p.cy > 0 ? 0 : 1 });
  });
  // order: top row left→right, then bottom row
  letters.sort((a, b) => a.dash - b.dash || a.row - b.row || a.cx - b.cx);
}

/* glow + shockwave + embers */
function radialTex(stops) { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); stops.forEach(([o, col]) => gr.addColorStop(o, col)); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; return t; }
const glowTex = radialTex([[0, 'rgba(255,90,50,1)'], [.35, 'rgba(200,40,20,.45)'], [1, 'rgba(120,10,5,0)']]);
const glow = new Sprite(new SpriteMaterial({ map: glowTex, blending: AdditiveBlending, depthWrite: false, transparent: true, opacity: 0 }));
glow.position.set(0, 0, -2.5); glow.scale.set(14, 14, 1); scene.add(glow);
const ring = new Mesh(new RingGeometry(0.96, 1, 128), new MeshBasicMaterial({ color: 0xff5a3a, transparent: true, opacity: 0, blending: AdditiveBlending, depthWrite: false, side: DoubleSide }));
ring.position.z = -0.6; scene.add(ring);
const ring2 = ring.clone(); ring2.material = ring.material.clone(); scene.add(ring2);
const emberTex = radialTex([[0, 'rgba(255,200,150,1)'], [.3, 'rgba(255,110,60,.8)'], [1, 'rgba(255,60,20,0)']]);
const EMB = (() => { const r = rng(7); return Array.from({ length: 130 }, () => { const s = new Sprite(new SpriteMaterial({ map: emberTex, blending: AdditiveBlending, depthWrite: false, transparent: true })); scene.add(s); return { s, x: (r() - .5) * 26, y: (r() - .5) * 18, z: -9 + r() * 12, v: .25 + r() * .7, ph: r() * 6.28, sz: .05 + r() * .12, a: .35 + r() * .65 }; }); })();

/* ---------- overlay text ---------- */
const tagEl = document.getElementById('tag'), urlEl = document.getElementById('url'), fadeEl = document.getElementById('fade'), flashEl = document.getElementById('flash');
const anchor = new Vector3();
function placeAt(el, x, y, z) { anchor.set(x, y, z).project(camera); el.style.left = ((anchor.x * .5 + .5) * W) + 'px'; el.style.top = ((-anchor.y * .5 + .5) * H) + 'px'; }

/* ---------- timeline ---------- */
const D = PORTRAIT ? 1.45 : 1;   // camera distance factor for 9:16
const camX = kf([[0, 2.2], [1.2, 1.6], [3.5, 0], [12, 0]]);
const camY = kf([[0, .35], [1.2, .2], [3.5, 0], [6, 0], [7.2, -.55], [12, -.55]]);
const camZ = kf([[0, 4.6], [1.2, 4.4], [3.5, 12.5 * D, easeOut4], [6, 11.6 * D, x => x], [7.2, 14.2 * D], [12, 13.2 * D, x => x]]);
const lookY = kf([[0, 0], [6, 0], [7.2, -.55], [12, -.55]]);

window.seek = function (t) {
  t = clamp(t, 0, VIDEO.duration - 1e-6);
  // camera
  camera.position.set(camX(t), camY(t), camZ(t));
  camera.lookAt(0, lookY(t), 0);
  fill.position.copy(camera.position).add(new Vector3(-2, 2, 0));
  // mark rotation: edge-on drift, then decelerating spin landing face-on with a tiny overshoot
  let ry;
  if (t < 1.2) ry = -PI / 2 + 0.18 * Math.sin(t * 1.3);
  else { const k = seg(t, 1.2, 3.5); ry = lerp(-PI / 2 - 2 * PI + .18 * Math.sin(1.56), 0, back(easeOut(k) * 1, 0.6)); }
  if (t > 3.5) ry = 0.07 * Math.sin((t - 3.5) * 1.1) * (1 - seg(t, 5.7, 6.7));
  const rx = t < 3.5 ? -.12 * (1 - seg(t, 1.2, 3.5)) : 0.04 * Math.sin((t - 3.5) * 1.4);
  markPivot.rotation.set(rx, ry, 0);
  const lift = ease(seg(t, 5.7, 6.7));
  const sc = lerp(1, 0.6, lift);
  markGroup.scale.setScalar(sc);
  markGroup.position.set(0, lerp(0, 1.55, lift) + (t > 3.5 ? 0.06 * Math.sin((t - 3.5) * 1.6) : 0), 0);
  // word letters flip in
  wordGroup.position.set(0, -1.35, 0);
  letters.forEach((L, i) => {
    if (L.dash) {
      const k = easeOut4(seg(t, 7.0, 7.6));
      L.holder.scale.set(Math.max(k, 1e-3), 1, 1); L.holder.visible = k > 0.001; L.holder.rotation.set(0, 0, 0); L.holder.position.set(L.cx, L.cy, 0);
      return;
    }
    const a = 6.45 + i * 0.055, k = seg(t, a, a + .55);
    L.holder.visible = t >= a;
    const p = back(k, 1.2);
    L.holder.position.set(L.cx, L.cy + (1 - easeOut(k)) * -0.9, (1 - easeOut(k)) * 3.5);
    L.holder.rotation.set((1 - p) * PI * 0.55, (1 - p) * .3, 0);
    L.holder.scale.setScalar(lerp(.4, 1, easeOut(k)));
  });
  // light sweeps (glints)
  const g1 = seg(t, 4.3, 5.4), g2 = seg(t, 8.2, 9.4), g0 = seg(t, 0.1, 1.4);
  let si = 0, sx = 0;
  if (g0 > 0 && g0 < 1) { si = 3.2 * Math.sin(PI * g0); sx = lerp(-8, 8, g0); }
  if (g1 > 0 && g1 < 1) { si = 3.5 * Math.sin(PI * g1); sx = lerp(-10, 10, ease(g1)); }
  if (g2 > 0 && g2 < 1) { si = 3.5 * Math.sin(PI * g2); sx = lerp(-12, 12, ease(g2)); }
  sweep.intensity = si; sweep.position.set(sx, 3, 6); sweep.target.position.set(sx * .2, 0, 0);
  scene.environmentRotation.set(0, t * 0.12 - .3, 0);
  // impact fx
  const hu = t - 3.5;
  glow.material.opacity = (t < 3.5 ? .25 * seg(t, 1.5, 3.5) : .45 + .9 * Math.exp(-hu * 3)) * (1 - seg(t, 11.2, 12));
  glow.position.y = markGroup.position.y; glow.scale.setScalar((14 + 3 * Math.exp(-Math.max(hu, 0) * 3)) * (PORTRAIT ? 1.4 : 1));
  [ring, ring2].forEach((r, j) => { const u = hu - j * .12; const k = seg(u, 0, 1.3); r.visible = u > 0 && k < 1; r.scale.setScalar(1.8 + easeOut(k) * 9); r.material.opacity = (1 - k) * .9; });
  // embers
  EMB.forEach(e => { const y = ((e.y + e.v * t + 9) % 18 + 18) % 18 - 9; e.s.position.set(e.x + Math.sin(t * .8 + e.ph) * .4, y, e.z); e.s.scale.setScalar(e.sz); e.s.material.opacity = e.a * (.6 + .4 * Math.sin(t * 6 + e.ph * 3)) * seg(t, 0, 1.5) * (1 - seg(t, 11.2, 12)); });
  // flashes & overlay
  flashEl.style.opacity = .28 * Math.exp(-Math.max(hu, 0) * 9) * (t >= 3.5 ? 1 : 0);
  const tk = easeOut(seg(t, 8.5, 9.3)), uk = easeOut(seg(t, 8.9, 9.7));
  placeAt(tagEl, 0, -2.55, 0); placeAt(urlEl, 0, -3.15, 0);
  tagEl.style.opacity = tk; tagEl.style.transform = `translate(-50%,-50%) translateY(${(1 - tk) * 20}px)`; tagEl.style.letterSpacing = lerp(.6, .32, tk) + 'em';
  urlEl.style.opacity = uk; urlEl.style.transform = `translate(-50%,-50%) translateY(${(1 - uk) * 20}px)`;
  fadeEl.style.opacity = seg(t, 11.3, 12) + (1 - seg(t, 0, .4));
  renderer.render(scene, camera);
};

/* ===================== AUDIO ===================== */
window.buildAudio = async function (ctx) {
  const SR = ctx.sampleRate;
  const out = ctx.createGain(); out.gain.value = .8; out.connect(ctx.destination);
  const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -12; comp.ratio.value = 4; comp.connect(out);
  const bus = ctx.createGain(); bus.connect(comp);
  const rvLen = SR * 3.5, rv = ctx.createBuffer(2, rvLen, SR), rr = rng(13);
  for (let c = 0; c < 2; c++) { const d = rv.getChannelData(c); for (let i = 0; i < rvLen; i++) d[i] = (rr() * 2 - 1) * Math.pow(1 - i / rvLen, 2.4); }
  const conv = ctx.createConvolver(); conv.buffer = rv; const rvG = ctx.createGain(); rvG.gain.value = .45; conv.connect(rvG); rvG.connect(comp);
  const NB = ctx.createBuffer(1, SR * 4, SR); { const d = NB.getChannelData(0), r = rng(4); for (let i = 0; i < d.length; i++) d[i] = r() * 2 - 1; }
  const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
  const env = (g, t0, a, pk, dec) => { g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(pk, t0 + a); g.gain.exponentialRampToValueAtTime(.0001, t0 + a + dec); };
  const osc = (type, f, t0, dur, v, a = .005, wet = true) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.value = f; o.connect(g); g.connect(bus); if (wet) g.connect(conv); env(g, t0, a, v, dur); o.start(t0); o.stop(t0 + a + dur + .05); };
  const noise = (t0, dur, type, f, v, q = .7) => { const s = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = NB; fl.type = type; fl.frequency.value = f; fl.Q.value = q; s.connect(fl); fl.connect(g); g.connect(bus); g.connect(conv); env(g, t0, .003, v, dur); s.start(t0, (t0 * .37) % 3); s.stop(t0 + dur + .05); };
  const swoosh = (t0, t1, f0, f1, v) => { const s = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = NB; s.loop = true; fl.type = 'bandpass'; fl.Q.value = 2; fl.frequency.setValueAtTime(f0, t0); fl.frequency.exponentialRampToValueAtTime(f1, t1); s.connect(fl); fl.connect(g); g.connect(bus); g.connect(conv); g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(v, t0 + (t1 - t0) * .7); g.gain.exponentialRampToValueAtTime(.0001, t1); s.start(t0); s.stop(t1 + .05); return g; };
  // low drone bed 0 -> 3.5
  [33, 40].forEach(m => { const o = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain(); o.type = 'sawtooth'; o.frequency.value = mtof(m); f.type = 'lowpass'; f.frequency.setValueAtTime(150, 0); f.frequency.exponentialRampToValueAtTime(900, 3.4); o.connect(f); f.connect(g); g.connect(bus); g.gain.setValueAtTime(.0001, 0); g.gain.linearRampToValueAtTime(.05, 1); g.gain.linearRampToValueAtTime(.07, 3.4); g.gain.linearRampToValueAtTime(.0001, 3.55); o.start(0); o.stop(3.6); });
  swoosh(0.1, 1.4, 400, 2500, .06);
  // spin: pulsing whooshes that slow down with the rotation (one per half turn)
  const spinAt = k => 1.2 + 2.3 * (1 - Math.pow(1 - k, 1 / 3));
  for (let i = 1; i <= 5; i++) { const k = i / 5.2, tt = spinAt(k * .95); swoosh(tt - .22, tt + .2, 300, 3500, .16 * (1 - i * .1)); }
  swoosh(2.6, 3.5, 200, 6000, .2);
  // impact @3.5
  { const t0 = 3.5; const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(110, t0); o.frequency.exponentialRampToValueAtTime(30, t0 + 1.4); o.connect(g); g.connect(bus); env(g, t0, .004, 1, 2.4); o.start(t0); o.stop(t0 + 2.6);
    noise(t0, 1.6, 'lowpass', 2500, .5, .5); noise(t0, .12, 'bandpass', 1500, .5, 1);
    [1, 2.76, 5.4, 8.93, 13.3].forEach((r, i) => osc('sine', 330 * r, t0 + .01, 3.2 - i * .4, .05 / (1 + i * .4)));
    [57, 64, 69, 73, 76].forEach((m, i) => osc('sawtooth', mtof(m), t0 + .02, 4.5, .012)); }
  // shimmer pad 3.5 -> 12
  [57, 64, 69, 72, 76].forEach(m => { const o = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain(); o.type = 'triangle'; o.frequency.value = mtof(m); f.type = 'lowpass'; f.frequency.value = 3000; o.connect(f); f.connect(g); g.connect(bus); g.connect(conv); g.gain.setValueAtTime(.0001, 3.6); g.gain.linearRampToValueAtTime(.014, 5); g.gain.setValueAtTime(.014, 10.8); g.gain.linearRampToValueAtTime(.0001, 12); o.start(3.6); o.stop(12); });
  // glints
  const shing = t0 => { noise(t0, .7, 'highpass', 7000, .06, .7); osc('sine', 3520, t0 + .05, .9, .02); osc('sine', 5274, t0 + .1, .8, .012); };
  shing(4.55); shing(8.5);
  // letters
  swoosh(5.6, 6.5, 300, 3000, .12);
  for (let i = 0; i < 14; i++) { const tt = 6.45 + i * .055 + .3; noise(tt, .04, 'bandpass', 2500 + i * 120, .12, 2); osc('sine', mtof(76 + (i % 7) * 2), tt, .18, .02, .003); }
  swoosh(6.95, 7.6, 800, 5000, .06);
  // end chord
  [45, 57, 64, 69, 72, 76, 81].forEach((m, i) => osc('triangle', mtof(m), 8.45 + i * .03, 3.2, .03, .01));
};
document.fonts.ready.then(() => seek(0)); seek(0);

/* ===================== PREVIEW ===================== */
if (!RENDER) {
  const ui = document.getElementById('ui'); ui.style.display = 'flex';
  const fit = () => { const s = Math.min(innerWidth / W, (innerHeight - 52) / H); stageEl.style.transform = `scale(${s})`; stageEl.style.left = ((innerWidth - W * s) / 2) + 'px'; stageEl.style.top = ((innerHeight - 52 - H * s) / 2) + 'px'; };
  addEventListener('resize', fit); fit();
  let buf, ac, src, startAt = 0, offset = 0, playing = false; const pp = document.getElementById('pp'), sc = document.getElementById('scrub');
  async function play() { ac ??= new AudioContext(); if (!buf) { pp.textContent = '…'; const off = new OfflineAudioContext(2, Math.ceil(48000 * VIDEO.duration), 48000); await buildAudio(off); buf = await off.startRendering(); } src = ac.createBufferSource(); src.buffer = buf; src.connect(ac.destination); src.start(0, offset % VIDEO.duration); startAt = ac.currentTime; playing = true; pp.textContent = 'Pause'; }
  function pause() { if (!playing) return; offset += ac.currentTime - startAt; src.stop(); playing = false; pp.textContent = 'Play'; }
  const now = () => playing ? (offset + ac.currentTime - startAt) % VIDEO.duration : offset;
  pp.onclick = () => playing ? pause() : play();
  sc.oninput = e => { const was = playing; if (was) pause(); offset = e.target.value / 1000 * VIDEO.duration; if (was) play(); };
  (function loop() { const t = now(); seek(t); if (playing) sc.value = t / VIDEO.duration * 1000; requestAnimationFrame(loop); })();
}
