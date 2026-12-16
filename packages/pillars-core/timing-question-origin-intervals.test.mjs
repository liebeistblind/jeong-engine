import test from 'node:test';
import assert from 'node:assert/strict';
import {comparePersonalTimingObservations as compare} from './timing-analysis.mjs';
import {occupiedLifeQuestionEvidence as recheck} from './timing-question-occupied-evidence.mjs';
const zone='Asia/Seoul', birth={birthDate:'1994-03-09',birthTime:'10:10',zone},at=(date,time)=>({date,time,zone});
const view=(a,b)=>compare(birth,a,b,{direction:'reverse'});
const question=v=>v.occupiedLifeQuestions.find(x=>x.id==='creative-project');
const factor=(q,id)=>q.factors.find(x=>x.role.id===id);
const first=at('2025-04-04','01:00'),second=at('2025-04-06','18:00');
const h=3600000;

test('one continuous role can be held by different periods and slots without extra elapsed time',()=>{
 const row=factor(question(view(first,second)),'direct-resource');
 assert.equal(row.runs.length,1);
 assert.equal(row.elapsedMs,65*h);
 assert.deepEqual(row.originIntervals.map(s=>s.origins.map(o=>o.level+'/'+o.slot)),[
  ['daeun/principal','ilun/visible'],['daeun/principal'],['daeun/visible']
 ]);
 assert.deepEqual(row.originIntervals.slice(1).map(s=>s.startUtc),['2025-04-04T15:00:00.000Z','2025-04-05T16:06:41.317Z']);
 assert.equal(row.originIntervals.reduce((n,x)=>n+x.elapsedMs,0),row.elapsedMs);
});

test('splitting a verified span does not manufacture a source change',()=>{
 const v=view(first,second),copy=structuredClone(v.jointPersonalPath),span=copy.spans[0];
 const boundary=new Date(Date.parse(span.startUtc)+h).toISOString();
 copy.spans.splice(0,1,{...span,endExclusiveUtc:boundary,elapsedMs:h},{...span,startUtc:boundary,elapsedMs:span.elapsedMs-h});
 assert.deepEqual(factor(recheck(copy,'creative-project'),'direct-resource'),factor(question(v),'direct-resource'));
});

test('unverified middle time cannot be bridged when the same source returns',()=>{
 const v=view(first,second),copy=structuredClone(v.jointPersonalPath);
 for(const slot of ['daeun','ilun'])copy.spans[1].roles[slot]=null;
 const result=recheck(copy,'creative-project'),row=factor(result,'direct-resource');
 assert.equal(result.status,'partial');
 assert.equal(row.runs.length,2);
 assert.equal(row.originIntervals[0].endExclusiveUtc,copy.spans[1].startUtc);
 assert.equal(row.originIntervals[1].startUtc,copy.spans[1].endExclusiveUtc);
});
