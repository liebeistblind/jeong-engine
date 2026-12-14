import test from 'node:test';
import assert from 'node:assert/strict';
import {chart,SEUN_PROFILE} from './index.mjs';
const input={birthDate:'1994-03-18',birthTime:'10:10',zone:'Asia/Seoul'};

test('Seun selects an Ipchun-to-Ipchun year and leaves the natal chart intact',()=>{
  const c=chart({...input,seunYear:2024}),plain=chart(input);
  assert.deepEqual(c.pillars,plain.pillars);
  assert.equal(plain.seun,null);
  const s=c.seun;
  assert.equal(s.profile,SEUN_PROFILE);
  assert.equal(s.pillar.pillar,'Gap Jin');
  assert.ok(Math.abs(Date.parse(s.startUtc)-Date.parse('2024-02-04T17:27+09:00'))<120000);
  assert.equal(s.endExclusiveUtc,chart({...input,seunYear:2025}).seun.startUtc);
  assert.equal(chart({birthDate:'2024-02-04',birthTime:'17:20',zone:'Asia/Seoul'}).pillars.year.pillar,'Gye Myo');
  assert.equal(chart({birthDate:'2024-02-04',birthTime:'17:35',zone:'Asia/Seoul'}).pillars.year.pillar,s.pillar.pillar);
  assert.ok(s.byPillar.year.relations.some(x=>x.id==='six-clash'&&x.natalSign==='Sul'&&x.annualSign==='Jin'));
  assert.ok(s.byPillar.month.relations.some(x=>x.id==='six-harm'));
});

test('Seun preserves missing natal data and never inserts a chart position',()=>{
  const missing=chart({...input,birthTime:'',seunYear:'2024'}).seun;
  assert.equal(missing.byPillar.hour,null);
  assert.deepEqual(Object.keys(missing.byPillar),['year','month','day','hour']);
  const ambiguous=chart({...input,birthDate:'2024-02-04',birthTime:'',seunYear:2024}).seun;
  assert.equal(ambiguous.status,'natal-unresolved');
  assert.equal(ambiguous.byPillar,null);
  assert.equal(ambiguous.pillar.pillar,'Gap Jin');
  assert.throws(()=>chart({...input,seunYear:2100}),/1901 through 2099/);
  assert.throws(()=>chart({...input,seunYear:'2024.5'}),/1901 through 2099/);
});
