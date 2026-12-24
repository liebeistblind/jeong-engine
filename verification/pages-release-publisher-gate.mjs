// Publication gate adapter. It performs only GET reads and reports a
// boolean for the existing GitHub Pages workflow; it does not publish.
import {appendFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {hostedReleaseGate} from './pages-release-readiness.mjs';

export function publishGateOutput(result,{candidate,runId,runAttempt,event}={}){
 const valid=Number.isSafeInteger(runId)&&runId>0&&Number.isSafeInteger(runAttempt)&&runAttempt>0&&/^[a-f0-9]{40}$/u.test(candidate??'')&&
  ['workflow_dispatch','schedule'].includes(event);
 const ready=valid&&result?.decision==='ready'&&result.reason==='checked'&&
  result.candidate===candidate&&result.currentRunId===runId&&result.currentRunAttempt===runAttempt;
 return {eligible:ready,blocked:!ready&&(!valid||result?.decision!=='skip')};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const candidate=process.env.GITHUB_SHA,runId=Number(process.env.GITHUB_RUN_ID),runAttempt=Number(process.env.GITHUB_RUN_ATTEMPT),event=process.env.GITHUB_EVENT_NAME;
 const result=await hostedReleaseGate({candidate,runId,runAttempt,event,repositoryName:process.env.GITHUB_REPOSITORY,
  apiUrl:process.env.GITHUB_API_URL,token:process.env.GITHUB_TOKEN});
 const output=publishGateOutput(result,{candidate,runId,runAttempt,event});
 if(!process.env.GITHUB_OUTPUT)throw Error('Missing workflow output');
 appendFileSync(process.env.GITHUB_OUTPUT,'eligible='+output.eligible+'\n');
 console.log(JSON.stringify({...result,eligible:output.eligible}));
 if(output.blocked)process.exitCode=1;
}
