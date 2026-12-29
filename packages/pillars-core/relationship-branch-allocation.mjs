// Private same-pair branch allocation over two independent natal domains.
// The comparison is an explicit structural hypothesis, not a relationship
// temperature, a probability, or a claimed life outcome.
import {chart,civilClockAt,natalClockCoverageFor,birthSolarMinuteBoundary,natalRecordedMinuteDomainFor} from './index.mjs';
import {preparePhysicalBranchAllocation as prepare} from './physical-branch-allocation.mjs';
const people=['A','B'],positions=['year','month','day','hour'],slots=people.flatMap(p=>positions.map(k=>p+'-'+k)),signs=new Set('Ja Chuk In Myo Jin Sa O Mi Sin Yu Sul Hae'.split(' '));
const pairFamilies=new Set(['six-clash','mutual-punishment','self-punishment','punishment-pair','six-harmony','six-harm','six-break']),trioFamilies=new Set(['three-harmony','seasonal-meeting','punishment-trio']);
const scopes=['A','B','cross','all'],signature=p=>positions.map(k=>p[k].pillar).join('|'),DAY=86400000,HOUR=3600000;
const family=e=>e.rule+'/'+e.positions.join('/'),qKey=q=>q.kind+'/'+q.id;
const withheld=(reason,extra={})=>({status:'withheld',reason,...extra,countsAreProbabilities:false,actualEffect:'not-established'});
const localKey=(wall,rule)=>[Math.floor((wall+(rule==='late-rat'?HOUR:0))/DAY),Math.floor((wall+HOUR)/(2*HOUR))];
function domain(birth,basis='standard'){
 if(basis==='recorded-minute'){const d=natalRecordedMinuteDomainFor(birth);if(d.status!=='checked-recorded-minute-domain')return {status:'withheld',reason:d.reason};const unique=new Map(d.rows.map(x=>[x.signature,x.pillars]));return {status:'checked',charts:[...unique.values()],minute:d};}
 if(basis!=='standard')return {status:'withheld',reason:'unsupported-chart-basis'};
 const {birthDate,birthTime,zone,dayRule,fold,birthLongitude}=birth??{},input={birthDate,birthTime,zone,dayRule,fold,birthLongitude},r=chart(input);
 if(!birthTime)return {status:'checked',charts:natalClockCoverageFor(input).charts};
 const c=r.birthClock,start=Date.parse(c.utc),last=start+59999;
 if(c.status!=='resolved'||!Number.isSafeInteger(start)||!Number.isSafeInteger(c.pillarWall)||birthSolarMinuteBoundary(c))return {status:'withheld',reason:'recorded-minute-chart-unverified'};
 const end=civilClockAt(last,c.zone);if(end.date!==c.civilDate||end.time.slice(0,5)!==c.civilTime||end.offsetSeconds!==c.utcOffsetSeconds||JSON.stringify(localKey(c.pillarWall,r.dayRule))!==JSON.stringify(localKey(c.pillarWall+59999,r.dayRule)))return {status:'withheld',reason:'recorded-minute-chart-unverified'};
 return {status:'checked',charts:[r.pillars]};
}
function valid(q,scope){
 if(!q||!['exact-witness','family-positions'].includes(q.kind)||typeof q.id!=='string'||q.id.length>256)return false;
 const [rule,...parts]=q.id.split('/'),arity=pairFamilies.has(rule)?2:trioFamilies.has(rule)?3:0;
 if(!arity||parts.length!==arity)return false;
 const fields=parts.map(x=>x.split(':')),ids=fields.map(x=>slots.indexOf(x[0]));
 if(ids.some((x,i)=>x<0||i&&x<=ids[i-1])||fields.some(x=>q.kind==='family-positions'?x.length!==1:x.length!==2||!signs.has(x[1])))return false;
 const which=ids.some(x=>x<4)?ids.some(x=>x>=4)?'cross':'A':'B';
 return scope==='all'||scope===which;
}
const qScope=q=>{
 const names=q.id.split('/').slice(1).map(p=>p.split(':')[0].split('-')[0]);return names.every(p=>p==='A')?'A':names.every(p=>p==='B')?'B':'cross';
};
function makeRow(a,b){
 const roster=Object.fromEntries(people.flatMap(owner=>positions.map(k=>[owner+'-'+k,(owner==='A'?a:b)[k].branch]))),cache=new Map();
 return {a:signature(a),b:signature(b),roster,model(scope){
  if(cache.has(scope))return cache.get(scope);
  const engine=prepare(roster,scope,{positions:slots,groups:people});
  if(engine.status!=='prepared-physical-branch-priority-hypothesis')throw Error('Complete A/B roster rejected');
  const overview=engine.overview(),events=overview.events.filter(x=>x.tier!==null&&(scope==='all'||x.scope===scope)),exact=new Map(events.map(e=>[e.id,e])),byFamily=new Map(events.map(e=>[family(e),e]));
  if(exact.size!==events.length||byFamily.size!==events.length)throw Error('Physical A/B witness is not unique');
  const r={engine,overview,events,exact,byFamily};cache.set(scope,r);return r;
 }};
}
function evaluate(row,queries,scope){
 const m=row.model(scope),matches=queries.map(q=>(q.kind==='exact-witness'?m.exact:m.byFamily).get(q.id)??null),ids=[...new Set(matches.filter(Boolean).map(e=>e.id))],x=ids.length?m.engine.query(ids):null;
 if(x&&x.status!=='modeled')throw Error('Valid A/B witnesses unexpectedly rejected');
 const individual=matches.map(e=>{const r=e?x.individual.find(q=>q.id===e.id):null;return {matchedId:e?.id??null,count:r?.count??'0',state:e?.state??'not-detected',example:r?.example??null};});
 const joint=matches.every(Boolean)&&x.jointCount!=='0';
 return {individual,joint,jointCount:joint?x.jointCount:'0',jointExample:joint?x.jointExample:null,optimalAllocationCount:m.overview.optimalAllocationCount};
}
function separate(row,queries){
 return ['A','B','cross'].every(scope=>{const qs=queries.filter(q=>qScope(q)===scope);return !qs.length||evaluate(row,qs,scope).joint;});
}
export function prepareRelationshipBranchAllocation(birthA,birthB,{basisA='standard',basisB='standard'}={}){
 let a,b;try{a=domain(birthA,basisA);b=domain(birthB,basisB);}catch{return withheld('complete-checked-birth-domains-required');}
 if(a.status!=='checked'||b.status!=='checked')return withheld('recorded-minute-chart-unverified',{sideReasons:{A:a.reason??null,B:b.reason??null}});
 const complete=x=>x.charts.length>0&&x.charts.length<=64&&new Set(x.charts.map(signature)).size===x.charts.length&&x.charts.every(p=>positions.every(k=>p[k]?.pillar&&signs.has(p[k]?.branch)));
 if(!complete(a)||!complete(b))return withheld('complete-checked-birth-domains-required');
 const rows=a.charts.flatMap(A=>b.charts.map(B=>makeRow(A,B))),meta={coverageA:a.charts.length,coverageB:b.charts.length,candidatePairs:rows.length,countsAreProbabilities:false,actualEffect:'not-established'},catalogs=new Map();
 const view=Object.freeze({status:'prepared-relationship-branch-allocation',coverage:()=>structuredClone(meta),
  catalog(scope='all'){
   if(!scopes.includes(scope))return withheld('invalid-scope');if(catalogs.has(scope))return structuredClone(catalogs.get(scope));
   const exact=new Map(),families=new Map();for(const row of rows)for(const e of row.model(scope).events){
    if(!exact.has(e.id))exact.set(e.id,{id:e.id,rule:e.rule,positions:e.positions,signs:e.signs,scope:e.scope,detectedPairs:0,optimalPairs:0});
    const id=family(e);if(!families.has(id))families.set(id,{id,rule:e.rule,positions:e.positions,scope:e.scope,detectedPairs:0,optimalPairs:0});
    for(const r of [exact.get(e.id),families.get(id)]){r.detectedPairs++;if(e.state==='in-some-optima'||e.state==='in-every-optimum')r.optimalPairs++;}
   }
   const r={status:'relationship-branch-catalog',scope,...meta,exact:[...exact.values()],families:[...families.values()]};catalogs.set(scope,r);return structuredClone(r);
  },
  query(queries,scope='all'){
   if(!scopes.includes(scope)||!Array.isArray(queries)||!queries.length||queries.length>4||queries.some(q=>!valid(q,scope))||new Set(queries.map(qKey)).size!==queries.length)return withheld('one-to-four-distinct-explicit-scope-conditions-required');
   const results=rows.map(row=>({a:row.a,b:row.b,...evaluate(row,queries,scope),...(scope==='all'?{separateScopesJoint:separate(row,queries)}:{})}));
   const individual=queries.map((q,i)=>({question:q,count:results.filter(r=>r.individual[i].count!=='0').length})),joint=results.filter(r=>r.joint).length;
   let minimalConflict=null;if(!joint&&individual.every(x=>x.count))for(let n=2;n<=queries.length&&!minimalConflict;n++)for(let mask=1;mask<1<<queries.length;mask++){
    const indices=queries.map((_,i)=>i).filter(i=>mask>>i&1);if(indices.length===n&&!rows.some(r=>evaluate(r,indices.map(i=>queries[i]),scope).joint)){minimalConflict=indices.map(i=>i+1);break;}
   }
   return structuredClone({status:'conditional-same-pair-branch-allocation',scope,...meta,questions:queries,individual,joint,minimalConflict,...(scope==='all'?{separateScopesJoint:results.filter(r=>r.separateScopesJoint).length}:{}),rows:results});
  }
 });return view;
}
