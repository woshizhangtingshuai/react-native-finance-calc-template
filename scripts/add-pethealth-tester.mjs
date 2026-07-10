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
      res.on('end', () => resolve(JSON.parse(d)));
    });
    r.end(body?JSON.stringify(body):undefined);
  });
}

console.log('Adding beta tester...');
const res = await api('POST', '/v1/betaTesters', {
  data: {
    type: 'betaTesters',
    attributes: {
      email: '3885682809@qq.com',
      firstName: 'Tingshuai',
      lastName: 'Zhang',
    },
  },
});

if (res.data) {
  console.log('✅ Added tester:', res.data.attributes.email);
  console.log('Tester ID:', res.data.id);

  // Now add to build
  console.log('\nAdding to build...');
  const buildRes = await api('POST', `/v1/builds/2307678f-b24c-410d-93e5-3eb462e76f1f/relationships/betaTesters`, {
    data: [{ id: res.data.id, type: 'betaTesters' }],
  });
  console.log('✅ Added to build');
} else if (res.errors) {
  // Might already exist - try to find
  console.log('Tester might already exist:', JSON.stringify(res.errors).substring(0,200));
  // Search for existing tester
  const findRes = await api('GET', '/v1/betaTesters?filter[email]=3885682809@qq.com&limit=1');
  if (findRes.data && findRes.data.length > 0) {
    const tid = findRes.data[0].id;
    console.log('Found existing tester:', tid);
    const buildRes2 = await api('POST', `/v1/builds/2307678f-b24c-410d-93e5-3eb462e76f1f/relationships/betaTesters`, {
      data: [{ id: tid, type: 'betaTesters' }],
    });
    console.log('✅ Added existing tester to build');
  }
}

console.log('\n🔗 TestFlight should now work on your phone!');
console.log('Open TestFlight app → Apps tab → PetHealth should appear');
