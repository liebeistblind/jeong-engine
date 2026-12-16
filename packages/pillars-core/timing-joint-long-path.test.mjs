import test from 'node:test';
import assert from 'node:assert/strict';
import {comparePersonalTimingObservations as compare} from './timing-analysis.mjs';
const zone='Asia/Seoul',birth={birthDate:'1994-03-09',birthTime:'10:10',zone};
const at=date=>({date,time:'12:00',zone});
test('one operating decade changes separately from the solar month without mixing evidence',()=>{
 const r=compare(birth,at('2025-04-03'),at('2025-04-08'),{direction:'reverse',order:9});
 const p=r.jointLongPath;
 assert.equal(p.spans.length,3);
 assert.deepEqual(p.events.map(x=>x.levels),[['wolun'],['daeun']]);
 assert.equal(p.events[1].utc,'2025-04-05T16:06:41.317Z');
 assert.deepEqual(p.spans.map(s=>s.daeun.order),[3,3,4]);
 assert.equal(p.spans.map(s=>s.seun).every(x=>x===p.spans[0].seun),true);
 assert.equal(p.spans[0].wolun===p.spans[1].wolun,false);
 assert.equal(p.spans[1].wolun,p.spans[2].wolun);
 assert.equal(p.spans.reduce((sum,span)=>sum+span.elapsedMs,0),5*864e5);
 assert.equal(p.spans[1].roles.daeun.visible.stem,'Gap');
 assert.equal(p.spans[2].roles.daeun.visible.stem,'Gye');
 assert.deepEqual(p,compare(birth,at('2025-04-03'),at('2025-04-08'),{direction:'reverse',order:2}).jointLongPath);
});
test('without a verified Daeun change, existing solar evidence is not turned into a combined path',()=>{
 const only=compare(birth,at('2025-04-03'),at('2025-04-05'),{direction:'reverse'});
 assert.ok(only.solarPathBetween);
 assert.equal(only.jointLongPath,null);
 assert.equal(compare(birth,at('2025-04-03'),at('2025-04-08')).jointLongPath,null);
 assert.equal(compare(birth,at('2025-04-03'),{...at('2025-04-08'),time:''},{direction:'reverse'}).jointLongPath,null);
});
