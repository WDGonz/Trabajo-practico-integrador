import { chromium } from 'playwright-core';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const url = pathToFileURL(path.join(root, 'index.html')).href;
const browser = await chromium.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
  args: ['--no-sandbox', '--disable-gpu'],
});

async function makePage(options) {
  const context = await browser.newContext(options);
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', err => errors.push(err.message));
  await page.goto(url, { waitUntil: 'load' });
  await page.locator('.capas').scrollIntoViewIfNeeded();
  await page.waitForTimeout(1250);
  return { context, page, errors };
}

const read = page => page.evaluate(() => {
  const op = (el, pseudo = null) => +(+getComputedStyle(el, pseudo).opacity).toFixed(2);
  const capas = document.querySelector('.capas');
  return {
    overlay: [...document.querySelectorAll('.capa-brillo')].map(el => op(el)),
    nodos: [...document.querySelectorAll('.capa-nodo')].map(el => op(el)),
    filas: [...document.querySelectorAll('.capas-lista a')].map(el => op(el, '::before')),
    titulos: [...document.querySelectorAll('.capas-texto b')].map(el => getComputedStyle(el).color),
    abierta: capas.classList.contains('abierta'),
    pausada: capas.classList.contains('pausada'),
    botonDisplay: getComputedStyle(document.querySelector('.capas-recorrido')).display,
    botonTexto: document.querySelector('.capas-recorrido__texto').textContent,
    tiempo: document.querySelector('.capa-brillo').getAnimations()[0]?.currentTime ?? null,
    animCapa: document.getAnimations().filter(a => a.animationName?.startsWith('capa-')).length,
  };
});

// 1. Escritorio, tema claro, movimiento normal: cuatro etapas sincronizadas.
{
  const { context, page, errors } = await makePage({ viewport: { width: 1440, height: 1000 }, colorScheme: 'light', reducedMotion: 'no-preference' });
  for (const [stage, t] of [['hardware', 2800], ['nube', 6800], ['aplicaciones', 10800], ['seguridad', 14800]]) {
    await page.evaluate(t => {
      for (const a of document.getAnimations()) {
        if (a.animationName?.startsWith('capa-')) {
          a.pause();
          a.currentTime = t;
        }
      }
    }, t);
    await page.waitForTimeout(120);
    const state = await read(page);
    const activeOverlay = state.overlay.findIndex(v => v > .9);
    const activeNode = state.nodos.findIndex(v => v > .9);
    const activeRow = state.filas.findIndex(v => v > .9);
    console.log('ETAPA', stage, JSON.stringify({ activeOverlay, activeNode, activeRow, overlay: state.overlay, titulos: state.titulos, tiempos: state.tiempo }));
    await page.screenshot({ path: path.join(here, `final-${stage}.png`) });
  }
  console.log('ERRORES', JSON.stringify(errors));
  await context.close();
}

// 2. Tema oscuro.
{
  const { context, page } = await makePage({ viewport: { width: 1440, height: 1000 }, colorScheme: 'dark', reducedMotion: 'no-preference' });
  console.log('TEMA', await page.evaluate(() => document.documentElement.dataset.tema));
  await page.evaluate(() => {
    for (const a of document.getAnimations()) {
      if (a.animationName?.startsWith('capa-')) { a.pause(); a.currentTime = 10800; }
    }
  });
  await page.waitForTimeout(120);
  console.log('OSCURO', JSON.stringify(await read(page)));
  await page.screenshot({ path: path.join(here, 'final-oscuro.png') });
  await context.close();
}

// 3. Móvil.
{
  const { context, page } = await makePage({ viewport: { width: 390, height: 844 }, colorScheme: 'light', reducedMotion: 'no-preference' });
  await page.evaluate(() => {
    for (const a of document.getAnimations()) {
      if (a.animationName?.startsWith('capa-')) { a.pause(); a.currentTime = 10800; }
    }
  });
  await page.waitForTimeout(120);
  console.log('MOVIL', JSON.stringify(await page.evaluate(() => {
    const r = s => { const b = document.querySelector(s).getBoundingClientRect(); return { top: +b.top.toFixed(1), bottom: +b.bottom.toFixed(1), left: +b.left.toFixed(1), right: +b.right.toFixed(1) }; };
    return { scene: r('.capas-escena'), pila: r('.capas-pila'), boton: r('.capas-recorrido'), anchoDoc: document.documentElement.scrollWidth, ancho: innerWidth };
  })));
  await page.screenshot({ path: path.join(here, 'final-movil.png') });
  await context.close();
}

// 4. Pausa / reanudación real y preferencia de movimiento reducido.
{
  const { context, page } = await makePage({ viewport: { width: 1440, height: 1000 }, colorScheme: 'light', reducedMotion: 'no-preference' });
  await page.waitForTimeout(1800);
  const before = await read(page);
  await page.locator('.capas-recorrido').click();
  const pausedStart = await read(page);
  await page.waitForTimeout(900);
  const pausedLater = await read(page);
  console.log('PAUSA', JSON.stringify({ before: before.tiempo, pausedStart: pausedStart.tiempo, pausedLater: pausedLater.tiempo, pausada: pausedLater.pausada, texto: pausedLater.botonTexto, estado: await page.locator('.capas').evaluate(el => getComputedStyle(el).getPropertyValue('--recorrido-estado')) }));
  await page.locator('.capas-recorrido').click();
  await page.waitForTimeout(500);
  const resumed = await read(page);
  console.log('REANUDAR', JSON.stringify({ tiempo: resumed.tiempo, pausada: resumed.pausada, texto: resumed.botonTexto }));
  await context.close();
}
{
  const { context, page } = await makePage({ viewport: { width: 1440, height: 1000 }, colorScheme: 'light', reducedMotion: 'reduce' });
  await page.waitForTimeout(1700);
  const state = await read(page);
  console.log('REDUCIDO', JSON.stringify({ animCapa: state.animCapa, botonDisplay: state.botonDisplay, overlay: state.overlay, nodos: state.nodos, filas: state.filas, abierta: state.abierta }));
  await context.close();
}

await browser.close();
process.exit(0);
