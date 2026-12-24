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
