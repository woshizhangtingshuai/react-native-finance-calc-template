const puppeteer = require('puppeteer');
(async () => {
  const browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox'] });
  const page = await browser.newPage();

  await page.goto('http://localhost:8300', { waitUntil: 'load', timeout: 30000 });
  await new Promise(r => setTimeout(r, 2000));
  await page.evaluate(() => { localStorage.setItem('@premium_unlocked', 'true'); });

  await page.goto('http://localhost:8300/investsim', { waitUntil: 'load', timeout: 30000 });
  await new Promise(r => setTimeout(r, 3000));

  const inputs = await page.$$('input');
  console.log('Inputs:', inputs.length);
  if (inputs.length >= 3) {
    await inputs[0].type('2000');
    await inputs[1].type('20');
    await inputs[2].type('8');
    // Press Enter on last input
    await inputs[2].press('Enter');
  }
  await new Promise(r => setTimeout(r, 3000));

  const h = await page.evaluate(() => {
    const s = document.querySelector('[class*=\"Scroll\"]');
    return Math.max((s || document.body).scrollHeight, 6000);
  });
  console.log('Height:', h);
  await page.setViewport({ width: 430, height: h + 100, deviceScaleFactor: 3 });
  await new Promise(r => setTimeout(r, 500));
  await page.screenshot({ path: 'C:/Users/张廷帅/Desktop/App截图/6_InvestSim.png' });
  console.log('Saved');
  await browser.close();
})().catch(e => { console.error(e.message); process.exit(1); });
