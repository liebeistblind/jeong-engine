import test from 'node:test';import assert from 'node:assert/strict';
import {chart,natalClockCoverageFor} from './index.mjs';
import {prepareNatalVaultEvidence as prepare} from './natal-vault-candidate-domain.mjs';
import {natalVaultContactEvidence as evidence} from './natal-vault-contact-evidence.mjs';
const pos=['year','month','day','hour'],phase={Jin:'Water',Sul:'Fire',Chuk:'Metal',Mi:'Wood'};
const stems={Gap:'Wood',Eul:'Wood',Byeong:'Fire',Jeong:'Fire',Mu:'Earth',Gi:'Earth',Gyeong:'Metal',Sin:'Metal',Im:'Water',Gye:'Water'};
const hidden={Ja:['Im',null,'Gye'],Chuk:['Gye','Sin','Gi'],In:['Mu','Byeong','Gap'],Myo:['Gap',null,'Eul'],Jin:['Eul','Gye','Mu'],Sa:['Mu','Gyeong','Byeong'],O:['Byeong','Gi','Jeong'],Mi:['Jeong','Eul','Gi'],Sin:['Mu','Im','Gyeong'],Yu:['Gyeong',null,'Sin'],Sul:['Sin','Jeong','Mu'],Hae:['Mu','Gap','Im']};
const roles=['carryover','intermediate','principal'],sort=x=>x.split(' ').sort().join(' ');
const rules={
 'six-clash':['Ja O','Chuk Mi','In Sin','Myo Yu','Jin Sul','Sa Hae'],
 'punishment-pair':['In Sa','Sa Sin','In Sin','Chuk Sul','Sul Mi','Chuk Mi'],
 'punishment-trio':['In Sa Sin','Chuk Sul Mi'],
 'self-punishment':['Jin Jin','O O','Yu Yu','Hae Hae'],
 'six-break':['Ja Yu','Chuk Jin','In Hae','Myo O','Sa Sin','Mi Sul'],
 'three-harmony':new Map([['Sin Ja Jin','Water'],['Hae Myo Mi','Wood'],['In O Sul','Fire'],['Sa Yu Chuk','Metal']].map(([k,v])=>[sort(k),v])),
 'seasonal-meeting':new Map([['In Myo Jin','Wood'],['Sa O Mi','Fire'],['Sin Yu Sul','Metal'],['Hae Ja Chuk','Water']].map(([k,v])=>[sort(k),v]))
};
const allRules=Object.fromEntries(Object.entries(rules).map(([k,v])=>[k,v instanceof Map?v:new Set(v.map(sort))]));
function independent(p,target){
 const known=pos.filter(k=>p[k]),unknown=pos.filter(k=>!p[k]),br=p[target].branch,storedPhase=phase[br],stored=hidden[br].flatMap((s,i)=>stems[s]===storedPhase?[{id:target+'/hidden/'+roles[i],stem:s,role:roles[i],element:storedPhase}]:[]);
 const contacts=[],groups=[],others=new Set();
 for(let mask=1;mask<16;mask++){
  const ks=pos.filter((_,i)=>(mask>>i&1));if(!ks.includes(target)||ks.length<2||ks.length>3||ks.some(k=>!known.includes(k)))continue;
  const pattern=ks.map(k=>p[k].branch).sort().join(' '),participants=ks.map(position=>({position,sign:p[position].branch})),adjacent=ks.every((k,i)=>!i||pos.indexOf(k)===pos.indexOf(ks[i-1])+1);
  for(const [rule,patterns] of Object.entries(allRules))if(patterns.has(pattern)){
   const id=['branch',rule,...participants.map(x=>x.position+'/'+x.sign)].join('/');
   if(patterns instanceof Map){const phase=patterns.get(pattern);groups.push({id,rule,phase,adjacent,participants,sameStoredPhase:phase===storedPhase});}
   else{contacts.push({id,rule,adjacent,participants});for(const k of ks)if(k!==target)others.add(k);}
  }
 }
 const rootDependence=known.flatMap(k=>{
  const stem=p[k].stem,all=known.flatMap(b=>hidden[p[b].branch].flatMap((h,i)=>h&&stems[h]===stems[stem]?[{id:b+'/hidden/'+roles[i],position:b,exact:h===stem}]:[]));
  const at=all.filter(x=>x.position===target),outside=all.filter(x=>x.position!==target);if(!at.length)return [];
  const ids=(xs,exact)=>xs.filter(x=>x.exact===exact).map(x=>x.id);
  return [{stem:k+'/stem',exactAtTarget:ids(at,true),samePhaseAtTarget:ids(at,false),exactOutsideTarget:ids(outside,true),samePhaseOutsideTarget:ids(outside,false),unknownPositions:unknown}];
 });
 const status=contacts.length?groups.length?'contact-and-full-group':'contact-only':groups.length?'full-group-only':unknown.length?'no-checked-contact-open-coverage':'no-checked-contact';
 return {id:target+'/branch',position:target,branch:br,storedPhase,stored,contacts,groups,rootDependence,distinctContactPositions:[...others],status,coverage:unknown.length?'partial':'complete',actualOpening:'not-established',actualRootDamage:'not-established'};
}
function sorted(q){return {...q,contacts:[...q.contacts].sort((a,b)=>a.id.localeCompare(b.id)),groups:[...q.groups].sort((a,b)=>a.id.localeCompare(b.id)),distinctContactPositions:[...q.distinctContactPositions].sort()};}
test('independent physical storage, every pair/trio contact, visible root dependency and unknown target checks',()=>{
 let charts=0,targets=0,contacts=0,groupAndContact=0,adj=0,remote=0,uniqueExact=0,survivingExact=0,partial=0,dup=0,example=null;
 for(let y=1980;y<2025;y+=4)for(let m=1;m<=12;m++)for(const t of ['02:10','10:10','18:10']){
  const p=chart({birthDate:y+'-'+String(m).padStart(2,'0')+'-18',birthTime:t,zone:'Asia/Seoul'}).pillars;charts++;
  for(const omit of [null,'hour','month']){
   const q={...p};if(omit)delete q[omit];const v=evidence(q),known=pos.filter(k=>q[k]),xs=known.filter(k=>phase[q[k].branch]);assert.deepEqual(v.unknownPositions,pos.filter(k=>!q[k]));assert.deepEqual(v.candidates.map(c=>c.position),xs);
   for(const c of v.candidates){targets++;assert.deepEqual(sorted(c),sorted(independent(q,c.position)));assert.equal(c.stored.length,1);if(omit)partial++;contacts+=c.contacts.length;for(const x of c.contacts){if(x.adjacent)adj++;else remote++;}
    if(c.contacts.length&&c.groups.length){groupAndContact++;example??={birth:y+'-'+String(m).padStart(2,'0')+'-18',clock:t,position:c.position,branch:c.branch,contacts:c.contacts,groups:c.groups};}
    for(const x of c.rootDependence)if(x.exactAtTarget.length){if(x.exactOutsideTarget.length)survivingExact++;else if(!x.unknownPositions.length)uniqueExact++;}
    if(xs.some(k=>k!==c.position&&q[k].branch===c.branch))dup++;
   }
  }
 }
 assert.equal(charts,432);assert.ok(targets&&contacts&&groupAndContact&&adj&&remote&&uniqueExact&&survivingExact&&partial&&dup);console.log(JSON.stringify({charts,targets,contacts,groupAndContact,adj,remote,uniqueExact,survivingExact,partial,dup,example}));
});
test('evidence is detached, partial absence is open, storage evidence is not outcome',()=>{
 const p=chart({birthDate:'1994-03-18',birthTime:'16:10',zone:'Asia/Seoul'}).pillars;
 const v=evidence(p);assert.ok(v.candidates.length);const saved=structuredClone(v);v.candidates[0].stored[0].stem='bad';assert.deepEqual(evidence(p),saved);
 const partial=structuredClone(p);delete partial.hour;const a=evidence(partial);assert.equal(a.candidates[0].coverage,'partial');assert.equal(a.candidates[0].status,'no-checked-contact-open-coverage');assert.equal(a.actualOpening,'not-established');assert.equal(a.actualRootDamage,'not-established');
});

const kinds=['any-contact','clash','punishment','break','full-group','contact-and-full-group','stored-phase-full-group','exclusive-exact-root','other-exact-root'];
function checkCondition(p,q){
 if(!phase[p[q.position].branch]||(q.phase&&q.phase!=='any'&&phase[p[q.position].branch]!==q.phase))return false;
 const x=independent(p,q.position);
 switch(q.kind){
  case 'any-contact':return !!x.contacts.length;
  case 'clash':return x.contacts.some(c=>c.rule==='six-clash');
  case 'punishment':return x.contacts.some(c=>c.rule.includes('punishment'));
  case 'break':return x.contacts.some(c=>c.rule==='six-break');
  case 'full-group':return !!x.groups.length;
  case 'contact-and-full-group':return !!x.contacts.length&&!!x.groups.length;
  case 'stored-phase-full-group':return x.groups.some(g=>g.sameStoredPhase);
  case 'exclusive-exact-root':return x.rootDependence.some(r=>r.exactAtTarget.length&&!r.exactOutsideTarget.length);
  case 'other-exact-root':return x.rootDependence.some(r=>r.exactAtTarget.length&&r.exactOutsideTarget.length);
 }
}
test('actual complete chart candidates distinguish individual vault conditions from joint physical evidence',()=>{
 const common={birthTime:'',zone:'Asia/Seoul',dayRule:'late-rat'},fixtures=[{...common,birthDate:'1994-03-18'},{...common,birthDate:'1994-04-05'},{...common,birthDate:'1984-11-18'},{...common,birthDate:'2000-01-01',birthLongitude:127.47},{...common,birthDate:'1988-07-01'},{...common,birthDate:'1994-03-18',birthTime:'16:10'}];
 const options=pos.flatMap(position=>kinds.map(kind=>({position,kind})));
 const combos=options.map(x=>[x]);for(let i=0;i<options.length;i++)for(let j=i+1;j<options.length;j++)combos.push([options[i],options[j]]);
 for(const p of pos)for(const phase of ['Wood','Fire','Earth','Metal','Water'])combos.push([{position:p,kind:'any-contact',phase}]);
 let checks=0,independentMatches=0,joint=0,conflicts=0,ex=null;
 for(const b of fixtures){const p=prepare(b),charts=b.birthTime?[chart(b).pillars]:natalClockCoverageFor(b).charts;assert.equal(p.status,'prepared-vault-evidence');assert.equal(p.candidateCount,charts.length);
  for(const q of combos){const r=p.query(q),expected=charts.map(c=>q.map(x=>checkCondition(c,x)));assert.deepEqual(r.rows.map(x=>x.individual),expected);assert.deepEqual(r.rows.map(x=>x.joint),expected.map(x=>x.every(Boolean)));assert.equal(r.joint,expected.filter(x=>x.every(Boolean)).length);assert.deepEqual(r.individual,q.map((_,i)=>expected.filter(x=>x[i]).length));checks+=charts.length;independentMatches+=r.individual.reduce((a,b)=>a+b,0);joint+=r.joint;
   if(r.minimalConflict){conflicts++;assert.equal(r.joint,0);assert.ok(r.individual.every(x=>x));ex??={birth:b.birthDate,questions:q,individual:r.individual,joint:r.joint};}
  }
 }
 assert.ok(checks>30000&&joint&&conflicts);console.log(JSON.stringify({checks,independentMatches,joint,conflicts,exampleConflict:ex}));
 const p=prepare(fixtures[0]),q=[{position:'year',kind:'exclusive-exact-root'}],r=p.query(q),saved=structuredClone(r);r.rows[0].evidence[0].stored[0].stem='bad';assert.deepEqual(p.query(q),saved);assert.equal(p.query([q[0],q[0]]).status,'withheld');assert.equal(prepare({...common,birthDate:'1994-04-05',birthTime:'09:31'}).status,'withheld');
});
