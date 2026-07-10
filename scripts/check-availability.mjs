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

console.log('=== 版本状态 ===');
const verRes = await api('GET', `/v1/apps/${ASC_APP_ID}/appStoreVersions?limit=3`);
const v = verRes.data[0];
console.log('Version state:', v.attributes.appVersionState);

console.log('\n=== 供应范围 ===');
try {
  const availRes = await api('GET', `/v1/apps/${ASC_APP_ID}/appAvailabilities?limit=1`);
  const a = availRes.data[0];
  console.log('Available:', a.attributes?.available);
  console.log('Territories count:', a.attributes?.territoryCodes?.length || 0);
  if (a.attributes?.territoryCodes) {
    console.log('Sample:', a.attributes.territoryCodes.slice(0, 10).join(', '));
  }
} catch(e) {
  console.log('Error:', e.message);
}

// Check DSA status
console.log('\n=== DSA 交易商状态 ===');
try {
  const dsaRes = await api('GET', `/v1/apps/${ASC_APP_ID}/marketplaceSearchDetails?limit=1`);
  console.log('DSA data:', JSON.stringify(dsaRes, null, 2).substring(0, 500));
} catch(e) {
  // DSA endpoint might be different
  console.log('Direct DSA check not available via API - check on web');
}

console.log('\n=== 建议 ===');
console.log('去 App Store Connect → 定价与销售权 → App 供应情况');
console.log('如果 EU 27 国全是红的，临时取消勾选 → 保存');
console.log('等 148 国上线后，DSA 通过了再把 EU 加回来');
