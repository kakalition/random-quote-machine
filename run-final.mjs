import { chromium } from 'playwright';

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1400, height: 1200 } });
page.on('pageerror', e => console.log('PAGEERROR:', e.message.slice(0, 300)));

await page.goto('http://127.0.0.1:4180/', { waitUntil: 'networkidle' });
await page.waitForTimeout(6000);

const out = await page.evaluate(async () => {
  window.FCC_Global.selectProject('random-quote-machine');
  await new Promise(r => setTimeout(r, 1500));

  const results = [];
  const finished = new Promise((resolve) => {
    // FFCReRunTests registers the suites then calls mocha.run(); hook the
    // reporter on the *next* run by wrapping mocha.run.
    const originalRun = window.mocha.run.bind(window.mocha);
    window.mocha.run = function (...args) {
      const runner = originalRun(...args);
      runner.on('pass', t => results.push({ ok: true, title: t.title.replace(/\s+/g, ' ').slice(0, 80) }));
      runner.on('fail', (t, err) => results.push({ ok: false, title: t.title.replace(/\s+/g, ' ').slice(0, 80), err: String(err && err.message).slice(0, 150) }));
      runner.on('end', resolve);
      return runner;
    };
    try { window.FCC_Global.FCCRerunTests(); } catch (e) { results.push({ ok: false, title: 'FCCRerunTests threw', err: e.message }); resolve(); }
    setTimeout(resolve, 90000);
  });

  await finished;
  return results;
});

const pass = out.filter(r => r.ok).length;
console.log(`RESULT: ${pass}/${out.length} passing`);
out.filter(r => !r.ok).forEach(f => console.log('  FAIL:', f.title, '::', f.err));
if (!out.length) console.log('no tests collected');
await browser.close();
