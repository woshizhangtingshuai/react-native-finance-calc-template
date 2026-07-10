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

const ver = await api('GET', `/v1/apps/${ASC_APP_ID}/appStoreVersions?limit=3`);
const v = ver.data[0];
const st = v.attributes.appVersionState;
const emoji = {
  WAITING_FOR_REVIEW: '🟡',
  IN_REVIEW: '🔵',
  READY_FOR_SALE: '🟢',
  REJECTED: '🔴',
  PENDING_DEVELOPER_RELEASE: '🟣',
};
console.log(`状态: ${emoji[st]||'❓'} ${st}`);
console.log(`版本: v${v.attributes.versionString}`);

if (st === 'READY_FOR_SALE') console.log('\n🎉 审核通过！App 已上架！');
else if (st === 'IN_REVIEW') console.log('\n🔵 正在审核中，快了');
else if (st === 'REJECTED') console.log('\n🔴 被拒了，需要看原因修改');
else if (st === 'WAITING_FOR_REVIEW') console.log('\n🟡 还在排队等审核...');
