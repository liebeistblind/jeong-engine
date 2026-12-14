import test from 'node:test';
import assert from 'node:assert/strict';
import {compareDaeunDirections,chart,natalBasicsFor,natalMarkerIndexFor,civilDateAt,dailyCalendarFor,alignedNatalPeriodsForCalendarDay,solarMonthSequenceFor,chartAtSolarMonth,civilMonthsForWolun,daeunCountedYearView,chartAtDaeunYear,periodPillarFields,tenGodFor,twelveSpiritFor,twelveStageFor,TWELVE_STAGES_PROFILES} from './index.mjs';

test('Ilun names the actual natal anchors, period hidden roles and both stage conventions',()=>{
 const c=chart({birthDate:'1994-03-18',birthTime:'10:10',ilunDate:'2024-03-05',zone:'Asia/Seoul'});
 const p=c.ilun.pillar,f=c.ilun.fields;
 assert.deepEqual(f.anchors,{dayStem:'Gye',dayBranch:'Myo',yearBranch:'Sul'});
 assert.deepEqual(f.stemTenGod,tenGodFor('Gye',p.stem));
 assert.equal(f.hiddenStems.at(-1).stem,f.principalStem);
 assert.deepEqual(f.principalTenGod,tenGodFor('Gye',f.principalStem));
 for(const [name,profile] of Object.entries(TWELVE_STAGES_PROFILES)){
  assert.deepEqual(f.stages[name],twelveStageFor('Gye',p.branch,profile));
 }
 assert.deepEqual(f.branchMarkers.year,twelveSpiritFor('Sul',p.branch));
 assert.deepEqual(f.branchMarkers.day,twelveSpiritFor('Myo',p.branch));
});

test('Unsettled day anchor does not suppress roster or confirmed year-based marker',()=>{
 const result=chart({birthDate:'1994-03-18',zone:'Asia/Seoul',dayRule:'late-rat',ilunDate:'2024-03-05'});
 const f=result.ilun.fields;
 assert.equal(f.anchors.dayStem,null);
 assert.equal(f.anchors.dayBranch,null);
 assert.equal(f.stemTenGod,null);
 assert.equal(f.stages,null);
 assert.ok(f.hiddenStems.length>0);
 assert.ok(f.hiddenStems.every(row=>row.tenGod===null));
 assert.equal(f.branchMarkers.day,null);
 assert.equal(f.branchMarkers.year.anchor,'Sul');
 assert.throws(()=>periodPillarFields(null),/known period pillar/);
});


test('Annual and solar-month overlays derive the same fields from their own signs',()=>{
 const base={birthDate:'1994-03-18',zone:'Asia/Seoul',seunYear:'2024',wolunYear:'2024',wolunOrdinal:'3'};
 const exact=chart({...base,birthTime:'10:10'});
 const anchors={dayStem:'Gye',dayBranch:'Myo',yearBranch:'Sul'};
 for(const layer of ['seun','wolun']){
  const row=exact[layer];
  assert.deepEqual(row.fields,periodPillarFields(row.pillar,{...anchors,monthBranch:'Myo'}));
 }
 const partial=chart({...base,dayRule:'late-rat'});
 for(const layer of ['seun','wolun']){
  const f=partial[layer].fields;
  assert.deepEqual(f.anchors,{dayStem:null,dayBranch:null,yearBranch:'Sul'});
  assert.equal(f.stemTenGod,null);
  assert.equal(f.stages,null);
  assert.equal(f.branchMarkers.day,null);
  assert.equal(f.branchMarkers.year.anchor,'Sul');
  assert.ok(f.hiddenStems.length && f.hiddenStems.every(row=>row.tenGod===null));
 }
});


test('Seun lists twelve contiguous months and opens a selection independently of manual input',()=>{
 const input={birthDate:'1994-03-18',birthTime:'10:10',zone:'Asia/Seoul',seunYear:2024,wolunYear:2025,wolunOrdinal:2};
 const annual=chart(input).seun;
 const months=solarMonthSequenceFor(annual.year);
 assert.deepEqual(months.map(x=>x.ordinal),[1,2,3,4,5,6,7,8,9,10,11,12]);
 assert.equal(months[0].startUtc,annual.startUtc);
 assert.equal(months.at(-1).endExclusiveUtc,annual.endExclusiveUtc);
 assert.equal(months.at(-1).startTerm,'Minor Cold');
 for(let i=1;i<12;i++)assert.equal(months[i-1].endExclusiveUtc,months[i].startUtc);
 const opened=chartAtSolarMonth(input,annual,12);
 assert.equal(opened.wolun.pillar.pillar,months[11].pillar.pillar);
 assert.equal(opened.wolun.startUtc,months[11].startUtc);
 assert.equal(opened.wolun.fields.anchors.dayStem,'Gye');
 assert.equal(input.wolunYear,2025);
 assert.equal(input.wolunOrdinal,2);
 assert.throws(()=>chartAtSolarMonth(input,{},12),/Choose a Seun/);
 assert.throws(()=>chartAtSolarMonth(input,annual,13),/1 to 12/);
});


test('Wolun hands off to the intersecting Gregorian calendar months in the chosen zone',()=>{
 const seoul=civilMonthsForWolun(2024,12,'Asia/Seoul');
 assert.deepEqual(seoul.months,[{month:'2025-01',available:true},{month:'2025-02',available:true}]);
 assert.deepEqual([seoul.startLocalDate,seoul.lastLocalDate],['2025-01-05','2025-02-03']);
 const ny=civilMonthsForWolun(2024,12,'America/New_York');
 assert.notEqual(ny.startLocalDate,seoul.startLocalDate);
 assert.deepEqual(ny.months,seoul.months);
 const upper=civilMonthsForWolun(2099,12);
 assert.deepEqual(upper.months,[{month:'2100-01',available:false},{month:'2100-02',available:false}]);
 assert.throws(()=>civilMonthsForWolun(2024,1,'Not/AZone'),/supported time zone/);
});


test('Daeun exposes confirmed birth-chart anchors, even when the decade start is uncertain',()=>{
 const input={birthDate:'1994-03-18',birthTime:'10:10',zone:'Asia/Seoul',daeunDirection:'forward'};
 const exact=chart(input).daeun;
 assert.equal(exact.periods.length,10);
 for(const p of exact.periods)assert.deepEqual(p.fields,periodPillarFields(p.pillar,{dayStem:'Gye',dayBranch:'Myo',yearBranch:'Sul',monthBranch:'Myo'}));
 const shared=chart({...input,birthTime:'',dayRule:'late-rat'}).daeun;
 assert.equal(shared.periods.length,10);
 assert.equal(shared.periods[0].startsAtAgeYears,null);
 assert.equal(shared.periods[0].fields.anchors.dayStem,null);
 assert.equal(shared.periods[0].fields.branchMarkers.day,null);
 assert.equal(shared.periods[0].fields.branchMarkers.year.anchor,'Sul');
 const conditional=chart({...input,birthTime:'',birthDate:'2024-03-05'}).daeun;
 assert.equal(conditional.periods.length,0);
 assert.deepEqual(conditional.conditionalSequences.map(x=>x.condition),['before','on-or-after']);
 for(const seq of conditional.conditionalSequences){
  assert.equal(seq.periods[0].fields.anchors.dayStem,'Mu');
  assert.equal(seq.periods[0].fields.branchMarkers.year.anchor,'Jin');
  assert.ok(seq.periods.every(p=>p.startsAtAgeYears===null));
 }
});


test('Optional counted Daeun years are labeled separately from modeled age',()=>{
 const born={birthDate:'1994-03-18',birthTime:'10:10',zone:'Asia/Seoul',daeunDirection:'forward'};
 for(const daeunDirection of ['forward','reverse']){
  const d=chart({...born,daeunDirection}).daeun;
  const offset=Math.max(1,Math.floor(d.boundary.distanceDays/3));
  const counted=daeunCountedYearView(born.birthDate,d);
  assert.equal(counted.status,'available');
  assert.equal(counted.firstCountedAge,offset);
  assert.deepEqual(counted.years.map(y=>[y.pillar.pillar,y.countedAge,y.startYear,y.endYearInclusive]),
   d.periods.map((p,i)=>[p.pillar.pillar,offset+10*i,1994+offset-1+10*i,1994+offset+8+10*i]));
  assert.equal(d.periods[0].startsAtAgeYears,d.boundary.distanceDays/3);
  assert.equal(daeunCountedYearView(born.birthDate,{...d,boundary:{...d.boundary,distanceDays:0.5}}).firstCountedAge,1);
 }
 const unknown=chart({...born,birthTime:''}).daeun;
 assert.deepEqual(daeunCountedYearView(born.birthDate,unknown).years,[]);
 assert.equal(daeunCountedYearView(born.birthDate,unknown).status,'entered-birth-clock-required');
 assert.equal(daeunCountedYearView(born.birthDate,null).status,'entered-birth-clock-required');
});


test('A chosen counted Daeun year opens Seun without changing the birth or manual annual year',()=>{
 const input={birthDate:'1994-03-18',birthTime:'10:10',zone:'Asia/Seoul',daeunDirection:'forward',seunYear:2024};
 const d=chart(input).daeun;
 const row=daeunCountedYearView(input.birthDate,d).years[1];
 const selected=row.startYear+2;
 const actual=chartAtDaeunYear(input,d,2,selected);
 assert.equal(actual.seun.year,selected);
 assert.equal(actual.seun.fields.anchors.dayStem,'Gye');
 assert.equal(actual.seun.startUtc,chart({...input,seunYear:selected}).seun.startUtc);
 assert.equal(input.seunYear,2024);
 assert.equal(actual.input.birthDate,input.birthDate);
 assert.throws(()=>chartAtDaeunYear(input,d,2,row.endYearInclusive+1),/shown for the selected/);
 assert.throws(()=>chartAtDaeunYear(input,d,2,2100),/supported Seun year/);
 const unknown={...input,birthTime:''};
 assert.throws(()=>chartAtDaeunYear(unknown,chart(unknown).daeun,2,selected),/shown for the selected/);
});


test('Optional mean-solar birth clock applies longitude to day/hour only',()=>{
 const input={birthDate:'1994-03-18',birthTime:'23:15',zone:'Asia/Seoul',dayRule:'late-rat',daeunDirection:'forward'};
 const civil=chart(input);
 const solar=chart({...input,birthLongitude:'127'});
 assert.equal(civil.birthClock.dayPillarDate,'1994-03-19');
 assert.equal(solar.birthClock.dayPillarDate,'1994-03-18');
 assert.equal(solar.birthClock.pillarReferenceTime,'1994-03-18T22:43:00');
 assert.equal(solar.birthClock.longitudeCorrectionSeconds,-1920);
 assert.equal(solar.birthClock.clockBasis,'mean-solar');
 assert.equal(solar.birthClock.utc,civil.birthClock.utc);
 assert.equal(solar.birthClock.utcOffsetSeconds,civil.birthClock.utcOffsetSeconds);
 for(const pos of ['year','month'])assert.deepEqual(solar.pillars[pos],civil.pillars[pos]);
 assert.notDeepEqual(solar.pillars.hour,civil.pillars.hour);
 assert.deepEqual(solar.daeun.boundary,civil.daeun.boundary);
 assert.deepEqual(compareDaeunDirections({...input,birthLongitude:127}).forward.periods,solar.daeun.periods);

 const west=chart({...input,birthTime:'10:10',zone:'America/New_York',birthLongitude:-74});
 assert.equal(west.birthClock.pillarReferenceTime,'1994-03-18T10:14:00');
 assert.equal(west.birthClock.longitudeCorrectionSeconds,240);
 const unknown=chart({...input,birthTime:'',birthLongitude:127});
 assert.equal(unknown.birthClock.clockBasis,'unknown-clock');
 assert.equal(unknown.birthClock.longitudeCorrectionSeconds,null);
 assert.equal(unknown.pillars?.hour??null,null);
 assert.throws(()=>chart({...input,birthLongitude:'181'}),/between -180 and 180/);
 assert.throws(()=>chart({...input,birthLongitude:false}),/decimal degrees/);
});


test('Natal basics read verified layers and keep confirmed signs separate from unknowns',()=>{
 const input={birthDate:'1994-03-18',birthTime:'10:10',zone:'Asia/Seoul'};
 const r=chart(input);
 const rows=natalBasicsFor(r);
 assert.deepEqual(rows.map(x=>x.position),['year','month','day','hour']);
 for(const row of rows){
  const {position}=row;
  assert.equal(row.pillar.pillar,r.pillars[position].pillar);
  assert.equal(row.stem.character,r.pillars[position].characters[0]);
  assert.equal(row.branch.polarity,r.pillars[position].branchPolarity);
  assert.deepEqual(row.hiddenStems,r.hiddenStems.byPillar[position]);
  assert.deepEqual(row.principalRole,r.tenGods.byPillar[position].principal.role);
  assert.deepEqual(row.stages.fireEarth,r.twelveStages.views.fireEarth.byPillar[position]);
  assert.equal(row.voidMatches.year,r.voidBranches.views.year.byPillar[position].match);
 }
 assert.equal(rows[2].dayMaster,true);
 assert.equal(rows[2].visibleRole,null);
 const [year, ,day,hour]=natalBasicsFor(chart({...input,birthTime:'',dayRule:'late-rat'}));
 assert.ok(year.stem&&year.branch&&year.hiddenStems.length&&year.branchMarkers.year);
 assert.equal(day.stemStatus,'ambiguous');
 assert.equal(day.branchStatus,'ambiguous');
 assert.equal(year.visibleRole,null);
 assert.equal(year.branchMarkers.day,null);
 assert.equal(year.stages.fireEarth,null);
 assert.equal(hour.stemStatus,'unknown');
 assert.equal(hour.branch,null);
 assert.throws(()=>natalBasicsFor(null),/Calculate birth pillars/);
});


test('Natal marker index retains positive scoped matches and original counterpart positions',()=>{
 const birth={birthDate:'1994-03-18',birthTime:'10:10',zone:'Asia/Seoul'};
 const r=chart(birth);
 const index=natalMarkerIndexFor(r);
 assert.equal(index.status,'complete-input');
 assert.ok(index.byPillar.month.some(x=>x.id==='dohwa'&&x.reasons.includes('year-branch-group')));
 assert.ok(index.byPillar.hour.some(x=>x.id==='yeokma'&&x.reasons.includes('day-branch-group')));
 assert.ok(index.byPillar.year.some(x=>x.id==='woldeok'&&x.section==='month-branch-markers'));
 for(const p of ['year','month','day','hour']){
  for(const x of index.byPillar[p].filter(x=>x.section==='day-stem-markers'))assert.ok(r.dayStemMarkers.find(m=>m.id===x.id).byPillar[p].match);
  for(const x of index.byPillar[p].filter(x=>x.section==='interactions-layer'))assert.ok(x.peers.length);
 }
 const partial=natalMarkerIndexFor(chart({...birth,birthTime:'',dayRule:'late-rat'}));
 assert.equal(partial.status,'partial-input');
 assert.equal(partial.targetStatus.day,'ambiguous');
 assert.equal(partial.targetStatus.hour,'unknown');
 assert.deepEqual(partial.byPillar.hour,[]);
 assert.ok(partial.byPillar.year.some(x=>x.id==='cheonmun'));
 assert.ok(partial.byPillar.year.every(x=>x.section!=='day-stem-markers'));
});


test('Unknown Day anchors do not suppress independent Year and fixed Dohwa or Yeokma checks',()=>{
 const unknown=chart({birthDate:'1994-03-18',zone:'Asia/Seoul',dayRule:'late-rat'});
 assert.equal(unknown.dohwa.targets.dayGroupTarget,null);
 assert.equal(unknown.dohwa.targets.dayStemBranches,null);
 assert.deepEqual(unknown.dohwa.byPillar.month.reasons,['year-branch-group','own-stem-roster','fixed-cardinal']);
 assert.equal(unknown.dohwa.byPillar.day,null);
 assert.equal(unknown.yeokma.targets.yearGroupTarget,'Sin');
 assert.equal(unknown.yeokma.byPillar.hour,null);
 const winter=chart({birthDate:'1994-02-12',zone:'Asia/Seoul',dayRule:'late-rat'});
 assert.equal(winter.yeokma.targets.dayStemBranches,null);
 assert.deepEqual(winter.yeokma.byPillar.month.reasons,['fixed-opening-branch']);
 assert.ok(natalMarkerIndexFor(winter).byPillar.month.some(x=>x.id==='yeokma'));
});


test('One calendar observation selects the correct three timing layers across an Ipchun cutover',()=>{
 const input={birthDate:'1994-03-18',birthTime:'10:10',dayRule:'midnight',seunYear:2021,wolunYear:2020,wolunOrdinal:4,ilunDate:'2023-01-03',ilunTime:'22:10'};
 for(const [zone,expectedYear,expectedMonth] of [['Asia/Seoul',2023,12],['America/New_York',2024,1]]){
  const calendar=dailyCalendarFor({year:2024,month:2,zone,dayRule:input.dayRule});
  const day=calendar.days.find(row=>row.date==='2024-02-04');
  const result=alignedNatalPeriodsForCalendarDay({...input,zone},calendar,day);
  assert.equal(result.seun.year,expectedYear);
  assert.equal(result.wolun.ordinal,expectedMonth);
  assert.equal(result.ilun.pillar.pillar,day.pillar.pillar);
  assert.equal(result.observationUtc,day.observationUtc);
  assert.equal(result.input.ilunTime,'12:00');
  assert.equal(result.input.ilunFold,'');
  assert.equal(result.input.birthDate,input.birthDate);
  assert.throws(()=>alignedNatalPeriodsForCalendarDay({...input,zone},calendar,{...day}),/Choose a calendar day/);
 }
 assert.equal(input.seunYear,2021);
 assert.equal(input.wolunOrdinal,4);
 assert.equal(input.ilunTime,'22:10');
});


test('Calendar today uses the chart zone instead of the browser zone or UTC date',()=>{
 const instant=Date.parse('2024-03-01T00:30:00.000Z');
 assert.equal(civilDateAt(instant,'Asia/Seoul'),'2024-03-01');
 assert.equal(civilDateAt(instant,'America/New_York'),'2024-02-29');
 assert.equal(civilDateAt(Date.parse('2000-01-01T02:30:00Z'),'America/Los_Angeles'),'1999-12-31');
 assert.throws(()=>civilDateAt(NaN,'Asia/Seoul'),/valid recorded instant/);
 assert.throws(()=>civilDateAt(instant,'not a zone'),/supported time zone/);
});


test('Every period exposes separate natal day-stem and month-branch symbolic checks',()=>{
 const v={birthDate:'1994-03-18',birthTime:'10:10',zone:'Asia/Seoul',daeunDirection:'forward',seunYear:2024,wolunYear:2024,wolunOrdinal:2,ilunDate:'2024-03-05'};
 const r=chart(v);
 for(const p of [r.daeun.periods[0],r.seun,r.wolun,r.ilun]){
  assert.equal(p.fields.symbolic.dayStem.find(x=>x.id==='cheoneul').anchor.stem,'Gye');
  assert.equal(p.fields.symbolic.monthBranch.find(x=>x.id==='woldeok').anchor.branch,'Myo');
 }
 const annual=r.seun.fields.symbolic.monthBranch.find(x=>x.id==='woldeok');
 assert.equal(annual.target.kind,'stem');assert.deepEqual(annual.evidence,{sign:'Gap',match:true});
 const monthly=r.wolun.fields.symbolic.dayStem.find(x=>x.id==='cheoneul');
 assert.deepEqual(monthly.evidence,{branch:'Myo',match:true});

 const unsettledDay=chart({...v,birthTime:'',dayRule:'late-rat'}).seun.fields.symbolic;
 assert.equal(unsettledDay.dayStem,null);
 assert.equal(unsettledDay.monthBranch.find(x=>x.id==='woldeok').evidence.match,true);
 const unsettledMonth=chart({...v,birthDate:'2024-03-05',birthTime:''}).seun.fields.symbolic;
 assert.ok(unsettledMonth.dayStem.length);
 assert.equal(unsettledMonth.monthBranch,null);
});


test('Timing-pillar pair checks use their own scope and Hyosin uses the natal day stem',()=>{
 const original=chart({birthDate:'1998-03-18',birthTime:'10:10',seunYear:2024,wolunYear:2024,wolunOrdinal:12,zone:'Asia/Seoul'});
 const numeric=periodPillarFields({stem:'Im',branch:'Jin'},{dayStem:'Gye'});
 const yangcha=numeric.symbolic.targetPair.find(rule=>rule.id==='yangcha');
 assert.equal(yangcha.evidence.match,true);
 assert.equal(yangcha.profile,'kr-yangcha-period-pairs@1');
 assert.deepEqual(numeric.symbolic.cheonmun,{branch:'Jin',match:false});
 const exact=periodPillarFields({stem:'Jeong',branch:'Hae'},{dayStem:'Gap'});
 assert.deepEqual(exact.symbolic.cheonmun,{branch:'Hae',match:true});
 assert.equal(exact.symbolic.hyosin.anchor,'Gap');
 assert.equal(exact.symbolic.hyosin.principal,'Im');
 assert.equal(exact.symbolic.hyosin.match,true);
 assert.equal(periodPillarFields({stem:'Jeong',branch:'Hae'}).symbolic.hyosin,null);
 assert.ok(original.seun.fields.symbolic.targetPair.some(rule=>rule.id==='hyeonchim'));
});


test('Movement markers on timing pillars retain independent fixed, own and natal rules',()=>{
 const input={birthDate:'1994-03-18',birthTime:'10:10',zone:'Asia/Seoul',seunYear:2007,wolunYear:2024,wolunOrdinal:2};
 const result=chart(input);
 const monthly=result.wolun.fields.symbolic.movement.dohwa;
 assert.equal(monthly.anchors.yearBranch,'Sul');
 assert.deepEqual(monthly.evidence.reasons,['year-branch-group','own-stem-roster','fixed-cardinal']);
 const partial=chart({...input,birthTime:'',dayRule:'late-rat'});
 assert.deepEqual(partial.wolun.fields.symbolic.movement.dohwa.evidence.reasons,monthly.evidence.reasons);
 assert.equal(partial.wolun.fields.symbolic.movement.dohwa.targets.dayStemBranches,null);
 assert.deepEqual(partial.seun.fields.symbolic.movement.yeokma.evidence.reasons,['fixed-opening-branch']);
 const staticOnly=periodPillarFields({stem:'Gi',branch:'Hae'}).symbolic.movement;
 assert.deepEqual(staticOnly.yeokma.evidence.reasons,['fixed-opening-branch']);
 assert.deepEqual(staticOnly.dohwa.evidence.reasons,[]);
});
