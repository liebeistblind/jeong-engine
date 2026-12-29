// P3 research only. Physical month-branch hidden stem/exposure evidence is
// calculated. The narrow eligibility filter stated in the owner's plan is a
// proposed selection policy, not an attested traditional or final Gyeokguk.
import {dayPillarReferenceFor,hiddenStemsFor,natalClockCoverageFor,natalRecordedMinuteDomainFor} from './index.mjs';
import {classifyTenGod} from './ten-gods.mjs';
import {prepareMultiAxisProfileSensitivity} from './multi-axis-profile-sensitivity.mjs';
const positions=['year','month','day','hour'],visiblePositions=['year','month','hour'];
export const REGULAR_PATTERN_CATEGORIES=Object.freeze(['eating-god','hurting-officer','indirect-wealth','direct-wealth','seven-killings','direct-officer','indirect-resource','direct-resource']);
const regular=new Set(REGULAR_PATTERN_CATEGORIES),axes=['thermal','moisture','structure'],profiles=['ordered-roots-base','principal-emphasis','compact-middle-and-early'];
const meta={actualPattern:'not-established',actualUsefulGod:'not-established',traditionalSelectionVerified:false,countsAreProbabilities:false,selectedBirthSecond:null,ranking:null};
const reject=reason=>({status:'withheld',reason,...meta}),sig=p=>positions.map(k=>p[k].pillar).join('|');
function canonical(p){
 if(!p||positions.some(k=>!p[k]))return null;
 const rows={};for(const pos of positions){const input=p[pos],ref=dayPillarReferenceFor(input.stem,input.branch);if(!ref||input.pillar!==undefined&&input.pillar!==ref.pillar)return null;rows[pos]=ref;}
 return rows;
}
const stemRecord=p=>({stem:p.stem,element:p.stemElement,polarity:p.stemPolarity});
function rawRoots(chart,h){
 const exact=[],opposite=[];
 for(const position of positions)for(const s of hiddenStemsFor(chart[position].branch)){
  const entry={position,branch:chart[position].branch,slot:s.role,stem:s.stem};
  if(s.stem===h.stem)exact.push(entry);else if(s.element===h.element)opposite.push(entry);
 }
 return {exact,oppositePolarity:opposite};
}
export function monthPatternEvidenceFromPillars(pillars){
 const p=canonical(pillars);if(!p)return reject('four-legal-pillar-signs-required');
 const anchor=stemRecord(p.day),month=p.month,raw=hiddenStemsFor(month.branch).map(h=>{
  const role=classifyTenGod(anchor,h),exactVisible=visiblePositions.filter(k=>p[k].stem===h.stem),oppositeVisible=visiblePositions.filter(k=>p[k].stem!==h.stem&&p[k].stemElement===h.element);
  const regularCategory=regular.has(role.id)?role.id:null;
  const proposedPolicy=regularCategory===null?'outside-regular-eight':h.role==='carryover'&&h.stem==='Mu'&&['In','Sin'].includes(month.branch)?'carryover-excluded-by-proposal':exactVisible.length?'exact-exposure-candidate':'no-exact-exposure';
  return {slot:h.role,stem:h.stem,element:h.element,polarity:h.polarity,tenGod:role.id,regularCategory,exactVisible,oppositeVisible,daySelfMatch:h.stem===anchor.stem,roots:rawRoots(p,h),proposedPolicy};
 });
 const candidates=raw.filter(x=>x.proposedPolicy==='exact-exposure-candidate');
 return {status:'checked-month-pattern-evidence',basis:'individually-legal-pillar-signs',signature:sig(p),monthBranch:month.branch,dayStem:anchor.stem,calculated:{roster:raw.map(({proposedPolicy,regularCategory,...x})=>x),evidenceTier:'calculated'},proposal:{policy:'jeong-month-exposure-preliminary@1',evidenceTier:'proposed',eligible:candidates.map(x=>({category:x.regularCategory,stem:x.stem,slot:x.slot,exactVisible:x.exactVisible})),policies:raw.map(x=>({stem:x.stem,slot:x.slot,category:x.regularCategory,state:x.proposedPolicy})),selectionStatus:candidates.length===0?'no-exact-regular-exposure':candidates.length===1?'one-exposure-candidate':'multiple-exposure-candidates',soleCandidate:candidates.length===1?candidates[0].regularCategory:null},...meta};
}
export function prepareNatalPatternEvidence(input){
 let birth,domain,physical,chartRows;
 try{
  birth=structuredClone(input);if(!birth?.birthDate)return reject('birth-date-required');
  if(birth.birthTime){
   domain=natalRecordedMinuteDomainFor(birth);if(domain.status!=='checked-recorded-minute-domain')return reject(domain.reason);
   chartRows=[...new Map(domain.rows.map(r=>[r.signature,r.pillars])).entries()].map(([signature,pillars])=>({signature,pillars,intervals:domain.rows.filter(r=>r.signature===signature).map(r=>({startUtc:r.startUtc,endExclusiveUtc:r.endExclusiveUtc,elapsedMs:r.elapsedMs}))}));
   physical=prepareMultiAxisProfileSensitivity(birth,{basis:'recorded-minute'});
  }else{
   const d=natalClockCoverageFor(birth);chartRows=d.charts.map(pillars=>({signature:sig(pillars),pillars,intervals:null}));physical=prepareMultiAxisProfileSensitivity(birth);
  }
 }catch{return reject('checked-birth-and-chart-domain-required');}
 if(physical.status!=='prepared-multi-axis-profile-matrix')return reject(physical.reason);
 const p=physical.overview(),byChart=new Map(p.rows.map(r=>[r.signature,r]));
 if(!chartRows.length||chartRows.length!==byChart.size||new Set(chartRows.map(r=>r.signature)).size!==chartRows.length||chartRows.some(r=>!byChart.has(r.signature))||JSON.stringify(p.profiles)!==JSON.stringify(profiles))return reject('same-chart-profile-domain-required');
 const rows=chartRows.map(r=>{
  const fact=monthPatternEvidenceFromPillars(r.pillars);if(fact.status!=='checked-month-pattern-evidence'||fact.signature!==r.signature)return null;
  const candidates=fact.proposal.eligible;
  const cells=byChart.get(r.signature).cells.map(c=>({profile:c.profile,candidates:candidates.map(h=>{const s=c.stems.find(x=>x.stem===h.stem);return {...h,axisStates:Object.fromEntries(axes.map(a=>[a,s?.axes[a]?.state??'withheld']))};})}));
  return {signature:r.signature,intervals:r.intervals,calculated:fact.calculated,proposal:fact.proposal,cells};
 });
 if(rows.some(r=>!r))return reject('invalid-physical-pattern-evidence');
 const basis=birth.birthTime?'recorded-minute':'unknown-clock-candidate-grid';
 const counts=REGULAR_PATTERN_CATEGORIES.map(category=>({category,exposedInCharts:rows.filter(r=>r.proposal.eligible.some(x=>x.category===category)).length,totalCharts:rows.length}));
 const classify=ss=>ss.some(s=>['opposes','neutral','checked-absent'].includes(s))?'excluded':ss.every(s=>s==='supports')?'supported':'unresolved';
 return Object.freeze({status:'prepared-natal-pattern-evidence',basis,...meta,overview(){return structuredClone({status:'checked-natal-pattern-evidence',basis,candidateCount:rows.length,profiles,rows,counts,...meta});},
 query({category,requirements,profile}={}){
  if(!regular.has(category)||!profiles.includes(profile)||!Array.isArray(requirements)||!requirements.length||requirements.length>axes.length||requirements.some(a=>!axes.includes(a))||new Set(requirements).size!==requirements.length)return reject('valid-category-fixed-profile-distinct-axes-required');
  const out=rows.map(r=>{const c=r.cells.find(x=>x.profile===profile).candidates.find(x=>x.category===category);const states=c?requirements.map(a=>c.axisStates[a]):requirements.map(()=> 'checked-absent');return {signature:r.signature,intervals:r.intervals,candidate:c??null,states,status:classify(states)};});
  const summary=Object.fromEntries(['supported','excluded','unresolved'].map(s=>[s,out.filter(r=>r.status===s).length]));
  return structuredClone({status:'checked-same-chart-pattern-direction',basis,category,profile,requirements,summary,rows:out,...meta});
 }});
}
