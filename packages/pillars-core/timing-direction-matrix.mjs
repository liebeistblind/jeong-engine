// Proposed incoming-stem direction on one exact chart/weight profile.
// It does not recalculate natal strength by adding incoming stems, select a
// reference Daeun, or claim that a future event will occur.
import {resolveTimingPhysicalDomain,timingPhysicalDomainInputs} from './timing-physical-domain.mjs';
import {hiddenStemsFor} from './index.mjs';
import {prepareMultiAxisProfileSensitivity} from './multi-axis-profile-sensitivity.mjs';
const positions=['year','month','day','hour'],levels=['daeun','seun','wolun','ilun'],slots=['visible','carryover','intermediate','principal'],axes=['thermal','moisture','structure','disease-remedy','mediation'];
const verifiedQueries=new WeakMap();
const sameBirth=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const meta={countsAreProbabilities:false,actualPeriodEffect:'not-established',actualUsefulGod:'not-established',rankingAltered:false};
const reject=reason=>({status:'withheld',reason,...meta});
const sig=c=>positions.map(p=>c[p]?.pillar).join('|');
const key=q=>[q.level,q.slot,q.axis].join('/');
const valid=q=>q&&levels.includes(q.level)&&slots.includes(q.slot)&&axes.includes(q.axis);
const classify=ss=>ss.some(s=>['opposes','neutral','inactive','checked-absent'].includes(s))?'excluded':ss.every(s=>s==='supports')?'supported':'unresolved';
const counts=xs=>Object.fromEntries(['supported','excluded','unresolved'].map(s=>[s,xs.filter(x=>x===s).length]));
function period(basis,level,slot){
 const p=basis.observed[level];
 if(!p)return {level,slot,stem:null,pillar:null,coverage:basis.inactive.includes(level)?'inactive':'withheld'};
 if(slot==='visible')return {level,slot,stem:p.stem,pillar:p.pillar,coverage:'checked'};
 const hidden=hiddenStemsFor(p.branch).find(h=>h.role===slot);
 return {level,slot,stem:hidden?.stem??null,pillar:p.pillar,coverage:hidden?'checked':'checked-absent'};
}
export function prepareTimingDirectionMatrix(birth,observation,options={}){
 if(options.order!==undefined&&options.order!==null)return reject('reference-decade-not-permitted');
 let basis,model;try{basis=resolveTimingPhysicalDomain(birth,observation,options);model=prepareMultiAxisProfileSensitivity(birth);}catch{return reject('checked-domain-required');}
 if(basis.status!=='checked'||model.status!=='prepared-multi-axis-profile-matrix')return reject(basis.reason??model.reason??'checked-domain-required');
 const binding=timingPhysicalDomainInputs(basis);if(!binding)return reject('trusted-domain-required');
 const d=model.overview(),charts=basis.charts.map(sig);if(charts.length!==d.rows.length||new Set(charts).size!==charts.length||d.rows.some(r=>!charts.includes(r.signature)))return reject('exact-chart-domain-disagrees');
 const byTime=new Map(),k=(l,s)=>l+'/'+s;for(const l of levels)for(const s of slots)byTime.set(k(l,s),period(basis,l,s));
 return Object.freeze({status:'prepared-timing-direction-matrix',candidateCount:charts.length,profileCount:d.profiles.length,observationUtc:basis.observationUtc,timeMode:basis.timeMode,...meta,query(qs){
  if(!Array.isArray(qs)||!qs.length||qs.length>6||qs.some(q=>!valid(q))||new Set(qs.map(key)).size!==qs.length)return reject('distinct-period-slot-axis-required');
  const observed=qs.map(q=>byTime.get(k(q.level,q.slot))),rows=[];
  for(const r of d.rows)for(const c of r.cells){
   const evidence=qs.map((q,i)=>{const p=observed[i];if(p.coverage!=='checked')return {...p,axis:q.axis,state:p.coverage,evidence:null};
    const s=c.stems.find(x=>x.stem===p.stem),e=s?.axes[q.axis];return {...p,axis:q.axis,state:e?.state??'withheld',evidence:e??null,visible:s?.visible??[],hidden:s?.hidden??[]};});
   rows.push({signature:r.signature,profile:c.profile,states:evidence.map(e=>e.state),evidence,status:classify(evidence.map(e=>e.state))});
  }
  const summary=counts(rows.map(r=>r.status)),individual=qs.map((q,i)=>({condition:q,...counts(rows.map(r=>classify([r.states[i]])))}));
  const canonical=structuredClone({status:'compared-timing-direction-matrix',observationUtc:basis.observationUtc,candidateCount:charts.length,profileCount:d.profiles.length,cellCount:rows.length,conditions:qs,observed,summary,individual,rows,...meta});
  const result=structuredClone(canonical);
  verifiedQueries.set(result,{canonical,binding});
  return result;
 }});
}
export function compareTimingDirectionMatrices(before,after){
 const a=verifiedQueries.get(before),b=verifiedQueries.get(after);
 if(!a||!b)return reject('trusted-direction-results-required');
 if(!sameBirth(a.binding,b.binding))return reject('same-birth-and-period-policy-required');
 before=a.canonical;after=b.canonical;
 if(JSON.stringify(before.conditions)!==JSON.stringify(after.conditions))return reject('same-direction-conditions-required');
 const key=r=>JSON.stringify([r.signature,r.profile]),lookup=new Map(after.rows.map(r=>[key(r),r]));
 if(before.rows.length!==after.rows.length||lookup.size!==after.rows.length||new Set(before.rows.map(key)).size!==before.rows.length||before.rows.some(r=>!lookup.has(key(r))))return reject('exact-chart-profile-domains-disagree');
 const rows=before.rows.map(a=>{const b=lookup.get(key(a));return {signature:a.signature,profile:a.profile,before:a.status,after:b.status,beforeStates:a.states,afterStates:b.states,conditionChanges:a.evidence.map((x,i)=>({before:x.stem,after:b.evidence[i].stem,beforeCoverage:x.coverage,afterCoverage:b.evidence[i].coverage,beforeState:x.state,afterState:b.evidence[i].state}))};});
 return structuredClone({status:'compared-timing-direction-endpoints',beforeUtc:before.observationUtc,afterUtc:after.observationUtc,candidateCount:before.candidateCount,profileCount:before.profileCount,rows,...meta});
}
