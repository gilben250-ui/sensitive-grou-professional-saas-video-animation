/* ============ S3NSITIVE GROUP — 3D BRAND FILM: PROJECTS & CLIENTS (36 s) ============
 0.0  Dark studio, camera on the edge of the 3D S; red light runs the bevel        | drone
 1.0  Mark whips round (decelerating spin)                                          | spin whooshes
 3.0  Lands face-on: shockwave, glow                                                | BIG impact
 3.6  Glint across the face                                                         | shing
 4.6  Mark spins away past camera; "SUCCESSFUL PROJECTS" title                      | whoosh, groove starts
 6.8  Station 1  UCI Road World Championships 2025 (3D photo panels)                | hit
 9.8  Station 2  African Caucus 2025                                                | hit
12.8  Station 3  Kigali International Peace Marathon                                | hit
15.8  Station 4  Sensitive PMC Golf League                                          | hit
18.8  Station 5  Visit Rwanda Golf Challenge                                        | hit
21.6  Fly to the client wall: "TRUSTED BY LEADING BRANDS"                            | whoosh
22.4  40 client logo tiles fly in and lock into a wall                               | 40 ticks
28.4  Wall breaks into twin orbit rings                                              | riser
29.6  3D S lands in the centre of the orbit                                         | BIG impact
30.8  Mark lifts; wordmark letters flip in; dashes draw                              | letter ticks
32.6  "IMPACTFUL SOLUTIONS." + www.sensitive.co.rw                                   | shing, chord
35.3  Fade to black                                                                 | ring out
===================================================================================== */
const SHAPES = __SHAPES__;
const PORTRAIT = location.search.includes('v=portrait');
const W = PORTRAIT ? 1080 : 1920, H = PORTRAIT ? 1920 : 1080;
window.VIDEO = { w: W, h: H, duration: 36 };
const RENDER = location.search.includes('render');

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = x => (x = clamp(x), x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const easeOut = x => (x = clamp(x), 1 - Math.pow(1 - x, 3));
const easeOut4 = x => (x = clamp(x), 1 - Math.pow(1 - x, 4));
const easeIn = x => (x = clamp(x), x * x * x);
const back = (x, c = 1.4) => { x = clamp(x); return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const lerp = (a, b, k) => a + (b - a) * k;
const seg = (t, a, b) => clamp((t - a) / (b - a));
const kf = keys => t => { if (t <= keys[0][0]) return keys[0][1]; for (let i = 1; i < keys.length; i++) { const [a, va] = keys[i - 1], [b, vb, e = ease] = keys[i]; if (t <= b) return lerp(va, vb, e((t - a) / (b - a))); } return keys[keys.length - 1][1]; };
const rng = s => () => (s = (s + 0x6D2B79F5) | 0, s = Math.imul(s ^ (s >>> 15), 1 | s), s ^= s + Math.imul(s ^ (s >>> 7), 61 | s), ((s ^ (s >>> 14)) >>> 0) / 4294967296);
const PI = Math.PI;
const $ = id => document.getElementById(id);

/* ---------- renderer / scene ---------- */
const stageEl = $('stage'); stageEl.style.width = W + 'px'; stageEl.style.height = H + 'px';
const renderer = new WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H);
renderer.toneMapping = ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05; renderer.outputColorSpace = SRGBColorSpace;
stageEl.insertBefore(renderer.domElement, stageEl.firstChild);
const scene = new Scene();
const camera = new PerspectiveCamera(PORTRAIT ? 50 : 32, W / H, 0.1, 400);
{
  const c = document.createElement('canvas'); c.width = c.height = 1024; const g = c.getContext('2d');
  const gr = g.createRadialGradient(512, 470, 30, 512, 512, 720); gr.addColorStop(0, '#3a0f0c'); gr.addColorStop(.35, '#1d0d0c'); gr.addColorStop(1, '#070506');
  g.fillStyle = gr; g.fillRect(0, 0, 1024, 1024); const tx = new CanvasTexture(c); tx.colorSpace = SRGBColorSpace; scene.background = tx;
}
{
  const env = new Scene();
  env.add(new Mesh(new BoxGeometry(30, 30, 30), new MeshBasicMaterial({ color: 0x0c0a0b, side: BackSide })));
  const panel = (w, h, col, x, y, z, ry = 0, rx = 0) => { const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color: col, side: DoubleSide })); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); env.add(m); };
  panel(14, 3, 0xffffff, 0, 12, 0, 0, PI / 2); panel(3, 16, 0xffffff, -13, 0, 4, PI / 2); panel(2, 16, 0xff3a24, 13, 0, 2, -PI / 2);
  panel(16, 2, 0xd92b1b, 0, -6, -13); panel(4, 10, 0xffe6dc, 6, 2, 13, PI);
  scene.environment = new PMREMGenerator(renderer).fromScene(env, 0.02).texture;
}
scene.add(new HemisphereLight(0xffffff, 0x220806, 0.35));
const key = new DirectionalLight(0xffffff, 1.5); scene.add(key); scene.add(key.target);
const fill = new DirectionalLight(0xfff4ee, 1.0); scene.add(fill); scene.add(fill.target);
const rimL = new PointLight(0xff2a14, 90, 40, 2), rimR = new PointLight(0xff4a26, 70, 40, 2); scene.add(rimL, rimR);
const sweep = new DirectionalLight(0xffffff, 0); scene.add(sweep); scene.add(sweep.target);

const faceMat = new MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.06, envMapIntensity: 0.9 });
const sideMat = new MeshPhysicalMaterial({ color: 0xc62e1f, roughness: 0.26, metalness: 0.9, clearcoat: 0.7, clearcoatRoughness: 0.15, envMapIntensity: 1.4 });

/* ---------- traced logo geometry ---------- */
function inside(p, l) { let c = false; for (let i = 0, j = l.length - 1; i < l.length; j = i++) { const [xi, yi] = l[i], [xj, yj] = l[j]; if (((yi > p[1]) !== (yj > p[1])) && (p[0] < (xj - xi) * (p[1] - yi) / (yj - yi) + xi)) c = !c; } return c; }
const toV = (l, s, ox, oy) => l.map(([x, y]) => new Vector2((x - ox) * s, -(y - oy) * s));
function buildShapes(D, s, ox, oy) {
  const solids = [], holes = []; D.loops.forEach((l, i) => (D.areas[i] > 0 ? solids : holes).push(l));
  return solids.map(sl => { const sh = new Shape(toV(sl, s, ox, oy)); holes.filter(h => inside(h[0], sl)).forEach(h => sh.holes.push(new Path(toV(h, s, ox, oy))));
    let a = 1e9, b = -1e9, c = 1e9, d = -1e9; sl.forEach(([x, y]) => { a = Math.min(a, x); b = Math.max(b, x); c = Math.min(c, y); d = Math.max(d, y); });
    return { sh, minx: (a - ox) * s, maxx: (b - ox) * s, cy: -((c + d) / 2 - oy) * s, aspect: (b - a) / (d - c + 1e-6) }; });
}
const markGroup = new Group(), markPivot = new Group(); markGroup.add(markPivot); scene.add(markGroup);
{ const MS = 4.2 / SHAPES.mark.w; const [m] = buildShapes(SHAPES.mark, MS, SHAPES.mark.w / 2, SHAPES.mark.h / 2);
  const geo = new ExtrudeGeometry(m.sh, { depth: .62, bevelEnabled: true, bevelThickness: .1, bevelSize: .065, bevelSegments: 8 }); geo.translate(0, 0, -.31); geo.computeVertexNormals();
  markPivot.add(new Mesh(geo, [faceMat, sideMat])); }
const wordGroup = new Group(); scene.add(wordGroup);
const letters = [];
{ const WS = 6.2 / SHAPES.word.w;
  buildShapes(SHAPES.word, WS, SHAPES.word.w / 2, SHAPES.word.h / 2).forEach(p => {
    const dash = p.aspect > 6, geo = new ExtrudeGeometry(p.sh, { depth: .22, bevelEnabled: true, bevelThickness: .035, bevelSize: .022, bevelSegments: 4 });
    const cx = dash ? (p.minx < 0 ? p.maxx : p.minx) : (p.minx + p.maxx) / 2; geo.translate(-cx, -p.cy, -.11); geo.computeVertexNormals();
    const holder = new Group(); holder.add(new Mesh(geo, [faceMat, sideMat])); wordGroup.add(holder);
    letters.push({ holder, cx, cy: p.cy, dash, row: p.cy > 0 ? 0 : 1 }); });
  letters.sort((a, b) => a.dash - b.dash || a.row - b.row || a.cx - b.cx); }

/* ---------- textured 3D cards (photos & logos) ---------- */
const texCache = {};
function tex(id) { if (texCache[id]) return texCache[id]; const t = new Texture($(id)); t.colorSpace = SRGBColorSpace; t.anisotropy = 8; t.needsUpdate = true; return (texCache[id] = t); }
function makeCard(texId, w, h, depth = .1, r = .14, frameMat = sideMat) {
  const s = new Shape(), x0 = -w / 2, y0 = -h / 2;
  s.moveTo(x0 + r, y0); s.lineTo(x0 + w - r, y0); s.quadraticCurveTo(x0 + w, y0, x0 + w, y0 + r); s.lineTo(x0 + w, y0 + h - r); s.quadraticCurveTo(x0 + w, y0 + h, x0 + w - r, y0 + h);
  s.lineTo(x0 + r, y0 + h); s.quadraticCurveTo(x0, y0 + h, x0, y0 + h - r); s.lineTo(x0, y0 + r); s.quadraticCurveTo(x0, y0, x0 + r, y0);
  const geo = new ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelThickness: .03, bevelSize: .03, bevelSegments: 3, curveSegments: 6 });
  geo.translate(0, 0, -depth / 2);
  const pos = geo.attributes.position, uv = geo.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (pos.getX(i) - x0) / w, (pos.getY(i) - y0) / h);
  geo.computeVertexNormals();
  const m = new MeshStandardMaterial({ map: tex(texId), roughness: .45, metalness: 0, envMapIntensity: .35 });
  return new Mesh(geo, [m, frameMat]);
}
const imgAspect = id => $(id).naturalWidth / $(id).naturalHeight;

/* ---------- project stations ---------- */
const PROJECTS = [
  { lab: 'PROJECT 01 &nbsp;·&nbsp; SPORTS', title: 'UCI ROAD WORLD<br>CHAMPIONSHIPS <span class="red">2025</span>', sub: 'Kigali, Rwanda — the first African city to host the Worlds.',
    cards: [['uci_podium', 1.0, 0.1, 0, 5.2], ['uci_c1', 3.9, 2.0, 1.3, 2.1], ['uci_c3', -1.3, -1.95, 1.6, 2.0], ['uci_top', 2.6, -2.3, -1.6, 2.6]] },
  { lab: 'PROJECT 02 &nbsp;·&nbsp; CONFERENCE', title: 'AFRICAN<br>CAUCUS <span class="red">2025</span>', sub: 'Bangui, CAR — IMF &amp; World Bank Group African Governors.',
    cards: [['caucus_room', 1.0, .55, 0, 5.4], ['caucus_stage', 2.3, -1.9, 1.3, 3.6]] },
  { lab: 'PROJECT 03 &nbsp;·&nbsp; SPORTS', title: 'KIGALI INTERNATIONAL<br><span class="red">PEACE</span> MARATHON', sub: 'Kigali — 8 June 2025.',
    cards: [['mara_pod', -.1, .9, .4, 2.6], ['mara_1', 2.8, .6, -.2, 2.6], ['mara_2', 1.3, -1.5, 1.2, 2.4], ['golf_putt', 4.4, -1.6, -1.8, 0.001]] },
  { lab: 'PROJECT 04 &nbsp;·&nbsp; PARTNERSHIP', title: 'SENSITIVE PMC<br>GOLF <span class="red">LEAGUE</span>', sub: 'Regional golf league &amp; S Magazine.',
    cards: [['partners', 1.0, .55, 0, 5.4], ['golf_swing', -.6, -1.75, 1.3, 2.3], ['golf_trophy', 2.6, -1.85, 1.5, 2.3]] },
  { lab: 'PROJECT 05 &nbsp;·&nbsp; GALA', title: 'VISIT RWANDA<br>GOLF <span class="red">CHALLENGE</span>', sub: 'Sponsors gala &amp; prize-giving night.',
    cards: [['gala_stage', 1.0, .45, 0, 5.2], ['gala_1', 3.7, -1.8, 1.3, 2.1], ['gala_6', -1.0, -1.9, 1.5, 2.1]] }];
const ST0 = 6.8, STEP = 3.0;
const stationC = i => new Vector3(18 * (i + 1), i % 2 ? -.5 : .5, i % 2 ? -1.5 : 0);
const cards = [];
PROJECTS.forEach((p, i) => { const C = stationC(i);
  p.cards.forEach(([id, x, y, z, w], j) => { if (w < .01) return; const h = w / imgAspect(id), m = makeCard(id, w, h); const g = new Group(); g.add(m); g.position.set(C.x + x, C.y + y, C.z + z); scene.add(g);
    cards.push({ g, m, i, j, base: g.position.clone(), ph: i * 1.7 + j }); }); });

/* ---------- client logo wall ---------- */
const WALL = new Vector3(122, 0, 0), NL = 40, COLS = 8, TW = 1.7, TH = 0.96, GX = 1.92, GY = 1.12;
const tiles = [];
{ const r = rng(55);
  for (let k = 0; k < NL; k++) { const m = makeCard('lg' + k, TW, TH, .08, .1, sideMat); const g = new Group(); g.add(m); scene.add(g);
    const c = k % COLS, row = Math.floor(k / COLS);
    const grid = new Vector3(WALL.x + (c - (COLS - 1) / 2) * GX, WALL.y + ((NL / COLS - 1) / 2 - row) * GY + .2, WALL.z);
    const th = r() * 6.283, ph = (r() - .5) * 2.4, R = 18 + r() * 14;
    const from = new Vector3(WALL.x + Math.cos(th) * R, WALL.y + Math.sin(ph) * R * .6, WALL.z + Math.sin(th) * R - 4);
    tiles.push({ g, grid, from, rot: [(r() - .5) * 8, (r() - .5) * 8, (r() - .5) * 6], d: 22.4 + k * .045 + r() * .25, ring: k % 2, ang: (Math.floor(k / 2) / (NL / 2)) * 6.283 }); } }

/* ---------- fx ---------- */
function radialTex(stops) { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); stops.forEach(([o, col]) => gr.addColorStop(o, col)); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; return t; }
const glow = new Sprite(new SpriteMaterial({ map: radialTex([[0, 'rgba(255,90,50,1)'], [.35, 'rgba(200,40,20,.45)'], [1, 'rgba(120,10,5,0)']]), blending: AdditiveBlending, depthWrite: false, transparent: true, opacity: 0 })); scene.add(glow);
const rings = [0, 1].map(() => { const r = new Mesh(new RingGeometry(.96, 1, 128), new MeshBasicMaterial({ color: 0xff5a3a, transparent: true, opacity: 0, blending: AdditiveBlending, depthWrite: false, side: DoubleSide })); scene.add(r); return r; });
const emberTex = radialTex([[0, 'rgba(255,200,150,1)'], [.3, 'rgba(255,110,60,.8)'], [1, 'rgba(255,60,20,0)']]);
const EMB = (() => { const r = rng(7); return Array.from({ length: 140 }, () => { const s = new Sprite(new SpriteMaterial({ map: emberTex, blending: AdditiveBlending, depthWrite: false, transparent: true })); scene.add(s); return { s, x: (r() - .5) * 28, y: (r() - .5) * 18, z: -10 + r() * 10, v: .25 + r() * .7, ph: r() * 6.28, sz: .05 + r() * .12, a: .35 + r() * .65 }; }); })();

/* ---------- camera path ---------- */
const D = PORTRAIT ? 1.55 : 1;
const OFF = PORTRAIT ? new Vector3(1.5, -1.6, 13.5) : new Vector3(-2.5, .1, 10.6);    // camera offset from station centre
const LOOK = PORTRAIT ? new Vector3(1.5, -1.6, 0) : new Vector3(-2.5, 0, 0);
const camKeys = { x: [[0, 2.2], [1.0, 1.6], [3.0, 0], [4.6, 0]], y: [[0, .35], [1.0, .2], [3.0, 0], [4.6, 0]], z: [[0, 4.6], [1.0, 4.4], [3.0, 12.5 * D, easeOut4], [4.6, 12 * D, x => x]] };
const lookKeys = { x: [[0, 0], [4.6, 0]], y: [[0, 0], [4.6, 0]], z: [[0, 0], [4.6, 0]] };
PROJECTS.forEach((p, i) => { const C = stationC(i), a = ST0 + i * STEP, prev = i === 0 ? 4.6 : a - STEP + 2.3;
  const push = (k, v, e) => { camKeys[k].push([prev + .0001, camKeys[k][camKeys[k].length - 1][1]]); };
  ['x', 'y', 'z'].forEach(k => { camKeys[k].push([a, C[k] + OFF[k], ease]); camKeys[k].push([a + 2.25, C[k] + OFF[k] + (k === 'z' ? -.3 : 0), x => x]); lookKeys[k].push([a, C[k] + LOOK[k], ease]); lookKeys[k].push([a + 2.25, C[k] + LOOK[k], x => x]); });
});
// to the wall
const WALLCAM = new Vector3(WALL.x, WALL.y + .2, WALL.z + (PORTRAIT ? 26 : 13.5));
camKeys.x.push([22.4, WALL.x - 3, ease], [28.2, WALL.x + 1.2, x => x], [29.6, WALL.x, ease], [36, WALL.x, x => x]);
camKeys.y.push([22.4, WALL.y + 1.2, ease], [28.2, WALL.y + .4, x => x], [29.6, WALL.y + 1.4, ease], [30.8, WALL.y + .2, ease], [36, WALL.y + .2, x => x]);
camKeys.z.push([22.4, WALLCAM.z + 3, ease], [28.2, WALLCAM.z, x => x], [29.6, WALL.z + 17 * D, ease], [30.8, WALL.z + 15.5 * D, ease], [36, WALL.z + 14.2 * D, x => x]);
lookKeys.x.push([22.4, WALL.x, ease], [36, WALL.x, x => x]);
lookKeys.y.push([22.4, WALL.y, ease], [29.6, WALL.y, ease], [30.8, WALL.y - .55, ease], [36, WALL.y - .55, x => x]);
lookKeys.z.push([22.4, WALL.z, ease], [36, WALL.z, x => x]);
// make each travel start from where the previous hold ended (insert hold-end keys already present); build functions
const CX = kf(camKeys.x), CY = kf(camKeys.y), CZ = kf(camKeys.z), LX = kf(lookKeys.x), LY = kf(lookKeys.y), LZ = kf(lookKeys.z);

/* ---------- overlays ---------- */
const anchor = new Vector3();
function project(x, y, z) { camera.updateMatrixWorld(); anchor.set(x, y, z).project(camera); return [(anchor.x * .5 + .5) * W, (-anchor.y * .5 + .5) * H]; }
function rise(el, u, d = 40, base = '') { const p = easeOut(seg(u, 0, .5)); el.style.opacity = p; el.style.transform = `${base} translateY(${(1 - p) * d}px)`; }
function slam(el, u, k = 1.25, base = '') { const p = easeOut4(seg(u, 0, .4)); el.style.opacity = clamp(u / .08); el.style.transform = `${base} scale(${lerp(k, 1, p)})`; el.style.filter = p < .97 ? `blur(${(1 - p) * 12}px)` : 'none'; }

window.seek = function (t) {
  t = clamp(t, 0, VIDEO.duration - 1e-6);
  camera.position.set(CX(t), CY(t), CZ(t)); camera.lookAt(LX(t), LY(t), LZ(t));
  key.position.copy(camera.position).add(new Vector3(5, 7, 4)); key.target.position.set(LX(t), LY(t), LZ(t));
  fill.position.copy(camera.position).add(new Vector3(-3, 2, 0)); fill.target.position.copy(key.target.position);
  const focus = new Vector3(LX(t), LY(t), LZ(t));
  rimL.position.copy(focus).add(new Vector3(-6, 3, -3.5)); rimR.position.copy(focus).add(new Vector3(6, -3, -3));
  scene.environmentRotation.set(0, t * .12 - .3, 0);

  /* --- mark: intro spin, exit, finale --- */
  let ry, rx = 0, mpos = new Vector3(), msc = 1, vis = true;
  if (t < 4.6) {
    ry = t < 1.0 ? -PI / 2 + .18 * Math.sin(t * 1.3) : lerp(-PI / 2 - 2 * PI + .18 * Math.sin(1.3), 0, back(easeOut(seg(t, 1.0, 3.0)), .6));
    if (t > 3.0) ry = .06 * Math.sin((t - 3) * 1.2);
    rx = t < 3.0 ? -.12 * (1 - seg(t, 1, 3)) : .04 * Math.sin((t - 3) * 1.4);
    const ex = easeIn(seg(t, 4.2, 5.0)); mpos.set(-ex * 7, ex * 1.5, ex * 9); ry += ex * 2.2;
  } else if (t < 28.8) vis = false;
  else {
    const k = seg(t, 28.8, 29.6); mpos.set(WALL.x, WALL.y, WALL.z + lerp(16, 0, easeOut4(k)));
    ry = lerp(-3 * PI, 0, back(easeOut(k), .5)) + (t > 29.6 ? .06 * Math.sin((t - 29.6) * 1.2) * (1 - seg(t, 30.6, 31.4)) : 0);
    const lift = ease(seg(t, 30.6, 31.5)); msc = lerp(1, .6, lift); mpos.y += lerp(0, 1.55, lift) + (t > 29.6 ? .05 * Math.sin((t - 29.6) * 1.6) : 0);
    rx = .03 * Math.sin((t - 28.8) * 1.4);
  }
  markGroup.visible = vis; markGroup.position.copy(mpos); markGroup.scale.setScalar(msc); markPivot.rotation.set(rx, ry, 0);

  /* --- wordmark letters (finale) --- */
  wordGroup.visible = t > 30.6; wordGroup.position.set(WALL.x, WALL.y - 1.35, WALL.z);
  letters.forEach((L, i) => {
    if (L.dash) { const k = easeOut4(seg(t, 31.6, 32.2)); L.holder.visible = k > .001; L.holder.scale.set(Math.max(k, 1e-3), 1, 1); L.holder.position.set(L.cx, L.cy, 0); L.holder.rotation.set(0, 0, 0); return; }
    const a = 30.95 + i * .055, k = seg(t, a, a + .55), p = back(k, 1.2);
    L.holder.visible = t >= a; L.holder.position.set(L.cx, L.cy - (1 - easeOut(k)) * .9, (1 - easeOut(k)) * 3.5);
    L.holder.rotation.set((1 - p) * PI * .55, (1 - p) * .3, 0); L.holder.scale.setScalar(lerp(.4, 1, easeOut(k)));
  });

  /* --- project cards: pop in as camera approaches, float --- */
  cards.forEach(c => { const a = ST0 + c.i * STEP - .55 + c.j * .1, k = seg(t, a, a + .6), p = back(k, 1.1);
    c.g.visible = t > a - .01 && t < ST0 + c.i * STEP + 3.4;
    c.g.position.set(c.base.x, c.base.y + .08 * Math.sin(t * 1.3 + c.ph) - (1 - easeOut(k)) * 1.2, c.base.z - (1 - easeOut(k)) * 3);
    c.g.rotation.set(.06 * Math.sin(t * .9 + c.ph) + (1 - p) * .9, -.12 + .08 * Math.sin(t * .7 + c.ph * 2) + (1 - p) * -.8, (c.j % 2 ? .03 : -.03));
    c.g.scale.setScalar(Math.max(.001, lerp(.6, 1, p))); });

  /* --- client tiles: fly into wall, then twin orbit rings --- */
  const orbitK = ease(seg(t, 28.2, 29.5));
  tiles.forEach((T, k) => { const f = seg(t, T.d, T.d + .9), p = easeOut4(f);
    T.g.visible = t >= T.d - .01;
    const wall = new Vector3().lerpVectors(T.from, T.grid, p);
    const wob = t > T.d + .9 ? .05 * Math.sin(t * 2 + k) : 0;
    let pos = wall, rot = [T.rot[0] * (1 - p) + wob, T.rot[1] * (1 - p) + .12 * Math.sin(t * .8 + k * .3) * seg(t, 24, 25), T.rot[2] * (1 - p)];
    if (orbitK > 0) {
      const Rx = PORTRAIT ? 6.3 : 8.2, Ry = PORTRAIT ? 8.6 : 5.3, rr = T.ring ? 1 : .9, ang = T.ang + (T.ring ? .16 : 0) + (t - 28.2) * (T.ring ? .16 : -.12);
      const o = new Vector3(Math.cos(ang) * Rx * rr, Math.sin(ang) * Ry * rr - .2, -5 - (T.ring ? 0 : 1.2) + .4 * Math.sin(ang * 3 + t));
      o.add(WALL);
      pos = new Vector3().lerpVectors(wall, o, orbitK);
      rot = rot.map(v => v * (1 - orbitK));
    }
    T.g.position.copy(pos); T.g.rotation.set(...rot);
    if (orbitK > 0) { const q = T.g.quaternion.clone(); T.g.quaternion.slerpQuaternions(q, camera.quaternion, orbitK); }
    { const bad = !PORTRAIT && pos.y < WALL.y - 2.6 && Math.abs(pos.x - WALL.x) < 5.2, o = bad ? 1 - seg(t, 32.3, 32.9) : 1; T.g.userData.o = o; }
    T.g.scale.setScalar(easeIn(T.g.userData.o ?? 1) * lerp(.5, 1, p) * lerp(1, .78, orbitK) * (1 - .5 * seg(t, 35.0, 36)));
  });

  /* --- glints, glow, rings, embers --- */
  let si = 0, sx = 0; [[.1, 1.4, 8], [3.4, 4.4, 10], [24.6, 26, 14], [32.4, 33.6, 12]].forEach(([a, b, r]) => { const g = seg(t, a, b); if (g > 0 && g < 1) { si = 3.4 * Math.sin(PI * g); sx = lerp(-r, r, ease(g)); } });
  sweep.intensity = si; sweep.position.copy(focus).add(new Vector3(sx, 3, 6)); sweep.target.position.copy(focus).add(new Vector3(sx * .2, 0, 0));
  const hu = t < 29.6 ? t - 3.0 : t - 29.6, inIntro = t < 6, inFin = t > 28.6;
  glow.visible = inIntro || inFin; glow.position.set(markGroup.position.x, markGroup.position.y, (inFin ? WALL.z : 0) - 2.5);
  glow.material.opacity = (inIntro ? (t < 3 ? .25 * seg(t, 1.2, 3) : .45 + .9 * Math.exp(-hu * 3)) * (1 - seg(t, 4.4, 5.2)) : (t < 29.6 ? .25 * seg(t, 28.6, 29.6) : .45 + .9 * Math.exp(-hu * 3))) * (1 - seg(t, 35.2, 36));
  glow.scale.setScalar((14 + 3 * Math.exp(-Math.max(hu, 0) * 3)) * (PORTRAIT ? 1.4 : 1));
  rings.forEach((r, j) => { const u = hu - j * .12, k = seg(u, 0, 1.3); r.visible = (inIntro && t >= 3) || (inFin && t >= 29.6) ? (u > 0 && k < 1) : false; r.position.set(markGroup.position.x, markGroup.position.y, (inFin ? WALL.z : 0) - .6); r.scale.setScalar(1.8 + easeOut(k) * 9); r.material.opacity = (1 - k) * .9; });
  EMB.forEach(e => { const y = ((e.y + e.v * t + 9) % 18 + 18) % 18 - 9; e.s.position.set(focus.x + e.x + Math.sin(t * .8 + e.ph) * .4, focus.y + y, focus.z + e.z); e.s.scale.setScalar(e.sz); e.s.material.opacity = e.a * (.6 + .4 * Math.sin(t * 6 + e.ph * 3)) * seg(t, 0, 1.5) * (1 - seg(t, 35.2, 36)); });
  $('flash').style.opacity = .28 * Math.max(t >= 3 ? Math.exp(-(t - 3) * 9) : 0, t >= 29.6 ? Math.exp(-(t - 29.6) * 9) : 0);

  /* --- overlays --- */
  const sp = $('spTitle'); { const u = t - 4.7; sp.style.display = u > 0 && u < 2.3 ? 'block' : 'none'; if (u > 0) { slam(sp, u, 1.3, 'translate(-50%,-50%)'); sp.style.opacity = Math.min(+sp.style.opacity, 1 - seg(u, 1.8, 2.25)); } }
  const pi = clamp(Math.floor((t - ST0 + .2) / STEP), 0, 4), pu = t - (ST0 + pi * STEP);
  const pin = t > ST0 - .2 && t < ST0 + 5 * STEP - .55;
  $('proj').style.display = pin ? 'block' : 'none';
  if (pin) { const P = PROJECTS[pi]; $('pLab').innerHTML = P.lab; $('pTitle').innerHTML = P.title; $('pSub').innerHTML = P.sub; $('pNum').textContent = '0' + (pi + 1) + ' / 05';
    rise($('pLab'), pu - .05, 20); slam($('pTitle'), pu - .1, 1.15); $('pTitle').style.transformOrigin = '0 50%'; $('pBar').style.width = (260 * easeOut4(seg(pu, .3, .8))) + 'px'; rise($('pSub'), pu - .45, 24); rise($('pNum'), pu - .2, 16);
    $('proj').style.opacity = 1 - seg(pu, 2.1, 2.4); }
  const tb = $('tbTitle'), tu = t - 21.9; tb.style.display = tu > 0 && t < 28.3 ? 'block' : 'none'; if (tu > 0) { slam(tb, tu, 1.25, 'translateX(-50%)'); tb.style.opacity = Math.min(+tb.style.opacity, 1 - seg(t, 27.8, 28.3)); }
  const cnt = $('tbCount'); cnt.style.display = tb.style.display; if (tu > 0) { rise(cnt, tu - .4, 20, 'translateX(-50%)'); cnt.style.opacity = Math.min(+cnt.style.opacity, 1 - seg(t, 27.8, 28.3)); }
  const tk = easeOut(seg(t, 32.7, 33.5)), uk = easeOut(seg(t, 33.1, 33.9));
  const [tx_, ty_] = project(WALL.x, WALL.y - 2.95, WALL.z), [ux, uy] = project(WALL.x, WALL.y - 3.5, WALL.z);
  const tag = $('tag'), url = $('url'); tag.style.left = tx_ + 'px'; tag.style.top = ty_ + 'px'; url.style.left = ux + 'px'; url.style.top = uy + 'px';
  tag.style.opacity = tk; tag.style.transform = `translate(-50%,-50%) translateY(${(1 - tk) * 20}px)`; tag.style.letterSpacing = lerp(.6, .32, tk) + 'em';
  url.style.opacity = uk; url.style.transform = `translate(-50%,-50%) translateY(${(1 - uk) * 20}px)`;
  $('fade').style.opacity = seg(t, 35.3, 36) + (1 - seg(t, 0, .4));
  renderer.render(scene, camera);
};

/* ===================== AUDIO ===================== */
window.buildAudio = async function (ctx) {
  const SR = ctx.sampleRate;
  const out = ctx.createGain(); out.gain.value = .8; out.connect(ctx.destination);
  const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -12; comp.ratio.value = 4; comp.connect(out);
  const bus = ctx.createGain(); bus.connect(comp);
  const rvLen = SR * 3.2, rv = ctx.createBuffer(2, rvLen, SR), rr = rng(13);
  for (let c = 0; c < 2; c++) { const d = rv.getChannelData(c); for (let i = 0; i < rvLen; i++) d[i] = (rr() * 2 - 1) * Math.pow(1 - i / rvLen, 2.5); }
  const conv = ctx.createConvolver(); conv.buffer = rv; const rvG = ctx.createGain(); rvG.gain.value = .4; conv.connect(rvG); rvG.connect(comp);
  const NB = ctx.createBuffer(1, SR * 4, SR); { const d = NB.getChannelData(0), r = rng(4); for (let i = 0; i < d.length; i++) d[i] = r() * 2 - 1; }
  const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
  const env = (g, t0, a, pk, dec) => { g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(pk, t0 + a); g.gain.exponentialRampToValueAtTime(.0001, t0 + a + dec); };
  const osc = (type, f, t0, dur, v, a = .005, wet = true) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.value = f; o.connect(g); g.connect(bus); if (wet) g.connect(conv); env(g, t0, a, v, dur); o.start(t0); o.stop(t0 + a + dur + .05); };
  const noise = (t0, dur, type, f, v, q = .7, wet = true) => { const s = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = NB; fl.type = type; fl.frequency.value = f; fl.Q.value = q; s.connect(fl); fl.connect(g); g.connect(bus); if (wet) g.connect(conv); env(g, t0, .003, v, dur); s.start(t0, (t0 * .37) % 3); s.stop(t0 + dur + .05); };
  const swoosh = (t0, t1, f0, f1, v) => { const s = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = NB; s.loop = true; fl.type = 'bandpass'; fl.Q.value = 2; fl.frequency.setValueAtTime(f0, t0); fl.frequency.exponentialRampToValueAtTime(f1, t1); s.connect(fl); fl.connect(g); g.connect(bus); g.connect(conv); g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(v, t0 + (t1 - t0) * .7); g.gain.exponentialRampToValueAtTime(.0001, t1); s.start(t0); s.stop(t1 + .05); };
  const impact = (t0, big) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(big ? 110 : 120, t0); o.frequency.exponentialRampToValueAtTime(30, t0 + (big ? 1.4 : .5)); o.connect(g); g.connect(bus); env(g, t0, .004, big ? 1 : .6, big ? 2.4 : .7); o.start(t0); o.stop(t0 + 2.6); noise(t0, big ? 1.5 : .4, 'lowpass', 2500, big ? .5 : .25, .5); noise(t0, .1, 'bandpass', 1500, big ? .5 : .3, 1);
    if (big) [1, 2.76, 5.4, 8.93, 13.3].forEach((r, i) => osc('sine', 330 * r, t0 + .01, 3 - i * .4, .05 / (1 + i * .4))); };
  const shing = t0 => { noise(t0, .7, 'highpass', 7000, .06, .7); osc('sine', 3520, t0 + .05, .9, .02); osc('sine', 5274, t0 + .1, .8, .012); };
  const kick = (t0, v = .7) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(150, t0); o.frequency.exponentialRampToValueAtTime(42, t0 + .13); o.connect(g); g.connect(bus); env(g, t0, .003, v, .32); o.start(t0); o.stop(t0 + .4); };
  // intro
  [33, 40].forEach(m => { const o = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain(); o.type = 'sawtooth'; o.frequency.value = mtof(m); f.type = 'lowpass'; f.frequency.setValueAtTime(150, 0); f.frequency.exponentialRampToValueAtTime(900, 2.9); o.connect(f); f.connect(g); g.connect(bus); g.gain.setValueAtTime(.0001, 0); g.gain.linearRampToValueAtTime(.05, 1); g.gain.linearRampToValueAtTime(.07, 2.9); g.gain.linearRampToValueAtTime(.0001, 3.05); o.start(0); o.stop(3.1); });
  swoosh(.1, 1.3, 400, 2500, .06);
  for (let i = 1; i <= 5; i++) { const k = i / 5.2 * .95, tt = 1.0 + 2.0 * (1 - Math.pow(1 - k, 1 / 3)); swoosh(tt - .22, tt + .2, 300, 3500, .16 * (1 - i * .1)); }
  swoosh(2.2, 3.0, 200, 6000, .2); impact(3.0, true); shing(3.55);
  swoosh(4.2, 5.1, 300, 4000, .2);
  // stations
  for (let i = 0; i < 5; i++) { const a = ST0 + i * STEP; swoosh(a - .9, a - .05, 300, 3000, .12); impact(a, false); }
  swoosh(21.3, 22.4, 300, 4000, .16);
  for (let k = 0; k < 40; k++) { const tt = tiles[k].d + .85; noise(tt, .03, 'bandpass', 2200 + (k % 8) * 260, .09, 2, false); }
  shing(24.8);
  // orbit riser + finale
  swoosh(27.6, 29.6, 200, 6000, .22); impact(29.6, true);
  swoosh(30.4, 31.2, 300, 3000, .12);
  for (let i = 0; i < 14; i++) { const tt = 30.95 + i * .055 + .3; noise(tt, .04, 'bandpass', 2500 + i * 120, .12, 2); osc('sine', mtof(76 + (i % 7) * 2), tt, .18, .02, .003); }
  swoosh(31.5, 32.2, 800, 5000, .06); shing(32.6);
  [45, 57, 64, 69, 72, 76, 81].forEach((m, i) => osc('triangle', mtof(m), 32.65 + i * .03, 3.2, .028, .01));
  // groove 120 BPM A-minor-ish, 4.6 -> 28.6 (stations), light pulse until 34
  const CH = [[45, [57, 60, 64]], [41, [57, 60, 65]], [48, [55, 60, 64]], [43, [55, 59, 62]]];
  for (let bar = 0; ; bar++) { const t0 = 4.8 + bar * 2; if (t0 >= 28.6) break; const [root, ch] = CH[bar % 4];
    for (let s = 0; s < 8; s++) { const tt = t0 + s * .25; if (tt >= 28.6) break; const o = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain(); o.type = 'sawtooth'; o.frequency.value = mtof(root - 12); f.type = 'lowpass'; f.frequency.value = 480; o.connect(f); f.connect(g); g.connect(bus); env(g, tt + .01, .01, .18, .18); o.start(tt); o.stop(tt + .25);
      const pat = [0, 1, 2, 1, 0, 2, 1, 2]; const o2 = ctx.createOscillator(), f2 = ctx.createBiquadFilter(), g2 = ctx.createGain(); o2.type = 'sawtooth'; o2.frequency.value = mtof(ch[pat[s]] + 12); f2.type = 'lowpass'; f2.frequency.setValueAtTime(4000, tt); f2.frequency.exponentialRampToValueAtTime(700, tt + .25); o2.connect(f2); f2.connect(g2); g2.connect(bus); g2.connect(conv); env(g2, tt, .004, s % 2 ? .025 : .035, .25); o2.start(tt); o2.stop(tt + .35); }
    ch.forEach(m => { const o = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain(); o.type = 'sawtooth'; o.frequency.value = mtof(m); f.type = 'lowpass'; f.frequency.value = 900; o.connect(f); f.connect(g); g.connect(bus); g.connect(conv); g.gain.setValueAtTime(.0001, t0); g.gain.linearRampToValueAtTime(.012, t0 + .3); g.gain.linearRampToValueAtTime(.0001, t0 + 2.05); o.start(t0); o.stop(t0 + 2.1); }); }
  for (let k = 0; 4.8 + k * .5 < 28.4; k++) { const tt = 4.8 + k * .5; if (![6.8, 9.8, 12.8, 15.8, 18.8].some(s => Math.abs(s - tt) < .05)) kick(tt, tt < 6.8 ? .45 : .65); noise(tt + .25, .04, 'highpass', 8500, .05, .7, false); if (k % 2 === 1 && tt > 6.8) { for (let q = 0; q < 3; q++) noise(tt + q * .012, .09, 'bandpass', 1500, .12, 1.2); } }
  [57, 64, 69, 72, 76].forEach(m => { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'triangle'; o.frequency.value = mtof(m); o.connect(g); g.connect(bus); g.connect(conv); g.gain.setValueAtTime(.0001, 29.6); g.gain.linearRampToValueAtTime(.012, 31); g.gain.setValueAtTime(.012, 34.6); g.gain.linearRampToValueAtTime(.0001, 36); o.start(29.6); o.stop(36); });
};
document.fonts.ready.then(() => seek(0)); seek(0);

/* ===================== PREVIEW ===================== */
if (!RENDER) {
  $('ui').style.display = 'flex';
  const fit = () => { const s = Math.min(innerWidth / W, (innerHeight - 52) / H); stageEl.style.transform = `scale(${s})`; stageEl.style.left = ((innerWidth - W * s) / 2) + 'px'; stageEl.style.top = ((innerHeight - 52 - H * s) / 2) + 'px'; };
  addEventListener('resize', fit); fit();
  let buf, ac, src, startAt = 0, offset = 0, playing = false; const pp = $('pp'), sc = $('scrub');
  async function play() { ac ??= new AudioContext(); if (!buf) { pp.textContent = '…'; const off = new OfflineAudioContext(2, Math.ceil(48000 * VIDEO.duration), 48000); await buildAudio(off); buf = await off.startRendering(); } src = ac.createBufferSource(); src.buffer = buf; src.connect(ac.destination); src.start(0, offset % VIDEO.duration); startAt = ac.currentTime; playing = true; pp.textContent = 'Pause'; }
  function pause() { if (!playing) return; offset += ac.currentTime - startAt; src.stop(); playing = false; pp.textContent = 'Play'; }
  const now = () => playing ? (offset + ac.currentTime - startAt) % VIDEO.duration : offset;
  pp.onclick = () => playing ? pause() : play();
  sc.oninput = e => { const was = playing; if (was) pause(); offset = e.target.value / 1000 * VIDEO.duration; if (was) play(); };
  (function loop() { const t = now(); seek(t); if (playing) sc.value = t / VIDEO.duration * 1000; requestAnimationFrame(loop); })();
}
