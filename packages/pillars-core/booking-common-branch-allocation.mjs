// Proposed P2 shared allocation over a checked, fixed natal/Daeun booking path.
// This finite adapter does not choose a birth-clock alternative or rank dates.
import {prepareTemporalBranchAllocation} from './temporal-branch-allocation.mjs';
const natal=['year','month','day','hour'],timing=['daeun','seun','wolun','ilun'],positions=[...natal,...timing];
const signs=new Set('Ja Chuk In Myo Jin Sa O Mi Sin Yu Sul Hae'.split(' '));
const scopes=new Set(['all','natal','cross','period']);
const families={'six-clash':2,'mutual-punishment':2,'self-punishment':2,'punishment-pair':2,'six-harmony':2,'six-harm':2,'six-break':2,'three-harmony':3,'seasonal-meeting':3,'punishment-trio':3};
const meta={countsAreProbabilities:false,actualEffect:'not-established',selectedClock:null,rankingAltered:false};
const reject=reason=>({status:'withheld',reason,...meta});
function validCondition(q,scope){
 if(!q||typeof q!=='object'||!['exact-witness','family-positions'].includes(q.kind)||typeof q.id!=='string'||q.id.length>256)return false;
 const [rule,...slots]=q.id.split('/');if(!Object.hasOwn(families,rule)||slots.length!==families[rule])return false;
 const fields=slots.map(s=>s.split(':')),indices=fields.map(s=>positions.indexOf(s[0]));
 if(!indices.every((i,k)=>i>=0&&(!k||i>indices[k-1]))||!fields.every(x=>q.kind==='exact-witness'?x.length===2&&signs.has(x[1]):x.length===1))return false;
 const group=indices.some(i=>i<4)?indices.some(i=>i>=4)?'cross':'natal':'period';return scope==='all'||scope===group;
}
const familyId=id=>id.split('/').map((p,i)=>i?p.split(':')[0]:p).join('/');
const conditionKey=q=>q.kind+'|'+q.id;
// Each row represents a fixed checked chart and one fixed personal Daeun
// path. All rows must cover exactly the same actual occupied window.
// Unresolved Daeun is not interchangeable with explicitly inactive Daeun.
export function compareBookingBranchAllocations(input,conditions,scope='all'){
 if(!input||typeof input!=='object')return reject('valid-booking-path-domain-required');
 const {startUtc,endExclusiveUtc,rows}=input;
 if(!scopes.has(scope)||!Array.isArray(conditions)||!conditions.length||conditions.length>4||conditions.some(q=>!validCondition(q,scope))||new Set(conditions.map(conditionKey)).size!==conditions.length)return reject('valid-distinct-physical-conditions-required');
 const begin=Date.parse(startUtc),end=Date.parse(endExclusiveUtc);
 if(!Number.isSafeInteger(begin)||!Number.isSafeInteger(end)||begin>=end||!Array.isArray(rows)||!rows.length||rows.length>10000)return reject('valid-booking-path-domain-required');
 const seen=new Set(),cache=new Map();
 function checked(roster,inactive){
  const key=JSON.stringify([positions.map(p=>roster[p]??null),inactive]);if(cache.has(key))return cache.get(key);
  const model=prepareTemporalBranchAllocation(roster,scope,{inactive});if(model.status!=='prepared-temporal-branch-priority-hypothesis')return null;
  const es=model.overview().events.filter(e=>e.tier!==null&&(scope==='all'||e.scope===scope));
  const ids=conditions.map(q=>es.find(e=>q.kind==='exact-witness'?e.id===q.id:familyId(e.id)===q.id)?.id??null);
  const unique=[...new Set(ids.filter(Boolean))],q=unique.length?model.query(unique):null,supported=new Map((q?.individual??[]).map(x=>[x.id,x.count!=='0']));
  const out={individual:ids.map(id=>id&&supported.get(id)?'possible':'excluded'),joint:ids.every(Boolean)&&q?.jointCount!=='0'?'possible':'excluded',missing:[]};
  cache.set(key,out);return out;
 }
 function evaluated(roster,inactive,daeunStatus){
  const observed=checked(roster,inactive);if(observed)return {...observed,relaxed:null};
  // Any missing non-Daeun evidence is not silently filled. For an explicitly
  // unmodeled Daeun, enumerate hypothetical branch values to rule out
  // impossible conditions, but retain a zero observed lower bound.
  const missing=positions.filter(p=>!roster[p]&&!inactive.includes(p));
  if(missing.length!==1||missing[0]!=='daeun'||!['after-coverage','unresolved'].includes(daeunStatus))return {individual:conditions.map(()=> 'unresolved'),joint:'unresolved',missing,relaxed:null};
  const hypotheses=[...signs].map(branch=>({branch,model:checked({...roster,daeun:branch},[])}));
  if(daeunStatus==='unresolved')hypotheses.push({branch:null,model:checked(roster,['daeun'])});
  if(hypotheses.some(h=>!h.model))return {individual:conditions.map(()=> 'unresolved'),joint:'unresolved',missing,relaxed:null};
  const individual=conditions.map((_,i)=>hypotheses.filter(h=>h.model.individual[i]==='possible').map(h=>h.branch)),joint=hypotheses.filter(h=>h.model.joint==='possible').map(h=>h.branch);
  return {individual:individual.map(xs=>xs.length?'unresolved':'excluded'),joint:joint.length?'unresolved':'excluded',missing,relaxed:{basis:'pointwise-unmodeled-daeun',hypothesisCount:hypotheses.length,individual,joint}};
 }
 function totals(slices,select){const sum={possible:0,excluded:0,unresolved:0};let lo=0,hi=0,maxLo=0,maxHi=0;
  for(const s of slices){const state=select(s);sum[state]+=s.elapsedMs;lo=state==='possible'?lo+s.elapsedMs:0;hi=state==='excluded'?0:hi+s.elapsedMs;maxLo=Math.max(lo,maxLo);maxHi=Math.max(hi,maxHi);}
  return {durations:sum,totalLowerMs:sum.possible,totalUpperMs:sum.possible+sum.unresolved,continuousLowerMs:maxLo,continuousUpperMs:maxHi};
 }
 const details=[];
 for(const row of rows){if(typeof row?.key!=='string'||!row.key||seen.has(row.key)||!row.natal||natal.some(p=>!signs.has(row.natal[p]))||!Array.isArray(row.slices)||!row.slices.length)return reject('invalid-fixed-path');seen.add(row.key);
  let cursor=begin;const slices=[];
  for(const s of row.slices){const a=Date.parse(s?.startUtc),b=Date.parse(s?.endExclusiveUtc);if(a!==cursor||!Number.isSafeInteger(b)||b<=a||b>end||b-a!==s.elapsedMs||!s.periods||!['active','before-birth','before-first','after-coverage','unresolved'].includes(s.daeunStatus))return reject('invalid-occupied-partition');
   const roster=Object.fromEntries(natal.map(p=>[p,row.natal[p]]));for(const p of timing){const branch=s.periods[p];if(branch!=null&&!signs.has(branch))return reject('invalid-period-branch');if(branch!=null)roster[p]=branch;}
   const inactive=['before-birth','before-first'].includes(s.daeunStatus)?['daeun']:[];
   if((s.daeunStatus==='active')!==Object.hasOwn(roster,'daeun'))return reject('contradictory-daeun-evidence');
   const e=evaluated(roster,inactive,s.daeunStatus);slices.push({startUtc:s.startUtc,endExclusiveUtc:s.endExclusiveUtc,elapsedMs:s.elapsedMs,daeunStatus:s.daeunStatus,...structuredClone(e)});cursor=b;
  }if(cursor!==end)return reject('incomplete-occupied-partition');details.push({key:row.key,individual:conditions.map((_,i)=>totals(slices,s=>s.individual[i])),joint:totals(slices,s=>s.joint),slices});
 }
 const metrics=['totalLowerMs','totalUpperMs','continuousLowerMs','continuousUpperMs'];const envelope=values=>Object.fromEntries(metrics.map(k=>[k,{min:Math.min(...values.map(v=>v[k])),max:Math.max(...values.map(v=>v[k]))}]));
 return {status:'compared-fixed-booking-paths',scope,elapsedMs:end-begin,individual:conditions.map((_,i)=>envelope(details.map(r=>r.individual[i]))),joint:envelope(details.map(r=>r.joint)),rows:details,upperBoundBasis:'pointwise-relaxed-unknown-branch-with-fixed-chart-and-checked-daeun-path',...meta};
}
