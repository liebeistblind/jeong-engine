import assert from 'node:assert/strict';
import test from 'node:test';
import {comparePersonalTimingObservations as compare} from './timing-analysis.mjs';
import {coexistingQuestionBranchRule as overlap} from './timing-question-branch-coexistence.mjs';
const zone='Asia/Seoul',birth={birthDate:'1994-03-18',birthTime:'22:59',dayRule:'late-rat',zone};
const at=(date,time)=>({date,time,zone});
const first=at('2027-02-07','21:00'),second=at('2027-02-08','02:00');
const run=(b=birth,o={direction:'forward'},end=second)=>compare(b,first,end,o).occupiedLifeQuestions.find(x=>x.id==='creative-project');

test('same rule time distinguishes the origin of overlapping Ten Gods and counts each interval once',()=>{
 const q=run();
 assert.deepEqual([q.branchEvidence.position,q.branchEvidence.natal],['hour','Hae']);
 const after=q.branchEvidence.spans[1].levels.ilun;
 assert.deepEqual(after,{branch:'O',rules:[]});
 const caution=overlap(q,'schedule-obligations','ilun:Sa:six-clash');
 const resource=overlap(q,'project-resources','ilun:Sa:six-clash');
 assert.deepEqual(caution.spans.map(x=>x.status),['other-horizon','factor-only']);
 assert.deepEqual(resource.spans.map(x=>x.status),['both-horizons','factor-only']);
 const dailyOnly=structuredClone(q);
 for(const factor of dailyOnly.spans[0].evidence.filter(x=>x.id==='project-resources')) factor.origins=factor.origins.filter(o=>o.level==='ilun');
 dailyOnly.spans[0].evidence=dailyOnly.spans[0].evidence.filter(factor=>factor.origins.length);
 assert.equal(overlap(dailyOnly,'project-resources','ilun:Sa:six-clash').totals['same-horizon'],7200000);
 assert.deepEqual(caution.spans[0].evidence.flatMap(x=>x.origins.map(o=>o.level)),['seun']);
 assert.equal(caution.totals['other-horizon'],7200000);
 assert.equal(resource.totals['both-horizons'],7200000);
 assert.equal(caution.totals['factor-only'],10800000);
 assert.equal(Object.values(caution.totals).reduce((a,b)=>a+b),18000000);
 const monthly=overlap(q,'schedule-obligations','wolun:In:six-harmony');
 assert.equal(monthly.totals['other-horizon'],18000000);
 assert.ok(monthly.spans.every(x=>x.otherRules.some(rule=>rule.id==='six-break')));
 assert.equal(overlap(q,'schedule-obligations','ilun:O:six-clash'),null);
 assert.equal(overlap(q,'wrong factor','ilun:Sa:six-clash'),null);
});
test('an unknown birth position or unentered observation cannot masquerade as failed matches',()=>{
 const unknown=run({...birth,birthTime:'',dayRule:'midnight'},{});
 assert.equal(unknown.branchEvidence.status,'anchor-unconfirmed');
 assert.equal(overlap(unknown,'schedule-obligations','ilun:Sa:six-clash'),null);
 const noDaeun=run(birth,{});
 assert.equal(noDaeun.branchEvidence.spans.every(x=>x.levels.daeun.branch===null),true);
 const q=run(birth,{direction:'forward'},at('2027-02-08',''));
 assert.equal(q.branchEvidence,null);
 assert.equal(overlap(q,'schedule-obligations','ilun:Sa:six-clash'),null);
});
test('unobserved role under partial coverage remains unresolved instead of branch-only',()=>{
 const q=structuredClone(run(birth,{}));
 q.spans[0].evidence=q.spans[0].evidence.filter(x=>x.id!=='schedule-obligations');
 const comparison=overlap(q,'schedule-obligations','ilun:Sa:six-clash');
 assert.equal(comparison.totals.unresolved,7200000);
 assert.equal(comparison.totals['branch-only'],0);
});

test('verified daily and slower support in the same interval stays distinct without double counting',()=>{
 const first=at('2027-02-01','21:00'),second=at('2027-02-02','02:00');
 const reading=(direction)=>compare(birth,first,second,direction?{direction}:{}).occupiedLifeQuestions.find(q=>q.id==='shared-commitments');
 for(const direction of ['forward',null]){
  const q=reading(direction);
  const result=overlap(q,'support-available','ilun:Hae:half-combination');
  assert.deepEqual(result.spans.map(x=>x.status),['both-horizons','factor-only']);
  assert.equal(result.totals['both-horizons'],7200000);
  assert.equal(result.totals['same-horizon'],0);
  assert.equal(result.totals['other-horizon'],0);
  assert.equal(result.totals['factor-only'],10800000);
  assert.equal(Object.values(result.totals).reduce((a,b)=>a+b),18000000);
  const levels=span=>[...new Set(span.evidence.flatMap(x=>x.origins.map(o=>o.level)))];
  assert.deepEqual(levels(result.spans[0]),direction?['daeun','wolun','ilun']:['wolun','ilun']);
  assert.deepEqual(levels(result.spans[1]),direction?['daeun','wolun']:['wolun']);
  assert.ok(result.spans[1].otherRules.some(x=>x.id==='mutual-punishment'));
 }
});

test('a supported factor not observed anywhere is selectable without turning an unchecked period into absence',()=>{
 const first=at('2027-02-01','21:00'),second=at('2027-02-02','02:00');
 const read=options=>compare(birth,first,second,options).occupiedLifeQuestions.find(q=>q.id==='career-transition');
 const full=read({direction:'forward'});
 assert.ok(!full.factors.some(f=>f.id==='transferable-output'));
 const confirmed=overlap(full,'transferable-output','ilun:Hae:half-combination');
 assert.deepEqual(confirmed.spans.map(x=>x.factorState),['not-observed','not-observed']);
 assert.equal(confirmed.totals['branch-only'],7200000);
 assert.equal(confirmed.totals.neither,10800000);
 assert.equal(confirmed.elapsedMs,18000000);
 const partial=read({});
 assert.ok(!partial.factors.some(f=>f.id==='transferable-output'));
 const unknown=overlap(partial,'transferable-output','ilun:Hae:half-combination');
 assert.deepEqual(unknown.spans.map(x=>x.factorState),['unresolved','unresolved']);
 assert.equal(unknown.totals.unresolved,18000000);
 assert.equal(unknown.totals['branch-only'],0);
 assert.deepEqual(unknown.spans.map(x=>[x.relationState,x.factorState,x.overlapState]),[
  ['observed','unresolved','unresolved'],['not-observed','unresolved','ruled-out'],
 ]);
 assert.deepEqual(unknown.overlapCoverage,{observedMs:0,ruledOutMs:10800000,unresolvedMs:7200000});
 assert.deepEqual(confirmed.overlapCoverage,{observedMs:0,ruledOutMs:18000000,unresolvedMs:0});
 assert.equal(overlap(full,'making-and-sharing','ilun:Hae:half-combination'),null);
});

test('an explicit short scope checks Year, Month and Day without treating missing Daeun as absence',()=>{
 const start=at('2027-02-01','21:00'),end=at('2027-02-02','02:00');
 const question=(id,options)=>compare(birth,start,end,options).occupiedLifeQuestions.find(q=>q.id===id);
 const key='ilun:Hae:half-combination';
 const q=question('career-transition',{});
 const full=overlap(q,'transferable-output',key);
 assert.equal(full.scope,'all-periods');
 assert.equal(full.totals.unresolved,18000000);
 const short=overlap(q,'transferable-output',key,'year-month-day');
 assert.deepEqual(short.levels,['seun','wolun','ilun']);
 assert.equal(short.totals['branch-only'],7200000);
 assert.equal(short.totals.neither,10800000);
 assert.equal(short.totals.unresolved,0);
 assert.deepEqual(short.overlapCoverage,{observedMs:0,ruledOutMs:18000000,unresolvedMs:0});
 assert.equal(overlap(q,'transferable-output',key,'invalid'),null);
 const partial=structuredClone(q);
 partial.spans[0].unknown.push({level:'seun',slot:'visible'});
 assert.equal(overlap(partial,'transferable-output',key,'year-month-day').totals.unresolved,7200000);
 const supported=question('shared-commitments',{direction:'forward'});
 const supportedFull=overlap(supported,'support-available',key);
 const supportedShort=overlap(supported,'support-available',key,'year-month-day');
 assert.ok(supportedFull.spans[0].evidence.some(x=>x.origins.some(o=>o.level==='daeun')));
 assert.ok(supportedShort.spans.every(s=>s.evidence.every(x=>x.origins.every(o=>o.level!=='daeun'))));
 assert.equal(supportedShort.totals['both-horizons'],7200000);
 const decadeRule=supported.branchEvidence.choices.find(x=>x.level==='daeun');
 assert.ok(decadeRule);
 assert.equal(overlap(supported,'support-available',decadeRule.key,'year-month-day'),null);
});


test('A checked daily origin does not rule out an unchecked slower origin',()=>{
 const first=at('2027-02-01','21:00'),second=at('2027-02-02','02:00');
 const q=compare(birth,first,second,{}).occupiedLifeQuestions.find(x=>x.id==='shared-commitments');
 const pick=scope=>overlap(q,'shared-pace','ilun:Hae:half-combination',scope);
 const all=pick('all-periods'),short=pick('year-month-day');
 assert.equal(all.spans[0].status,'same-horizon');
 assert.equal(all.spans[0].unresolvedOrigins,'other');
 assert.equal(all.originUnresolvedMs,7200000);
 assert.deepEqual(all.spans[0].evidence.flatMap(x=>x.origins.map(o=>o.level)),['ilun']);
 assert.equal(all.totals['same-horizon'],7200000);
 assert.equal(Object.values(all.totals).reduce((a,b)=>a+b,0),all.elapsedMs);
 assert.equal(short.spans[0].status,'same-horizon');
 assert.equal(short.totals['same-horizon'],7200000);
 assert.equal(short.originUnresolvedMs,undefined);
 assert.equal(short.spans[0].unresolvedOrigins,undefined);
});

test('a checked absent role rules out overlap even if the branch is unavailable',()=>{
 const q=structuredClone(compare(birth,at('2027-02-01','21:00'),at('2027-02-02','02:00'),{direction:'forward'}).occupiedLifeQuestions.find(x=>x.id==='career-transition'));
 q.branchEvidence.spans[0].levels.ilun={branch:null,rules:[]};
 const result=overlap(q,'transferable-output','ilun:Hae:half-combination');
 assert.ok(result);
 const first=result.spans[0];
 assert.equal(first.relationState,'unresolved');
 assert.equal(first.factorState,'not-observed');
 assert.equal(first.overlapState,'ruled-out');
 assert.equal(Object.values(result.overlapCoverage).reduce((a,b)=>a+b,0),result.elapsedMs);
});

test('the retained Daeun clash can coexist with a monthly role handoff without erasing either retained role',()=>{
 const b={birthDate:'1994-03-09',birthTime:'10:10',zone,dayRule:'midnight'};
 const review=options=>compare(b,at('2025-03-03','21:00'),at('2025-03-06','02:00'),options).occupiedLifeQuestions.find(x=>x.id==='shared-commitments');
 const q=review({direction:'reverse'}),key='daeun:Ja:six-clash';
 const get=(report=q,scope='all-periods')=>overlap(report,'shared-pace',key,scope);
 const utc='2025-03-05T08:07:17.119Z',actual=get();
 assert.deepEqual([actual.position,actual.natal,actual.relation.observed],['day','O','Ja']);
 const [row]=actual.retainedRoleHandoffs;
 assert.equal(actual.retainedRoleHandoffs.length,1);
 assert.deepEqual([row.utc,row.level,row.slot,row.before.id,row.after.id,row.outgoing,row.incoming],
  [utc,'wolun','principal','peer','rival',[{level:'daeun',slot:'visible'}],[{level:'seun',slot:'visible'}]]);
 assert.equal(get(q,'year-month-day'),null);
 assert.equal(get(review({})),null);
 assert.equal(overlap(q,'support-available',key).retainedRoleHandoffs,undefined);
 for(const edge of ['startUtc','endExclusiveUtc']){
  const damaged=structuredClone(q);
  const span=damaged.spans.find(x=>x[edge]===utc);
  span.evidence.find(x=>x.id==='shared-pace'&&x.role.id==='peer').origins=
   span.evidence.find(x=>x.id==='shared-pace'&&x.role.id==='peer').origins.filter(o=>o.level!=='daeun');
  assert.equal(get(damaged).retainedRoleHandoffs,undefined);
 }
 const noRule=structuredClone(q);
 noRule.branchEvidence.spans.find(x=>x.startUtc===utc).levels.daeun.rules=[];
 assert.equal(get(noRule).retainedRoleHandoffs,undefined);
});

test('all nine independent evidence states agree with the overlap truth table',()=>{
 const start=at('2027-02-01','21:00'),end=at('2027-02-02','02:00');
 const q=compare(birth,start,end,{}).occupiedLifeQuestions.find(q=>q.id==='shared-commitments');
 const rule='ilun:Hae:half-combination',factor='shared-pace';
 const oracle={
  observed:{observed:'observed',absent:'ruled-out',unknown:'unresolved'},
  absent:{observed:'ruled-out',absent:'ruled-out',unknown:'ruled-out'},
  unknown:{observed:'unresolved',absent:'ruled-out',unknown:'unresolved'},
 };
 for(const [branch,roleCases] of Object.entries(oracle))for(const [role,expected] of Object.entries(roleCases)){
  const report=structuredClone(q);
  report.spans=report.spans.slice(0,1);
  report.branchEvidence.spans=report.branchEvidence.spans.slice(0,1);
  const [source]=report.spans;
  const day=report.branchEvidence.spans[0].levels.ilun;
  if(branch==='unknown')day.branch=null;
  if(branch!=='observed')day.rules=day.rules.filter(x=>x.key!==rule);
  if(role!=='observed')source.evidence=source.evidence.filter(item=>item.id!==factor);
  if(role==='absent')source.unknown=[];
  const result=overlap(report,factor,rule);
  const [span]=result.spans;
  assert.equal(span.overlapState,expected,branch+' × '+role);
  assert.equal(Object.values(result.overlapCoverage).reduce((a,b)=>a+b,0),result.elapsedMs);
  const t=result.totals;
  assert.equal(result.overlapCoverage.observedMs,t['same-horizon']+t['both-horizons']+t['other-horizon']);
  if(branch==='observed'&&role==='observed')assert.equal(span.unresolvedOrigins,'other');
 }
});
