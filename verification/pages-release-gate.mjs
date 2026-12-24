// Read-only release prerequisite. No publish or dispatch operation is present.
const repo='liebeistblind/jeong-engine', publisher=452854471;
const marker='https://liebeistblind.github.io/jeong-engine/site-commit.txt';
const site='https://liebeistblind.github.io/jeong-engine/';
const hour=3600000;
const sha=x=>typeof x==='string'&&/^[a-f0-9]{40}$/u.test(x);
const id=x=>Number.isSafeInteger(x)&&x>0;
const date=x=>typeof x==='string'&&/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d{1,3})?Z$/u.test(x)?Date.parse(x):NaN;
const states=['in_progress','queued','waiting','pending','requested'];
const terminal=['success','failure','error','inactive'];
const decision=(state,reason,extra={})=>({decision:state,reason,...extra});
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function require(ok,message){if(!ok)throw Error(message);}
const recordTime=(s,now)=>{
 const a=date(s.created_at),b=date(s.updated_at);
 require(Number.isFinite(a)&&Number.isFinite(b)&&a<=b&&b<=now,'invalid-time');
 return b;
};
const fingerprint=r=>[r.id,r.run_attempt,r.workflow_id,r.repository?.id,r.event,r.head_branch,r.head_sha,r.status,r.conclusion,r.created_at,r.updated_at];
const deployFingerprint=r=>[r.id,r.sha,r.environment,r.created_at,r.updated_at];

/** The caller supplies only GET operations and exact authenticated workflow
 * evidence. A preview cannot authorize publishing; the publisher must supply
 * its own current run identity and serialize under its single concurrency group. */
export async function readReleaseGate({candidate,runId=null,runAttempt=null,event=null,now=new Date().toISOString(),readApi,readMarker}={}){
 const time=date(now),preview=runId===null;
 if(!sha(candidate)||!Number.isFinite(time)||typeof readApi!=='function'||typeof readMarker!=='function'||
  (!preview&&(!id(runId)||!id(runAttempt)||!['workflow_dispatch','schedule','workflow_run'].includes(event))))return decision('blocked','invalid-context');
 try{
  const [repository,workflow,ref,raw]=await Promise.all([readApi(''),readApi('/actions/workflows/'+publisher),readApi('/git/ref/heads/main'),readMarker()]);
  require(repository?.full_name===repo&&id(repository.id),'wrong-repository');
  require(workflow?.id===publisher&&workflow.state==='active'&&workflow.path==='.github/workflows/publish-pages.yml','wrong-publisher');
  const live=typeof raw==='string'?raw.trim():null;
  require(ref?.ref==='refs/heads/main'&&ref.object?.type==='commit'&&sha(ref.object.sha)&&sha(live),'invalid-marker-or-ref');
  if(ref.object.sha!==candidate)return decision('skip','main-advanced');
  if(candidate===live)return decision('skip','already-live');
  const docsAt=async commit=>{
   const c=await readApi('/git/commits/'+commit);
   require(c?.sha===commit&&sha(c.tree?.sha),'invalid-commit');
   const tree=await readApi('/git/trees/'+c.tree.sha);
   require(tree?.sha===c.tree.sha&&tree.truncated===false&&Array.isArray(tree.tree),'invalid-tree');
   const docs=tree.tree.filter(x=>x.path==='docs'&&x.type==='tree'&&x.mode==='040000');
   require(docs.length===1&&sha(docs[0].sha),'invalid-docs-tree');return docs[0].sha;
  };
  const [candidateDocs,liveDocs]=await Promise.all([docsAt(candidate),docsAt(live)]);
  if(candidateDocs===liveDocs)return decision('skip','public-files-unchanged');

  const runMatches=r=>r&&id(r.id)&&id(r.run_attempt)&&r.workflow_id===publisher&&r.repository?.id===repository.id&&
   r.head_repository?.id===repository.id&&r.head_branch==='main'&&sha(r.head_sha)&&['schedule','workflow_dispatch','workflow_run'].includes(r.event);
  if(!preview){
   const own=await readApi('/actions/runs/'+runId);
   require(runMatches(own)&&own.id===runId&&own.run_attempt===runAttempt&&own.event===event&&own.head_sha===candidate&&own.status==='in_progress','current-publisher-unverified');
  }
  const listPath='/actions/workflows/'+publisher+'/runs?per_page=100&';
  const since=new Date(time-hour).toISOString();
  // Bounded one-page queries with explicit total counts; refuse truncation.
  const listRuns=async suffix=>{
   const v=await readApi(listPath+suffix);
   require(Number.isSafeInteger(v?.total_count)&&v.total_count>=0&&v.total_count<100&&Array.isArray(v.workflow_runs)&&
    v.workflow_runs.length===v.total_count&&v.workflow_runs.every(runMatches)&&new Set(v.workflow_runs.map(r=>r.id)).size===v.total_count,'run-list-incomplete');
   return v.workflow_runs;
  };
  const pass=async()=>{
   const recent=await listRuns('created='+encodeURIComponent('>='+since));
   require(recent.every(r=>date(r.created_at)>=time-hour),'recent-filter-inconsistent');
   const active=await Promise.all(states.map(async k=>{
    const rows=await listRuns('status='+k);require(rows.every(r=>r.status===k),'active-filter-inconsistent');return rows;
   }));
   const deploys=await readApi('/deployments?environment=github-pages&per_page=100&page=1');
   require(Array.isArray(deploys)&&deploys.length>0&&deploys.length<=100&&new Set(deploys.map(r=>r.id)).size===deploys.length&&
    deploys.every(r=>id(r.id)&&sha(r.sha)&&r.environment==='github-pages'&&r.repository_url==='https://api.github.com/repos/'+repo),'deployments-unverified');
   let prev=Infinity;
   for(const r of deploys){recordTime(r,time);const created=date(r.created_at);require(created<=prev,'deployment-order-unverified');prev=created;}
   return {recent,active:active.flat(),deploys};
  };
  const first=await pass();
  if(first.active.some(r=>r.id!==runId))return decision('skip','other-publisher-active');
  if(!preview)require(first.active.some(r=>r.id===runId),'current-publisher-not-listed');
  let latest=0;
  for(const r of first.recent){
   recordTime(r,time);
   if(r.id!==runId&&r.event==='workflow_dispatch')latest=Math.max(latest,date(r.created_at));
  }
  // Read statuses from most recent deployment until the last actually
  // successful publication is proven. Prior completed publications precede
  // it under the shared serialized publisher; ambiguous/in-flight entries
  // or a truncated response cannot prove a safe subsequent publication.
  let success=null,checked=0;
  const statusesOf=async r=>{
   const q=await readApi('/deployments/'+r.id+'/statuses?per_page=100&page=1');
   require(Array.isArray(q)&&q.length>0&&q.length<100&&new Set(q.map(s=>s.id)).size===q.length,'status-history-incomplete');
   let prior=Infinity;
   for(const s of q){
    require(id(s.id)&&s.deployment_url==='https://api.github.com/repos/'+repo+'/deployments/'+r.id&&
     [...terminal,...states,'inactive'].includes(s.state),'status-unverified');
    const updated=recordTime(s,time);latest=Math.max(latest,updated);
    require(date(s.created_at)<=prior&&date(s.created_at)>=date(r.created_at),'status-order-unverified');prior=date(s.created_at);
   }
   return q;
  };
  const witness=[];
  const statusFingerprint=s=>[s.id,s.state,s.created_at,s.updated_at,s.environment_url,s.deployment_url,s.log_url];
  for(const r of first.deploys){
   if(++checked>20)return decision('blocked','latest-success-not-found');
   latest=Math.max(latest,recordTime(r,time));
   const q=await statusesOf(r);witness.push([r,q.map(statusFingerprint)]);
   if(!terminal.includes(q[0].state))return decision('blocked','previous-deployment-unsettled');
   const published=q.find(s=>s.state==='success'&&s.environment_url===site);
   if(published){
    // A success on the right environment is meaningful only if it is
    // corroborated by the site's independently fetched commit marker.
    const jobRef=typeof published.log_url==='string'&&published.log_url.match(/^https:\/\/github\.com\/liebeistblind\/jeong-engine\/actions\/runs\/(\d+)\/job\/(\d+)$/u);
    require(jobRef&&id(Number(jobRef[1]))&&id(Number(jobRef[2])),'deployment-job-reference-unverified');
    const [priorRun,priorJob]=await Promise.all([readApi('/actions/runs/'+jobRef[1]),readApi('/actions/jobs/'+jobRef[2])]);
    require(runMatches(priorRun)&&priorRun.id===Number(jobRef[1])&&priorRun.head_sha===r.sha&&priorRun.status==='completed'&&
     priorJob?.id===Number(jobRef[2])&&priorJob.run_id===priorRun.id&&priorJob.run_attempt===priorRun.run_attempt&&
     priorJob.head_sha===r.sha&&priorJob.name==='publish'&&priorJob.status==='completed'&&priorJob.conclusion==='success','prior-publisher-job-unverified');
    const steps=priorJob.steps?.filter?.(step=>step.name==='Deploy the verified snapshot');
    require(steps?.length===1&&steps[0].status==='completed'&&steps[0].conclusion==='success','prior-deploy-step-unverified');
    const start=date(steps[0].started_at),end=date(steps[0].completed_at);
    require(Number.isFinite(start)&&Number.isFinite(end)&&date(r.created_at)<=start&&start<=end&&end<=date(published.created_at),'prior-deploy-time-unverified');
    latest=Math.max(latest,end);
    success={sha:r.sha,deploymentId:r.id,at:published.created_at,runId:priorRun.id,jobId:priorJob.id};
    break;
   }
  }
  require(success?.sha===live,'live-marker-deployment-disagreement');
  const second=await pass();
  const f=x=>[x.recent.map(fingerprint),x.active.map(fingerprint),x.deploys.map(deployFingerprint)];
  require(eq(f(first),f(second)),'history-changed');
  for(const [r,previous] of witness)require(eq(previous,(await statusesOf(r)).map(statusFingerprint)),'deployment-status-changed');
  const [recheckedRef,recheckedMarker]=await Promise.all([readApi('/git/ref/heads/main'),readMarker()]);
  require(recheckedRef?.ref===ref.ref&&recheckedRef.object?.sha===candidate&&typeof recheckedMarker==='string'&&recheckedMarker.trim()===live,'source-or-marker-changed');
  const eligibleAt=new Date(latest+hour).toISOString();
  if(time<latest+hour)return decision('skip','rolling-hour',{eligibleAt,previous:success});
  return decision(preview?'ready-preview':'ready','checked',{eligibleAt,previous:success,candidate,currentRunId:runId,currentRunAttempt:runAttempt});
 }catch(e){return decision('blocked',e?.message||'evidence-unavailable');}
}
