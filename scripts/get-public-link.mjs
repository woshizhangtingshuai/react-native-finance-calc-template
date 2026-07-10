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

// 1. Enable public link for the beta group
const bgRes = await api('GET', `/v1/apps/${APP_ID}/betaGroups?limit=5`);
const group = bgRes.data?.[0];
console.log('Group:', group.id, group.attributes.name);

// Check if public link already exists
const glRes = await api('GET', `/v1/betaGroups/${group.id}/betaTesters`);
console.log('Testers in group:', glRes.data?.length);

// Create public link
console.log('\nEnabling public link...');
const pubRes = await api('PATCH', `/v1/betaGroups/${group.id}`, {
  data: {
    type: 'betaGroups',
    id: group.id,
    attributes: { publicLinkEnabled: true, publicLinkLimitEnabled: false, publicLinkLimit: 100 },
  },
});
console.log('Public link:', pubRes.data?.attributes?.publicLink);

// Also check build's beta build localizations for public link
console.log('\nBuild beta build localizations:');
const lclRes = await api('GET', `/v1/builds/${BUILD_ID}/betaBuildLocalizations?limit=3`);
if (lclRes.data) {
  lclRes.data.forEach(l => console.log('Locale:', l.attributes?.locale, l.attributes?.whatsNew));
}

// Let's also try to get the build's public URL
const buildRes = await api('GET', `/v1/builds/${BUILD_ID}`);
console.log('\nBuild details:');
console.log('  Processing:', buildRes.data?.attributes?.processingState);
console.log('  Min OS:', buildRes.data?.attributes?.minOsVersion);
