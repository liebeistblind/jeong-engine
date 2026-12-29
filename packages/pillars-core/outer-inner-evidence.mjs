// P2 structural outer/inner evidence. Exact hidden stems and day-anchored
// roles are observed in a complete chart; no psychological trait is inferred.
import {chart,civilClockAt,natalClockCoverageFor,birthSolarMinuteBoundary,natalRecordedMinuteDomainFor,hiddenStemsFor,tenGodFor} from './index.mjs';
import {prepareTemporalBranchAllocation} from './temporal-branch-allocation.mjs';
const positions=['year','month','day','hour'],slots=['carryover','intermediate','principal'];
const stems='Gap Eul Byeong Jeong Mu Gi Gyeong Sin Im Gye'.split(' '),phases=['Wood','Fire','Earth','Metal','Water'];
const branchOrder='Ja Chuk In Myo Jin Sa O Mi Sin Yu Sul Hae'.split(' '),signs=new Set(branchOrder),polarityAt=i=>i%2?'Yin':'Yang';
const relation=['same-stem','same-phase-opposite-polarity','visible-generates-hidden','visible-restrains-hidden','hidden-restrains-visible','hidden-generates-visible'];
const scope='natal',DAY=86400000,HOUR=3600000;
const meta={actualPsychology:'not-established',actualBranchEffect:'not-established',countsAreProbabilities:false};
const reject=reason=>({status:'withheld',reason,...meta});
const sig=p=>positions.map(k=>p[k]?.pillar).join('|');
const localKey=(wall,rule)=>[Math.floor((wall+(rule==='late-rat'?HOUR:0))/DAY),Math.floor((wall+HOUR)/(2*HOUR))];
export function compareOuterInnerStems(outer,inner){
 const a=stems.indexOf(outer),b=stems.indexOf(inner);if(a<0||b<0)return null;
 if(a===b)return relation[0];const x=Math.floor(a/2),y=Math.floor(b/2),d=(y-x+5)%5;return d===0?relation[1]:relation[d+1];
}
function matchBirth(birth,basis='standard'){
 if(basis==='recorded-minute'){const d=natalRecordedMinuteDomainFor(birth);if(d.status!=='checked-recorded-minute-domain')return reject(d.reason);return {status:'checked',charts:[...new Map(d.rows.map(x=>[x.signature,x.pillars])).values()]};}
 if(basis!=='standard')return reject('supported-chart-basis-required');
 const {birthDate,birthTime,zone,dayRule,fold,birthLongitude}=birth??{},input={birthDate,birthTime,zone,dayRule,fold,birthLongitude};let r;try{r=chart(input);}catch{return reject('checked-birth-input-required');}
 if(!birthTime)return {status:'checked',charts:natalClockCoverageFor(input).charts};
 const c=r.birthClock,start=Date.parse(c?.utc),last=start+59999;if(c?.status!=='resolved'||!Number.isSafeInteger(start)||!Number.isSafeInteger(c.pillarWall)||birthSolarMinuteBoundary(c))return reject('recorded-minute-chart-unverified');
 const end=civilClockAt(last,c.zone);if(end.date!==c.civilDate||end.time.slice(0,5)!==c.civilTime||end.offsetSeconds!==c.utcOffsetSeconds||JSON.stringify(localKey(c.pillarWall,r.dayRule))!==JSON.stringify(localKey(c.pillarWall+59999,r.dayRule)))return reject('recorded-minute-chart-unverified');
 return {status:'checked',charts:[r.pillars]};
}
const forms={'six-clash':2,'three-harmony':3,'seasonal-meeting':3,'mutual-punishment':2,'self-punishment':2,'punishment-pair':2,'punishment-trio':3,'six-harmony':2,'six-harm':2,'six-break':2};
function valid(q){
 if(!q||typeof q!=='object')return false;
 if(q.kind==='outer-inner')return positions.includes(q.position)&&slots.includes(q.hiddenRole)&&relation.includes(q.relation);
 if(q.kind==='hidden-exposure')return positions.includes(q.position)&&slots.includes(q.hiddenRole)&&positions.includes(q.target)&&['exact','same-phase-opposite'].includes(q.match);
 if(q.kind==='branch-contact'){
  if(typeof q.id!=='string')return false;const [rule,...parts]=q.id.split('/');if(!Object.hasOwn(forms,rule)||parts.length!==forms[rule])return false;
  const fields=parts.map(s=>s.split(':')),ids=fields.map(s=>positions.indexOf(s[0]));return fields.every(v=>v.length===2&&signs.has(v[1]))&&ids.every((v,i)=>v>=0&&(!i||v>ids[i-1]));
 }return false;
}
const key=q=>q.kind==='branch-contact'?q.kind+'/'+q.id:q.kind+'/'+q.position+'/'+q.hiddenRole+'/'+(q.kind==='outer-inner'?q.relation:q.target+'/'+q.match);
function role(day,stem){return tenGodFor(day,stem).id;}
function rowFor(p){
 const roster=Object.fromEntries(positions.map(k=>[k,p[k].branch])),engine=prepareTemporalBranchAllocation(roster,scope);if(engine.status!=='prepared-temporal-branch-priority-hypothesis')throw Error('Checked complete chart rejected');
 const overview=engine.overview(),events=overview.events.filter(e=>e.scope===scope&&e.tier!==null),byId=new Map(events.map(e=>[e.id,e]));
 const outer=positions.map(position=>{
  const visible=p[position].stem,branch=p[position].branch;const branchPolarity=polarityAt(branchOrder.indexOf(branch));const hidden=hiddenStemsFor(branch).map(h=>{
   const exposure=positions.map(k=>({position:k,stem:p[k].stem,relation:compareOuterInnerStems(p[k].stem,h.stem)}));
   return {witness:position+'/hidden/'+h.role,role:h.role,stem:h.stem,phase:h.element,dayRole:role(p.day.stem,h.stem),relation:compareOuterInnerStems(visible,h.stem),exactExposures:exposure.filter(x=>x.relation==='same-stem'),oppositePolarityExposures:exposure.filter(x=>x.relation==='same-phase-opposite-polarity')};
  });
  const principal=hidden.find(h=>h.role==='principal'),principalPolarity=principal?polarityAt(stems.indexOf(principal.stem)):null;
  return {position,branchPolarity,principalPolarity,bodyUsePolarity:principalPolarity===null?'unavailable':branchPolarity===principalPolarity?'same-polarity':'opposite-polarity',visibleWitness:position+'/stem',visibleStem:visible,visibleDayRole:position==='day'?null:role(p.day.stem,visible),dayReference:position==='day',branchWitness:position+'/branch',branch,hidden,contacts:events.filter(e=>e.positions.includes(position)).map(e=>({id:e.id,state:e.state,count:e.optimalAllocationCount}))};
 });
 return {signature:sig(p),dayStem:p.day.stem,outer,engine,byId,events,optimalCount:overview.optimalAllocationCount};
}
function structural(row,q){const o=row.outer.find(x=>x.position===q.position),h=o.hidden.find(x=>x.role===q.hiddenRole);if(!h)return false;if(q.kind==='outer-inner')return h.relation===q.relation;return (q.match==='exact'?h.exactExposures:h.oppositePolarityExposures).some(x=>x.position===q.target);}
function evaluate(row,qs){
 const ids=qs.filter(q=>q.kind==='branch-contact').map(q=>q.id),available=ids.filter(id=>row.byId.has(id)),jointContact=available.length?row.engine.query(available):null;
 const individual=qs.map(q=>q.kind==='branch-contact'?jointContact?.individual.find(x=>x.id===q.id)?.count!=='0'&&available.includes(q.id):structural(row,q));
 const joint=individual.every(Boolean)&&(!ids.length||available.length===ids.length&&jointContact.jointCount!=='0');
 return {signature:row.signature,individual,joint,allocationCount:joint?(jointContact?.jointCount??row.optimalCount):'0',example:joint?(jointContact?.jointExample??null):null};
}
export function prepareOuterInnerEvidence(birth,{basis:requestedBasis='standard'}={}){
 let basis;try{basis=matchBirth(birth,requestedBasis);}catch{return reject('checked-birth-input-required');}if(basis.status!=='checked')return basis;
 const charts=basis.charts;if(!Array.isArray(charts)||!charts.length||charts.length>64||new Set(charts.map(sig)).size!==charts.length||charts.some(p=>positions.some(k=>!p[k]?.pillar||!stems.includes(p[k].stem)||!signs.has(p[k].branch))))return reject('complete-whole-chart-domain-required');
 const rows=charts.map(rowFor),count=rows.length;
 return Object.freeze({status:'prepared-outer-inner-evidence',candidateCount:count,...meta,
  overview(){return structuredClone({status:'checked-outer-inner-evidence',candidateCount:count,rows:rows.map(({signature,dayStem,outer,optimalCount})=>({signature,dayStem,positions:outer,optimalCount})),...meta});},
  query(qs){if(!Array.isArray(qs)||!qs.length||qs.length>4||qs.some(q=>!valid(q))||new Set(qs.map(key)).size!==qs.length)return reject('one-to-four-distinct-valid-conditions-required');
   const results=rows.map(row=>evaluate(row,qs)),individual=qs.map((_,i)=>results.filter(r=>r.individual[i]).length),joint=results.filter(r=>r.joint).length;let conflict=null;
   if(!joint&&individual.every(Boolean))for(let n=2;n<=qs.length&&!conflict;n++)for(let mask=1;mask<1<<qs.length;mask++){const idx=qs.map((_,i)=>i).filter(i=>mask>>i&1);if(idx.length===n&&!rows.some(r=>evaluate(r,idx.map(i=>qs[i])).joint)){conflict=idx.map(i=>i+1);break;}}
   return structuredClone({status:'conditional-outer-inner-evidence',candidateCount:count,questions:qs,individual,joint,minimalConflict:conflict,rows:results,...meta});
  }
 });
}
