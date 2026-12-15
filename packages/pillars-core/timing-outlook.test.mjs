import assert from 'node:assert/strict';
import {test} from 'node:test';
import {analyzeTimingLayers} from './timing-analysis.mjs';

const birth={birthDate:'1998-03-18',birthTime:'10:10',zone:'Asia/Seoul',dayRule:'midnight'};
const observed={date:'2026-06-12',time:'12:00'};
const source=(details={})=>analyzeTimingLayers(birth,observed,{direction:'forward',order:1,...details});

test('The outlook uses the modeled Daeun at the observation rather than the chosen comparison row',()=>{
 const current=source(),other=source({order:10});
 const decade=current.outlook.at.daeun;
 assert.equal(current.layers.daeun.pillar.pillar,'Byeong Jin');
 assert.notEqual(current.layers.daeun.pillar.pillar,decade.pillar.pillar);
 assert.equal(decade.pillar.pillar,'Mu O');
 assert.deepEqual(decade.bounds,current.layers.daeun.observationWindow);
 assert.ok(decade.bounds.startUtc<=current.observation.utc&&current.observation.utc<decade.bounds.endExclusiveUtc);
 assert.deepEqual(current.outlook,other.outlook);
});

test('The outlook keeps two opposing kinds of structural evidence and compares like role slots',()=>{
 const {outlook}=source();
 const {seun,wolun,ilun}=outlook.at;
 assert.equal(seun.mode,'same-emphasis');
 assert.deepEqual(seun.emphases.map(x=>x.basis.map(y=>y.slot)),[['visible','principal']]);
 assert.equal(wolun.mode,'distinct-emphases');
 assert.equal(wolun.structure.pattern,'mixed');
 for(const group of ['coordination','adjustment'])assert.ok(wolun.structure[group].length);
 assert.deepEqual(outlook.comparisons.yearToMonth.map(x=>[x.slot,x.pattern]),[['visible','different-direction'],['principal','same-role']]);
 assert.equal(outlook.comparisons.monthToDay[1].pattern,'same-direction-different-role');
 assert.equal(ilun.bounds.kind,'civil-day-rule');
 assert.equal('score' in outlook,false);
});

test('Unavailable decades and ambiguous birth Day Stems do not become synthetic outlooks',()=>{
 const no=analyzeTimingLayers(birth,observed);
 assert.equal(no.outlook.at.daeun.status,'not-selected');
 assert.equal(no.outlook.comparisons.decadeToYear.length,0);
 const missing=analyzeTimingLayers({...birth,birthTime:'',dayRule:'late-rat'},observed,{direction:'forward',order:2}).outlook;
 assert.equal(missing.at.daeun.status,'birth-time-required');
 for(const name of ['seun','wolun','ilun']){
  const row=missing.at[name];
  assert.equal(row.status,'ambiguous-day-stem');
  assert.deepEqual(row.emphases,[]);
  assert.ok(row.structure.withheld>0);
 }
 assert.deepEqual(missing.comparisons.yearToMonth,[]);
 assert.deepEqual(missing.comparisons.monthToDay,[]);
});

test('A theme can recur from month to day only through a different evidence slot',()=>{
 const event={...observed,date:'2026-06-02'};
 const {outlook}=analyzeTimingLayers(birth,event,{direction:'forward',order:1});
 assert.deepEqual(outlook.comparisons.monthToDay.map(x=>x.pattern),['different-direction','different-direction']);
 const read=outlook.crossSlotThemes.monthToDay;
 assert.equal(read.length,1);
 assert.deepEqual([read[0].id,read[0].first[0].roleId,read[0].first[0].slot,read[0].second[0].roleId,read[0].second[0].slot],
  ['output','eating-god','principal','hurting-officer','visible']);
 assert.equal(read[0].first[0].dayStem,read[0].second[0].dayStem);
 assert.deepEqual(source().outlook.crossSlotThemes.yearToMonth,[]);
 const unknown=analyzeTimingLayers({...birth,birthTime:'',dayRule:'late-rat'},event).outlook;
 assert.deepEqual(unknown.crossSlotThemes,{decadeToYear:[],yearToMonth:[],monthToDay:[]});
});

test('A theme appears at separated horizons only when the horizons between them were checked',()=>{
 const event={...observed,date:'2026-06-02'};
 const {outlook}=analyzeTimingLayers(birth,event,{direction:'forward',order:1});
 const row=outlook.returningThemes.find(x=>x.id==='allocation');
 assert.ok(row);
 assert.deepEqual([row.firstLevel,row.secondLevel,row.between],['daeun','ilun',['seun','wolun']]);
 assert.ok(!outlook.returningThemes.some(x=>x.id==='output'));
 assert.ok(row.first.every(x=>x.dayStem==='Gap')&&row.second.every(x=>x.dayStem==='Gap'));
 assert.ok(!analyzeTimingLayers(birth,event).outlook.returningThemes.some(x=>x.firstLevel==='daeun'));
 const no=analyzeTimingLayers({...birth,birthTime:'',dayRule:'late-rat'},event).outlook;
 assert.deepEqual(no.returningThemes,[]);
});

test('The same checked Hour branch can carry both lanes without doubling the location or deciding an outcome',()=>{
 const event={...observed,date:'2026-06-03'};
 const result=analyzeTimingLayers(birth,event,{direction:'forward',order:1}).outlook.at.ilun.structure;
 const pair=result.overlap.find(x=>x.position==='hour'&&x.axis==='branch');
 assert.deepEqual([pair.natal,pair.observed],['Sa','Sin']);
 assert.deepEqual(pair.coordination.map(x=>x.id),['six-harmony']);
 assert.deepEqual(pair.adjustment.map(x=>x.id),['six-break','punishment-pair']);
 assert.equal(result.overlap.filter(x=>x.position==='hour'&&x.axis==='branch').length,1);
 const partial=analyzeTimingLayers({...birth,birthTime:''},event).outlook.at.ilun.structure;
 assert.ok(partial.withheld>0);
 assert.ok(!partial.overlap.some(x=>x.position==='hour'));
});

test('Illuminating a daily match does not invent a repeat from a different natal location or the chosen decade reference',()=>{
 const event={date:'2024-07-18',time:'12:00'};
 const summary=(input,order)=>analyzeTimingLayers(input,event,{direction:'forward',order}).outlook.dailyStructuralEchoes;
 const first=summary(birth,1),other=summary(birth,9);
 assert.deepEqual(first,other);
 assert.deepEqual(first.matches.map(({position,axis,natal,observed,id,levels})=>[position,axis,natal,observed,id,levels]),[
  ['month','branch','Myo','Mi','half-combination',['wolun']],
  ['day','branch','Ja','Mi','six-harm',['wolun']],
 ]);
 assert.equal(first.dailyWithheld,false);
 const partial=summary({...birth,birthTime:''},1);
 assert.equal(partial.dailyWithheld,true);
 assert.ok(partial.withheldLevels.includes('daeun'));
 assert.ok(partial.matches.every(x=>x.position!=='hour'&&!x.levels.includes('daeun')));
 const noExactPair=source().outlook.dailyStructuralEchoes;
 assert.deepEqual(noExactPair.matches,[]);
});

test('One natal position can carry the same daily and monthly rule through different signs, not an exact repeat',()=>{
 const observation={date:'2026-06-03',time:'12:00'};
 const sample={birthDate:'1998-03-18',birthTime:'10:10',zone:'Asia/Seoul',dayRule:'midnight'};
 for(const birthTime of ['10:10','']){
  const {matches,differentPairs}=analyzeTimingLayers({...sample,birthTime},observation).outlook.dailyStructuralEchoes;
  assert.deepEqual(matches,[]);
  assert.deepEqual(differentPairs.map(({position,axis,natal,observed,id,alternatives})=>
   [position,axis,natal,observed,id,alternatives]),[
    ['year','branch','In','Sin','punishment-pair',[{observed:'Sa',levels:['wolun']}]],
  ]);
 }
});

test('The same theme across horizons can share one place and have one horizon-specific place',()=>{
 const birth={birthDate:'1998-03-18',birthTime:'10:10',zone:'Asia/Seoul',dayRule:'midnight'};
 const view=analyzeTimingLayers(birth,{date:'2026-06-03',time:'12:00'}).outlook;
 const row=view.partialSlotThemes.yearToMonth.find(x=>x.id==='output');
 assert.deepEqual(row.shared.map(({slot,first,second})=>[slot,first.observedStem,second.observedStem]),[
  ['principal','Jeong','Byeong'],
 ]);
 assert.deepEqual(row.firstOnly.map(x=>[x.slot,x.observedStem]),[['visible','Byeong']]);
 assert.deepEqual(row.secondOnly,[]);
 assert.ok(!view.crossSlotThemes.yearToMonth.some(x=>x.id==='output'));
});

test('One natal anchor can have short-term friction with longer coordination, and another the reverse',()=>{
 const input={birthDate:'1998-03-18',birthTime:'10:10',zone:'Asia/Seoul',dayRule:'midnight'};
 const at=(date,opts={},order=1)=>analyzeTimingLayers({...input,...opts},{date,time:'12:00'},{direction:'forward',order}).outlook;
 const {structuralContextContrasts:open}=at('2026-06-03');
 const day=open.find(row=>row.position==='day'&&row.axis==='branch');
 const year=open.find(row=>row.position==='year'&&row.axis==='branch');
 assert.equal(day.reading,'daily-coordination-longer-friction');
 assert.equal(year.reading,'daily-friction-longer-coordination');
 assert.equal(day.natal,'Ja');assert.equal(year.natal,'In');
 assert.deepEqual(day.natalContext.precedent.map(row=>[row.id,row.participants.map(p=>p.position)]),
  [['mutual-punishment',['month','day']]]);
 assert.deepEqual(day.natalContext.uncheckedPositions,[]);
 assert.deepEqual(year.natalContext.precedent.map(row=>row.id),['six-harm','punishment-pair']);
 assert.deepEqual(day.contrasts.map(({daily,longer})=>[daily.id,daily.observed,longer.map(row=>[row.level,row.id,row.observed])]),[
  ['half-combination','Sin',[['daeun','six-clash','O'],['seun','six-clash','O']]],
 ]);
 assert.ok(year.contrasts.some(({daily,longer})=>daily.id==='six-clash'&&longer.some(row=>row.id==='half-combination'&&row.level==='seun')));
 assert.deepEqual(at('2026-06-03',{},9).structuralContextContrasts,open);
 assert.deepEqual(at('2026-06-04').structuralContextContrasts,[]);
 const partial=at('2026-06-03',{birthTime:'',dayRule:'late-rat'});
 assert.ok(!partial.structuralContextContrasts.some(row=>row.position==='day'||row.position==='hour'));
 const partialYear=partial.structuralContextContrasts.find(row=>row.position==='year');
 assert.deepEqual(partialYear.natalContext.precedent,[]);
 assert.deepEqual(partialYear.natalContext.uncheckedPositions,['day','hour']);
 assert.ok(partial.dailyStructuralEchoes.dailyWithheld);
});
