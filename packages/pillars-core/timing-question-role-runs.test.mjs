import test from 'node:test';
import assert from 'node:assert/strict';
import {comparePersonalTimingObservations as compare} from './timing-analysis.mjs';
import {occupiedLifeQuestionEvidence as recheck} from './timing-question-occupied-evidence.mjs';
const zone='Asia/Seoul', birth={birthDate:'1994-03-09',birthTime:'10:10',zone};
const first={date:'2025-03-03',time:'01:00',zone},second={date:'2025-03-05',time:'23:00',zone};
const view=()=>compare(birth,first,second,{direction:'reverse'});
const question=v=>v.occupiedLifeQuestions.find(x=>x.id==='creative-project');
const target=q=>q.factors.find(x=>x.id==='schedule-obligations'&&x.role.stem==='Sin'&&x.role.id==='direct-officer');
const h=3600000;

test('exact support counts two separate real spans without turning the gap into evidence',()=>{
 const q=question(view()),r=target(q);
 assert.equal(r.elapsedMs,46*h);
 assert.deepEqual(r.runs,[
  {startUtc:'2025-03-02T16:00:00.000Z',endExclusiveUtc:'2025-03-03T15:00:00.000Z',elapsedMs:23*h},
  {startUtc:'2025-03-04T15:00:00.000Z',endExclusiveUtc:'2025-03-05T14:00:00.000Z',elapsedMs:23*h},
 ]);
 assert.deepEqual(q.spans.map(x=>x.evidence.some(e=>e.role.id==='direct-officer')), [true,false,true,true]);
 assert.ok(q.spans[2].evidence.some(x=>x.role.stem==='Sin'&&x.origins.some(o=>o.slot==='principal')));
 assert.equal(r.runs.reduce((sum,run)=>sum+run.elapsedMs,0),r.elapsedMs);
});

test('a partition inside a verified matching run does not invent an interruption',()=>{
 const v=view(),copy=structuredClone(v.jointPersonalPath),part=copy.spans[0];
 const stamp=new Date(Date.parse(part.startUtc)+h).toISOString();
 copy.spans.splice(0,1,{...part,endExclusiveUtc:stamp,elapsedMs:h},
  {...part,startUtc:stamp,elapsedMs:part.elapsedMs-h});
 assert.deepEqual(target(recheck(copy,'creative-project')).runs,target(question(v)).runs);
});

test('an unverified daily slot never fills in a gap between matching intervals',()=>{
 const v=view(),copy=structuredClone(v.jointPersonalPath);
 copy.spans[1].roles.ilun=null;
 const report=recheck(copy,'creative-project');
 assert.equal(report.status,'partial');
 assert.ok(report.spans[1].unknown.some(s=>s.level==='ilun'));
 assert.deepEqual(target(report).runs,target(question(v)).runs);
});

test('a continuing work factor records a different Ten God at the same occupied slot',()=>{
 const report=view().occupiedLifeQuestions.find(x=>x.id==='career-transition');
 const utc='2025-03-04T15:00:00.000Z';
 assert.deepEqual(report.roleHandoffs.filter(x=>x.utc===utc).map(x=>
  [x.factorId,x.lane,x.level,x.slot,x.before.id,x.after.id]),[
  ['preparation','relevant','ilun','visible','indirect-resource','direct-resource'],
  ['new-requirements','check','ilun','principal','seven-killings','direct-officer'],
 ]);
 const clip=compare(birth,first,{date:'2025-03-05',time:'00:00',zone},{direction:'reverse'});
 assert.ok(!clip.occupiedLifeQuestions.find(x=>x.id==='career-transition').roleHandoffs.some(x=>x.utc===utc));
 const missing=structuredClone(view().jointPersonalPath);
 const after=missing.spans.find(x=>x.startUtc===utc);
 after.roles.ilun.visible=null;
 const partial=recheck(missing,'career-transition');
 assert.ok(!partial.roleHandoffs.some(x=>x.utc===utc&&x.slot==='visible'));
 assert.ok(partial.roleHandoffs.some(x=>x.utc===utc&&x.slot==='principal'));
});

test('the same continuity logic treats an annual solar cutover as a boundary, not a clock guess',()=>{
 const input={...birth,birthDate:'1994-03-18'};
 const a={date:'2027-02-03',time:'21:00',zone},b={date:'2027-02-05',time:'02:00',zone};
 const out=compare(input,a,b,{direction:'reverse'}).occupiedLifeQuestions.find(x=>x.id==='career-transition');
 const annual=out.roleHandoffs.find(x=>x.level==='seun'&&x.factorId==='resources-for-transition');
 assert.ok(annual);
 assert.deepEqual([annual.utc,annual.slot,annual.before.id,annual.after.id],
  ['2027-02-04T01:46:24.431Z','visible','direct-wealth','indirect-wealth']);
 assert.ok(out.roleHandoffs.some(x=>x.level==='ilun'&&x.utc==='2027-02-04T15:00:00.000Z'));
});

test('a verified stem-and-role pair continues as its occupied source moves across Ipchun',()=>{
 const a={date:'2027-02-03',time:'21:00',zone},b={date:'2027-02-05',time:'02:00',zone};
 const v=compare(birth,a,b,{direction:'reverse'});
 const boundary='2027-02-04T01:46:24.431Z';
 const select=r=>r.sourceHandoffs.filter(x=>x.factorId==='resources-for-transition');
 const find=v=>v.occupiedLifeQuestions.find(x=>x.id==='career-transition');
 const [moved]=select(find(v));
 assert.equal(select(find(v)).length,1,'Losing Ilun support at midnight leaves Wolun in place');
 assert.deepEqual([moved.utc,moved.role.dayStem,moved.role.stem,moved.role.id,moved.before,moved.after,moved.partial],
  [boundary,'Gap','Gi','direct-wealth',[{level:'wolun',slot:'principal'}],[{level:'seun',slot:'principal'}],false]);
 assert.deepEqual(select(find(compare(birth,a,b,{}))),[{...moved,partial:true}]);
 const unavailable=structuredClone(v.jointPersonalPath);
 unavailable.spans.find(x=>x.startUtc===boundary).roles.seun.principal=null;
 assert.deepEqual(select(recheck(unavailable,'career-transition')),[],'An unchecked recipient slot cannot supply the role');
});

test('an annual visible role can be new to the slot without being new to the annual period',()=>{
 const a={date:'2027-02-03',time:'21:00',zone},b={date:'2027-02-05',time:'02:00',zone};
 const v=compare(birth,a,b,{direction:'reverse'}),utc='2027-02-04T01:46:24.431Z';
 const find=v=>v.occupiedLifeQuestions.find(q=>q.id==='career-transition');
 const target=report=>report.roleRelocations?.find(x=>x.utc===utc&&x.factorId==='transferable-output');
 const expected={utc,level:'seun',slot:'visible',factorId:'transferable-output',lane:'relevant',fromSlot:'principal',
  role:{id:'hurting-officer',label:'Hurting Officer',dayStem:'Gap',stem:'Jeong'},partial:false};
 assert.deepEqual(target(find(v)),expected);
 assert.deepEqual(target(find(compare(birth,a,b,{}))),{...expected,partial:true});
 const missing=structuredClone(v.jointPersonalPath);
 missing.spans.find(row=>row.endExclusiveUtc===utc).roles.seun.principal=null;
 const partial=recheck(missing,'career-transition');
 assert.ok(partial.roleHandoffs.some(x=>x.utc===utc&&x.factorId==='transferable-output'&&x.slot==='visible'));
 assert.equal(target(partial),undefined);
 assert.equal(find(v).roleRelocations.some(x=>x.factorId==='resources-for-transition'),false);
});

test('A new role in one slot retains the exact incoming stem and Ten God in another timing level only when both sides agree',()=>{
 const a={date:'2025-03-03',time:'21:00',zone},b={date:'2025-03-06',time:'02:00',zone};
 const v=compare(birth,a,b,{direction:'reverse'}),utc='2025-03-04T15:00:00.000Z';
 const find=(report,name,at)=>report.roleHandoffs.find(x=>x.utc===at&&x.factorId===name);
 const read=(path,name='career-transition')=>recheck(path,name);
 const day=report=>find(report,'preparation',utc);
 assert.deepEqual(day(read(v.jointPersonalPath)).retainedOtherLevels,[{level:'daeun',slot:'principal'}]);
 const solar='2025-03-05T08:07:17.119Z';
 const month=report=>find(report,'shared-pace',solar);
 const skip=compare(birth,a,b,{});
 assert.deepEqual(month(skip.occupiedLifeQuestions.find(x=>x.id==='shared-commitments')).retainedOtherLevels,[{level:'seun',slot:'visible'}]);
 assert.equal(day(skip.occupiedLifeQuestions.find(x=>x.id==='career-transition')).retainedOtherLevels,undefined);
 for(const before of [true,false]){
  const changed=structuredClone(v.jointPersonalPath);
  const side=changed.spans.find(x=>x[before?'endExclusiveUtc':'startUtc']===utc);
  side.roles.daeun.principal=null;
  assert.equal(day(read(changed)).retainedOtherLevels,undefined,'No inferred support if either side was unchecked');
 }
 const changed=structuredClone(v.jointPersonalPath);
 const side=changed.spans.find(x=>x.endExclusiveUtc===utc);
 side.roles.daeun.principal={stem:'Im',id:'indirect-resource',label:'Indirect Resource'};
 assert.equal(day(read(changed)).retainedOtherLevels,undefined,'Same broad resource factor is not the exact incoming role');
});

test('a monthly handoff retains both the outgoing and incoming exact roles at distinct longer levels',()=>{
 const a={date:'2025-03-03',time:'21:00',zone},b={date:'2025-03-06',time:'02:00',zone};
 const v=compare(birth,a,b,{direction:'reverse'}),utc='2025-03-05T08:07:17.119Z';
 const row=path=>recheck(path,'shared-commitments').roleHandoffs.find(x=>x.utc===utc&&x.factorId==='shared-pace');
 const actual=row(v.jointPersonalPath);
 assert.deepEqual([actual.before.id,actual.after.id,actual.level,actual.slot],['peer','rival','wolun','principal']);
 assert.deepEqual(actual.outgoingRetainedOtherLevels,[{level:'daeun',slot:'visible'}]);
 assert.deepEqual(actual.retainedOtherLevels,[{level:'seun',slot:'visible'}]);
 assert.equal(compare(birth,a,b,{}).occupiedLifeQuestions.find(q=>q.id==='shared-commitments').roleHandoffs.find(x=>x.utc===utc&&x.factorId==='shared-pace').outgoingRetainedOtherLevels,undefined);
 for(const edge of ['startUtc','endExclusiveUtc']){
  const changed=structuredClone(v.jointPersonalPath);
  changed.spans.find(x=>x[edge]===utc).roles.daeun.visible=null;
  const evidence=row(changed);
  assert.equal(evidence.outgoingRetainedOtherLevels,undefined);
  assert.deepEqual(evidence.retainedOtherLevels,actual.retainedOtherLevels);
 }
 const broad=structuredClone(v.jointPersonalPath);
 broad.spans.find(x=>x.startUtc===utc).roles.daeun.visible={stem:'Eul',id:'rival',label:'Rival'};
 assert.equal(row(broad).outgoingRetainedOtherLevels,undefined,'same broad factor cannot preserve the outgoing exact role');
});

test('different natal Day Stems cannot be joined by the same stem across a change',()=>{
 const a={date:'2027-02-03',time:'21:00',zone},b={date:'2027-02-05',time:'02:00',zone};
 const path=structuredClone(compare(birth,a,b,{direction:'reverse'}).jointPersonalPath);
 const boundary='2027-02-04T01:46:24.431Z';
 const next=path.spans.find(x=>x.startUtc===boundary);
 next.roles.seun={dayStem:'Eul',principal:{stem:'Gi',id:'indirect-wealth',label:'Indirect Wealth'}};
 const report=recheck(path,'career-transition');
 assert.ok(!report.sourceHandoffs.some(x=>x.utc===boundary&&x.factorId==='resources-for-transition'));
});

test('a gap in verified exact evidence distinguishes checked absence from unchecked positions',()=>{
 const r=target(question(view()));
 assert.deepEqual(r.gaps,[{startUtc:'2025-03-03T15:00:00.000Z',endExclusiveUtc:'2025-03-04T15:00:00.000Z',
  elapsedMs:24*h,checkedWithoutRoleMs:24*h,unresolvedMs:0}]);
 const path=structuredClone(view().jointPersonalPath);
 const mid=path.spans[1],cut='2025-03-04T03:00:00.000Z';
 path.spans.splice(1,1,{...mid,endExclusiveUtc:cut,elapsedMs:12*h},
  {...mid,startUtc:cut,elapsedMs:12*h,roles:{...mid.roles,ilun:null}});
 const mixed=target(recheck(path,'creative-project'));
 assert.deepEqual(mixed.runs,r.runs);
 assert.deepEqual(mixed.gaps,[{...r.gaps[0],checkedWithoutRoleMs:12*h,unresolvedMs:12*h,unresolvedLevel:'ilun'}]);
 const alternating=structuredClone(path);
 alternating.spans[1].roles.wolun=null;
 const multi=target(recheck(alternating,'creative-project'));
 assert.deepEqual(multi.runs,r.runs);
 assert.deepEqual(multi.gaps,[{...r.gaps[0],checkedWithoutRoleMs:0,unresolvedMs:24*h}]);

 const withheld=structuredClone(view().jointPersonalPath);
 withheld.spans[1].roles.ilun=null;
 assert.deepEqual(target(recheck(withheld,'creative-project')).gaps,[{...r.gaps[0],checkedWithoutRoleMs:0,unresolvedMs:24*h,unresolvedLevel:'ilun'}]);
});


test('a single exact daily role distinguishes checked null evidence at each observation edge',()=>{
 const a={date:'2025-03-04',time:'01:00',zone},b={date:'2025-03-06',time:'23:00',zone};
 const chart={...birth,dayRule:'midnight'};
 const get=direction=>compare(chart,a,b,{direction});
 const row=target(question(get('reverse')));
 assert.equal(row.runs.length,1);
 const edges={
  before:{startUtc:'2025-03-03T16:00:00.000Z',endExclusiveUtc:'2025-03-04T15:00:00.000Z',
   elapsedMs:23*h,checkedWithoutRoleMs:23*h,unresolvedMs:0},
  after:{startUtc:'2025-03-05T15:00:00.000Z',endExclusiveUtc:'2025-03-06T14:00:00.000Z',
   elapsedMs:23*h,checkedWithoutRoleMs:23*h,unresolvedMs:0},
 };
 assert.deepEqual(row.edges,edges);
 assert.equal(row.elapsedMs,24*h);
 assert.equal(row.gaps,undefined);
 assert.equal(target(question(view())).edges,undefined);
 const partial=target(question(get(undefined)));
 assert.deepEqual(partial.runs,row.runs);
 assert.deepEqual(partial.edges,Object.fromEntries(Object.entries(edges).map(([which,x])=>
  [which,{...x,checkedWithoutRoleMs:0,unresolvedMs:23*h,unresolvedLevel:'daeun'}])));
});
