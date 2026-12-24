import assert from 'node:assert/strict';
import test from 'node:test';
import {compareRelationshipTimingObservations} from './relationship-analysis.mjs';
import {relationshipTimedSourceRoles} from './relationship-timed-source-roles.mjs';

const zone='Asia/Seoul',h=3600000, at=date=>({date,zone,time:'12:00'});
const [a,b]=['1994-02-21','1994-05-25'].map(birthDate=>({birthDate,birthTime:'10:10',zone}));
const lens={axis:'branch',aPosition:'day',bPosition:'day',ruleId:'six-harmony',contextLens:'partners-commitment'};
const from=(left,right,extra)=>compareRelationshipTimingObservations(left,right,{...lens,...extra})
 .questionReadingBalance.intervals.flatMap(span=>span.sourceTrace.details
  .filter(p=>p.axis==='branch'&&p.aPosition==='day'&&p.bPosition==='day').map(pair=>({ms:span.elapsedMs,pair})));
const values=row=>row.sources.map(p=>[p.level,p.pillar,p.visible.id,p.principal.id]);
const decades={first:at('2028-02-14'),second:at('2028-02-15'),daeunDirections:{a:'reverse',b:'reverse'}};

test('an exact repeated branch can retain the principal role while the visible roles differ by period',()=>{
 const rows=from(a,b,decades);
 assert.equal(rows.reduce((n,x)=>n+x.ms,0),24*h);
 for(const {pair} of rows){
  assert.equal(pair.decadeDependency,'a');
  assert.equal(pair.roleSources.a.anchor,'Mu');
  assert.deepEqual(values(pair.roleSources.a),[['daeun','Gye Hae','direct-wealth','indirect-wealth']]);
  assert.equal(pair.roleSources.b.anchor,'Sin');
  assert.equal(pair.roleSources.b.visible,'different-roles');
  assert.equal(pair.roleSources.b.principal,'same-role');
  assert.deepEqual(values(pair.roleSources.b),[
   ['daeun','Byeong In','direct-officer','direct-wealth'],['wolun','Gap In','direct-wealth','direct-wealth'],
  ]);
 }
 const switched=from(b,a,decades);
 assert.deepEqual(switched.map(x=>x.pair.roleSources.a),rows.map(x=>x.pair.roleSources.b));
 assert.equal(from(a,b,{...decades,daeunDirections:undefined}).length,0);
});

test('calendar-only alternative role disappears across the day boundary without erasing the same branch match',()=>{
 const x=from(a,b,{first:at('2031-02-07'),second:at('2031-02-08')});
 assert.deepEqual(x.map(r=>r.ms),[12*h,12*h]);
 const before=x[0].pair.roleSources.b,after=x[1].pair.roleSources.b;
 assert.deepEqual(values(before),[
  ['wolun','Gyeong In','rival','direct-wealth'],['ilun','Mu In','direct-resource','direct-wealth'],
 ]);
 assert.deepEqual(values(after),[['wolun','Gyeong In','rival','direct-wealth']]);
 assert.equal(after.visible,'one-source');assert.equal(before.principal,'same-role');
 assert.ok(x.every(r=>r.pair.decadeDependency===null));
});

test('a shared exact branch can persist even as neither role corresponds between people',()=>{
 const options={...lens,first:at('2031-02-07'),second:at('2031-02-08')};
 const read=(x=a,y=b)=>compareRelationshipTimingObservations(x,y,options).questionReadingBalance;
 const v=read(),utc='2031-02-07T15:00:00.000Z';
 const expected={utc,kind:'ends',left:'In',right:'Hae',placements:[{aPosition:'day',bPosition:'day'}],
  steady:'a',other:'b',stable:{level:'seun',visible:'hurting-officer',principal:'indirect-wealth'},
  usual:{level:'wolun',visible:'rival',principal:'direct-wealth'},
  daily:{level:'ilun',visible:'direct-resource',principal:'direct-wealth'},
  pillars:{stable:'Sin Hae',usual:'Gyeong In',daily:'Mu In'}};
 assert.deepEqual(v.dailyIndependentRoles,[expected]);
 assert.equal(v.dailyVisibleAgreement,undefined);assert.equal(v.dailyVisibleContrast,undefined);assert.equal(v.dailyPrincipalAgreement,undefined);
 assert.deepEqual(read(b,a).dailyIndependentRoles,[{...expected,left:'Hae',right:'In',steady:'b',other:'a'}]);
 assert.equal(read({...a,birthTime:''},b).dailyIndependentRoles,undefined);
});

test('missing Day Stem or a disagreeing pillar cannot borrow the other possible role',()=>{
 const sources={calendar:['wolun'],personalDecade:false};
 const pair={status:'checked',axis:'branch',left:'In',right:'Hae',checked:{a:sources,b:sources}};
 const result=relationshipTimedSourceRoles(pair,{a:null,b:'Sin'},{wolun:{pillar:{branch:'Hae',stem:'Gye',pillar:'Gye Hae'}}});
 assert.deepEqual(result.a,{status:'day-stem-unconfirmed',sources:[]});
 assert.deepEqual(result.b,{status:'source-unconfirmed',anchor:'Sin',sources:[]});
 assert.equal(relationshipTimedSourceRoles({...pair,axis:'stem'},{a:'Mu',b:'Sin'},{}),null);
});
