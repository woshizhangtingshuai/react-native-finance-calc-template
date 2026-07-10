const puppeteer = require('puppeteer');
(async () => {
  const browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox'] });
  const page = await browser.newPage();

  // First unlock premium via localStorage
  await page.goto('http://localhost:8300', { waitUntil: 'load', timeout: 30000 });
  await new Promise(r => setTimeout(r, 2000));
  await page.evaluate(() => { localStorage.setItem('@premium_unlocked', 'true'); });
  console.log('Premium unlocked');

  // Navigate to invest sim
  await page.goto('http://localhost:8300/investsim', { waitUntil: 'load', timeout: 30000 });
  await new Promise(r => setTimeout(r, 3000));

  // Fill inputs
  const inputs = await page.$$('input');
  console.log('Inputs:', inputs.length);
  if (inputs.length >= 3) {
    await inputs[0].click(); await page.keyboard.type('2000');
    await new Promise(r => setTimeout(r, 200));
    await inputs[1].click(); await page.keyboard.type('20');
    await new Promise(r => setTimeout(r, 200));
    await inputs[2].click(); await page.keyboard.type('8');
    await new Promise(r => setTimeout(r, 500));
  }

  // Click calculate
  const allEls = await page.$$('*');
  for (const el of allEls) {
    const t = await page.evaluate(e => {
      if (e.childNodes.length === 1 && e.childNodes[0].nodeType === 3)
        return (e.childNodes[0].textContent || '').trim();
      return (e.textContent || '').trim();
    }, el);
    if (t === '计算' || t === 'Calculate') {
      const r = await page.evaluate(e => e.getBoundingClientRect(), el);
      if (r.width > 40 && r.height > 20) {
        await page.mouse.click(r.x + r.width/2, r.y + r.height/2);
        break;
      }
    }
  }
  await new Promise(r => setTimeout(r, 3000));

  const h = await page.evaluate(() => {
    const s = document.querySelector('[class*=\"Scroll\"]');
    return Math.max((s || document.body).scrollHeight, 4000);
  });
  console.log('Height:', h);
  await page.setViewport({ width: 430, height: h + 100, deviceScaleFactor: 3 });
  await new Promise(r => setTimeout(r, 500));
  await page.screenshot({ path: 'C:/Users/张廷帅/Desktop/App截图/6_InvestSim.png' });
  console.log('Saved');
  await browser.close();
})().catch(e => { console.error(e.message); process.exit(1); });
