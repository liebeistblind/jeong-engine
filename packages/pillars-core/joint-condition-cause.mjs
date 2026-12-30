import {readRecordedMinuteRelationshipBranchSummary} from './recorded-minute-relationship-branch.mjs';
const ST=['supported','excluded','unresolved'],meta={countsAreProbabilities:false,actualEventEffect:'not-established',selectedBirthSecond:null,rank:null};
const withheld=reason=>({status:'withheld',reason,...meta});
const validKey=k=>typeof k==='string'&&k.length>0;
/** Explicit condition-domain classification only. Caller-supplied rows are
 * not a verified calendar source; missing cells can never prove exclusion. */
export function classifyExplicitJointConditionDomain(expectedKeys,conditionCount,rows){
 if(!Array.isArray(expectedKeys)||!expectedKeys.length||Array.from(expectedKeys).some(k=>!validKey(k))||new Set(expectedKeys).size!==expectedKeys.length||!Number.isSafeInteger(conditionCount)||conditionCount<1||conditionCount>6||!Array.isArray(rows))return withheld('valid-explicit-condition-domain-required');
 const allowed=new Set(expectedKeys),byKey=new Map();
 for(const r of rows){
  if(!r||!allowed.has(r.key)||byKey.has(r.key)||!Array.isArray(r.individual)||r.individual.length!==conditionCount||Array.from(r.individual).some(s=>!ST.includes(s))||!ST.includes(r.joint))return withheld('invalid-or-duplicate-condition-cell');
  if(r.joint==='supported'&&!r.individual.every(s=>s==='supported')||r.individual.includes('excluded')&&r.joint!=='excluded')return withheld('inconsistent-joint-cell');
  byKey.set(r.key,r);
 }
 const exact=expectedKeys.map(k=>byKey.get(k)??{key:k,individual:Array(conditionCount).fill('unresolved'),joint:'unresolved'}),supported=exact.filter(r=>r.joint==='supported').map(r=>r.key),possibly=exact.filter(r=>r.joint!=='excluded').map(r=>r.key);
 const individually=Array.from({length:conditionCount},(_,i)=>exact.filter(r=>r.individual[i]==='supported').map(r=>r.key));
 const common=exact.filter(r=>r.individual.every(s=>s==='supported')).map(r=>r.key);
 const unresolved=exact.filter(r=>r.joint==='unresolved'||r.individual.includes('unresolved')).map(r=>r.key);
 const complete=rows.length===expectedKeys.length&&unresolved.length===0;
 const cause=supported.length?'shared-witness':!complete?'coverage-unresolved':common.length?'same-candidate-no-joint-witness':individually.every(x=>x.length)?'different-candidate-bases':'individual-condition-excluded';
 return structuredClone({status:'classified-explicit-condition-domain',...meta,source:'caller-provided-explicit-domain',state:supported.length?'supported':complete?'excluded':'unresolved',cause,completeCoverage:complete,expectedCount:expectedKeys.length,checkedCount:rows.length,individualSupportedKeys:individually,commonIndividualKeys:common,jointSupportedKeys:supported,jointPossibleKeys:possibly,unresolvedKeys:unresolved});
}
const pairKey=(a,b)=>JSON.stringify([a,b]);
function slots(id){return typeof id==='string'?id.split('/').slice(1).map(x=>x.split(':')[0]):[];}
function competingSlots(individual){const found=[];for(let i=0;i<individual.length;i++)for(let j=i+1;j<individual.length;j++){
 const a=individual[i].matchedId,b=individual[j].matchedId;if(!a||!b||a===b)continue;
 for(const s of slots(a).filter(s=>slots(b).includes(s)))found.push({slot:s,conditionIndices:[i,j],matchedIds:[a,b]});
}return found;}
export function explainRecordedMinuteRelationshipJoint(result){
 const r=readRecordedMinuteRelationshipBranchSummary(result);if(r.status!=='checked-recorded-minute-relationship-branch-summary')return withheld(r.reason);
 try{
  const expected=[...new Set(r.coverage.rectangles.map(x=>pairKey(x.a.signature,x.b.signature)))],rows=r.rows.map(x=>({key:pairKey(x.a,x.b),individual:x.individual.map(i=>i.count!=='0'?'supported':'excluded'),joint:x.joint?'supported':'excluded'}));
  if(expected.length!==r.coverage.pairCount||rows.length!==expected.length)return withheld('incomplete-canonical-pair-domain');
  const c=classifyExplicitJointConditionDomain(expected,r.questions.length,rows);if(c.status!=='classified-explicit-condition-domain'||!c.completeCoverage)return withheld('incomplete-canonical-pair-proof');
  const witnesses=r.rows.filter(x=>c.commonIndividualKeys.includes(pairKey(x.a,x.b))).map(x=>({a:x.a,b:x.b,individual:x.individual.map(i=>({matchedId:i.matchedId,count:i.count})),jointCount:x.jointCount,optimalAllocationCount:x.optimalAllocationCount,competingSlots:x.joint?[]:competingSlots(x.individual)}));
  const cause=c.cause==='same-candidate-no-joint-witness'?'no-shared-physical-allocation':c.cause;
  return structuredClone({...c,status:'checked-recorded-minute-relationship-joint-cause',source:'canonical-recorded-minute-relationship-branch',cause,scope:r.scope,questions:r.questions,sharedCandidateWitnesses:witnesses,individualConditionedA:r.individualCoverage.map(x=>x.coverage.conditionedA),individualConditionedB:r.individualCoverage.map(x=>x.coverage.conditionedB),selectedBirthSecondA:null,selectedBirthSecondB:null,temperatureAltered:false});
 }catch{return withheld('canonical-pair-cause-required');}
}
