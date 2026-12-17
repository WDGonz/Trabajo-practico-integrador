import { chromium } from 'playwright-core';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--no-sandbox', '--disable-gpu'] });
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, colorScheme: 'light' });
await page.goto(pathToFileURL(path.join(root, 'index.html')).href);
await page.addStyleTag({ content: '.capas-pila { animation: none !important; }' });
await page.locator('.capas').scrollIntoViewIfNeeded();
await page.waitForTimeout(1400);
const out = await page.evaluate(() => {
  const result = {};
  const layers = [...document.querySelectorAll('.capa')];
  for (const pct of [[20,90]]) {
    const key = pct.join(',');
    const hits = [];
    for (const [li, layer] of layers.entries()) {
      const p = document.createElement('i');
      p.dataset.probe = key + '-' + li;
      p.style.cssText = `position:absolute;left:${pct[0]}%;top:${pct[1]}%;width:3px;height:3px;pointer-events:auto;background:red;transform:translateZ(3px);`;
      layer.append(p);
    }
    const positions = layers.map((l, li) => {
      const p = l.querySelector(`[data-probe="${key}-${li}"]`);
      const r = p.getBoundingClientRect();
      const cx = r.left + 1.5, cy = r.top + 1.5;
      const stack = document.elementsFromPoint(cx, cy);
      const top = stack.find(e => e.classList?.contains('capa') || e.dataset?.probe);
      return { layer: li + 1, at: [+cx.toFixed(1), +cy.toFixed(1)], top: top?.dataset.probe || top?.className, visible: top === p, stack: stack.map(e => e.tagName + '.' + (e.className || '') + (e.dataset?.probe ? '#'+e.dataset.probe : '')).slice(0,6) };
    });
    hits.push(...positions);
    layers.forEach(l => l.querySelectorAll('i[data-probe]').forEach(e => e.remove()));
    result[key] = hits;
  }
  return result;
});
for (const [key, hits] of Object.entries(out)) {
  console.log(key, JSON.stringify(hits, null, 2));
}
await browser.close();
