import { chromium } from 'playwright'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
const [, , html, outdir, times] = process.argv;
const b = await chromium.launch({ args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: 640, height: 1024 } });
p.on('pageerror', e => console.error('ERR', e.message)); p.on('console', m => console.log('LOG', m.text()));
await p.goto(pathToFileURL(path.resolve(html)).href + '?render');
await p.waitForFunction(() => typeof window.seek === 'function');
for (const t of times.split(',')) { await p.evaluate(t => seek(+t), t); await p.screenshot({ path: `${outdir}/s_${t}.png` }); }
await b.close();
