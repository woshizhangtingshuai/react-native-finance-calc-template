const puppeteer = require('puppeteer');
const fs = require('fs');
(async () => {
  const browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox'] });
  const page = await browser.newPage();

  // Set premium bypass BEFORE page loads
  await page.evaluateOnNewDocument('window.__PREMIUM_BYPASS__ = true;');

  await page.goto('http://localhost:8300/investsim', { waitUntil: 'load', timeout: 30000 });
  await new Promise(r => setTimeout(r, 5000));

  // Debug
  const info = await page.evaluate(() => {
    const inputs = document.querySelectorAll('input');
    return {
      inputCount: inputs.length,
      first50chars: document.body.innerText.substring(0, 50)
    };
  });
  console.log('Info:', JSON.stringify(info));

  // Fill and calculate
  const inputs = await page.$$('input');
  if (inputs.length >= 3) {
    await inputs[0].click({ clickCount: 3 }); await inputs[0].type('2000');
    await inputs[1].click({ clickCount: 3 }); await inputs[1].type('20');
    await inputs[2].click({ clickCount: 3 }); await inputs[2].type('8');
    await page.keyboard.press('Enter');
    console.log('Filled and Enter pressed');
  } else {
    console.log('Not enough inputs, taking screenshot of current state');
  }
  await new Promise(r => setTimeout(r, 4000));

  // Try clicking screenshot button on page if available
  await page.evaluate(() => {
    document.querySelectorAll('*').forEach(el => {
      if ((el.textContent || '').includes('截此页')) {
        try { el.click(); } catch(e) {}
      }
    });
  });
  await new Promise(r => setTimeout(r, 2000));

  await page.setViewport({ width: 430, height: 6000, deviceScaleFactor: 3 });
  await page.screenshot({ path: 'C:/Users/张廷帅/Desktop/App截图/6_InvestSimFull.png' });
  const stat = fs.statSync('C:/Users/张廷帅/Desktop/App截图/6_InvestSimFull.png');
  console.log('Size:', stat.size, 'bytes');
  await browser.close();
})().catch(e => { console.error('Error:', e.message); process.exit(1); });
