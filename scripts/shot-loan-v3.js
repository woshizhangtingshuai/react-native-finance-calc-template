const puppeteer = require('puppeteer');
const fs = require('fs');

(async () => {
  const browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox'] });
  const page = await browser.newPage();
  await page.setViewport({ width: 430, height: 932, deviceScaleFactor: 3 });
  await page.goto('http://localhost:8270/loan', { waitUntil: 'load', timeout: 30000 });
  await new Promise(r => setTimeout(r, 3000));

  // Fill values using keyboard typing
  const inputs = await page.$$('input');
  await inputs[0].click(); await page.keyboard.type('1000000');
  await inputs[1].click(); await page.keyboard.type('4.2');
  await inputs[2].click(); await page.keyboard.type('360');
  console.log('Values typed');

  // Find ALL elements with "计算" text, try clicking until one works
  const allEls = await page.$$('*');
  let clicked = false;
  for (const el of allEls) {
    const text = await page.evaluate(e => (e.textContent || '').trim().replace(/\s+/g, ''), el);
    if (text === '计算' || text.includes('计算')) {
      const box = await page.evaluate(e => {
        const r = e.getBoundingClientRect();
        return { x: r.x, y: r.y, w: r.width, h: r.height };
      }, el);
      if (box.w > 50 && box.h > 20) {
        console.log('Found button at', box.x, box.y, box.w, 'x', box.h, 'text:', text);
        await page.mouse.click(box.x + box.w/2, box.y + box.h/2);
        clicked = true;
        break;
      }
    }
  }
  if (!clicked) console.log('Button not found!');

  await new Promise(r => setTimeout(r, 3000));
  await page.screenshot({ path: 'C:/Users/张廷帅/Desktop/App截图/1_LoanResult.png' });
  console.log('Saved:', fs.statSync('C:/Users/张廷帅/Desktop/App截图/1_LoanResult.png').size, 'bytes');
  await browser.close();
})().catch(e => { console.error(e.message); process.exit(1); });
