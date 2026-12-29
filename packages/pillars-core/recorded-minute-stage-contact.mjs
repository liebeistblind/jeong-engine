// Time-domain joint evidence on one entered birth minute, not a guessed second.
import {natalRecordedMinuteDomainFor} from './index.mjs';
import {prepareStageContactEvidence,readStageContactClaim,readStageContactSummary} from './stage-contact-joint.mjs';
import {summarizeRecordedMinuteProfiles} from './recorded-minute-profile-coverage.mjs';
import {TWELVE_STAGES_PROFILES} from './twelve-stages.mjs';
import {STRENGTH_MODELS} from './natal-strength-profile-sensitivity.mjs';
const stageProfiles=Object.values(TWELVE_STAGES_PROFILES),strengthProfiles=STRENGTH_MODELS.map(x=>x.id);
const meta={selectedBirthSecond:null,countsAreProbabilities:false,actualOutcome:'not-established',actualContactEfficacy:'not-established',profileAggregation:'none'},withheld=reason=>({status:'withheld',reason,...meta}),trusted=new WeakMap();
export function prepareRecordedMinuteStageContactEvidence(birth){
 const domain=natalRecordedMinuteDomainFor(birth);
 if(domain.status!=='checked-recorded-minute-domain')return withheld('checked-recorded-minute-required');
 const model=prepareStageContactEvidence(birth,{basis:'recorded-minute'});
 if(model.status!=='prepared-stage-contact-evidence')return withheld('checked-joint-profile-domain-required');
 const signatures=[...new Set(domain.rows.map(x=>x.signature))],overview=model.overview();
 if(overview.length!==signatures.length||overview.some(x=>!signatures.includes(x.signature)))return withheld('exact-same-chart-domain-required');
 return Object.freeze({status:'prepared-recorded-minute-stage-contact',candidateCount:signatures.length,...meta,
  overview:()=>structuredClone({startUtc:domain.startUtc,endExclusiveUtc:domain.endExclusiveUtc,rows:domain.rows.map(({startUtc,endExclusiveUtc,elapsedMs,signature,startCauses})=>({startUtc,endExclusiveUtc,elapsedMs,signature,startCauses}))}),
  query(input){
   const r=model.query(input),summary=readStageContactSummary(r);
   if(summary.status!=='checked-stage-contact-summary')return withheld('canonical-contact-comparison-required');
   const rows=r.rows.map(x=>readStageContactClaim(r,{cell:x.id,state:x.state,stageProfile:x.stageProfile,strengthProfile:x.strengthProfile}));
   if(rows.some(x=>x.status!=='checked-stage-contact-claim'||overview.find(o=>o.chart===x.chart)?.signature!==x.signature))return withheld('canonical-same-chart-cell-required');
   const coverage=summarizeRecordedMinuteProfiles(domain,rows,stageProfiles,strengthProfiles);
   if(coverage.status!=='checked-fixed-profile-minute-coverage')return withheld(coverage.reason);
   const value={status:'checked-recorded-minute-stage-contact',...meta,candidateCount:signatures.length,summary,coverage};
   const result=structuredClone(value);trusted.set(result,structuredClone({...value,canonicalCells:rows,canonicalDomain:domain.rows.map(({signature,startUtc,endExclusiveUtc,elapsedMs,startCauses})=>({signature,startUtc,endExclusiveUtc,elapsedMs,startCauses}))}));return result;
  }
 });
}
export function readRecordedMinuteStageContactProfile(result,{stageProfile,strengthProfile}={}){
 const r=trusted.get(result);const row=r?.coverage.profiles.find(p=>p.stageProfile===stageProfile&&p.strengthProfile===strengthProfile);
 return row?structuredClone({status:'checked-recorded-minute-stage-contact-profile',...meta,candidateCount:r.candidateCount,elapsedMs:r.coverage.elapsedMs,...row}):withheld('canonical-exact-profile-required');
}

// A model or UI may read physical causal evidence only for an exact canonical
// chart and fixed convention/profile. The requested state must match.
export function readRecordedMinuteStageContactCell(result,request){
 const r=trusted.get(result);
 if(!r||!request||typeof request!=='object'||Array.isArray(request)||Object.keys(request).length!==4||!['signature','stageProfile','strengthProfile','state'].every(k=>Object.hasOwn(request,k)))return withheld('canonical-exact-cell-required');
 const cell=r.canonicalCells.find(c=>c.signature===request.signature&&c.stageProfile===request.stageProfile&&c.strengthProfile===request.strengthProfile&&c.state===request.state);
 if(!cell)return withheld('canonical-exact-cell-required');
 const intervals=r.canonicalDomain.filter(x=>x.signature===cell.signature);
 if(!intervals.length)return withheld('canonical-interval-required');
 return structuredClone({status:'checked-recorded-minute-stage-contact-cell',...meta,signature:cell.signature,stageProfile:cell.stageProfile,strengthProfile:cell.strengthProfile,state:cell.state,stageState:cell.stageState,contactState:cell.contactState,stageEvidence:cell.evidence,contactSource:cell.contactSource,after:cell.after,intervals,elapsedMs:intervals.reduce((n,x)=>n+x.elapsedMs,0)});
}
