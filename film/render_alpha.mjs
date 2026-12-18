// Renders a seekable page (window.VIDEO + window.seek) with a TRANSPARENT background to ProRes 4444 (.mov, alpha).
// usage: node render_alpha.mjs page.html out.mov [fps=30] [subframes=3] [workers=4]
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { writeFileSync, rmSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
const [, , html, out, a3 = '30', a4 = '3', a5 = '4'] = process.argv;
const run = (args) => new Promise((res, rej) => { const p = spawn('ffmpeg', args, { stdio: 'inherit' }); p.on('close', c => c ? rej(new Error('ffmpeg ' + c)) : res()); });
const url = pathToFileURL(path.resolve(html)).href + '?render' + (process.env.Q || '');
const browser = await chromium.launch({ args: ['--allow-file-access-from-files', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
async function openPage(V) {
  const page = await browser.newPage({ viewport: { width: V ? V.w : 800, height: V ? V.h : 600 }, deviceScaleFactor: +(process.env.SCALE || 1) });
  page.on('pageerror', e => console.error('PAGE ERROR', e.message));
  await page.goto(url); await page.waitForFunction(() => window.VIDEO && typeof window.seek === 'function');
  await page.evaluate(async () => { await document.fonts.ready; });
  return page;
}
const probe = await openPage(); const V = await probe.evaluate(() => window.VIDEO); await probe.close();
const shot = async (page, t) => { await page.evaluate(t => window.seek(t), t); return page.screenshot({ type: 'png', omitBackground: true }); };
const fps = +a3, sub = Math.max(1, +a4), workers = Math.max(1, +a5), N = Math.round(V.duration * fps);
const base = out.replace(/\.mov$/, ''), per = Math.ceil(N / workers), segs = [], t0 = Date.now(); let done = 0;
// motion blur in premultiplied space so transparent edges don't darken
const vf = ['-vf', `format=rgba,premultiply=inplace=1${sub > 1 ? `,tmix=frames=${sub},select='eq(mod(n\\,${sub})\\,${sub - 1})',setpts=N/(${fps}*TB)` : ''},unpremultiply=inplace=1`];
await Promise.all(Array.from({ length: workers }, async (_, w) => {
  const a = w * per, b = Math.min(N, a + per); if (a >= b) return;
  const seg = `${base}_seg${w}.mov`; segs[w] = seg;
  const page = await openPage(V);
  const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'png', '-framerate', String(fps * sub), '-i', '-', ...vf,
    '-r', String(fps), '-c:v', 'prores_ks', '-profile:v', '4444', '-pix_fmt', 'yuva444p10le', '-alpha_bits', '16', '-vendor', 'apl0', seg], { stdio: ['pipe', 'inherit', 'inherit'] });
  const closed = new Promise(r => ff.on('close', r));
  for (let f = a; f < b; f++) {
    for (let s = 0; s < sub; s++) { const buf = await shot(page, (f + (sub > 1 ? (s / sub) * 0.5 : 0)) / fps); if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r)); }
    if (++done % 30 === 0) process.stdout.write(`\r${done}/${N} frames  ${((Date.now() - t0) / 1000).toFixed(0)}s`);
  }
  ff.stdin.end(); await closed; await page.close();
}));
const list = base + '_segs.txt';
writeFileSync(list, segs.filter(Boolean).map(s => `file '${path.resolve(s)}'`).join('\n'));
await run(['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', out]);
segs.filter(Boolean).forEach(s => rmSync(s)); rmSync(list);
console.log(`\nalpha video -> ${out}  (${((Date.now() - t0) / 1000).toFixed(0)}s)`);
await browser.close();
