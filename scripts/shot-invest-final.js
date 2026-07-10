const puppeteer = require('puppeteer');
const fs = require('fs');
(async () => {
  const browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox'] });
  const page = await browser.newPage();

  // STEP 1: Go home, click premium card to trigger paywall
  await page.goto('http://localhost:8300', { waitUntil: 'load', timeout: 30000 });
  await new Promise(r => setTimeout(r, 3000));

  // Click first premium card
  const allEls1 = await page.$$('*');
  for (const el of allEls1) {
    const t = await page.evaluate(e => (e.textContent || '').trim(), el);
    if (t.includes('贷款多方案对比')) {
      const r = await page.evaluate(e => e.getBoundingClientRect(), el);
      if (r.width > 50 && r.height > 30) {
        await page.mouse.click(r.x + r.width/2, r.y + r.height/2);
        console.log('Clicked premium card');
        break;
      }
    }
  }
  await new Promise(r => setTimeout(r, 3000));

  // STEP 2: Find and click "¥38 立即解锁" button on paywall
  const allEls2 = await page.$$('*');
  for (const el of allEls2) {
    const t = await page.evaluate(e => (e.textContent || '').trim(), el);
    if (t.includes('立即解锁') && t.includes('38')) {
      const r = await page.evaluate(e => e.getBoundingClientRect(), el);
      if (r.width > 50 && r.height > 20) {
        await page.mouse.click(r.x + r.width/2, r.y + r.height/2);
        console.log('Clicked unlock button at', r.x, r.y);
        break;
      }
    }
  }
  await new Promise(r => setTimeout(r, 2000));

  // Handle any alert/OK dialog
  const allEls3 = await page.$$('*');
  for (const el of allEls3) {
    const t = await page.evaluate(e => (e.textContent || '').trim(), el);
    if (t === 'OK') {
      try { await el.click(); console.log('Clicked OK'); } catch(e) {}
    }
  }
  await new Promise(r => setTimeout(r, 2000));

  // STEP 3: Navigate to investsim - should now work since premium is unlocked
  await page.goto('http://localhost:8300/investsim', { waitUntil: 'load', timeout: 30000 });
  await new Promise(r => setTimeout(r, 4000));

  // Check what's on page now
  const bodyStart = await page.evaluate(() => document.body.innerText.substring(0, 200));
  console.log('Page now:', bodyStart.split('\n')[0]);

  // STEP 4: Fill inputs and calculate
  const inputs = await page.$$('input');
  console.log('Inputs:', inputs.length);
  if (inputs.length >= 3) {
    await inputs[0].click({ clickCount: 3 }); await inputs[0].type('2000');
    await inputs[1].click({ clickCount: 3 }); await inputs[1].type('20');
    await inputs[2].click({ clickCount: 3 }); await inputs[2].type('8');
    // Press Enter to calculate
    await page.keyboard.press('Enter');
    console.log('Values typed, Enter pressed');
  }
  await new Promise(r => setTimeout(r, 4000));

  // Check for result cards
  const resultCount = await page.evaluate(() => {
    let count = 0;
    document.querySelectorAll('*').forEach(el => {
      const t = el.textContent || '';
      if (t.includes('投入本金') || t.includes('复利收益') || t.includes('到期总资产')) count++;
    });
    return count;
  });
  console.log('Result indicators:', resultCount);

  // STEP 5: Screenshot
  await page.setViewport({ width: 430, height: 6000, deviceScaleFactor: 3 });
  await new Promise(r => setTimeout(r, 500));
  await page.screenshot({ path: 'C:/Users/张廷帅/Desktop/App截图/6_InvestSim.png' });
  console.log('Size:', fs.statSync('C:/Users/张廷帅/Desktop/App截图/6_InvestSim.png').size, 'bytes');
  await browser.close();
})().catch(e => { console.error(e.message); process.exit(1); });
