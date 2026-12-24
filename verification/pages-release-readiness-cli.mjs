import {hostedReleaseGate} from './pages-release-readiness.mjs';
const result=await hostedReleaseGate({candidate:process.env.GITHUB_SHA,repositoryName:process.env.GITHUB_REPOSITORY,apiUrl:process.env.GITHUB_API_URL,token:process.env.GITHUB_TOKEN});
console.log(JSON.stringify({...result,mode:'read-only',willDeploy:false}));
if(result.decision!=='ready-preview')process.exitCode=1;
