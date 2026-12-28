// Private conditional allocation over the actual Daeun options of one chart.
// Recorded-minute counts and modeled birth milliseconds are not probabilities.
import {resolveTimingPhysicalDomain,timingPhysicalDomainInputs} from './timing-physical-domain.mjs';
import {daeunStableRecordedMinuteIntervals as stable} from './index.mjs';
import {prepareTemporalBranchAllocation as prepare} from './temporal-branch-allocation.mjs';
const natal=['year','month','day','hour'],period=['daeun','seun','wolun','ilun'],pos=[...natal,...period];
const branches='Ja Chuk In Myo Jin Sa O Mi Sin Yu Sul Hae'.split(' '),signs=new Set(branches);
const pair=new Set(['six-clash','mutual-punishment','self-punishment','punishment-pair','six-harmony','six-harm','six-break']);
const trio=new Set(['three-harmony','seasonal-meeting','punishment-trio']);
const scopes=['all','cross','period'],unique=x=>[...new Set(x)],seq=x=>JSON.stringify([...x].sort());
const withheld=(reason,extra={})=>({status:'withheld',reason,...extra,countsAreProbabilities:false,actualEffect:'not-established'});
function valid(q,scope){
 if(!q||!['exact-witness','family-positions'].includes(q.kind)||typeof q.id!=='string'||q.id.length>256)return false;
 const [family,...parts]=q.id.split('/'),arity=pair.has(family)?2:trio.has(family)?3:0;
 if(!arity||parts.length!==arity)return false;
 const fields=parts.map(x=>x.split(':')),indices=fields.map(x=>pos.indexOf(x[0]));
 if(indices.some((i,k)=>i<0||k&&i<=indices[k-1]))return false;
 if(fields.some(x=>q.kind==='family-positions'?x.length!==1:x.length!==2||!signs.has(x[1])))return false;
 const s=indices.some(i=>i<4)?indices.some(i=>i>=4)?'cross':'natal':'period';
 return scope==='all'||scope===s;
}
const signature=c=>natal.map(p=>c[p]?.pillar).join('|'),branch=p=>p?.split(' ')[1],slotKey=e=>e.rule+'/'+e.positions.join('/');
const key=q=>q.kind+'/'+q.id;
const inactiveState=r=>['before-birth','before-first'].includes(r.status);
const variantKey=r=>r.status==='active'?branch(r.pillar):inactiveState(r)?null:undefined;
function group(xs,k){const ret=new Map();for(const x of xs){const a=ret.get(x[k])??[];a.push(x);ret.set(x[k],a);}return ret;}
function sum(xs,k){return xs.reduce((n,x)=>n+x[k],0);}
function summarizeActual(samples,modeled,support){
 const match=r=>variantKey(r)!==undefined&&support.has(variantKey(r));
 const sample=samples.filter(match),covered=modeled.filter(match),inactiveSample=sample.filter(inactiveState),inactiveCovered=covered.filter(inactiveState);
 const state=support.size===0?'excluded-in-relaxed-branch-domain':covered.length?'retained-modeled-support':sample.length?'recorded-minute-sample-only':'unresolved-outside-retained-model';
 return {state,relaxedBranches:branches.filter(b=>support.has(b)),
  relaxedInactive:support.has(null),sampledOccurrences:sum(sample,'occurrences'),sampledWitnesses:sample.map(r=>({direction:r.direction,order:r.order,pillar:r.pillar,occurrences:r.occurrences,status:r.status})),
  modeledBirthMs:sum(covered,'modeledMs'),modeledWitnesses:covered.map(r=>({order:r.order,pillar:r.pillar,modeledMs:r.modeledMs,status:r.status})),
  inactiveSampledOccurrences:sum(inactiveSample,'occurrences'),inactiveModeledBirthMs:sum(inactiveCovered,'modeledMs'),continuousDateCoverage:'not-asserted'};
}
const cache=new WeakMap();
export function prepareTemporalBranchConditionalDaeun(birth,observation,{direction=''}={}){
 if(birth?.birthTime||!['forward','reverse','birth-rule'].includes(direction))return withheld('unknown-birth-clock-and-explicit-direction-required');
 const basis=resolveTimingPhysicalDomain(birth,observation,{direction});if(basis.status!=='checked')return withheld(basis.reason);
 return fromPhysicalDomain(basis);
}
export function fromPhysicalDomain(basis){
 const input=timingPhysicalDomainInputs(basis);
 if(!input)return withheld('trusted-physical-domain-required');
 const {birth,direction}=input;
 if(birth.birthTime||!['forward','reverse','birth-rule'].includes(direction))return withheld('unknown-birth-clock-and-explicit-direction-required');
 if(cache.has(basis))return cache.get(basis);
 if(seq(basis.unavailable)!==seq(['daeun'])||basis.inactive.length||['seun','wolun','ilun'].some(k=>!signs.has(basis.observed[k]?.branch)))return withheld('only-open-daeun-and-three-checked-periods-required');
 const names=basis.charts.map(signature);
 if(!names.length||names.length>64||new Set(names).size!==names.length||basis.charts.some(c=>natal.some(k=>!signs.has(c[k]?.branch)||!c[k]?.pillar)))return withheld('complete-natal-domain-required');
 const m=stable(birth,basis.observationUtc,direction);
 if(!m||sum(m.sampledOptions,'occurrences')!==m.occurrences||m.coveredMinutes+m.withheld.length!==m.occurrences||m.coveredMs!==m.coveredMinutes*60000||seq(unique(m.sampledOptions.map(r=>r.signature)))!==seq(names))return withheld('same-whole-chart-and-minute-domain-required');
 const samples=group(m.sampledOptions,'signature'),modeled=new Map(m.rows.map(r=>[r.signature,r])),rejected=group(m.withheld,'signature');
 if(m.rows.some(r=>!names.includes(r.signature)||sum(r.periods,'modeledMs')!==r.modeledMs||r.modeledMs!==r.minuteOccurrences*60000)||sum(m.rows,'modeledMs')!==m.coveredMs||names.some(n=>sum(samples.get(n),'occurrences')!==(modeled.get(n)?.minuteOccurrences??0)+(rejected.get(n)?.length??0)))return withheld('inconsistent-minute-partition');
 const knownPeriod=Object.fromEntries(['seun','wolun','ilun'].map(k=>[k,basis.observed[k].branch]));
 const catalogs=new Map();
 function roster(scope){
  if(catalogs.has(scope))return catalogs.get(scope);
  const rows=basis.charts.map((c,i)=>{
   const n=names[i],base=Object.fromEntries(natal.map(k=>[k,c[k].branch]));
   const actualSamples=samples.get(n),actualModeled=modeled.get(n)?.periods??[];
   const activityHypotheses=[...branches,...(actualSamples.some(inactiveState)||actualModeled.some(inactiveState)?[null]:[])];
   const variants=activityHypotheses.map(b=>{
    const physical={...base,...knownPeriod,...(b===null?{}:{daeun:b})},model=prepare(physical,scope,{inactive:b===null?['daeun']:[]});
    if(model.status!=='prepared-temporal-branch-priority-hypothesis')throw Error('unexpected incomplete modeled roster');
    const overview=model.overview(),events=overview.events.filter(e=>e.tier!==null&&(scope==='all'||e.scope===scope)),exact=new Map(events.map(e=>[e.id,e])),family=new Map(events.map(e=>[slotKey(e),e]));
    if(exact.size!==events.length||family.size!==events.length)throw Error('duplicate exact or family physical witness');
    return {branch:b,model,exact,family};
   });
   return {signature:n,variants,samples:samples.get(n),modeled:modeled.get(n)?.periods??[],withheldMinutes:rejected.get(n)?.length??0};
  });catalogs.set(scope,rows);return rows;
 }
 function evalVariant(v,qs){
  const matched=qs.map(q=>(q.kind==='exact-witness'?v.exact:v.family).get(q.id)?.id??null),available=unique(matched.filter(Boolean));
  const q=available.length?v.model.query(available):null;
  if(q&&q.status!=='modeled')throw Error('valid exact witness rejected');
  const individual=matched.map(id=>id!==null&&q.individual.find(x=>x.id===id)?.count!=='0');
  return {branch:v.branch,individual,joint:matched.every(Boolean)&&q.jointCount!=='0',jointExample:matched.every(Boolean)&&q.jointCount!=='0'?q.jointExample:null};
 }
 const meta={observationUtc:basis.observationUtc,timeMode:basis.timeMode,observed:Object.fromEntries(['seun','wolun','ilun'].map(k=>[k,basis.observed[k].pillar])),candidateCount:names.length,coveredBirthMs:m.coveredMs,recordedMinuteOccurrences:m.occurrences,withheldMinutes:m.withheld.length,countsAreProbabilities:false,actualEffect:'not-established',continuousDateCoverage:'not-asserted'};
 const prepared=Object.freeze({status:'prepared-temporal-branch-conditional-daeun',
  coverage(){return structuredClone(meta);},
  catalog(scope='all'){
   if(!scopes.includes(scope))return withheld('invalid-scope');
   const all=roster(scope).flatMap(r=>r.variants.flatMap(v=>[...v.exact.values()]));
   const ids=unique(all.map(x=>x.id)),families=unique(all.map(slotKey));
   return {status:'conditional-catalog',scope,exact:ids,families,countsAreProbabilities:false};
  },
  query(questions,scope='all'){
   if(!scopes.includes(scope)||!Array.isArray(questions)||!questions.length||questions.length>4||questions.some(q=>!valid(q,scope))||new Set(questions.map(key)).size!==questions.length)return withheld('one-to-four-distinct-explicit-scope-conditions-required');
   const rows=roster(scope).map(row=>{
    const variants=row.variants.map(v=>evalVariant(v,questions)),is=questions.map((_,i)=>new Set(variants.filter(v=>v.individual[i]).map(v=>v.branch))),js=new Set(variants.filter(v=>v.joint).map(v=>v.branch));
    let conflict=null;
    if(!js.size&&is.every(s=>s.size))for(let size=2;size<=questions.length&&!conflict;size++)for(let mask=1;mask<1<<questions.length;mask++){
     const ids=questions.map((_,i)=>i).filter(i=>mask>>i&1);if(ids.length!==size)continue;
     if(!row.variants.some(v=>evalVariant(v,ids.map(i=>questions[i])).joint)){conflict=ids.map(i=>i+1);break;}
    }
    return {signature:row.signature,individual:is.map(s=>summarizeActual(row.samples,row.modeled,s)),joint:{...summarizeActual(row.samples,row.modeled,js),relaxedMinimalConflict:conflict,allocationWitnesses:variants.filter(v=>v.joint).map(v=>({daeunBranch:v.branch,daeunActivity:v.branch===null?'inactive':'active-branch-hypothesis',assignment:v.jointExample}))},
     unavailableBirthMinutes:row.withheldMinutes,inactiveSampleOccurrences:sum(row.samples.filter(inactiveState),'occurrences'),inactiveModeledBirthMs:sum(row.modeled.filter(inactiveState),'modeledMs'),unavailableSampleOccurrences:sum(row.samples.filter(x=>variantKey(x)===undefined),'occurrences'),unavailableModeledBirthMs:sum(row.modeled.filter(x=>variantKey(x)===undefined),'modeledMs')};
   });
   return structuredClone({status:'conditional-allocation-evidence',scope,questions,...meta,rows});
  }
 });cache.set(basis,prepared);return prepared;
}
