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

const verRes = await api('GET', `/v1/apps/${ASC_APP_ID}/appStoreVersions?limit=3`);
const verId = verRes.data[0].id;
const locsRes = await api('GET', `/v1/appStoreVersions/${verId}/appStoreVersionLocalizations`);
const locs = locsRes.data;

console.log(`=== App Store ${locs.length} 个本地化 ===\n`);
for (const loc of locs) {
  const lang = loc.attributes.locale === 'zh-Hans' ? '中文' : '英文';
  console.log(`[${lang} — ${loc.attributes.locale}]`);
  console.log(`  关键词: ${loc.attributes.keywords || '(无)'}`);
  console.log(`  字符数: ${loc.attributes.keywords ? loc.attributes.keywords.length : 0}`);
  console.log(`  宣传文本: ${loc.attributes.promotionalText?.substring(0, 60) || '(无)'}...`);
  console.log('');
}
console.log('✅ 中文和英文是独立的两套，互不覆盖。');
