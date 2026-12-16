// Verifies every chapter's art in headless Chromium: each difference must change pixels
// inside its own hit circle, and no pixel may change outside every circle (no accidental
// differences). Writes a sheet per scene (left, right, diff mask) to .capture/ for review.
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
import { startServer } from './static-server.mjs';

const MIN_CHANGED = 12;
const { server, origin } = await startServer();
const browser = await chromium.launch();
let failures = 0;
try {
  const page = await browser.newPage({ viewport: { width: 1870, height: 480 } });
  page.on('pageerror', (e) => {
    console.error('page error:', e.message);
    failures++;
  });
  await page.goto(`${origin}/tools/scene-lab.html`);
  await page.waitForFunction(() => window.labReady === true);
  const count = await page.evaluate(() => window.labCount);
  mkdirSync('.capture', { recursive: true });
  for (let i = 0; i < count; i++) {
    const r = await page.evaluate((n) => window.labScene(n), i);
    await page.locator('#lab').screenshot({ path: `.capture/lab-${i + 1}-${r.id}.png` });
    const weak = Object.entries(r.inside).filter(([, n]) => n < MIN_CHANGED);
    const ok = weak.length === 0 && r.stray === 0;
    if (!ok) failures++;
    console.log(`${ok ? 'PASS' : 'FAIL'} ${r.id}: ${Object.keys(r.inside).length} differences, painted in ${r.ms} ms`);
    for (const [id, n] of Object.entries(r.inside)) console.log(`  ${n >= MIN_CHANGED ? 'ok  ' : 'WEAK'} ${id}: ${n} changed px`);
    if (r.stray) console.log(`  stray changed px outside every circle: ${r.stray}, e.g. ${JSON.stringify(r.straySample)}`);
  }
} finally {
  await browser.close();
  server.close();
}
console.log(failures ? `${failures} problem(s)` : 'all scenes verified');
process.exitCode = failures ? 1 : 0;
