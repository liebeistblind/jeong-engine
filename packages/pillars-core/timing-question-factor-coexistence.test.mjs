import test from 'node:test';
import assert from 'node:assert/strict';
import {comparePersonalTimingObservations as compare} from './timing-analysis.mjs';
import {occupiedLifeQuestionEvidence as recheck,coexistingQuestionFactors as coexist} from './timing-question-occupied-evidence.mjs';
const zone='Asia/Seoul', birth={birthDate:'1994-03-09',birthTime:'10:10',zone},at=(date,time)=>({date,time,zone});
const first=at('2025-04-04','01:00'),second=at('2025-04-06','18:00');
const inspect=(end=second)=>compare(birth,first,end,{direction:'reverse'});
const report=v=>v.occupiedLifeQuestions.find(x=>x.id==='creative-project');
const pair=r=>coexist(r,'tools-and-learning','schedule-obligations');
const h=3600000;

test('the obligations can appear without cancelling or extending focus evidence',()=>{
 const v=inspect(),r=report(v),p=pair(r);
 assert.equal(p.status,'checked');
 assert.deepEqual(p.totals,{together:159085814,'focus-only':74914186,'check-only':0,'not-observed':0,unresolved:0});
 assert.equal(Object.values(p.totals).reduce((a,b)=>a+b,0),65*h);
 assert.equal(p.spans[0].check.status,'not-observed');
 assert.equal(p.spans[1].status,'together');
 assert.equal(p.spans[1].startUtc,'2025-04-04T12:48:34.186Z');
 assert.ok(p.spans.at(-1).focus.evidence.length>1);
 assert.deepEqual(coexist(r,'tools-and-learning','project-resources').totals,{...p.totals,together:65*h,'focus-only':0});
});

test('an unavailable slot cannot turn an unresolved point to check into focus-only time',()=>{
 const v=inspect(),copy=structuredClone(v.jointPersonalPath);
 copy.spans[0].roles.seun=null;
 const p=pair(recheck(copy,'creative-project'));
 assert.equal(p.status,'partial');
 assert.equal(p.totals.unresolved,74914186);
 assert.equal(p.totals['focus-only'],0);
 assert.equal(p.spans[0].focus.status,'present');
 assert.equal(p.spans[0].check.status,'unresolved');
});

test('two witnessed factors may coexist even with an unrelated unverified role slot',()=>{
 const v=inspect(),copy=structuredClone(v.jointPersonalPath);
 copy.spans[1].roles.ilun=null;
 const r=recheck(copy,'creative-project'),p=pair(r);
 assert.equal(r.status,'partial');
 assert.deepEqual(p.totals,pair(report(v)).totals);
 assert.equal(p.spans[1].status,'together');
});

test('missing observation time withholds both sides and wrong question factors are rejected',()=>{
 const r=report(inspect(at('2025-04-06',''))),p=pair(r);
 assert.equal(p.status,'path-unavailable');
 assert.deepEqual(p.spans,[]);
 assert.throws(()=>coexist(r,'project-resources','training-constraints'),RangeError);
});

test('the same question can begin with obligations alone before support appears on another checked chart path',()=>{
 const v=compare(birth,at('2025-03-03','01:00'),at('2025-03-05','23:00'),{direction:'forward'});
 const result=pair(report(v));
 assert.deepEqual(result.totals,{together:169200000,'focus-only':0,'check-only':82800000,'not-observed':0,unresolved:0});
 assert.equal(result.spans[0].focus.status,'not-observed');
 assert.equal(result.spans[0].check.status,'present');
 assert.equal(result.spans[1].status,'together');
});

test('continuous coexistence windows give the exact change time without multiplying counts',()=>{
 const p=pair(report(inspect())),time='2025-04-04T12:48:34.186Z';
 assert.deepEqual(p.intervals.map(r=>[r.status,r.startUtc,r.endExclusiveUtc,r.elapsedMs]),[
   ['focus-only','2025-04-03T16:00:00.000Z',time,74914186],
   ['together',time,'2025-04-06T09:00:00.000Z',159085814],
 ]);
 assert.equal(p.intervals.reduce((sum,r)=>sum+r.elapsedMs,0),p.coverage.elapsedMs);
 const other=coexist(report(inspect()),'tools-and-learning','project-resources');
 assert.equal(other.spans.length>1,true);
 assert.deepEqual(other.intervals.map(x=>[x.status,x.elapsedMs]),[['together',65*h]]);
});

test('different kinds of unresolved evidence stay in adjacent separate windows',()=>{
 const ref={level:'ilun',slot:'principal'};
 const span=(start,end,lane)=>({startUtc:start,endExclusiveUtc:end,elapsedMs:3600000,
  evidence:[lane==='relevant'?{lane,id:'tools-and-learning'}:{lane,id:'schedule-obligations'}],unknown:[ref]});
 const a='2025-04-03T16:00:00.000Z',b='2025-04-03T17:00:00.000Z',c='2025-04-03T18:00:00.000Z';
 const p=pair({id:'creative-project',status:'partial',spans:[span(a,b,'relevant'),span(b,c,'check')]});
 assert.deepEqual(p.intervals.map(r=>[r.status,r.focus,r.check,r.together]),[
  ['unresolved','present','unresolved','unresolved'],['unresolved','unresolved','present','unresolved'],
 ]);
 assert.equal(p.totals.unresolved,2*h);
});

test('coexisting factors distinguish shared timing periods from independent timing periods',()=>{
 const r=inspect().occupiedLifeQuestions.find(row=>row.id==='resource-commitment');
 const testReport=report=>coexist(report,'resource-allocation','competing-demands');
 const v=testReport(r);
 assert.deepEqual(v.periodSources,{'same-period':161314186,'different-periods-only':72685814,'period-unresolved':0});
 assert.equal(Object.values(v.periodSources).reduce((sum,x)=>sum+x,0),v.totals.together);
 assert.ok(v.spans.some(({origins})=>origins?.commonPeriods.includes('ilun')));
 assert.deepEqual(v.sourceIntervals.map(({status,commonPeriods,startUtc,endExclusiveUtc})=>
  [status,commonPeriods.join(','),startUtc,endExclusiveUtc]),[
   ['same-period','wolun','2025-04-03T16:00:00.000Z','2025-04-04T12:48:34.186Z'],
   ['different-periods-only','','2025-04-04T12:48:34.186Z','2025-04-04T15:00:00.000Z'],
   ['same-period','ilun','2025-04-04T15:00:00.000Z','2025-04-05T15:00:00.000Z'],
   ['different-periods-only','','2025-04-05T15:00:00.000Z','2025-04-06T09:00:00.000Z'],
  ]);
 assert.equal(v.sourceIntervals.reduce((sum,x)=>sum+x.elapsedMs,0),v.totals.together);

 const s=r.spans.at(-1),p=v.spans.at(-1);
 assert.equal(p.origins.status,'different-periods-only');
 const withUnknown=(...more)=>testReport({...r,spans:[{...s,unknown:[...s.unknown,...more]}]});
 const a={level:'seun',slot:'visible'},b={level:'seun',slot:'principal'};
 const span={...s,evidence:[
  {id:'resource-allocation',lane:'relevant',origins:[{level:'daeun',slot:'visible'}]},
  {id:'competing-demands',lane:'check',origins:[{level:'wolun',slot:'visible'}]},
 ],unknown:[]};
 const pair=(...unknown)=>testReport({...r,spans:[{...span,unknown}]});
 assert.equal(pair(a).spans[0].origins.status,'different-periods-only');
 assert.equal(pair(a,b).spans[0].origins.status,'period-unresolved');
 assert.equal(pair({level:'daeun',slot:'principal'}).spans[0].origins.status,'period-unresolved');
 assert.equal(withUnknown(a).totals.together,s.elapsedMs);
});
