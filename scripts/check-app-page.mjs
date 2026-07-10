import crypto from 'node:crypto';
import fs from 'node:fs';
import https from 'node:https';
import { ASC_APP_ID, ASC_KEY_ID, ASC_KEY_ISSUER_ID, ASC_KEY_PATH } from './asc-config.mjs';

function b64(s) { return Buffer.from(s).toString('base64').replace(/=/g,'').replace(/\+/g,'-').replace(/\//g,'_'); }
function jwt() {
  const k = fs.readFileSync(ASC_KEY_PATH,'utf8');
  const h = b64(JSON.stringify({alg:'ES256',kid:ASC_KEY_ID,typ:'JWT'}));
  const n = Math.floor(Date.now()/1000);
  const p = b64(JSON.stringify({iss:ASC_KEY_ISSUER_ID,iat:n,exp:n+600,aud:'appstoreconnect-v1'}));
  const s = crypto.createSign('SHA256'); s.update(h+'.'+p); s.end();
  const sig = s.sign({key:k,dsaEncoding:'ieee-p1363'},'base64').replace(/=/g,'').replace(/\+/g,'-').replace(/\//g,'_');
  return h+'.'+p+'.'+sig;
}
function api(method, path) {
  return new Promise((resolve, reject) => {
    const r = https.request({hostname:'api.appstoreconnect.apple.com',path,method,headers:{Authorization:'Bearer '+jwt()}}, (res) => {
      let d=''; res.on('data',c=>d+=c);
      res.on('end', () => resolve(JSON.parse(d)));
    });
    r.on('error',reject); r.end();
  });
}

console.log('🔍 检查 App Store 页面完善度...\n');

// 1. Version status
const ver = await api('GET', `/v1/apps/${ASC_APP_ID}/appStoreVersions?limit=3`);
const v = ver.data[0];
console.log('📱 版本状态:', v.attributes.appVersionState);

// 2. Version localizations
const verLocs = await api('GET', `/v1/appStoreVersions/${v.id}/appStoreVersionLocalizations`);
console.log('\n📝 版本本地化:');
for (const loc of verLocs.data) {
  const a = loc.attributes;
  console.log(`  [${a.locale}]`);
  console.log(`    关键词: ${a.keywords ? '✅ ' + a.keywords.length + '字符' : '❌ 缺失'}`);
  console.log(`    描述: ${a.description ? '✅ ' + a.description.length + '字符' : '❌ 缺失'}`);
  console.log(`    宣传文本: ${a.promotionalText ? '✅' : '❌ 缺失'}`);
}

// 3. App Info localizations
const infoRes = await api('GET', `/v1/apps/${ASC_APP_ID}/appInfos`);
const infoId = infoRes.data[0].id;
const infoLocs = await api('GET', `/v1/appInfos/${infoId}/appInfoLocalizations`);
console.log('\n📛 App 信息本地化:');
for (const loc of infoLocs.data) {
  console.log(`  [${loc.attributes.locale}] 名称: "${loc.attributes.name || '❌ 缺失'}" 副标题: "${loc.attributes.subtitle || '❌ 缺失'}"`);
}

// 4. Summary
console.log('\n═══════════════════════════');
console.log('📋 待完善清单:');
let pending = 0;
// Check English App Info
const hasEnInfo = infoLocs.data.some(l => l.attributes.locale === 'en-US');
if (!hasEnInfo) { console.log('  ❌ 英文 App 名称/副标题未添加（等 App 上线后去网页加）'); pending++; }
// Check screenshots
const shotsRes = await api('GET', `/v1/appStoreVersions/${v.id}/appStoreVersionScreenshots?limit=30`);
const enShots = shotsRes.data.filter(s => s.attributes?.locale === 'en-US');
if (enShots.length === 0) { console.log('  ⚠️ 英文截屏未上传（可用中文的，上线后补）'); pending++; }

if (pending === 0) console.log('  🎉 全部完善！');
else console.log(`\n  ${pending} 项待处理，都不影响上架。`);

console.log('\n🔗 App Store 链接: https://apps.apple.com/app/id' + ASC_APP_ID);
console.log('🔗 App Store Connect: https://appstoreconnect.apple.com/apps/' + ASC_APP_ID);
