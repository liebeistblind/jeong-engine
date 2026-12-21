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

test('same exact role retains a verified place when another checked place stops contributing',()=>{
 const v=view(first,second),q=question(v),matches=q.retainedSourceChanges.filter(r=>r.role.id==='direct-resource');
 const principal={level:'daeun',slot:'principal'},daily={level:'ilun',slot:'visible'};
 assert.deepEqual(matches.map(({utc,retained,gained,lost,unresolvedBefore,unresolvedAfter})=>
  [utc,retained,gained,lost,unresolvedBefore,unresolvedAfter]),[['2025-04-04T15:00:00.000Z',[principal],[],[daily],[],[]]]);
 assert.ok(q.sourceHandoffs.some(r=>r.role.id==='direct-resource'&&r.utc==='2025-04-05T16:06:41.317Z'));
 const path=structuredClone(v.jointPersonalPath);
 const era=path.spans.find(row=>row.startUtc===matches[0].utc);
 era.roles.ilun.visible=null;
 const uncertain=recheck(path,'creative-project').retainedSourceChanges.find(r=>r.utc===matches[0].utc&&r.role.id==='direct-resource');
 assert.deepEqual([uncertain.retained,uncertain.lost,uncertain.unresolvedAfter],[[principal],[],[daily]]);
 const opposite=structuredClone(v.jointPersonalPath);
 const right=opposite.spans.findIndex(row=>row.startUtc===matches[0].utc);
 const left=opposite.spans[right-1];
 const rightSide=opposite.spans[right];
 [left.roles.ilun,rightSide.roles.ilun]=[rightSide.roles.ilun,left.roles.ilun];
 const regained=recheck(opposite,'creative-project').retainedSourceChanges.find(r=>r.utc===matches[0].utc&&r.role.id==='direct-resource');
 assert.deepEqual([regained.retained,regained.gained,regained.unresolvedBefore],[[principal],[daily],[]]);
 left.roles.ilun.visible=null;
 const previousUnknown=recheck(opposite,'creative-project').retainedSourceChanges.find(r=>r.utc===matches[0].utc&&r.role.id==='direct-resource');
 assert.deepEqual([previousUnknown.retained,previousUnknown.gained,previousUnknown.unresolvedBefore],[[principal],[],[daily]]);
});
