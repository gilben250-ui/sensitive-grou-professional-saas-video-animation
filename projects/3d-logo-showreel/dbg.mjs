import { chromium } from 'playwright';
const b = await chromium.launch({ args: ['--allow-file-access-from-files','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] }); const p = await b.newPage();
p.on('console', m => console.log('CONSOLE', m.text().slice(0,300))); p.on('pageerror', e => console.log('ERR', e.message.slice(0,300)));
await p.goto(new URL('./s3nsitive-3d-logo.html?render', import.meta.url).href); await p.waitForTimeout(5000);
console.log(await p.evaluate(() => typeof window.seek));
await b.close();
