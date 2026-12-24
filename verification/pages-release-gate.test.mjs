import test from 'node:test';
import assert from 'node:assert/strict';
import {readReleaseGate} from './pages-release-gate.mjs';
const sha=x=>x.repeat(40),candidate=sha('a'),live=sha('b'),repoId=11,workflowId=452854471,repo='liebeistblind/jeong-engine';
const site='https://liebeistblind.github.io/jeong-engine/',api='https://api.github.com/repos/'+repo;
const now='2026-12-24T04:00:00Z',old='2026-12-24T01:00:00Z',soon='2026-12-24T03:10:00Z';
const run=(id,status='completed',when=old,event='workflow_dispatch')=>({id,run_attempt:1,workflow_id:workflowId,repository:{id:repoId},head_repository:{id:repoId},event,head_branch:'main',head_sha:candidate,status,conclusion:status==='completed'?'success':null,created_at:when,updated_at:when});
const deploy=(id,when=old,s=live)=>({id,sha:s,environment:'github-pages',repository_url:api,created_at:when,updated_at:when});
const status=(d,i=1,kind='success',when=d.created_at)=>({id:i,state:kind,created_at:when,updated_at:when,environment_url:kind==='success'?site:'',deployment_url:api+'/deployments/'+d.id,log_url:'https://github.com/'+repo+'/actions/runs/1/job/1'});
const list=rows=>({total_count:rows.length,workflow_runs:rows});
function fixture(options={}){
 const self=options.self??null,other=options.other??null;
 const d=options.deployments??[deploy(1)];
 const recent=options.recent??(self?[self]:[]);
 const requests=[],markers=[];
 let passes=0;
 const get=async path=>{
  requests.push(path);
  if(path==='')return {full_name:repo,id:repoId};
  if(path==='/actions/workflows/'+workflowId)return {id:workflowId,path:'.github/workflows/publish-pages.yml',state:'active'};
  if(path==='/git/ref/heads/main')return {ref:'refs/heads/main',object:{type:'commit',sha:options.main??candidate}};
  if(path.startsWith('/git/commits/')){const s=path.split('/').at(-1);return {sha:s,tree:{sha:s===candidate?sha('c'):sha('d')}};}
  if(path.startsWith('/git/trees/')){const s=path.split('/').at(-1);return {sha:s,truncated:false,tree:[{path:'docs',mode:'040000',type:'tree',sha:options.sameDocs?sha('e'):s===sha('c')?sha('e'):sha('f')}]};}
  if(path==='/actions/runs/'+self?.id)return self;
  if(path==='/actions/runs/1')return {...run(1),head_sha:options.badJob?candidate:live};
  if(path==='/actions/jobs/1')return {id:1,run_id:1,run_attempt:1,head_sha:live,name:'publish',status:'completed',conclusion:'success',steps:[{name:'Deploy the verified snapshot',status:'completed',conclusion:'success',started_at:d.find(x=>x.sha===live)?.created_at??old,completed_at:d.find(x=>x.sha===live)?.created_at??old}]};
  if(path.includes('/runs?')){
   const query=new URLSearchParams(path.split('?')[1]);
   if(query.has('created')){passes++;return options.incomplete?{total_count:100,workflow_runs:recent}:list(options.change&&passes>1?[...recent,run(9,'completed',soon)]:recent);}
   const state=query.get('status');
   return list([self,other].filter(r=>r?.status===state));
  }
  if(path==='/deployments?environment=github-pages&per_page=100&page=1')return d;
  if(path.includes('/statuses?')){
   const x=d.find(row=>path.includes('/deployments/'+row.id+'/'));
   return options.statuses?.(x,passes)??[status(x)];
  }
  throw Error('unexpected-path:'+path);
 };
 const args={candidate,now,readApi:get,readMarker:async()=>{markers.push(1);return options.markerChange&&markers.length>1?sha('e'):live;},...(self?{runId:self.id,runAttempt:self.run_attempt,event:self.event}:{})};
 return {args,requests};
}
test('read-only rehearsal cannot produce publish-ready; publisher checks exact current run',async()=>{
 const f=fixture();assert.equal((await readReleaseGate(f.args)).decision,'ready-preview');
 const s=fixture({self:run(100,'in_progress',soon,'schedule')});const result=await readReleaseGate(s.args);
 assert.equal(result.decision,'ready');assert.equal(result.currentRunId,100);assert.equal(result.currentRunAttempt,1);assert.equal(result.previous.sha,live);
});
test('identical live docs are skipped and source advancement is skipped before history hydration',async()=>{
 for(const [options,reason] of [[{sameDocs:true},'public-files-unchanged'],[{main:sha('c')},'main-advanced']]){
  const f=fixture(options);assert.equal((await readReleaseGate(f.args)).reason,reason);assert.ok(!f.requests.some(x=>x.includes('/deployments')));
 }
});
test('recent manual accepted request or recent previous deployment blocks rolling hour',async()=>{
 for(const opt of [{recent:[run(2,'completed',soon)]},{deployments:[deploy(5,soon)]}]){
  const f=fixture(opt);const r=await readReleaseGate(f.args);assert.equal(r.reason,'rolling-hour');assert.equal(r.eligibleAt,'2026-12-24T04:10:00.000Z');
 }
});
test('competing publisher held and invalid current publisher never authorized',async()=>{
 const f=fixture({other:run(2,'queued',soon)});assert.equal((await readReleaseGate(f.args)).reason,'other-publisher-active');
 const bad=fixture({self:run(5,'queued',soon,'schedule')});assert.equal((await readReleaseGate(bad.args)).reason,'current-publisher-unverified');
});
test('failed recent deployment cannot reset evidence and consumes slot; previous success must match live',async()=>{
 const ds=[deploy(2,soon,candidate),deploy(1)];
 const f=fixture({deployments:ds,statuses:r=>[status(r,1,r.id===2?'failure':'success')]});
 assert.equal((await readReleaseGate(f.args)).reason,'rolling-hour');
 const bad=fixture({deployments:[deploy(1,old,candidate)]});assert.equal((await readReleaseGate(bad.args)).reason,'prior-publisher-job-unverified');
});
test('unfinished deployment blocks and missing/excessive result sizes fail closed',async()=>{
 const a=fixture({statuses:r=>[status(r,1,'in_progress')]});assert.equal((await readReleaseGate(a.args)).reason,'previous-deployment-unsettled');
 const b=fixture({incomplete:true});assert.equal((await readReleaseGate(b.args)).reason,'run-list-incomplete');
 const c=fixture({statuses:()=>[]});assert.equal((await readReleaseGate(c.args)).reason,'status-history-incomplete');
});
test('changed history, status or live marker between observations never authorizes',async()=>{
 const cases=[[{change:true},'history-changed'],[{markerChange:true},'source-or-marker-changed'],[{statuses:(r,n)=>n===1?[status(r,1)]:[status(r,2),status(r,1)]},'deployment-status-changed']];
 for(const [opt,reason] of cases){const f=fixture(opt);assert.equal((await readReleaseGate(f.args)).reason,reason);}
});
test('deployment records must refer to exact repository and correct environment',async()=>{
 const d=deploy(1);d.repository_url='https://api.github.com/repos/other/repo';
 assert.equal((await readReleaseGate(fixture({deployments:[d]}).args)).reason,'deployments-unverified');
});

test('the last successful deployment must be bound to the exact previous publisher run and job',async()=>{const f=fixture({badJob:true});assert.equal((await readReleaseGate(f.args)).reason,'prior-publisher-job-unverified');});

test("a different publisher attempt cannot be silently approved",async()=>{const f=fixture({self:run(5,"in_progress",soon,"schedule")});assert.equal((await readReleaseGate({...f.args,runAttempt:2})).reason,"current-publisher-unverified");});

test('frequent scheduled eligibility checks do not consume deployment slots or weaken the actual rolling-hour guard',async()=>{
 const self=run(100,'in_progress','2026-12-24T03:47:00Z','schedule');
 const recent=[self,run(99,'completed','2026-12-24T03:32:00Z','schedule'),run(98,'completed','2026-12-24T03:17:00Z','schedule')];
 const ready=fixture({self,recent});
 assert.equal((await readReleaseGate(ready.args)).decision,'ready');
 const lastDeployment=deploy(1,'2026-12-24T03:17:00Z');
 const held=fixture({self,recent,deployments:[lastDeployment]});
 const result=await readReleaseGate(held.args);
 assert.equal(result.reason,'rolling-hour');
 assert.equal(result.eligibleAt,'2026-12-24T04:17:00.000Z');
 const next=run(101,'in_progress','2026-12-24T04:17:00Z','schedule');
 const after=fixture({self:next,recent:[next],deployments:[lastDeployment]});
 assert.equal((await readReleaseGate({...after.args,now:'2026-12-24T04:17:00Z'})).decision,'ready');
 const queued=fixture({self,recent,other:run(102,'queued','2026-12-24T03:47:00Z','schedule')});
 assert.equal((await readReleaseGate(queued.args)).reason,'other-publisher-active');
});

test('render completion eligibility is serialized and does not weaken actual deployment spacing',async()=>{
 const self=run(100,'in_progress','2026-12-24T03:47:00Z','workflow_run');
 const recent=[self,run(99,'completed','2026-12-24T03:32:00Z','schedule'),run(98,'completed','2026-12-24T03:17:00Z','workflow_run')];
 assert.equal((await readReleaseGate(fixture({self,recent}).args)).decision,'ready');
 const deployment=deploy(1,'2026-12-24T03:17:00Z');
 assert.equal((await readReleaseGate(fixture({self,recent,deployments:[deployment]}).args)).reason,'rolling-hour');
 assert.equal((await readReleaseGate(fixture({self,recent,other:run(102,'queued','2026-12-24T03:48:00Z','workflow_run')}).args)).reason,'other-publisher-active');
 assert.equal((await readReleaseGate(fixture({self,recent,main:sha('c')}).args)).reason,'main-advanced');
});
