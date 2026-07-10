const puppeteer = require('puppeteer');
const OUT = 'C:/Users/张廷帅/Desktop/App截图';
const BASE = 'http://localhost:8270';

// Use html2canvas from within the browser to capture full page content
async function captureFullPage(page, filename) {
  await new Promise(r => setTimeout(r, 2000));
  const base64 = await page.evaluate(async () => {
    const html2canvas = (await import('html2canvas')).default;
    const root = document.getElementById('root');
    if (!root) return null;
    // Clone DOM and render at full height
    const clone = root.cloneNode(true);
    clone.style.position = 'absolute'; clone.style.top = '0'; clone.style.left = '0';
    clone.style.width = '430px'; clone.style.height = 'auto'; clone.style.overflow = 'visible';
    clone.style.maxHeight = 'none';
    clone.querySelectorAll('*').forEach(el => { if (el.style) { el.style.overflow = 'visible'; el.style.maxHeight = 'none'; } });
    document.body.appendChild(clone);
    const canvas = await html2canvas(clone, { backgroundColor: '#f8f9fa', scale: 3, useCORS: true, logging: false, width: 430 });
    document.body.removeChild(clone);
    return canvas.toDataURL('image/png').replace(/^data:image\/png;base64,/, '');
  });
  if (base64) {
    require('fs').writeFileSync(OUT + '/' + filename, Buffer.from(base64, 'base64'));
    console.log('  saved ' + filename + ' (' + (Buffer.from(base64, 'base64').length) + ' bytes)');
  }
}

(async () => {
  const browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox'] });
  const page = await browser.newPage();

  // 1. Homepage
  console.log('1/5: Homepage');
  await page.setViewport({ width: 430, height: 932, deviceScaleFactor: 3 });
  await page.goto(BASE, { waitUntil: 'load', timeout: 30000 });
  await captureFullPage(page, '2_Homepage.png');

  // 2. Loan calculator - navigate first, then capture
  console.log('2/5: Loan');
  await page.goto(BASE, { waitUntil: 'load', timeout: 30000 });
  await new Promise(r => setTimeout(r, 2000));
  // Click loan calculator using eval
  await page.evaluate(() => {
    document.querySelectorAll('*').forEach(el => {
      const t = (el.textContent || '').trim();
      if (t === '贷款计算' || t === 'Loan') {
        const evt = new MouseEvent('click', { bubbles: true, cancelable: true });
        el.dispatchEvent(evt);
      }
    });
  });
  await new Promise(r => setTimeout(r, 2000));
  // Fill inputs via eval
  await page.evaluate(() => {
    const inputs = document.querySelectorAll('input');
    if (inputs.length >= 3) {
      const setVal = (el, v) => { Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, v); el.dispatchEvent(new Event('input', {bubbles:true})); };
      setVal(inputs[0], '1000000'); setVal(inputs[1], '4.2'); setVal(inputs[2], '360');
    }
  });
  // Click calculate
  await page.evaluate(() => {
    document.querySelectorAll('*').forEach(el => {
      if ((el.textContent || '').trim() === '计算') {
        const evt = new MouseEvent('click', { bubbles: true, cancelable: true });
        el.dispatchEvent(evt);
      }
    });
  });
  await new Promise(r => setTimeout(r, 2000));
  await captureFullPage(page, '1_LoanResult.png');

  // 3. PDF export
  console.log('3/5: PDF');
  // Click locked PDF button
  await page.evaluate(() => {
    document.querySelectorAll('*').forEach(el => {
      const t = (el.textContent || '').trim();
      if (t.includes('导出 PDF') || t.includes('Export PDF')) {
        const evt = new MouseEvent('click', { bubbles: true, cancelable: true });
        el.dispatchEvent(evt);
      }
    });
  });
  await new Promise(r => setTimeout(r, 2000));
  await captureFullPage(page, '3_PDFExport.png');

  // 4. NPV/IRR
  console.log('4/5: NPV/IRR');
  await page.goto(BASE, { waitUntil: 'load', timeout: 30000 });
  await new Promise(r => setTimeout(r, 2000));
  await page.evaluate(() => {
    document.querySelectorAll('*').forEach(el => {
      const t = (el.textContent || '').trim();
      if (t === 'NPV / IRR') {
        el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
      }
    });
  });
  await new Promise(r => setTimeout(r, 2000));
  await page.evaluate(() => {
    const inputs = document.querySelectorAll('input');
    if (inputs.length >= 3) {
      const setVal = (el, v) => { Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, v); el.dispatchEvent(new Event('input', {bubbles:true})); };
      setVal(inputs[0], '10000'); setVal(inputs[1], '10'); setVal(inputs[2], '3000,4000,5000,6000');
    }
  });
  await page.evaluate(() => {
    document.querySelectorAll('*').forEach(el => {
      if ((el.textContent || '').trim() === '计算') {
        el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
      }
    });
  });
  await new Promise(r => setTimeout(r, 2000));
  await captureFullPage(page, '4_NPVResult.png');

  // 5. Premium feature
  console.log('5/5: Premium');
  await page.goto(BASE, { waitUntil: 'load', timeout: 30000 });
  await new Promise(r => setTimeout(r, 2000));
  await page.evaluate(() => {
    const cards = document.querySelectorAll('[class*="premiumCard"]');
    if (cards[0]) {
      cards[0].dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
    }
  });
  await new Promise(r => setTimeout(r, 2000));
  await captureFullPage(page, '5_PremiumFeature.png');

  console.log('\n✅ All done!');
  await browser.close();
})().catch(e => { console.error('Error:', e.message); process.exit(1); });
