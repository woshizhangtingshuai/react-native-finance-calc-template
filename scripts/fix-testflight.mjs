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
function api(method, path, body) {
  return new Promise((resolve) => {
    const opts = {hostname:'api.appstoreconnect.apple.com',path,method,headers:{Authorization:'Bearer '+jwt()}};
    if (body) opts.headers['Content-Type']='application/json';
    const r = https.request(opts, (res) => {
      let d=''; res.on('data',c=>d+=c);
      res.on('end', () => resolve(JSON.parse(d)));
    });
    r.end(body?JSON.stringify(body):undefined);
  });
}

const APP_ID = '6787104790';
const BUILD_ID = '2307678f-b24c-410d-93e5-3eb462e76f1f';

// 1. Get beta group ID
const bgRes = await api('GET', `/v1/apps/${APP_ID}/betaGroups?limit=5`);
const group = bgRes.data?.[0];
if (!group) { console.log('No beta group found'); process.exit(); }
console.log('Beta Group:', group.id, group.attributes.name);

// 2. Find existing tester
const trRes = await api('GET', '/v1/betaTesters?filter[email]=3885682809@qq.com&limit=1');
const tester = trRes.data?.[0];
console.log('Tester found:', tester?.attributes?.email, tester?.id);

if (!tester) { console.log('Tester not found - need to invite'); process.exit(); }

// 3. Add tester to the beta group (internal = immediate access, no invite needed)
console.log('\nAdding tester to beta group...');
const addRes = await api('POST', `/v1/betaGroups/${group.id}/relationships/betaTesters`, {
  data: [{ id: tester.id, type: 'betaTesters' }],
});
console.log('Added to group');

// 4. Add build to beta group
console.log('Adding build to beta group...');
const bldRes = await api('POST', `/v1/betaGroups/${group.id}/relationships/builds`, {
  data: [{ id: BUILD_ID, type: 'builds' }],
});
console.log('Build added to group');

// 5. Set individual testers for build too
console.log('Setting individual testers for build...');
const indRes = await api('POST', `/v1/builds/${BUILD_ID}/relationships/individualTesters`, {
  data: [{ id: tester.id, type: 'betaTesters' }],
});
console.log('Done');

console.log('\n✅ All set! Open TestFlight → Apps tab → PetHealth should appear');
console.log('If not, force-close TestFlight app and reopen it.');
