import {chart,civilClockAt,natalClockCoverageFor,birthSolarMinuteBoundary} from './index.mjs';
import {natalVaultContactContrast} from './natal-vault-contact-contrast.mjs';
const pos=['year','month','day','hour'],phases=['Wood','Fire','Earth','Metal','Water'],keys=['vault-present','any-contact','clash','punishment','break','full-group','contact-and-full-group','stored-phase-full-group','exclusive-exact-root','other-exact-root'];
const HOUR=3600000,DAY=86400000,localKey=(wall,rule)=>[Math.floor((wall+(rule==='late-rat'?HOUR:0))/DAY),Math.floor((wall+HOUR)/(2*HOUR))];
const signature=p=>pos.map(k=>p[k].pillar).join('|');
function checkedDomain(birth){
 const r=chart(birth);
 if(!birth.birthTime)return natalClockCoverageFor(birth).charts;
 const c=r.birthClock,start=Date.parse(c?.utc),end=Number.isSafeInteger(start)?civilClockAt(start+59999,c.zone):null;
 if(c?.status!=='resolved'||!end||!Number.isSafeInteger(c.pillarWall)||birthSolarMinuteBoundary(c)||end.date!==c.civilDate||end.time.slice(0,5)!==c.civilTime||end.offsetSeconds!==c.utcOffsetSeconds||JSON.stringify(localKey(c.pillarWall,r.dayRule))!==JSON.stringify(localKey(c.pillarWall+59999,r.dayRule)))return null;
 return [r.pillars];
}
const key=q=>[q.position,q.kind,q.phase??'any'].join('/');
const valid=q=>q&&pos.includes(q.position)&&keys.includes(q.kind)&&(!q.phase||q.phase==='any'||phases.includes(q.phase));
const meets=(row,q)=>{
 if(!row||q.phase&&q.phase!=='any'&&row.storedPhase!==q.phase)return false;
 switch(q.kind){
 case 'vault-present':return true;
 case 'any-contact':return row.contacts.length>0;
 case 'clash':return row.contacts.some(c=>c.rule==='six-clash');
 case 'punishment':return row.contacts.some(c=>c.rule==='punishment-pair'||c.rule==='punishment-trio'||c.rule==='self-punishment');
 case 'break':return row.contacts.some(c=>c.rule==='six-break');
 case 'full-group':return row.groups.length>0;
 case 'contact-and-full-group':return row.contacts.length>0&&row.groups.length>0;
 case 'stored-phase-full-group':return row.groups.some(c=>c.sameStoredPhase);
 case 'exclusive-exact-root':return row.rootDependence.some(r=>r.exactAtTarget.length>0&&r.exactOutsideTarget.length===0&&r.unknownPositions.length===0);
 case 'other-exact-root':return row.rootDependence.some(r=>r.exactAtTarget.length>0&&r.exactOutsideTarget.length>0);
 default:return false;
 }
};
function conflict(rows,n){
 if(rows.some(r=>r.joint)||!Array.from({length:n},(_,i)=>rows.some(r=>r.individual[i])).every(Boolean))return null;
 for(let count=2;count<=n;count++)for(let mask=1;mask<(1<<n);mask++){
  const ids=Array.from({length:n},(_,i)=>i).filter(i=>mask>>i&1);
  if(ids.length===count&&!rows.some(r=>ids.every(i=>r.individual[i])))return ids.map(i=>i+1);
 }
 return null;
}
/** Same feasible, complete chart; predicates describe physical evidence, not actual opening/damage. */
export function prepareNatalVaultEvidence(birth){
 let charts;try{charts=checkedDomain(birth);}catch{return {status:'withheld',reason:'complete-chart-domain-required'};}
 if(!Array.isArray(charts)||!charts.length||charts.length>64||charts.some(p=>!p||pos.some(k=>!p[k]?.pillar)))return {status:'withheld',reason:'complete-chart-domain-required'};
 const roster=charts.map(p=>({signature:signature(p),evidence:natalVaultContactContrast(p)}));
 if(new Set(roster.map(r=>r.signature)).size!==roster.length||roster.some(r=>r.evidence.unknownPositions.length))return {status:'withheld',reason:'complete-chart-domain-required'};
 return Object.freeze({status:'prepared-vault-evidence',candidateCount:roster.length,
  query(questions){
   if(!Array.isArray(questions)||!questions.length||questions.length>4||questions.some(q=>!valid(q))||new Set(questions.map(key)).size!==questions.length)return {status:'withheld',reason:'one-to-four-distinct-vault-conditions'};
   const rows=roster.map(r=>{
    const evidence=questions.map(q=>r.evidence.candidates.find(x=>x.position===q.position)??null),individual=evidence.map((e,i)=>meets(e,questions[i]));
    const joint=individual.every(Boolean);const contrasts=joint?[...new Map(evidence.filter(e=>e?.structural).map(e=>[e.id,{id:e.id,structural:e.structural,visibility:e.visibility,rootAlternatives:e.rootAlternatives}])).values()]:[];return {signature:r.signature,individual,joint,evidence:structuredClone(evidence),jointSinglePositionContrasts:structuredClone(contrasts),jointContrastScope:'individual-target-hypotheses-not-combined-effects'};
   });
   return {status:'vault-evidence-conditions',candidateCount:rows.length,individual:questions.map((q,i)=>rows.filter(r=>r.individual[i]).length),joint:rows.filter(r=>r.joint).length,minimalConflict:conflict(rows,questions.length),rows,countsAreProbabilities:false,actualOpening:'not-established',actualRootDamage:'not-established'};
  }
 });
}
