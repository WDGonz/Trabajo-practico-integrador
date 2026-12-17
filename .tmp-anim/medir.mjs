import { chromium } from 'playwright-core';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--no-sandbox', '--disable-gpu'] });
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, colorScheme: 'light' });
await page.goto(pathToFileURL(path.join(root, 'index.html')).href);
await page.locator('.capas').scrollIntoViewIfNeeded();
await page.waitForTimeout(1800);
console.log(JSON.stringify(await page.evaluate(() => {
  const q = s => document.querySelector(s);
  const rect = el => { const r = el.getBoundingClientRect(); return { x: +r.x.toFixed(1), y: +r.y.toFixed(1), w: +r.width.toFixed(1), h: +r.height.toFixed(1) }; };
  return {
    scrollY: scrollY,
    scene: rect(q('.capas-escena')), pila: rect(q('.capas-pila')),
    capas: [...document.querySelectorAll('.capa')].map(el => ({ cls: el.className, rect: rect(el), transform: getComputedStyle(el).transform })),
    pilaStyle: getComputedStyle(q('.capas-pila')).transform,
    sep: getComputedStyle(q('.capas-pila')).getPropertyValue('--sep'),
  };
}), null, 2));
await browser.close();
