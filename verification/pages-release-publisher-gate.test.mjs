import test from 'node:test';import assert from 'node:assert/strict';
import {publishGateOutput} from './pages-release-publisher-gate.mjs';
const candidate='a'.repeat(40),runId=15,runAttempt=2,event='schedule';
const context={candidate,runId,runAttempt,event};
test('only a positively checked exact publisher run receives an eligible flag',()=>{
 const ready={candidate,currentRunId:runId,currentRunAttempt:runAttempt,decision:'ready',reason:'checked'};
 assert.deepEqual(publishGateOutput(ready,context),{eligible:true,blocked:false});
 for(const change of [{candidate:'b'.repeat(40)},{currentRunId:16},{currentRunAttempt:3},{decision:'ready-preview'},{reason:'other'}])
  assert.deepEqual(publishGateOutput({...ready,...change},context),{eligible:false,blocked:true});
 assert.deepEqual(publishGateOutput(ready,{...context,event:'push'}),{eligible:false,blocked:true});
});
test('skip stays successful but non-publishable, denial and missing data fail closed',()=>{
 assert.deepEqual(publishGateOutput({decision:'skip',reason:'rolling-hour'},context),{eligible:false,blocked:false});
 for(const result of [{decision:'blocked'},{decision:'ready-preview'},undefined])
  assert.deepEqual(publishGateOutput(result,context),{eligible:false,blocked:true});
});

test('workflow completion needs exact local push identity; no fork, old head, PR, failed proof, or wrong workflow', async()=>{
 const {validPublisherTrigger}=await import('./pages-release-publisher-gate.mjs');
 const repositoryName='liebeistblind/jeong-engine',repo={id:11,full_name:repositoryName},workflow={id:42,name:'Verify rendered Pages candidate',path:'.github/workflows/check-pages-candidate.yml'};
 const workflow_run={id:99,run_attempt:1,workflow_id:42,name:workflow.name,event:'push',status:'completed',conclusion:'success',head_branch:'main',head_sha:candidate,repository:repo,head_repository:repo};
 const payload={action:'completed',repository:repo,workflow,workflow_run};
 const args={event:'workflow_run',candidate,repositoryName,payload};
 assert.equal(validPublisherTrigger(args),true);
 for(const patch of [{head_sha:'f'.repeat(40)},{event:'pull_request'},{event:'workflow_dispatch'},{status:'in_progress'},{conclusion:'failure'},{head_branch:'other'},{name:'other'},{workflow_id:43},{run_attempt:0},{head_repository:{...repo,id:12}},{repository:{...repo,full_name:'other/fork'}}]){
  assert.equal(validPublisherTrigger({...args,payload:{...payload,workflow_run:{...workflow_run,...patch}}}),false);
 }
 for(const wrong of [{action:'requested'},{workflow:{...workflow,path:'.github/workflows/other.yml'}},{repository:{...repo,full_name:'other/repo'}}]){
  assert.equal(validPublisherTrigger({...args,payload:{...payload,...wrong}}),false);
 }
 assert.equal(validPublisherTrigger({...args,payload:null}),false);
 const exact={candidate,currentRunId:runId,currentRunAttempt:runAttempt,decision:'ready',reason:'checked'};
 assert.deepEqual(publishGateOutput(exact,{...context,event:'workflow_run'}),{eligible:true,blocked:false});
});
