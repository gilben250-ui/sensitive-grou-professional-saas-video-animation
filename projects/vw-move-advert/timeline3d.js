/* ======================= timeline (3D) ======================= */
const CUT = { B: 4.95, C: 9.65, D: 15.35, E: 20.75, F: 24.45 };
const V0 = new Vector3(), V1 = new Vector3();
function shoot(cam, p, l) { cam.position.copy(p); cam.lookAt(l); }
function renderWorld(focus) { aimSun(focus); sky.position.copy(wcam.position); renderer.render(WS, wcam); }
let BLUR3D = null;
function blurCity() { // one-off blurred plate of the 3D city for the phone scene
  HERO.car.visible = false; TRAF.forEach(c => c.car.visible = false); MAN.P.visible = false;
  shoot(wcam, new Vector3(-2, 2.2, 8), new Vector3(8, 9, -60)); renderer.setClearColor(0, 1); renderWorld(new Vector3(0, 0, 0)); renderer.setClearColor(0, 0);
  const out = document.createElement('canvas'); out.width = W * PR; out.height = H * PR; const o = out.getContext('2d'); o.filter = `blur(${16 * PR}px)`; o.drawImage(renderer.domElement, 0, 0, W * PR, H * PR);
  HERO.car.visible = true; MAN.P.visible = true; return out; }
window.seek = function (t) {
  t = clamp(t, 0, D - 1e-6);
  bg.clearRect(0, 0, W, H); fx.clearRect(0, 0, W, H);
  PHONE.visible = false; ROOT.visible = false;
  HERO.lights.forEach(l => l.visible = true);
  if (t < CUT.B) {                                   /* ---------- A: 3D logo intro ---------- */
    drawStreakBG(bg, t, 820);
    ROOT.visible = true; logoPose(t, 1);
    const out = eio(seg(t, 4.45, 4.95));
    ROOT.position.set(0, 140, out * 900); ROOT.scale.setScalar(1);
    renderer.render(scene, cam);
    const dq = seg(t, .1, 1.6);
    if (dq > 0 && dq < 1) { const a = UR.ang.value, r = (RO + RSPLIT) / 2;
      const tip = new Vector3(Math.sin(a) * r, Math.cos(a) * r, 13 * S).applyMatrix4(EMB.matrixWorld); const [x, y] = scr(tip);
      const g = fx.createRadialGradient(x, y, 0, x, y, 80); const k = Math.sin(PI * dq);
      g.addColorStop(0, `rgba(255,255,255,${.95 * k})`); g.addColorStop(.25, `rgba(0,176,240,${.45 * k})`); g.addColorStop(1, 'rgba(0,176,240,0)');
      fx.fillStyle = g; fx.fillRect(x - 90, y - 90, 180, 180); }
    riseText(fx, 'Move to your own beat.', W / 2, 1290, 46, 3.6, 4.4, t, { w: 600, color: '#bfe9ff' });
  } else if (t < CUT.C) {                            /* ---------- B: Kigali at sunset, crane down to the man ---------- */
    const lt = t - CUT.B, k = eio(seg(lt, 0, 4.7));
    HERO.car.visible = false;
    MAN.set(eio(seg(lt, 2.0, 2.7)), 1); MAN.P.rotation.y = Math.sin(lt * 1.1) * .25 * (1 - seg(lt, 2, 2.6));
    TRAF.forEach((c, i) => { const q = seg(lt, .2 + i * 1.3, 2.6 + i * 1.3); c.car.visible = q > 0 && q < 1; c.car.rotation.y = PI;
      const x = lerp(70, -50, q); c.car.position.set(x, 0, 2.1); c.roll(-x / CAR_R); });
    V0.set(lerp(-6, -3.2, k), lerp(9, 1.6, k), lerp(30, 5.2, k)); V1.set(lerp(24, .2, k), lerp(46, 1.25, k), lerp(-124, -4.7, k));
    shoot(wcam, V0, V1); wcam.fov = 50; wcam.updateProjectionMatrix();
    renderWorld(new Vector3(0, 0, -3));
    riseText(fx, 'Kigali, 6:30 PM', W / 2, 300, 40, .25, 4.2, lt, { w: 600, color: '#ffe2bf' });
    riseText(fx, 'Long day at work?', W / 2, 420, 82, .6, 4.25, lt);
    riseText(fx, 'Need a ride?', W / 2, 530, 82, 2.0, 4.3, lt, { hl: [7, 12] });
  } else if (t < CUT.D) {                            /* ---------- C: book on the app (3D phone) ---------- */
    const lt = t - CUT.C;
    if (!BLUR3D) BLUR3D = blurCity();
    bg.save(); bg.translate(W / 2, H / 2); bg.scale(1.05 + lt * .01, 1.05 + lt * .01); bg.drawImage(BLUR3D, -W / 2, -H / 2, W, H); bg.restore();
    bg.fillStyle = 'rgba(4,12,34,.45)'; bg.fillRect(0, 0, W, H);
    paintPhone(lt);
    const pin = eo5(seg(lt, 0, 1.0)), pout = ei(seg(lt, 5.2, 5.7));
    PHONE.visible = true;
    PHONE.position.set(0, lerp(-1500, -150, pin) + pout * 80, lerp(-300, 0, pin));
    PHONE.rotation.set(lerp(.55, .05, pin) + Math.sin(lt * .9) * .025, lerp(-.75, -.1, pin) + Math.sin(lt * .6) * .05 + lerp(0, .12, seg(lt, 3, 5.6)), lerp(.18, 0, pin));
    PHONE.scale.setScalar(.95);
    renderer.render(scene, cam);
    riseText(fx, 'Open Move.', W / 2, 250, 76, .5, 2.6, lt);
    riseText(fx, 'Book in seconds.', W / 2, 250, 76, 3.05, 5.3, lt, { hl: [8, 16] });
    riseText(fx, 'Pick your destination. Tap confirm.', W / 2, 330, 34, .9, 5.3, lt, { w: 500, color: '#bfe9ff' });
  } else if (t < CUT.E) {                            /* ---------- D: the Move car arrives ---------- */
    const lt = t - CUT.D;
    TRAF.forEach(c => c.car.visible = false);
    const ar = eo4(seg(lt, .1, 2.0)), lv = ei(seg(lt, 3.7, 5.4));
    const x = lerp(-46, 1.1, ar) + lv * 60;
    HERO.car.visible = true; HERO.car.position.set(x, 0, -2.1); HERO.car.rotation.set(0, 0, 0); HERO.roll(x / CAR_R);
    HERO.car.rotation.z = -wob(seg(lt, 1.75, 2.9), 1.1, 4.5) * .025 + seg(lt, 3.7, 4.1) * (1 - seg(lt, 4.1, 4.8)) * .012;  // brake dip, launch squat
    const gi = seg(lt, 2.3, 3.2);
    MAN.set(1 - seg(lt, 1.1, 1.6), 1 - seg(lt, 2.75, 3.2));
    MAN.P.position.set(lerp(0, .55, eio(gi)), .18, lerp(-4.7, -3.35, eio(gi))); MAN.P.rotation.y = lerp(0, -.9, seg(lt, 1.6, 2.3));
    const k = eio(seg(lt, 0, 5.4));
    V0.set(lerp(9.5, 5.2, k) + lv * 9, lerp(1.0, 1.7, k), lerp(6.5, 9.6, k)); V1.set(lerp(-1.2, 1.0, k) + lv * 20, 1.1, -2.8);
    shoot(wcam, V0, V1); wcam.fov = 50; wcam.updateProjectionMatrix();
    renderWorld(new Vector3(x, 0, -2.5));
    riseText(fx, 'Your Volkswagen', W / 2, 330, 82, .4, 3.4, lt);
    riseText(fx, 'is here.', W / 2, 440, 82, .55, 3.45, lt, { hl: [0, 7] });
    riseText(fx, 'Hop in and enjoy the ride.', W / 2, 330, 64, 3.55, 5.2, lt, { hl: [0, 6] });
  } else if (t < CUT.F) {                            /* ---------- E: on the road, orbiting tracking shot ---------- */
    const lt = t - CUT.E, x = 70 + lt * 14;
    MAN.P.visible = false;
    HERO.car.visible = true; HERO.car.position.set(x, Math.sin(lt * 19) * .004, -2.1); HERO.car.rotation.set(0, 0, 0); HERO.roll(x / CAR_R);
    const k = eio(seg(lt, 0, 3.7)), a = lerp(-.3, 1.0, k), R = lerp(11, 9, k);
    V0.set(x + Math.sin(a) * R, lerp(1.7, 1.0, k), -2.1 + Math.cos(a) * R); V1.set(x + .6, 1.3, -2.1);
    shoot(wcam, V0, V1); wcam.fov = 50; wcam.updateProjectionMatrix();
    renderWorld(new Vector3(x, 0, -2.5));
    const items = [['Professional drivers', 0.15], ['Comfortable Volkswagens', 1.25], ['Ride hailing & renting', 2.35]];
    items.forEach(([s, t0], i) => { const y = 300 + i * 120, a = eo4(seg(lt, t0, t0 + .5)), out = ei(seg(lt, 3.3, 3.7));
      if (a <= 0) return; fx.save(); fx.globalAlpha = a * (1 - out); fx.translate((1 - a) * -80, 0);
      fx.fillStyle = SKY; fx.beginPath(); fx.arc(150, y - 22, 32, 0, 2 * PI); fx.fill();
      fx.strokeStyle = NAVY; fx.lineWidth = 7; fx.lineCap = 'round'; fx.lineJoin = 'round'; fx.beginPath(); fx.moveTo(136, y - 22); fx.lineTo(147, y - 10); fx.lineTo(166, y - 34); fx.stroke();
      fx.fillStyle = WHITE; fx.font = font(800, 56); fx.textAlign = 'left'; fx.fillText(s, 210, y); fx.restore(); });
  } else {                                           /* ---------- F: end card, 3D logo + 3D car on brand blue ---------- */
    const lt = t - CUT.F;
    drawStreakBG(bg, t, 640, true);
    ROOT.visible = true; logoPose(lt * 1.15, 1);
    ROOT.position.set(0, H / 2 - 560, 0); ROOT.scale.setScalar(.9);
    renderer.render(scene, cam);
    const cr = eo4(seg(lt, .9, 3.2)), cx = lerp(-12, 0, cr);
    ENDCAR.car.position.set(cx, 0, 0); ENDCAR.car.rotation.y = lerp(0, -.55, eio(seg(lt, 2.4, 4.2))) - .08 * Math.sin(lt * .5) * seg(lt, 4.2, 5);
    ENDCAR.roll(cx / CAR_R);
    shoot(fcam, new Vector3(0, 1.3, 17), new Vector3(0, 1.3 + 17 * Math.tan(12.5 * PI / 180), 0));
    renderer.autoClear = false; renderer.clearDepth(); renderer.render(FS, fcam); renderer.autoClear = true;
    riseText(fx, 'Ride Hailing. Ride Renting.', W / 2, 1010, 54, 3.3, 99, lt, { w: 700 });
    { const a = eo4(seg(lt, 3.6, 4.1)); if (a > 0) { fx.save(); fx.globalAlpha = a; fx.translate(W / 2, 1110 + (1 - a) * 30);
      fx.font = font(700, 40); fx.textAlign = 'left'; const label = 'Download VW Move App', tw = fx.measureText(label).width, x0 = -(tw + 70) / 2;
      fx.strokeStyle = WHITE; fx.lineWidth = 4; fx.lineCap = 'round'; fx.lineJoin = 'round'; rr(fx, x0, -34, 46, 40, 6); fx.stroke();
      fx.fillStyle = SKY; fx.fillRect(x0 + 12, -40, 22, 14); fx.beginPath(); fx.moveTo(x0 + 23, -44); fx.lineTo(x0 + 23, -10); fx.moveTo(x0 + 13, -20); fx.lineTo(x0 + 23, -10); fx.lineTo(x0 + 33, -20); fx.stroke();
      fx.fillStyle = WHITE; fx.fillText(label, x0 + 70, 0); fx.restore(); } }
    [['Download on the', 'App Store', 300], ['Get it on', 'Google Play', 780]].forEach(([s1, s2, x], i) => { const a = back(seg(lt, 3.9 + i * .15, 4.4 + i * .15), 1.6); if (a <= 0) return;
      fx.save(); fx.translate(x, 1225); fx.scale(a, a); fx.fillStyle = '#0b1a2e'; rr(fx, -205, -52, 410, 104, 24); fx.fill();
      fx.fillStyle = WHITE; fx.textAlign = 'center'; fx.font = font(500, 22); fx.fillText(s1, 0, -10); fx.font = font(800, 38); fx.fillText(s2, 0, 30); fx.restore(); });
    riseText(fx, 'or call 3318', W / 2, 1360, 48, 4.4, 99, lt, { w: 700, hl: [8, 12], hlc: '#0b2a55' });
  }
  if (t >= CUT.B && t < CUT.F && !(t >= CUT.C && t < CUT.D)) { const g = fx.createLinearGradient(0, 0, 0, 760); g.addColorStop(0, 'rgba(10,8,25,.55)'); g.addColorStop(1, 'rgba(10,8,25,0)');
    fx.save(); fx.globalCompositeOperation = 'destination-over'; fx.fillStyle = g; fx.fillRect(0, 0, W, 760); fx.restore(); }
  [CUT.B - .35, CUT.C - .35, CUT.D - .35, CUT.E - .35, CUT.F - .35].forEach(t0 => wipe(fx, t, t0, .7));
  const fb = 1 - seg(t, 0, .5) + seg(t, D - .35, D);
  if (fb > 0) { fx.fillStyle = `rgba(0,0,0,${clamp(fb)})`; fx.fillRect(0, 0, W, H); }
};
