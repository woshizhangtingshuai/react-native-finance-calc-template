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
const BUILD_ID = '4b5c0abb-424d-4eb9-ba8d-519ea5cd646b';

// First get available builds for this app
const buildsRes = await api('GET', `/v1/apps/${APP_ID}/builds?limit=5`);
console.log('Available builds:');
(buildsRes.data||[]).forEach(b => console.log('  '+b.id+' - '+b.attributes?.version+' - '+b.attributes?.processingState));

// Try phone-based Apple ID as test email
for (const email of ['13451582026@163.com']) {
  console.log('Trying:', email);

  // Try to add
  const res = await api('POST', '/v1/betaTesters', {
    data: {
      type: 'betaTesters',
      attributes: { email, firstName: 'Tingshuai', lastName: 'Zhang' },
      relationships: {
        builds: { data: [{ id: BUILD_ID, type: 'builds' }] },
      },
    },
  });

  if (res.data) {
    console.log('✅ Added:', res.data.attributes.email);
    // Add to group
    const bgRes = await api('GET', `/v1/apps/${APP_ID}/betaGroups?limit=1`);
    const group = bgRes.data?.[0];
    if (group) {
      await api('POST', `/v1/betaGroups/${group.id}/relationships/betaTesters`, {
        data: [{ id: res.data.id, type: 'betaTesters' }],
      });
      console.log('  Added to group');
    }
  } else {
    // Already exists - find and add to build
    const fr = await api('GET', `/v1/betaTesters?filter[email]=${encodeURIComponent(email)}&limit=1`);
    if (fr.data?.[0]) {
      console.log('  Already exists:', fr.data[0].id);
      await api('POST', `/v1/builds/${BUILD_ID}/relationships/individualTesters`, {
        data: [{ id: fr.data[0].id, type: 'betaTesters' }],
      });
      console.log('  Added to build');
    } else {
      console.log('  Failed:', JSON.stringify(res.errors||res).substring(0,200));
    }
  }
}
console.log('\nDone!');
