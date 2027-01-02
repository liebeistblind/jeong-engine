// Discover two-person directional Compatibility conditions from actual
// recipient natal paths and counterpart physical stems. The full Cartesian
// domain of whole feasible chart pairs is retained; no birth clock is chosen.
import {tenGodFor} from './index.mjs';
import {preparePatternContactReserve} from './pattern-contact-reserve.mjs';
import {prepareRelationshipDirectionMatrix} from './relationship-direction-matrix.mjs';
import {preparePatternRelationshipDirection,readPatternRelationshipDirectionSummary} from './pattern-relationship-direction.mjs';
const SIDES=['A','B'],POSITIONS=['year','month','day','hour'],SLOTS=['visible','carryover','intermediate','principal'],AXES=['thermal','moisture','structure','disease-remedy','mediation'],STATES=['supported','excluded','unresolved'],COVERAGE=['checked','checked-absent'],PROFILES=['ordered-roots-base','principal-emphasis','compact-middle-and-early'];
const STEMS='Gap Eul Byeong Jeong Mu Gi Gyeong Sin Im Gye'.split(' '),RELATIONS=['same-phase','generates','controls','controlled-by','generated-by'];
const META={schema:'jeong-relationship-condition-discovery@1',sourceKind:'canonical-two-chart-physical-domain',ranking:null,selectedBirthSecondA:null,selectedBirthSecondB:null,countsAreProbabilities:false,actualRelationshipEffect:'not-established',temperatureAltered:false,predictionAccuracy:'not-established',trainedModel:false};
const fail=reason=>({status:'withheld',reason,...META}),check=x=>{if(!x)throw Error('complete-two-chart-domain-required');},same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),key=(a,b)=>JSON.stringify([a,b]),owner=s=>s==='A'?'B':'A';
const seq=(a,allowed)=>Array.isArray(a)&&a.length>0&&a.length<=allowed.length&&new Set(a).size===a.length&&Array.from(a).every(x=>allowed.includes(x)),normalize=(a,b)=>b.filter(x=>a.includes(x)),phase=s=>STEMS.includes(s)?Math.floor(STEMS.indexOf(s)/2):null;
const relation=(a,b)=>{const x=phase(a),y=phase(b);return x===null||y===null?null:RELATIONS[(y-x+5)%5];};
const id=q=>[q.recipient,q.from,q.to,q.match,q.position,q.slot,q.relation].join('/');
const tally=(keys)=>Object.fromEntries(keys.map(k=>[k,0])),sum=a=>a.reduce((x,y)=>x+y,0),intervalMeasure=xs=>{check(Array.isArray(xs)&&xs.length&&xs.every(r=>Number.isSafeInteger(r.elapsedMs)&&r.elapsedMs>0&&Date.parse(r.endExclusiveUtc)-Date.parse(r.startUtc)===r.elapsedMs));return sum(xs.map(r=>r.elapsedMs));};
function optionsFor(x){
 check(x&&Object.getPrototypeOf(x)===Object.prototype&&Object.keys(x).every(k=>['profile','mode','requireReserve','externalRoots','recipients','positions','slots','axes'].includes(k)));
 const {profile='ordered-roots-base',mode='direct',requireReserve='any-allocation',externalRoots=false,recipients=SIDES,positions=POSITIONS,slots=SLOTS,axes=AXES.slice(0,3)}=x;
 check(PROFILES.includes(profile)&&['all','direct'].includes(mode)&&['ignore','any-allocation','all-allocations'].includes(requireReserve)&&typeof externalRoots==='boolean'&&(!externalRoots||requireReserve!=='ignore')&&seq(recipients,SIDES)&&seq(positions,POSITIONS)&&seq(slots,SLOTS)&&seq(axes,AXES));
 return {profile,mode,requireReserve,externalRoots,recipients:normalize(recipients,SIDES),positions:normalize(positions,POSITIONS),slots:normalize(slots,SLOTS),axes:normalize(axes,AXES)};
}
export function prepareRelationshipConditionDiscovery(birthA,birthB,options={}){
 try{
  const A=structuredClone(birthA),B=structuredClone(birthB),opt=optionsFor(structuredClone(options));check(A&&B);
  const known={A:typeof A.birthTime==='string'&&A.birthTime.length>0,B:typeof B.birthTime==='string'&&B.birthTime.length>0},bothKnown=known.A&&known.B;
  const natal={A:preparePatternContactReserve(A),B:preparePatternContactReserve(B)},matrix=prepareRelationshipDirectionMatrix(A,B,{basisA:known.A?'recorded-minute':'standard',basisB:known.B?'recorded-minute':'standard'}),analysis=preparePatternRelationshipDirection(A,B);
  check(SIDES.every(s=>natal[s].status==='prepared-pattern-contact-reserve'&&natal[s].basis===(known[s]?'recorded-minute':'unknown-clock-candidate-grid'))&&matrix.status==='prepared-relationship-direction-matrix'&&analysis.status==='prepared-pattern-relationship-direction');
  const charts=Object.fromEntries(SIDES.map(s=>[s,natal[s].overview().rows])),by=Object.fromEntries(SIDES.map(s=>[s,new Map(charts[s].map(r=>[r.signature,r]))]));
  check(by.A.size===charts.A.length&&by.B.size===charts.B.length&&by.A.size===matrix.coverageA&&by.B.size===matrix.coverageB&&analysis.candidateCountA===by.A.size&&analysis.candidateCountB===by.B.size);
  for(const s of SIDES){if(known[s]){const intervals=charts[s].flatMap(r=>r.intervals).sort((a,b)=>Date.parse(a.startUtc)-Date.parse(b.startUtc));check(intervalMeasure(intervals)===60000);for(let i=1;i<intervals.length;i++)check(intervals[i-1].endExclusiveUtc===intervals[i].startUtc);}else check(charts[s].every(r=>r.intervals===null));}
  const rows=charts.A.flatMap(a=>charts.B.map(b=>({id:key(a.signature,b.signature),a:a.signature,b:b.signature,intervalsA:a.intervals,intervalsB:b.intervals,areaMs2:bothKnown?intervalMeasure(a.intervals)*intervalMeasure(b.intervals):null,physical:[]}))),pairMap=new Map(rows.map(r=>[r.id,r]));check(pairMap.size===rows.length&&rows.length===by.A.size*by.B.size&&(!bothKnown||sum(rows.map(r=>r.areaMs2))===3600000000));
  // Obtain all physical counterparts but never filter discovery by the
  // thermal direction: even an opposing direction is legitimate evidence.
  for(const recipient of opt.recipients)for(const slot of opt.slots){
   const result=matrix.query(opt.positions.map(position=>({recipient,position,slot,axis:'thermal'})));check(result.status==='compared-relationship-direction-matrix');
   const cells=result.rows.filter(r=>r.profile===opt.profile);check(cells.length===rows.length&&new Set(cells.map(r=>key(r.a,r.b))).size===rows.length);
   for(const c of cells){
    const row=pairMap.get(key(c.a,c.b));check(row&&c.evidence.length===opt.positions.length);
    for(const [i,e] of c.evidence.entries()){
     check(e.recipient===recipient&&e.owner===owner(recipient)&&e.position===opt.positions[i]&&e.slot===slot&&COVERAGE.includes(e.coverage)&&(!e.stem||phase(e.stem)!==null));
     if(e.coverage==='checked')check(phase(e.stem)!==null&&typeof e.witness==='string'&&e.witness.startsWith(e.owner+'/'+e.position+'/'));else check(e.stem===null&&e.witness===null);
     row.physical.push({recipient,owner:e.owner,position:e.position,slot,coverage:e.coverage,stem:e.stem,witness:e.witness});
    }
   }
  }
  check(rows.every(r=>r.physical.length===opt.recipients.length*opt.positions.length*opt.slots.length));
  const mk=ks=>({counts:tally(ks),areaMs2:bothKnown?tally(ks):null}),add=(v,k,r)=>{v.counts[k]++;if(bothKnown)v.areaMs2[k]+=r.areaMs2;};
  const fieldCoverage=[];
  for(const recipient of opt.recipients)for(const position of opt.positions)for(const slot of opt.slots){
   const v=mk(COVERAGE);for(const row of rows){const p=row.physical.find(p=>p.recipient===recipient&&p.position===position&&p.slot===slot);check(p);add(v,p.coverage,row);}check(sum(Object.values(v.counts))===rows.length&&(!bothKnown||sum(Object.values(v.areaMs2))===3600000000));
   fieldCoverage.push({recipient,owner:owner(recipient),position,slot,...v});
  }
  // Direct directional Ten Gods use the recipient day stem and the other
  // person's actual physical slots. The generating-path catalog is neither
  // a required source nor a proxy for these independently checked facts.
  let directRoleBasis;
  function counterpartRoleBasis(){
   if(directRoleBasis)return structuredClone(directRoleBasis);
   const fields=fieldCoverage.map(f=>{
    const roles=new Map();const refs=rows.map(row=>{
     const p=row.physical.find(x=>x.recipient===f.recipient&&x.position===f.position&&x.slot===f.slot);check(p&&p.owner===f.owner);
     const sig=f.recipient==='A'?row.a:row.b,dayStem=sig.split('|')[2]?.split(' ')[0];check(phase(dayStem)!==null);
     let role=null;if(p.coverage==='checked'){const t=tenGodFor(dayStem,p.stem);check(t?.id&&t?.relation);role={id:t.id,relation:t.relation,samePolarity:t.samePolarity};const v=roles.get(t.id)??{role,counts:0,areaMs2:bothKnown?0:null};v.counts++;if(bothKnown)v.areaMs2+=row.areaMs2;roles.set(t.id,v);}
     return {pairId:row.id,a:row.a,b:row.b,areaMs2:row.areaMs2,dayStem,stem:p.stem,witness:p.witness,coverage:p.coverage,role};
    });
    check(sum([...roles.values()].map(r=>r.counts))===f.counts.checked&&(!bothKnown||sum([...roles.values()].map(r=>r.areaMs2))===f.areaMs2.checked));
    return {...f,roles:[...roles.values()],refs};
   });
   directRoleBasis={status:'checked-relationship-counterpart-role-basis',schema:'jeong-relationship-counterpart-role-basis@1',profile:opt.profile,basisA:natal.A.basis,basisB:natal.B.basis,pairCount:rows.length,totalAreaMs2:bothKnown?3600000000:null,areaUnit:bothKnown?'birth-millisecond-squared':null,fields,countsAreProbabilities:false,slotMeasuresAreIndependent:true,temperatureAltered:false,relationshipOutcome:'not-established'};
   return structuredClone(directRoleBasis);
  }
  const catalog=new Map(),pairCoverage=new Map();
  for(const row of rows)for(const recipient of opt.recipients){
   const src=owner(recipient),sig=recipient==='A'?row.a:row.b,r=by[recipient].get(sig),pairs=r.pairs.filter(p=>p.relation==='generation');check(new Set(pairs.map(p=>p.from+'/'+p.to)).size===pairs.length);
   for(const pair of pairs){
    const pk=[recipient,pair.from,pair.to].join('/'),pc=pairCoverage.get(pk)??{recipient,from:pair.from,to:pair.to,observedPairs:0,observedAreaMs2:bothKnown?0:null,references:[]};pc.observedPairs++;if(bothKnown)pc.observedAreaMs2+=row.areaMs2;pc.references.push(row.id);pairCoverage.set(pk,pc);
    for(const match of ['source','target']){
     const anchor=r.candidates.find(c=>c.category===(match==='source'?pair.from:pair.to));check(anchor&&phase(anchor.stem)!==null);
     for(const p of row.physical.filter(p=>p.recipient===recipient&&p.coverage==='checked')){
      const rel=relation(p.stem,anchor.stem);check(rel);
      const q={recipient,position:p.position,from:pair.from,to:pair.to,mode:opt.mode,requireReserve:opt.requireReserve,externalRoots:opt.externalRoots,slot:p.slot,match,relation:rel,axes:[...opt.axes]},k=id(q),c=catalog.get(k)??{id:k,requirement:q,owner:src,discoveredPairs:0,discoveredAreaMs2:bothKnown?0:null,references:[]};
      c.discoveredPairs++;if(bothKnown)c.discoveredAreaMs2+=row.areaMs2;
      c.references.push({pairId:row.id,a:row.a,b:row.b,areaMs2:row.areaMs2,recipient,owner:p.owner,position:p.position,slot:p.slot,incomingStem:p.stem,physicalWitness:p.witness,anchorStem:anchor.stem,anchorSlot:anchor.slot,anchorTarget:anchor.targetId});catalog.set(k,c);
     }
    }
   }
  }
  const conditions=[...catalog.values()].sort((a,b)=>SIDES.indexOf(a.requirement.recipient)-SIDES.indexOf(b.requirement.recipient)||POSITIONS.indexOf(a.requirement.position)-POSITIONS.indexOf(b.requirement.position)||SLOTS.indexOf(a.requirement.slot)-SLOTS.indexOf(b.requirement.slot)||(a.id<b.id?-1:a.id>b.id?1:0));
  check(conditions.every(c=>c.discoveredPairs<=rows.length&&new Set(c.references.map(r=>r.pairId)).size===c.references.length&&c.references.every(r=>r.owner!==r.recipient)));
  const data={status:'checked-relationship-condition-catalog',...META,profile:opt.profile,basisA:natal.A.basis,basisB:natal.B.basis,candidateCountA:by.A.size,candidateCountB:by.B.size,pairCount:rows.length,areaUnit:bothKnown?'birth-millisecond-squared':null,totalAreaMs2:bothKnown?3600000000:null,criteria:opt,pairDomain:rows.map(({physical,...r})=>r),fieldCoverage,natalPairs:[...pairCoverage.values()],conditions,completeDiscovery:true};
  return Object.freeze({status:'prepared-relationship-condition-discovery',...META,catalog(){return structuredClone(data);},counterpartRoleBasis(){try{return counterpartRoleBasis();}catch{return fail('complete-counterpart-role-basis-required');}},read(request){
   try{
    check(request&&Object.getPrototypeOf(request)===Object.prototype&&Object.keys(request).length===1&&Object.hasOwn(request,'conditionIds'));
    const ids=request.conditionIds;check(Array.isArray(ids)&&ids.length>=1&&ids.length<=3&&new Set(ids).size===ids.length&&Array.from(ids).every(id=>catalog.has(id)));
    const chosen=ids.map(id=>catalog.get(id)),requirements=chosen.map(c=>c.requirement);
    if(new Set(requirements.flatMap(q=>q.axes.map(a=>[q.recipient,q.position,q.slot,a].join('/')))).size>6)return fail('at-most-six-distinct-other-owner-axis-observations');
    const q={profile:opt.profile,requirements},raw=analysis.query(q),actual=readPatternRelationshipDirectionSummary(raw,q);
    check(actual.status==='checked-pattern-relationship-direction-summary'&&actual.rows.length===rows.length&&same(actual.requirements,requirements));
    check(new Set(actual.rows.map(r=>key(r.a,r.b))).size===rows.length);
    const joint=mk(STATES),individual=chosen.map(()=>mk(STATES));
    for(const r of actual.rows){
     const row=pairMap.get(key(r.a,r.b));check(row&&same(r.intervalsA,row.intervalsA)&&same(r.intervalsB,row.intervalsB)&&STATES.includes(r.state)&&r.parts.length===chosen.length);add(joint,r.state,row);
     for(const [j,p] of r.parts.entries()){check(STATES.includes(p.state)&&p.recipient===chosen[j].requirement.recipient&&p.owner===chosen[j].owner);add(individual[j],p.state,row);}
    }
    check(same(joint.counts,actual.joint)&&individual.every((v,j)=>same(v.counts,actual.individual[j].counts)&&v.counts.supported<=chosen[j].discoveredPairs&&(!bothKnown||sum(Object.values(v.areaMs2))===3600000000&&v.areaMs2.supported<=chosen[j].discoveredAreaMs2)));
    if(bothKnown){
     const mc=actual.minuteCoverage;check(mc?.status==='checked-recorded-minute-pair-coverage'&&mc.rectangles.length>0);const byRect=tally(STATES);
     for(const r of mc.rectangles){check(STATES.includes(r.state));byRect[r.state]+=r.a.elapsedMs*r.b.elapsedMs;}check(same(byRect,joint.areaMs2));
    }else check(actual.minuteCoverage===null);
    return structuredClone({status:'checked-discovered-relationship-conditions',...META,profile:opt.profile,basisA:data.basisA,basisB:data.basisB,pairCount:rows.length,totalAreaMs2:data.totalAreaMs2,areaUnit:data.areaUnit,conditionIds:ids,discovery:chosen.map(({id,discoveredPairs,discoveredAreaMs2,references})=>({id,discoveredPairs,discoveredAreaMs2,references})),joint,individual:individual.map((v,j)=>({id:ids[j],...v})),source:actual,allPairsEvaluated:true});
   }catch{return fail('checked-catalog-selection-required');}
  }});
 }catch{return fail('complete-canonical-two-chart-domain-required');}
}
