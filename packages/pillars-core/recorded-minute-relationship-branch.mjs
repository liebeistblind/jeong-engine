import {natalRecordedMinuteDomainFor} from './index.mjs';
import {prepareRelationshipBranchAllocation} from './relationship-branch-allocation.mjs';
import {summarizeRecordedMinutePairCoverage} from './recorded-minute-pair-coverage.mjs';
const meta={selectedBirthSecondA:null,selectedBirthSecondB:null,countsAreProbabilities:false,actualRelationshipEffect:'not-established',temperatureAltered:false,axesAreIndependentBirthMinutes:true},reject=reason=>({status:'withheld',reason,...meta}),trusted=new WeakMap();
export function prepareRecordedMinuteRelationshipBranch(birthA,birthB){
 const a=natalRecordedMinuteDomainFor(birthA),b=natalRecordedMinuteDomainFor(birthB);
 if(a.status!=='checked-recorded-minute-domain'||b.status!=='checked-recorded-minute-domain')return reject('two-checked-entered-minutes-required');
 const model=prepareRelationshipBranchAllocation(birthA,birthB,{basisA:'recorded-minute',basisB:'recorded-minute'});
 if(model.status!=='prepared-relationship-branch-allocation')return reject('checked-paired-model-required');
 const pair=model.coverage(),sa=[...new Set(a.rows.map(x=>x.signature))],sb=[...new Set(b.rows.map(x=>x.signature))];
 if(pair.coverageA!==sa.length||pair.coverageB!==sb.length||pair.candidatePairs!==sa.length*sb.length)return reject('same-pair-domain-required');
 return Object.freeze({status:'prepared-recorded-minute-relationship-branch',...meta,candidateCountA:sa.length,candidateCountB:sb.length,pairCount:pair.candidatePairs,
  catalog(scope){return model.catalog(scope);},
  query(questions,scope){
   const r=model.query(questions,scope);
   if(r.status!=='conditional-same-pair-branch-allocation')return reject('valid-paired-conditions-required');
   const c=summarizeRecordedMinutePairCoverage(a,b,r.rows.map(x=>({a:x.a,b:x.b,state:x.joint?'supported':'excluded'})));
   if(c.status!=='checked-recorded-minute-pair-coverage')return reject(c.reason);
   const individualCoverage=r.questions.map((question,i)=>({question,coverage:summarizeRecordedMinutePairCoverage(a,b,r.rows.map(x=>({a:x.a,b:x.b,state:x.individual[i].count!=='0'?'supported':'excluded'})))}));
   if(individualCoverage.some((x,i)=>x.coverage.status!=='checked-recorded-minute-pair-coverage'||x.coverage.pairCounts.supported!==r.individual[i]?.count))return reject('canonical-individual-pair-coverage-required');
   const value={status:'checked-recorded-minute-relationship-branch',...meta,scope:r.scope,questions:r.questions,individual:r.individual,individualCoverage,joint:r.joint,minimalConflict:r.minimalConflict,coverage:c,allocation:r};
   const out=structuredClone(value);trusted.set(out,structuredClone({...value,pairRows:r.rows}));return out;
  }
 });
}
// A selected exact pair is required for a canonical physical allocation witness.
export function readRecordedMinuteRelationshipPair(result,request={}){
 const r=trusted.get(result),row=r?.pairRows.find(x=>x.a===request.a&&x.b===request.b),state=row?.joint?'supported':'excluded';
 if(!row||state!==request.state)return reject('canonical-matching-pair-required');
 const rectangles=r.coverage.rectangles.filter(x=>x.a.signature===row.a&&x.b.signature===row.b&&x.state===state);
 if(!rectangles.length)return reject('canonical-pair-intervals-required');
 return structuredClone({status:'checked-recorded-minute-relationship-pair',...meta,a:row.a,b:row.b,state,rectangles,physicalEvidence:row});
}

// A whole query, not a presentation copy, is required for explaining why
// separately supported requests have no common retained chart or allocation.
export function readRecordedMinuteRelationshipBranchSummary(result){
 const r=trusted.get(result);if(!r)return reject('canonical-relationship-branch-query-required');
 const {allocation,coverage,individualCoverage,questions,scope,joint}=r;
 if(allocation?.rows.length!==coverage?.pairCount||individualCoverage.length!==questions.length)return reject('canonical-complete-pair-domain-required');
 return structuredClone({status:'checked-recorded-minute-relationship-branch-summary',...meta,scope,questions,joint,coverage,individualCoverage,rows:r.pairRows});
}
