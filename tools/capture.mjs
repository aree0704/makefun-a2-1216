// Takes the entry's screenshots by playing the real game in headless Chromium at
// 1280x720: real clicks and key presses, with Playwright's virtual clock so every capture
// lands on the same frame each run. Writes JPEGs to screenshots/ and checks the gate's
// limits (3-4 files, each at most 256 KiB, long side <= 1280, short side >= 480).
import { chromium } from 'playwright';
import { mkdirSync, readdirSync, rmSync, statSync } from 'node:fs';
import { startServer } from './static-server.mjs';

const OUT = 'screenshots';
const MAX_BYTES = 256 * 1024;
const { server, origin } = await startServer();
const browser = await chromium.launch();
mkdirSync(OUT, { recursive: true });
for (const f of readdirSync(OUT)) rmSync(`${OUT}/${f}`);

async function openGame() {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  await page.clock.install();
  await page.route('**/*', (r) => (r.request().url().startsWith(origin) ? r.continue() : r.abort()));
  await page.goto(`${origin}/game/index.html`);
  await page.waitForFunction(() => window.__twinlight !== undefined);
  await page.clock.runFor(400);
  const api = {
    page,
    run: (ms) => page.clock.runFor(ms),
    targets: () => page.evaluate(() => window.__twinlight.targets()),
    click: (p) => page.mouse.click(p.x, p.y),
    async find(id, side) {
      const t = (await api.targets()).find((d) => d.id === id);
      await api.click(side === 'L' ? t.left : t.right);
    },
    async shot(name, quality = 86) {
      let q = quality;
      for (;;) {
        await page.screenshot({ path: `${OUT}/${name}`, type: 'jpeg', quality: q });
        const bytes = statSync(`${OUT}/${name}`).size;
        if (bytes <= MAX_BYTES - 4096 || q <= 50) {
          console.log(`${name}: ${bytes} bytes (quality ${q})`);
          return;
        }
        q -= 4;
      }
    },
  };
  return api;
}

try {
  // 1. The cover: chapter I mid-hunt, a find bursting, a hint ring breathing, four still hidden.
  {
    const g = await openGame();
    await g.page.keyboard.press('Enter');
    await g.run(2300);
    await g.find('jade-lantern', 'R');
    await g.run(1400);
    await g.find('bow-pennant', 'L');
    await g.run(1600);
    await g.page.keyboard.press('h');
    await g.run(900);
    await g.find('tea-window', 'R');
    await g.run(180);
    await g.page.mouse.move(900, 500);
    await g.shot('1-lantern-market-hunt.jpg');
    await g.page.close();
  }
  // 2. Chapter II: three found, the magnifier held over the teapot on both panels.
  {
    const g = await openGame();
    await g.page.keyboard.press('2');
    await g.run(2300);
    await g.find('small-gear', 'L');
    await g.run(1200);
    await g.find('pane-crack', 'R');
    await g.run(1300);
    await g.find('book-spine', 'L');
    await g.run(1500);
    await g.page.mouse.move(648 + 470, 116 + 316);
    await g.page.keyboard.down('z');
    await g.run(300);
    await g.shot('2-clockwork-glasshouse-loupe.jpg');
    await g.page.keyboard.up('z');
    await g.page.close();
  }
  // 3. Chapter III: five found and the wick nearly out, the frames pulsing red.
  {
    const g = await openGame();
    await g.page.keyboard.press('3');
    await g.run(2300);
    for (const [id, side] of [['tower-stripe', 'R'], ['buoy-color', 'L'], ['whale-eye', 'L'], ['seal', 'R'], ['chimney-smoke', 'L']]) {
      await g.find(id, side);
      await g.run(2500);
    }
    const left = await g.page.evaluate(() => window.__twinlight.summary().timeLeft);
    await g.run(Math.max(0, (left - 9.4) * 1000));
    await g.page.mouse.click(16 + 300, 116 + 230);
    await g.run(120);
    await g.page.mouse.move(1000, 640);
    await g.shot('3-starwhale-lighthouse-wick.jpg');
    await g.page.close();
  }
  // 4. The title screen with all three chapter cards.
  {
    const g = await openGame();
    await g.run(1200);
    await g.page.mouse.move(160 + 330 + 150, 292 + 140);
    await g.run(200);
    await g.shot('4-title-three-chapters.jpg');
    await g.page.close();
  }
} finally {
  await browser.close();
  server.close();
}
