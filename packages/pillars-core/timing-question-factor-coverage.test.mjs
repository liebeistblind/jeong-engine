import test from 'node:test';
import assert from 'node:assert/strict';
import {comparePersonalTimingObservations as compare} from './timing-analysis.mjs';
import {occupiedLifeQuestionEvidence as read,coexistingQuestionFactors as compareFactors} from './timing-question-occupied-evidence.mjs';
const zone='Asia/Seoul',birth={birthDate:'1994-03-09',birthTime:'10:10',zone};
const first={date:'2025-04-04',time:'01:00',zone},second={date:'2025-04-06',time:'18:00',zone};
const path=()=>compare(birth,first,second,{direction:'reverse'}).jointPersonalPath;
const evidence=p=>compareFactors(read(p,'creative-project'),'tools-and-learning','schedule-obligations');
const h=3600000;

test('focus remains confirmed even while coexistence is unresolved',()=>{
 const p=path();
 p.spans[0].roles.seun=null;
 const r=evidence(p),c=r.coverage;
 assert.equal(r.totals.unresolved,74914186);
 assert.deepEqual(c.focus,{observedMs:65*h,ruledOutMs:0,unresolvedMs:0});
 assert.deepEqual(c.check,{observedMs:159085814,ruledOutMs:0,unresolvedMs:74914186});
 assert.deepEqual(c.together,c.check);
});

test('one unknown role slot cannot by itself support two disjoint factors',()=>{
 const startUtc='2025-04-04T16:00:00.000Z',endExclusiveUtc='2025-04-04T17:00:00.000Z';
 const make=n=>({id:'creative-project',status:'partial',spans:[{startUtc,endExclusiveUtc,elapsedMs:h,
  unknown:Array.from({length:n},(_,i)=>({level:'daeun',slot:i?'principal':'visible'})),evidence:[]}]});
 const calc=n=>compareFactors(make(n),'tools-and-learning','schedule-obligations');
 assert.equal(calc(1).totals.unresolved,h);
 assert.equal(calc(1).coverage.focus.unresolvedMs,h);
 assert.equal(calc(1).coverage.check.unresolvedMs,h);
 assert.equal(calc(1).coverage.together.ruledOutMs,h);
 assert.equal(calc(2).coverage.together.unresolvedMs,h);
});

test('each evidence lane partitions the same elapsed time, without double counting',()=>{
 const {coverage}=evidence(path());
 assert.equal(coverage.elapsedMs,65*h);
 for(const side of ['focus','check','together']){
  assert.equal(Object.values(coverage[side]).reduce((a,b)=>a+b,0),coverage.elapsedMs);
 }
 assert.equal(coverage.together.observedMs,159085814);
 assert.equal(evidence(null).coverage,null);
});
