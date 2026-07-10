import { chromium } from 'playwright';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const BASE = 'http://localhost:8081';

const screens = [
  { name: 'ipad-01-Home',   subtitle: null },
  { name: 'ipad-02-Loan',   subtitle: '月供 | 总利息 | 还款计划表' },
  { name: 'ipad-03-NPV',    subtitle: '净现值与内部收益率' },
  { name: 'ipad-04-Option', subtitle: 'Black-Scholes 模型' },
  { name: 'ipad-05-TVM',    subtitle: 'PV | FV | 72法则 | CAGR' },
];

async function main() {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 2048, height: 2732 },
    deviceScaleFactor: 1,
  });

  for (const { name, subtitle } of screens) {
    const page = await context.newPage();
    console.log(`${name}: loading...`);

    await page.goto(BASE, { waitUntil: 'networkidle', timeout: 30000 });
    await page.waitForTimeout(3000);

    if (subtitle) {
      console.log(`  clicking "${subtitle}"...`);
      await page.getByText(subtitle).first().click({ timeout: 10000 });
      await page.waitForTimeout(1500);
    }

    await page.screenshot({
      path: join(__dirname, 'screenshots', `${name}.png`),
      fullPage: false,
    });
    console.log(`  ✓ ${name}.png`);
    await page.close();
  }

  await browser.close();
  console.log('\n✅ iPad screenshots done!');
}

main();
