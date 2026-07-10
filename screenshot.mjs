import { chromium } from 'playwright';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const BASE = 'http://localhost:8081';

// Each calculator has a unique subtitle in Chinese
const screens = [
  { name: '01-Home',   subtitle: null },
  { name: '02-Loan',   subtitle: '月供 | 总利息 | 还款计划表' },
  { name: '03-NPV',    subtitle: '净现值与内部收益率' },
  { name: '04-Option', subtitle: 'Black-Scholes 模型' },
  { name: '05-TVM',    subtitle: 'PV | FV | 72法则 | CAGR' },
  { name: '06-Bond',   subtitle: '债券现值与到期回报率' },
];

async function main() {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 1284, height: 2778 },
    deviceScaleFactor: 1,
  });

  for (const { name, subtitle } of screens) {
    const page = await context.newPage();
    console.log(`${name}: loading...`);

    await page.goto(BASE, { waitUntil: 'networkidle', timeout: 30000 });
    await page.waitForTimeout(3000);

    if (subtitle) {
      console.log(`  clicking "${subtitle}"...`);
      try {
        // Try getByText first (handles emoji, special chars better)
        await page.getByText(subtitle).first().click({ timeout: 10000 });
      } catch {
        // Fallback: try clicking the visible card element that contains this text
        await page.locator(`text="${subtitle}"`).first().click({ timeout: 10000 });
      }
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
  console.log('\n✅ All 6 screenshots saved in screenshots/');
}

main();
