import { chromium } from 'playwright-core';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const url = pathToFileURL(path.join(root, 'index.html')).href;
const browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--no-sandbox', '--disable-gpu'] });

// Interacción de puntero: al señalar una fila manda su resaltado y se oculta el recorrido automático.
{
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, colorScheme: 'light', reducedMotion: 'no-preference' });
  const page = await context.newPage();
  await page.goto(url, { waitUntil: 'load' });
  await page.locator('.capas').scrollIntoViewIfNeeded();
  await page.waitForTimeout(2300);
  await page.locator('.capas-lista a[data-capa="3"]').hover();
  await page.waitForTimeout(550);
  console.log('HOVER', JSON.stringify(await page.evaluate(() => {
    const op = (el, p = null) => +(+getComputedStyle(el, p).opacity).toFixed(2);
    return {
      capaHover: document.querySelector('.capas-lista a[data-capa="3"]').matches(':hover'),
      overlay: [...document.querySelectorAll('.capa-brillo')].map(el => op(el)),
      nodos: [...document.querySelectorAll('.capa-nodo')].map(el => op(el)),
      filas: [...document.querySelectorAll('.capas-lista a')].map(el => op(el, '::before')),
      filtros: [...document.querySelectorAll('.capa')].map(el => getComputedStyle(el).filter),
      tituloActivo: getComputedStyle(document.querySelector('.capas-lista a[data-capa="3"] .capas-texto b')).color,
      overlayAnim: getComputedStyle(document.querySelector('.capa-brillo')).animationName,
    };
  })));
  await page.mouse.move(10, 500);
  await page.waitForTimeout(250);
  console.log('SIN_HOVER', JSON.stringify(await page.evaluate(() => ({
    overlayAnim: getComputedStyle(document.querySelector('.capa-brillo')).animationName,
    filaAnim: getComputedStyle(document.querySelector('.capas-lista a'), '::before').animationName,
    tituloColor: getComputedStyle(document.querySelector('.capas-lista a[data-capa="3"] .capas-texto b')).color,
  }))));
  await context.close();
}

// Teclado: foco visible y activación del botón con Enter.
{
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, colorScheme: 'light', reducedMotion: 'no-preference' });
  const page = await context.newPage();
  await page.goto(url, { waitUntil: 'load' });
  await page.locator('.capas').scrollIntoViewIfNeeded();
  await page.waitForTimeout(1450);
  const boton = page.locator('.capas-recorrido');
  await boton.focus();
  await page.keyboard.press('Enter');
  await page.waitForTimeout(150);
  console.log('TECLADO_PAUSA', JSON.stringify(await boton.evaluate(el => ({ activo: document.activeElement === el, texto: el.querySelector('.capas-recorrido__texto').textContent, pausada: el.closest('.capas').classList.contains('pausada'), outline: getComputedStyle(el).outlineStyle }))));
  await page.keyboard.press('Enter');
  await page.waitForTimeout(150);
  console.log('TECLADO_REANUDA', JSON.stringify(await boton.evaluate(el => ({ activo: document.activeElement === el, texto: el.querySelector('.capas-recorrido__texto').textContent, pausada: el.closest('.capas').classList.contains('pausada') }))));
  await context.close();
}

// Espaciado final en los dos anchos más ajustados.
for (const width of [760, 700, 390, 360]) {
  const context = await browser.newContext({ viewport: { width, height: 900 }, colorScheme: 'light', reducedMotion: 'no-preference' });
  const page = await context.newPage();
  await page.goto(url, { waitUntil: 'load' });
  await page.locator('.capas').scrollIntoViewIfNeeded();
  await page.waitForTimeout(1250);
  console.log('GAP', width, JSON.stringify(await page.evaluate(() => {
    const r = s => document.querySelector(s).getBoundingClientRect();
    return { pilaBoton: +(r('.capas-recorrido').top - r('.capas-pila').bottom).toFixed(1), desborde: document.documentElement.scrollWidth - innerWidth };
  })));
  await context.close();
}

await browser.close();
process.exit(0);
