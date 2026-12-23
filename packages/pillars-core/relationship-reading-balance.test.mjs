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

test('both people can have two cues in their own pairs without sharing the same pair throughout',()=>{
 const a={birthDate:'1994-02-12',birthTime:'10:10',zone};
 const b={...a,birthDate:'1994-11-18'};
 const o={first:{date:'2028-02-13',time:'12:00',zone},second:{date:'2028-02-15',time:'12:00',zone},
  axis:'branch',aPosition:'day',bPosition:'day',ruleId:'six-harmony',contextLens:'partners-commitment'};
 const compared=compareRelationshipTimingObservations(a,b,o);
 const v=compared.questionReadingBalance;
 const frame=compared.questionShortJointElapsed??compared.questionShortElapsed;
 const roleWithheld=relationshipReadingBalance({...frame,rolePeriods:[]},{a:'Gi',b:'Mu'});
 assert.equal(roleWithheld.sharedRoleReading,undefined);
 assert.deepEqual(roleWithheld.exactPairAlignment.totals,v.exactPairAlignment.totals);
 assert.equal(v.totals['same-pair'],48*3600000);
 assert.deepEqual(v.exactPairAlignment.totals,{
  'both-same-pair':24*3600000,'both-different-pairs':24*3600000,'a-only':0,'b-only':0,neither:0,unresolved:0,
 });
 assert.deepEqual(v.intervals.map(r=>[r.elapsedMs/3600000,r.pairAlignment.state]),[
  [12,'both-different-pairs'],[24,'both-same-pair'],[12,'both-different-pairs'],
 ]);
 const shared=v.intervals[1].pairAlignment.sharedPairs;
 assert.deepEqual(shared.map(r=>[r.aPosition,r.bPosition,r.axis,r.left,r.right]),[
  ['day','day','branch','Sa','Sin'],['hour','day','branch','Sa','Sin'],
 ]);
 const boundaries=(value)=>value.retainedPairTransitions?.map(x=>[
  x.utc,x.kind,x.unchanged,x.changing,x.unchangedPairs.length,x.retainedOtherPairs.length,x.sharedPairs.length
 ]);
 assert.deepEqual(boundaries(v),[
  ['2028-02-13T15:00:00.000Z','added-shared','a','b',2,1,2],
  ['2028-02-14T15:00:00.000Z','removed-shared','a','b',2,1,2],
 ]);
 const reading=v.sharedRoleReading;
 assert.equal(reading.length,1);assert.deepEqual(reading[0],{
  startUtc:'2028-02-13T15:00:00.000Z',endExclusiveUtc:'2028-02-14T15:00:00.000Z',elapsedMs:86400000,
  state:{left:'Sa',right:'Sin',placements:[{aPosition:'day',bPosition:'day'},{aPosition:'hour',bPosition:'day'}],
   sources:{a:{level:'seun',visible:'rival',principal:'hurting-officer'},b:{level:'ilun',visible:'rival',principal:'indirect-resource'}}},
 });
 const reversed=compareRelationshipTimingObservations(b,a,o).questionReadingBalance;
 assert.deepEqual(boundaries(reversed),boundaries(v).map(([utc,kind,a,b,...counts])=>[utc,kind,b,a,...counts]));
 assert.equal(reversed.sharedRoleReading[0].elapsedMs,reading[0].elapsedMs);
 assert.deepEqual(reversed.sharedRoleReading[0].state.sources,{a:reading[0].state.sources.b,b:reading[0].state.sources.a});
 assert.deepEqual(reversed.exactPairAlignment.totals,v.exactPairAlignment.totals);
 assert.deepEqual(reversed.intervals[1].pairAlignment.sharedPairs.map(r=>[r.aPosition,r.bPosition,r.left,r.right]),
  shared.map(r=>[r.bPosition,r.aPosition,r.right,r.left]));
 const withhourMissing=compareRelationshipTimingObservations({...a,birthTime:''},b,o).questionReadingBalance;
 assert.equal(withhourMissing.someNatalRoutesUnconfirmed,true);
 assert.equal(withhourMissing.retainedPairTransitions,undefined);
 assert.equal(withhourMissing.sharedRoleReading,undefined);
 assert.equal(withhourMissing.exactPairAlignment.totals['both-same-pair'],24*3600000);
 assert.equal(withhourMissing.exactPairAlignment.totals['both-different-pairs'],0);
 assert.equal(withhourMissing.exactPairAlignment.totals.unresolved,24*3600000);
 assert.equal(withhourMissing.exactPairAlignment.unresolvedWithBothSidesMs,24*3600000);
 assert.deepEqual(withhourMissing.intervals.map(row=>[
  row.elapsedMs/3600000,row.pairAlignment.state,Boolean(row.pairAlignment.bothSidesConfirmed),
 ]),[[12,'unresolved',true],[24,'both-same-pair',false],[12,'unresolved',true]]);
 assert.equal(v.exactPairAlignment.unresolvedWithBothSidesMs,undefined);
 const reverseMissing=compareRelationshipTimingObservations(b,{...a,birthTime:''},o).questionReadingBalance;
 assert.deepEqual(reverseMissing.exactPairAlignment,withhourMissing.exactPairAlignment);

 assert.deepEqual(withhourMissing.intervals.find(r=>r.pairAlignment.state==='both-same-pair').pairAlignment.sharedPairs
  .map(r=>[r.aPosition,r.bPosition]),[['day','day']]);

});
test('unconfirmed natal routes cannot establish exclusivity or erase a verified shared pair',()=>{
 const ownA=[row('six-harmony','a','hour'),row('six-break','a','hour')];
 const otherB=[row('six-harmony','b','month'),row('six-break','b','month')];
 assert.equal(relationshipReadingBalance(frame([...ownA,...otherB])).exactPairAlignment.totals['both-different-pairs'],3600000);
 const uncertain=relationshipReadingBalance(frame([...ownA,...otherB],1));
 assert.equal(uncertain.exactPairAlignment.totals.unresolved,3600000);
 assert.equal(uncertain.exactPairAlignment.unresolvedWithBothSidesMs,3600000);
 const unilateral=relationshipReadingBalance(frame(ownA,1));
 assert.equal(unilateral.exactPairAlignment.totals.unresolved,3600000);
 assert.equal(unilateral.exactPairAlignment.unresolvedWithBothSidesMs,undefined);
 assert.equal(uncertain.intervals[0].pairAlignment.aPairs.length,1);
 assert.equal(uncertain.intervals[0].pairAlignment.bPairs.length,1);
 const aAndB=ownA.map(a=>({...a,events:a.events.map(e=>({...e,origins:{a:['ilun'],b:['seun']}}))}));
 assert.equal(relationshipReadingBalance(frame(aAndB,1)).exactPairAlignment.totals['both-same-pair'],3600000);
});

test('stems and branches at the same chart positions never become one reciprocal pair',()=>{
 const aSupport=row('six-harmony','a','hour');
 const aCheck={...row('stem-clash','a','hour','stem'),left:'Gap',right:'Gyeong'};
 aSupport.events[0].origins.b=['seun'];
 const bCheck=row('six-break','b','hour');
 const valid=relationshipReadingBalance(frame([aSupport,aCheck,bCheck]));
 assert.equal(valid.exactPairAlignment.totals['b-only'],3600000);
 assert.equal(valid.exactPairAlignment.totals['both-same-pair'],0);
 const conflicting={...row('six-break','a','hour'),left:'Hae',right:'In'};
 assert.equal(relationshipReadingBalance(frame([aSupport,conflicting])).status,'unavailable');
});

test('one fully checked placement is enough for the same visible and different hidden reading',()=>{
 const a={birthDate:'1994-02-12',birthTime:'12:10',zone},b={...a,birthDate:'1994-11-18',birthTime:'10:10'};
 const o={first:{date:'2028-02-13',time:'12:00',zone},second:{date:'2028-02-15',time:'12:00',zone},
  axis:'branch',aPosition:'day',bPosition:'day',ruleId:'six-harmony',contextLens:'partners-commitment'};
 const compare=(x,y)=>compareRelationshipTimingObservations(x,y,o);
 const v=compare(a,b),short=v.questionReadingBalance;
 const frame=v.questionShortJointElapsed??v.questionShortElapsed;
 const expected=compare({...a,birthTime:'10:10'},b).questionReadingBalance.sharedRoleReading[0];
 assert.equal(short.someNatalRoutesUnconfirmed,false);
 assert.equal(short.sharedRoleReading.length,1);
 assert.deepEqual(short.sharedRoleReading[0],{...expected,state:{...expected.state,placements:[{aPosition:'day',bPosition:'day'}]}});
 assert.equal(short.exactPairAlignment.totals['both-same-pair'],86400000);
 assert.equal(expected.state.placements.length,2);
 const reverse=compare(b,a).questionReadingBalance.sharedRoleReading[0];
 assert.deepEqual(reverse,{...short.sharedRoleReading[0],state:{left:'Sin',right:'Sa',placements:[{aPosition:'day',bPosition:'day'}],
  sources:{a:expected.state.sources.b,b:expected.state.sources.a}}});
 const withheld=relationshipReadingBalance({...frame,rolePeriods:[]},{a:'Gi',b:'Mu'});
 assert.equal(withheld.sharedRoleReading,undefined);
 const missing=compare({...a,birthTime:''},b).questionReadingBalance;
 assert.equal(missing.someNatalRoutesUnconfirmed,true);
 assert.equal(missing.sharedRoleReading,undefined);
});

test('existing shared natal pairs can persist when a checked boundary adds other shared pairs',()=>{
 const yearA={birthDate:'1994-02-12',birthTime:'10:10',zone};
 const yearB={...yearA,birthDate:'1994-11-18'};
 const option={first:{date:'2025-04-08',time:'12:00',zone},second:{date:'2025-04-10',time:'12:00',zone},
  axis:'branch',aPosition:'day',bPosition:'day',ruleId:'six-harmony',contextLens:'partners-commitment',
  daeunDirections:{a:'reverse',b:'forward'}};
 const v=compareRelationshipTimingObservations(yearA,yearB,option).questionReadingBalance;
 const [change,ended]=v.retainedPairTransitions;
 assert.equal(v.retainedPairTransitions.length,2);
 assert.deepEqual(ended,{...change,kind:'removed-shared',utc:'2025-04-09T15:00:00.000Z'});
 assert.deepEqual([change.utc,change.kind,change.unchanged,change.changing],['2025-04-08T15:00:00.000Z','added-shared','b','a']);
 assert.deepEqual(change.retainedSharedPairs.map(p=>[p.aPosition,p.bPosition,p.left,p.right]),[['month','month','In','Hae']]);
 assert.deepEqual(change.sharedPairs.map(p=>[p.aPosition,p.bPosition,p.left,p.right]),[['day','day','Sa','Sin'],['hour','day','Sa','Sin']]);
 assert.equal(v.exactPairAlignment.totals['both-same-pair'],48*3600000);
 const reversal=compareRelationshipTimingObservations(yearB,yearA,{...option,daeunDirections:{a:'forward',b:'reverse'}}).questionReadingBalance;
 assert.deepEqual(reversal.exactPairAlignment,v.exactPairAlignment);
 assert.deepEqual(reversal.retainedPairTransitions.map(({unchanged,changing,utc})=>[unchanged,changing,utc]),[['a','b',change.utc],['a','b',ended.utc]]);
 const incomplete=compareRelationshipTimingObservations({...yearA,birthTime:''},yearB,option).questionReadingBalance;
 assert.equal(incomplete.someNatalRoutesUnconfirmed,true);
 assert.equal(incomplete.retainedPairTransitions?.some(e=>e.retainedSharedPairs?.length)??false,false);
});

test('the same principal hidden role can coexist with different visible roles from each person’s checked period',()=>{
 const a={birthDate:'1994-03-25',birthTime:'10:10',zone},b={...a,birthDate:'1994-05-10'};
 const opts={first:{date:'2028-02-13',time:'12:00',zone},second:{date:'2028-02-15',time:'12:00',zone},
  axis:'branch',aPosition:'hour',bPosition:'day',ruleId:'six-harmony',contextLens:'partners-commitment'};
 const v=compareRelationshipTimingObservations(a,b,opts);
 const expected={
  startUtc:'2028-02-13T15:00:00.000Z',endExclusiveUtc:'2028-02-14T15:00:00.000Z',elapsedMs:86400000,
  state:{left:'Sa',right:'Sin',sharedSlot:'principal',placements:[{aPosition:'hour',bPosition:'day'}],
   sources:{a:{level:'seun',visible:'indirect-resource',principal:'peer'},b:{level:'ilun',visible:'hurting-officer',principal:'peer'}}},
 };
 assert.deepEqual(v.questionReadingBalance.sharedRoleReading,[expected]);
 const reverse=compareRelationshipTimingObservations(b,a,{...opts,aPosition:'day',bPosition:'hour'}).questionReadingBalance;
 assert.deepEqual(reverse.sharedRoleReading,[{...expected,state:{...expected.state,left:'Sin',right:'Sa',
  placements:[{aPosition:'day',bPosition:'hour'}],sources:{a:expected.state.sources.b,b:expected.state.sources.a}}}]);
 const frame=v.questionShortJointElapsed??v.questionShortElapsed;
 assert.equal(relationshipReadingBalance({...frame,rolePeriods:[]},{a:'Im',b:'Gye'}).sharedRoleReading,undefined);
 const unknown=compareRelationshipTimingObservations({...a,birthTime:''},b,opts);
 assert.equal(unknown.questionReadingBalance?.sharedRoleReading,undefined);
});

test('only the visible role agrees while a daily source joins a still-shared exact pair',()=>{
 const a={birthDate:'1997-01-15',birthTime:'10:10',zone,dayRule:'midnight'},b={...a,birthDate:'1997-01-06'};
 const at=date=>({date,time:'12:00',zone,dayRule:'late-rat'});
 const opts={first:at('2025-08-15'),second:at('2025-08-17'),axis:'branch',aPosition:'day',bPosition:'day',
  ruleId:'six-harmony',contextLens:'partners-commitment'};
 const run=(x,y,extra={})=>compareRelationshipTimingObservations(x,y,{...opts,...extra}).questionReadingBalance;
 const found=run(a,b);
 const base={left:'Sa',right:'Sin',placements:[{aPosition:'day',bPosition:'day'},{aPosition:'hour',bPosition:'day'}],
  steady:'a',other:'b',stable:{level:'wolun',visible:'direct-resource',principal:'direct-wealth'},
  usual:{level:'seun',visible:'direct-officer',principal:'indirect-resource'},
  daily:{level:'ilun',visible:'direct-resource',principal:'indirect-resource'}};
 assert.equal(found.exactPairAlignment.totals['both-same-pair'],48*3600000);
 assert.deepEqual(found.dailyVisibleAgreement,[
  {utc:'2025-08-15T14:00:00.000Z',kind:'joins',...base},{utc:'2025-08-16T14:00:00.000Z',kind:'ends',...base},
 ]);
 const reverse=run(b,a).dailyVisibleAgreement;
 assert.deepEqual(reverse.map(({utc,kind,steady,other,daily})=>[utc,kind,steady,other,daily]),
  found.dailyVisibleAgreement.map(r=>[r.utc,r.kind,'b','a',r.daily]));
 assert.equal(run({...a,birthTime:''},b)?.dailyVisibleAgreement,undefined);
 const frame=compareRelationshipTimingObservations(a,b,opts).questionShortElapsed;
 assert.equal(relationshipReadingBalance({...frame,rolePeriods:[]},{a:'Mu',b:'Byeong'}).dailyVisibleAgreement,undefined);
 assert.deepEqual(run(a,b,{first:at('2025-08-16')}).dailyVisibleAgreement.map(r=>r.kind),['ends']);
});

test('A different daily role can enter without erasing the checked monthly and annual role agreement',()=>{
 const a={birthDate:'1997-01-15',birthTime:'10:10',zone,dayRule:'midnight'},b={...a,birthDate:'1997-02-23'};
 const at=date=>({date,time:'12:00',zone,dayRule:'late-rat'});
 const opts={first:at('2025-08-15'),second:at('2025-08-17'),axis:'branch',aPosition:'day',bPosition:'day',
  ruleId:'six-harmony',contextLens:'partners-commitment'};
 const run=(x,y,extra={})=>compareRelationshipTimingObservations(x,y,{...opts,...extra}).questionReadingBalance;
 const view=run(a,b),rows=view.dailyVisibleContrast;
 assert.equal(view.exactPairAlignment.totals['both-same-pair'],48*3600000);
 assert.equal(view.dailyVisibleAgreement,undefined);
 assert.equal(rows.length,2);
 const base={left:'Sa',right:'Sin',placements:[{aPosition:'day',bPosition:'day'},{aPosition:'hour',bPosition:'day'}],
  steady:'a',other:'b',stable:{level:'wolun',visible:'direct-resource',principal:'direct-wealth'},
  usual:{level:'seun',visible:'direct-resource',principal:'peer'},
  daily:{level:'ilun',visible:'rival',principal:'peer'}};
 assert.deepEqual(rows,[
  {utc:'2025-08-15T14:00:00.000Z',kind:'joins',...base},{utc:'2025-08-16T14:00:00.000Z',kind:'ends',...base},
 ]);
 assert.deepEqual(run(b,a).dailyVisibleContrast.map(x=>[x.utc,x.kind,x.steady,x.other]),rows.map(x=>[x.utc,x.kind,'b','a']));
 assert.equal(run({...a,birthTime:''},b)?.dailyVisibleContrast,undefined);
 assert.deepEqual(run(a,b,{first:at('2025-08-16')}).dailyVisibleContrast.map(x=>x.kind),['ends']);
 const frame=compareRelationshipTimingObservations(a,b,opts).questionShortElapsed;
 assert.equal(relationshipReadingBalance({...frame,rolePeriods:[]},{a:'Mu',b:'Byeong'}).dailyVisibleContrast,undefined);
});

test('a new distinct daily visible role does not erase the same principal hidden role in both longer periods',()=>{
 const a={birthDate:'1997-01-02',birthTime:'10:10',zone,dayRule:'midnight'},b={...a,birthDate:'1997-01-18'};
 const at=date=>({date,time:'12:00',zone,dayRule:'late-rat'});
 const opts={first:at('2025-08-15'),second:at('2025-08-17'),axis:'branch',aPosition:'hour',bPosition:'day',
  ruleId:'six-harmony',contextLens:'partners-commitment'};
 const run=(x,y,extra={})=>compareRelationshipTimingObservations(x,y,{...opts,...extra}).questionReadingBalance;
 const full=run(a,b),rows=full.dailyPrincipalAgreement;
 assert.equal(full.exactPairAlignment.totals['both-same-pair'],48*3600000);
 assert.equal(full.dailyVisibleAgreement,undefined);
 assert.equal(full.dailyVisibleContrast,undefined);
 const base={left:'Sa',right:'Sin',placements:[{aPosition:'hour',bPosition:'day'}],
  steady:'a',other:'b',stable:{level:'wolun',visible:'peer',principal:'seven-killings'},
  usual:{level:'seun',visible:'direct-wealth',principal:'seven-killings'},
  daily:{level:'ilun',visible:'direct-officer',principal:'seven-killings'}};
 assert.deepEqual(rows,[
  {utc:'2025-08-15T14:00:00.000Z',kind:'joins',...base},{utc:'2025-08-16T14:00:00.000Z',kind:'ends',...base},
 ]);
 assert.deepEqual(run(b,a,{aPosition:'day',bPosition:'hour'}).dailyPrincipalAgreement.map(x=>[x.utc,x.kind,x.steady,x.other]),
  rows.map(x=>[x.utc,x.kind,'b','a']));
 assert.equal(run({...a,birthTime:''},b)?.dailyPrincipalAgreement,undefined);
 assert.equal(run(a,{...b,birthDate:'1997-02-23'})?.dailyPrincipalAgreement,undefined);
 const frame=compareRelationshipTimingObservations(a,b,opts).questionShortElapsed;
 assert.equal(relationshipReadingBalance({...frame,rolePeriods:[]},{a:'Gap',b:'Gyeong'}).dailyPrincipalAgreement,undefined);
 assert.deepEqual(run(a,b,{first:at('2025-08-16')}).dailyPrincipalAgreement.map(x=>x.kind),['ends']);
});

test('the same yearly pair remains before and after the other person’s checked daily overlap',()=>{
 const x={birthDate:'1994-03-25',birthTime:'10:10',zone},y={...x,birthDate:'1994-05-10'};
 const opts={first:{date:'2028-02-13',time:'12:00',zone},second:{date:'2028-02-15',time:'12:00',zone},
  axis:'branch',aPosition:'hour',bPosition:'day',ruleId:'six-harmony',contextLens:'partners-commitment'};
 const compare=(a,b,o=opts)=>compareRelationshipTimingObservations(a,b,o).questionReadingBalance;
 const v=compare(x,y);
 const simplify=({utc,kind,steady,other,pair,retain,daily})=>({utc,kind,steady,other,pair,
  retain:retain.map(w=>[w.lane,w.rule.id,w.periods]),daily:daily.map(w=>[w.lane,w.rule.id,w.periods])});
 const pair={axis:'branch',aPosition:'hour',bPosition:'day',left:'Sa',right:'Sin'};
 const rows=v.retainedDailyPairEdges.map(simplify);
 assert.deepEqual(rows.map(({utc,kind,steady,other,pair})=>[utc,kind,steady,other,pair]),[
  ['2028-02-13T15:00:00.000Z','joins','a','b',pair],['2028-02-14T15:00:00.000Z','ends','a','b',pair],
 ]);
 for(const row of rows){
  assert.deepEqual(row.retain,[
   ['coordination','six-harmony',['seun']],
   ['adjustment','six-break',['seun']],['adjustment','punishment-pair',['seun']],
  ]);
  assert.deepEqual(row.daily,row.retain.map(([lane,id])=>[lane,id,['ilun']]));
 }
 const swapped=compare(y,x,{...opts,aPosition:'day',bPosition:'hour'});
 assert.deepEqual(swapped.retainedDailyPairEdges.map(simplify),rows.map(row=>({...row,steady:'b',other:'a',
  pair:{axis:'branch',aPosition:'day',bPosition:'hour',left:'Sin',right:'Sa'}})));
 const partial=compare({...x,birthTime:''},y);
 assert.equal(partial?.retainedDailyPairEdges,undefined);
 const startsInside=compare(x,y,{...opts,first:{...opts.first,date:'2028-02-14'}});
 assert.deepEqual(startsInside.retainedDailyPairEdges.map(x=>x.kind),['ends']);
 assert.equal(v.exactPairAlignment.totals['both-same-pair'],24*3600000);
});
