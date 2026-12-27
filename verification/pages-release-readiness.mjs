import {readReleaseGate} from './pages-release-gate.mjs';
const repository='liebeistblind/jeong-engine';
const apiRoot='https://api.github.com';
const api=apiRoot+'/repos/'+repository;
const marker='https://liebeistblind.github.io/jeong-engine/site-commit.txt';
// A GET-only transient recovery within the same 90s gate budget. No retry
// for a status response (authorization, rate limiting, redirect, other HTTP)
// or an invalid payload. No eligibility is minted from a failed read.
const transientCodes=new Set(['ECONNRESET','ECONNREFUSED','EAI_AGAIN','ETIMEDOUT','EPIPE','UND_ERR_CONNECT_TIMEOUT','UND_ERR_HEADERS_TIMEOUT','UND_ERR_SOCKET']);
const safeReason=(e)=>transientCodes.has(e?.cause?.code)?e.cause.code:transientCodes.has(e?.code)?e.code:e?.name==='TimeoutError'?'timeout':'transport';
const retryable=(e)=>e?.name!=='AbortError'&&e?.name!=='TimeoutError'&&(transientCodes.has(e?.cause?.code)||transientCodes.has(e?.code));
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
/** Hosted GET-only adapter. Credentials are attached exclusively to GitHub's
 * exact repository API, never to the site marker or response-provided URLs. */
export async function hostedReleaseGate({candidate,runId=null,runAttempt=null,event=null,now=new Date().toISOString(),repositoryName,apiUrl,token,fetcher=fetch,waiter=wait}={}){
 if(repositoryName!==repository||apiUrl!==apiRoot||!token) return {decision:'blocked',reason:'runner-context-unverified'};
 const signal=AbortSignal.timeout(90000);
 async function get(url,options,scope,decode){
  for(let attempt=0;attempt<2;attempt++){
   let response,stage='read';
   try{
    response=await fetcher(url,{...options,signal});
   }catch(e){
    if(signal.aborted||!retryable(e)||attempt===1)throw Error(scope+'-read-'+safeReason(e));
    await waiter(350);
    if(signal.aborted)throw Error(scope+'-read-timeout');
    continue;
   }
   if(!response?.ok)throw Error(scope+'-http-'+(Number.isInteger(response?.status)?response.status:'unavailable'));
   stage='body';
   try{
    // Response headers alone do not establish a complete read. A known
    // broken body can be retried once using the identical GET and budget.
    return await response[decode]();
   }catch(e){
    if(signal.aborted||!retryable(e)||attempt===1){
     const reason=e?.name==='SyntaxError'?'invalid-payload':safeReason(e);
     throw Error(scope+'-'+stage+'-'+reason);
    }
    await waiter(350);
    if(signal.aborted)throw Error(scope+'-body-timeout');
   }
  }
  throw Error(scope+'-read-unavailable');
 }
 async function readApi(path){
  if(typeof path!=='string'||(path!==''&&!path.startsWith('/'))||path.startsWith('//'))throw Error('invalid-api-path');
  const url=new URL(api+path);
  if(url.origin!==apiRoot||!(url.pathname==='/repos/'+repository||url.pathname.startsWith('/repos/'+repository+'/'))||url.username||url.password||url.hash)throw Error('invalid-api-path');
  const scope=path===''?'repository':path.startsWith('/git/')?'git-metadata':path.startsWith('/deployments')?'deployment-history':'workflow-history';
  return get(url,{method:'GET',headers:{Accept:'application/vnd.github+json',Authorization:'Bearer '+token,'X-GitHub-Api-Version':'2022-11-28'},redirect:'error'},scope,'json');
 }
 async function readMarker(){
  const url=new URL(marker);url.searchParams.set('verify',String(Date.now()));
  return get(url,{method:'GET',headers:{'Cache-Control':'no-cache'},redirect:'error'},'public-marker','text');
 }
 return readReleaseGate({candidate,runId,runAttempt,event,now,readApi,readMarker});
}
