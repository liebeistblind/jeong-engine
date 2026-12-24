// Publication gate adapter. It performs only GET reads and reports a
// boolean for the existing GitHub Pages workflow; it does not publish.
import {appendFileSync,readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {hostedReleaseGate} from './pages-release-readiness.mjs';

// A completion event is a wake signal, never the browser proof itself.
// The exact repository's successful push/render job is checked independently
// by pages-render-proof.mjs before any staging or publication.
export function validPublisherTrigger({event,candidate,repositoryName,payload}={}){
 if(event==='schedule'||event==='workflow_dispatch')return true;
 if(event!=='workflow_run'||repositoryName!=='liebeistblind/jeong-engine'||!/^[a-f0-9]{40}$/u.test(candidate??''))return false;
 const run=payload?.workflow_run,repo=payload?.repository,wf=payload?.workflow;
 return payload?.action==='completed'&&repo?.full_name===repositoryName&&Number.isSafeInteger(repo?.id)&&repo.id>0&&
  wf?.name==='Verify rendered Pages candidate'&&wf?.path==='.github/workflows/check-pages-candidate.yml'&&Number.isSafeInteger(wf?.id)&&wf.id>0&&
  run?.workflow_id===wf.id&&Number.isSafeInteger(run?.id)&&run.id>0&&Number.isSafeInteger(run?.run_attempt)&&run.run_attempt>0&&
  run?.name===wf.name&&run?.event==='push'&&run?.status==='completed'&&run?.conclusion==='success'&&run?.head_branch==='main'&&run?.head_sha===candidate&&
  run?.repository?.id===repo.id&&run?.head_repository?.id===repo.id&&run?.repository?.full_name===repositoryName&&run?.head_repository?.full_name===repositoryName;
}
export function publishGateOutput(result,{candidate,runId,runAttempt,event}={}){
 const valid=Number.isSafeInteger(runId)&&runId>0&&Number.isSafeInteger(runAttempt)&&runAttempt>0&&/^[a-f0-9]{40}$/u.test(candidate??'')&&
  ['workflow_dispatch','schedule','workflow_run'].includes(event);
 const ready=valid&&result?.decision==='ready'&&result.reason==='checked'&&
  result.candidate===candidate&&result.currentRunId===runId&&result.currentRunAttempt===runAttempt;
 return {eligible:ready,blocked:!ready&&(!valid||result?.decision!=='skip')};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const candidate=process.env.GITHUB_SHA,runId=Number(process.env.GITHUB_RUN_ID),runAttempt=Number(process.env.GITHUB_RUN_ATTEMPT),event=process.env.GITHUB_EVENT_NAME;
 let payload;
 if(event==='workflow_run'){try{payload=JSON.parse(readFileSync(process.env.GITHUB_EVENT_PATH,'utf8'));}catch{/* fail closed */}}
 const trigger=validPublisherTrigger({event,candidate,repositoryName:process.env.GITHUB_REPOSITORY,payload});
 const result=trigger?await hostedReleaseGate({candidate,runId,runAttempt,event,repositoryName:process.env.GITHUB_REPOSITORY,
  apiUrl:process.env.GITHUB_API_URL,token:process.env.GITHUB_TOKEN}):{decision:'blocked',reason:'publisher-trigger-unverified'};
 const output=publishGateOutput(result,{candidate,runId,runAttempt,event});
 if(!process.env.GITHUB_OUTPUT)throw Error('Missing workflow output');
 appendFileSync(process.env.GITHUB_OUTPUT,'eligible='+output.eligible+'\n');
 console.log(JSON.stringify({...result,eligible:output.eligible}));
 if(output.blocked)process.exitCode=1;
}
