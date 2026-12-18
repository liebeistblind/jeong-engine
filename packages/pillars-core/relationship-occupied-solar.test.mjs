import {test} from 'node:test';
import assert from 'node:assert/strict';
import {compareRelationshipTimingObservations as compare} from './relationship-analysis.mjs';
import {checkedSolarInterval} from './checked-solar-interval.mjs';
import {solarTimingAtInstant} from './index.mjs';
const zone='Asia/Seoul';
const a={birthDate:'1994-03-18',birthTime:'10:10',zone};
const b={birthDate:'1994-03-24',birthTime:'10:10',zone};
const query={aPosition:'day',bPosition:'day',axis:'branch',ruleId:'six-clash'};
const at=(date,time='12:00')=>({date,time,zone});
const observations={first:at('2024-01-20'),second:at('2024-04-20')};

test('the same natal cue can recur in different occupied scales without adding their durations',()=>{
 const view=compare(a,b,{...query,...observations});
 assert.equal(view.status,'compared');
 assert.equal(view.daeunBoundaries,null);
 const data=view.solarIntervals;
 assert.equal(data.status,'checked');
 assert.equal(data.checkedMs,91*86400000);
 assert.deepEqual(data.events.map(x=>x.changed),[['seun','wolun'],['wolun'],['wolun']]);
 assert.equal(data.events[0].utc,'2024-02-04T08:26:49.630Z');
 assert.deepEqual(data.spans.map(row=>row.evidence.seun.b.status),['same-sign-and-rule','different-rule','different-rule','different-rule']);
 assert.deepEqual(data.spans.map(row=>row.evidence.wolun.b.status),['different-rule','no-supported-match','same-sign-and-rule','different-rule']);
 assert.equal(data.spans[2].evidence.wolun.b.observed,'Myo');
 assert.equal(data.totals.seun.bOnly,data.spans[0].elapsedMs);
 assert.equal(data.totals.wolun.bOnly,data.spans[2].elapsedMs);
 for(const group of Object.values(data.totals))assert.equal(Object.values(group).reduce((a,b)=>a+b),data.checkedMs);
 const swapped=compare(b,a,{...query,...observations}).solarIntervals;
 assert.equal(swapped.totals.wolun.aOnly,data.totals.wolun.bOnly);
 assert.equal(swapped.totals.seun.aOnly,data.totals.seun.bOnly);
});

test('At Ipchun the two people can gain different annual rules while the monthly rule disappears',()=>{
 const first=at('2024-02-04','17:26'),second=at('2024-02-04','17:27');
 const data=compare(a,b,{...query,first,second}).solarIntervals;
 const [edge]=data.events;
 assert.equal(edge.utc,'2024-02-04T08:26:49.630Z');
 assert.deepEqual(edge.changed,['seun','wolun']);
 assert.equal(edge.endpoint,false);
 const ids=row=>row.rules.map(rule=>rule.id);
 assert.deepEqual([ids(edge.evidence.seun.before.a),ids(edge.evidence.seun.after.a)],[[],['six-harm']]);
 assert.deepEqual([ids(edge.evidence.seun.before.b),ids(edge.evidence.seun.after.b)],[['six-clash'],['six-harmony']]);
 assert.deepEqual([ids(edge.evidence.wolun.before.b),ids(edge.evidence.wolun.after.b)],[['half-combination'],[]]);
 for(const level of edge.changed){
  assert.deepEqual(edge.evidence[level].before,data.spans[0].evidence[level]);
  assert.deepEqual(edge.evidence[level].after,data.spans[1].evidence[level]);
 }
 assert.equal(data.checkedMs,60000);
 assert.equal(data.totals.seun.bOnly,49630);
 assert.equal(data.totals.seun.neither,10370);
 const monthly=compare(a,b,{...query,...observations}).solarIntervals.events[1];
 assert.deepEqual(Object.keys(monthly.evidence),['wolun']);
});

test('a missing comparison clock or excessive span does not make a recurrence estimate',()=>{
 const result=obs=>compare(a,b,{...query,...obs}).solarIntervals;
 assert.equal(result({...observations,second:at('2024-04-20','')}).reason,'observation-time-not-entered');
 assert.equal(result({...observations,second:at('2026-04-20')}).reason,'span-too-long');
 assert.equal(result({first:observations.first,second:observations.first}).reason,'no-elapsed-time');
});

test('at the exact end instant Ipchun is an observed transition rather than elapsed time in the incoming year',()=>{
 const startUtc='2024-02-04T08:26:49.629Z',endUtc='2024-02-04T08:26:49.630Z';
 const pillars=utc=>Object.fromEntries(Object.entries(solarTimingAtInstant(Date.parse(utc))).map(([key,row])=>[key,row?.pillar?.pillar]));
 const result=checkedSolarInterval(solarTimingAtInstant,{startUtc,endUtc,entered:true,firstPillars:pillars(startUtc),lastPillars:pillars(endUtc)});
 assert.equal(result.status,'checked');
 assert.equal(result.spans.length,1);
 assert.equal(result.spans[0].elapsedMs,1);
 assert.equal(result.spans[0].periods.seun.pillar.pillar,'Gye Myo');
 assert.equal(result.events[0].after.seun.pillar.pillar,'Gap Jin');
});
