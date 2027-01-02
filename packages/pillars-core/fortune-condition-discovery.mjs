// Discover explicit Fortune conditions from real natal generating paths and
// actual incoming period stems. Do not choose only favourable directions:
// every found condition may be supported, excluded or unresolved on readback.
import {preparePatternContactReserve} from './pattern-contact-reserve.mjs';
import {prepareRecordedMinuteTimingDirection,readRecordedMinuteTimingDirectionCell} from './recorded-minute-timing-direction.mjs';
import {prepareTimingDirectionMatrix} from './timing-direction-matrix.mjs';
import {prepareFortuneGroundedExplanation} from './fortune-grounded-explanation.mjs';
import {tenGodFor} from './index.mjs';
const LEVELS=['daeun','seun','wolun','ilun'],SLOTS=['visible','carryover','intermediate','principal'],AXES=['thermal','moisture','structure','disease-remedy','mediation'],STATES=['supported','excluded','unresolved'],COVERAGE=['checked','checked-absent','inactive','withheld'],PROFILES=['ordered-roots-base','principal-emphasis','compact-middle-and-early'];
const STEMS='Gap Eul Byeong Jeong Mu Gi Gyeong Sin Im Gye'.split(' '),RELATIONS=['same-phase','generates','controls','controlled-by','generated-by'];
const META={schema:'jeong-fortune-condition-discovery@1',sourceKind:'canonical-natal-and-period-domain',ranking:null,selectedBirthSecond:null,countsAreProbabilities:false,predictionAccuracy:'not-established',actualEventEffect:'not-established',trainedModel:false};
const fail=reason=>({status:'withheld',reason,...META}),seq=(a,allowed)=>Array.isArray(a)&&a.length>0&&a.length<=allowed.length&&new Set(a).size===a.length&&Array.from(a).every(x=>allowed.includes(x)),phase=s=>STEMS.includes(s)?Math.floor(STEMS.indexOf(s)/2):null;
const relation=(a,b)=>{const x=phase(a),y=phase(b);return x===null||y===null?null:RELATIONS[(y-x+5)%5];};
const id=q=>[q.from,q.to,q.match,q.level,q.slot,q.relation].join('/');
const sum=(xs,fn)=>xs.reduce((a,x)=>a+(fn(x)?x.measure:0),0);
const check=x=>{if(!x)throw Error('incomplete-matching-domain');};
const normalize=(xs,allowed)=>allowed.filter(x=>xs.includes(x));
function parse(options){
 check(options&&Object.getPrototypeOf(options)===Object.prototype&&Object.keys(options).every(k=>['direction','profile','mode','requireReserve','externalRoots','levels','slots','axes'].includes(k)));
 const {direction='',profile='ordered-roots-base',mode='direct',requireReserve='any-allocation',externalRoots=false,levels=LEVELS,slots=SLOTS,axes=AXES.slice(0,3)}=options;
 check(['','forward','reverse'].includes(direction)&&PROFILES.includes(profile)&&['all','direct'].includes(mode)&&['ignore','any-allocation','all-allocations'].includes(requireReserve)&&typeof externalRoots==='boolean'&&(!externalRoots||requireReserve!=='ignore')&&seq(levels,LEVELS)&&seq(slots,SLOTS)&&seq(axes,AXES)&&axes.length<=5);
 return {direction,profile,mode,requireReserve,externalRoots,levels:normalize(levels,LEVELS),slots:normalize(slots,SLOTS),axes:normalize(axes,AXES)};
}
export function prepareFortuneConditionDiscovery(birth,observation,options={}){
 try{
  const b=structuredClone(birth),o=structuredClone(observation),opt=parse(structuredClone(options));
  check(b&&o);const recorded=typeof b.birthTime==='string'&&b.birthTime.length>0,domain=recorded?'recorded-minute':'unknown-clock',timingOptions={direction:opt.direction},natal=preparePatternContactReserve(b),timing=recorded?prepareRecordedMinuteTimingDirection(b,o,timingOptions):prepareTimingDirectionMatrix(b,o,timingOptions);
  check(natal.status==='prepared-pattern-contact-reserve'&&natal.basis===(recorded?'recorded-minute':'unknown-clock-candidate-grid')&&timing.status===(recorded?'prepared-recorded-minute-timing-direction':'prepared-timing-direction-matrix'));
  const natalRows=natal.overview().rows,byChart=new Map(natalRows.map(r=>[r.signature,r]));check(byChart.size===natalRows.length&&byChart.size===timing.candidateCount);
  const rowsByKey=new Map(),position=[];
  // The thermal axis is used here only to obtain the physical period fields.
  // Its direction is deliberately NOT a discovery filter. The final readback
  // checks all selected axes, including contrary and unconfirmed evidence.
  for(const slot of opt.slots){
   const r=timing.query(opt.levels.map(level=>({level,slot,axis:'thermal'})));
   check(r.status===(recorded?'checked-recorded-minute-timing-direction':'compared-timing-direction-matrix'));
   const cells=recorded?r.slices.map(s=>{const rows=STATES.map(state=>readRecordedMinuteTimingDirectionCell(r,{sliceId:s.sliceId,signature:s.signature,profile:opt.profile,state})).filter(x=>x.status==='checked-recorded-minute-timing-direction-cell');check(rows.length===1);return rows[0];}):r.rows.filter(x=>x.profile===opt.profile);
   check(cells.length===(recorded?timing.sliceCount:timing.candidateCount)&&new Set(cells.map(c=>c.sliceId??c.signature)).size===cells.length);
   const currentKeys=new Set();
   for(const c of cells){
    const k=c.sliceId??c.signature,measure=recorded?c.elapsedMs:1,interval=recorded?{startUtc:c.startUtc,endExclusiveUtc:c.endExclusiveUtc}:null;
    check(byChart.has(c.signature)&&Number.isSafeInteger(measure)&&measure>0&&c.evidence.length===opt.levels.length);
    currentKeys.add(k);const row=rowsByKey.get(k)??{id:k,signature:c.signature,measure,interval,periods:[]};check(row.signature===c.signature&&row.measure===measure&&JSON.stringify(row.interval)===JSON.stringify(interval));
    for(const [i,p] of c.evidence.entries()){check(p.level===opt.levels[i]&&p.slot===slot&&COVERAGE.includes(p.coverage)&&(p.coverage!=='checked'||phase(p.stem)!==null));row.periods.push({level:p.level,slot:p.slot,coverage:p.coverage,stem:p.stem,pillar:p.pillar});}
    rowsByKey.set(k,row);
   }
   check(rowsByKey.size===currentKeys.size&&[...rowsByKey.keys()].every(k=>currentKeys.has(k)));
  }
  const rows=[...rowsByKey.values()],total=rows.reduce((a,r)=>a+r.measure,0);
  check(rows.length&&new Set(rows.map(r=>r.signature)).size===byChart.size&&total===(recorded?60000:byChart.size)&&rows.every(r=>r.periods.length===opt.levels.length*opt.slots.length));
  if(recorded){let end=Date.parse(rows[0].interval.startUtc);for(const row of rows){const a=Date.parse(row.interval.startUtc),b=Date.parse(row.interval.endExclusiveUtc);check(a===end&&b-a===row.measure);end=b;}}
  for(const level of opt.levels)for(const slot of opt.slots){
   const measure=Object.fromEntries(COVERAGE.map(c=>[c,sum(rows,r=>r.periods.some(p=>p.level===level&&p.slot===slot&&p.coverage===c))]));
   check(Object.values(measure).reduce((a,b)=>a+b,0)===total);position.push({level,slot,coverage:measure});
  }
  const catalog=new Map(),pairCoverage=new Map();
  for(const row of rows){
   const nr=byChart.get(row.signature),pairs=nr.pairs.filter(p=>p.relation==='generation');check(new Set(pairs.map(p=>p.from+'/'+p.to)).size===pairs.length);
   for(const pair of pairs){
    const pk=pair.from+'/'+pair.to;const pp=pairCoverage.get(pk)??{from:pair.from,to:pair.to,observedMeasure:0,references:[]};pp.observedMeasure+=row.measure;pp.references.push(row.id);pairCoverage.set(pk,pp);
    for(const match of ['source','target']){
     const anchor=nr.candidates.find(c=>c.category===(match==='source'?pair.from:pair.to));check(anchor&&phase(anchor.stem)!==null);
     for(const period of row.periods){
      if(period.coverage!=='checked')continue;
      const rel=relation(period.stem,anchor.stem);check(rel);
      const q={from:pair.from,to:pair.to,mode:opt.mode,requireReserve:opt.requireReserve,externalRoots:opt.externalRoots,level:period.level,slot:period.slot,match,relation:rel,axes:[...opt.axes]},key=id(q);
      const c=catalog.get(key)??{id:key,requirement:q,discoveryMeasure:0,references:[]};
      c.discoveryMeasure+=row.measure;c.references.push({id:row.id,signature:row.signature,measure:row.measure,interval:row.interval,incomingStem:period.stem,incomingPillar:period.pillar,anchorStem:anchor.stem,anchorSlot:anchor.slot,anchorTarget:anchor.targetId});catalog.set(key,c);
     }
    }
   }
  }
  const conditions=[...catalog.values()].sort((a,b)=>LEVELS.indexOf(a.requirement.level)-LEVELS.indexOf(b.requirement.level)||SLOTS.indexOf(a.requirement.slot)-SLOTS.indexOf(b.requirement.slot)||(a.id<b.id?-1:a.id>b.id?1:0));
  check(conditions.every(c=>c.discoveryMeasure<=total&&new Set(c.references.map(r=>r.id)).size===c.references.length));
  // The very same physical domain used to discover named paths also
  // records every incoming stem role, including Bi-gyeon/Geop-jae. Do not
  // infer this roster from the selected generation paths: some charts have
  // no such path. Withheld, absent and inactive slots are distinct.
  let exactPeriodRoleBasis;
  function periodRoleBasis(){
   if(exactPeriodRoleBasis)return structuredClone(exactPeriodRoleBasis);
   const basis=rows.map(r=>{
    const pillars=r.signature.split('|');check(pillars.length===4);const dayStem=pillars[2].split(' ')[0];check(phase(dayStem)!==null);
    return {id:r.id,signature:r.signature,dayStem,measure:r.measure,interval:r.interval,periods:r.periods.map(p=>{
     if(p.coverage!=='checked')return {...p,role:null};
     const role=tenGodFor(dayStem,p.stem);check(role?.id&&role?.relation);return {...p,role:{id:role.id,relation:role.relation,samePolarity:role.samePolarity}};
    })};
   });
   const fields=opt.levels.flatMap(level=>opt.slots.map(slot=>{
    const refs=basis.map(r=>{const p=r.periods.find(x=>x.level===level&&x.slot===slot);check(p);return {id:r.id,signature:r.signature,dayStem:r.dayStem,measure:r.measure,interval:r.interval,pillar:p.pillar,stem:p.stem,coverage:p.coverage,role:p.role};});
    const coverage=Object.fromEntries(COVERAGE.map(c=>[c,sum(refs,r=>r.coverage===c)]));check(Object.values(coverage).reduce((a,b)=>a+b,0)===total);
    const roleMeasures={};for(const r of refs)if(r.role){const k=r.role.id;roleMeasures[k]=(roleMeasures[k]??0)+r.measure;}
    check(Object.values(roleMeasures).reduce((a,b)=>a+b,0)===coverage.checked);
    return {level,slot,coverage,roleMeasures,refs};
   }));
   exactPeriodRoleBasis={status:'checked-fortune-period-role-basis',schema:'jeong-fortune-period-role-basis@1',domain,unit:recorded?'birth-millisecond':'whole-chart-candidate',observationUtc:timing.observationUtc,profile:opt.profile,totalMeasure:total,candidateCount:byChart.size,fields,countsAreProbabilities:false,slotMeasuresAreIndependent:true,predictionAccuracy:'not-established'};
   return structuredClone(exactPeriodRoleBasis);
  }
  const explanation=prepareFortuneGroundedExplanation(b,o,timingOptions);check(explanation.status==='prepared-fortune-grounded-explanation'&&explanation.domain===domain);
  const data={status:'checked-fortune-condition-catalog',...META,domain,unit:recorded?'birth-millisecond':'whole-chart-candidate',observationUtc:timing.observationUtc,profile:opt.profile,criteria:{mode:opt.mode,requireReserve:opt.requireReserve,externalRoots:opt.externalRoots,levels:opt.levels,slots:opt.slots,axes:opt.axes},totalMeasure:total,candidateCount:byChart.size,periodCoverage:position,natalPairs:[...pairCoverage.values()].sort((a,b)=>(a.from+'/'+a.to)<(b.from+'/'+b.to)?-1:1),conditions,completeDiscovery:true};
  return Object.freeze({status:'prepared-fortune-condition-discovery',...META,domain,catalog(){return structuredClone(data);},periodRoleBasis(){try{return periodRoleBasis();}catch{return fail('complete-physical-role-basis-required');}},read(request){
   try{
    check(request&&Object.getPrototypeOf(request)===Object.prototype&&Object.keys(request).every(k=>['conditionIds','locale'].includes(k)));const {conditionIds,locale='en'}=request;
    check(Array.isArray(conditionIds)&&conditionIds.length>=1&&conditionIds.length<=3&&new Set(conditionIds).size===conditionIds.length&&Array.from(conditionIds).every(id=>catalog.has(id))&&['en','ko','ja'].includes(locale));
    const selected=conditionIds.map(id=>catalog.get(id)),requirements=selected.map(c=>c.requirement);
    if(new Set(requirements.flatMap(q=>q.axes.map(a=>[q.level,q.slot,a].join('/')))).size>6)return fail('at-most-six-distinct-period-axis-observations');
    const result=explanation.read({profile:opt.profile,requirements},{locale});check(result.status==='checked-fortune-grounded-explanation'&&result.domain===domain&&result.observationUtc===data.observationUtc);
    return structuredClone({...result,discovery:{schema:META.schema,conditionIds,selected:selected.map(c=>({id:c.id,discoveryMeasure:c.discoveryMeasure,references:c.references})),completeCatalog:true,allCandidatesEvaluated:true}});
   }catch{return fail('checked-catalog-selection-required');}
  }});
 }catch{return fail('complete-canonical-natal-and-period-domain-required');}
}
