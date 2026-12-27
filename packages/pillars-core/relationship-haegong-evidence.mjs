import {chart,civilClockAt,natalClockCoverageFor,birthSolarMinuteBoundary} from './index.mjs';
import {natalInteractionRulesFor} from './natal-interactions.mjs';
import {voidBranchesFor} from './void-branches.mjs';
import {cheoneulFor} from './day-stem-markers.mjs';
const people=['A','B'],positions=['year','month','day','hour'],roster=people.flatMap(person=>positions.map(p=>person+'/'+p)),DAY=86400000,HOUR=3600000;
const familyRules={harmony:['six-harmony','three-harmony','seasonal-meeting'],clash:['six-clash'],punishment:['mutual-punishment','self-punishment','punishment-trio']};
const signature=p=>positions.map(k=>p[k].pillar).join('|');
const localKey=(wall,rule)=>[Math.floor((wall+(rule==='late-rat'?HOUR:0))/DAY),Math.floor((wall+HOUR)/(2*HOUR))];
function domain(birth){
 const {birthDate,birthTime,zone,dayRule,fold,birthLongitude}=birth??{},input={birthDate,birthTime,zone,dayRule,fold,birthLongitude},r=chart(input);
 if(!birthTime)return {status:'checked',charts:natalClockCoverageFor(input).charts};
 const c=r.birthClock,start=Date.parse(c.utc),last=start+59999;
 if(c.status!=='resolved'||!Number.isSafeInteger(start)||!Number.isSafeInteger(c.pillarWall)||birthSolarMinuteBoundary(c))return {status:'withheld',reason:'recorded-minute-chart-unverified'};
 const end=civilClockAt(last,c.zone);if(end.date!==c.civilDate||end.time.slice(0,5)!==c.civilTime||end.offsetSeconds!==c.utcOffsetSeconds||JSON.stringify(localKey(c.pillarWall,r.dayRule))!==JSON.stringify(localKey(c.pillarWall+59999,r.dayRule)))return {status:'withheld',reason:'recorded-minute-chart-unverified'};
 return {status:'checked',charts:[r.pillars]};
}
const allowed=(scope,owner,slots)=>scope==='combined'||(scope==='own')===slots.every(p=>p.startsWith(owner+'/'));
const qkey=q=>[q.owner,q.anchor,q.target,q.scope,q.family].join('/');
function validate(q){return q&&people.includes(q.owner)&&['year','day'].includes(q.anchor)&&positions.includes(q.target)&&['own','cross','combined'].includes(q.scope)&&[...Object.keys(familyRules),'noble'].includes(q.family);}
function evidence(pair,q){
 const owner=pair[q.owner],reference=owner[q.anchor],target=q.owner+'/'+q.target,flag=voidBranchesFor(reference.stem,reference.branch).branches.map(x=>x.branch),branch=owner[q.target].branch;
 if(!flag.includes(branch))return {matchedVoid:false,voidPair:flag,witnesses:[]};
 const signs=Object.fromEntries(roster.map(s=>{const [p,k]=s.split('/');return [s,pair[p][k].branch];}));
 const witnesses=[];
 if(q.family==='noble'){
  if(q.scope!=='cross'&&cheoneulFor(owner.day.stem).branches.includes(branch))witnesses.push({id:'cheoneul',positions:[target],signs:[branch],referenceOwner:q.owner,referenceDayStem:owner.day.stem});
 }else{
  const others=roster.filter(s=>s!==target),append=slots=>{
   if(!allowed(q.scope,q.owner,slots))return;
   for(const rule of natalInteractionRulesFor('branch',...slots.map(p=>signs[p])))if(familyRules[q.family].includes(rule.id))witnesses.push({id:rule.id,positions:slots,signs:slots.map(p=>signs[p])});
  };
  for(let i=0;i<others.length;i++){append([target,others[i]]);for(let j=i+1;j<others.length;j++)append([target,others[i],others[j]]);}
 }
 return {matchedVoid:true,voidPair:flag,witnesses};
}
function minimalConflict(rows,count){
 if(rows.some(r=>r.joint)||!Array.from({length:count},(_,i)=>rows.some(r=>r.individual[i])).every(Boolean))return null;
 for(let k=2;k<=count;k++)for(let mask=1;mask<1<<count;mask++){
  const ids=Array.from({length:count},(_,i)=>i).filter(i=>mask>>i&1);if(ids.length!==k)continue;
  if(!rows.some(r=>ids.every(i=>r.individual[i])))return ids.map(i=>i+1);
 }
 return null;
}
/** The owner's own natal slot is the void target. Counterpart contact is a
 * distinct physical context, never substituted for an owner's natal or time
 * pillar. A noble marker is computed only from the owner's Day stem. */
export function prepareRelationshipVoidContacts(birthA,birthB){
 let a,b;try{a=domain(birthA);b=domain(birthB);}catch{return {status:'withheld',reason:'complete-checked-birth-domains-required'};}
 if(a.status!=='checked'||b.status!=='checked')return {status:'withheld',reason:{A:a.reason??null,B:b.reason??null}};
 if(!a.charts.length||!b.charts.length||a.charts.length>64||b.charts.length>64)return {status:'withheld',reason:'complete-checked-birth-domains-required'};
 const pairs=a.charts.flatMap(A=>b.charts.map(B=>({A,B,a:signature(A),b:signature(B)}))),cache=new Map();
 const view=Object.freeze({status:'prepared-relationship-evidence',coverageA:a.charts.length,coverageB:b.charts.length,candidatePairs:pairs.length,
  query(questions){
   if(!Array.isArray(questions)||!questions.length||questions.length>4||questions.some(q=>!validate(q))||new Set(questions.map(qkey)).size!==questions.length)return {status:'withheld',reason:'choose-one-to-four-distinct-owner-anchored-conditions'};
   const columns=questions.map(q=>{const k=qkey(q);if(!cache.has(k))cache.set(k,pairs.map(p=>evidence(p,q)));return cache.get(k);});
   const rows=pairs.map((p,i)=>{const checks=columns.map(col=>col[i]),individual=checks.map(c=>c.witnesses.length>0);return {a:p.a,b:p.b,individual,joint:individual.every(Boolean),evidence:structuredClone(checks)};});
   return {status:'relationship-void-contact-evidence-only',questions:questions.map(q=>({owner:q.owner,anchor:q.anchor,target:q.target,scope:q.scope,family:q.family})),rows,candidatePairs:rows.length,individual:questions.map((_,i)=>rows.filter(r=>r.individual[i]).length),joint:rows.filter(r=>r.joint).length,minimalConflict:minimalConflict(rows,questions.length),actualVoidRemoval:'unresolved',countsAreProbabilities:false};
  }});return view;
}
