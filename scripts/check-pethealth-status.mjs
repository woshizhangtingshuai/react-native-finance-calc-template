import crypto from 'node:crypto';
import fs from 'node:fs';
import https from 'node:https';
import { ASC_KEY_ID, ASC_KEY_ISSUER_ID, ASC_KEY_PATH } from './asc-config.mjs';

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

const APPID = '6787104790';
console.log('=== PetHealth Builds ===');
const br = await api('GET', `/v1/apps/${APPID}/builds?limit=3`);
(br.data||[]).forEach(b => {
  const a = b.attributes;
  console.log(`Build ${a.version} (${a.processingState}) - uploaded: ${a.uploadedDate}`);
});

console.log('\n=== Testers ===');
const tr = await api('GET', `/v1/apps/${APPID}/betaTesters?limit=10`);
(tr.data||[]).forEach(t => console.log(`  ${t.attributes?.email} - ${t.attributes?.firstName||''}`));

// Check test flight groups
console.log('\n=== Beta Groups ===');
const bg = await api('GET', `/v1/apps/${APPID}/betaGroups?limit=5`);
(bg.data||[]).forEach(g => {
  console.log(`  Group: ${g.attributes?.name} - Public: ${g.attributes?.isInternalGroup?'Internal':'External'}`);
});
