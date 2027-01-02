// Compact numeric wire form for a canonical automatic Fortune reading.
// The prepared session is the authority for evidence readback. A model or
// consumer cannot certify a caller-supplied claim, invent a witness or infer
// a probability from these condition counts.
import {prepareFortuneAutomaticReading} from './fortune-automatic-reading.mjs';
const STATES=['supported','excluded','unresolved'],KINDS=['all','partial','excluded','withheld','mixed-no-confirmed'],PERIOD=['checked','checked-absent','inactive','withheld'];
const REASONS=['no-pattern','insufficient-allocation','no-natal-anchor','period-inactive','period-withheld','slot-absent','relation-mismatch','direction-excluded','direction-withheld','confirmed'];
const META={schema:'jeong-fortune-reading-envelope@1',sourceKind:'canonical-issued-fortune-reading',ranking:null,selectedBirthSecond:null,countsAreProbabilities:false,predictionAccuracy:'not-established',actualEventEffect:'not-established',trainedModel:false,freeFormTextVerified:false};
const fail=reason=>({status:'withheld',reason,...META}),check=x=>{if(!x)throw Error('inconsistent-canonical-reading');},same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const state=s=>{const i=STATES.indexOf(s);check(i>=0);return i;},and=(a,b)=>a===1||b===1?1:a===0&&b===0?0:2,dir=s=>s==='supports'?0:['opposes','neutral','inactive','checked-absent'].includes(s)?1:2;
const vector=(rows,keys)=>{check(Array.isArray(rows)&&rows.length===keys.length&&new Set(rows.map(r=>r.state)).size===keys.length);return keys.map(k=>{const r=rows.find(x=>x.state===k),v=r?.measure??r?.count;check(Number.isSafeInteger(v)&&v>=0);return v;});};
const objectVector=(x,keys)=>keys.map(k=>{const v=x[k];check(Number.isSafeInteger(v)&&v>=0);return v;});
const sum=x=>x.reduce((a,b)=>a+b,0);
const kind=(v,n)=>v[0]===n?0:v[0]>0?1:v[1]===n?2:v[2]===n?3:4;
const validPlain=(x,keys)=>x&&Object.getPrototypeOf(x)===Object.prototype&&Object.keys(x).every(k=>keys.includes(k));
const groupItems=r=>r.levels.flatMap(l=>l.conditions);
function mask(reasons){check(Array.isArray(reasons)&&reasons.length>0&&new Set(reasons).size===reasons.length);let m=0;for(const r of reasons){const i=REASONS.indexOf(r);check(i>=0);m|=1<<i;}return m;}
function coverageFromRows(rows,domain,index){const v=[0,0,0];for(const [i,r] of rows.entries())v[r[index]]+=domain[i].measure;return v;}
function compact(catalog,reading){
 check(reading.status==='checked-automatic-fortune-reading'&&reading.complete&&reading.remainingCount===0&&reading.evaluatedCount===catalog.conditions.length&&reading.domain===catalog.domain&&reading.observationUtc===catalog.observationUtc&&reading.profile===catalog.profile&&same(reading.criteria,catalog.criteria)&&reading.crossConditionJointNotInferred&&reading.allCandidatesEvaluatedForEachCondition);
 const total=catalog.totalMeasure,axes=catalog.criteria.axes,items=groupItems(reading),ids=catalog.conditions.map(c=>c.id),idIndex=new Map(ids.map((id,i)=>[id,i])),recorded=catalog.domain==='recorded-minute';check(items.length===ids.length&&items.every((x,i)=>x.id===ids[i])&&idIndex.size===ids.length);
 // A nonempty reading carries one exact reference for each retained chart
 // or half-open birth interval. The compact domain lists each only once.
 let domain=[];
 if(items.length){
  domain=items[0].witness.groups.flatMap(g=>g.references).map(r=>({id:r.id,measure:r.measure,interval:r.interval}));
  domain.sort((a,b)=>recorded?Date.parse(a.interval.startUtc)-Date.parse(b.interval.startUtc):a.id<b.id?-1:a.id>b.id?1:0);
  check(new Set(domain.map(r=>r.id)).size===domain.length&&domain.every(r=>Number.isSafeInteger(r.measure)&&r.measure>0)&&sum(domain.map(r=>r.measure))===total);
  if(recorded){let end=Date.parse(domain[0].interval.startUtc);for(const r of domain){const a=Date.parse(r.interval.startUtc),b=Date.parse(r.interval.endExclusiveUtc);check(Number.isSafeInteger(a)&&a===end&&b-a===r.measure);end=b;}check(total===60000);}
  else check(domain.every(r=>r.interval===null&&r.measure===1)&&domain.length===catalog.candidateCount);
 }
 const rowIndex=new Map(domain.map((r,i)=>[r.id,i])),origin=recorded&&domain.length?Date.parse(domain[0].interval.startUtc):null;
 const ref=x=>{const i=rowIndex.get(x.id);check(i!==undefined&&x.measure===domain[i].measure&&same(x.interval,domain[i].interval));return i;};
 const wire=items.map((x,i)=>{
  const c=catalog.conditions[i],w=x.witness,q=c.requirement;check(w&&same(x.requirement,q)&&same(w.requirement,{from:q.from,to:q.to,mode:q.mode,reserve:q.requireReserve,match:q.match,externalRoots:q.externalRoots,level:q.level,slot:q.slot,relation:q.relation,axes:q.axes})&&same(x.discoveryReferences,c.references)&&x.discoveryMeasure===c.discoveryMeasure&&x.coverage.length===3);
  const totals=vector(x.coverage,STATES),axisTotals=x.axisResults.map(a=>vector(a.coverage,STATES));check(axisTotals.length===axes.length&&same(x.axisResults.map(a=>a.axis),axes));
  const rows=Array(domain.length).fill(null);
  for(const g of w.groups){
   const zs=g.axes.map(a=>a.axis);check(same(zs,axes)&&Array.isArray(g.reasons));const base=and(and(state(g.patternState),state(g.reserveState)),state(g.incomingState)),a=g.axes.map(v=>and(base,dir(v.state))),s=state(g.state);check(a.reduce(and,0)===s);
   const m=mask(g.reasons);for(const r of g.references){const j=ref(r);check(rows[j]===null);rows[j]=[s,...a,m];}
  }
  check(rows.every(r=>Array.isArray(r))&&same(coverageFromRows(rows,domain,0),totals)&&axisTotals.every((v,j)=>same(coverageFromRows(rows,domain,j+1),v)));
  const origins=x.discoveryReferences.map(r=>ref(r)).sort((a,b)=>a-b);check(new Set(origins).size===origins.length&&sum(origins.map(j=>domain[j].measure))===x.discoveryMeasure);
  return {id:i,observed:x.discoveryMeasure,origins,coverage:totals,axes:axisTotals,rows};
 });
 const alternatives=[];
 for(const g of reading.alternatives)for(const p of g.comparisons){
  const i=idIndex.get(p.conditionIds[0]),j=idIndex.get(p.conditionIds[1]);check(i!==undefined&&j!==undefined&&i!==j);
  const a=wire[i],b=wire[j],joint=objectVector(p.joint,STATES),axisJoint=p.axisComparisons.map((c,k)=>{check(c.axis===axes[k]&&same(c.independent.map(x=>objectVector(x,STATES)),[a.axes[k],b.axes[k]]));return objectVector(c.joint,STATES);});
  check(same(p.independent.map(x=>objectVector(x,STATES)),[a.coverage,b.coverage])&&p.rows.length===domain.length&&joint[0]===0&&axisJoint.every(x=>x[0]===0));
  const rows=Array(domain.length).fill(null);
  for(const r of p.rows){const k=ref(r);check(rows[k]===null);const s=and(a.rows[k][0],b.rows[k][0]),as=axes.map((x,n)=>and(a.rows[k][n+1],b.rows[k][n+1]));check(state(r.state)===s&&as.every((v,n)=>state(r.axes[axes[n]])===v));rows[k]=[s,...as];}
  check(rows.every(Boolean)&&same(coverageFromRows(rows,domain,0),joint)&&axisJoint.every((v,n)=>same(coverageFromRows(rows,domain,n+1),v))&&p.confirmedMutualExclusion===(joint[1]===total));
  alternatives.push({ids:[i,j],joint,axes:axisJoint});
 }
 // Readback index contains all claims, not a selected high-scoring subset.
 const levels=reading.levels.map(l=>{
  const subset=wire.filter((x,i)=>items[i].requirement.level===l.level),t=KINDS.map((_,k)=>subset.filter(x=>kind(x.coverage,total)===k).length),as=axes.map((_,n)=>KINDS.map((_,k)=>subset.filter(x=>kind(x.axes[n],total)===k).length));
  check(l.discoveredCount===subset.length&&l.evaluatedCount===subset.length&&same(vector(l.conditionCounts,KINDS),t)&&same(l.axisConditionCounts.map(x=>vector(x.counts,KINDS)),as));
  return {level:l.level,ids:subset.map(x=>x.id),counts:t,axes:as};
 });
 const overall=KINDS.map((_,k)=>wire.filter(x=>kind(x.coverage,total)===k).length),overallAxes=axes.map((_,n)=>KINDS.map((_,k)=>wire.filter(x=>kind(x.axes[n],total)===k).length));check(same(overall,vector(reading.conditionCounts,KINDS))&&same(overallAxes,reading.axisConditionCounts.map(x=>vector(x.counts,KINDS))));
 // Numeric row evidence deliberately omits the raw stems and free-form text.
 // Physical detail is available only through readCondition() on this issue.
 return {status:'checked-fortune-reading-envelope',...META,domain:catalog.domain,unit:catalog.unit,totalMeasure:total,candidateCount:catalog.candidateCount,observationUtc:catalog.observationUtc,profile:catalog.profile,criteria:catalog.criteria,complete:true,allCandidatesEvaluatedForEachCondition:true,crossConditionJointNotInferred:true,reasonBitsMayOverlap:true,
  dictionary:{stateOrder:STATES,conditionKindOrder:KINDS,periodCoverageOrder:PERIOD,axisOrder:axes,reasonBitOrder:REASONS,rowLayout:['jointState',...axes,'reasonMask'],conditionIdLayout:['from','to','match','level','slot','relation'],rowDomainLayout:recorded?['referenceId','measure','startOffsetMs','endExclusiveOffsetMs']:['referenceId','measure'],natalPairRefType:domain.length?'row-index':'source-reference-id'},
  rowDomainAvailable:domain.length>0,rowDomain:domain.map(r=>recorded?[r.id,r.measure,Date.parse(r.interval.startUtc)-origin,Date.parse(r.interval.endExclusiveUtc)-origin]:[r.id,r.measure]),
  periodCoverage:catalog.periodCoverage.map(p=>[p.level,p.slot,...objectVector(p.coverage,PERIOD)]),
  natalPairs:catalog.natalPairs.map(p=>({from:p.from,to:p.to,observed:p.observedMeasure,refs:domain.length?p.references.map(id=>{const i=rowIndex.get(id);check(i!==undefined);return i;}):p.references})),
  conditionIds:ids,conditions:wire,conditionCounts:overall,axisConditionCounts:overallAxes,levels,alternatives};
}
// Only this module can register a canonical issued envelope. Consumers may
// project it, but neither a serialized snapshot nor a forged interface can
// stand in for the authority that reads exact source witnesses.
const issuedFortuneEnvelopes=new WeakSet();
export const isIssuedFortuneReadingEnvelope=value=>issuedFortuneEnvelopes.has(value);
export function prepareFortuneReadingEnvelope(birth,observation,options={}){
 try{
  const p=prepareFortuneAutomaticReading(birth,observation,options);if(p.status!=='prepared-automatic-fortune-reading')return fail(p.reason);const catalog=p.catalog();
  return Object.freeze({status:'prepared-fortune-reading-envelope',...META,issue(options={}){
   try{
    check(validPlain(options,['maxConditions']));const max=options.maxConditions??256;
    const reading=p.readAll({locale:'en',detail:'witnesses',maxConditions:max});if(reading.status==='budget-required')return {...reading,...META};
    const e=compact(catalog,reading),byId=new Map(e.conditionIds.map((id,i)=>[id,i])),byPair=new Map(e.alternatives.map(a=>[a.ids.join('/'),a]));
    const issued=Object.freeze({status:'issued-fortune-reading-envelope',...META,envelope(){return structuredClone(e);},periodRoleBasis(){return p.periodRoleBasis();},
     readCondition(request){
      try{check(validPlain(request,['conditionId','locale'])&&typeof request.conditionId==='string'&&byId.has(request.conditionId));const i=byId.get(request.conditionId),locale=request.locale??'en';check(['en','ko','ja'].includes(locale));
       const r=p.readBatch({start:i,count:1,locale,detail:'witnesses'}),x=groupItems(r);check(x.length===1&&x[0].id===request.conditionId&&same(vector(x[0].coverage,STATES),e.conditions[i].coverage)&&same(x[0].axisResults.map(a=>vector(a.coverage,STATES)),e.conditions[i].axes));
       return structuredClone({status:'checked-fortune-envelope-condition',...META,conditionId:request.conditionId,index:i,locale,domain:e.domain,unit:e.unit,observationUtc:e.observationUtc,profile:e.profile,condition:x[0]});
      }catch{return fail('known-issued-condition-required');}
     },
     readAlternative(request){
      try{check(validPlain(request,['conditionIds'])&&Array.isArray(request.conditionIds)&&request.conditionIds.length===2&&new Set(request.conditionIds).size===2&&request.conditionIds.every(id=>byId.has(id)));const ns=request.conditionIds.map(id=>byId.get(id)),a=byPair.get(ns.join('/'))??byPair.get([...ns].reverse().join('/'));check(a);
       const g=reading.alternatives.flatMap(x=>x.comparisons).find(p=>same(p.conditionIds,a.ids.map(i=>e.conditionIds[i])));check(g&&same(objectVector(g.joint,STATES),a.joint));return structuredClone({status:'checked-fortune-envelope-alternative',...META,domain:e.domain,unit:e.unit,observationUtc:e.observationUtc,profile:e.profile,comparison:g});
      }catch{return fail('known-issued-alternative-required');}
     }});
    issuedFortuneEnvelopes.add(issued);return issued;
   }catch{return fail('complete-canonical-reading-required');}
  }});
 }catch{return fail('complete-canonical-reading-required');}
}
