import test from 'node:test';import assert from 'node:assert/strict';
import {prepareFortuneEvidenceOverview as prepare} from './fortune-evidence-overview.mjs';
import {prepareFortuneReadingEnvelope as raw} from './fortune-reading-envelope.mjs';
const A={birthDate:'1991-10-13',birthTime:'00:10',zone:'Asia/Seoul',dayRule:'midnight'},B={...A,birthDate:'1994-04-05',birthTime:'09:31'},obs={date:'2010-07-18',time:'04:00',zone:'Asia/Seoul'},kind=(v,n)=>v[0]===n?0:v[0]>0?1:v[1]===n?2:v[2]===n?3:4;
test('every localized overview preserves all four periods, complete condition scope and separate axis evidence',()=>{
 let cases=0,levels=0,conditions=0,examples=0,contrasts=0,withheldPeriods=0;
 for(const [birth,opt] of [[A,{}],[B,{}],[{...A,birthTime:''},{}],[A,{direction:'forward'}]]){const p=prepare(birth,obs,opt),q=raw(birth,obs,opt).issue({maxConditions:2048}),e=q.envelope();for(const locale of ['ko','en','ja']){
  const i=p.issue({locale,maxConditions:2048});assert.equal(i.status,'issued-fortune-evidence-overview');const v=i.overview();assert.equal(v.locale,locale);assert.equal(v.domain,e.domain);assert.equal(v.totalMeasure,e.totalMeasure);assert.equal(v.levels.length,4);cases++;
  for(const [j,l] of v.levels.entries()){const orig=e.levels[j];assert.equal(l.level,orig.level);assert.deepEqual(l.conditionIds,orig.ids.map(x=>e.conditionIds[x]));assert.deepEqual(l.counts.map(x=>x.count),orig.counts);assert.deepEqual(l.axisSummary.map(a=>a.counts.map(x=>x.count)),orig.axes);assert.deepEqual(l.periodCoverage.map(x=>[l.level,x.slot,...x.coverage]),e.periodCoverage.filter(x=>x[0]===l.level));levels++;conditions+=l.conditionCount;if(l.emptyNote&&l.periodCoverage.some(x=>x.coverage[3]>0))withheldPeriods++;
   for(const [a,xs] of [[-1,l.compoundExamples],...l.axisSummary.map((x,i)=>[i,x.examples])])for(const x of xs){const index=e.conditionIds.indexOf(x.conditionId),c=e.conditions[index];assert.ok(orig.ids.includes(index));assert.equal(x.kind,e.dictionary.conditionKindOrder[kind(a<0?c.coverage:c.axes[a],e.totalMeasure)]);if(a<0){const r=i.readCondition({conditionId:x.conditionId});assert.deepEqual(r.condition,q.readCondition({conditionId:x.conditionId,locale}).condition);}examples++;}
   const cs=orig.ids.filter(i=>e.conditions[i].coverage[0]===0&&e.conditions[i].axes.some(a=>a[0]>0));assert.equal(l.contrastCount,cs.length);if(cs.length){assert.equal(l.contrast.conditionId,e.conditionIds[cs[0]]);contrasts++;}
  }
 }}
 assert.ok(contrasts>0&&withheldPeriods>0);console.log(JSON.stringify({cases,levels,conditions,examples,contrasts,withheldPeriods}));
});
test('an incomplete budget is not issued as a full overview; only exact issued condition can be read',()=>{
 const p=prepare(A,obs);assert.equal(p.issue({maxConditions:1}).status,'budget-required');const i=p.issue({locale:'ko',maxConditions:2048}),v=i.overview(),id=v.levels.flatMap(l=>l.conditionIds)[0];assert.equal(i.readCondition({conditionId:id}).status,'checked-fortune-overview-condition');v.levels[0].title='forged';assert.notEqual(i.overview().levels[0].title,'forged');assert.equal(i.readCondition({conditionId:'forged'}).status,'withheld');assert.equal(p.issue({locale:'zh'}).status,'withheld');
});

test('the pre-first Daeun and unspecified direction are not interpreted as absent matching conditions',()=>{
 const date={date:'1992-01-01',time:'12:00',zone:'Asia/Seoul'};
 for(const locale of ['en','ko','ja']){const u=prepare(A,date).issue({locale,maxConditions:2048}).overview().levels[0],v=prepare(A,date,{direction:'forward'}).issue({locale,maxConditions:2048}).overview().levels[0];assert.ok(u.emptyNote&&v.emptyNote&&u.emptyNote!==v.emptyNote);assert.ok(u.periodCoverage.every(x=>x.coverage[3]===60000));assert.ok(v.periodCoverage.every(x=>x.coverage[2]===60000));assert.equal(v.conditionCount,0);}
 console.log(JSON.stringify({inactiveAndUnspecifiedSeparated:3}));
});
