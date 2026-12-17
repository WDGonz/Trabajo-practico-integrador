import { chromium } from 'playwright-core';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--no-sandbox', '--disable-gpu'] });
const widths = [1440, 1200, 1024, 960, 820, 768, 760, 700, 390, 360];
for (const width of widths) {
  const height = width <= 760 ? 900 : 1000;
  const context = await browser.newContext({ viewport: { width, height }, colorScheme: 'light', reducedMotion: 'no-preference' });
  const page = await context.newPage();
  await page.goto(pathToFileURL(path.join(root, 'index.html')).href, { waitUntil: 'load' });
  await page.locator('.capas').scrollIntoViewIfNeeded();
  await page.waitForTimeout(1250);
  await page.evaluate(() => {
    for (const a of document.getAnimations()) if (a.animationName?.startsWith('capa-')) { a.pause(); a.currentTime = 10800; }
  });
  await page.waitForTimeout(100);
  const metrics = await page.evaluate(() => {
    const rect = s => { const r = document.querySelector(s).getBoundingClientRect(); return { top: +r.top.toFixed(1), bottom: +r.bottom.toFixed(1), left: +r.left.toFixed(1), right: +r.right.toFixed(1), height: +r.height.toFixed(1), width: +r.width.toFixed(1) }; };
    const scene = rect('.capas-escena'), pila = rect('.capas-pila'), boton = rect('.capas-recorrido');
    return { scene, pila, boton, gapPilaBoton: +(boton.top - pila.bottom).toFixed(1), gapBotonFondo: +(scene.bottom - boton.bottom).toFixed(1), desborde: document.documentElement.scrollWidth - innerWidth, botonDisplay: getComputedStyle(document.querySelector('.capas-recorrido')).display };
  });
  console.log(width, JSON.stringify(metrics));
  if ([820, 768, 390].includes(width)) {
    await page.evaluate(() => window.scrollTo(0, document.querySelector('.capas-escena').getBoundingClientRect().top + scrollY - 96));
    await page.waitForTimeout(180);
    await page.screenshot({ path: path.join(here, `responsive-${width}.png`) });
  }
  await context.close();
}
await browser.close();
process.exit(0);
