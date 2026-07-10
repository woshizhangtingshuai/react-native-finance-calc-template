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
function api(method, path, body) {
  return new Promise((resolve, reject) => {
    const opts = {hostname:'api.appstoreconnect.apple.com',path,method,headers:{Authorization:'Bearer '+jwt()}};
    if (body) opts.headers['Content-Type']='application/json';
    const r = https.request(opts, (res) => {
      let d=''; res.on('data',c=>d+=c);
      res.on('end', () => {
        try {
          const json = JSON.parse(d);
          if (res.statusCode >= 400) { console.error('HTTP',res.statusCode,JSON.stringify(json,null,2).substring(0,500)); reject(new Error('API error')); }
          else resolve(json);
        } catch(e) { resolve(null); }
      });
    });
    r.on('error',reject);
    if (body) r.write(JSON.stringify(body));
    r.end();
  });
}

console.log('Updating English App Info...\n');

// Get App Info ID
const infoRes = await api('GET', `/v1/apps/${ASC_APP_ID}/appInfos`);
const infoId = infoRes.data[0].id;

// Get existing en-US localization
const locsRes = await api('GET', `/v1/appInfos/${infoId}/appInfoLocalizations`);
const enLoc = locsRes.data.find(l => l.attributes.locale === 'en-US');

if (enLoc) {
  // Update existing
  console.log('Found existing en-US locale, updating...');
  const r = await api('PATCH', `/v1/appInfoLocalizations/${enLoc.id}`, {
    data: {
      type: 'appInfoLocalizations',
      id: enLoc.id,
      attributes: {
        name: 'Finance Calc Pro',
        subtitle: 'NPV/IRR Loan Options & Bond Calc',
      },
    },
  });
  console.log('✅ Updated English App Info!');
  console.log('  Name:', r.data.attributes.name);
  console.log('  Subtitle:', r.data.attributes.subtitle);
} else {
  // Create new
  console.log('No en-US found, creating...');
  const r = await api('POST', '/v1/appInfoLocalizations', {
    data: {
      type: 'appInfoLocalizations',
      attributes: {
        locale: 'en-US',
        name: 'Finance Calc Pro',
        subtitle: 'NPV/IRR Loan Options & Bond Calc',
      },
      relationships: {
        appInfo: { data: { id: infoId, type: 'appInfos' } },
      },
    },
  });
  console.log('✅ Created English App Info!');
  console.log('  Name:', r.data.attributes.name);
  console.log('  Subtitle:', r.data.attributes.subtitle);
}
