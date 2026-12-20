import test from 'node:test';
import assert from 'node:assert/strict';
import {compareRelationshipTimingObservations as compare} from './relationship-analysis.mjs';
const zone='Asia/Seoul',a={birthDate:'1994-03-18',birthTime:'10:10',zone},b={birthDate:'1994-03-24',birthTime:'10:10',zone};
const clock=date=>({date,time:'12:00',zone});
const options={aPosition:'day',bPosition:'day',axis:'branch',ruleId:'six-clash',first:clock('2024-01-20'),second:clock('2024-03-06')};

test('Dating and workplace questions interpret different actual rule anchors at the same observations',()=>{
 const p=compare(a,b,{...options,contextLens:'partners'});
 const w=compare(a,b,{...options,contextLens:'collaboration'});
 const shared=p.questionProgression.blocks.find(x=>x.id==='shared-commitments').rows[0];
 assert.deepEqual([shared.aPosition,shared.bPosition,shared.rule.id],['day','day','six-clash']);
 const month=shared.levels.find(x=>x.level==='wolun');
 assert.equal(month.b.status,'exact-appeared');
 assert.equal(month.a.status,'no-exact-repeat');
 assert.deepEqual(shared.levels.map(x=>x.level),['seun','wolun','ilun']);
 const workplace=w.questionProgression.blocks.find(x=>x.id==='individual-role').rows[0];
 assert.deepEqual([workplace.aPosition,workplace.bPosition,workplace.rule.id],['day','month','stem-clash']);
 assert.equal(workplace.levels.find(x=>x.level==='wolun').a.status,'exact-appeared');
 assert.deepEqual(p.layers,w.layers);
});

test('a missing birth anchor or skipped direction is not read as an ended return',()=>{
 const r=compare(a,{...b,birthTime:''},{...options,contextLens:'partners',daeunDirections:{a:'reverse'}});
 const focus=r.questionProgression.blocks;
 assert.equal(focus.find(x=>x.id==='personal-space').unconfirmed,1);
 const decade=focus[0].rows[0].levels.find(x=>x.level==='daeun');
 assert.equal(decade.b.status,'withheld');
 assert.equal(compare(a,b,options).questionProgression,null);
});


const alternateOptions={aPosition:'hour',bPosition:'day',axis:'branch',ruleId:'half-combination'};
const alternateBranchB=(early,late,level='seun')=>{
 const p=compare(a,b,{...alternateOptions,first:clock(early),second:clock(late),contextLens:'partners'});
 return p.questionProgression.blocks.flatMap(block=>block.rows).find(row=>row.aPosition==='hour'&&
  row.bPosition==='day'&&row.rule.id==='half-combination').levels.find(row=>row.level===level).b;
};

test('a relationship question distinguishes alternate-sign onset, retention and ending',()=>{
 const onset=alternateBranchB('2020-05-01','2021-05-01');
 const retained=alternateBranchB('2021-05-01','2021-05-20');
 const ending=alternateBranchB('2021-05-01','2022-05-01');
 assert.deepEqual([onset.alternateTransition,retained.alternateTransition,ending.alternateTransition],
  ['appeared','retained','ended']);
 assert.deepEqual([onset.first.observed,onset.second.observed],['Ja','Chuk']);
 assert.equal(retained.first.observed,retained.second.observed);
 assert.deepEqual([ending.first.observed,ending.second.observed],['Chuk','In']);
 assert.equal(alternateBranchB('2021-05-01','2021-05-20','wolun').alternateTransition,undefined);
});

test('repair follow-through keeps a checked nonmatch separate from the unrecorded sign on the other chart',()=>{
 const repair=(b)=>compare(a,b,{...options,contextLens:'partners-repair'}).questionProgression;
 const known=repair(b), unknown=repair({...b,birthTime:''});
 const block=(r)=>r.blocks.find(x=>x.id==='repair-follow-through');
 const pick=(r)=>block(r).pairsWithoutTimedRows.map(x=>[x.aPosition,x.bPosition,x.axis,x.left,x.right,x.status]);
 assert.deepEqual(pick(known),[
  ['day','hour','stem','Gye','Gi','no-structural-match'],
  ['hour','day','stem','Jeong','Gi','no-structural-match'],
 ]);
 assert.deepEqual(pick(unknown),[
  ['day','hour','stem','Gye',null,'unconfirmed'],
  ['hour','day','stem','Jeong','Gi','no-structural-match'],
 ]);
 assert.equal(block(known).unconfirmed,0);
 assert.equal(block(unknown).unconfirmed,1);
 assert.deepEqual(unknown.blocks[0].rows,known.blocks[0].rows);
 assert.equal(known.blocks[0].rows[0].rule.id,'six-clash');
});

test('Mentoring keeps a different checked replacement separate from checked absence',()=>{
 const mentoring=(first,second)=>compare(a,b,{...options,axis:'stem',bPosition:'month',ruleId:'stem-clash',
  first:clock(first),second:clock(second),contextLens:'mentoring'}).questionProgression
  .blocks.find(x=>x.id==='feedback-styles').rows.find(x=>x.aPosition==='day'&&x.bPosition==='month')
  .levels.find(x=>x.level==='wolun');
 const change=mentoring('2024-03-31','2024-04-08');
 assert.equal(change.a.status,'exact-ended');
 assert.deepEqual([change.a.first.natal,change.a.first.observed,change.a.second.observed],['Gye','Jeong','Mu']);
 assert.deepEqual([change.a.checkedChange.edge,change.a.checkedChange.state,change.a.checkedChange.rules.map(x=>x.id)],
  ['second','different-rule',['stem-combination']]);
 const none=mentoring('2024-03-31','2024-05-08');
 assert.deepEqual(none.a.checkedChange,{edge:'second',state:'no-supported-match',rules:[]});
 assert.equal(change.b.checkedChange,undefined);
 const onset=mentoring('2024-04-08','2025-01-18');
 assert.equal(onset.a.status,'exact-appeared');
 assert.equal(onset.a.checkedChange.edge,'first');
 assert.deepEqual(onset.a.checkedChange.rules.map(x=>x.id),['stem-combination']);
});
