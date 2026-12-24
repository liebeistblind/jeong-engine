import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeRelationship} from './relationship-analysis.mjs';
import {hiddenStemsFor,tenGodFor} from './index.mjs';
const birth=(birthDate,birthTime='10:10',dayRule='midnight')=>({birthDate,birthTime,dayRule,zone:'Asia/Seoul'});
const a=birth('1994-03-09'),b=birth('1994-03-25');
const pick=(r,l='day',s='day')=>r.pairs.find(p=>p.aPosition===l&&p.bPosition===s);

test('Relationship reports a solar-term crossing only for the affected person and keeps the applied pair evidence',()=>{
 const edge=birth('2024-02-04','17:26'),later=birth('2024-02-04','17:27');
 const before=analyzeRelationship(a,edge),after=analyzeRelationship(a,later);
 assert.deepEqual(before.solarMinuteBoundaries,{a:null,b:{utc:'2024-02-04T08:26:49.630Z',
  before:{year:'Gye Myo',month:'Eul Chuk'},after:{year:'Gap Jin',month:'Byeong In'}}});
 assert.deepEqual(after.solarMinuteBoundaries,{a:null,b:null});
 const swapped=analyzeRelationship(edge,a);
 assert.deepEqual(swapped.solarMinuteBoundaries,{a:before.solarMinuteBoundaries.b,b:null});
 assert.deepEqual(before.roles,after.roles);
 assert.deepEqual(pick(before),pick(after));
 assert.notEqual(pick(before,'day','month').branch.right,pick(after,'day','month').branch.right);
 const both=analyzeRelationship(edge,birth('2024-03-05','11:22'));
 assert.equal(both.solarMinuteBoundaries.a.utc,'2024-02-04T08:26:49.630Z');
 assert.equal(both.solarMinuteBoundaries.b.before.year,both.solarMinuteBoundaries.b.after.year);
 assert.equal(analyzeRelationship(birth('2024-02-04',''),a).solarMinuteBoundaries.a,null);
});

test('The two directional day roles differ while the two structural checks survive swapping',()=>{
 const r=analyzeRelationship(a,b),s=analyzeRelationship(b,a);
 assert.equal(r.pairs.length,16);
 assert.equal(r.roles.aFromB.role.id,'seven-killings');
 assert.equal(r.roles.bFromA.role.id,'indirect-wealth');
 assert.deepEqual(r.roles.aFromB,s.roles.bFromA);
 assert.deepEqual(r.roles.bFromA,s.roles.aFromB);
 assert.deepEqual(pick(r).branch.structural,[{id:'half-combination',label:'Half combination'}]);
 assert.deepEqual(pick(r).stem.structural,[{id:'stem-clash',label:'Stem clash'}]);
 for(const p of r.pairs){
  const q=pick(s,p.bPosition,p.aPosition);
  for(const kind of ['stem','branch']){
   assert.equal(p[kind].left,q[kind].right);
   assert.deepEqual(p[kind].structural,q[kind].structural);
   assert.deepEqual(p[kind].symbolic,q[kind].symbolic);
  }
 }
});

test('An unsettled Day withholds both directional roles but not independently known sign checks',()=>{
 const r=analyzeRelationship(birth('1994-03-18','','late-rat'),b);
 assert.equal(r.roles.aFromB.anchorStatus,'ambiguous');
 assert.equal(r.roles.aFromB.status,'withheld');
 assert.equal(r.roles.bFromA.status,'withheld');
 assert.equal(pick(r,'hour','year').branch.leftStatus,'unknown');
 assert.equal(pick(r,'hour','year').branch.status,'withheld');
 assert.notEqual(pick(r,'year','year').branch.status,'withheld');
 const noMatch=r.pairs.find(p=>p.branch.status==='no-supported-match');
 assert.ok(noMatch.branch.left&&noMatch.branch.right);
 assert.deepEqual(noMatch.branch.structural,[]);
});

test('Relationship lens affects the question, never the two charts or their checks',()=>{
 const work=analyzeRelationship(a,b,'collaboration'),care=analyzeRelationship(a,b,'care');
 assert.notEqual(work.reflection.prompt,care.reflection.prompt);
 assert.deepEqual(work.roles,care.roles);
 assert.deepEqual(work.pairs,care.pairs);
 assert.throws(()=>analyzeRelationship(a,b,'rank'),/relationship context/);
});

test('A chosen relationship scenario changes the discussion, never the temperature or pair evidence',()=>{
 const base=analyzeRelationship(a,b);
 const ids=['friends','family','partners','mentoring'];
 const results=ids.map(id=>analyzeRelationship(a,b,id));
 assert.equal(new Set(results.map(r=>r.reflection.prompt)).size,ids.length);
 for(const [i,r] of results.entries()){
  assert.equal(r.reflection.id,ids[i]);
  assert.deepEqual(r.temperature,base.temperature);
  assert.deepEqual(r.roles,base.roles);
  assert.deepEqual(r.pairs,base.pairs);
 }
 const reversed=analyzeRelationship(b,a,'mentoring');
 assert.equal(reversed.reflection.prompt,results[3].reflection.prompt);
 assert.equal(reversed.temperature.tone,base.temperature.tone);
});

test('A cross-chart trio keeps the two birth anchors and the other chart contribution explicit',()=>{
 const a={birthDate:'1998-03-18',birthTime:'10:10',zone:'Asia/Seoul'};
 const b={...a,birthDate:'1994-03-18',birthTime:'08:10'};
 const grouped=analyzeRelationship(a,b).branchGroups;
 assert.deepEqual(grouped.aWithB.groups,[{
  id:'seasonal-meeting',label:'Seasonal meeting',signs:['In','Myo','Jin'],contributedSigns:['Jin'],status:'other-chart-provides-branch',
  evidence:[{base:[{position:'year',sign:'In'},{position:'month',sign:'Myo'}],other:{position:'hour',sign:'Jin'}}],
 }]);
 assert.deepEqual(grouped.bWithA.groups[0].contributedSigns,['In']);
 assert.equal(grouped.bWithA.groups[0].evidence.length,2);
 assert.deepEqual(analyzeRelationship(b,a).branchGroups.bWithA,grouped.aWithB);
 const unknownBase=analyzeRelationship({...a,birthTime:''},b).branchGroups.aWithB;
 assert.equal(unknownBase.groups[0].status,'base-completeness-unknown');
 assert.equal(unknownBase.unsettled.base[0].position,'hour');
 const unknownOther=analyzeRelationship(a,{...b,birthTime:''}).branchGroups.aWithB;
 assert.deepEqual(unknownOther.groups,[]);
 assert.equal(unknownOther.unsettled.other[0].position,'hour');
 const already=analyzeRelationship({...a,birthTime:'08:10'},b).branchGroups.aWithB;
 const existing=already.groups.filter(x=>x.id==='seasonal-meeting');
 assert.equal(existing.length,1);
 assert.equal(existing[0].status,'already-in-base');
 assert.deepEqual([...existing[0].contributedSigns].sort(),['Jin','Myo']);
 assert.ok(existing[0].evidence.some(x=>x.other.position==='hour'&&x.other.sign==='Jin'));
 assert.ok(existing[0].evidence.some(x=>x.other.position==='month'&&x.other.sign==='Myo'));
 assert.equal(analyzeRelationship(a,{...b,birthDate:'1994-05-10',birthTime:'10:10'}).branchGroups.aWithB.groups[0].id,'punishment-trio');
});

test('Cross-chart trio coverage reports directional skipped placements without treating them as absent',()=>{
 const a={birthDate:'1998-03-18',birthTime:'10:10',zone:'Asia/Seoul'};
 const b={...a,birthDate:'1994-03-18',birthTime:'08:10'};
 const full=analyzeRelationship(a,b).branchGroups;
 assert.deepEqual(full.aWithB.coverage,{status:'fully-checked',total:24,checked:24,unchecked:0});
 const missing=analyzeRelationship(a,{...b,birthTime:''}).branchGroups;
 assert.deepEqual(missing.aWithB.coverage,{status:'partially-checked',total:24,checked:18,unchecked:6});
 assert.deepEqual(missing.bWithA.coverage,{status:'partially-checked',total:24,checked:12,unchecked:12});
 assert.deepEqual(missing.aWithB.groups,[]);
 const reversed=analyzeRelationship({...b,birthTime:''},a).branchGroups;
 assert.deepEqual(reversed.aWithB.coverage,missing.bWithA.coverage);
 assert.deepEqual(reversed.bWithA.coverage,missing.aWithB.coverage);
 const checkedNoMatch=analyzeRelationship(b,{...b,birthDate:'1994-03-19'}).branchGroups;
 assert.equal(checkedNoMatch.aWithB.coverage.status,'fully-checked');
 assert.deepEqual(checkedNoMatch.aWithB.groups,[]);
});

test('The principal hidden stem is read with the same directional Day Stem and separate visibility',()=>{
 const r=analyzeRelationship(a,b);
 assert.equal(r.roles.aFromB.role.id,'seven-killings');
 assert.equal(r.roles.aFromB.principal.role.id,'indirect-wealth');
 assert.deepEqual([r.roles.aFromB.anchor,r.roles.aFromB.principal.branch,r.roles.aFromB.principal.stem],['Gap','Sul','Mu']);
 assert.equal(r.roles.bFromA.role.id,'indirect-wealth');
 assert.equal(r.roles.bFromA.principal.role.id,'direct-officer');
 assert.deepEqual([r.roles.bFromA.anchor,r.roles.bFromA.principal.branch,r.roles.bFromA.principal.stem],['Gyeong','O','Jeong']);
 const untimed=analyzeRelationship({...a,birthTime:''},b);
 assert.deepEqual(untimed.roles,r.roles);
 const unknown=analyzeRelationship(birth('1994-03-18','','late-rat'),b);
 assert.equal(unknown.roles.aFromB.principal.branch,'Sul');
 assert.equal(unknown.roles.aFromB.principal.status,'withheld');
 assert.equal(unknown.roles.aFromB.principal.role,null);
 assert.equal(unknown.roles.bFromA.principal.branchStatus,'ambiguous');
 assert.equal(unknown.roles.bFromA.principal.stem,null);
});

test('A hidden-slot match does not imply a catalogued hidden branch pattern or affect temperature',()=>{
 const a=birth('1994-03-18'),b=birth('1998-03-18');
 const r=analyzeRelationship(a,b);
 const study=r.hiddenSlots;
 const at=(s,a,b)=>s.findings.find(x=>x.aPosition===a&&x.bPosition===b);
 assert.deepEqual(study.coverage,{checked:16,total:16,unchecked:0});
 const both=at(study,'year','day'),slots=at(study,'year','year');
 assert.equal(both.status,'catalog-and-slots');
 assert.deepEqual(both.branches,['Sul','Ja']);
 assert.deepEqual(both.evidence.map(x=>[x.participants.map(p=>[p.sign,p.slot]),x.associatedPhase]),[
  [[['Jeong','intermediate'],['Im','carryover']],'Wood'],
  [[['Mu','principal'],['Gye','principal']],'Fire']]);
 assert.equal(slots.status,'slots-only');
 assert.deepEqual(slots.evidence[0].participants.map(x=>x.sign),['Sin','Byeong']);
 assert.ok(Object.values(r.temperature.cues).flat().every(x=>x.id!=='hidden-combination'));
 const swapped=at(analyzeRelationship(b,a).hiddenSlots,'day','year');
 assert.equal(swapped.status,both.status);
 assert.deepEqual(swapped.branches,[...both.branches].reverse());
 assert.deepEqual(swapped.evidence,both.evidence.map(x=>({...x,participants:[...x.participants].reverse()})));
 const incomplete=analyzeRelationship({...a,birthTime:''},b).hiddenSlots;
 assert.deepEqual(incomplete.coverage,{checked:12,total:16,unchecked:4});
 assert.ok(incomplete.unsettled.every(row=>row.aPosition==='hour'&&row.leftStatus==='unknown'));
 assert.deepEqual(at(incomplete,'year','day'),both);
});

test('Directional roles keep one Day anchor and identify all four target positions',()=>{
 const known=analyzeRelationship(a,b),reverse=analyzeRelationship(b,a);
 const forward=known.rolePositions.aFromB,back=known.rolePositions.bFromA;
 assert.deepEqual(Object.keys(forward),['year','month','day','hour']);
 assert.deepEqual(Object.keys(back),Object.keys(forward));
 assert.equal(forward.day,known.roles.aFromB);
 assert.equal(back.day,known.roles.bFromA);
 assert.deepEqual(reverse.rolePositions.aFromB,back);
 assert.deepEqual(reverse.rolePositions.bFromA,forward);
 for(const entry of Object.values(forward)){
  assert.equal(entry.anchor,forward.day.anchor);
  assert.equal(entry.status,'derived');
  assert.equal(entry.role.target.stem,entry.target);
  assert.equal(entry.principal.role.target.stem,entry.principal.stem);
 }
 assert.ok(new Set(Object.values(forward).map(row=>row.role.id)).size>1);
 assert.deepEqual(analyzeRelationship(a,b,'family').rolePositions,known.rolePositions);
});

test('The known direction retains confirmed targets when the other Day anchor is unsettled',()=>{
 const partial=analyzeRelationship(birth('1994-03-18','','late-rat'),b).rolePositions;
 for(const entry of Object.values(partial.aFromB)){
  assert.equal(entry.anchorStatus,'ambiguous');
  assert.equal(entry.status,'withheld');
  assert.equal(entry.principal.status,'withheld');
  assert.equal(entry.role,null);
 }
 const readable=partial.bFromA;
 assert.ok(readable.year.role&&readable.month.principal.role);
 assert.equal(readable.day.targetStatus,'ambiguous');
 assert.equal(readable.day.role,null);
 assert.equal(readable.hour.targetStatus,'unknown');
 assert.equal(readable.hour.principal.branchStatus,'unknown');
 assert.equal(readable.hour.principal.role,null);
});

test('The same month stems yield different roles without changing the positional facts',()=>{
 const {aFromB,bFromA}=analyzeRelationship(a,b).rolePositions;
 const left=aFromB.month,right=bFromA.month;
 assert.equal(left.target,'Jeong');
 assert.equal(right.target,'Jeong');
 assert.equal(left.principal.stem,'Eul');
 assert.equal(right.principal.stem,'Eul');
 assert.equal(left.role.id,'hurting-officer');
 assert.equal(left.principal.role.id,'rival');
 assert.equal(right.role.id,'direct-officer');
 assert.equal(right.principal.role.id,'direct-wealth');
});

test('Deleting only the target Hour withholds two targets, not the target Day or reference Day',()=>{
 const {rolePositions:known}=analyzeRelationship(a,b);
 const {rolePositions:partial}=analyzeRelationship(a,{...b,birthTime:''});
 for(const target of ['year','month','day']){
  assert.deepEqual(partial.aFromB[target],known.aFromB[target]);
  assert.deepEqual(partial.bFromA[target],known.bFromA[target]);
 }
 assert.deepEqual(partial.bFromA.hour,known.bFromA.hour);
 assert.equal(partial.aFromB.hour.anchor,known.aFromB.hour.anchor);
 assert.equal(partial.aFromB.hour.targetStatus,'unknown');
 assert.equal(partial.aFromB.hour.principal.branchStatus,'unknown');
 assert.equal(partial.aFromB.hour.role,null);
 assert.equal(partial.aFromB.hour.principal.role,null);
});

test('Pair coverage distinguishes a negative check from an unresolved chart position',()=>{
 const partial=analyzeRelationship(a,{...b,birthTime:''});
 const {coverage}=partial;
 const c=coverage.categories;
 assert.equal(coverage.total,16);
 assert.equal(c['checked-match'].length+c['checked-no-match'].length,12);
 assert.equal(c.partial.length,0);
 assert.deepEqual(c.unchecked.map(x=>[x.a,x.b]),[['year','hour'],['month','hour'],['day','hour'],['hour','hour']]);
 assert.ok(c['checked-no-match'].every(x=>x.axes.stem==='no-supported-match'&&x.axes.branch==='no-supported-match'));
 assert.ok(c['checked-match'].some(x=>[x.axes.stem,x.axes.branch].includes('matched')));
 assert.ok(c.unchecked.every(x=>x.axes.stem==='withheld'&&x.axes.branch==='withheld'));
 const entries=Object.values(c).flat();
 assert.equal(new Set(entries.map(x=>x.a+':'+x.b)).size,16);
 assert.equal(entries.flatMap(x=>Object.values(x.axes)).filter(x=>x!=='withheld').length,partial.temperature.known);
 const reversed=analyzeRelationship({...b,birthTime:''},a).coverage.categories;
 assert.deepEqual(reversed.unchecked.map(x=>[x.b,x.a]),c.unchecked.map(x=>[x.a,x.b]));
 assert.deepEqual(analyzeRelationship(a,{...b,birthTime:''},'friends').coverage,coverage);
});

test('A symbolic-only pair appears as checked with a match but never enters the temperature cues',()=>{
 const r=analyzeRelationship(a,b);
 const pair=pick(r,'year','hour');
 assert.deepEqual(pair.branch.symbolic.map(x=>x.id),['wonjin','gwimun']);
 assert.deepEqual(pair.branch.structural,[]);
 assert.equal(pair.stem.status,'no-supported-match');
 const listed=r.coverage.categories['checked-match'].find(x=>x.a==='year'&&x.b==='hour');
 assert.deepEqual(listed.axes,{stem:'no-supported-match',branch:'matched'});
 for(const cue of [...r.temperature.cues.warmth,...r.temperature.cues.adjustment]){
  assert.equal(cue.positions.some(p=>p.a==='year'&&p.b==='hour'),false);
 }
 const hiddenHour=analyzeRelationship(a,{...b,birthTime:''});
 assert.equal(hiddenHour.coverage.categories.unchecked.some(x=>x.a==='year'&&x.b==='hour'),true);
 assert.equal(hiddenHour.coverage.categories['checked-no-match'].some(x=>x.a==='year'&&x.b==='hour'),false);
});

test('Relationship clock provenance preserves separately resolved occurrences',()=>{
 const input={birthDate:'2024-11-03',birthTime:'01:30',zone:'America/New_York'};
 const first={...input,fold:'earlier'},second={...input,fold:'later'};
 const r=analyzeRelationship(first,second);
 const {a,b}=r.birthClocks;
 assert.deepEqual([a.civilTime,b.civilTime],['01:30','01:30']);
 assert.deepEqual([a.selectedOccurrence,b.selectedOccurrence],['earlier','later']);
 assert.deepEqual([a.utc,b.utc],['2024-11-03T05:30:00.000Z','2024-11-03T06:30:00.000Z']);
 assert.deepEqual([a.utcOffsetSeconds,b.utcOffsetSeconds],[-14400,-18000]);
 assert.deepEqual(analyzeRelationship(second,first).birthClocks,{a:b,b:a});
 assert.deepEqual(analyzeRelationship(first,second,'mentoring').birthClocks,r.birthClocks);
});

test('Birth clock metadata separates mean solar correction from the recorded instant',()=>{
 const source={birthDate:'2024-03-05',birthTime:'23:05',zone:'Asia/Seoul',dayRule:'late-rat'};
 const corrected={...source,birthLongitude:127.5};
 const {a,b}=analyzeRelationship(source,corrected).birthClocks;
 assert.equal(a.utc,b.utc);
 assert.equal(a.civilDate,b.civilDate);
 assert.equal(a.thresholdLocal,b.thresholdLocal);
 assert.deepEqual([a.clockBasis,b.clockBasis],['civil','mean-solar']);
 assert.deepEqual([a.dayPillarDate,b.dayPillarDate],['2024-03-06','2024-03-05']);
 assert.equal(b.longitudeCorrectionSeconds,-1800);
 const unknown=analyzeRelationship(source,{...corrected,birthTime:''}).birthClocks.b;
 assert.equal(unknown.status,'unknown-time');
 assert.equal(unknown.clockBasis,'unknown-clock');
 assert.equal(unknown.longitudeCorrectionSeconds,null);
 assert.equal(unknown.pillarReferenceTime,null);
 assert.equal(unknown.utc,null);
});

test('Two distinct recorded occurrences do not add a cue when their computed signs agree',()=>{
 const base={birthDate:'2024-11-03',birthTime:'01:30',zone:'America/New_York'};
 const first={...base,fold:'earlier'},second={...base,fold:'later'};
 const mixed=analyzeRelationship(first,second),same=analyzeRelationship(first,first);
 assert.notEqual(mixed.birthClocks.b.utc,same.birthClocks.b.utc);
 assert.deepEqual(mixed.pairs,same.pairs);
 assert.deepEqual(mixed.temperature,same.temperature);
 assert.deepEqual(mixed.coverage,same.coverage);
});

test('Historical seconds remain on the chart concerned without changing the other clock',()=>{
 const first={birthDate:'1958-01-08',birthTime:'10:10',zone:'Asia/Seoul'};
 const second={birthDate:'1901-06-01',birthTime:'12:00',zone:'Asia/Kolkata'};
 const {a,b}=analyzeRelationship(first,second).birthClocks;
 assert.equal(a.utcOffsetSeconds,30600);
 assert.equal(b.utcOffsetSeconds,19270);
 assert.equal(b.utc,'1901-06-01T06:38:50.000Z');
 assert.equal(b.selectedOccurrence,null);
});

test('Directional Ten Gods derive every real hidden slot from the other chart’s Day Stem, preserving uncertainty',()=>{
 const known=analyzeRelationship(a,b),swapped=analyzeRelationship(b,a);
 for(const direction of ['aFromB','bFromA']){
  for(const [position,row] of Object.entries(known.rolePositions[direction])){
   const roster=row.hiddenRoster;
   assert.equal(roster.status,'derived');
   assert.deepEqual(roster.slots.map(s=>[s.slot,s.stem]),hiddenStemsFor(roster.branch).map(s=>[s.role,s.stem]));
   for(const slot of roster.slots)assert.deepEqual(slot.role,tenGodFor(row.anchor,slot.stem));
   assert.deepEqual(row.principal.role,roster.slots.find(s=>s.slot==='principal').role);
   assert.deepEqual(roster,swapped.rolePositions[direction==='aFromB'?'bFromA':'aFromB'][position].hiddenRoster);
  }
 }
 const partial=analyzeRelationship({...a,birthTime:''},b);
 assert.equal(partial.rolePositions.bFromA.hour.hiddenRoster.slots,null);
 assert.equal(partial.rolePositions.bFromA.hour.hiddenRoster.status,'withheld');
 assert.deepEqual(partial.rolePositions.bFromA.month.hiddenRoster,known.rolePositions.bFromA.month.hiddenRoster);
 const ambiguous=analyzeRelationship(birth('1994-03-18','','late-rat'),b);
 for(const row of Object.values(ambiguous.rolePositions.aFromB)){
  assert.equal(row.hiddenRoster.status,'withheld');
  assert.ok(row.hiddenRoster.slots.every(slot=>slot.role===null));
 }
});

test('Identical visible and principal directional roles can conceal different real hidden-stem roles',()=>{
 const first=analyzeRelationship(a,birth('1997-06-01')).rolePositions.aFromB.year;
 const second=analyzeRelationship(a,birth('1967-06-01')).rolePositions.aFromB.year;
 assert.equal(first.target,'Jeong');assert.equal(second.target,'Jeong');assert.deepEqual(first.role,second.role);
 assert.equal(first.principal.stem,'Gi');assert.equal(second.principal.stem,'Gi');assert.deepEqual(first.principal.role,second.principal.role);
 assert.equal(first.hiddenRoster.branch,'Chuk');assert.equal(second.hiddenRoster.branch,'Mi');
 assert.deepEqual(first.hiddenRoster.slots.map(s=>s.stem),['Gye','Sin','Gi']);
 assert.deepEqual(second.hiddenRoster.slots.map(s=>s.stem),['Jeong','Eul','Gi']);
 assert.notDeepEqual(first.hiddenRoster.slots.slice(0,2).map(s=>s.role.id),second.hiddenRoster.slots.slice(0,2).map(s=>s.role.id));
});
