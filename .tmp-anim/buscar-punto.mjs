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
  const result = [];
  const layers = [...document.querySelectorAll('.capa')];
  for (let y = 40; y <= 98; y += 4) {
    for (let x = 4; x <= 98; x += 4) {
      const key = x + ',' + y;
      for (const [li, layer] of layers.entries()) {
        const p = document.createElement('i');
        p.dataset.probe = key + '-' + li;
        p.style.cssText = `position:absolute;left:${x}%;top:${y}%;width:4px;height:4px;pointer-events:auto;transform:translateZ(3px);`;
        layer.append(p);
      }
      const visible = layers.map((l, li) => {
        const p = l.querySelector(`[data-probe="${key}-${li}"]`);
        const r = p.getBoundingClientRect();
        const stack = document.elementsFromPoint(r.left + 2, r.top + 2).filter(e => !e.classList?.contains('capas-pila'));
        const first = stack.find(e => e.classList?.contains('capa'));
        return first === l || p.contains(first);
      });
      layers.forEach(l => l.querySelectorAll('i[data-probe]').forEach(e => e.remove()));
      if (visible.every(Boolean)) result.push([x, y]);
    }
  }
  return result;
});
console.log(JSON.stringify(out));
await browser.close();
