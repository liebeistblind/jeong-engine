// Private structural comparison of explicitly hypothetical omissions, never a
// verdict about whether an actual contact is favourable or actually transforms.
import {prepareMultipleNatalContactClimateStrength as prepare} from './multiple-contact-climate-strength.mjs';
const meta={actualContactEfficacy:'not-established',actualUsefulGod:'not-established',actualOutcome:'not-established',countsAreProbabilities:false,rankingOfPeople:false,chosenChart:false};
const withheld=reason=>({status:'withheld',reason,...meta}),rules={'stem-combination':'stem','stem-clash':'stem','six-clash':'branch'},positions=['year','month','day','hour'];
const modes={'thermal':'toward-zero','moisture':'toward-zero','strength':['increase','decrease','preserve']},keys=['thermal','moisture','strength'];
const ids=q=>q.rule+'/'+[...q.participants].sort().join('|'),omits=q=>q.omitted.map(p=>p+'/'+rules[q.rule]).sort(),same=(a,b)=>a.length===b.length&&a.every((x,i)=>x===b[i]);
const valid=q=>q&&Object.hasOwn(rules,q.rule)&&Array.isArray(q.participants)&&q.participants.length===2&&new Set(q.participants).size===2&&q.participants.every(p=>positions.includes(p))&&Array.isArray(q.omitted)&&q.omitted.length>=1&&q.omitted.length<=2&&new Set(q.omitted).size===q.omitted.length&&q.omitted.every(p=>q.participants.includes(p))&&(q.rule==='six-clash'||!q.omitted.includes('day'));
function comparison(a,b,objective){
 const v=Object.fromEntries(keys.filter(k=>objective[k]).map(k=>[k,k==='thermal'?Math.abs(b.climate.after.T)-Math.abs(a.climate.after.T):k==='moisture'?Math.abs(b.climate.after.M)-Math.abs(a.climate.after.M):objective.strength==='increase'?a.strength.after.numerator-b.strength.after.numerator:objective.strength==='decrease'?b.strength.after.numerator-a.strength.after.numerator:Math.abs(b.strength.deltaNumerator)-Math.abs(a.strength.deltaNumerator)]));
 const values=Object.values(v),positive=values.some(x=>x>0),negative=values.some(x=>x<0);
 return {relation:positive&&negative?'tradeoff':positive?'left-dominates':negative?'right-dominates':'equal',advantages:v};
}
const checked=new WeakMap(),states=['left-dominates','right-dominates','tradeoff','equal','not-comparable'];
export function compareContactFrontier(input,left,right,objective){
 if(!Array.isArray(left)||!Array.isArray(right)||left.length<1||left.length>3||left.length!==right.length||[...left,...right].some(q=>!valid(q)))return withheld('one-to-three-actual-contact-rules-required');
 const l=[...left].sort((a,b)=>ids(a).localeCompare(ids(b))),r=[...right].sort((a,b)=>ids(a).localeCompare(ids(b)));
 if(new Set(l.map(ids)).size!==l.length||!same(l.map(ids),r.map(ids)))return withheld('same-distinct-contact-basis-required');
 if(!objective||typeof objective!=='object'||Array.isArray(objective)||!Object.keys(objective).length||Object.keys(objective).some(k=>!keys.includes(k))||Object.entries(objective).some(([k,v])=>Array.isArray(modes[k])?!modes[k].includes(v):v!==modes[k]))return withheld('explicit-model-objectives-required');
 const m=prepare(input);if(m.status!=='prepared-natal-contact-climate-strength')return withheld('checked-natal-required');
 const a=m.query(l),b=m.query(r);if(a.status!=='compared-multiple-natal-contact-climate-strength'||b.status!==a.status||!same(a.rows.map(x=>x.chart),b.rows.map(x=>x.chart)))return withheld('shared-chart-required');
 const chartRows=[],cells=[];
 for(let i=0;i<a.rows.length;i++){
  const x=a.rows[i],y=b.rows[i],chart=x.chart;
  if(x.state!=='checked-counterfactual'||y.state!=='checked-counterfactual'){chartRows.push({chart,coverage:'not-comparable',leftState:x.state,rightState:y.state});continue;}
  if(x.climate.before.T!==y.climate.before.T||x.climate.before.M!==y.climate.before.M||!same(x.strength.profiles.map(p=>p.profile),y.strength.profiles.map(p=>p.profile)))return withheld('shared-profile-required');
  const out=[];
  for(let p=0;p<x.strength.profiles.length;p++){
   const xp=x.strength.profiles[p],yp=y.strength.profiles[p],profile=xp.profile;if(xp.before.numerator!==yp.before.numerator)return withheld('same-structural-baseline-required');
   const proof=comparison({climate:x.climate,strength:xp},{climate:y.climate,strength:yp},objective),cell={id:chart+'/'+profile,chart,profile,...proof,basis:{left:{omittedIds:x.omittedIds,climateAfter:{T:x.climate.after.T,M:x.climate.after.M},strengthAfter:xp.after.numerator,strengthDelta:xp.deltaNumerator,rootChanges:xp.rootChanges},right:{omittedIds:y.omittedIds,climateAfter:{T:y.climate.after.T,M:y.climate.after.M},strengthAfter:yp.after.numerator,strengthDelta:yp.deltaNumerator,rootChanges:yp.rootChanges}}};cells.push(cell);out.push(cell.relation);
  }
  chartRows.push({chart,coverage:'comparable',leftState:x.state,rightState:y.state,profileAgreement:new Set(out).size===1?out[0]:'profile-sensitive',cells:cells.filter(c=>c.chart===chart).map(c=>c.id)});
 }
 const summary=Object.fromEntries(states.filter(s=>s!=='not-comparable').map(s=>[s,cells.filter(c=>c.relation===s).length]));
 const value={status:'checked-contact-model-frontier',objective:structuredClone(objective),contactBasis:l.map(ids),leftOmissions:l.map(omits),rightOmissions:r.map(omits),candidateCount:chartRows.length,comparableCharts:chartRows.filter(c=>c.coverage==='comparable').length,summary,chartRows,cells,...meta};
 const output=structuredClone(value);checked.set(output,value);return output;
}
export function readContactFrontierClaim(result,{cell,relation}={}){
 const x=checked.get(result),c=x?.cells.find(c=>c.id===cell);
 return !c||relation!==c.relation?{status:'rejected',reason:'trusted-exact-profile-cell-required',...meta}:structuredClone({status:'checked-contact-frontier-claim',objective:x.objective,contactBasis:x.contactBasis,...c,...meta});
}
