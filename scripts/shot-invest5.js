const puppeteer = require('puppeteer');
const fs = require('fs');
(async () => {
  const browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox'] });
  const page = await browser.newPage();

  // Step 1: Go to home, unlock premium by clicking the "立即解锁" button
  await page.goto('http://localhost:8300', { waitUntil: 'load', timeout: 30000 });
  await new Promise(r => setTimeout(r, 3000));

  // Click first premium card to trigger paywall
  const cards = await page.$$('[class*="premiumCard"]');
  if (cards.length > 0) { await cards[0].click(); console.log('Clicked premium card'); }
  await new Promise(r => setTimeout(r, 3000));

  // Now we should be on the Paywall page - find and click "立即解锁" or "Unlock" button
  const pageText = await page.evaluate(() => document.body.innerText.substring(0, 200));
  console.log('Page text:', pageText);

  // Click the unlock button
  await page.evaluate(() => {
    document.querySelectorAll('*').forEach(el => {
      const t = (el.textContent || '').trim();
      if (t.includes('立即解锁') || t.includes('Unlock for')) {
        el.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      }
    });
  });
  await new Promise(r => setTimeout(r, 2000));

  // Check if we can dismiss and go back
  await page.evaluate(() => {
    document.querySelectorAll('*').forEach(el => {
      const t = (el.textContent || '').trim();
      if (t === 'OK' || t === '确定') {
        el.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      }
    });
  });
  await new Promise(r => setTimeout(r, 1000));

  // Step 2: Navigate to investsim
  await page.goto('http://localhost:8300/investsim', { waitUntil: 'load', timeout: 30000 });
  await new Promise(r => setTimeout(r, 4000));

  // Debug page state
  const debug = await page.evaluate(() => {
    const inputCount = document.querySelectorAll('input').length;
    const bodyText = document.body.innerText.substring(0, 300);
    return { inputCount, bodyText };
  });
  console.log('Debug:', JSON.stringify(debug));

  // Step 3: Fill and calculate
  const inputs = await page.$$('input');
  if (inputs.length >= 3) {
    await inputs[0].click({ clickCount: 3 }); await inputs[0].type('2000');
    await inputs[1].click({ clickCount: 3 }); await inputs[1].type('20');
    await inputs[2].click({ clickCount: 3 }); await inputs[2].type('8');
    // Press Enter
    await page.keyboard.press('Enter');
  }
  await new Promise(r => setTimeout(r, 4000));

  await page.setViewport({ width: 430, height: 6000, deviceScaleFactor: 3 });
  await new Promise(r => setTimeout(r, 500));
  await page.screenshot({ path: 'C:/Users/张廷帅/Desktop/App截图/6_InvestSim.png' });
  console.log('Size:', fs.statSync('C:/Users/张廷帅/Desktop/App截图/6_InvestSim.png').size, 'bytes');
  await browser.close();
})().catch(e => { console.error(e.message); process.exit(1); });
