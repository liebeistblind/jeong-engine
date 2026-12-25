import test from 'node:test';import assert from 'node:assert/strict';
import {chart,natalRootExposureFor,hiddenStemsFor,dayPillarReferenceFor} from './index.mjs';
import {analyzeTimingLayers,comparePersonalTimingObservations} from './timing-analysis.mjs';
import {physicalPeriodWitnesses,periodRootExposure,comparePeriodRootExposure,compactPeriodRootExposure,restorePeriodRootExposure} from './timing-root-exposure.mjs';
const birth={birthDate:'1994-01-01',birthTime:'04:10',zone:'Asia/Seoul'},opt={direction:'forward',order:1};
const real=(b,date,options=opt)=>{const natal=natalRootExposureFor(chart(b)),context=analyzeTimingLayers(b,{date,time:'12:00'},options).balanceContext;return {natal,context,view:periodRootExposure(natal,context)};};
const states=x=>x.context.routes.map(r=>r.state);
const group=(x,l,p,d)=>x.groups.find(g=>g.level===l&&g.position===p&&g.direction===d);
test('two real observations have the same confirmed four routes but an exact root becomes its polarity counterpart',()=>{
 const a=real(birth,'2024-07-07'),b=real(birth,'2024-07-08');
 assert.deepEqual(states(a),states(b));assert.ok(states(a).every(r=>r==='confirmed'));
 const id='ilun/stem/visible→month/hidden/carryover';
 assert.equal(a.view.witnesses[a.view.pairs[id].visible].stem,'Im');assert.equal(b.view.witnesses[b.view.pairs[id].visible].stem,'Gye');
 assert.equal(a.view.pairs[id].rootKind,'exact-stem-root');assert.equal(a.view.pairs[id].exposureKind,'exact-stem-exposure');
 assert.equal(b.view.pairs[id].rootKind,'same-phase-root');assert.equal(b.view.pairs[id].exposureKind,'same-phase-exposure');
 const diff=comparePeriodRootExposure(a.view,b.view);
 const g=group(diff,'ilun','month','period-to-natal');assert.equal(g.status,'same-kinds-different-pairs');assert.deepEqual(g.oldKinds,g.newKinds);
 const pair=g.pairChanges.find(p=>p.id===id);assert.equal(pair.status,'kind-changed');assert.equal(pair.before.rootKind,'exact-stem-root');assert.equal(pair.after.rootKind,'same-phase-root');
});
test('same root categories do not imply same actual physical source or continuous presence',()=>{
 const a=real(birth,'2024-07-01'),b=real(birth,'2024-07-02');assert.deepEqual(states(a),states(b));
 const diff=comparePeriodRootExposure(a.view,b.view);
 const g=group(diff,'ilun','day','period-to-natal');assert.equal(g.status,'same-kinds-different-pairs');
 assert.deepEqual(g.oldKinds,g.newKinds);assert.ok(g.oldKinds.includes('resource-support'));
 assert.equal(a.view.witnesses['ilun/stem/visible'].stem,'Byeong');assert.equal(b.view.witnesses['ilun/stem/visible'].stem,'Jeong');
});
test('32 directed groups preserve distinct visible/hidden physical sources and exact rosters across 12 actual dates',()=>{
 for(let i=0;i<12;i++){
  const date=new Date(Date.UTC(2024,6,i+1)).toISOString().slice(0,10),{context,view}=real(birth,date);
  assert.equal(view.groups.length,32);const seen=[];
  for(const g of view.groups){if(g.status!=='checked'){assert.equal(g.pairIds,null);continue;}
   const hidden=g.direction==='period-to-natal'?view.witnesses[g.pairIds[0].split('→')[1]].branch:context.at[g.level].pillar.split(' ')[1];
   assert.equal(g.pairIds.length,hiddenStemsFor(hidden).length);
   for(const id of g.pairIds){seen.push(id);const {visible,hidden,rootKind,exposureKind}=view.pairs[id],a=view.witnesses[visible],b=view.witnesses[hidden];assert.equal(a.axis,'stem');assert.ok(['branch','hidden'].includes(b.axis));assert.equal(a.stem===b.stem,rootKind==='exact-stem-root');assert.equal(rootKind==='exact-stem-root',exposureKind==='exact-stem-exposure');if(rootKind==='resource-support')assert.equal(exposureKind,'no-match');}
  }
  assert.equal(new Set(seen).size,seen.length);assert.equal(Object.keys(view.pairs).length,seen.length);
 }
});
test('selected reference decade is not used, and omitted actual Daeun is withheld',()=>{
 const b={birthDate:'2000-01-11',birthTime:'10:10',zone:'Asia/Seoul'},a=real(b,'2024-07-05');
 assert.equal(a.context.at.daeun.pillar,'Gi Myo');assert.equal(a.view.witnesses['daeun/stem/visible'].stem,'Gi');
 const off=real(b,'2024-07-06',{});assert.ok(off.view.groups.filter(g=>g.level==='daeun').every(g=>g.status==='withheld'));
 const diff=comparePeriodRootExposure(a.view,off.view);assert.ok(diff.groups.filter(g=>g.level==='daeun').every(g=>g.status==='withheld'));
});
test('uncertain natal month and hour are not converted to checked absence',()=>{
 const minute=real({birthDate:'1994-04-05',birthTime:'09:31',zone:'Asia/Seoul'},'2024-07-05');
 assert.ok(minute.view.groups.filter(g=>g.position==='month').every(g=>g.status==='withheld'));
 assert.ok(minute.view.groups.filter(g=>g.level==='daeun').every(g=>g.status==='withheld'));
 const hour=real({...birth,birthTime:''},'2024-07-05');
 assert.ok(hour.view.groups.filter(g=>g.position==='hour').every(g=>g.status==='withheld'));
 assert.ok(hour.view.groups.some(g=>g.position==='month'&&g.level==='ilun'&&g.status==='checked'));
});
test('a different natal basis is rejected instead of comparing endpoints across separate charts',()=>{
 const a=real(birth,'2024-07-01'),b=real({...birth,birthTime:'06:10'},'2024-07-02');
 assert.deepEqual(comparePeriodRootExposure(a.view,b.view),{status:'incompatible-natal-basis',groups:null});
});

test('a contradictory observed roster does not acquire a confirmed root or exposure',()=>{
 const {natal,context}=real(birth,'2024-07-07');
 const bad=structuredClone(context);bad.at.ilun.witnesses['ilun/stem/visible'].phase='Fire';
 const x=periodRootExposure(natal,bad);
 assert.ok(x.groups.filter(g=>g.level==='ilun').every(g=>g.status==='withheld'&&g.pairIds===null));
 assert.ok(Object.keys(x.pairs).every(id=>!id.includes('ilun/')));
});

test('compact entries reconstruct the same witnessed result; wrong scope and invalid kind fail closed',()=>{
 for(const [b,date,opt] of [[birth,'2024-07-07',undefined],[{...birth,birthTime:''},'2024-07-08',{}],[{birthDate:'1994-04-05',birthTime:'09:31',zone:'Asia/Seoul'},'2024-07-05',undefined]]){
  const x=real(b,date,opt).view,compact=compactPeriodRootExposure(x);
  assert.deepEqual(restorePeriodRootExposure(compact,x.witnesses),x);
  const bad=structuredClone(compact);bad.pairs[0][2]=(bad.pairs[0][2]+1)%5;assert.equal(restorePeriodRootExposure(bad,x.witnesses),null);
  const crossed=structuredClone(compact),first=crossed.groups.find(g=>g[3]?.length),other=crossed.groups.find(g=>g[3]?.length&&g[1]!==first[1]);first[3]=other[3];assert.equal(restorePeriodRootExposure(crossed,x.witnesses),null);
 }
});

test('ambiguous natal Day Stem leaves independently observed period and known Year/Month physical contacts intact',()=>{
 const input={birthDate:'1994-03-18',birthTime:'',dayRule:'late-rat',zone:'Asia/Seoul'};
 const a=real(input,'2024-07-07',{}),b=real(input,'2024-07-08',{});
 assert.equal(a.context.natalBasis.anchor,null);
 for(const l of ['seun','wolun','ilun']){
  assert.equal(a.context.at[l].status,'anchor-withheld');
  assert.equal(a.context.at[l].roles,null);
  for(const position of ['year','month'])for(const direction of ['period-to-natal','natal-to-period']){
   const row=group(a.view,l,position,direction);assert.equal(row.status,'checked');
   assert.ok(row.pairIds.length>0);
  }
  for(const position of ['day','hour'])assert.ok(a.view.groups.filter(g=>g.level===l&&g.position===position).every(g=>g.status==='withheld'));
  assert.ok(Object.values(a.view.witnesses).filter(w=>w.source===l).every(w=>!Object.hasOwn(w,'tenGod')&&!Object.hasOwn(w,'family')));
 }
 assert.ok(a.view.groups.filter(g=>g.level==='daeun').every(g=>g.status==='withheld'));
 const d=comparePeriodRootExposure(a.view,b.view);
 assert.equal(d.status,'compared');
 assert.ok(d.groups.filter(g=>g.position==='year'&&g.level==='ilun').every(g=>g.status!=='withheld'));
 assert.deepEqual(restorePeriodRootExposure(compactPeriodRootExposure(a.view),a.view.witnesses),a.view);
});
test('all 120 nominal stem and branch pairings accept only the sixty valid physical pairs without assigning a role',()=>{
 const stems='Gap Eul Byeong Jeong Mu Gi Gyeong Sin Im Gye'.split(' '),branches='Ja Chuk In Myo Jin Sa O Mi Sin Yu Sul Hae'.split(' ');
 let valid=0;
 for(const stem of stems)for(const branch of branches){
  const candidate={status:'anchor-withheld',pillar:stem+' '+branch,witnesses:null,roles:null};
  const actual=physicalPeriodWitnesses('wolun',candidate),expected=dayPillarReferenceFor(stem,branch);
  if(!expected){assert.equal(actual,null);continue;}
  valid++;
  assert.equal(actual['wolun/stem/visible'].element,expected.stemElement);
  assert.equal(actual['wolun/stem/visible'].polarity,expected.stemPolarity);
  assert.deepEqual(Object.values(actual).slice(1).map(w=>[w.stem,w.slot,w.element,w.polarity]),hiddenStemsFor(branch).map(w=>[w.stem,w.role,w.element,w.polarity]));
  assert.ok(Object.values(actual).every(w=>!Object.hasOwn(w,'tenGod')));
 }
 assert.equal(valid,60);
 assert.equal(physicalPeriodWitnesses('wolun',{status:'anchor-withheld',pillar:'Unknown Ja',witnesses:null,roles:null}),null);
 assert.equal(physicalPeriodWitnesses('wolun',{status:'not-selected',pillar:'Gap Ja',witnesses:null,roles:null}),null);
});
test('malformed or noncanonical confirmed records never become physical evidence; input property order has no impact',()=>{
 const {natal,context,view}=real(birth,'2024-07-07');
 const malformed=structuredClone(context);malformed.at.ilun.witnesses['ilun/stem/visible'].stem='Unknown';
 assert.doesNotThrow(()=>periodRootExposure(natal,malformed));
 assert.ok(periodRootExposure(natal,malformed).groups.filter(g=>g.level==='ilun').every(g=>g.status==='withheld'));
 const reordered=structuredClone(context);reordered.at.ilun.witnesses=Object.fromEntries(Object.entries(reordered.at.ilun.witnesses).reverse());
 assert.deepEqual(periodRootExposure(natal,reordered),view);
 const reverse={...view,witnesses:Object.fromEntries(Object.entries(view.witnesses).reverse())};
 assert.equal(comparePeriodRootExposure(view,reverse).status,'compared');
});

test('public analysis exposes physical evidence and actual decade independently of selected reference order',()=>{
 const instant={date:'2024-07-07',time:'12:00'},first=analyzeTimingLayers(birth,instant,{direction:'forward',order:1}),later=analyzeTimingLayers(birth,instant,{direction:'forward',order:10});
 const {clockMode,...view}=first.rootExposure;assert.equal(clockMode,'entered');assert.deepEqual(view,real(birth,'2024-07-07').view);
 assert.deepEqual(first.rootExposure,later.rootExposure);
 assert.equal(analyzeTimingLayers(birth,{date:'2024-07-07'},{direction:'forward'}).rootExposure.clockMode,'local-noon');
});
test('public two-observation evidence records an actual polarity transition under unchanged broader routes and labels each clock',()=>{
 const a={date:'2024-07-07',time:'12:00'},b={date:'2024-07-08'};
 const res=comparePersonalTimingObservations(birth,a,b,{direction:'forward'});
 const x=res.rootExposureChanges;assert.equal(x.beforeClockMode,'entered');assert.equal(x.afterClockMode,'local-noon');
 const group=x.groups.find(g=>g.level==='ilun'&&g.position==='month'&&g.direction==='period-to-natal');
 assert.equal(group.status,'same-kinds-different-pairs');
 const pair=group.pairChanges.find(p=>p.id==='ilun/stem/visible→month/hidden/carryover');
 assert.equal(pair.before.rootKind,'exact-stem-root');assert.equal(pair.after.rootKind,'same-phase-root');
 assert.equal(pair.before.exposureKind,'exact-stem-exposure');assert.equal(pair.after.exposureKind,'same-phase-exposure');
 assert.ok(res.balanceChanges.routes.every(r=>r.beforeState===r.afterState));
});
test('public unknown-day interpretation withholds Ten Gods and preserves independent Year and Month physical support',()=>{
 const input={birthDate:'1994-03-18',birthTime:'',dayRule:'late-rat',zone:'Asia/Seoul'};
 const result=analyzeTimingLayers(input,{date:'2024-07-07',time:'12:00'});
 assert.equal(result.balanceContext.natalBasis.anchor,null);
 for(const level of ['seun','wolun','ilun']){
  assert.equal(result.balanceContext.at[level].roles,null);
  assert.ok(result.rootExposure.groups.filter(g=>g.level===level&&['year','month'].includes(g.position)).every(g=>g.status==='checked'));
  assert.ok(result.rootExposure.groups.filter(g=>g.level===level&&['day','hour'].includes(g.position)).every(g=>g.status==='withheld'));
 }
});

test('a compact record cannot omit one known physical pair and pass it off as a checked group',()=>{
 const x=real(birth,'2024-07-07').view,original=compactPeriodRootExposure(x),bad=structuredClone(original);
 const group=bad.groups.find(g=>g[3]?.length>=2),remove=group[3][0];
 bad.pairs.splice(remove,1);
 for(const g of bad.groups)if(g[3])g[3]=g[3].filter(i=>i!==remove).map(i=>i>remove?i-1:i);
 assert.equal(restorePeriodRootExposure(bad,x.witnesses),null);
 const hidden=structuredClone(original),group2=hidden.groups.find(g=>g[3]?.length);
 const removed=new Set(group2[3]);const remap=new Map();hidden.pairs=hidden.pairs.filter((_,i)=>!removed.has(i)).map((p,j)=>p);
 let at=0;for(let i=0;i<original.pairs.length;i++)if(!removed.has(i))remap.set(i,at++);
 group2[3]=null;for(const g of hidden.groups)if(g[3])g[3]=g[3].map(i=>remap.get(i));
 assert.equal(restorePeriodRootExposure(hidden,x.witnesses),null);
 const extra={...x.witnesses,unknown:{axis:'stem',stem:'Gap',element:'Wood'}};
 assert.equal(restorePeriodRootExposure(original,extra),null);
});
