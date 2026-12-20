import assert from 'node:assert/strict';
import test from 'node:test';
import {compareRecurrenceRootContacts} from './reading-root-contacts.mjs';

const root={position:'hour',branch:'Sa',roles:['carryover']};
const long=[{level:'wolun',slot:'visible'}],day=[{level:'ilun',slot:'visible'}];
const fixture={wolun:'Mu In',ilun:'Mu Sin'};
const trace=(a=fixture,r=root)=>compareRecurrenceRootContacts([r],long,day,a)[0].pairs[0];
const ids=rules=>rules.map(x=>x.id);
test('month and day carry the same Mu role yet touch one natal Sa root with different rules',()=>{
 const x=trace();
 assert.equal(x.status,'different-structural-rules');
 assert.equal(x.background.branch,'In');assert.equal(x.short.branch,'Sin');
 assert.deepEqual(ids(x.inBoth),['punishment-pair']);
 assert.deepEqual(ids(x.backgroundOnly),['six-harm']);
 assert.deepEqual(ids(x.dailyOnly),['six-break','six-harmony']);
});
test('unknown longer period is not absent and known daily evidence survives',()=>{
 const x=trace({ilun:'Mu Sin'});
 assert.equal(x.status,'unconfirmed');
 assert.equal(x.background.status,'period-branch-unconfirmed');
 assert.deepEqual(ids(x.short.rules),['punishment-pair','six-break','six-harmony']);
 assert.equal(trace({ilun:'Mu Sin',wolun:'Xx Unknown'}).status,'unconfirmed');
});
test('neither matching within the horizon is separate from a verified repeated sign and rule',()=>{
 assert.equal(trace({wolun:'Eul Sa',ilun:'Gi Sa'},{position:'day',branch:'O',roles:['carryover']}).status,'no-structural-rule-in-both');
 const x=trace({wolun:'Mu Sin',ilun:'Mu Sin'});
 assert.equal(x.status,'same-sign-and-rule');
 assert.deepEqual(ids(x.inBoth),['punishment-pair','six-break','six-harmony']);
});

test('the checked 24h chart-reading path keeps a monthly harm and daily harmony/break on the same root',async()=>{
 const {comparePersonalTimingObservations}=await import('./timing-analysis.mjs');
 const zone='Asia/Seoul',dayRule='midnight';
 const at=date=>({date,time:'00:00',zone});
 const birth={birthDate:'1994-03-09',birthTime:'10:10',zone,dayRule};
 const x=comparePersonalTimingObservations(birth,at('2025-02-08'),at('2025-02-09'),{direction:'reverse'});
 const v=x.questionReadings['resource-commitment'].timeline.roleRecurrence;
 const resource=v.factors.find(row=>row.factor==='resource-allocation');
 assert.equal(resource.totals.exact,86400000);
 const found=resource.intervals.flatMap(r=>r.shared).find(r=>r.roleId==='indirect-wealth');
 const actual=found.rootContacts.find(row=>row.position==='hour'&&row.branch==='Sa')
  .pairs.find(r=>r.background.level==='wolun'&&r.short.level==='ilun');
 assert.equal(actual.status,'different-structural-rules');
 assert.equal(actual.background.period,'Mu In');assert.equal(actual.short.period,'Mu Sin');
 assert.deepEqual(ids(actual.inBoth),['punishment-pair']);
 assert.deepEqual(ids(actual.backgroundOnly),['six-harm']);
 assert.deepEqual(ids(actual.dailyOnly),['six-break','six-harmony']);
});

test('confirmed monthly and daily contacts remain separate if the personal decade was not applied',async()=>{
 const {comparePersonalTimingObservations}=await import('./timing-analysis.mjs');
 const zone='Asia/Seoul';
 const at=date=>({date,time:'00:00',zone});
 const x=comparePersonalTimingObservations({birthDate:'1994-03-09',birthTime:'10:10',dayRule:'midnight',zone},
  at('2025-02-08'),at('2025-02-09'));
 const t=x.questionReadings['resource-commitment'].timeline;
 assert.equal(t.uncheckedDurationMs.daeun,86400000);
 const active=t.roleRecurrence.factors.find(r=>r.factor==='resource-allocation').intervals[0].shared
  .find(r=>r.roleId==='indirect-wealth').rootContacts.find(r=>r.position==='hour');
 assert.ok(active.pairs.every(p=>p.background.level!=='daeun'));
 const inspected=active.pairs.find(p=>p.background.level==='wolun'&&p.short.level==='ilun');
 assert.deepEqual(ids(inspected.backgroundOnly),['six-harm']);
 assert.deepEqual(ids(inspected.dailyOnly),['six-break','six-harmony']);
});
