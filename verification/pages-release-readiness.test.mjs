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
