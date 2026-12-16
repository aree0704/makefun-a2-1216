// Plays Twinlight Tides end to end in headless Chromium with real mouse clicks and key
// presses: every difference of every chapter is clicked (alternating panels), plus a
// deliberate miss, a hint and a pause. Any request that leaves 127.0.0.1, any page error
// or console error, or a counter that does not move as expected fails the run.
import { chromium } from 'playwright';
import { startServer } from './static-server.mjs';

const { server, origin } = await startServer();
const browser = await chromium.launch();
const problems = [];
const check = (ok, what) => {
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}`);
  if (!ok) problems.push(what);
};

try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  await page.clock.install();
  const offsite = [];
  await page.route('**/*', (route) => {
    const url = route.request().url();
    if (url.startsWith(origin) || url.startsWith('data:')) return route.continue();
    offsite.push(url);
    return route.abort();
  });
  page.on('pageerror', (e) => problems.push(`page error: ${e.message}`));
  page.on('console', (m) => m.type() === 'error' && problems.push(`console error: ${m.text()}`));

  await page.goto(`${origin}/game/index.html`);
  await page.waitForFunction(() => window.__twinlight !== undefined);
  const box = await page.locator('#stage').boundingBox();
  const scale = box.width / 1280;
  const click = (p) => page.mouse.click(box.x + p.x * scale, box.y + p.y * scale);
  const run = (ms) => page.clock.runFor(ms);
  const summary = () => page.evaluate(() => window.__twinlight.summary());

  await run(500);
  check((await page.evaluate(() => window.__twinlight.mode)) === 'title', 'title screen shows first');
  await page.keyboard.press('Enter');
  await run(300);
  check((await summary()).status === 'intro', 'Enter opens chapter I with its banner');
  await run(2200);
  check((await summary()).status === 'playing', 'the hunt starts after the banner');

  for (let chapter = 0; chapter < 3; chapter++) {
    const start = await summary();
    check(start.chapter === chapter, `chapter ${chapter + 1} is running`);
    if (start.status === 'intro') await run(2200);
    const total = start.remaining;

    // A miss in an empty corner costs time and counts.
    await click({ x: 640 + 12, y: 116 + 452 });
    await run(100);
    const afterMiss = await summary();
    check(afterMiss.misses === 1 && afterMiss.timeLeft < start.timeLeft - 4, 'a miss is counted and burns 5 seconds');

    // A hint lights up and uses a charge.
    await click(await page.evaluate(() => window.__twinlight.hintButton));
    await run(100);
    check((await summary()).hintsLeft === 2, 'the hint button spends one of three hints');

    let n = 0;
    for (;;) {
      const targets = await page.evaluate(() => window.__twinlight.targets());
      if (targets.length === 0) break;
      const t = targets[0];
      await click(n % 2 === 0 ? t.left : t.right);
      await run(250);
      n++;
      const s = await summary();
      check(s.found === n, `chapter ${chapter + 1}: find ${n}/${total} (${t.id}, ${n % 2 === 1 ? 'left' : 'right'} panel)`);
      if (n > total + 2) break;
    }
    const cleared = await summary();
    check(cleared.status === 'cleared' && cleared.remaining === 0, `chapter ${chapter + 1} clears with every difference found`);
    await run(1500);

    if (chapter === 0) {
      // Pause and resume are checked once, on the way into chapter II.
      await page.keyboard.press('Enter');
      await run(2300);
      await page.keyboard.press('p');
      await run(100);
      check((await page.evaluate(() => window.__twinlight.mode)) === 'paused', 'P pauses the hunt');
      const frozen = (await summary()).timeLeft;
      await run(1500);
      check((await summary()).timeLeft === frozen, 'the wick does not burn while paused');
      await page.keyboard.press('p');
      await run(100);
      check((await page.evaluate(() => window.__twinlight.mode)) === 'hunt', 'P resumes');
    } else {
      await page.keyboard.press('Enter');
      await run(2300);
    }
  }
  check((await page.evaluate(() => window.__twinlight.mode)) === 'finale', 'the voyage log follows chapter III');
  check(offsite.length === 0, `no request left the local server${offsite.length ? `: ${offsite.join(', ')}` : ''}`);
} finally {
  await browser.close();
  server.close();
}
for (const p of problems.filter((p) => !p.startsWith('chapter'))) if (p.includes('error')) console.log(`FAIL ${p}`);
console.log(problems.length ? `${problems.length} problem(s)` : 'playtest passed');
process.exitCode = problems.length ? 1 : 0;
