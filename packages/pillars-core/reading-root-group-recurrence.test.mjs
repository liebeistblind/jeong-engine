import assert from 'node:assert/strict';
import test from 'node:test';
import {comparePersonalTimingObservations} from './timing-analysis.mjs';
import {recurringDailyRootTransitions} from './reading-role-recurrence.mjs';
import {recurringRootGroupRoutes} from './reading-root-group-recurrence.mjs';

const zone='Asia/Seoul',dayRule='midnight',h=3600000;
const at=(date,time='00:00')=>({date,time,zone});
const chart=(birthDate,birthTime='10:10')=>({birthDate,birthTime,zone,dayRule});
const factor=(result,question,id)=>result.questionReadings[question].timeline.roleRecurrence.factors.find(r=>r.factor===id);
const joined=(record,roleId,groupId,position)=>record.intervals.flatMap(span=>
 span.shared.filter(r=>r.roleId===roleId).flatMap(item=>item.rootGroups.groups
  .filter(group=>group.rule.id===groupId&&group.anchors.some(x=>x.position===position)).map(group=>({span,group,item}))));
test('same visible Mu and natal Hour root on two real dates do not establish the same full punishment route',()=>{
 const id='resource-commitment',name='resource-allocation',birth=chart('1994-03-09');
 const first=comparePersonalTimingObservations(birth,at('2025-02-08'),at('2025-02-09'));
 const second=comparePersonalTimingObservations(birth,at('2025-02-18'),at('2025-02-19'));
 const a=factor(first,id,name),b=factor(second,id,name);
 assert.equal(a.totals.exact,24*h);assert.equal(b.totals.exact,24*h);
 const from=joined(a,'indirect-wealth','punishment-trio','hour');
 assert.equal(from.reduce((n,x)=>n+x.span.elapsedMs,0),24*h);
 for(const {group,item} of from){
  assert.deepEqual(group.routes,[[{level:'wolun',sign:'In'},{level:'ilun',sign:'Sin'}]]);
  assert.equal(group.dailySupply,'required');assert.deepEqual(item.rootGroups.uncheckedLevels,['daeun']);
  assert.deepEqual(group.natalMembers,[{position:'hour',branch:'Sa',exactRoot:true}]);
  assert.ok(item.rootContacts.find(x=>x.position==='hour').pairs.some(x=>x.inBoth.some(r=>r.id==='punishment-pair')));
 }
 assert.equal(joined(b,'indirect-wealth','punishment-trio','hour').length,0);
 const untimed=comparePersonalTimingObservations(chart('1994-03-09',''),at('2025-02-08'),at('2025-02-09'));
 assert.equal(joined(factor(untimed,id,name),'indirect-wealth','punishment-trio','hour').length,0);
});

test('same role and same group can span a boundary but the daily source stops being an alternative',()=>{
 const input=chart('1994-02-21');
 const a=at('2025-06-06','12:00'),b=at('2025-06-07','12:00');
 const timed=comparePersonalTimingObservations(input,a,b,{direction:'reverse'});
 const f=factor(timed,'career-transition','preparation');
 const matches=joined(f,'direct-resource','three-harmony','year');
 assert.ok(matches.every(({group})=>group.natalMembers.some(x=>x.branch==='In'&&!x.exactRoot)));
 assert.deepEqual(matches.map(({span,group})=>[span.elapsedMs,group.dailySupply,group.routes.map(r=>r.map(p=>p.level))]),[
  [12*h,'alternative',[['wolun'],['ilun']]],
  [12*h,'not-a-source',[['wolun']]]
 ]);
});

test('partially known natal membership does not prove daily necessity',()=>{
 const roster={positions:[{position:'year',branch:'Sa'},{position:'month',branch:'Myo'},{position:'day',branch:'O'},{position:'hour'}]};
 const root={position:'year',branch:'Sa',roles:['carryover']};
 const observed={seun:'Eul Sa',wolun:'Mu In',ilun:'Mu Sin'};
 const found=recurringRootGroupRoutes(roster,[root],observed);
 assert.equal(found.natalComplete,false);
 assert.equal(found.groups.find(x=>x.rule.id==='punishment-trio').dailySupply,'unconfirmed');
 assert.equal(recurringRootGroupRoutes(roster,[{...root,position:'hour'}],observed).groups.length,0);
 assert.equal(recurringRootGroupRoutes(roster,[root],null).groups.length,0);
});

test('an already natal group is not a timely activation and an unchecked day is not a verified non-source',()=>{
 const root={position:'year',branch:'Sul',roles:['principal']};
 const natal=branches=>({positions:['year','month','day','hour'].map((position,i)=>({position,branch:branches[i]}))});
 const full=natal(['Sul','In','O','Myo']);
 const periods={daeun:'Mu O',seun:'Mu In',wolun:'Mu O',ilun:'Mu O'};
 assert.ok(recurringRootGroupRoutes(full,[root],periods).groups.every(x=>x.rule.id!=='three-harmony'));
 const missingO=natal(['Sul','In','Ja','Myo']);
 const missingDay=recurringRootGroupRoutes(missingO,[root],{...periods,ilun:null});
 assert.equal(missingDay.groups.find(x=>x.rule.id==='three-harmony').dailySupply,'unconfirmed');
});

test('a checked daily alternative ends without removing the recurring role or the monthly route',()=>{
 const input=chart('1994-02-21');
 const a=at('2025-06-06','12:00'),b=at('2025-06-07','12:00');
 const timed=comparePersonalTimingObservations(input,a,b,{direction:'reverse'});
 const f=factor(timed,'career-transition','preparation');
 const [transition]=f.dailyRootTransitions;
 assert.equal(transition.kind,'daily-alternative-ended');
 assert.equal(transition.utc,'2025-06-06T15:00:00.000Z');
 assert.equal(transition.rule.id,'three-harmony');
 assert.equal(transition.roleId,'direct-resource');
 assert.deepEqual(transition.retained.map(x=>x.map(y=>y.level)),[['wolun']]);
 assert.deepEqual(transition.dailyOptions.map(x=>x.map(y=>y.level)),[['ilun']]);
 assert.equal(f.totals.exact,24*h);
 for(const mutate of [
  x=>{x[1].startUtc='2025-06-06T15:01:00.000Z'},
  x=>{x[1].shared.find(r=>r.roleId==='direct-resource').rootGroups.natalComplete=false},
  x=>{x[1].shared.find(r=>r.roleId==='direct-resource').rootGroups.uncheckedLevels.push('ilun')},
  x=>{x[1].shared.find(r=>r.roleId==='direct-resource').rootGroups.groups.find(g=>g.rule.id==='three-harmony').anchors[0].position='month'},
 ]){
  const spans=structuredClone(f.intervals);mutate(spans);
  assert.equal(recurringDailyRootTransitions(spans).find(x=>x.roleId==='direct-resource'&&x.rule.id==='three-harmony'),undefined);
 }
});

test('the nearby entering and ending alternatives retain distinct roles and natal roots',()=>{
 const f=factor(comparePersonalTimingObservations(chart('1994-02-21'),
  at('2025-06-05','12:00'),at('2025-06-07','12:00'),{direction:'reverse'}),'career-transition','preparation');
 assert.deepEqual(f.dailyRootTransitions.map(x=>[x.utc,x.kind,x.roleId,x.anchors.map(y=>y.position),x.retained,x.dailyOptions]),[
  ['2025-06-05T15:00:00.000Z','daily-alternative-entered','indirect-resource',['month','day'],[[{level:'wolun',sign:'O'}]],[[{level:'ilun',sign:'O'}]]],
  ['2025-06-06T15:00:00.000Z','daily-alternative-ended','direct-resource',['year'],[[{level:'wolun',sign:'O'}]],[[{level:'ilun',sign:'O'}]]],
 ]);
 assert.equal(Object.values(f.totals).reduce((total,ms)=>total+ms,0),48*h);
});

test('the monthly route starts at Mangjong, independently of the daily rule and right endpoint',()=>{
 const start=at('2025-06-05','12:00');
 const solar='2025-06-05T09:56:40.819Z';
 const monthly=[[{level:'wolun',sign:'O'}]],both=[...monthly,[{level:'ilun',sign:'O'}]];
 for(const [rule,date,time,minute,daily,afterDaily,duration] of [
  ['midnight','2025-06-06','00:00','00:01','2025-06-05T15:00:00.000Z','2025-06-05T15:01:00.000Z',12*h],
  ['late-rat','2025-06-05','23:00','23:01','2025-06-05T14:00:00.000Z','2025-06-05T14:01:00.000Z',11*h],
 ]){
  const input={...chart('1994-02-21'),dayRule:rule};
  const run=t=>comparePersonalTimingObservations(input,start,at(date,t),{direction:'reverse'});
  const ended=run(time),extended=run(minute);
  for(const r of [ended,extended]){
   assert.deepEqual(r.solarPathBetween.events.map(({utc,before,after,changed})=>({utc,before,after,changed})),[
    {utc:solar,before:{seun:'Eul Sa',wolun:'Sin Sa'},after:{seun:'Eul Sa',wolun:'Im O'},changed:['wolun']},
   ]);
   assert.deepEqual(r.ilunBetween.events.map(({utc,before,after})=>({utc,before,after})),[
    {utc:daily,before:'Eul Sa',after:'Byeong O'},
   ]);
   const independent=r.questionReadings['career-transition'].after.factors.find(x=>x.id==='preparation')
    .nearTerm.find(x=>x.level==='ilun'&&x.roleId==='indirect-resource');
   assert.deepEqual(independent.rootContext.branchGroups.groups.find(g=>g.rule.id==='three-harmony').routes,both);
  }
  const scope=(r)=>factor(r,'career-transition','preparation');
  const windows=(r)=>joined(scope(r),'indirect-resource','three-harmony','month').map(({span,group})=>
   [span.startUtc,span.endExclusiveUtc,group.dailySupply,group.routes]);
  assert.deepEqual(windows(ended),[[solar,daily,'not-a-source',monthly]]);
  assert.equal(scope(ended).dailyRootTransitions,undefined);
  assert.equal(scope(ended).totals.exact,duration);
  assert.deepEqual(windows(extended),[[solar,daily,'not-a-source',monthly],[daily,afterDaily,'alternative',both]]);
  assert.equal(scope(extended).totals.exact,duration+60000);
  assert.deepEqual(scope(extended).dailyRootTransitions.map(x=>[x.utc,x.kind,x.roleId,x.retained,x.dailyOptions]),[
   [daily,'daily-alternative-entered','indirect-resource',monthly,[both[1]]],
  ]);
 }
});

test('only an observed monthly acquisition is tied to the later daily entry',()=>{
 const input=chart('1994-02-21'),end=at('2025-06-06','00:01');
 const read=(start,options={direction:'reverse'})=>factor(comparePersonalTimingObservations(input,start,end,options),'career-transition','preparation');
 const entry=f=>f.dailyRootTransitions?.find(x=>x.kind==='daily-alternative-entered'&&x.roleId==='indirect-resource');
 assert.deepEqual(entry(read(at('2025-06-05','12:00'))).monthlyAcquisition,{
  utc:'2025-06-05T09:56:40.819Z',before:'Sin Sa',after:'Im O',
 });
 const startsLate=entry(read(at('2025-06-05','20:00')));
 assert.ok(startsLate);
 assert.equal(startsLate.monthlyAcquisition,undefined);
 const incomplete=entry(read(at('2025-06-05','12:00'),{}));
 assert.ok(incomplete);
 assert.equal(incomplete.monthlyAcquisition,undefined);
});
