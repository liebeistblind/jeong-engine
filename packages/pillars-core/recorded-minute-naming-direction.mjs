// A name occurrence is a symbolic sound/meaning hypothesis, never a physical
// birth-chart stem. Retain each possible phase and polarity on one exact
// natal chart, one strength weighting, and one entered birth-minute interval.
import {natalRecordedMinuteDomainFor,STRENGTH_MODELS} from './index.mjs';
import {prepareNamingDirectionMatrix} from './naming-direction-matrix.mjs';
import {summarizeRecordedMinuteWeightProfiles} from './recorded-minute-profile-coverage.mjs';
const meta={selectedBirthSecond:null,countsAreProbabilities:false,namePhasesArePhysicalStems:false,polaritySelected:false,actualNameEffect:'not-established',actualUsefulGod:'not-established',rankingAltered:false,profileAggregation:'none'};
const fail=reason=>({status:'withheld',reason,...meta}),trusted=new WeakMap();
const states=['supported','excluded','unresolved'];
export function prepareRecordedMinuteNamingDirection(birth,parts){
 const domain=natalRecordedMinuteDomainFor(birth);
 if(domain.status!=='checked-recorded-minute-domain')return fail('checked-recorded-minute-required');
 const model=prepareNamingDirectionMatrix(birth,parts,{basis:'recorded-minute'});
 if(model.status!=='prepared-naming-direction-matrix')return fail(model.reason);
 const signatures=[...new Set(domain.rows.map(r=>r.signature))],profiles=STRENGTH_MODELS.map(x=>x.id);
 if(model.candidateCount!==signatures.length||model.profileCount!==profiles.length)return fail('exact-chart-and-weight-domain-required');
 const rowsOk=r=>r?.status==='compared-naming-direction-matrix'&&r.rows.length===signatures.length*profiles.length&&r.rows.every(x=>signatures.includes(x.signature)&&profiles.includes(x.profile)&&states.includes(x.status));
 const coverageFor=r=>summarizeRecordedMinuteWeightProfiles(domain,r.rows.map(x=>({signature:x.signature,profile:x.profile,state:x.status})),profiles);
 return Object.freeze({status:'prepared-recorded-minute-naming-direction',candidateCount:signatures.length,profileCount:profiles.length,...meta,occurrences:()=>model.occurrences(),
  query(conditions){
   const joint=model.query(conditions);if(!rowsOk(joint))return fail(joint.reason??'complete-chart-and-weight-cells-required');
   const coverage=coverageFor(joint);if(coverage.status!=='checked-fixed-weight-minute-coverage')return fail(coverage.reason);
   const individual=[];
   for(const condition of conditions){const r=model.query([condition]);if(!rowsOk(r))return fail('complete-individual-domain-required');const c=coverageFor(r);if(c.status!=='checked-fixed-weight-minute-coverage')return fail(c.reason);individual.push({condition,summary:r.summary,coverage:c});}
   const value={status:'checked-recorded-minute-naming-direction',...meta,conditions:joint.conditions,summary:joint.summary,coverage,individual,candidateCount:signatures.length,profileCount:profiles.length};
   const out=structuredClone(value);trusted.set(out,structuredClone({...value,rows:joint.rows,domain:domain.rows.map(({signature,startUtc,endExclusiveUtc,elapsedMs,startCauses})=>({signature,startUtc,endExclusiveUtc,elapsedMs,startCauses}))}));return out;
  }
 });
}
export function readRecordedMinuteNamingDirectionCell(result,request){
 const r=trusted.get(result);
 if(!r||!request||typeof request!=='object'||Array.isArray(request)||Object.keys(request).length!==3||!['signature','profile','state'].every(x=>Object.hasOwn(request,x)))return fail('canonical-exact-cell-required');
 const row=r.rows.find(x=>x.signature===request.signature&&x.profile===request.profile&&x.status===request.state);
 if(!row)return fail('canonical-exact-cell-required');
 const intervals=r.domain.filter(x=>x.signature===row.signature);if(!intervals.length)return fail('canonical-exact-intervals-required');
 return structuredClone({status:'checked-recorded-minute-naming-direction-cell',...meta,signature:row.signature,profile:row.profile,state:row.status,conditions:r.conditions,evidence:row.evidence,intervals,elapsedMs:intervals.reduce((n,x)=>n+x.elapsedMs,0)});
}
