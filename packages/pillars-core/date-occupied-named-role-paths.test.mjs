import test from 'node:test';import assert from 'node:assert/strict';import {reviewCandidateDates} from './date-review.mjs';
import {createOccupiedNamedRolePaths} from './date-occupied-named-role-paths.mjs';
const samples={"observedThroughout":{"birthDate":"1994-03-18","birthTime":"10:10","dayRule":"midnight","date":"2024-06-01","zone":"Asia/Seoul","time":"22:00","windowEnd":"02:00","endDayOffset":1,"id":"eating-god-controls-seven-killings","durations":{"observed":14400000,"checked-absent":0,"withheld":0},"common":["[\"eating-god-controls-seven-killings\",\"month/hidden/principal>daeun/branch/intermediate\",\"Eul\",\"Gi\",\"Myo\",\"O\"]","[\"eating-god-controls-seven-killings\",\"month/hidden/principal>wolun/stem/visible\",\"Eul\",\"Gi\",\"Myo\",null]","[\"eating-god-controls-seven-killings\",\"day/hidden/principal>daeun/branch/intermediate\",\"Eul\",\"Gi\",\"Myo\",\"O\"]","[\"eating-god-controls-seven-killings\",\"day/hidden/principal>wolun/stem/visible\",\"Eul\",\"Gi\",\"Myo\",null]","[\"eating-god-controls-seven-killings\",\"seun/branch/carryover>daeun/branch/intermediate\",\"Eul\",\"Gi\",\"Jin\",\"O\"]","[\"eating-god-controls-seven-killings\",\"seun/branch/carryover>wolun/stem/visible\",\"Eul\",\"Gi\",\"Jin\",null]"]},"changedOrAlternativeThroughout":{"birthDate":"1994-01-07","birthTime":"00:10","dayRule":"midnight","date":"2024-07-06","zone":"Asia/Seoul","time":"22:00","windowEnd":"02:00","endDayOffset":1,"id":"seven-killings-resource","durations":{"observed":14400000,"checked-absent":0,"withheld":0},"common":[]},"absentThroughout":{"birthDate":"1994-01-07","birthTime":"00:10","dayRule":"midnight","date":"2010-11-07","zone":"America/St_Johns","time":"00:00","windowEnd":"00:05","endDayOffset":0,"alternative":"earlier-fixed","id":"eating-god-controls-seven-killings","durations":{"observed":0,"checked-absent":3900000,"withheld":0},"common":null},"dayWithheld":{"birthDate":"1994-03-18","birthTime":"","dayRule":"late-rat","date":"2024-06-01","zone":"Asia/Seoul","time":"22:00","windowEnd":"02:00","endDayOffset":1},"partialObserved":{"birthDate":"1994-01-01","birthTime":"04:10","dayRule":"midnight","date":"2024-08-11","zone":"Asia/Seoul","time":"22:00","windowEnd":"02:00","endDayOffset":1,"id":"eating-god-controls-seven-killings","durations":{"observed":7200000,"checked-absent":7200000,"withheld":0},"common":null}},birth=x=>({birthDate:x.birthDate,birthTime:x.birthTime,dayRule:x.dayRule,zone:'Asia/Seoul',daeunDirection:'forward'});
function get(x){const r=reviewCandidateDates(birth(x),{start:x.date,end:x.date,zone:x.zone??'Asia/Seoul',time:x.time??'22:00',windowEnd:x.windowEnd??'02:00',endDayOffset:x.endDayOffset??1,minimumMinutes:10});return {r,w:r.rows[0].rootExposureWindow};}
for(const [name,s] of Object.entries(samples).filter(([k,v])=>v.id))test('actual occupied '+name,()=>{
 const {r,w}=get(s),v=createOccupiedNamedRolePaths(r).row(w),window=s.alternative?v.alternatives.find(a=>a.id===s.alternative).window:v,m=window.mechanisms.find(x=>x.id===s.id);
 assert.deepEqual(m.durations,s.durations);assert.deepEqual(m.commonExactPathThroughout,s.common);assert.equal(m.fullPattern,'not-determined');assert.equal(window.rankingAltered,false);
 assert.equal(Object.values(m.durations).reduce((a,b)=>a+b,0),window.elapsedMs);
});
test('repeated wall clock alternatives keep independent actual duration and never choose one',()=>{
 const {r,w}=get({birthDate:'1994-01-07',birthTime:'00:10',dayRule:'midnight',date:'2010-11-07',zone:'America/St_Johns',time:'00:00',windowEnd:'00:05',endDayOffset:0}),v=createOccupiedNamedRolePaths(r).row(w);
 assert.equal(v.status,'conditional-clocks');assert.equal(v.selected,null);assert.deepEqual(v.alternatives.map(a=>[a.id,a.window.elapsedMs]),[['earlier-fixed',3900000],['later-fixed',300000]]);
 for(const a of v.alternatives)for(const m of a.window.mechanisms)assert.equal(Object.values(m.durations).reduce((a,b)=>a+b,0),a.window.elapsedMs);
});
test('unknown Day, tampered record refs and interval duration rejected without changing earlier review',()=>{
 const a=get({birthDate:'1994-03-18',birthTime:'',dayRule:'late-rat',date:'2024-07-06'});assert.equal(createOccupiedNamedRolePaths(a.r).row(a.w).reason,'day-stem-unconfirmed');
 const b=get(samples.changedOrAlternativeThroughout),prev=JSON.stringify(b.r),v=createOccupiedNamedRolePaths(b.r);assert.equal(v.row(b.w).status,'compared');assert.equal(JSON.stringify(b.r),prev);const invalid=structuredClone(b.w);invalid.slices[0].originalPeriodRefs[0]=-1;assert.equal(v.row(invalid).reason,'incompatible-physical-record');
 const broken=structuredClone(b.w);broken.slices[0].elapsedMs++;assert.equal(v.row(broken).reason,'inconsistent-occupied-slice');
});

const directLevels=['daeun','seun','wolun','ilun'],directSlots=['visible','carryover','intermediate','principal'];
const signs='Gap Eul Byeong Jeong Mu Gi Gyeong Sin Im Gye'.split(' ');
const independentRoles=[['peer','rival'],['eating-god','hurting-officer'],['indirect-wealth','direct-wealth'],['seven-killings','direct-officer'],['indirect-resource','direct-resource']];
const roster={Ja:['Im',null,'Gye'],Chuk:['Gye','Sin','Gi'],In:['Mu','Byeong','Gap'],Myo:['Gap',null,'Eul'],Jin:['Eul','Gye','Mu'],Sa:['Mu','Gyeong','Byeong'],O:['Byeong','Gi','Jeong'],Mi:['Jeong','Eul','Gi'],Sin:['Mu','Im','Gyeong'],Yu:['Gyeong',null,'Sin'],Sul:['Sin','Jeong','Mu'],Hae:['Mu','Gap','Im']};
function independentRole(d,t){const a=signs.indexOf(d),b=signs.indexOf(t);assert.ok(a>=0&&b>=0);return independentRoles[(Math.floor(b/2)-Math.floor(a/2)+5)%5][a%2===b%2?0:1];}
function checkDirectRoleWindow(r,raw,w,scope){
 assert.equal(w.status,'compared');assert.equal(w.directRolesIndependentOfNamedPaths,true);assert.equal(w.slotDurationsAreIndependent,true);assert.equal(w.directRoleFields.length,16);assert.equal(w.elapsedMs,raw.elapsedMs);
 const day=r.rootExposureEvidence.natalWitnesses['day/stem'].stem;
 for(const f of w.directRoleFields){
  const i=directLevels.indexOf(f.level),j=directSlots.indexOf(f.slot);assert.ok(i>=0&&j>=0);
  const coverage={checked:0,'checked-absent':0,inactive:0,withheld:0},roleTotals=new Map();let last=null,run=0;
  for(const [k,s] of raw.slices.entries()){
   const p=r.balanceEvidence.periods[s.originalPeriodRefs[i]],pair=p.pillar?.split(' '),stem=pair?(j===0?pair[0]:roster[pair[1]][j-1]):null,branch=j===0?null:pair?.[1]??null;
   const state=stem?'checked':pair?'checked-absent':['before-first','before-birth'].includes(p.status)?'inactive':'withheld';const expectedRole=stem?independentRole(day,stem):null;
   const row=w.slices[k].direct.find(x=>x.level===f.level&&x.slot===f.slot);assert.equal(row.coverage,state);assert.equal(row.witness?.role??null,expectedRole);assert.equal(row.witness?.stem??null,stem);assert.equal(row.witness?.branch??null,stem?branch:null);
   coverage[state]+=s.elapsedMs;scope.states.add(state);scope.slots++;
   if(!stem){last=null;run=0;continue;}
   scope.roles.add(expectedRole);const a=roleTotals.get(expectedRole)??{elapsedMs:0,longestContinuousMs:0,physical:new Map()};run=last===expectedRole?run+s.elapsedMs:s.elapsedMs;last=expectedRole;
   a.elapsedMs+=s.elapsedMs;a.longestContinuousMs=Math.max(a.longestContinuousMs,run);const key=JSON.stringify([stem,branch]);a.physical.set(key,(a.physical.get(key)??0)+s.elapsedMs);roleTotals.set(expectedRole,a);
  }
  assert.deepEqual(f.coverage,coverage);assert.equal(Object.values(f.coverage).reduce((a,b)=>a+b,0),w.elapsedMs);assert.equal(f.roles.reduce((a,b)=>a+b.elapsedMs,0),coverage.checked);
  assert.equal(f.roles.length,roleTotals.size);
  for(const g of f.roles){const x=roleTotals.get(g.role);assert.ok(x);assert.equal(g.elapsedMs,x.elapsedMs);assert.equal(g.longestContinuousMs,x.longestContinuousMs);assert.deepEqual(new Map(g.witnesses.map(a=>[JSON.stringify([a.stem,a.branch]),a.elapsedMs])),x.physical);}
 }
}
test('independent booking slot roles match a separate phase/polarity and physical-roster oracle throughout each actual interval',()=>{
 const scope={roles:new Set(),states:new Set(),slots:0};
 const fixtures=[['1994-03-18','10:10','2024-06-01','22:00','02:00',1,'Asia/Seoul','forward'],['1994-01-07','00:10','2024-07-06','22:00','02:00',1,'Asia/Seoul','forward'],['1994-01-01','04:10','2024-08-11','22:00','02:00',1,'Asia/Seoul','forward'],['1994-01-07','00:10','2010-11-07','00:00','00:05',0,'America/St_Johns','forward'],['1994-03-18','10:10','2024-02-04','16:00','20:00',0,'Asia/Seoul',''],['1994-03-18','10:10','1994-04-01','10:00','12:00',0,'Asia/Seoul','forward'],['1994-03-18','10:10','2024-04-04','15:00','20:00',0,'Asia/Seoul','forward']];
 let windows=0,noCompound=0;
 for(const [birthDate,birthTime,date,time,windowEnd,endDayOffset,zone,daeunDirection] of fixtures){
  const r=reviewCandidateDates({birthDate,birthTime,zone:'Asia/Seoul',dayRule:'midnight',daeunDirection},{start:date,end:date,zone,time,windowEnd,endDayOffset});const raw=r.rows[0].rootExposureWindow,collector=createOccupiedNamedRolePaths(r),v=collector.row(raw);assert.ok(v);
  if(v.status==='conditional-clocks'){assert.equal(v.selected,null);for(const a of v.alternatives){if(!a.window)continue;checkDirectRoleWindow(r,raw.alternatives.find(x=>x.id===a.id).window,a.window,scope);windows++;}}else {checkDirectRoleWindow(r,raw,v,scope);windows++;}
  const view=v.status==='compared'?v:v.alternatives.find(a=>a.window)?.window;if(view?.mechanisms.some(x=>x.durations.observed===0)&&view.directRoleFields.some(x=>x.roles.length))noCompound++;
 }
 assert.deepEqual([...scope.states].sort(),['checked','checked-absent','inactive','withheld']);assert.equal(scope.roles.size,10);assert.ok(noCompound>0);console.log(JSON.stringify({windows,slotSliceChecks:scope.slots,roleCount:scope.roles.size,independentWithoutCompound:noCompound}));
});
test('direct role result cannot be changed by mutating a prior returned direct witness or field',()=>{
 const {r,w}=get(samples.changedOrAlternativeThroughout),c=createOccupiedNamedRolePaths(r),v=c.row(w),saved=structuredClone(v);
 v.directRoleFields[0].roles.length=0;v.slices[0].direct.find(x=>x.witness).witness.role='MUTATED';assert.deepEqual(c.row(w),saved);
});
