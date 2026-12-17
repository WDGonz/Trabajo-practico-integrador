import { chromium } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const outDir = path.join(here, 'gif-cuadros');
fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(outDir, { recursive: true });

const browser = await chromium.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
  args: ['--no-sandbox', '--disable-gpu'],
});
const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, colorScheme: 'light', reducedMotion: 'no-preference', deviceScaleFactor: 1 });
const page = await context.newPage();
await page.goto(pathToFileURL(path.join(root, 'index.html')).href, { waitUntil: 'load' });
await page.locator('.capas').scrollIntoViewIfNeeded();
await page.waitForSelector('.capas.abierta');
await page.waitForTimeout(1300);
const clip = await page.evaluate(() => {
  const r = document.querySelector('.capas').getBoundingClientRect();
  return { x: Math.floor(r.x), y: Math.floor(r.y), width: Math.ceil(r.width), height: Math.ceil(r.height) };
});
console.log('clip', clip);

const step = 120;
const start = 1560;
const count = 134;
for (let i = 0; i < count; i++) {
  const t = start + i * step;
  await page.evaluate(t => {
    for (const a of document.getAnimations()) {
      a.pause();
      a.currentTime = t;
    }
  }, t);
  await page.waitForTimeout(28);
  const buf = await page.screenshot({ clip, type: 'png' });
  fs.writeFileSync(path.join(outDir, `cuadro_${String(i).padStart(3, '0')}.png`), buf);
  if (i % 20 === 0) console.log('cuadro', i);
}
await context.close();
await browser.close();
console.log('listo', count);
process.exit(0);
