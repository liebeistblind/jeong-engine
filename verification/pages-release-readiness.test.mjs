import test from 'node:test';import assert from 'node:assert/strict';import {hostedReleaseGate} from './pages-release-readiness.mjs';
const repo='liebeistblind/jeong-engine',candidate='a'.repeat(40),id=1;
const params={candidate,repositoryName:repo,apiUrl:'https://api.github.com',token:'synthetic-test-token'};
test('strict repository and API host required before network',async()=>{
 for(const edits of [{repositoryName:'wrong/repo'},{apiUrl:'https://not.example'},{token:null}]){
  let n=0;const r=await hostedReleaseGate({...params,...edits,fetcher:()=>{n++;throw Error('unexpected')}});
  assert.equal(r.reason,'runner-context-unverified');assert.equal(n,0);
 }
});
test('site marker receives no token, all calls are GET and redirects rejected',async()=>{
 const calls=[];const fetcher=async(url,opts)=>{
  calls.push([url,opts]);assert.equal(opts.method,'GET');assert.equal(opts.redirect,'error');
  if(url.origin==='https://api.github.com'){
   assert.equal(opts.headers.Authorization,'Bearer synthetic-test-token');assert.ok(url.pathname.startsWith('/repos/'+repo));
   const p=url.pathname;
   const body=p.endsWith('/git/ref/heads/main')?{ref:'refs/heads/main',object:{type:'commit',sha:candidate}}:p.endsWith('/workflows/452854471')?{id:452854471,state:'active',path:'.github/workflows/publish-pages.yml'}:{id,full_name:repo};
   return {ok:true,json:async()=>body};
  }
  assert.equal(url.origin,'https://liebeistblind.github.io');assert.equal(url.pathname,'/jeong-engine/site-commit.txt');assert.equal(opts.headers.Authorization,undefined);
  return {ok:true,text:async()=>candidate};
 };
 const r=await hostedReleaseGate({...params,fetcher});assert.equal(r.reason,'already-live');assert.equal(calls.length,4);
});

const successResponse=(url)=>{
 if(url.origin==='https://liebeistblind.github.io')return {ok:true,text:async()=>candidate};
 const p=url.pathname;
 const body=p.endsWith('/git/ref/heads/main')?{ref:'refs/heads/main',object:{type:'commit',sha:candidate}}:p.endsWith('/workflows/452854471')?{id:452854471,state:'active',path:'.github/workflows/publish-pages.yml'}:{id,full_name:repo};
 return {ok:true,json:async()=>body};
};
const transient=(code='ECONNRESET')=>new TypeError('fetch failed',{cause:{code}});
test('one bounded transient GET retry uses same verified host and auth policy; success still skips already live',async()=>{
 const seen=new Map(),waits=[];const r=await hostedReleaseGate({...params,waiter:async(ms)=>waits.push(ms),fetcher:async(url,opts)=>{
  assert.equal(opts.method,'GET');assert.equal(opts.redirect,'error');
  if(url.origin==='https://liebeistblind.github.io')assert.equal(opts.headers.Authorization,undefined);
  const k=url.pathname,n=seen.get(k)??0;seen.set(k,n+1);
  if(k.endsWith('/site-commit.txt')&&!n)throw transient();
  return successResponse(url);
 }});
 assert.equal(r.reason,'already-live');assert.equal(seen.get('/jeong-engine/site-commit.txt'),2);assert.deepEqual(waits,[350]);
});
test('persistent transient, unknown transport, redirects, 403 and 429 stay blocked; no status retries or leaked error text',async()=>{
 for(const [failure,reason,count] of [
  [()=>{throw transient('EAI_AGAIN')},'public-marker-read-EAI_AGAIN',2],
  [()=>{throw new Error('private marker token string')},'public-marker-read-transport',1],
  [()=>{throw new TypeError('fetch failed',{cause:new Error('unexpected redirect')})},'public-marker-read-transport',1],
  [()=>({ok:false,status:403}),'public-marker-http-403',1],
  [()=>({ok:false,status:429}),'public-marker-http-429',1]
 ]){
  let calls=0;const r=await hostedReleaseGate({...params,waiter:async()=>{},fetcher:async(url,opts)=>{if(url.origin==='https://liebeistblind.github.io'){calls++;assert.equal(opts.headers.Authorization,undefined);return failure();}return successResponse(url);}});
  assert.equal(r.decision,'blocked');assert.equal(r.reason,reason);assert.equal(calls,count);assert.ok(!JSON.stringify(r).includes('private marker token string'));
 }
});
test('API category is surfaced without URL, credentials or untrusted error details',async()=>{
 let calls=0;const r=await hostedReleaseGate({...params,waiter:async()=>{},fetcher:async(url)=>{if(url.pathname.endsWith('/git/ref/heads/main')){calls++;throw transient('UND_ERR_SOCKET');}return successResponse(url);}});
 assert.equal(r.decision,'blocked');assert.equal(r.reason,'git-metadata-read-UND_ERR_SOCKET');assert.equal(calls,2);assert.ok(!JSON.stringify(r).includes('synthetic-test-token'));
});
test('complete body reads share the same budget and one GET retry; malformed payload is not retried',async()=>{
 for(const target of ['public-marker','git-metadata']){
  let calls=0;const waits=[],signals=new Set();
  const r=await hostedReleaseGate({...params,waiter:async ms=>waits.push(ms),fetcher:async(url,opts)=>{
   signals.add(opts.signal);
   const chosen=target==='public-marker'?url.origin==='https://liebeistblind.github.io':url.pathname.endsWith('/git/ref/heads/main');
   if(!chosen)return successResponse(url);
   calls++;if(calls===1)return {ok:true,[target==='public-marker'?'text':'json']:async()=>{throw transient('UND_ERR_SOCKET');}};
   return successResponse(url);
  }});
  assert.equal(r.reason,'already-live');assert.equal(calls,2);assert.deepEqual(waits,[350]);assert.equal(signals.size,1);
 }
 let calls=0;const r=await hostedReleaseGate({...params,waiter:async()=>{throw Error('must not retry')},fetcher:async url=>{
  if(url.pathname.endsWith('/git/ref/heads/main')){calls++;return {ok:true,json:async()=>{throw new SyntaxError('invalid requested payload with synthetic-test-token')}};}
  return successResponse(url);
 }});
 assert.equal(r.decision,'blocked');assert.equal(r.reason,'git-metadata-body-invalid-payload');assert.equal(calls,1);assert.ok(!JSON.stringify(r).includes('synthetic-test-token'));
});
test('a persistently broken body or an expired common budget remains fail closed',async()=>{
 let n=0;const r=await hostedReleaseGate({...params,waiter:async()=>{},fetcher:async url=>{
  if(url.origin==='https://liebeistblind.github.io'){n++;return {ok:true,text:async()=>{throw transient('ECONNRESET')}};}
  return successResponse(url);
 }});
 assert.equal(r.decision,'blocked');assert.equal(r.reason,'public-marker-body-ECONNRESET');assert.equal(n,2);
 let timeouts=0;const t=await hostedReleaseGate({...params,waiter:async()=>{throw Error('never retry explicit timeout')},fetcher:async url=>{
  if(url.origin==='https://liebeistblind.github.io'){timeouts++;throw new DOMException('untrusted info','TimeoutError');}
  return successResponse(url);
 }});
 assert.equal(t.decision,'blocked');assert.equal(t.reason,'public-marker-read-timeout');assert.equal(timeouts,1);
});
test('fetch and body do not each get a separate retry allowance',async()=>{
 let n=0,waits=0;const r=await hostedReleaseGate({...params,waiter:async()=>{waits++},fetcher:async url=>{
  if(url.origin==='https://liebeistblind.github.io'){
   n++;if(n===1)throw transient('ECONNRESET');
   return {ok:true,text:async()=>{throw transient('UND_ERR_SOCKET')}};
  }
  return successResponse(url);
 }});
 assert.equal(r.decision,'blocked');assert.equal(r.reason,'public-marker-body-UND_ERR_SOCKET');assert.equal(n,2);assert.equal(waits,1);
});
