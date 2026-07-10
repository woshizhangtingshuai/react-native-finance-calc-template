const puppeteer = require('puppeteer');
(async () => {
  const browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox'] });
  const page = await browser.newPage();
  await page.setViewport({ width: 430, height: 932, deviceScaleFactor: 3 });
  await page.goto('http://localhost:8270', { waitUntil: 'load', timeout: 30000 });
  await new Promise(r => setTimeout(r, 2000));

  // Click loan calculator
  const links = await page.$$('*');
  for (const el of links) {
    const text = await page.evaluate(e => e.textContent, el);
    if (text === '贷款计算') {
      await el.click();
      break;
    }
  }
  await new Promise(r => setTimeout(r, 2000));

  // Get all inputs
  const inputs = await page.$$('input');
  if (inputs.length >= 3) {
    for (let i = 0; i < 3; i++) {
      await inputs[i].click({ clickCount: 3 });
    }
    await inputs[0].type('1000000');
    await inputs[1].type('4.2');
    await inputs[2].type('360');
  }

  // Click calculate
  const btns = await page.$$('[class*="button"], [class*="Button"], [class*="Pressable"]');
  for (const b of btns) {
    const t = await page.evaluate(e => e.textContent, b);
    if (t === '计算') { await b.click(); break; }
  }
  await new Promise(r => setTimeout(r, 2000));

  await page.screenshot({ path: 'C:/Users/张廷帅/Desktop/App截图/1_LoanResult.png' });
  console.log('Done');
  await browser.close();
})().catch(e => console.error(e.message));
