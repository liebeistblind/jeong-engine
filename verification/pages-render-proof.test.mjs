import test from 'node:test';
import assert from 'node:assert/strict';
import {findPagesRenderProof,lookupPagesRenderProof} from './pages-render-proof.mjs';
const repository='test-owner/engine';
const sha='1'.repeat(40),other='2'.repeat(40);
const candidatePath='.github/workflows/check-pages-candidate.yml';
const status={status:'completed',conclusion:'success'};
const workflow={id:10,path:candidatePath,state:'active'};
const run={id:20,run_attempt:3,workflow_id:10,event:'push',head_branch:'main',head_sha:sha,
 repository:{full_name:repository},head_repository:{full_name:repository},...status};
const step={name:'Verify rendered pages and expanded results',...status};
const job={id:30,run_id:20,run_attempt:3,head_sha:sha,name:'render',steps:[step],...status};
function responses({flow=workflow,runs=[run],jobs=[job]}={}){
 const requests=[];
 const request=async path=>{
  requests.push(path);
  if(path.endsWith('check-pages-candidate.yml'))return flow;
  if(path.includes('/runs?')){
   const query=new URL('https://api.github.com'+path).searchParams;
   assert.equal(query.get('head_sha'),sha);
   assert.equal(query.get('branch'),'main');
   assert.equal(query.get('event'),'push');
   return {workflow_runs:runs};
  }
  assert.match(path,/\/runs\/20\/attempts\/3\/jobs\?per_page=100$/u);
  return {total_count:jobs.length,jobs};
 };
 return {requests,request};
}
test('reuse one exact successful same-repository main push and named browser step on that attempt',async()=>{
 const {requests,request}=responses();
 const result=await findPagesRenderProof({repository,sha,request});
 assert.deepEqual(result,{runId:20,attempt:3,jobId:30,sha});
 assert.equal(requests.length,3);
});
test('old SHA, branch, fork, other workflow, manual run, missing record and failed run do not qualify',async()=>{
 const cases=[
  {runs:[]},{runs:[{...run,head_sha:other}]},{runs:[{...run,head_branch:'review'}]},
  {runs:[{...run,head_repository:{full_name:'fork/engine'}}]},
  {runs:[{...run,repository:{full_name:'fork/engine'}}]},
  {runs:[{...run,workflow_id:99}]},{runs:[{...run,event:'workflow_dispatch'}]},
  {runs:[{...run,conclusion:'failure'}]},{runs:[{...run,status:'in_progress'}]},
  {flow:{...workflow,state:'disabled_manually'}},{flow:{...workflow,path:'.github/workflows/other.yml'}},
 ];
 for(const args of cases){
  const {request}=responses(args);
  assert.equal(await findPagesRenderProof({repository,sha,request}),null);
 }
});
test('job must be for the current attempt and SHA and must include its one successful browser step',async()=>{
 const changes=[
  {run_attempt:2},{run_id:21},{head_sha:other},{name:'security-scan'},{conclusion:'cancelled'},
  {steps:[]},{steps:[{...step,name:'Something else'}]},
  {steps:[{...step,conclusion:'skipped'}]},{steps:[step,step]},
 ];
 for(const change of changes){
  const {request}=responses({jobs:[{...job,...change}]});
  assert.equal(await findPagesRenderProof({repository,sha,request}),null);
 }
 const {request}=responses({jobs:[job,{...job,id:31}]});
 assert.equal(await findPagesRenderProof({repository,sha,request}),null);
});
test('API errors, malformed metadata, missing credentials and wrong SHA fail closed to a fresh check',async()=>{
 let calls=0;
 const base={apiRoot:'https://api.github.com',repository,sha,token:'test',
  fetcher:async(url,options)=>{
   calls++;
   assert.equal(options.redirect,'error');
   assert.ok(options.signal);
   assert.match(url,/^https:\/\/api\.github\.com\/repos\//u);
   throw Error('unavailable');
  }};
 assert.equal(await lookupPagesRenderProof(base),null);
 assert.equal(calls,1);
 assert.equal(await lookupPagesRenderProof({...base,sha:'main'}),null);
 assert.equal(await lookupPagesRenderProof({...base,token:''}),null);
 assert.equal(calls,1);
 assert.equal(await lookupPagesRenderProof({...base,fetcher:async()=>new Response('{oops')}),null);
});
