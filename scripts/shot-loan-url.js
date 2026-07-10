const puppeteer = require('puppeteer');
(async () => {
  const browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox'] });
  const page = await browser.newPage();

  await page.setViewport({ width: 430, height: 932, deviceScaleFactor: 3 });
  await page.goto('http://localhost:8270/loan', { waitUntil: 'load', timeout: 30000 });
  await new Promise(r => setTimeout(r, 3000));

  // Fill inputs
  const inputs = await page.$$('input');
  console.log('Inputs:', inputs.length);
  if (inputs.length >= 3) {
    for (let i = 0; i < 3; i++) {
      await inputs[i].click({ clickCount: 4 });
      await new Promise(r => setTimeout(r, 100));
    }
    await inputs[0].type('1000000');
    await inputs[1].type('4.2');
    await inputs[2].type('360');
  }
  await new Promise(r => setTimeout(r, 500));

  // Click calculate
  const allEls = await page.$$('*');
  for (const el of allEls) {
    const t = await page.evaluate(e => (e.textContent || '').trim(), el);
    if (t === '计算') {
      const box = await el.boundingClientRect();
      if (box.width > 0 && box.height > 0) {
        await page.mouse.click(box.x + box.width/2, box.y + box.height/2);
        console.log('Clicked calculate');
        break;
      }
    }
  }
  await new Promise(r => setTimeout(r, 3000));

  await page.screenshot({ path: 'C:/Users/张廷帅/Desktop/App截图/1_LoanResult.png', fullPage: true });
  console.log('Done!');
  await browser.close();
})().catch(e => console.error(e.message));
