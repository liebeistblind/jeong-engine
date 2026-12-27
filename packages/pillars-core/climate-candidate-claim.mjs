// Internal: candidate-bound evidence verification, independent of display grouping.
const PROFILE='jeong-climate-vector-beta@1';
function physicalEvidence(v){
 if(v?.profile!==PROFILE||v?.status!=='modeled'||!v.result||!v.baseline?.vector||v.contributions?.length!==8)return null;
 const rows=[...v.contributions,v.baseline];
 const asEvidence=rows.map(w=>({id:w.id,sign:w.sign,status:w.status,T:w.vector?.T??null,M:w.vector?.M??null}));
 if(new Set(asEvidence.map(x=>x.id)).size!==9||asEvidence.some(x=>x.status!=='checked'||!x.sign||x.T===null||x.M===null))return null;
 return asEvidence.sort((a,b)=>a.id.localeCompare(b.id));
}
function sameEvidence(a,b){
 if(!Array.isArray(a)||a.length!==b.length)return false;
 const x=[...a].sort((a,b)=>a?.id?.localeCompare(b?.id??'')??0);
 return b.every((e,i)=>['id','sign','status','T','M'].every(k=>x[i]?.[k]===e[k]));
}
function normalizedCandidates(candidates){
 if(!Array.isArray(candidates)||!candidates.length)return null;
 const map=new Map();
 for(const c of candidates){
  const v=c.vector,r=v?.result,e=physicalEvidence(v);
  if(typeof c.signature!=='string'||map.has(c.signature)||!e||!Number.isInteger(r.T)||!Number.isInteger(r.M)||r.distance!==Math.abs(r.T)+Math.abs(r.M))return null;
  map.set(c.signature,{r,e});
 }
 return map;
}
export function candidateVectorClaim(candidate){
 const evidence=physicalEvidence(candidate.vector);if(!evidence)return null;
 const {T,M,distance}=candidate.vector.result;
 return {predicate:'vector',scope:'candidate',profile:PROFILE,candidate:candidate.signature,T,M,distance,evidence};
}
export function verifyClimateClaim(candidates,claim){
 const map=normalizedCandidates(candidates);
 if(!map||claim?.profile!==PROFILE)return false;
 if(claim.scope==='candidate'&&claim.predicate==='vector'){
  const item=map.get(claim.candidate);return !!item&&claim.T===item.r.T&&claim.M===item.r.M&&claim.distance===item.r.distance&&sameEvidence(claim.evidence,item.e);
 }
 if(claim.scope==='all'&&['vector','distance'].includes(claim.predicate)){
  if(!Array.isArray(claim.candidates)||claim.candidates.length!==map.size||new Set(claim.candidates).size!==map.size||claim.candidates.some(c=>!map.has(c)))return false;
  return [...map.values()].every(({r})=>r.distance===claim.distance&&(claim.predicate==='distance'||r.T===claim.T&&r.M===claim.M));
 }
 return false;
}
