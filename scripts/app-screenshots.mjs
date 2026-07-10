import puppeteer from 'puppeteer';

const VIEWPORT = { width: 430, height: 932, deviceScaleFactor: 3 };
const BASE = 'http://localhost:8270';
const OUT = 'C:/Users/张廷帅/Desktop/App截图';

(async () => {
  const browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox'] });
  const page = await browser.newPage();
  await page.setViewport(VIEWPORT);

  // ====== 截图1: 贷款计算结果 ======
  console.log('📸 1/5: 贷款计算结果...');
  await page.goto(BASE, { waitUntil: 'load', timeout: 30000 });
  await new Promise(r => setTimeout(r, 1500));
  // Click 贷款计算 button
  await page.evaluate(() => {
    const buttons = document.querySelectorAll('[class*="CalcButton"]');
    buttons.forEach((b, i) => {
      const text = b.textContent || '';
      if (text.includes('贷款') || text.includes('Loan')) {
        (b as HTMLElement).click();
      }
    });
  });
  await new Promise(r => setTimeout(r, 1000));
  // Fill in values
  await page.evaluate(() => {
    const inputs = document.querySelectorAll('input');
    if (inputs.length >= 3) {
      const setNativeValue = (el, value) => {
        const nativeInputValueSetter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
        nativeInputValueSetter.call(el, value);
        el.dispatchEvent(new Event('input', { bubbles: true }));
      };
      setNativeValue(inputs[0], '1000000');
      setNativeValue(inputs[1], '4.2');
      setNativeValue(inputs[2], '360');
    }
    // Click calculate button
    const buttons = document.querySelectorAll('[class*="button"]');
    buttons.forEach(b => {
      if (b.textContent === '计算' || b.textContent === 'Calculate') (b as HTMLElement).click();
    });
  });
  await new Promise(r => setTimeout(r, 1000));
  await page.screenshot({ path: OUT + '/截图1_贷款结果.png' });
  console.log('  Done');

  // ====== 截图2: 首页 ======
  console.log('📸 2/5: 功能首页...');
  await page.goto(BASE, { waitUntil: 'load', timeout: 30000 });
  await new Promise(r => setTimeout(r, 1500));
  await page.screenshot({ path: OUT + '/截图2_首页.png' });
  console.log('  Done');

  // ====== 截图3: PDF导出预览 ======
  console.log('📸 3/5: PDF导出预览...');
  await page.evaluate(() => {
    const buttons = document.querySelectorAll('[class*="CalcButton"]');
    buttons.forEach((b, i) => {
      const text = b.textContent || '';
      if (text.includes('贷款') || text.includes('Loan')) {
        (b as HTMLElement).click();
      }
    });
  });
  await new Promise(r => setTimeout(r, 1000));
  await page.evaluate(() => {
    const inputs = document.querySelectorAll('input');
    if (inputs.length >= 3) {
      const setNativeValue = (el, value) => {
        const nativeInputValueSetter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
        nativeInputValueSetter.call(el, value);
        el.dispatchEvent(new Event('input', { bubbles: true }));
      };
      setNativeValue(inputs[0], '1000000');
      setNativeValue(inputs[1], '4.2');
      setNativeValue(inputs[2], '360');
    }
    const buttons = document.querySelectorAll('[class*="button"]');
    buttons.forEach(b => {
      if (b.textContent === '计算' || b.textContent === 'Calculate') (b as HTMLElement).click();
    });
  });
  await new Promise(r => setTimeout(r, 1000));
  // Click locked PDF button (if premium not unlocked) or export button
  await page.evaluate(() => {
    const allButtons = document.querySelectorAll('[class*="Pressable"], [class*="button"], [class*="btn"]');
    allButtons.forEach(b => {
      const text = b.textContent || '';
      if (text.includes('导出') || text.includes('Export') || text.includes('PDF')) {
        (b as HTMLElement).click();
      }
    });
  });
  await new Promise(r => setTimeout(r, 1500));
  await page.screenshot({ path: OUT + '/截图3_PDF导出.png' });
  console.log('  Done');

  // ====== 截图4: NPV/IRR结果 ======
  console.log('📸 4/5: NPV/IRR结果...');
  await page.goto(BASE, { waitUntil: 'load', timeout: 30000 });
  await new Promise(r => setTimeout(r, 1000));
  await page.evaluate(() => {
    const buttons = document.querySelectorAll('[class*="CalcButton"]');
    buttons.forEach((b, i) => {
      const text = b.textContent || '';
      if (text.includes('NPV') || text.includes('IRR')) {
        (b as HTMLElement).click();
      }
    });
  });
  await new Promise(r => setTimeout(r, 1000));
  await page.evaluate(() => {
    const inputs = document.querySelectorAll('input');
    if (inputs.length >= 3) {
      const setNativeValue = (el, value) => {
        const nativeInputValueSetter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
        nativeInputValueSetter.call(el, value);
        el.dispatchEvent(new Event('input', { bubbles: true }));
      };
      setNativeValue(inputs[0], '10000');
      setNativeValue(inputs[1], '10');
      setNativeValue(inputs[2], '3000,4000,5000,6000');
    }
    const buttons = document.querySelectorAll('[class*="button"]');
    buttons.forEach(b => {
      if (b.textContent === '计算' || b.textContent === 'Calculate') (b as HTMLElement).click();
    });
  });
  await new Promise(r => setTimeout(r, 1000));
  await page.screenshot({ path: OUT + '/截图4_NPV结果.png' });
  console.log('  Done');

  // ====== 截图5: 高级功能带锁 ======
  console.log('📸 5/5: 高级功能带锁...');
  await page.goto(BASE, { waitUntil: 'load', timeout: 30000 });
  await new Promise(r => setTimeout(r, 1000));
  // Click a premium card (贷款多方案对比)
  await page.evaluate(() => {
    const cards = document.querySelectorAll('[class*="premiumCard"]');
    if (cards.length > 0) (cards[0] as HTMLElement).click();
  });
  await new Promise(r => setTimeout(r, 1000));
  await page.screenshot({ path: OUT + '/截图5_高级功能.png' });
  console.log('  Done');

  console.log('\n✅ All 5 screenshots saved to Desktop');
  await browser.close();
})().catch(e => console.error('Error:', e.message));
