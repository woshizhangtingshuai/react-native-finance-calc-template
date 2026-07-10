const puppeteer = require('puppeteer');

const VIEWPORT = { width: 430, height: 932, deviceScaleFactor: 3 };
const BASE = 'http://localhost:8270';
const OUT = 'C:/Users/张廷帅/Desktop/App截图';

(async () => {
  const browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox'] });
  const page = await browser.newPage();

  // ====== 截图1: 贷款计算结果 ======
  console.log('1/5: Loan result...');
  await page.setViewport(VIEWPORT);
  await page.goto(BASE, { waitUntil: 'load', timeout: 30000 });
  await new Promise(r => setTimeout(r, 2000));
  // Navigate to loan calculator
  await page.evaluate(() => {
    document.querySelectorAll('*').forEach(el => {
      if (el.innerText === '贷款计算' || el.innerText === 'Loan') {
        el.closest('[class*="Pressable"]') || el.parentElement || el;
        try { el.click(); } catch(e) {}
      }
    });
  });
  await new Promise(r => setTimeout(r, 2000));
  // Fill inputs and calculate
  await page.evaluate(() => {
    const inputs = document.querySelectorAll('input');
    if (inputs.length >= 3) {
      const setVal = (el, v) => { const s = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; s.call(el, v); el.dispatchEvent(new Event('input', {bubbles:true})); };
      setVal(inputs[0], '1000000');
      setVal(inputs[1], '4.2');
      setVal(inputs[2], '360');
    }
  });
  await new Promise(r => setTimeout(r, 500));
  await page.evaluate(() => {
    document.querySelectorAll('[class*="button"], [class*="Button"], button, [class*="Pressable"]').forEach(el => {
      if (el.innerText === '计算' || el.innerText === 'Calculate') { try { el.click(); } catch(e) {} }
    });
  });
  await new Promise(r => setTimeout(r, 2000));
  await page.screenshot({ path: OUT + '/1_LoanResult.png' });
  console.log('  Done');

  // ====== 截图2: 首页 ======
  console.log('2/5: Homepage...');
  await page.goto(BASE, { waitUntil: 'load', timeout: 30000 });
  await new Promise(r => setTimeout(r, 2000));
  await page.screenshot({ path: OUT + '/2_Homepage.png' });
  console.log('  Done');

  // ====== 截图3: PDF导出 ======
  console.log('3/5: PDF Export...');
  await page.evaluate(() => { document.querySelectorAll('*').forEach(el => { if (el.innerText === '贷款计算' || el.innerText === 'Loan') { try { el.click(); } catch(e) {} } }); });
  await new Promise(r => setTimeout(r, 2000));
  await page.evaluate(() => {
    const inputs = document.querySelectorAll('input');
    if (inputs.length >= 3) {
      const setVal = (el, v) => { const s = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; s.call(el, v); el.dispatchEvent(new Event('input', {bubbles:true})); };
      setVal(inputs[0], '1000000'); setVal(inputs[1], '4.2'); setVal(inputs[2], '360');
    }
  });
  await new Promise(r => setTimeout(r, 500));
  await page.evaluate(() => { document.querySelectorAll('[class*="button"], [class*="Button"]').forEach(el => { if (el.innerText === '计算' || el.innerText === 'Calculate') { try { el.click(); } catch(e) {} } }); });
  await new Promise(r => setTimeout(r, 2000));
  await page.screenshot({ path: OUT + '/3_PDFExport.png' });
  console.log('  Done');

  // ====== 截图4: NPV/IRR ======
  console.log('4/5: NPV/IRR...');
  await page.goto(BASE, { waitUntil: 'load', timeout: 30000 });
  await new Promise(r => setTimeout(r, 1500));
  await page.evaluate(() => { document.querySelectorAll('*').forEach(el => { if (el.innerText && (el.innerText.includes('NPV') || el.innerText.includes('IRR'))) { try { el.click(); } catch(e) {} } }); });
  await new Promise(r => setTimeout(r, 2000));
  await page.evaluate(() => {
    const inputs = document.querySelectorAll('input');
    if (inputs.length >= 3) {
      const setVal = (el, v) => { const s = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; s.call(el, v); el.dispatchEvent(new Event('input', {bubbles:true})); };
      setVal(inputs[0], '10000'); setVal(inputs[1], '10'); setVal(inputs[2], '3000,4000,5000,6000');
    }
  });
  await new Promise(r => setTimeout(r, 500));
  await page.evaluate(() => { document.querySelectorAll('[class*="button"], [class*="Button"]').forEach(el => { if (el.innerText === '计算' || el.innerText === 'Calculate') { try { el.click(); } catch(e) {} } }); });
  await new Promise(r => setTimeout(r, 2000));
  await page.screenshot({ path: OUT + '/4_NPVResult.png' });
  console.log('  Done');

  // ====== 截图5: 高级功能 ======
  console.log('5/5: Premium feature...');
  await page.goto(BASE, { waitUntil: 'load', timeout: 30000 });
  await new Promise(r => setTimeout(r, 1500));
  await page.evaluate(() => { document.querySelectorAll('[class*="premiumCard"]').forEach(el => { try { el.click(); } catch(e) {} }); });
  await new Promise(r => setTimeout(r, 1500));
  await page.screenshot({ path: OUT + '/5_PremiumFeature.png' });
  console.log('  Done');

  console.log('\nAll 5 screenshots saved to Desktop/App截图/');
  await browser.close();
})().catch(e => { console.error('Error:', e.message); process.exit(1); });
