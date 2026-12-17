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
page.on('console', msg => console.log('console:', msg.type(), msg.text()));
page.on('pageerror', err => console.log('pageerror:', err.message));
await page.goto(pathToFileURL(path.join(root, 'index.html')).href, { waitUntil: 'load' });
await page.locator('.capas').scrollIntoViewIfNeeded();
await page.waitForTimeout(1800);
console.log(await page.locator('.capas').evaluate(el => ({ rect: el.getBoundingClientRect().toJSON(), cls: el.className, tema: document.documentElement.dataset.tema })));
await page.locator('.capas').screenshot({ path: path.join(here, 'antes-capas.png') });
await page.screenshot({ path: path.join(here, 'antes-viewport.png') });
await browser.close();
