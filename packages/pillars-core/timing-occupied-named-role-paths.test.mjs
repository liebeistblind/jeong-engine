import test from 'node:test';import assert from 'node:assert/strict';
import {checkedNamedRoleIntervals,mergeCheckedTimingIntervals} from './timing-occupied-named-role-paths.mjs';
const zone='Asia/Seoul',birth={birthDate:'1994-01-07',birthTime:'00:10',zone,dayRule:'midnight'},a={date:'2024-07-06',time:'22:00',zone},b={date:'2024-07-07',time:'02:00',zone};
test('exact four-hour path has full named-role union yet no one common exact path',()=>{const x=checkedNamedRoleIntervals(birth,a,b,{direction:'forward'}),m=x.mechanisms.find(x=>x.id==='seven-killings-resource');assert.equal(x.elapsedMs,14400000);assert.deepEqual(Object.values(x.coverage),Array(4).fill(14400000));assert.equal(m.observedThroughout,true);assert.deepEqual(m.commonExactPathThroughout,[]);});
test('long comparison never manufactures daily occupied evidence',()=>{const r=checkedNamedRoleIntervals(birth,{date:'2024-02-01',time:'12:00',zone},{date:'2025-02-05',time:'12:00',zone},{direction:'forward'});assert.equal(r.status,'compared');assert.equal(r.coverage.ilun,0);assert.equal(r.coverage.daeun,r.elapsedMs);assert.ok(r.slices.every(s=>s.checkedPillars.ilun===null));});
test('unknown birth hour keeps Day-based paths but Daeun unavailable',()=>{const r=checkedNamedRoleIntervals({...birth,birthTime:''},a,b,{direction:'forward'});assert.equal(r.status,'compared');assert.equal(r.coverage.daeun,0);assert.ok(r.slices.every(s=>s.checkedPillars.daeun===null));});
test('ambiguous Day and unentered observations fail closed',()=>{const q=checkedNamedRoleIntervals({...birth,birthDate:'1994-03-18',birthTime:'',dayRule:'late-rat'},a,b);assert.equal(q.reason,'day-stem-unconfirmed');assert.equal(checkedNamedRoleIntervals(birth,{...a,time:''},b).status,'withheld');assert.equal(checkedNamedRoleIntervals(birth,b,a).status,'withheld');});
test('actual recorded term minute cannot supply definite personal Daeun',()=>{const q=checkedNamedRoleIntervals({...birth,birthDate:'1994-04-05',birthTime:'09:31'},a,b,{direction:'forward'});assert.equal(q.status,'compared');assert.equal(q.coverage.daeun,0);});
test('missing or torn interval rejected and unavailable clocks remain null',()=>{const s=[{lo:0,hi:6,value:{seun:'S',wolun:'W'}}];assert.equal(mergeCheckedTimingIntervals(s,[{lo:1,hi:6,value:'D'}],null,0,6),null);const p=mergeCheckedTimingIntervals(s,[{lo:0,hi:2,value:'D1'},{lo:2,hi:6,value:'D2'}],null,0,6);assert.deepEqual(p.map(x=>[x.lo,x.hi,x.checked.daeun]),[[0,2,null],[2,6,null]]);});

test('a prepared comparison uses its own private checked snapshot, never caller-edited paths or a copied object',async()=>{
 const {comparePersonalTimingObservations}=await import('./timing-analysis.mjs');const {occupiedNamedRolePathsForComparison}=await import('./timing-occupied-named-role-paths.mjs');
 const opts={direction:'forward'},v=comparePersonalTimingObservations(birth,a,b,opts),copy=structuredClone(v);
 assert.equal(occupiedNamedRolePathsForComparison(copy).reason,'checked-engine-comparison-required');
 v.solarPathBetween.spans.splice(0);const x=occupiedNamedRolePathsForComparison(v);assert.equal(x.status,'compared');assert.equal(x.elapsedMs,14400000);assert.ok(Object.isFrozen(x));assert.equal(occupiedNamedRolePathsForComparison(v),x);assert.deepEqual(x,checkedNamedRoleIntervals(birth,a,b,opts));
});

// Independent element/polarity arithmetic and fixed Korean hidden-stem roster.
const levels=['daeun','seun','wolun','ilun'],slots=['visible','carryover','intermediate','principal'];
const signs='Gap Eul Byeong Jeong Mu Gi Gyeong Sin Im Gye'.split(' ');
const roleTable=[['peer','rival'],['eating-god','hurting-officer'],['indirect-wealth','direct-wealth'],['seven-killings','direct-officer'],['indirect-resource','direct-resource']];
const roster={Ja:['Im',null,'Gye'],Chuk:['Gye','Sin','Gi'],In:['Mu','Byeong','Gap'],Myo:['Gap',null,'Eul'],Jin:['Eul','Gye','Mu'],Sa:['Mu','Gyeong','Byeong'],O:['Byeong','Gi','Jeong'],Mi:['Jeong','Eul','Gi'],Sin:['Mu','Im','Gyeong'],Yu:['Gyeong',null,'Sin'],Sul:['Sin','Jeong','Mu'],Hae:['Mu','Gap','Im']};
const refRole=(d,t)=>{const a=signs.indexOf(d),b=signs.indexOf(t);assert.ok(a>=0&&b>=0);return roleTable[(Math.floor(b/2)-Math.floor(a/2)+5)%5][a%2===b%2?0:1];};
function independentDirectCheck(r,day,{firstStart=null,coverageEnd=null}={},seen){
 assert.equal(r.status,'compared');assert.equal(r.directRoleFields.length,16);assert.ok(r.directRolesIndependentOfNamedPaths&&r.slotDurationsAreIndependent);
 for(const [index,f] of r.directRoleFields.entries()){
  const l=levels[Math.floor(index/4)],j=index%4;assert.equal(f.level,l);assert.equal(f.slot,slots[j]);
  const coverage={checked:0,'checked-absent':0,inactive:0,withheld:0},total=new Map();let last=null,run=0;
  for(const s of r.slices){
   const pair=s.checkedPillars[l]?.split(' '),branch=j===0?null:pair?.[1]??null,stem=pair?(j===0?pair[0]:roster[pair[1]][j-1]):null;
   const inactive=l==='daeun'&&firstStart!==null&&Date.parse(s.endExclusiveUtc)<=Date.parse(firstStart);
   if(l==='daeun'&&coverageEnd&&Date.parse(s.startUtc)>=Date.parse(coverageEnd))assert.equal(pair,undefined);
   const state=stem?'checked':pair?'checked-absent':inactive?'inactive':'withheld';
   const role=stem?refRole(day,stem):null,w=s.direct[index];assert.equal(w.coverage,state);assert.equal(w.witness?.role??null,role);assert.equal(w.witness?.stem??null,stem);assert.equal(w.witness?.branch??null,stem?branch:null);
   coverage[state]+=s.elapsedMs;seen.states.add(state);seen.slots++;
   if(!role){last=null;run=0;continue;}seen.roles.add(role);
   const x=total.get(role)??{sum:0,longest:0,witnesses:new Map()};run=last===role?run+s.elapsedMs:s.elapsedMs;last=role;x.sum+=s.elapsedMs;x.longest=Math.max(x.longest,run);
   const key=JSON.stringify([stem,branch]);x.witnesses.set(key,(x.witnesses.get(key)??0)+s.elapsedMs);total.set(role,x);
  }
  assert.deepEqual(f.coverage,coverage);assert.equal(Object.values(coverage).reduce((a,b)=>a+b,0),r.elapsedMs);
  assert.equal(f.roles.reduce((a,b)=>a+b.elapsedMs,0),coverage.checked);assert.equal(f.roles.length,total.size);
  for(const g of f.roles){const x=total.get(g.role);assert.equal(g.elapsedMs,x.sum);assert.equal(g.longestContinuousMs,x.longest);assert.deepEqual(new Map(g.witnesses.map(w=>[JSON.stringify([w.stem,w.branch]),w.elapsedMs])),x.witnesses);}
  if(j===0)assert.equal(r.coverage[l],coverage.checked);
 }
}
test('Fortune direct roles follow exact physical stems, coverage edges and withheld intervals independently of compound paths',async()=>{
 const {chart}=await import('./index.mjs');const at=(date,time,zone='Asia/Seoul',fold)=>({date,time,zone,fold});const edgeBirth={birthDate:'1994-03-27',birthTime:'10:10',zone};
 const opt={direction:'forward'},scope={roles:new Set(),states:new Set(),slots:0};
 const firstStart='1997-03-23T13:14:34.101Z',coverageEnd='2097-03-22T19:14:34.101Z';
 const scenarios=[
  [birth,a,b,opt,{}],
  [{...birth,birthTime:''},a,b,opt,{}],
  [birth,at('2024-02-01','12:00'),at('2025-02-05','12:00'),opt,{}],
  [birth,at('2010-11-07','00:00','America/St_Johns','earlier'),at('2010-11-07','00:05','America/St_Johns'),opt,{}],
  [birth,at('2010-11-07','00:00','America/St_Johns','later'),at('2010-11-07','00:05','America/St_Johns'),opt,{}],
  [edgeBirth,at('1997-03-23','12:00'),at('1997-03-24','09:00'),opt,{firstStart}],
  [edgeBirth,at('2097-03-22','12:00'),at('2097-03-23','12:00'),opt,{coverageEnd}],
  [edgeBirth,at('1997-03-08','12:00'),at('1997-04-21','12:00'),opt,{firstStart}],
  [{...birth,birthDate:'1994-04-05',birthTime:'09:31'},a,b,opt,{}],
  [birth,a,b,{},{}],
 ];
 for(const [person,first,second,options,edges] of scenarios){
  const natal=chart(person),day=natal.pillars.day?.stem??natal.candidateAgreement.signs.day.stem.value;
  const r=checkedNamedRoleIntervals(person,first,second,options);independentDirectCheck(r,day,edges,scope);
  const field=r.directRoleFields[0];
  if(edges.firstStart){const active=Date.parse(r.endExclusiveUtc)-Date.parse(edges.firstStart);assert.equal(field.coverage.checked,active);assert.equal(field.coverage.inactive,r.elapsedMs-active);}
  if(edges.coverageEnd){const active=Date.parse(edges.coverageEnd)-Date.parse(r.startUtc);assert.equal(field.coverage.checked,active);assert.equal(field.coverage.withheld,r.elapsedMs-active);assert.equal(field.coverage.inactive,0);}
 }
 assert.equal(scope.roles.size,10);assert.deepEqual([...scope.states].sort(),['checked','checked-absent','inactive','withheld']);
 console.log(JSON.stringify({intervals:scenarios.length,slotSliceChecks:scope.slots,roleCount:scope.roles.size}));
});
test('Fortune and Date Selection share exact direct-role fields and preserve separate clock alternatives and continuous runs',async()=>{
 const {reviewCandidateDates}=await import('./date-review.mjs');const {createOccupiedNamedRolePaths}=await import('./date-occupied-named-role-paths.mjs');
 const opt={direction:'forward'},person={...birth,daeunDirection:'forward'},clock='America/St_Johns';
 for(const [q,observations,expected] of [
  [{start:'2024-07-06',end:'2024-07-06',zone,time:'22:00',windowEnd:'02:00',endDayOffset:1},[[a,b]],[[['indirect-resource',7200000,7200000],['rival',7200000,7200000]]]],
  [{start:'2010-11-07',end:'2010-11-07',zone:clock,time:'00:00',windowEnd:'00:05'},['earlier','later'].map(fold=>[{date:'2010-11-07',time:'00:00',zone:clock,fold},{date:'2010-11-07',time:'00:05',zone:clock}]),[[['indirect-resource',360000,300000],['direct-resource',3540000,3540000]],[['indirect-resource',300000,300000]]]],
 ]){
  const review=reviewCandidateDates(person,q),book=createOccupiedNamedRolePaths(review).row(review.rows[0].rootExposureWindow);
  const windows=book.status==='conditional-clocks'?book.alternatives.map(x=>x.window):[book];assert.equal(windows.length,observations.length);
  for(const [i,[first,second]] of observations.entries()){
   const r=checkedNamedRoleIntervals(person,first,second,opt),w=windows[i];assert.equal(r.elapsedMs,w.elapsedMs);assert.deepEqual(r.directRoleFields,w.directRoleFields);
   assert.deepEqual(r.directRoleFields.find(x=>x.level==='ilun'&&x.slot==='visible').roles.map(x=>[x.role,x.elapsedMs,x.longestContinuousMs]),expected[i]);
   assert.ok(Object.isFrozen(r.directRoleFields)&&Object.isFrozen(r.directRoleFields[0].roles));
  }
 }
});
