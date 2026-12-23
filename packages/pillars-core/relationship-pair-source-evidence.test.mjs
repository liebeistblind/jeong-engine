import assert from 'node:assert/strict';
import test from 'node:test';
import {sharedRelationshipPairSources,relationshipSharedPairScopeComparison,relationshipExactScopeNarrowing,relationshipDaeunScopeWindows,relationshipDecadeRoleTransitions} from './relationship-pair-source-evidence.mjs';
import {compareRelationshipTimingObservations} from './relationship-analysis.mjs';

const zone='Asia/Seoul',h=3600000,cue={axis:'branch',aPosition:'day',bPosition:'day',ruleId:'six-harmony',contextLens:'partners-commitment'};
const birth=date=>({birthDate:date,birthTime:'10:10',zone});
const time=date=>({date,time:'12:00',zone});
const exactDay=span=>span.sourceTrace.details.find(p=>p.aPosition==='day'&&p.bPosition==='day'&&p.axis==='branch');

test('shared absolute timing and separate personal Daeun answer different questions',()=>{
 const a=birth('1994-02-21'),b=birth('1994-05-25');
 const options={...cue,first:time('2028-02-14'),second:time('2028-02-15')};
 const personalized=compareRelationshipTimingObservations(a,b,{...options,daeunDirections:{a:'reverse',b:'reverse'}}).questionReadingBalance;
 const shared=personalized.intervals.filter(x=>exactDay(x));
 assert.equal(shared.reduce((n,x)=>n+x.elapsedMs,0),24*h);
 for(const interval of shared){
  const row=exactDay(interval);
  assert.equal(row.bothPersonalDecades,true);
  assert.deepEqual(row.sharedCalendar,[]);
  assert.deepEqual(row.checked.a,{calendar:[],personalDecade:true});
  assert.ok(row.checked.b.calendar.includes('wolun'));
 }
 assert.equal(personalized.exactPairSources.elapsed.bothPersonalDecades,24*h);
 assert.equal(personalized.exactPairSources.personalDecadeScope,'both-personal-decades-checked');
 const yes={confirmed:24*h,notObserved:0,unresolved:0};
 const no={confirmed:0,notObserved:24*h,unresolved:0};
 assert.deepEqual(personalized.exactPairSources.scopeComparison,{calendar:no,'a-only':yes,'b-only':no,both:yes});
 const reverse=compareRelationshipTimingObservations(b,a,{...options,daeunDirections:{a:'reverse',b:'reverse'}}).questionReadingBalance;
 assert.deepEqual(reverse.exactPairSources.scopeComparison,{calendar:no,'a-only':no,'b-only':yes,both:yes});
 const row={startUtc:'2028-02-14T03:00:00.000Z',endExclusiveUtc:'2028-02-15T03:00:00.000Z',elapsedMs:24*h};
 assert.deepEqual(personalized.exactPairSources.scopeWindows,[{...row,kind:'a-only'}]);
 assert.deepEqual(reverse.exactPairSources.scopeWindows,[{...row,kind:'b-only'}]);

 const common=compareRelationshipTimingObservations(a,b,options).questionReadingBalance;
 assert.equal(common.exactPairSources.personalDecadeScope,'not-in-checked-frame');
 assert.ok(common.intervals.every(x=>!exactDay(x)));
 assert.equal(common.exactPairSources.elapsed.bothPersonalDecades,0);
});

test('shared exact pair with different calendar sources counts the elapsed clock once, not once per coordinate',()=>{
 const {questionReadingBalance:r}=compareRelationshipTimingObservations(birth('1994-02-12'),birth('1994-11-18'),
  {...cue,first:time('2028-02-13'),second:time('2028-02-15')});
 const rows=r.intervals.filter(exactDay);
 assert.equal(rows.length,1);assert.equal(rows[0].sourceTrace.details.length,2);
 for(const row of rows[0].sourceTrace.details){
  assert.deepEqual(row.checked.a.calendar,['seun']);
  assert.deepEqual(row.checked.b.calendar,['ilun']);
  assert.equal(row.differentCalendarOrigins,true);
  assert.equal(row.bothPersonalDecades,false);
 }
 assert.equal(r.exactPairSources.elapsed.differentCalendarOrigins,24*h);
});

const pair={axis:'branch',aPosition:'day',bPosition:'day',left:'In',right:'Hae'};
const witness=(leads,checks)=>({coordination:[{...pair,periods:leads}],adjustment:[{...pair,periods:checks}]});
test('contradictory same-pair per-rule assignment and impossible shared calendar sign are unconfirmed',()=>{
 const a=witness(['wolun'],['seun']),b=witness(['ilun'],['ilun']);
 for(const [x,y] of [[a,b],[b,a],[b,b]]){
  const result=sharedRelationshipPairSources([pair],{a:x,b:y},['seun','wolun','ilun']);
  assert.equal(result.details[0].status,'origins-unconfirmed');
  assert.equal(result.details[0].sharedCalendar,undefined);
 }
});

test('a personal decade can be necessary on one side and corroborating on the other',()=>{
 const a=birth('1994-02-21'),b=birth('1994-05-25');
 const options={...cue,first:time('2028-02-14'),second:time('2028-02-15')};
 const reading=compareRelationshipTimingObservations(a,b,{...options,daeunDirections:{a:'reverse',b:'reverse'}}).questionReadingBalance;
 assert.equal(reading.exactPairSources.decadeDependencyElapsed.a,24*h);
 assert.equal(reading.exactPairSources.decadeDependencyElapsed['a-b'],0);
 for(const span of reading.intervals.filter(exactDay))assert.equal(exactDay(span).decadeDependency,'a');
 const swapped=compareRelationshipTimingObservations(b,a,{...options,daeunDirections:{a:'reverse',b:'reverse'}}).questionReadingBalance;
 assert.equal(swapped.exactPairSources.decadeDependencyElapsed.b,24*h);
 assert.equal(swapped.exactPairAlignment.totals['both-same-pair'],reading.exactPairAlignment.totals['both-same-pair']);
 for(const span of swapped.intervals.filter(exactDay))assert.equal(exactDay(span).decadeDependency,'b');
 assert.equal(compareRelationshipTimingObservations(a,b,options).questionReadingBalance.exactPairSources.decadeDependencyElapsed,null);
});

test('dependency masks differ from presence and the omitted frame is not a negative result',()=>{
 const all=['daeun','seun','wolun','ilun'];
 for(const [a,b,expected] of [
  [['daeun'],['daeun','ilun'],'a'],[['daeun','seun'],['daeun'],'b'],
  [['daeun'],['daeun'],'a-b'],[['daeun','seun'],['wolun'],'neither'],
  [['seun'],['ilun'],'neither']
 ]){
  const row=sharedRelationshipPairSources([pair],{a:witness(a,a),b:witness(b,b)},all).details[0];
  assert.equal(row.status,'checked');assert.equal(row.decadeDependency,expected);
 }
 const result=sharedRelationshipPairSources([pair],{a:witness(['seun'],['seun']),b:witness(['ilun'],['ilun'])},all.slice(1));
 assert.equal(result.details[0].decadeDependency,null);
});

test('separate exact pairs may give alternative evidence without requiring both decades at once',()=>{
 const checked=decadeDependency=>({status:'checked',decadeDependency});
 const make=(details,state='both-same-pair')=>({elapsedMs:h,sourceTrace:{details},pairAlignment:{state}});
 const spans=[make([checked('a'),checked('b'),checked('a')]),
  make([checked('a-b'),{status:'origins-unconfirmed'}]),make([checked('neither')]),make([],'unresolved')];
 const found=relationshipSharedPairScopeComparison(spans);
 assert.deepEqual(found,{
  calendar:{confirmed:h,notObserved:h,unresolved:2*h},
  'a-only':{confirmed:2*h,notObserved:0,unresolved:2*h},
  'b-only':{confirmed:2*h,notObserved:0,unresolved:2*h},
  both:{confirmed:3*h,notObserved:0,unresolved:h},
 });
 const partial=relationshipSharedPairScopeComparison([make([checked('a')])],{someNatalRoutesUnconfirmed:true});
 assert.equal(partial.calendar.unresolved,h);
 assert.equal(partial['a-only'].confirmed,h);
});

test('other exact pairs can keep the same elapsed time after one personal decade is excluded',()=>{
 const obs=date=>({...time(date),time:'00:00'});
 const options={...cue,first:obs('2028-02-14'),second:obs('2028-02-15'),daeunDirections:{a:'reverse',b:'reverse'}};
 const a=birth('1994-02-24'),b=birth('1994-11-18');
 const report=compareRelationshipTimingObservations(a,b,options).questionReadingBalance.exactPairSources;
 for(const entry of Object.values(report.scopeComparison))assert.deepEqual(entry,{confirmed:24*h,notObserved:0,unresolved:0});
 assert.deepEqual(report.scopeNarrowing.map(({scope,elapsedMs})=>[scope,elapsedMs]),[['calendar',24*h],['b-only',24*h]]);
 const [calendar]=report.scopeNarrowing;
 assert.deepEqual(calendar.runs,[{
  startUtc:'2028-02-13T15:00:00.000Z',endExclusiveUtc:'2028-02-14T15:00:00.000Z',elapsedMs:24*h,
  kept:[{axis:'branch',aPosition:'day',bPosition:'day',left:'Sa',right:'Sin'},
   {axis:'branch',aPosition:'hour',bPosition:'day',left:'Sa',right:'Sin'}],
  omitted:[{axis:'branch',aPosition:'month',bPosition:'month',left:'In',right:'Hae'}],
 }]);
 const swapped=compareRelationshipTimingObservations(b,a,options).questionReadingBalance.exactPairSources;
 assert.deepEqual(swapped.scopeNarrowing.map(x=>x.scope),['calendar','a-only']);
 assert.deepEqual(swapped.scopeNarrowing[0].runs[0].omitted.map(x=>[x.left,x.right]),[['Hae','In']]);
 assert.equal(compareRelationshipTimingObservations(a,b,{...options,daeunDirections:null})
  .questionReadingBalance.exactPairSources.scopeNarrowing,undefined);
});

test('necessary decade may change during a single checked comparison and unresolved intervals do not bridge it',()=>{
 const a=birth('1994-02-24'),b=birth('1994-11-18');
 const reading=compareRelationshipTimingObservations(a,b,{...cue,first:time('2028-02-13'),
  second:time('2028-02-16'),daeunDirections:{a:'reverse',b:'reverse'}}).questionReadingBalance;
 assert.deepEqual(reading.exactPairSources.scopeWindows.map(r=>[r.kind,r.elapsedMs/h]),[['a-only',12],['calendar',24],['a-only',36]]);
 const at=i=>new Date(Date.UTC(2028,3,1,i)).toISOString();
 const row=(i,deps=[])=>({startUtc:at(i),endExclusiveUtc:at(i+1),elapsedMs:h,pairAlignment:{state:'both-same-pair'},
  sourceTrace:{details:deps.map(dep=>({status:dep?'checked':'origins-unconfirmed',decadeDependency:dep}))}});
 const windows=relationshipDaeunScopeWindows([
  row(0,['a','b']),row(1,['a-b']),row(2,['a-b',null]),row(3,['a-b']),row(4,['neither']),row(5,['b']),
 ]);
 assert.deepEqual(windows.map(({kind,startUtc,endExclusiveUtc})=>[kind,startUtc,endExclusiveUtc]),
  [['either',at(0),at(1)],['both',at(1),at(2)],['both',at(3),at(4)],['calendar',at(4),at(5)],['b-only',at(5),at(6)]]);
 assert.deepEqual(relationshipDaeunScopeWindows([row(0,['a'])],{someNatalRoutesUnconfirmed:true}),[]);
});

test('the exact shared pair can require both Daeun once the same monthly pillar ceases to reinforce one side',()=>{
 const a=birth('1994-02-12'),b=birth('1994-11-18');
 const opt={...cue,first:time('2025-03-03'),second:time('2025-03-06'),daeunDirections:{a:'reverse',b:'forward'}};
 const read=(x=a,y=b,o=opt)=>compareRelationshipTimingObservations(x,y,o).questionReadingBalance;
 const v=read(),utc='2025-03-05T08:07:17.119Z';
 const pair={axis:'branch',aPosition:'month',bPosition:'month',left:'In',right:'Hae'};
 const records=v.exactPairSources.decadeRoleTransitions;
 assert.deepEqual(records,[{utc,kind:'ends',side:'b',level:'wolun',pair,before:'a',after:'a-b',
  role:{pillar:'Mu In',visible:'peer',principal:'seven-killings'}}]);
 const reverse=read(b,a,{...opt,daeunDirections:{a:'forward',b:'reverse'}}).exactPairSources.decadeRoleTransitions;
 assert.deepEqual(reverse,[{...records[0],side:'a',before:'b',pair:{...pair,left:'Hae',right:'In'}}]);
 assert.equal(read(a,b,{...opt,daeunDirections:null}).exactPairSources.decadeRoleTransitions,undefined);
 assert.equal(read({...a,birthTime:''},b).exactPairSources.decadeRoleTransitions,undefined);
 const bad=structuredClone(v.intervals);
 bad.find(x=>x.endExclusiveUtc===utc).sourceTrace.details.find(x=>x.aPosition==='month'&&x.bPosition==='month').roleSources.b.sources.find(s=>s.level==='wolun').pillar='Gyeong In';
 assert.deepEqual(relationshipDecadeRoleTransitions(bad),[]);
 assert.deepEqual(relationshipDecadeRoleTransitions(v.intervals,{someNatalRoutesUnconfirmed:true}),[]);
});

test('a different monthly visible role can end while the exact pair, personal decades and principal role remain',()=>{
 const a=birth('1994-02-12'),b=birth('1994-11-18');
 const opt={...cue,first:time('2024-03-03'),second:time('2024-03-06'),daeunDirections:{a:'reverse',b:'forward'}};
 const read=(x=a,y=b,o=opt)=>compareRelationshipTimingObservations(x,y,o).questionReadingBalance;
 const v=read(),utc='2024-03-05T02:22:28.877Z';
 const pair={axis:'branch',aPosition:'month',bPosition:'month',left:'In',right:'Hae'};
 const expected={utc,kind:'ends',side:'b',level:'wolun',pair,before:'a',after:'a-b',
  role:{pillar:'Mu In',visible:'peer',principal:'seven-killings'},
  calendarRole:{pillar:'Byeong In',visible:'indirect-resource',principal:'seven-killings'}};
 assert.deepEqual(v.exactPairSources.decadeRoleTransitions,[expected]);
 assert.deepEqual(read(b,a,{...opt,daeunDirections:{a:'forward',b:'reverse'}}).exactPairSources.decadeRoleTransitions,
  [{...expected,side:'a',before:'b',pair:{...pair,left:'Hae',right:'In'}}]);
 assert.equal(read(a,b,{...opt,daeunDirections:null}).exactPairSources.decadeRoleTransitions,undefined);
 assert.equal(read({...a,birthTime:''},b).exactPairSources.decadeRoleTransitions,undefined);
 const bad=structuredClone(v.intervals);
 bad.find(x=>x.endExclusiveUtc===utc).sourceTrace.details.find(x=>x.aPosition==='month'&&x.bPosition==='month').roleSources.b.sources.find(s=>s.level==='wolun').visible.id='direct-resource';
 assert.deepEqual(relationshipDecadeRoleTransitions(bad),[]);
});

test('a checked daily route can first remove the need for either Daeun, then loss of monthly support requires only the other Daeun',()=>{
 const a=birth('1994-02-12'),b=birth('1994-11-18');
 const opt={...cue,first:time('2023-03-03'),second:time('2023-03-06'),daeunDirections:{a:'reverse',b:'forward'}};
 const read=(x=a,y=b,o=opt)=>compareRelationshipTimingObservations(x,y,o).questionReadingBalance;
 const v=read(),pair={axis:'branch',aPosition:'month',bPosition:'month',left:'In',right:'Hae'};
 const expected=[
  {utc:'2023-03-05T15:00:00.000Z',kind:'joins',side:'a',level:'ilun',pair,before:'a',after:'neither',
   role:{pillar:'Gye Hae',visible:'indirect-wealth',principal:'direct-wealth'},
   otherCalendar:[{level:'wolun',pillar:'Gap In',visible:'seven-killings',principal:'seven-killings'}]},
  {utc:'2023-03-05T20:36:20.289Z',kind:'ends',side:'b',level:'wolun',pair,before:'neither',after:'b',
   role:{pillar:'Mu In',visible:'peer',principal:'seven-killings'},
   calendarRole:{pillar:'Gap In',visible:'seven-killings',principal:'seven-killings'},
   otherCalendar:[{level:'ilun',pillar:'Gye Hae',visible:'indirect-wealth',principal:'direct-wealth'}]},
 ];
 assert.deepEqual(v.exactPairSources.decadeRoleTransitions,expected);
 const flip=k=>({a:'b',b:'a',neither:'neither'})[k];
 const reversed=read(b,a,{...opt,daeunDirections:{a:'forward',b:'reverse'}}).exactPairSources.decadeRoleTransitions;
 assert.deepEqual(reversed,expected.map(x=>({...x,side:flip(x.side),before:flip(x.before),after:flip(x.after),pair:{...pair,left:'Hae',right:'In'}})));
 assert.equal(read(a,b,{...opt,daeunDirections:null}).exactPairSources.decadeRoleTransitions,undefined);
 const bad=structuredClone(v.intervals);
 for(const span of bad)for(const p of span.sourceTrace.details)for(const source of p.roleSources?.a?.sources??[])
  if(source.level==='ilun')source.principal.id='peer';
 assert.deepEqual(relationshipDecadeRoleTransitions(bad),[]);
 assert.deepEqual(relationshipDecadeRoleTransitions(v.intervals,{someNatalRoutesUnconfirmed:true}),[]);
});

test('scope narrowing deduplicates exact pairs and never bridges unavailable evidence',()=>{
 const selected={axis:'branch',aPosition:'day',bPosition:'day',left:'Sa',right:'Sin',status:'checked',decadeDependency:'neither'};
 const omitted={axis:'branch',aPosition:'month',bPosition:'month',left:'In',right:'Hae',status:'checked',decadeDependency:'a'};
 const unknown={...omitted,status:'origins-unconfirmed'};
 const at=i=>new Date(Date.UTC(2028,1,1,i)).toISOString();
 const frame=(i,details)=>({startUtc:at(i),endExclusiveUtc:at(i+1),elapsedMs:h,sourceTrace:{details}});
 const [out]=relationshipExactScopeNarrowing([
  frame(0,[selected,omitted,omitted]),frame(1,[omitted,selected]),frame(2,[selected,unknown]),frame(3,[selected,omitted]),
 ]);
 assert.equal(out.scope,'calendar');assert.equal(out.elapsedMs,3*h);
 assert.deepEqual(out.runs.map(x=>[x.startUtc,x.endExclusiveUtc,x.kept.length,x.omitted.length]),[[at(0),at(2),1,1],[at(3),at(4),1,1]]);
 assert.deepEqual(relationshipExactScopeNarrowing([frame(0,[selected,unknown])]),[]);
 assert.deepEqual(relationshipExactScopeNarrowing([frame(0,[selected,{...selected,decadeDependency:'a'}])]),[]);
});
