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
const result = await page.evaluate(() => {
  const layers = [...document.querySelectorAll('.capa')];
  const out = {};
  for (const radius of [14, 18]) {
    out[radius] = [];
    const samples = [[0,0], [radius,0], [-radius,0], [0,radius], [0,-radius], [radius*.707,radius*.707], [-radius*.707,radius*.707], [radius*.707,-radius*.707], [-radius*.707,-radius*.707]];
    for (const yp of [89, 90, 91, 92, 93, 94, 95]) {
      for (const xp of [66, 70, 74, 78, 82, 86, 90]) {
        const cx = xp * 3.2, cy = yp * 3.2;
        let ok = true;
        for (const layer of layers) {
          if (!ok) break;
          for (const [dx, dy] of samples) {
            const p = document.createElement('i');
            p.style.cssText = `position:absolute;left:${cx + dx - 1}px;top:${cy + dy - 1}px;width:3px;height:3px;pointer-events:auto;transform:translateZ(3px);`;
            layer.append(p);
            const r = p.getBoundingClientRect();
            const firstLayer = document.elementsFromPoint(r.left + 1, r.top + 1).find(e => e.classList?.contains('capa'));
            p.remove();
            if (firstLayer !== layer) { ok = false; break; }
          }
        }
        if (ok) out[radius].push([xp, yp]);
      }
    }
  }
  return out;
});
for (const [r, list] of Object.entries(result)) console.log('radio', r, JSON.stringify(list));
await browser.close();
process.exit(0);
