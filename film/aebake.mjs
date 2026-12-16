// Bake the HTML film's DOM animation into per-layer tracks for an After Effects builder.
// usage: node aebake.mjs page.html outDir [fps]
import { chromium } from 'playwright';
import { writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const [, , html, outDir, fpsArg = '30'] = process.argv;
const FPS = +fpsArg;
mkdirSync(path.join(outDir, 'boxes'), { recursive: true });
const url = pathToFileURL(path.resolve(html)).href + '?render';
const browser = await chromium.launch({ args: ['--allow-file-access-from-files', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
page.on('pageerror', e => console.error('PAGE ERROR', e.message));
await page.goto(url);
await page.waitForFunction(() => window.VIDEO && typeof window.seek === 'function');
await page.evaluate(async () => { await document.fonts.ready; await Promise.all([...document.images].map(i => i.decode().catch(() => {}))); });
const { duration: D, w: VW, h: VH } = await page.evaluate(() => window.VIDEO);
await page.setViewportSize({ width: VW, height: VH }); await page.evaluate(() => window.seek(0));
const NF = process.env.LIMIT ? +process.env.LIMIT : Math.round(D * FPS);
const F0 = +(process.env.F0 || 0);

// ---------------------------------------------------------------- in-page sampler
await page.evaluate(() => {
  const stage = document.getElementById('stage');
  const glc = stage.querySelector(':scope > canvas');
  let N = 0;
  const id = el => el.dataset.aeid || (el.dataset.aeid = String(++N));
  const alpha = c => { const m = c.match(/rgba?\(([^)]+)\)/); if (!m) return c === 'transparent' ? 0 : 1; const p = m[1].split(/[ ,/]+/).filter(Boolean); return p.length > 3 ? parseFloat(p[3]) : 1; };
  const hasDirectText = el => [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.replace(/[\s​]/g, '').length);
  const ownPaint = cs => alpha(cs.backgroundColor) > 0.001 || cs.backgroundImage !== 'none' ||
    (parseFloat(cs.borderTopWidth) + parseFloat(cs.borderLeftWidth) > 0 && alpha(cs.borderTopColor) > 0.001) || cs.boxShadow !== 'none';
  const inter = (a, b) => { if (!a) return b; if (!b) return a; const x = Math.max(a[0], b[0]), y = Math.max(a[1], b[1]), x2 = Math.min(a[0] + a[2], b[0] + b[2]), y2 = Math.min(a[1] + a[3], b[1] + b[3]);
    const r = a[2] * a[3] < b[2] * b[3] ? a[4] : b[4]; return [x, y, Math.max(0, x2 - x), Math.max(0, y2 - y), r]; };
  const lenv = (v, ref) => v.endsWith('%') ? parseFloat(v) / 100 * ref : parseFloat(v) || 0;
  function insetRect(cp, r, s) { // computed clip-path inset(...) -> stage rect
    const m = cp.match(/^inset\((.*)\)$/); if (!m) return null;
    let [box, rr] = m[1].split(' round '); const v = box.trim().split(/\s+/);
    const t = v[0], ri = v[1] ?? t, b = v[2] ?? t, l = v[3] ?? ri;
    const T = lenv(t, r.height), R = lenv(ri, r.width), B = lenv(b, r.height), L = lenv(l, r.width);
    return [r.left + L, r.top + T, Math.max(0, r.width - L - R), Math.max(0, r.height - T - B), rr ? parseFloat(rr) * s : 0];
  }
  window.__aeMeta = {};
  function textMeta(el, cs, sx, sy, rect) {
    // characters with their line index + style runs; baseline anchor in element-local (unscaled, centre-origin) coords
    const chars = []; const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
    let lastTop = null, line = 0; const rg = document.createRange();
    const cx = rect.left + rect.width / 2, cy = rect.top + rect.height / 2;
    let n; const lines = [];
    while ((n = tw.nextNode())) {
      if (n.nodeType === 1) { if (n.tagName === 'BR') { lastTop = null; if (chars.length) { line++; } } continue; }
      const pcs = getComputedStyle(n.parentElement); const up = pcs.textTransform === 'uppercase';
      for (let i = 0; i < n.textContent.length; i++) {
        rg.setStart(n, i); rg.setEnd(n, i + 1); const rs = rg.getClientRects(); if (!rs.length) continue; const q = rs[0]; if (q.width === 0 && q.height === 0) continue;
        if (lastTop !== null && Math.abs(q.top - lastTop) > q.height * 0.5) line++;
        lastTop = q.top; let ch = n.textContent[i]; if (/\s/.test(ch)) ch = ' '; if (up) ch = ch.toUpperCase();
        chars.push({ ch, line, color: pcs.color, w: pcs.fontWeight, fs: parseFloat(pcs.fontSize), x: q.left, y: q.top, x2: q.right, y2: q.bottom });
      }
    }
    // build lines (trim trailing spaces)
    const L = []; chars.forEach(c => { (L[c.line] ||= []).push(c); });
    const linesOut = L.filter(Boolean).map(a => { while (a.length && a[a.length - 1].ch === ' ') a.pop(); while (a.length && a[0].ch === ' ') a.shift(); return a; }).filter(a => a.length);
    // baseline of first line via probe
    const probe = document.createElement('span'); probe.style.cssText = 'display:inline-block;width:0;height:0;vertical-align:baseline;padding:0;margin:0;border:0';
    const firstText = (() => { const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let t; while ((t = w.nextNode())) if (t.textContent.trim()) return t; })();
    let base = null;
    if (firstText) { const idx = firstText.textContent.search(/\S/); const after = firstText.splitText(idx); firstText.parentNode.insertBefore(probe, after); base = probe.getBoundingClientRect().top; probe.remove(); firstText.parentNode.normalize(); }
    const align = cs.textAlign;
    const runs = []; let text = '';
    linesOut.forEach((a, li) => { if (li) text += '\r'; a.forEach(c => { const st = c.color + '|' + c.w + '|' + c.fs; const last = runs[runs.length - 1];
      if (last && last.st === st) last.e++; else runs.push({ st, s: text.length, e: text.length + 1, color: c.color, w: c.w, fs: c.fs }); text += c.ch; }); if (runs.length) runs[runs.length - 1].e = text.length; });
    // fix run ends: recompute by walking
    let pos = 0; const runs2 = []; linesOut.forEach((a, li) => { if (li) pos++; a.forEach(c => { const st = c.color + '|' + c.w + '|' + c.fs; const last = runs2[runs2.length - 1]; if (last && last.st === st && last.e === pos) last.e++; else runs2.push({ st, s: pos, e: pos + 1, color: c.color, w: c.w, fs: c.fs }); pos++; }); });
    const l0 = linesOut[0] || []; const lx = l0.length ? (align === 'center' ? (l0[0].x + l0[l0.length - 1].x2) / 2 : align === 'right' ? l0[l0.length - 1].x2 : l0[0].x) : rect.left;
    const all = linesOut.flat(); const bx = all.length ? [Math.min(...all.map(c => c.x)), Math.min(...all.map(c => c.y)), Math.max(...all.map(c => c.x2)), Math.max(...all.map(c => c.y2))] : [rect.left, rect.top, rect.right, rect.bottom];
    const lh = cs.lineHeight === 'normal' ? parseFloat(cs.fontSize) * 1.2 : parseFloat(cs.lineHeight);
    const ls = cs.letterSpacing === 'normal' ? 0 : parseFloat(cs.letterSpacing);
    return { text, runs: runs2.map(r => ({ s: r.s, e: r.e, color: r.color, w: r.w, fs: r.fs })), align,
      fam: /Anton/.test(cs.fontFamily) ? 'Anton' : 'Jakarta', fs: parseFloat(cs.fontSize), w: cs.fontWeight, lh, ls, shadow: cs.textShadow, stroke: parseFloat(cs.webkitTextStrokeWidth) > 0 ? [parseFloat(cs.webkitTextStrokeWidth), cs.webkitTextStrokeColor] : null, colorRaw: cs.color,
      anchor: [(lx - cx) / sx, ((base ?? bx[3]) - cy) / sy], bounds: [(bx[0] - cx) / sx, (bx[1] - cy) / sy, (bx[2] - cx) / sx, (bx[3] - cy) / sy],
      lines: linesOut.length };
  }
  window.__aeSample = () => {
    const out = []; let order = 0;
    const kids = [...stage.children];
    function visit(el, acc, top) {
      if (el === glc || el.tagName === 'SCRIPT' || el.tagName === 'STYLE') return;
      const cs = getComputedStyle(el); if (cs.display === 'none') return;
      const op = acc.op * parseFloat(cs.opacity); if (op < 0.002) return;
      const r = el.getBoundingClientRect(); const tr = cs.transform === 'none' ? null : new DOMMatrixReadOnly(cs.transform);
      const sx = acc.sx * (tr ? Math.hypot(tr.a, tr.b) : 1), sy = acc.sy * (tr ? Math.hypot(tr.c, tr.d) : 1), rot = acc.rot + (tr ? Math.atan2(tr.b, tr.a) * 180 / Math.PI : 0);
      let clip = acc.clip; if (cs.clipPath && cs.clipPath !== 'none') clip = inter(clip, insetRect(cs.clipPath, r, sx));
      const hidden = cs.visibility === 'hidden';
      const blurM = cs.filter && cs.filter.match(/blur\(([\d.]+)px\)/); const blur = blurM ? parseFloat(blurM[1]) : 0;
      const base = { top, o: order++, cx: r.left + r.width / 2, cy: r.top + r.height / 2, sx, sy, rot, op, blur, clip, w0: el.offsetWidth || r.width / sx, h0: el.offsetHeight || r.height / sy };
      const eid = id(el);
      if (!hidden && el.tagName !== 'IMG' && el.tagName !== 'CANVAS' && el !== stage && ownPaint(cs))
        out.push({ ...base, k: 'b' + eid + '|' + cs.backgroundColor + cs.backgroundImage.slice(0, 80) + cs.borderTopColor, kind: 'box', o: base.o - .5 });
      if (el.tagName === 'svg') { if (!hidden) out.push({ ...base, k: 'b' + eid, kind: 'box' }); return; }
      if (el.tagName === 'IMG' && !hidden) {
        const ip = el.parentElement; const duo = ip.classList.contains('duo');
        const m = (window.__aeMeta[eid] ||= { src: el.getAttribute('src').slice(-120), b64: (()=>{const a=el.getAttribute('src'); const b=a.slice(a.indexOf(',')+1); const h=b.length>>1; return b.length+':'+b.slice(h,h+60);})(), nw: el.naturalWidth, nh: el.naturalHeight, fit: cs.objectFit, pos: cs.objectPosition, duo, gray: /grayscale/.test(cs.filter) });
        out.push({ ...base, k: 'i' + eid, kind: 'img', clip: cs.objectFit === 'cover' ? inter(clip, [r.left, r.top, r.width, r.height, 0]) : clip });
        if (duo) out.push({ ...base, k: 'g' + eid, kind: 'duo', o: base.o + .25, clip: inter(clip, [r.left, r.top, r.width, r.height, 0]) });
        return;
      }
      if (el.tagName === 'CANVAS') { if (el.classList.contains('vc') && !hidden) out.push({ ...base, k: 'v' + eid, kind: 'vid', v: el.dataset.v, fi: +el.dataset.fi || 1, clip: inter(clip, [r.left, r.top, r.width, r.height, 0]) }); return; }
      if (!acc.inText && !hidden && hasDirectText(el)) {
        const key = 't' + eid + '|' + el.textContent.trim().slice(0, 60);
        if (!window.__aeMeta[key]) window.__aeMeta[key] = textMeta(el, cs, sx, sy, r);
        out.push({ ...base, k: key, kind: 'text', o: base.o + .1 });
      }
      let kclip = clip; if (cs.overflow !== 'visible' && el !== stage) kclip = inter(clip, [r.left, r.top, r.width, r.height, parseFloat(cs.borderTopLeftRadius) * sx || 0]);
      const nacc = { op: hidden ? op : op, sx, sy, rot, clip: kclip, inText: acc.inText || (!hidden && hasDirectText(el)) };
      for (const c of el.children) visit(c, nacc, top);
    }
    kids.forEach((c, i) => visit(c, { op: 1, sx: 1, sy: 1, rot: 0, clip: null, inText: false }, i));
    return out;
  };
  window.__aeTops = () => [...stage.children].map((c, i) => ({ i, id: c.id, tag: c.tagName, z: parseInt(getComputedStyle(c).zIndex) || 0, cls: c.className && c.className.baseVal === undefined ? c.className : '' }));
});

const tracks = {}; // key -> {kind, top, o, frames:[...]}
const t0 = Date.now();
for (let f = F0; f < F0 + NF; f++) {
  const recs = await page.evaluate(t => { window.seek(t); return window.__aeSample(); }, f / FPS);
  for (const r of recs) {
    const tr = (tracks[r.k] ||= { kind: r.kind, top: r.top, o: r.o, v: r.v, frames: [] });
    tr.o = Math.min(tr.o, r.o);
    tr.frames.push([f, +r.cx.toFixed(2), +r.cy.toFixed(2), +r.sx.toFixed(4), +r.sy.toFixed(4), +r.rot.toFixed(2), +r.op.toFixed(4), +r.blur.toFixed(2),
      r.clip ? r.clip.map(x => +x.toFixed(2)) : null, +r.w0.toFixed(2), +r.h0.toFixed(2), r.fi ?? null]);
  }
  if (f % 150 === 0) console.log(`frame ${f}/${NF}  ${((Date.now() - t0) / 1000).toFixed(0)}s  nodes ${Object.keys(tracks).length}`);
}
const meta = await page.evaluate(() => window.__aeMeta);
const tops = await page.evaluate(() => window.__aeTops());
const names = await page.evaluate(() => Object.fromEntries([...document.querySelectorAll('[data-aeid]')].map((e, di) => [e.dataset.aeid, { di, id: e.id || '', cls: (e.getAttribute('class') || ''), tag: e.tagName, pid: e.parentElement ? (e.parentElement.id || e.parentElement.getAttribute('class') || '') : '' }])));

// ---------------------------------------------------------------- box screenshots
// For each box track choose a reference frame (scale/rotation closest to identity, then max opacity).
await page.addStyleTag({ content: '.__aeiso #stage *{visibility:hidden!important} .__aeiso #stage{background:transparent!important} html.__aeiso,.__aeiso body{background:transparent!important} .__aeiso #stage .__aeshow{visibility:visible!important;color:transparent!important;text-shadow:none!important}' });
let nb = 0;
for (const [k, tr] of Object.entries(tracks)) {
  if (tr.kind !== 'box') continue;
  let best = null, bs = 1e9;
  for (const fr of tr.frames) { const s = Math.abs(fr[3] - 1) + Math.abs(fr[4] - 1) + Math.abs(fr[5]) / 90 + (1 - fr[6]) * .5; if (s < bs) { bs = s; best = fr; } }
  const eid = k.slice(1).split('|')[0];
  const info = await page.evaluate(([t, eid]) => {
    window.seek(t); const el = document.querySelector(`[data-aeid="${eid}"]`); if (!el) return null;
    // neutralise opacity / clip-path / overflow on self + ancestors so the box paints fully
    const saved = []; for (let e = el; e && e.id !== 'stage'; e = e.parentElement) { saved.push([e, e.style.opacity, e.style.clipPath, e.style.overflow, e.style.filter]); e.style.opacity = '1'; e.style.clipPath = 'none'; e.style.filter = 'none'; if (e !== el) e.style.overflow = 'visible'; }
    document.documentElement.classList.add('__aeiso'); el.classList.add('__aeshow');
    const r = el.getBoundingClientRect(); const cs = getComputedStyle(el);
    window.__aeRestore = () => { el.classList.remove('__aeshow'); document.documentElement.classList.remove('__aeiso'); saved.forEach(([e, o, c, ov, fl]) => { e.style.opacity = o; e.style.clipPath = c; e.style.overflow = ov; e.style.filter = fl; }); };
    return { x: r.left, y: r.top, w: r.width, h: r.height, shadow: cs.boxShadow !== 'none' };
  }, [best[0] / FPS, eid]);
  if (!info || info.w < 1 || info.h < 1) { tr.skip = true; await page.evaluate(() => window.__aeRestore && window.__aeRestore()); continue; }
  const pad = info.shadow ? 60 : 2;
  const x = Math.max(0, Math.floor(info.x - pad)), y = Math.max(0, Math.floor(info.y - pad));
  const x2 = Math.min(VW, Math.ceil(info.x + info.w + pad)), y2 = Math.min(VH, Math.ceil(info.y + info.h + pad));
  const file = `box_${String(++nb).padStart(3, '0')}.png`;
  if (x2 - x >= 1 && y2 - y >= 1) await page.screenshot({ path: path.join(outDir, 'boxes', file), clip: { x, y, width: x2 - x, height: y2 - y }, omitBackground: true });
  else tr.skip = true;
  await page.evaluate(() => window.__aeRestore());
  // offset of PNG centre from element centre (stage px at ref frame) + ref transform
  tr.png = file; tr.ref = { f: best[0], cx: best[1], cy: best[2], sx: best[3], sy: best[4], rot: best[5], px: (x + x2) / 2, py: (y + y2) / 2, pw: x2 - x, ph: y2 - y };
}
console.log('boxes', nb);
writeFileSync(path.join(outDir, 'bake.json'), JSON.stringify({ fps: FPS, frames: NF, duration: D, w: VW, h: VH, tops, meta, names, tracks }));
console.log('done', ((Date.now() - t0) / 1000).toFixed(0) + 's', Object.keys(tracks).length, 'tracks');
await browser.close();
