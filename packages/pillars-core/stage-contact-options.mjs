// UI options use actual detected contact rules, not an arbitrary list of all
// possible pairs. For a missing clock, retain each entire candidate chart.
import {chart,natalClockCoverageFor,natalRecordedMinuteDomainFor} from './index.mjs';
import {natalInteractionsForChart} from './natal-interactions.mjs';
import {prepareStageContactEvidence} from './stage-contact-joint.mjs';
const positions=['year','month','day','hour'];
const rules=new Set(['stem-combination','stem-clash','six-clash']);
const sig=p=>positions.map(k=>p[k]?.pillar).join('|');
const order=p=>positions.indexOf(p);
const contactKey=(rule,p)=>rule+'/'+p.join('/');
const empty=reason=>({status:'withheld',reason,chosenBirthChart:false,countsAreProbabilities:false});
export function prepareStageContactOptions(input,{basis='standard'}={}){
 const model=prepareStageContactEvidence(input,{basis});
 if(model.status!=='prepared-stage-contact-evidence')return empty('joint-model-unavailable');
 let charts;
 try{
  if(basis==='recorded-minute'){
   const domain=natalRecordedMinuteDomainFor(input);if(domain.status!=='checked-recorded-minute-domain')return empty('checked-recorded-minute-required');
   charts=[...new Map(domain.rows.map(r=>[r.signature,r.pillars])).values()];
  }else if(basis==='standard')charts=input.birthTime?[chart(input).pillars]:natalClockCoverageFor(input,{hourWindows:true}).charts;
  else return empty('supported-chart-basis-required');
 }catch{return empty('checked-chart-domain-unavailable');}
 if(!charts?.length||charts.length!==model.candidateCount||new Set(charts.map(sig)).size!==charts.length||charts.some(p=>positions.some(k=>!p[k]?.pillar)))return empty('exact-chart-domain-required');
 const chartBasis=new Map(model.overview().map(x=>[x.chart,x.signature]));
 if(chartBasis.size!==charts.length||charts.some(p=>![...chartBasis.values()].includes(sig(p))))return empty('exact-model-chart-signatures-required');
 const roster=new Map();
 for(const p of charts){
  for(const event of natalInteractionsForChart(p).events){
   if(!rules.has(event.id))continue;
   const participants=event.participants.map(x=>x.position).sort((a,b)=>order(a)-order(b));
   if(participants.length!==2||new Set(participants).size!==2)continue;
   const key=contactKey(event.id,participants);
   if(!roster.has(key)){
    const eligible=participants.filter(x=>event.kind==='branch'||x!=='day');
    const omissions=eligible.map(x=>[x]);
    if(eligible.length===2)omissions.push([...eligible]);
    if(!omissions.length)continue;
    roster.set(key,{key,rule:event.id,participants,omissions,signPairs:new Set(),detectedCharts:new Set()});
   }
   const entry=roster.get(key);
   entry.detectedCharts.add(sig(p));
   entry.signPairs.add(participants.map(q=>event.participants.find(x=>x.position===q).sign).join('/'));
  }
 }
 const candidates=charts.map(sig);
 const value=[...roster.values()].map(r=>({key:r.key,rule:r.rule,participants:r.participants,omissions:r.omissions,detectedChartCount:r.detectedCharts.size,coverage:r.detectedCharts.size===candidates.length?'all-candidates':'some-candidates',signPairs:[...r.signPairs].map(x=>x.split('/'))}));
 value.sort((a,b)=>a.key.localeCompare(b.key));
 return Object.freeze({status:'prepared-stage-contact-options',candidateCount:candidates.length,chosenBirthChart:false,countsAreProbabilities:false,overview:()=>structuredClone(value),candidates:()=>structuredClone(candidates),
 query({key,omitted,stageConditions,afterConditions}={}){
  const x=value.find(r=>r.key===key);
  if(!x||!Array.isArray(omitted)||!x.omissions.some(ys=>ys.length===omitted.length&&ys.every(y=>omitted.includes(y))))return empty('detected-contact-and-eligible-omission-required');
  const r=model.query({physicalContacts:[{rule:x.rule,participants:x.participants,omitted:[...omitted]}],stageConditions,afterConditions});
  if(r.status!=='compared-stage-contact-evidence')return r;
  if(r.candidateCount!==candidates.length)return empty('chart-domain-changed');
  if(r.rows.some(z=>chartBasis.get(z.chart)!==z.signature))return empty('exact-result-chart-signatures-required');
  const checked=new Set(r.rows.filter(z=>z.contactState==='supported').map(z=>z.signature));
  if(checked.size>x.detectedChartCount)return empty('contact-coverage-changed');
  return r;
 }});
}
