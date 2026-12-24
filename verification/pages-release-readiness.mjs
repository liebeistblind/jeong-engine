import {readReleaseGate} from './pages-release-gate.mjs';
const repository='liebeistblind/jeong-engine';
const apiRoot='https://api.github.com';
const api=apiRoot+'/repos/'+repository;
const marker='https://liebeistblind.github.io/jeong-engine/site-commit.txt';
/** Hosted GET-only adapter. Credentials are attached exclusively to GitHub's
 * exact repository API, never to the site marker or response-provided URLs. */
export async function hostedReleaseGate({candidate,runId=null,runAttempt=null,event=null,now=new Date().toISOString(),repositoryName,apiUrl,token,fetcher=fetch}={}){
 if(repositoryName!==repository||apiUrl!==apiRoot||!token) return {decision:'blocked',reason:'runner-context-unverified'};
 const signal=AbortSignal.timeout(90000);
 async function readApi(path){
  if(typeof path!=='string'||(path!==''&&!path.startsWith('/'))||path.startsWith('//'))throw Error('invalid-api-path');
  const url=new URL(api+path);
  if(url.origin!==apiRoot||!(url.pathname==='/repos/'+repository||url.pathname.startsWith('/repos/'+repository+'/'))||url.username||url.password||url.hash)throw Error('invalid-api-path');
  const response=await fetcher(url,{method:'GET',headers:{Accept:'application/vnd.github+json',Authorization:'Bearer '+token,'X-GitHub-Api-Version':'2022-11-28'},redirect:'error',signal});
  if(!response.ok)throw Error('GitHub read unavailable');
  return response.json();
 }
 async function readMarker(){
  const url=new URL(marker);url.searchParams.set('verify',String(Date.now()));
  const response=await fetcher(url,{method:'GET',headers:{'Cache-Control':'no-cache'},redirect:'error',signal});
  if(!response.ok)throw Error('site marker unavailable');
  return response.text();
 }
 return readReleaseGate({candidate,runId,runAttempt,event,now,readApi,readMarker});
}
