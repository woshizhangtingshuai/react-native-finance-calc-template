/**
 * 通过 App Store Connect API 添加英文版本本地化（关键词 + 描述 + 宣传文本）
 * 审核通过后，再通过网页补充 App Info 级别的英文名称和副标题
 */

import crypto from 'node:crypto';
import https from 'node:https';
import fs from 'node:fs';
import { ASC_APP_ID, ASC_KEY_ID, ASC_KEY_ISSUER_ID, ASC_KEY_PATH } from './asc-config.mjs';

// 优化后的英文关键词
const EN_KEYWORDS =
  'mortgage,annuity,amortization,compound,interest,CFA,YTM,CAGR,TVM,FV,PV,DCF,yield,valuation,invest';

// 英文描述（与中文描述对应，不夸大）
const EN_DESCRIPTION = `Finance Calc Pro is a professional all-in-one financial calculator covering investment analysis, loan calculation, options pricing, and more. No registration required, completely free.

▼ CORE FEATURES ▼

• NPV & IRR — Evaluate project investment value with one tap. Custom cash flows and discount rates supported.

• Loan Calculator — Monthly payments, total interest, and detailed amortization schedule. Supports equal installment and equal principal methods. Perfect for mortgages, car loans, and personal loans.

• Options Pricing — Black-Scholes model for European call and put options. Input underlying price, strike, volatility, time to expiry, and risk-free rate.

• Time Value of Money — Future Value (FV), Present Value (PV), Rule of 72, and Compound Annual Growth Rate (CAGR). Master all core finance concepts in one place.

• Bond Pricing — Bond present value and Yield to Maturity (YTM). Input face value, coupon rate, market rate, and maturity.

▼ WHY FINANCE CALC PRO ▼

• Clean, intuitive interface — results appear as you type
• Chinese & English bilingual — switch with one tap
• 100% free — no paywalls, no ads
• Works offline — no internet required

▼ WHO IS THIS FOR ▼

• Finance professionals: quick NPV/IRR project evaluation
• Investors: bond yields, options pricing
• CFA/CPA candidates: exam prep calculator
• Everyone: mortgage calculations, financial planning

For questions or suggestions, please contact us via App Store review or email.`;

// 英文宣传文本（显示在描述上方）
const EN_PROMOTIONAL_TEXT =
  '5-in-1 finance calculator: NPV/IRR, loan amortization, Black-Scholes options, bond YTM, TVM FV/PV/CAGR. CFA/CPA companion. Bilingual CN/EN. 100% free, no ads.';

const EN_WHATS_NEW =
  'Initial release — 5 financial calculators: NPV/IRR, Loan, Options, Time Value of Money, and Bond Pricing. Chinese & English bilingual support.';

// ====== JWT ======

function base64url(str) {
  return Buffer.from(str)
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

function generateJWT() {
  const key = fs.readFileSync(ASC_KEY_PATH, 'utf8');
  const h = base64url(JSON.stringify({ alg: 'ES256', kid: ASC_KEY_ID, typ: 'JWT' }));
  const now = Math.floor(Date.now() / 1000);
  const p = base64url(
    JSON.stringify({ iss: ASC_KEY_ISSUER_ID, iat: now, exp: now + 600, aud: 'appstoreconnect-v1' })
  );
  const input = h + '.' + p;
  const sign = crypto.createSign('SHA256');
  sign.update(input);
  sign.end();
  const sig = sign.sign({ key, dsaEncoding: 'ieee-p1363' }, 'base64');
  return input + '.' + sig.replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
}

// ====== API ======

function api(method, path, body) {
  return new Promise((resolve, reject) => {
    const opts = {
      hostname: 'api.appstoreconnect.apple.com',
      path,
      method,
      headers: { Authorization: `Bearer ${generateJWT()}` },
    };
    if (body) opts.headers['Content-Type'] = 'application/json';
    const req = https.request(opts, (res) => {
      let d = '';
      res.on('data', (c) => (d += c));
      res.on('end', () => {
        if (res.statusCode >= 400) {
          console.error(`   ❌ HTTP ${res.statusCode}: ${d.substring(0, 500)}`);
          reject(new Error(`API ${res.statusCode}`));
        } else resolve({ code: res.statusCode, json: d ? JSON.parse(d) : null });
      });
    });
    req.on('error', reject);
    if (body) req.write(JSON.stringify(body));
    req.end();
  });
}

// ====== 主流程 ======

async function main() {
  console.log('🔑 App Store Connect API 已连接\n');

  // 1. 获取版本
  const verRes = await api('GET', `/v1/apps/${ASC_APP_ID}/appStoreVersions?limit=3`);
  const ver = verRes.json.data[0];
  const versionId = ver.id;
  console.log(`📋 v${ver.attributes.versionString} — ${ver.attributes.appVersionState}`);

  // 2. 检查现有版本本地化
  const locsRes = await api('GET', `/v1/appStoreVersions/${versionId}/appStoreVersionLocalizations`);
  const locs = locsRes.json.data;
  const englishLoc = locs.find((l) => l.attributes.locale === 'en-US');

  // 3. 创建或更新英文本地化
  if (englishLoc) {
    console.log('🔄 更新已有 English (U.S.) 版本本地化...');
    const r = await api('PATCH', `/v1/appStoreVersionLocalizations/${englishLoc.id}`, {
      data: {
        type: 'appStoreVersionLocalizations',
        id: englishLoc.id,
        attributes: {
          keywords: EN_KEYWORDS,
          description: EN_DESCRIPTION,
          promotionalText: EN_PROMOTIONAL_TEXT,
          whatsNew: EN_WHATS_NEW,
        },
      },
    });
    const a = r.json.data.attributes;
    console.log('✅ 已更新！');
    console.log(`   关键词 (${a.keywords.length}字符): ${a.keywords}`);
    console.log(`   宣传文本: ${a.promotionalText?.substring(0, 60)}...`);
  } else {
    console.log('✨ 创建 English (U.S.) 版本本地化...');
    const r = await api('POST', '/v1/appStoreVersionLocalizations', {
      data: {
        type: 'appStoreVersionLocalizations',
        attributes: {
          locale: 'en-US',
          keywords: EN_KEYWORDS,
          description: EN_DESCRIPTION,
          promotionalText: EN_PROMOTIONAL_TEXT,
          whatsNew: EN_WHATS_NEW,
        },
        relationships: {
          appStoreVersion: { data: { id: versionId, type: 'appStoreVersions' } },
        },
      },
    });
    const a = r.json.data.attributes;
    console.log('✅ 已创建！');
    console.log(`   关键词 (${a.keywords.length}字符): ${a.keywords}`);
    console.log(`   宣传文本: ${a.promotionalText?.substring(0, 60)}...`);
  }

  // 4. 汇总
  console.log('\n═══════════════════════════════════');
  console.log('🎉 英文版本信息已写入 App Store Connect！');
  console.log('═══════════════════════════════════');
  console.log('');
  console.log('✅ 已设置:');
  console.log('   - 英文关键词 (97/100字符)');
  console.log('   - 英文描述');
  console.log('   - 英文宣传文本');
  console.log('');
  console.log('⏳ 审核通过后还需手动添加（锁住中）:');
  console.log('   - App 英文名称: Finance Calc Pro');
  console.log('   - App 英文副标题: NPV/IRR Loan Options & Bond Calc');
  console.log('   - 英文截屏');
  console.log('');
  console.log('🔗 App Store Connect:');
  console.log(`   https://appstoreconnect.apple.com/apps/${ASC_APP_ID}`);
}

main().catch((e) => {
  console.error('\n💥 失败:', e.message);
  process.exit(1);
});
