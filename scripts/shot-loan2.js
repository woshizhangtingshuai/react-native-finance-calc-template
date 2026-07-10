const puppeteer = require('puppeteer');
(async () => {
  const browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox'] });
  const page = await browser.newPage();
  // Use tall viewport to render full content, then crop to iPhone size
  await page.setViewport({ width: 430, height: 2000, deviceScaleFactor: 3 });
  await page.goto('http://localhost:8270', { waitUntil: 'load', timeout: 30000 });
  await new Promise(r => setTimeout(r, 2000));

  // Click loan calculator by finding "贷款计算" text
  const allEls = await page.$$('*');
  for (const el of allEls) {
    const text = await page.evaluate(e => e.textContent?.trim(), el);
    if (text === '贷款计算') {
      await el.click();
      break;
    }
  }
  await new Promise(r => setTimeout(r, 2000));

  // Get all input fields and type values
  const inputs = await page.$$('input');
  console.log('Found', inputs.length, 'inputs');
  if (inputs.length >= 3) {
    for (let i = 0; i < 3; i++) {
      await inputs[i].click({ clickCount: 3 });
    }
    await inputs[0].type('1000000');
    await new Promise(r => setTimeout(r, 200));
    await inputs[1].type('4.2');
    await new Promise(r => setTimeout(r, 200));
    await inputs[2].type('360');
  };
  await new Promise(r => setTimeout(r, 500));

  // Click calculate - try multiple approaches
  // Approach 1: find "计算" text
  let clicked = false;
  const all2 = await page.$$('*');
  for (const el of all2) {
    const t = await page.evaluate(e => e.textContent?.trim(), el);
    if (t === '计算' && !clicked) {
      try { await el.click(); clicked = true; console.log('Clicked:', t); } catch(e) {}
    }
  }
  await new Promise(r => setTimeout(r, 3000));

  // Now resize viewport back to iPhone size and screenshot
  await page.setViewport({ width: 430, height: 932, deviceScaleFactor: 3 });
  await new Promise(r => setTimeout(r, 500));

  await page.screenshot({ path: 'C:/Users/张廷帅/Desktop/App截图/1_LoanResult.png' });
  console.log('Done! File size check:');
  const fs = require('fs');
  const stat = fs.statSync('C:/Users/张廷帅/Desktop/App截图/1_LoanResult.png');
  console.log('Size:', stat.size, 'bytes');
  await browser.close();
})().catch(e => console.error(e.message));
