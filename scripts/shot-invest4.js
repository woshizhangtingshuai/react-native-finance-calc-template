const puppeteer = require('puppeteer');
const fs = require('fs');
(async () => {
  const browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox'] });
  const page = await browser.newPage();

  // Step 1: Set premium FIRST before any navigation
  await page.goto('http://localhost:8300', { waitUntil: 'load', timeout: 30000 });
  await new Promise(r => setTimeout(r, 2000));
  await page.evaluate(() => {
    localStorage.setItem('@premium_unlocked', 'true');
    console.log('Premium set');
  });

  // Step 2: Navigate to investsim
  await page.goto('http://localhost:8300/investsim', { waitUntil: 'load', timeout: 30000 });
  await new Promise(r => setTimeout(r, 4000));

  // Debug: check what's on the page
  const debug = await page.evaluate(() => {
    const inputs = document.querySelectorAll('input');
    const buttons = [];
    document.querySelectorAll('*').forEach(el => {
      const t = (el.textContent || '').trim();
      if (t === '计算' || t === 'Calculate' || t.includes('投资') || t.includes('invest')) {
        const r = el.getBoundingClientRect();
        buttons.push({ text: t.substring(0,20), x: r.x, y: r.y, w: r.width, h: r.height });
      }
    });
    return { inputCount: inputs.length, buttons: buttons.slice(0, 5) };
  });
  console.log('Debug:', JSON.stringify(debug));

  // Step 3: Fill values
  const inputs = await page.$$('input');
  if (inputs.length >= 3) {
    await inputs[0].click({ clickCount: 3 });
    await inputs[0].type('2000');
    await new Promise(r => setTimeout(r, 300));
    await inputs[1].click({ clickCount: 3 });
    await inputs[1].type('20');
    await new Promise(r => setTimeout(r, 300));
    await inputs[2].click({ clickCount: 3 });
    await inputs[2].type('8');
    await new Promise(r => setTimeout(r, 500));
    console.log('Values filled');
  }

  // Step 4: Click calculate using page.evaluate to directly dispatch click
  const clicked = await page.evaluate(() => {
    const all = document.querySelectorAll('*');
    for (const el of all) {
      const t = (el.textContent || '').replace(/\s+/g, '');
      if (t === '计算') {
        const r = el.getBoundingClientRect();
        if (r.width > 30 && r.height > 15) {
          // Dispatch both mouse and touch events
          el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, clientX: r.x + r.width/2, clientY: r.y + r.height/2 }));
          return true;
        }
      }
    }
    return false;
  });
  console.log('Clicked calculate:', clicked);
  await new Promise(r => setTimeout(r, 4000));

  // Step 5: Check for results
  const hasResults = await page.evaluate(() => {
    const nodes = document.querySelectorAll('*');
    let resultCount = 0;
    nodes.forEach(n => {
      const t = n.textContent || '';
      if (t.includes('投入本金') || t.includes('复利收益') || t.includes('到期总资产')) resultCount++;
    });
    return resultCount;
  });
  console.log('Result indicators:', hasResults);

  // Step 6: Capture at tall viewport
  await page.setViewport({ width: 430, height: 6000, deviceScaleFactor: 3 });
  await new Promise(r => setTimeout(r, 500));
  await page.screenshot({ path: 'C:/Users/张廷帅/Desktop/App截图/6_InvestSim.png' });
  console.log('Size:', fs.statSync('C:/Users/张廷帅/Desktop/App截图/6_InvestSim.png').size, 'bytes');
  await browser.close();
})().catch(e => { console.error(e.message); process.exit(1); });
