import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeRelationship,compareRelationshipTimingObservations} from './relationship-analysis.mjs';

const zone='Asia/Seoul';
const a={birthDate:'1994-03-18',birthTime:'10:10',zone};
const b={birthDate:'1994-03-24',birthTime:'10:10',zone};
const axes=view=>view.questionEvidence.blocks.map(block=>block.evidence.map(row=>[row.aPosition,row.bPosition,row.axis].join('/')));

test('one pair yields different checked positions for first dates, commitments and repairs',()=>{
 const [dating,commit,repair]=['partners-dating','partners-commitment','partners-repair'].map(lens=>analyzeRelationship(a,b,lens));
 assert.deepEqual(axes(dating),[['day/day/stem'],['day/month/branch','month/day/branch']]);
 assert.deepEqual(axes(commit),[['day/day/branch'],['month/month/branch'],['day/hour/branch','hour/day/branch']]);
 assert.deepEqual(axes(repair),[['day/day/branch'],['day/day/stem'],['day/hour/stem','hour/day/stem']]);
 assert.ok(commit.questionEvidence.blocks[0].evidence[0].rules.some(x=>x.id==='six-clash'));
 assert.deepEqual(dating.pairs,commit.pairs);
 assert.deepEqual(commit.temperature,repair.temperature);
});

test('a missing hour withholds only the affected side of commitment and repair checks',()=>{
 for(const lens of ['partners-commitment','partners-repair']){
  const evidence=analyzeRelationship(a,{...b,birthTime:''},lens).questionEvidence.blocks.at(-1).evidence;
  assert.deepEqual(evidence.map(x=>[x.aPosition,x.bPosition]),[['day','hour'],['hour','day']]);
  assert.equal(evidence[0].status,'unconfirmed');
  assert.notEqual(evidence[1].status,'unconfirmed');
 }
});

test('two observations carry the actual chosen partner question rather than a generic romance tag',()=>{
 const clocks={first:{date:'2024-01-20',time:'12:00',zone},second:{date:'2024-03-06',time:'12:00',zone}};
 const checked={axis:'branch',aPosition:'day',bPosition:'day',ruleId:'six-clash'};
 const commitment=compareRelationshipTimingObservations(a,b,{...clocks,...checked,contextLens:'partners-commitment'}).questionProgression;
 const dating=compareRelationshipTimingObservations(a,b,{...clocks,...checked,contextLens:'partners-dating'}).questionProgression;
 assert.equal(commitment.status,'checked');
 assert.ok(commitment.blocks[0].rows.some(x=>x.rule.id==='six-clash'));
 assert.equal(dating.blocks.some(x=>x.rows.some(r=>r.aPosition==='day'&&r.bPosition==='day'&&r.axis==='branch')),false);
});
