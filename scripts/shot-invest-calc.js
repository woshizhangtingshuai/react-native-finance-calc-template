const puppeteer = require('puppeteer');
const fs = require('fs');
(async () => {
  const browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox'] });
  const page = await browser.newPage();
  await page.evaluateOnNewDocument('window.__PREMIUM_BYPASS__ = true;');
  await page.goto('http://localhost:8300/investsim', { waitUntil: 'load', timeout: 30000 });
  await new Promise(r => setTimeout(r, 5000));

  // Remove PremiumLock temporarily by removing the premium check
  await page.evaluate(() => {
    localStorage.setItem('@premium_unlocked', 'true');
    // Also try to access the React component state
    // Find and click any element that might be the "计算" button
  });

  // Fill inputs with keyboard typing
  const inputs = await page.$$('input');
  console.log('Inputs:', inputs.length);
  if (inputs.length >= 3) {
    await inputs[0].click({ clickCount: 4 });
    await inputs[0].type('2000');
    await new Promise(r => setTimeout(r, 300));
    await inputs[1].click({ clickCount: 4 });
    await inputs[1].type('20');
    await new Promise(r => setTimeout(r, 300));
    await inputs[2].click({ clickCount: 4 });
    await inputs[2].type('8');
    console.log('Values typed');
  }

  await new Promise(r => setTimeout(r, 500));

  // Try to click the calculate button by dispatching events on ALL elements
  const calcClicked = await page.evaluate(() => {
    const allElements = document.querySelectorAll('*');
    let found = false;
    for (const el of allElements) {
      // Check direct text content of this element only (not children)
      const directText = Array.from(el.childNodes)
        .filter(c => c.nodeType === 3)
        .map(c => (c.textContent || '').trim())
        .join('');

      if (directText === '计算' || directText === 'Calculate') {
        const rect = el.getBoundingClientRect();
        if (rect.width > 30 && rect.height > 15 && rect.width < 800) {
          // This is a specific element with just "计算" text - likely the button
          el.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
          el.dispatchEvent(new MouseEvent('mouseup', { bubbles: true }));
          el.dispatchEvent(new MouseEvent('click', { bubbles: true }));
          found = true;
          console.log('Clicked element with text "计算" at', rect.x, rect.y);
          break;
        }
      }
    }
    return found;
  });
  console.log('Calc clicked:', calcClicked);

  await new Promise(r => setTimeout(r, 4000));

  // Check for result content
  const hasResults = await page.evaluate(() => {
    const body = document.body.innerText;
    return {
      hasPrincipal: body.includes('投入本金') || body.includes('Total Principal'),
      hasInterest: body.includes('复利收益') || body.includes('Compound Interest'),
      first200: body.substring(0, 200)
    };
  });
  console.log('Results:', JSON.stringify(hasResults.first200.substring(0, 150)));

  // Screenshot at super tall viewport
  await page.setViewport({ width: 430, height: 7000, deviceScaleFactor: 3 });
  await new Promise(r => setTimeout(r, 500));
  await page.screenshot({ path: 'C:/Users/张廷帅/Desktop/App截图/6_InvestSimCalc.png' });
  console.log('Size:', fs.statSync('C:/Users/张廷帅/Desktop/App截图/6_InvestSimCalc.png').size, 'bytes');
  await browser.close();
})().catch(e => { console.error('Error:', e.message); process.exit(1); });
