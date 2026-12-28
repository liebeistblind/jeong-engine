import {natalVoidClimateSensitivity,pairedClimateStructuralEnvelope} from './natal-void-climate-sensitivity.mjs';
import {structuralStrength} from './natal-structural-strength.mjs';
import {chart,civilClockAt,natalClockCoverageFor,birthSolarMinuteBoundary,natalRootExposureFor,hiddenStemsFor,seasonalPhaseFor} from './index.mjs';
import {natalInteractionRulesFor} from './natal-interactions.mjs';
import {voidBranchesFor} from './void-branches.mjs';
import {cheoneulFor} from './day-stem-markers.mjs';
const positions=['year','month','day','hour'],anchors=['year','day'],DAY=86400000,HOUR=3600000;
const families={harmony:['six-harmony','three-harmony','seasonal-meeting'],clash:['six-clash'],punishment:['mutual-punishment','self-punishment','punishment-trio']};
const signature=p=>positions.map(k=>p[k].pillar).join('|');
const localKey=(wall,rule)=>[Math.floor((wall+(rule==='late-rat'?HOUR:0))/DAY),Math.floor((wall+HOUR)/(2*HOUR))];
function domain(birth){
 const r=chart(birth);
 if(!birth.birthTime)return {status:'checked',charts:natalClockCoverageFor(birth).charts};
 const c=r.birthClock,start=Date.parse(c.utc),end=Number.isSafeInteger(start)?civilClockAt(start+59999,c.zone):null;
 if(c.status!=='resolved'||!end||!Number.isSafeInteger(c.pillarWall)||birthSolarMinuteBoundary(c)||end.date!==c.civilDate||end.time.slice(0,5)!==c.civilTime||end.offsetSeconds!==c.utcOffsetSeconds||JSON.stringify(localKey(c.pillarWall,r.dayRule))!==JSON.stringify(localKey(c.pillarWall+59999,r.dayRule)))return {status:'withheld'};
 return {status:'checked',charts:[r.pillars]};
}
const key=q=>[q.anchor,q.target,q.contact].join('/');
const valid=q=>q&&anchors.includes(q.anchor)&&positions.includes(q.target)&&['any',...Object.keys(families),'noble'].includes(q.contact);
function condition(p,q){
 const r=p[q.anchor],target=p[q.target],voidPair=voidBranchesFor(r.stem,r.branch).branches.map(v=>v.branch),matchedVoid=voidPair.includes(target.branch),witnesses=[];
 if(!matchedVoid)return {matchedVoid,voidPair,witnesses,met:false};
 if(q.contact==='any')return {matchedVoid,voidPair,witnesses,met:true};
 if(q.contact==='noble'){
  if(cheoneulFor(p.day.stem).branches.includes(target.branch))witnesses.push({id:'cheoneul',positions:[q.target],signs:[target.branch],dayStem:p.day.stem});
 }else{
  const others=positions.filter(x=>x!==q.target),append=slots=>{for(const match of natalInteractionRulesFor('branch',...slots.map(x=>p[x].branch)))if(families[q.contact].includes(match.id))witnesses.push({id:match.id,positions:slots,signs:slots.map(x=>p[x].branch)});};
  for(let i=0;i<others.length;i++){append([q.target,others[i]]);for(let j=i+1;j<others.length;j++)append([q.target,others[i],others[j]]);}
 }
 return {matchedVoid,voidPair,witnesses,met:witnesses.length>0};
}
function rootScope(physical,stemPosition,omitted){
 const r=physical.roots.find(x=>x.position===stemPosition);if(!r?.reference)return null;
 const make=kind=>{
  const all=r.byBranch.flatMap(b=>(b.hidden??[]).filter(h=>h.kind===kind).map(h=>({id:h.id,position:b.position,stem:physical.witnesses[h.id].stem})));
  const removed=all.filter(x=>omitted.includes(x.position)),retained=all.filter(x=>!omitted.includes(x.position));
  return {baseline:all,atHypotheticallyOmittedPositions:removed,retained,conditionalState:retained.length?'retained':all.length?'no-retained-root-under-hypothesis':'no-root-in-baseline'};
 };
 return {stem:physical.witnesses[r.reference].stem,exact:make('exact-stem-root'),samePhase:make('same-phase-root')};
}
// The structural profile is the existing proposed model, with unchanged weights.
// This is a matched counterfactual on one actual natal candidate, not an effect.
function structuralPair(physical,season,baseline,omitted){
 if(!baseline.result)return {status:'withheld',profile:baseline.profile,baseline:null,after:null,difference:null};
 if(omitted===null)return {status:'condition-not-met',profile:baseline.profile,baseline:{...baseline.result},after:null,difference:null,season:{...baseline.season}};
 const after=structuralStrength({},physical,season,{excludedBranches:omitted.map(p=>p+'/branch')});
 if(!after.result||after.profile!==baseline.profile||after.result.denominator!==baseline.result.denominator||JSON.stringify(after.season)!==JSON.stringify(baseline.season))return {status:'withheld',profile:baseline.profile,baseline:{...baseline.result},after:null,difference:null};
 const branchRows=baseline.branches.map((b,i)=>({id:b.witness,baseline:b.contribution,after:after.branches[i].contribution,removed:!after.branches[i].active}));
 const stemRows=baseline.stems.map((b,i)=>({id:b.witness,baseline:b.contribution,after:after.stems[i].contribution,baselineTier:b.rootTier,afterTier:after.stems[i].rootTier,retainedExactRoots:[...after.stems[i].exactRoots],retainedSamePhaseRoots:[...after.stems[i].samePhaseRoots]}));
 const difference=after.result.numerator-baseline.result.numerator;if([...branchRows,...stemRows].reduce((n,r)=>n+r.after-r.baseline,0)!==difference)throw Error('Physical strength sensitivity did not reconcile');
 return {status:'counterfactual-only',profile:baseline.profile,season:{...baseline.season},baseline:{...baseline.result},after:{...after.result},difference,branchRows,stemRows,actualStrengthEffect:'not-established'};
}
function structuralEnvelope(rows){
 const matching=rows.filter(r=>r.joint),modeled=matching.filter(r=>r.structural.status==='counterfactual-only');
 const range=xs=>xs.length?{min:Math.min(...xs),max:Math.max(...xs)}:null;
 return {status:matchedStatus(matching.length,modeled.length),matchedCandidateCount:matching.length,modeledCandidateCount:modeled.length,withheldCandidateCount:matching.length-modeled.length,baselineNumerator:range(modeled.map(r=>r.structural.baseline.numerator)),afterNumerator:range(modeled.map(r=>r.structural.after.numerator)),pairedDifference:range(modeled.map(r=>r.structural.difference)),gradeBefore:[...new Set(modeled.map(r=>r.structural.baseline.grade))],gradeAfter:[...new Set(modeled.map(r=>r.structural.after.grade))],directionCounts:{increased:modeled.filter(r=>r.structural.difference>0).length,decreased:modeled.filter(r=>r.structural.difference<0).length,unchanged:modeled.filter(r=>r.structural.difference===0).length},countsAreProbabilities:false,modelInterpretation:'counterfactual-only'};
}
const matchedStatus=(all,modeled)=>!all?'no-matching-candidates':modeled===all?'modeled-matching-candidates':modeled?'partially-modeled-matching-candidates':'withheld-matching-candidates';
function minimalConflict(rows,n){
 if(rows.some(r=>r.joint)||!Array.from({length:n},(_,i)=>rows.some(r=>r.individual[i])).every(Boolean))return null;
 for(let k=2;k<=n;k++)for(let mask=1;mask<1<<n;mask++){const ids=Array.from({length:n},(_,i)=>i).filter(i=>mask>>i&1);if(ids.length===k&&!rows.some(r=>ids.every(i=>r.individual[i])))return ids.map(i=>i+1);}
 return null;
}
/** A conditional thought experiment: if selected void-associated physical
 * branch positions were omitted, which actual roots would remain? No rule
 * declares actual void suppression/removal or changes strength. */
export function prepareNatalVoidRootContext(birth){
 let d;try{d=domain(birth);}catch{return {status:'withheld',reason:'complete-natal-domain-required'};}
 if(d.status!=='checked'||!d.charts.length||d.charts.length>64)return {status:'withheld',reason:'complete-natal-domain-required'};
 const roster=d.charts.map(p=>{const physical=natalRootExposureFor({pillars:p,hiddenStems:{byPillar:Object.fromEntries(positions.map(k=>[k,hiddenStemsFor(p[k].branch)]))}}),season=seasonalPhaseFor(p.day.stem,p.month.branch),baseline=structuralStrength({},physical,season);return {p,signature:signature(p),physical,season,baseline};}),cache=new Map();
 if(roster.some(r=>positions.some(p=>!r.physical.witnesses[p+'/stem']||!r.physical.exposures.find(x=>x.position===p)?.roster)))return {status:'withheld',reason:'complete-physical-domain-required'};
 return Object.freeze({status:'prepared-natal-void-root-context',candidateCount:roster.length,
  query(questions,stemPosition='day'){
   if(!positions.includes(stemPosition)||!Array.isArray(questions)||!questions.length||questions.length>4||questions.some(q=>!valid(q))||new Set(questions.map(key)).size!==questions.length)return {status:'withheld',reason:'one-to-four-distinct-conditions-and-visible-stem-required'};
   const columns=questions.map(q=>{const k=key(q);if(!cache.has(k))cache.set(k,roster.map(r=>condition(r.p,q)));return cache.get(k);});
   const rows=roster.map((r,i)=>{
    const evidence=columns.map(c=>structuredClone(c[i])),individual=evidence.map(c=>c.met),joint=individual.every(Boolean);
    // A branch counted through two independent void anchors is still one
    // physical branch. This is an explicit hypothesis, not the actual change.
    const omitted=joint?positions.filter(p=>questions.some(q=>q.target===p)):null;
    const roots=rootScope(r.physical,stemPosition,omitted??[]);
    return {signature:r.signature,individual,joint,evidence,hypotheticalOmittedPositions:omitted,roots:joint?roots:null,baseline:rootScope(r.physical,stemPosition,[]),structural:structuralPair(r.physical,r.season,r.baseline,omitted),climate:joint?natalVoidClimateSensitivity(r.p,omitted):null};
   });
   return {status:'conditional-root-omission-evidence',candidateCount:rows.length,individual:questions.map((_,i)=>rows.filter(r=>r.individual[i]).length),joint:rows.filter(r=>r.joint).length,minimalConflict:minimalConflict(rows,questions.length),rows,countsAreProbabilities:false,actualVoidRemoval:'unresolved',actualRootSuppression:'not-established',strengthChange:'counterfactual-sensitivity-only',structuralEnvelope:structuralEnvelope(rows),pairedClimateStructuralEnvelope:pairedClimateStructuralEnvelope(rows)};
  }});
}
