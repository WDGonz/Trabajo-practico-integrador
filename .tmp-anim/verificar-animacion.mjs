import { chromium } from 'playwright-core';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const browser = await chromium.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
  args: ['--no-sandbox', '--disable-gpu'],
});
const context = await browser.newContext({
  viewport: { width: 1440, height: 1000 },
  colorScheme: 'light',
  reducedMotion: 'no-preference',
});
const page = await context.newPage();
page.on('pageerror', err => console.log('pageerror:', err.message));
await page.goto(pathToFileURL(path.join(root, 'index.html')).href, { waitUntil: 'load' });
await page.locator('.capas').scrollIntoViewIfNeeded();
await page.waitForSelector('.capas.abierta');
await page.waitForTimeout(1250);

async function readState(label) {
  const state = await page.evaluate(() => {
    const Q = s => document.querySelector(s);
    const op = (el, pseudo = null) => +(+getComputedStyle(el, pseudo).opacity).toFixed(2);
    return {
      tiempo: document.getAnimations().find(a => a.animationName === 'capa-turno')?.currentTime ?? null,
      overlays: [...document.querySelectorAll('.capa-brillo')].map(el => op(el)),
      nodos: [...document.querySelectorAll('.capa-nodo')].map(el => op(el)),
      filas: [...document.querySelectorAll('.capas-lista a')].map(el => op(el, '::before')),
      titulos: [...document.querySelectorAll('.capas-texto b')].map(el => getComputedStyle(el).color),
      botonVisible: getComputedStyle(Q('.capas-recorrido')).display,
      botonTexto: Q('.capas-recorrido__texto').textContent,
    };
  });
  console.log(label, JSON.stringify(state));
  return state;
}

const frames = [
  ['hardware', 2800],
  ['transicion-1-a-2', 5120],
  ['nube', 6800],
  ['aplicaciones', 10800],
  ['seguridad', 14800],
];
for (const [name, t] of frames) {
  await page.evaluate(t => {
    for (const a of document.getAnimations()) {
      if (a.animationName?.startsWith('capa-')) {
        a.pause();
        a.currentTime = t;
      }
    }
  }, t);
  await page.waitForTimeout(180);
  await readState(name);
  await page.screenshot({ path: path.join(here, `etapa-${name}.png`) });
}

await browser.close();
