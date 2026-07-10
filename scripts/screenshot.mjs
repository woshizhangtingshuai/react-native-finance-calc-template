import puppeteer from 'puppeteer';

(async () => {
  const browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox'] });
  const page = await browser.newPage();
  await page.setViewport({ width: 430, height: 932, deviceScaleFactor: 3 });

  console.log('Loading page...');
  await page.goto('http://localhost:8260', { waitUntil: 'load', timeout: 30000 });
  await new Promise(r => setTimeout(r, 3000));

  console.log('Capturing...');
  const rootEl = await page.$('#root');
  if (rootEl) {
    const fullH = await page.evaluate(el => el.scrollHeight, rootEl);
    console.log('Full height:', fullH);
    await page.setViewport({ width: 430, height: Math.min(fullH + 100, 9000), deviceScaleFactor: 3 });
  }

  await page.screenshot({ path: 'C:/Users/张廷帅/Desktop/首页截图.png', fullPage: true });
  console.log('Done! Saved to desktop.');
  await browser.close();
})().catch(e => { console.error('Error:', e.message); process.exit(1); });
