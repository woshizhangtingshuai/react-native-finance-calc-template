const puppeteer = require('puppeteer');
const fs = require('fs');
const BASE = 'http://localhost:8270';
const OUT = 'C:/Users/张廷帅/Desktop/App截图';
const VW = { width: 430, height: 932, deviceScaleFactor: 3 };

async function clickText(page, text) {
  const el = await page.evaluateHandle((t) => {
    const all = document.querySelectorAll('*');
    for (const e of all) {
      if (e.textContent && e.textContent.trim() === t) {
        let p = e;
        while (p && p.tagName !== 'A' && !p.onclick && !p.getAttribute('href') && p !== document.body) {
          p = p.parentElement;
        }
        return p === document.body ? e : p;
      }
    }
    return null;
  }, text);
  if (el) { await el.click(); return true; }
  return false;
}

async function screenshotAfterClick(page, label, filename) {
  console.log(`  Clicking "${label}"...`);
  await page.setViewport(VW);
  await page.goto(BASE, { waitUntil: 'load', timeout: 30000 });
  await new Promise(r => setTimeout(r, 2000));
  const ok = await clickText(page, label);
  console.log(`  Clicked: ${ok}`);
  await new Promise(r => setTimeout(r, 1500));
  await page.screenshot({ path: OUT + '/' + filename });
  console.log(`  Saved: ${filename}`);
}

(async () => {
  const browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox'] });
  const page = await browser.newPage();

  // 1. 首页
  console.log('1/5: Homepage');
  await page.setViewport(VW);
  await page.goto(BASE, { waitUntil: 'load', timeout: 30000 });
  await new Promise(r => setTimeout(r, 2500));
  await page.screenshot({ path: OUT + '/2_Homepage.png' });

  // 2. 贷款计算 — navigate, fill, calculate, screenshot
  console.log('2/5: Loan result');
  await page.goto(BASE, { waitUntil: 'load', timeout: 30000 });
  await new Promise(r => setTimeout(r, 2000));
  await clickText(page, '贷款计算');
  await new Promise(r => setTimeout(r, 2000));

  // Fill inputs
  const inputs = await page.$$('input');
  if (inputs.length >= 3) {
    await inputs[0].click({ clickCount: 3 }); await inputs[0].type('1000000');
    await inputs[1].click({ clickCount: 3 }); await inputs[1].type('4.2');
    await inputs[2].click({ clickCount: 3 }); await inputs[2].type('360');
  }
  // Click calculate button
  await page.evaluate(() => {
    document.querySelectorAll('*').forEach(el => {
      if (el.textContent && el.textContent.trim() === '计算') {
        try { el.click(); } catch(e) {}
      }
    });
  });
  await new Promise(r => setTimeout(r, 2500));
  await page.screenshot({ path: OUT + '/1_LoanResult.png' });

  // 3. PDF export — click locked PDF button on loan result
  console.log('3/5: PDF Export');
  await page.evaluate(() => {
    document.querySelectorAll('*').forEach(el => {
      const t = el.textContent || '';
      if (t.includes('导出') || t.includes('Export') || t.includes('PDF')) {
        try { el.click(); } catch(e) {}
      }
    });
  });
  await new Promise(r => setTimeout(r, 2000));
  await page.screenshot({ path: OUT + '/3_PDFExport.png' });

  // 4. NPV/IRR
  console.log('4/5: NPV/IRR');
  await page.goto(BASE, { waitUntil: 'load', timeout: 30000 });
  await new Promise(r => setTimeout(r, 2000));
  await clickText(page, 'NPV / IRR');
  await new Promise(r => setTimeout(r, 2000));
  // Fill inputs
  const npvInputs = await page.$$('input');
  if (npvInputs.length >= 3) {
    await npvInputs[0].click({ clickCount: 3 }); await npvInputs[0].type('10000');
    await npvInputs[1].click({ clickCount: 3 }); await npvInputs[1].type('10');
    await npvInputs[2].click({ clickCount: 3 }); await npvInputs[2].type('3000,4000,5000,6000');
  }
  await page.evaluate(() => {
    document.querySelectorAll('*').forEach(el => {
      if (el.textContent && el.textContent.trim() === '计算') {
        try { el.click(); } catch(e) {}
      }
    });
  });
  await new Promise(r => setTimeout(r, 2500));
  await page.screenshot({ path: OUT + '/4_NPVResult.png' });

  // 5. Premium feature — click first premium card
  console.log('5/5: Premium');
  await page.goto(BASE, { waitUntil: 'load', timeout: 30000 });
  await new Promise(r => setTimeout(r, 2000));
  await page.evaluate(() => {
    const cards = document.querySelectorAll('[class*="premiumCard"]');
    if (cards[0]) try { cards[0].click(); } catch(e) {}
  });
  await new Promise(r => setTimeout(r, 2000));
  await page.screenshot({ path: OUT + '/5_PremiumFeature.png' });

  console.log('\n✅ All done!');
  await browser.close();
})().catch(e => { console.error('Error:', e.message); process.exit(1); });
