const puppeteer = require('puppeteer');
const fs = require('fs');
(async () => {
  const browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox'] });
  const page = await browser.newPage();

  // Go directly to investsim with premium bypass param
  await page.goto('http://localhost:8300/investsim?premium=1', { waitUntil: 'load', timeout: 30000 });
  await new Promise(r => setTimeout(r, 5000));

  const bodyStart = await page.evaluate(() => document.body.innerText.substring(0, 200));
  console.log('InvestSim:', bodyStart.split('\n')[0]);

  // Fill inputs
  const inputs = await page.$$('input');
  console.log('Inputs:', inputs.length);
  if (inputs.length >= 3) {
    await inputs[0].click({ clickCount: 3 }); await inputs[0].type('2000');
    await inputs[1].click({ clickCount: 3 }); await inputs[1].type('20');
    await inputs[2].click({ clickCount: 3 }); await inputs[2].type('8');
    await page.keyboard.press('Enter');
  }
  await new Promise(r => setTimeout(r, 4000));

  const count = await page.evaluate(() => {
    let c = 0;
    document.querySelectorAll('*').forEach(el => {
      const t = el.textContent || '';
      if (t.includes('投入本金') || t.includes('到期总资产')) c++;
    });
    return c;
  });
  console.log('Results:', count);

  await page.setViewport({ width: 430, height: 6000, deviceScaleFactor: 3 });
  await new Promise(r => setTimeout(r, 500));
  await page.screenshot({ path: 'C:/Users/张廷帅/Desktop/App截图/6_InvestSim.png' });
  console.log('Size:', fs.statSync('C:/Users/张廷帅/Desktop/App截图/6_InvestSim.png').size, 'bytes');
  await browser.close();
})().catch(e => { console.error(e.message); process.exit(1); });
