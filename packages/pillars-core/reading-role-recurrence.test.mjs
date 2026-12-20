import assert from 'node:assert/strict';
import test from 'node:test';
import {comparePersonalTimingObservations} from './timing-analysis.mjs';
import {readingRoleRecurrence} from './reading-role-recurrence.mjs';
import {LIFE_QUESTIONS} from './timing-life-questions.mjs';

const zone='Asia/Seoul',dayRule='midnight',hour=3600000,id='career-transition';
const birth={birthDate:'1994-03-09',birthTime:'10:10',zone,dayRule};
const at=date=>({date,time:'12:00',zone});
const first=at('2025-03-01'),second=at('2025-03-04');
const roleAtlas=chart=>chart.questionReadings[id].timeline.roleRecurrence;
const factor=(rows,key)=>rows.factors.find(f=>f.factor===key);

test('the same work factor may repeat exactly before switching to another Ten God',()=>{
 const rows=roleAtlas(comparePersonalTimingObservations(birth,first,second,{direction:'reverse'}));
 const output=factor(rows,'transferable-output');
 assert.deepEqual(output.totals,{exact:12*hour,'different-roles':24*hour,'different-with-unchecked':0,unresolved:0,'not-both-seen':36*hour});
 const exact=output.intervals.find(r=>r.status==='exact');
 assert.deepEqual(exact.shared.map(r=>[r.roleId,r.stem]),[['eating-god','Byeong']]);
 assert.ok(exact.shared[0].background.every(r=>r.level!=='ilun'));
 assert.ok(exact.shared[0].daily.every(r=>r.level==='ilun'));
 const different=output.intervals.find(r=>r.status==='different-roles');
 assert.deepEqual(different.alternate.map(r=>[r.background.roleId,r.daily.roleId]),[['eating-god','hurting-officer']]);
 assert.equal(factor(rows,'resources-for-transition').totals['different-roles'],36*hour);
 assert.equal(factor(rows,'preparation').totals['different-roles'],12*hour);
 for(const row of rows.factors)assert.equal(Object.values(row.totals).reduce((a,b)=>a+b,0),72*hour);
});

test('missing longer coverage neither erases a verified exact role nor makes an alternate exclusive',()=>{
 const basis=LIFE_QUESTIONS[id],terms=['eating-god','hurting-officer'],codes=['Byeong','Jeong'];
 const row=(r,level,slot='visible')=>({id:'transferable-output',lane:'relevant',
  role:{id:terms[r],stem:codes[r]},origins:[{level,slot}]});
 const frame={startUtc:'2025-03-01T03:00:00.000Z',endExclusiveUtc:'2025-03-01T04:00:00.000Z',elapsedMs:hour,
  unknown:[{level:'daeun',slot:'visible'}]};
 const input=(evidence)=>factor(readingRoleRecurrence([{...frame,evidence}],basis,{
  positions:[{position:'month',branch:'In',stems:[{stem:'Byeong',role:'intermediate'}]}],
 }),'transferable-output');
 const exact=input([row(0,'seun'),row(0,'ilun'),row(0,'ilun')]).intervals[0];
 assert.equal(exact.status,'exact');
 assert.equal(exact.shared[0].daily.length,1);
 assert.deepEqual(exact.shared[0].roots,[{position:'month',branch:'In',roles:['intermediate']}]);
 assert.equal(input([row(0,'seun'),row(1,'ilun')]).intervals[0].status,'different-with-unchecked');
 assert.equal(input([row(1,'ilun')]).intervals[0].status,'unresolved');
 assert.equal(input([row(0,'seun')]).intervals[0].status,'not-both-seen');
});
