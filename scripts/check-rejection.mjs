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

// Get version + review detail
const ver = await api('GET', '/v1/apps/'+ASC_APP_ID+'/appStoreVersions?limit=3&include=appStoreReviewDetail');
const v = ver.data[0];
console.log('Status:', v.attributes.appVersionState);

const detail = ver.included?.find(i => i.type === 'appStoreReviewDetails');
if (detail) {
  console.log('\n=== Review Detail ===');
  console.log(JSON.stringify(detail.attributes, null, 2));
}

// Get review submissions
try {
  const subs = await api('GET', '/v1/apps/'+ASC_APP_ID+'/reviewSubmissions?limit=5');
  console.log('\n=== Review Submissions ===');
  for (const sub of subs.data) {
    console.log('State:', sub.attributes?.state);
    const items = await api('GET', '/v1/reviewSubmissions/'+sub.id+'/items?limit=10');
    for (const item of items.data) {
      console.log('  Item state:', item.attributes?.state);
      const msg = item.attributes?.message;
      if (msg) {
        console.log('  Message from Reviewer:');
        console.log('  ---');
        console.log('  ' + msg);
        console.log('  ---');
      }
    }
  }
} catch(e) {
  console.log('Could not fetch review submissions:', e.message);
}
