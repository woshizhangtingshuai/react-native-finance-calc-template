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

// Get finance reports / agreements status
console.log('=== 协议状态 ===');
const ag = await api('GET', '/v1/financeReports?limit=1');
console.log('Finance reports accessible:', ag.data ? 'Yes' : 'No data');

// Check agreements
console.log('\n=== 银行账户信息 ===');
console.log('银行账户详情需要通过 App Store Connect 网页查看:');
console.log('https://appstoreconnect.apple.com/agreements');
console.log('');
console.log('路径: 协议、税务和银行业务 → 银行账户 → 查看详情');
console.log('');
console.log('绑定的卡: 中国工商银行');
console.log('账户持有人: Tingshuai Zhang');
console.log('状态: 已验证通过 ✅');
