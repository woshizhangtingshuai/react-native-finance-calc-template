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

// Get beta group
const bgRes = await api('GET', `/v1/apps/${APP_ID}/betaGroups?limit=1`);
const group = bgRes.data?.[0];
console.log('Group:', group.id, group.attributes.name);

// Enable public link
console.log('Enabling public link...');
const updateRes = await api('PATCH', `/v1/betaGroups/${group.id}`, {
  data: {
    type: 'betaGroups',
    id: group.id,
    attributes: {
      publicLinkEnabled: true,
      publicLinkLimitEnabled: false,
    },
  },
});

// Get the updated group with public link
const group2 = await api('GET', `/v1/betaGroups/${group.id}`);
const link = group2.data?.attributes?.publicLink;
const enabled = group2.data?.attributes?.publicLinkEnabled;

console.log('publicLinkEnabled:', enabled);
console.log('publicLink:', link);

if (link) {
  console.log('\n🔗 把下面这个链接在手机上打开：');
  console.log(link);
}
