import test from 'node:test';
import assert from 'node:assert/strict';
import {compareRelationshipTimingObservations} from './relationship-analysis.mjs';
import {relationshipReadingBalance} from './relationship-reading-balance.mjs';

const zone='Asia/Seoul';
const a={birthDate:'1994-03-18',birthTime:'10:10',zone};
const b={...a,birthDate:'1994-05-10'};
const first={date:'2025-04-07',time:'12:00',zone},second={date:'2025-04-09',time:'12:00',zone};
const opts={first,second,axis:'branch',aPosition:'hour',bPosition:'day',ruleId:'six-harmony',contextLens:'partners'};

test('the same natal pair can raise cooperation and adjustment for one person before the other joins',()=>{
 const comparison=compareRelationshipTimingObservations(a,b,opts);
 const view=comparison.questionReadingBalance;
 assert.equal(view.status,'checked-evidence');
 assert.deepEqual(view.scales,['seun','wolun','ilun']);
 assert.equal(view.elapsedMs,172800000);
 assert.equal(view.totals['same-pair'],view.elapsedMs);
 assert.equal(view.perPerson.a['same-pair'],43200000);
 assert.equal(view.perPerson.b['same-pair'],172800000);
 assert.deepEqual(view.intervals.map(x=>[{a:x.states.a,b:x.states.b},x.elapsedMs]),[
  [{a:'neither',b:'same-pair'},129600000],[{a:'same-pair',b:'same-pair'},43200000],
 ]);
 const [initial,last]=view.intervals;
 assert.deepEqual(initial.witnesses.b.coordination.map(x=>[x.rule.id,x.periods]),[['six-harmony',['seun']]]);
 assert.ok(initial.witnesses.b.adjustment.some(x=>x.rule.id==='six-break'));
 assert.deepEqual(last.witnesses.a.coordination.map(x=>x.periods),[['ilun']]);
 const switched=compareRelationshipTimingObservations(b,a,{...opts,aPosition:'day',bPosition:'hour'}).questionReadingBalance;
 assert.deepEqual(switched.totals,view.totals);
 assert.deepEqual(switched.perPerson.a,view.perPerson.b);assert.deepEqual(switched.perPerson.b,view.perPerson.a);
 assert.equal(compareRelationshipTimingObservations(a,b,{...opts,second:{...second,time:''}}).questionReadingBalance,null);
});

const start='2025-04-07T03:00:00.000Z',end='2025-04-07T04:00:00.000Z';
const row=(rule,side,aPosition,axis='branch')=>({axis,aPosition,bPosition:'day',left:'Sa',right:'Sin',rule:{id:rule,label:rule},
 events:[{startUtc:start,endExclusiveUtc:end,elapsedMs:3600000,origins:{a:side==='a'?['ilun']:[],b:side==='b'?['seun']:[]}}]});
const frame=(rows,unconfirmed=0)=>({lens:'partners',scales:['seun','wolun','ilun'],startUtc:start,endUtc:end,checkedMs:3600000,blocks:[{rows,unconfirmed}]});
test('pooled evidence does not manufacture one shared pair or make missing routes a negative',()=>{
 const a=row('six-harmony','a','hour');
 const b=row('six-break','b','hour');
 const differentPerson=relationshipReadingBalance(frame([a,b]));
 assert.equal(differentPerson.totals['across-people'],3600000);
 assert.equal(differentPerson.perPerson.a['coordination-only'],3600000);
 assert.equal(differentPerson.perPerson.b['adjustment-only'],3600000);
 const differentPair=relationshipReadingBalance(frame([a,row('six-break','a','month')]));
 assert.equal(differentPair.totals['same-person-different-pairs'],3600000);
 assert.equal(differentPair.totals['same-pair'],0);
 const incomplete=relationshipReadingBalance(frame([a],1));
 assert.equal(incomplete.totals.unresolved,3600000);
 assert.equal(incomplete.intervals[0].witnesses.a.coordination.length,1);
 const samePair=relationshipReadingBalance(frame([a,row('six-break','a','hour')],1));
 assert.equal(samePair.totals['same-pair'],3600000);
 assert.equal(samePair.perPerson.b.unresolved,3600000);
 assert.equal(samePair.someNatalRoutesUnconfirmed,true);
 assert.equal(relationshipReadingBalance(frame([],1)).totals.unresolved,3600000);
 assert.equal(relationshipReadingBalance(frame([])).totals.neither,3600000);
});
test('duplicates do not become extra elapsed time and discrepant interval endpoints cannot be joined',()=>{
 const a=row('six-harmony','a','hour'),b=row('six-break','a','hour');
 const view=relationshipReadingBalance(frame([a,b,structuredClone(a)]));
 assert.equal(view.totals['same-pair'],3600000);
 assert.equal(view.intervals[0].witnesses.a.coordination.length,1);
 const mismatched=structuredClone(b);mismatched.events[0].startUtc='2025-04-07T03:01:00.000Z';
 assert.equal(relationshipReadingBalance(frame([a,mismatched])).status,'unavailable');
});
