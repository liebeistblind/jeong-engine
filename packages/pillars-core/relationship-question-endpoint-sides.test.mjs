import test from 'node:test';
import assert from 'node:assert/strict';
import {compareRelationshipTimingObservations as compare} from './relationship-analysis.mjs';
const zone='Asia/Seoul',dayRule='midnight';
const a={birthDate:'1994-03-18',birthTime:'10:10',zone,dayRule},b={...a,birthDate:'1994-03-24'};
const clock=(date,time='12:00')=>({date,time,zone,dayRule});
const options={aPosition:'day',bPosition:'day',axis:'branch',ruleId:'six-clash',contextLens:'partners',first:clock('2024-03-04'),second:clock('2024-03-10')};
const pair=r=>r.questionProgression.blocks.find(x=>x.id==='shared-commitments').rows.find(x=>x.rule.id==='six-clash');
const day=r=>pair(r).levels.find(x=>x.level==='ilun');
test('same exact Day positions and Six Clash appear on different chart sides at two entered observations',()=>{
 const r=compare(a,b,options),reference=day(r);
 assert.deepEqual([pair(r).left,pair(r).right],['Myo','Yu']);
 assert.deepEqual(reference.exactEndpointSideShift,{first:'b',second:'a'});
 assert.deepEqual([reference.a.first.status,reference.b.second.status],['no-supported-match','different-rule']);
 assert.equal(reference.b.checkedChange.rules[0].id,'self-punishment');
 assert.deepEqual(day(compare(b,a,options)).exactEndpointSideShift,{first:'a',second:'b'});
});
test('a noon fallback or two endpoint observations of the same side do not establish a shift',()=>{
 assert.equal(day(compare(a,b,{...options,first:clock('2024-03-04','')})).exactEndpointSideShift,undefined);
 assert.equal(day(compare(a,b,{...options,second:clock('2024-03-16')})).exactEndpointSideShift,undefined);
 assert.equal(compare(a,b,{...options,contextLens:null}).questionProgression,null);
});

test('a checked short interval locates a single exact Ilun handoff without treating it as a life event',()=>{
 const first=clock('2024-03-07'),second=clock('2024-03-08');
 const left={...a,birthDate:'1994-03-09'},right={...b,birthDate:'1994-03-10'};
 const opt={...options,ruleId:'six-harmony',first,second};
 const locate=r=>r.questionProgression.blocks.find(x=>x.id==='shared-commitments').rows
  .find(x=>x.rule.id==='six-harmony'&&x.aPosition==='day'&&x.bPosition==='day').levels.find(x=>x.level==='ilun');
 const row=locate(compare(left,right,opt));
 assert.deepEqual(row.exactEndpointSideShift,{first:'b',second:'a'});
 assert.deepEqual(row.checkedIlunHandoff,{first:'b',second:'a',utc:'2024-03-07T15:00:00.000Z'});
 assert.deepEqual(locate(compare(right,left,opt)).checkedIlunHandoff,{first:'a',second:'b',utc:row.checkedIlunHandoff.utc});
 assert.equal(locate(compare(left,right,{...opt,first:clock('2024-03-07','')})).checkedIlunHandoff,undefined);
 const longer=locate(compare(left,right,{...opt,second:clock('2024-03-20')}));
 assert.deepEqual(longer.exactEndpointSideShift,{first:'b',second:'a'});
 assert.equal(longer.checkedIlunHandoff,undefined);
});

test('the verified final observation can change sides without giving the new side elapsed time',()=>{
 const left={...a,birthDate:'1994-03-09'},right={...b,birthDate:'1994-03-10'};
 const opts={...options,ruleId:'six-harmony',first:clock('2024-03-07')};
 const read=(r,key)=>r[key].blocks.find(x=>x.id==='shared-commitments').rows
  .find(x=>x.rule.id==='six-harmony'&&x.aPosition==='day'&&x.bPosition==='day');
 const day=r=>read(r,'questionProgression').levels.find(x=>x.level==='ilun');
 const before=compare(left,right,{...opts,second:clock('2024-03-07','23:59')});
 assert.equal(day(before).exactEndpointSideShift,undefined);
 const at=compare(left,right,{...opts,second:clock('2024-03-08','00:00')});
 assert.deepEqual(day(at).checkedIlunFinalObservation,{first:'b',second:'a',utc:'2024-03-07T15:00:00.000Z'});
 assert.equal(day(at).checkedIlunHandoff,undefined);
 assert.deepEqual(read(at,'questionShortElapsed').union,{aOnly:0,bOnly:43200000,both:0,neither:0});
 const mirror=compare(right,left,{...opts,second:clock('2024-03-08','00:00')});
 assert.deepEqual(day(mirror).checkedIlunFinalObservation,{first:'a',second:'b',utc:'2024-03-07T15:00:00.000Z'});
 assert.deepEqual(read(mirror,'questionShortElapsed').union,{aOnly:43200000,bOnly:0,both:0,neither:0});
 const after=day(compare(left,right,{...opts,second:clock('2024-03-08','00:01')}));
 assert.equal(after.checkedIlunFinalObservation,undefined);
 assert.deepEqual(after.checkedIlunHandoff,{first:'b',second:'a',utc:'2024-03-07T15:00:00.000Z'});
 for(const second of [clock('2024-03-20','00:00'),clock('2024-03-08','')])
  assert.equal(day(compare(left,right,{...opts,second})).checkedIlunFinalObservation,undefined);
});


test('an exact Ilun pair can stop on one chart two days before it starts on the other',()=>{
 const left={...a,birthDate:'1994-03-17'},right={...b,birthDate:'1994-03-20'};
 const opt={...options,ruleId:'six-harm',first:clock('2024-03-03'),second:clock('2024-03-06')};
 const row=r=>r.questionProgression.blocks.find(x=>x.id==='shared-commitments').rows
  .find(x=>x.rule.id==='six-harm'&&x.aPosition==='day'&&x.bPosition==='day').levels.find(x=>x.level==='ilun');
 const gap={first:'b',second:'a',startUtc:'2024-03-03T15:00:00.000Z',endUtc:'2024-03-05T15:00:00.000Z',
  elapsedMs:172800000,resumesAtFinalObservation:false};
 const full=compare(left,right,opt);
 assert.deepEqual(row(full).checkedIlunGap,gap);
 assert.deepEqual(row(compare(right,left,opt)).checkedIlunGap,{...gap,first:'a',second:'b'});
 assert.equal(row(full).checkedIlunHandoff,undefined);
 const exact=compare(left,right,{...opt,second:clock('2024-03-06','00:00')});
 assert.deepEqual(row(exact).checkedIlunGap,{...gap,resumesAtFinalObservation:true});
 assert.equal(row(exact).checkedIlunFinalObservation,undefined);
 const source=full.questionShortElapsed.blocks.find(x=>x.id==='shared-commitments').rows
  .find(x=>x.rule.id==='six-harm'&&x.aPosition==='day'&&x.bPosition==='day').sourceSpans;
 assert.equal(source.filter(x=>x.startUtc>=gap.startUtc&&x.endExclusiveUtc<=gap.endUtc).length,2);
 assert.ok(source.filter(x=>x.startUtc>=gap.startUtc&&x.endExclusiveUtc<=gap.endUtc)
  .every(x=>!x.origins.a.includes('ilun')&&!x.origins.b.includes('ilun')));
 for(const second of [clock('2024-03-05','23:59'),clock('2024-03-06',''),clock('2024-03-18')])
  assert.equal(row(compare(left,right,{...opt,second})).checkedIlunGap,undefined);
});


test('a rollback can produce three checked Ilun switches rather than one endpoint-based handoff',()=>{
 const left={...a,birthDate:'1994-03-09'},right={...b,birthDate:'1994-03-10'},zone='America/St_Johns';
 const at=(date,time,fold)=>({date,time,fold,zone,dayRule});
 const first=at('2004-10-30','23:59','earlier'),second=at('2004-10-31','00:01','later');
 const opt={...options,ruleId:'six-harmony',first,second};
 const pick=r=>r.questionProgression.blocks.find(x=>x.id==='shared-commitments').rows
  .find(x=>x.rule.id==='six-harmony'&&x.aPosition==='day'&&x.bPosition==='day').levels.find(x=>x.level==='ilun');
 const row=pick(compare(left,right,opt)),expected=[
  {first:'b',second:'a',utc:'2004-10-31T02:30:00.000Z'},
  {first:'a',second:'b',utc:'2004-10-31T02:31:00.000Z'},
  {first:'b',second:'a',utc:'2004-10-31T03:30:00.000Z'},
 ];
 assert.deepEqual(row.checkedIlunSwitches,expected);
 assert.equal(row.checkedIlunHandoff,undefined);
 assert.equal(row.checkedIlunGap,undefined);
 assert.deepEqual(pick(compare(right,left,opt)).checkedIlunSwitches,
  expected.map(({first,second,utc})=>({first:second,second:first,utc})));
 assert.equal(pick(compare(left,right,{...opt,second:at('2004-11-13','00:01')})).checkedIlunSwitches,undefined);
 const atFirstCut=pick(compare(left,right,{...opt,second:at('2004-10-31','00:00','earlier')}));
 assert.deepEqual(atFirstCut.checkedIlunFinalObservation,expected[0]);
 assert.equal(atFirstCut.checkedIlunSwitches,undefined);
});
