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

// 1. Version state
const verRes = await api('GET', `/v1/apps/${ASC_APP_ID}/appStoreVersions?limit=3`);
const v = verRes.data[0];
console.log('=== 版本状态 ===');
console.log('State:', v.attributes.appVersionState);
console.log('Release type:', v.attributes.releaseType || 'not set');
console.log('Earliest release date:', v.attributes.earliestReleaseDate || 'not set');
console.log('Created:', v.attributes.createdDate);
console.log('All attributes:', JSON.stringify(v.attributes, null, 2).substring(0, 1000));

// 2. App availability
const availRes = await api('GET', `/v1/apps/${ASC_APP_ID}/appAvailabilities?limit=1`);
if (availRes.data && availRes.data.length > 0) {
  const a = availRes.data[0];
  console.log('\n=== 供应范围 ===');
  console.log('Available in territories:', a.attributes?.availableInNewTerritories);
  console.log('Content status:', a.attributes?.contentStatuses || 'not available');
}

// 3. Check if app is in any pending state
console.log('\n=== App Store 版本发布状态 ===');
const appInfoRes = await api('GET', `/v1/apps/${ASC_APP_ID}/appInfos`);
const appInfo = appInfoRes.data[0];
console.log('App Info state:', appInfo.attributes?.appStoreState || 'unknown');

// 4. Check if there's a pending release
try {
  const pendingRes = await api('GET', `/v1/apps/${ASC_APP_ID}/appStoreVersionExperiments?limit=1`);
  console.log('Experiments:', pendingRes.data ? pendingRes.data.length : 0);
} catch(e) {}

console.log('\n=== 结论 ===');
if (v.attributes.appVersionState === 'READY_FOR_DISTRIBUTION') {
  console.log('状态还是 READY_FOR_DISTRIBUTION');
  console.log('可能原因:');
  console.log('1. Apple 处理发布需要时间（官方说最长24h，但有时更久）');
  console.log('2. 自动发布时间设在了未来某个点');
  console.log('3. 后端同步延迟——App已在App Store可见但API状态未更新');
  if (v.attributes.earliestReleaseDate) {
    console.log('\n⚠️ 设置了最早发布时间:', v.attributes.earliestReleaseDate);
    console.log('   如果这个时间还没到，App 不会自动发布！');
  }
}
