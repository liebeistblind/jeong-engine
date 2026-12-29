import {natalRecordedMinuteDomainFor,STRENGTH_MODELS} from './index.mjs';
import {prepareRelationshipDirectionMatrix} from './relationship-direction-matrix.mjs';
import {summarizeRecordedMinutePairCoverage} from './recorded-minute-pair-coverage.mjs';
const meta={selectedBirthSecondA:null,selectedBirthSecondB:null,countsAreProbabilities:false,actualRelationshipEffect:'not-established',actualUsefulGod:'not-established',temperatureAltered:false,profileAggregation:'none',axesAreIndependentBirthMinutes:true},reject=reason=>({status:'withheld',reason,...meta}),trusted=new WeakMap();
const axisStates=['supports','opposes','neutral','checked-absent','not-directional','withheld'];
export function classifyRecordedMinuteDirectionStates(states){
 if(!Array.isArray(states)||!states.length||states.some(x=>!axisStates.includes(x)))return null;
 return states.some(x=>['opposes','neutral','checked-absent'].includes(x))?'excluded':states.every(x=>x==='supports')?'supported':'unresolved';
}
const classify=classifyRecordedMinuteDirectionStates;
export function prepareRecordedMinuteRelationshipDirection(birthA,birthB){
 const a=natalRecordedMinuteDomainFor(birthA),b=natalRecordedMinuteDomainFor(birthB);
 if(a.status!=='checked-recorded-minute-domain'||b.status!=='checked-recorded-minute-domain')return reject('two-checked-entered-minutes-required');
 const matrix=prepareRelationshipDirectionMatrix(birthA,birthB,{basisA:'recorded-minute',basisB:'recorded-minute'});
 if(matrix.status!=='prepared-relationship-direction-matrix')return reject(matrix.reason);
 const profiles=STRENGTH_MODELS.map(x=>x.id),sa=[...new Set(a.rows.map(x=>x.signature))],sb=[...new Set(b.rows.map(x=>x.signature))];
 if(matrix.coverageA!==sa.length||matrix.coverageB!==sb.length||matrix.profileCount!==profiles.length)return reject('same-pair-profile-domain-required');
 return Object.freeze({status:'prepared-recorded-minute-relationship-direction',...meta,candidateCountA:sa.length,candidateCountB:sb.length,pairCount:sa.length*sb.length,profileCount:profiles.length,
  query(conditions){
   const q=matrix.query(conditions);if(q.status!=='compared-relationship-direction-matrix')return reject(q.reason);
   if(q.rows.length!==sa.length*sb.length*profiles.length||q.rows.some(r=>!profiles.includes(r.profile)||classify(r.states)!==r.status))return reject('complete-pair-profile-cell-required');
   const summarize=(profile,condition=null)=>summarizeRecordedMinutePairCoverage(a,b,q.rows.filter(r=>r.profile===profile).map(r=>({a:r.a,b:r.b,state:condition===null?r.status:classify([r.states[condition]])})));
   const coverage=profiles.map(profile=>({profile,coverage:summarize(profile),individual:q.conditions.map((condition,i)=>({condition,coverage:summarize(profile,i)}))}));
   if(coverage.some(x=>x.coverage.status!=='checked-recorded-minute-pair-coverage'||x.individual.some(y=>y.coverage.status!=='checked-recorded-minute-pair-coverage')))return reject('complete-exact-profile-pair-required');
   const value={status:'checked-recorded-minute-relationship-direction',...meta,conditions:q.conditions,summary:q.summary,individual:q.individual,minimalConflict:q.minimalConflict,profiles:coverage,pairCount:sa.length*sb.length,profileCount:profiles.length};
   const out=structuredClone(value);trusted.set(out,structuredClone({...value,canonicalRows:q.rows}));return out;
  }
 });
}
export function readRecordedMinuteRelationshipDirectionCell(result,request={}){
 const r=trusted.get(result),p=r?.profiles.find(x=>x.profile===request.profile),row=r?.canonicalRows.find(x=>x.a===request.a&&x.b===request.b&&x.profile===request.profile);
 if(!p||!row||row.status!==request.state)return reject('canonical-matching-pair-profile-required');
 const rectangles=p.coverage.rectangles.filter(x=>x.a.signature===row.a&&x.b.signature===row.b&&x.state===row.status);
 if(!rectangles.length)return reject('canonical-pair-profile-intervals-required');
 return structuredClone({status:'checked-recorded-minute-relationship-direction-cell',...meta,a:row.a,b:row.b,profile:row.profile,state:row.status,rectangles,evidence:row.evidence});
}
