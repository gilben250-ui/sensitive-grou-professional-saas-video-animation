/* ======================= 3D world: Kigali at sunset (metres) ======================= */
renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFSoftShadowMap;
const WS = new Scene();
const wcam = new PerspectiveCamera(40, W / H, .1, 3000);
const SUNDIR = new Vector3(-.32, .07, -1).normalize();
const skyShader = (blue) => new ShaderMaterial({ side: BackSide, depthWrite: false, fog: false,
  uniforms: { sun: { value: SUNDIR } },
  vertexShader: `varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
  fragmentShader: blue ? `varying vec3 vD; void main(){ float h = vD.y; vec3 c = mix(vec3(.36,.78,.95), vec3(.08,.47,.75), smoothstep(-.2,.7,h)); gl_FragColor = vec4(c,1.); }`
  : `varying vec3 vD; uniform vec3 sun; void main(){
    float h = vD.y; vec3 c;
    c = mix(vec3(1.,.83,.5), vec3(.92,.46,.24), smoothstep(.0,.1,h));
    c = mix(c, vec3(.45,.3,.45), smoothstep(.08,.3,h));
    c = mix(c, vec3(.11,.15,.33), smoothstep(.28,.75,h));
    c = mix(c, vec3(.18,.12,.16), smoothstep(.0,-.08,h));
    float d = max(dot(vD, sun), 0.);
    c += vec3(1.,.9,.65) * pow(d, 900.) * 3. + vec3(1.,.62,.3) * pow(d, 14.) * .45 + vec3(1.,.5,.25) * pow(d, 3.) * .12;
    float band = smoothstep(.0,.02,h) * smoothstep(.16,.06,h) * (.5 + .5 * sin(vD.x * 23. + sin(vD.z * 9.) * 2.));
    c = mix(c, vec3(.55,.25,.25), band * .35);
    gl_FragColor = vec4(c, 1.); }` });
const sky = new Mesh(new SphereGeometry(1500, 48, 24), skyShader(false)); WS.add(sky);
WS.fog = new Fog(0xc9774c, 70, 520);
const pmrem = new PMREMGenerator(renderer);
const envOf = blue => { const es = new Scene(); es.add(new Mesh(new SphereGeometry(100, 32, 16), skyShader(blue))); return pmrem.fromScene(es, .03).texture; };
const ENV_SUNSET = envOf(false), ENV_BLUE = envOf(true);
WS.environment = ENV_SUNSET;
WS.add(new HemisphereLight(0x9a86b5, 0x2a1c22, .85));
const sunL = new DirectionalLight(0xffb27a, 2.8); sunL.castShadow = true; sunL.shadow.mapSize.set(2048, 2048);
Object.assign(sunL.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 1, far: 260 }); sunL.shadow.bias = -.0004; sunL.shadow.normalBias = .02;
WS.add(sunL); WS.add(sunL.target);
const fillL = new DirectionalLight(0xb8d4ff, .9); fillL.position.set(12, 9, 22); WS.add(fillL);
function aimSun(f) { sunL.target.position.copy(f); sunL.position.copy(f).addScaledVector(SUNDIR, 120).add(new Vector3(0, 22, 0)); }

/* canvas textures */
const canvasTex = (w, h, draw, rep) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h);
  const t = new CanvasTexture(cv); t.userData.redraw = () => { const k = cv.getContext('2d'); k.setTransform(1, 0, 0, 1, 0, 0); draw(k, w, h); t.needsUpdate = true; }; t.colorSpace = SRGBColorSpace; t.anisotropy = 8; if (rep) { t.wrapS = t.wrapT = RepeatWrapping; } return t; };
const ROADTEX = canvasTex(1024, 256, (c, w, h) => { c.fillStyle = '#2c2a31'; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 4000; i++) { c.fillStyle = `rgba(${rnd() < .5 ? '255,255,255' : '0,0,0'},${rnd() * .08})`; c.fillRect(rnd() * w, rnd() * h, 2, 2); }
  c.fillStyle = 'rgba(255,255,255,.85)'; c.fillRect(0, 124, 520, 9); c.fillRect(0, 12, w, 6); c.fillRect(0, h - 18, w, 6); }, true);
ROADTEX.repeat.set(70, 1);
const winTex = (lit) => canvasTex(256, 256, (c, w, h) => { c.fillStyle = lit ? '#000' : '#fff'; c.fillRect(0, 0, w, h);
  for (let y = 20; y < h; y += 64) for (let x = 16; x < w; x += 64) { const on = rnd() < .22;
    c.fillStyle = lit ? (on ? '#ffc977' : '#000') : (on ? '#ffe2b0' : '#7a7f8e'); c.fillRect(x, y, 30, 26); }
  if (!lit) { c.fillStyle = 'rgba(0,0,0,.08)'; for (let y = 0; y < h; y += 64) c.fillRect(0, y + 52, w, 6); } }, true);
const WIN_MAP = winTex(false), WIN_EM = winTex(true);
const glowTex = canvasTex(128, 128, (c, w, h) => { const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.25, 'rgba(255,255,255,.35)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); });
const glow = (col, s) => { const sp = new Sprite(new SpriteMaterial({ map: glowTex, color: col, blending: AdditiveBlending, depthWrite: false, fog: false, transparent: true })); sp.scale.set(s, s, 1); return sp; };

/* ground, road, sidewalks */
const ground = new Mesh(new PlaneGeometry(3000, 3000), new MeshStandardMaterial({ color: 0x2c2228, roughness: 1 })); ground.rotation.x = -PI / 2; ground.receiveShadow = true; WS.add(ground);
const road = new Mesh(new PlaneGeometry(840, 8), new MeshStandardMaterial({ map: ROADTEX, roughness: .85 })); road.rotation.x = -PI / 2; road.position.set(60, .01, 0); road.receiveShadow = true; WS.add(road);
[[-5.75, 1], [5.75, 1]].forEach(([z]) => { const sw = new Mesh(new BoxGeometry(840, .18, 3.5), new MeshStandardMaterial({ color: 0x7d6a6a, roughness: .9 })); sw.position.set(60, .09, z); sw.receiveShadow = true; WS.add(sw);
  const cb = new Mesh(new BoxGeometry(840, .2, .22), new MeshStandardMaterial({ color: 0xb9aaa3, roughness: .8 })); cb.position.set(60, .1, z + (z < 0 ? 1.75 : -1.75)); WS.add(cb); });

/* buildings: houses with red roofs near, mid-rise further, towers far */
const BMAT = []; const bmat = (col, rx, ry) => { const m = WIN_MAP.clone(), e = WIN_EM.clone(); m.needsUpdate = e.needsUpdate = true; m.repeat.set(rx, ry); e.repeat.set(rx, ry);
  return new MeshStandardMaterial({ color: col, map: m, emissive: 0xffffff, emissiveMap: e, emissiveIntensity: .8, roughness: .85 }); };
const PAL = [0xe6d8c6, 0xd2bfa8, 0xf0e6d8, 0xb8c4cc, 0xc9b49c, 0x9fb3c0];
for (let i = 0; i < 190; i++) {
  const x = lerp(-200, 330, rnd()), row = rnd();
  let z, w, d, h;
  if (row < .5) { z = lerp(-13, -50, rnd()); w = lerp(6, 10, rnd()); d = lerp(6, 9, rnd()); h = lerp(3, 6, rnd()); }
  else if (row < .88) { z = lerp(-50, -120, rnd()); w = lerp(10, 20, rnd()); d = lerp(10, 16, rnd()); h = lerp(8, 20, rnd()); }
  else { z = lerp(-120, -200, rnd()); w = lerp(14, 24, rnd()); d = lerp(14, 20, rnd()); h = lerp(18, 42, rnd()); }
  if (Math.abs(x - 30) < 24 && z < -100 && z > -150) continue;
  const b = new Mesh(new BoxGeometry(w, h, d), bmat(PAL[(rnd() * PAL.length) | 0], Math.max(1, Math.round(w / 3.5)), Math.max(1, Math.round(h / 3.2))));
  b.position.set(x, h / 2, z); b.castShadow = h < 12; b.receiveShadow = true; WS.add(b);
  if (row < .45 && rnd() < .8) { const r = new Mesh(new ConeGeometry(Math.max(w, d) * .75, 2.2, 4), new MeshStandardMaterial({ color: rnd() < .5 ? 0x9b4a36 : 0x7d3c30, roughness: .9 }));
    r.rotation.y = PI / 4; r.scale.set(w / Math.max(w, d), 1, d / Math.max(w, d)); r.position.set(x, h + 1.1, z); r.castShadow = true; WS.add(r); }
}
/* Kigali City Tower + neighbours */
{ const glass = new MeshPhysicalMaterial({ color: 0xa9bfd0, metalness: .85, roughness: .12, envMapIntensity: 1.4 });
  const bands = canvasTex(64, 512, (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); c.fillStyle = '#6d7686'; for (let y = 0; y < h; y += 16) c.fillRect(0, y, w, 3); }, true);
  glass.map = bands; bands.repeat.set(8, 1);
  const T = new Mesh(new CylinderGeometry(9, 9, 96, 48), glass); T.position.set(30, 48, -124); WS.add(T);
  const crown = new Mesh(new CylinderGeometry(7.6, 8.6, 7, 48), new MeshStandardMaterial({ color: 0x3a3542, roughness: .6 })); crown.position.set(30, 99.5, -124); WS.add(crown);
  const ant = new Mesh(new CylinderGeometry(.35, .5, 20, 8), new MeshStandardMaterial({ color: 0x2a2630 })); ant.position.set(30, 113, -124); WS.add(ant);
  const tip = glow(0xff4030, 6); tip.position.set(30, 123.5, -124); WS.add(tip);
  [[52, -116, 16, 44, 16, 0x7fb6c4], [8, -134, 18, 36, 14, 0x8aa4b8], [66, -136, 20, 30, 18, 0xd8cbb8]].forEach(([x, z, w, h, d, col]) => {
    const b = new Mesh(new BoxGeometry(w, h, d), new MeshPhysicalMaterial({ color: col, metalness: .6, roughness: .2, emissive: 0xffffff, emissiveMap: WIN_EM, emissiveIntensity: .5 })); b.position.set(x, h / 2, z); WS.add(b); }); }
/* hills behind the city, dotted with house lights */
{ const hm = new MeshStandardMaterial({ color: 0x4f3440, roughness: 1 });
  const pts = [];
  [[-260, -380, 260, 70], [-20, -420, 300, 95], [260, -390, 240, 80], [480, -360, 220, 60], [-480, -340, 200, 55]].forEach(([x, z, r, h]) => {
    const m = new Mesh(new SphereGeometry(1, 48, 16, 0, 2 * PI, 0, PI / 2), hm); m.scale.set(r, h, r * .55); m.position.set(x, 0, z); WS.add(m);
    for (let k = 0; k < 220; k++) { const a = rnd() * 2 * PI, u = Math.sqrt(rnd()) * .95, yy = Math.sqrt(1 - u * u);
      pts.push(x + Math.cos(a) * u * r, yy * h + .5, z + Math.sin(a) * u * r * .55); } });
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pts, 3));
  WS.add(new Points(g, new PointsMaterial({ color: 0xffc77a, size: 2.4, sizeAttenuation: false, fog: false }))); }
/* trees + street lamps */
const TRUNK = new CylinderGeometry(.14, .2, 2.4, 8), LEAF = new SphereGeometry(1, 14, 10), TMAT = new MeshStandardMaterial({ color: 0x3b2a22 }), LMAT = new MeshStandardMaterial({ color: 0x2f4a2b, roughness: .9 });
const LAMPS3 = [];
for (let x = -150; x < 320; x += 11) {
  if (rnd() < .75) { const tr = new Group(); const tk = new Mesh(TRUNK, TMAT); tk.position.y = 1.2; tr.add(tk);
    [[0, 3.0, 0, 1.5], [-.8, 2.6, .3, 1.1], [.8, 2.7, -.2, 1.15]].forEach(([a, b, c, s]) => { const l = new Mesh(LEAF, LMAT); l.position.set(a, b, c); l.scale.setScalar(s * lerp(.85, 1.2, rnd())); l.castShadow = true; tr.add(l); });
    tr.position.set(x + rnd() * 4, .18, -7 + rnd() * .8); WS.add(tr); }
  if (((x + 150) / 11) % 2 === 0) { const lp = new Group(); const pole = new Mesh(new CylinderGeometry(.07, .1, 7, 8), new MeshStandardMaterial({ color: 0x24202a })); pole.position.y = 3.5; lp.add(pole);
    const arm = new Mesh(new BoxGeometry(.1, .1, 1.6), pole.material); arm.position.set(0, 7, .8); lp.add(arm);
    const head = new Mesh(new BoxGeometry(.5, .14, .3), new MeshStandardMaterial({ color: 0xfff0d0, emissive: 0xffd89a, emissiveIntensity: 2 })); head.position.set(0, 6.9, 1.5); lp.add(head);
    const gl = glow(0xffd08a, 5); gl.position.set(0, 6.8, 1.5); lp.add(gl);
    lp.position.set(x + 3, .18, -4.3); WS.add(lp); LAMPS3.push(lp); } }

/* ---------- the Move car: white VW SUV, built from its side profile (px units, scaled to metres) ---------- */
const PXM = .0064;
function profileShape() { const s = new Shape(); const WX = [-210, 216];
  s.moveTo(-318, 46); s.lineTo(-328, 116); s.quadraticCurveTo(-330, 176, -310, 206); s.quadraticCurveTo(-292, 258, -246, 266); s.lineTo(44, 272);
  s.quadraticCurveTo(84, 270, 112, 242); s.lineTo(170, 186); s.quadraticCurveTo(292, 178, 318, 154); s.quadraticCurveTo(334, 132, 332, 72); s.lineTo(326, 46);
  s.lineTo(WX[1] + 78, 40); s.absarc(WX[1], 60, 78, .25, PI - .25, false); s.lineTo(WX[0] + 76, 40); s.absarc(WX[0], 60, 78, .25, PI - .25, false); s.closePath(); return s; }
const DOORTEX = canvasTex(640, 280, (c) => { c.clearRect(0, 0, 640, 280); drawEmblem(c, 90, 105, 66, NAVY); c.fillStyle = NAVY; c.font = font(800, 54); c.textAlign = 'center'; c.fillText('move', 90, 238);
  c.textAlign = 'left'; c.font = font(700, 34); c.fillStyle = '#1b2a44'; ['Call 3318 or', 'Download the', 'Move app'].forEach((l, i) => c.fillText(l, 200, 92 + i * 44)); });
const FRONTTEX = canvasTex(256, 256, (c) => { c.clearRect(0, 0, 256, 256); c.fillStyle = '#fff'; c.beginPath(); c.arc(128, 128, 120, 0, 2 * PI); c.fill(); drawEmblem(c, 128, 128, 112, NAVY); });
const RIMTEX = canvasTex(256, 256, (c) => { const g = c.createRadialGradient(110, 110, 10, 128, 128, 128); g.addColorStop(0, '#f6f8fb'); g.addColorStop(1, '#7c8698'); c.fillStyle = g; c.beginPath(); c.arc(128, 128, 126, 0, 2 * PI); c.fill();
  c.translate(128, 128); c.fillStyle = '#262b35'; for (let k = 0; k < 10; k++) { c.rotate(2 * PI / 10); c.beginPath(); c.moveTo(-8, 26); c.lineTo(8, 26); c.lineTo(16, 118); c.lineTo(-12, 118); c.closePath(); c.fill(); }
  c.fillStyle = '#dfe3ea'; c.beginPath(); c.arc(0, 0, 28, 0, 2 * PI); c.fill(); drawEmblem(c, 0, 0, 20, NAVY); });
function buildCar(paint = 0xf7f8fa, branded = true) {
  const car = new Group(), K = new Group(); K.scale.setScalar(PXM); car.add(K);
  const D = 250, BT = 18;
  const body = new Mesh(new ExtrudeGeometry(profileShape(), { depth: D, bevelEnabled: true, bevelThickness: BT, bevelSize: 9, bevelSegments: 6, curveSegments: 36 }),
    new MeshPhysicalMaterial({ color: paint, roughness: .28, metalness: .05, clearcoat: 1, clearcoatRoughness: .08, envMapIntensity: 1.1 }));
  body.geometry.translate(0, 0, -D / 2); body.castShadow = true; K.add(body);
  const glassM = new MeshPhysicalMaterial({ color: 0x04070c, roughness: .05, metalness: .2, clearcoat: 1, envMapIntensity: .7 });
  const win = new Shape(); win.moveTo(-286, 186); win.quadraticCurveTo(-270, 240, -232, 248); win.lineTo(40, 254); win.quadraticCurveTo(70, 252, 94, 230); win.lineTo(146, 184); win.closePath();
  const wg = new ExtrudeGeometry(win, { depth: D + 2 * BT + 4, bevelEnabled: false }); wg.translate(0, 0, -(D + 2 * BT + 4) / 2); K.add(new Mesh(wg, glassM));
  const slab = (x1, y1, x2, y2, wdt, mat, out = 3) => { const L = Math.hypot(x2 - x1, y2 - y1), a = Math.atan2(y2 - y1, x2 - x1);
    const m = new Mesh(new BoxGeometry(L, 5, wdt), mat); m.position.set((x1 + x2) / 2 - Math.sin(a) * out, (y1 + y2) / 2 + Math.cos(a) * out, 0); m.rotation.z = a; K.add(m); return m; };
  slab(112, 244, 172, 186, D + 8, glassM, 18);            // windshield
  slab(-300, 236, -318, 192, D - 10, glassM, -18);         // rear glass
  const pill = new Mesh(new BoxGeometry(14, 72, D + 2 * BT + 6), new MeshStandardMaterial({ color: 0x14161c, roughness: .4 })); pill.position.set(-75, 218, 0); K.add(pill);
  // black lower cladding
  const cl = new Shape(); const WX = [-210, 216];
  cl.moveTo(-322, 64); cl.lineTo(330, 64); cl.lineTo(326, 46); cl.lineTo(WX[1] + 78, 40); cl.absarc(WX[1], 60, 78, .25, PI - .25, false); cl.lineTo(WX[0] + 76, 40); cl.absarc(WX[0], 60, 78, .25, PI - .25, false); cl.lineTo(-318, 46); cl.closePath();
  const clg = new ExtrudeGeometry(cl, { depth: D + 2 * BT + 3, bevelEnabled: false }); clg.translate(0, 0, -(D + 2 * BT + 3) / 2);
  const blackM = new MeshStandardMaterial({ color: 0x17191f, roughness: .7 }); K.add(new Mesh(clg, blackM));
  WX.forEach(wx => [-1, 1].forEach(sd => { const tr = new Mesh(new TorusGeometry(80, 9, 8, 28, PI - .5), blackM); tr.rotation.z = .25; tr.position.set(wx, 60, sd * (D / 2 + BT - 2)); K.add(tr); }));
  // roof rails, mirrors, grille, lights
  [-1, 1].forEach(sd => { const r = new Mesh(new BoxGeometry(300, 10, 10), new MeshStandardMaterial({ color: 0x23252c, metalness: .4, roughness: .4 })); r.position.set(-100, 282, sd * (D / 2 - 6)); K.add(r);
    const mi = new Mesh(new BoxGeometry(34, 26, 36), new MeshPhysicalMaterial({ color: paint, roughness: .3, clearcoat: 1 })); mi.position.set(166, 192, sd * (D / 2 + BT + 16)); K.add(mi); });
  const gr = new Mesh(new BoxGeometry(14, 52, D * .74), new MeshStandardMaterial({ color: 0x0f1116, roughness: .35, metalness: .3 })); gr.position.set(331, 116, 0); K.add(gr);
  const fl = new Mesh(new PlaneGeometry(46, 46), new MeshBasicMaterial({ map: FRONTTEX, transparent: true })); fl.position.set(339, 140, 0); fl.rotation.y = PI / 2; K.add(fl);
  const headM = new MeshStandardMaterial({ color: 0xffffff, emissive: 0xe8f6ff, emissiveIntensity: 3 }), tailM = new MeshStandardMaterial({ color: 0x400000, emissive: 0xff1a1a, emissiveIntensity: 2.2 });
  const lights = [];
  [-1, 1].forEach(sd => { const h = new Mesh(new BoxGeometry(22, 14, 70), headM); h.position.set(322, 158, sd * (D / 2 - 30)); K.add(h);
    const g = glow(0xdff4ff, 70); g.material.opacity = .7; g.position.set(345, 158, sd * (D / 2 - 30)); K.add(g); lights.push(g);
    const tl = new Mesh(new BoxGeometry(14, 40, 60), tailM); tl.position.set(-330, 168, sd * (D / 2 - 26)); K.add(tl);
    const tg = glow(0xff3030, 50); tg.material.opacity = .7; tg.position.set(-345, 168, sd * (D / 2 - 26)); K.add(tg); lights.push(tg); });
  if (branded) [-1, 1].forEach(sd => { const dc = new Mesh(new PlaneGeometry(300, 131), new MeshBasicMaterial({ map: DOORTEX, transparent: true, depthWrite: false }));
    dc.position.set(32, 108, sd * (D / 2 + BT + .8)); if (sd < 0) dc.rotation.y = PI; K.add(dc); });
  // wheels
  const wheels = [];
  WX.forEach(wx => [-1, 1].forEach(sd => { const wgp = new Group(); wgp.position.set(wx, 60, sd * (D / 2 + BT - 28)); K.add(wgp);
    const ty = new Mesh(new CylinderGeometry(60, 60, 46, 40), new MeshStandardMaterial({ color: 0x0d0e12, roughness: .9 })); ty.rotation.x = PI / 2; ty.castShadow = true; wgp.add(ty);
    const rim = new Mesh(new CircleGeometry(42, 40), new MeshStandardMaterial({ map: RIMTEX, metalness: .6, roughness: .3 })); rim.position.z = sd * 23.5; if (sd < 0) rim.rotation.y = PI; wgp.add(rim);
    wheels.push(wgp); }));
  return { car, wheels, lights, roll(a) { wheels.forEach(w => w.rotation.z = -a); } };
}
const HERO = buildCar(); WS.add(HERO.car);
const TRAF = [buildCar(0x2c3e5a, false), buildCar(0x8a1c22, false)]; TRAF.forEach(c => WS.add(c.car));
const CAR_R = 60 * PXM;

/* ---------- person ---------- */
function buildPerson() {
  const P = new Group(), mats = [];
  const M = (c, r = .8) => { const m = new MeshStandardMaterial({ color: c, roughness: r, transparent: true }); mats.push(m); return m; };
  const skin = M(0x5a3a26, .6), jacket = M(0x0f6fb0, .7), pants = M(0x1b2236), shoe = M(0xeeeeee);
  const cap = (r, l, m) => { const x = new Mesh(new CapsuleGeometry(r, l, 6, 12), m); x.castShadow = true; return x; };
  [-.1, .1].forEach(x => { const l = cap(.075, .72, pants); l.position.set(x, .46, 0); P.add(l); const s = new Mesh(new BoxGeometry(.13, .08, .26), shoe); s.position.set(x, .04, .04); P.add(s); });
  const torso = cap(.2, .42, jacket); torso.position.y = 1.16; torso.scale.z = .75; P.add(torso);
  const collar = new Mesh(new ConeGeometry(.07, .14, 3), M(0xf4f6f9)); collar.rotation.x = PI; collar.position.set(0, 1.37, .14); P.add(collar);
  const neck = cap(.05, .06, skin); neck.position.y = 1.45; P.add(neck);
  const head = new Mesh(new SphereGeometry(.115, 20, 16), skin); head.position.y = 1.6; head.scale.y = 1.12; head.castShadow = true; P.add(head);
  const hair = new Mesh(new SphereGeometry(.12, 20, 10, 0, 2 * PI, 0, PI / 2.3), M(0x111111)); hair.position.y = 1.62; P.add(hair);
  const armL = new Group(); armL.position.set(-.26, 1.36, 0); P.add(armL); const al = cap(.055, .5, jacket); al.position.y = -.3; armL.add(al); armL.rotation.z = -.08;
  const armR = new Group(); armR.position.set(.26, 1.36, 0); P.add(armR); const up = cap(.055, .24, jacket); up.position.y = -.17; armR.add(up);
  const fore = new Group(); fore.position.y = -.33; armR.add(fore); const fa = cap(.05, .22, jacket); fa.position.y = -.15; fore.add(fa);
  const phone = new Mesh(new BoxGeometry(.075, .15, .012), new MeshStandardMaterial({ color: 0x0a0d14, emissive: 0x29a9e1, emissiveIntensity: 1.2, transparent: true })); mats.push(phone.material);
  phone.position.set(0, -.32, .03); fore.add(phone);
  return { P, mats, armR, fore, head, set(lift, alpha) { armR.rotation.x = -lift * .9; armR.rotation.z = .1; fore.rotation.x = -lift * 1.5; head.rotation.x = lift * .25; hair.rotation.x = lift * .25;
    mats.forEach(m => { m.opacity = alpha; m.transparent = alpha < 1; }); P.visible = alpha > .01; } };
}
const MAN = buildPerson(); MAN.P.position.set(0, .18, -4.7); WS.add(MAN.P);

/* ---------- 3D phone (pixel units, lives in the logo scene) ---------- */
const PHC = document.createElement('canvas'); PHC.width = 1120; PHC.height = 2360; const phx = PHC.getContext('2d'); phx.scale(2, 2);
const PHT = new CanvasTexture(PHC); PHT.colorSpace = SRGBColorSpace; PHT.anisotropy = 8;
const PHONE = new Group(); scene.add(PHONE);
{ const sh = new Shape(); const w = 600, h = 1240, r = 86; sh.moveTo(-w / 2 + r, -h / 2); sh.lineTo(w / 2 - r, -h / 2); sh.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r); sh.lineTo(w / 2, h / 2 - r);
  sh.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2); sh.lineTo(-w / 2 + r, h / 2); sh.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r); sh.lineTo(-w / 2, -h / 2 + r); sh.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
  const g = new ExtrudeGeometry(sh, { depth: 34, bevelEnabled: true, bevelThickness: 8, bevelSize: 8, bevelSegments: 5, curveSegments: 24 }); g.translate(0, 0, -34);
  const fm = new MeshPhysicalMaterial({ color: 0x2a3140, metalness: .8, roughness: .25, clearcoat: 1 }); PHONE.add(new Mesh(g, fm));
  const sg = new PlaneGeometry(560, 1180); const scr = new Mesh(sg, new MeshBasicMaterial({ map: PHT, toneMapped: false })); scr.position.z = 8.6; PHONE.add(scr);
  const notch = new Mesh(new PlaneGeometry(140, 36), new MeshBasicMaterial({ color: 0x05070c })); notch.position.set(0, 572, 9); PHONE.add(notch);
  const gl = new Mesh(new PlaneGeometry(560, 1180), new MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: .06, roughness: .05, metalness: 1 })); gl.position.z = 9.2; PHONE.add(gl); }
PHONE.visible = false;
function paintPhone(lt) { phx.save(); rr(phx, 0, 0, 560, 1180, 64); phx.clip(); drawPhoneUI(phx, lt);
  phx.fillStyle = 'rgba(255,255,255,.85)'; phx.font = font(700, 24); phx.textAlign = 'left'; phx.fillText('18:30', 48, 50); phx.restore(); PHT.needsUpdate = true; }

/* ---------- end-card studio scene ---------- */
const FS = new Scene(); FS.environment = ENV_BLUE;
FS.add(new HemisphereLight(0xffffff, 0x2a6fa0, 1.1));
const fsun = new DirectionalLight(0xffffff, 2.2); fsun.position.set(-6, 12, 8); fsun.castShadow = true; fsun.shadow.mapSize.set(2048, 2048);
Object.assign(fsun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 40 }); FS.add(fsun);
const catcher = new Mesh(new PlaneGeometry(60, 60), new ShadowMaterial({ opacity: .32 })); catcher.rotation.x = -PI / 2; catcher.receiveShadow = true; FS.add(catcher);
const ENDCAR = buildCar(); FS.add(ENDCAR.car); ENDCAR.lights.forEach(l => l.material.opacity = .6);
const fcam = new PerspectiveCamera(40, W / H, .1, 500);

document.fonts.ready.then(() => { DOORTEX.userData.redraw(); });
