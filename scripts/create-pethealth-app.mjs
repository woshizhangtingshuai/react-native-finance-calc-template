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
  return new Promise((resolve, reject) => {
    const opts = {hostname:'api.appstoreconnect.apple.com',path,method,headers:{Authorization:'Bearer '+jwt()}};
    if (body) opts.headers['Content-Type']='application/json';
    const r = https.request(opts, (res) => {
      let d=''; res.on('data',c=>d+=c);
      res.on('end', () => {
        const json = JSON.parse(d);
        if (res.statusCode >= 400 && res.statusCode < 500) {
          console.log('HTTP', res.statusCode, JSON.stringify(json.errors||json).substring(0,300));
          resolve(json);
        } else resolve(json);
      });
    });
    r.on('error',reject);
    r.end(body?JSON.stringify(body):undefined);
  });
}

// 1. Find bundle ID
console.log('1. Looking up bundle ID...');
const bidRes = await api('GET', '/v1/bundleIds?filter[identifier]=com.zts200611.pethealth&limit=5');
if (!bidRes.data || bidRes.data.length === 0) {
  console.log('Bundle ID not found. It was registered during EAS build - checking...');
  // The EAS build already registered it, so create app directly with known ID
} else {
  const bid = bidRes.data[0];
  console.log('Found:', bid.attributes.identifier, '(ID:', bid.id, ')');
}

// 2. Find or create the app
console.log('\n2. Checking if app exists...');
const appsRes = await api('GET', '/v1/apps?filter[bundleId]=com.zts200611.pethealth&limit=5');
if (appsRes.data && appsRes.data.length > 0) {
  const app = appsRes.data[0];
  console.log('App already exists! ID:', app.id);
  console.log('App Store Connect:', 'https://appstoreconnect.apple.com/apps/'+app.id);
} else {
  console.log('App not found. Creating new app...');
  // The bundle ID should exist from EAS registration
  const allBids = await api('GET', '/v1/bundleIds?limit=50');
  const petBid = allBids.data?.find(b => b.attributes.identifier === 'com.zts200611.pethealth');
  if (!petBid) {
    console.log('Bundle ID not found in account. EAS may have registered it under a different identifier.');
    process.exit(1);
  }
  console.log('Bundle ID found:', petBid.id);
  // Create app
  const createRes = await api('POST', '/v1/apps', {
    data: {
      type: 'apps',
      attributes: {
        name: 'PetHealth',
        bundleId: petBid.id,
        primaryLocale: 'zh-Hans',
        sku: 'com.zts200611.pethealth',
      },
    },
  });
  if (createRes.data) {
    console.log('✅ App created! ID:', createRes.data.id);
    console.log('App Store Connect:', 'https://appstoreconnect.apple.com/apps/'+createRes.data.id);
  } else {
    console.log('Error creating app:', JSON.stringify(createRes).substring(0,500));
  }
}
