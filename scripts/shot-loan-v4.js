const puppeteer = require('puppeteer');
const fs = require('fs');

(async () => {
  const browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox'] });
  const page = await browser.newPage();
  await page.setViewport({ width: 430, height: 932, deviceScaleFactor: 3 });
  await page.goto('http://localhost:8270/loan', { waitUntil: 'load', timeout: 30000 });
  await new Promise(r => setTimeout(r, 3000));

  // Fill values
  const inputs = await page.$$('input');
  await inputs[0].type('1000000');
  await inputs[1].type('4.2');
  await inputs[2].type('360');

  // Find the node with EXACT text "计算" - look for the most specific match
  const btnCoords = await page.evaluate(() => {
    // Walk all elements and find the one whose direct textContent is exactly "计算"
    // or whose only child text is "计算"
    let best = null;
    let bestSize = Infinity;
    document.querySelectorAll('*').forEach(el => {
      const childNodes = el.childNodes;
      if (childNodes.length === 1 && childNodes[0].nodeType === 3) {
        const t = (childNodes[0].textContent || '').trim();
        if (t === '计算') {
          const r = el.getBoundingClientRect();
          const size = r.width * r.height;
          if (size > 0 && size < bestSize) {
            bestSize = size;
            best = { x: r.x + r.width/2, y: r.y + r.height/2, w: r.width, h: r.height };
          }
        }
      }
    });
    return best;
  });

  if (btnCoords) {
    console.log('Button at:', JSON.stringify(btnCoords));
    await page.mouse.click(btnCoords.x, btnCoords.y);
  } else {
    // Last resort: click at estimated position (below third input)
    console.log('Using estimated position');
    await page.mouse.click(215, 410);
  }

  await new Promise(r => setTimeout(r, 3000));
  await page.screenshot({ path: 'C:/Users/张廷帅/Desktop/App截图/1_LoanResult.png', fullPage: true });
  console.log('Saved:', fs.statSync('C:/Users/张廷帅/Desktop/App截图/1_LoanResult.png').size, 'bytes');
  await browser.close();
})().catch(e => { console.error(e.message); process.exit(1); });
