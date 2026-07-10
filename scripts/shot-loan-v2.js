const puppeteer = require('puppeteer');
(async () => {
  const browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox'] });
  const page = await browser.newPage();
  await page.setViewport({ width: 430, height: 932, deviceScaleFactor: 3 });
  await page.goto('http://localhost:8270/loan', { waitUntil: 'load', timeout: 30000 });
  await new Promise(r => setTimeout(r, 3000));

  // Fill inputs using keyboard
  const inputs = await page.$$('input');
  console.log('Inputs:', inputs.length);
  if (inputs.length >= 3) {
    await inputs[0].click(); await page.keyboard.type('1000000');
    await inputs[1].click(); await page.keyboard.type('4.2');
    await inputs[2].click(); await page.keyboard.type('360');
    console.log('Values typed');
    // Press Enter on the last field to submit
    await page.keyboard.press('Enter');
  }
  await new Promise(r => setTimeout(r, 3000));

  await page.screenshot({ path: 'C:/Users/张廷帅/Desktop/App截图/1_LoanResult.png' });
  console.log('Saved');
  await browser.close();
})().catch(e => console.error(e.message));
