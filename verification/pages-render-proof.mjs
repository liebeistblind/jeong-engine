import {appendFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';

const workflowFile='check-pages-candidate.yml';
const candidatePath='.github/workflows/'+workflowFile;
const browserStep='Verify rendered pages and expanded results';
const positiveInt=x=>typeof x==='number'&&Number.isSafeInteger(x)&&x>0;
const isSuccess=x=>x?.status==='completed'&&x?.conclusion==='success';
const validSha=x=>typeof x==='string'&&/^[a-f0-9]{40}$/u.test(x);
const repositoryPath=x=>typeof x==='string'&&/^[a-z0-9_.-]+\/[a-z0-9_.-]+$/iu.test(x);

export async function findPagesRenderProof({repository,sha,request}){
 if(!repositoryPath(repository)||!validSha(sha)||typeof request!=='function')return null;
 const root='/repos/'+repository+'/actions';
 const workflow=await request(root+'/workflows/'+workflowFile);
 if(!positiveInt(workflow?.id)||workflow.path!==candidatePath||workflow.state!=='active')return null;
 const query=new URLSearchParams({branch:'main',event:'push',head_sha:sha,status:'success',per_page:'10'});
 const result=await request(root+'/workflows/'+workflowFile+'/runs?'+query);
 if(!Array.isArray(result?.workflow_runs))return null;
 for(const run of result.workflow_runs){
  if(!isSuccess(run)||run.workflow_id!==workflow.id||run.event!=='push'||run.head_branch!=='main'||run.head_sha!==sha||
   run.repository?.full_name!==repository||run.head_repository?.full_name!==repository||
   !positiveInt(run.id)||!positiveInt(run.run_attempt))continue;
  const details=await request(root+'/runs/'+run.id+'/attempts/'+run.run_attempt+'/jobs?per_page=100');
  if(details?.total_count!==1||!Array.isArray(details.jobs)||details.jobs.length!==1)continue;
  const job=details.jobs[0];
  if(!isSuccess(job)||job.name!=='render'||job.run_id!==run.id||job.run_attempt!==run.run_attempt||job.head_sha!==sha||!positiveInt(job.id))continue;
  const steps=job.steps?.filter?.(step=>step.name===browserStep);
  if(steps?.length!==1||!isSuccess(steps[0]))continue;
  return {runId:run.id,attempt:run.run_attempt,jobId:job.id,sha};
 }
 return null;
}

export async function lookupPagesRenderProof({apiRoot,repository,sha,token,fetcher=fetch}){
 if(!token||!repositoryPath(repository)||!validSha(sha))return null;
 try{
  const api=new URL(apiRoot);
  if(api.protocol!=='https:'||api.username||api.password||api.search||api.hash)return null;
  const base=api.href.replace(/\/$/u,'');
  // Metadata only. Do not follow redirects or trust any URI supplied by the API.
  const signal=AbortSignal.timeout(15000);
  const request=async endpoint=>{
   const response=await fetcher(base+endpoint,{
    redirect:'error',signal,headers:{
     Accept:'application/vnd.github+json',Authorization:'Bearer '+token,
     'X-GitHub-Api-Version':'2022-11-28',
    },
   });
   if(!response.ok)throw Error('Action metadata unavailable.');
   return response.json();
  };
  return await findPagesRenderProof({repository,sha,request});
 }catch{return null;}
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const proof=await lookupPagesRenderProof({
  apiRoot:process.env.GITHUB_API_URL,repository:process.env.GITHUB_REPOSITORY,
  sha:process.env.GITHUB_SHA,token:process.env.GH_TOKEN,
 });
 appendFileSync(process.env.GITHUB_OUTPUT,'reuse='+Boolean(proof)+'\n');
 console.log(proof?'Confirmed the exact browser run '+proof.runId+' (attempt '+proof.attempt+') for '+proof.sha+'.':
  'No matching successful browser run was verified. The full browser check will run.');
}
