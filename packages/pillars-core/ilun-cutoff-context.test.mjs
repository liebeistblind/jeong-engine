import test from 'node:test';
import assert from 'node:assert/strict';
import {solarTimingAtInstant} from './index.mjs';
import {analyzeTimingLayers,timingCutoffCoverageFor} from './timing-analysis.mjs';

const input={birthDate:'1998-03-18',birthTime:'10:10',zone:'Asia/Seoul',dayRule:'midnight'};
const observation={date:'2026-06-04',time:'00:00'};
test('A resolved daily cutoff can remove contrasts without changing a longer horizon',()=>{
 const {ilunTransitions}=analyzeTimingLayers(input,observation,{direction:'forward'});
 const v=ilunTransitions.entered.structuralContextTransition;
 assert.deepEqual(v.coverage,{status:'daily-only',unchanged:['daeun','seun','wolun'],changed:[],withheld:[]});
 assert.equal(Date.parse(v.after.utc)-Date.parse(v.before.utc),1);
 assert.deepEqual([v.before.pillars.ilun.pillar,v.after.pillars.ilun.pillar],['Mu Sin','Gi Yu']);
 assert.deepEqual(v.before.contrasts.map(x=>[x.position,x.reading]),[
  ['day','daily-coordination-longer-friction'],['year','daily-friction-longer-coordination'],
 ]);
 assert.deepEqual(v.after.contrasts,[]);
});
test('A daily cutoff can flip a reading or preserve the reading with different evidence at the same place',()=>{
 const next=date=>analyzeTimingLayers(input,{date,time:'12:00'},{direction:'forward'}).ilunTransitions.next.structuralContextTransition;
 const july=next('2024-07-18');
 const ja=july.changes.find(row=>row.position==='day'&&row.natal==='Ja');
 assert.equal(ja.status,'changes-reading');
 assert.equal(ja.before,'daily-friction-longer-coordination');
 assert.equal(ja.after,'daily-coordination-longer-friction');
 assert.ok(july.changes.some(row=>row.position==='month'&&row.status==='removed'));
 assert.ok(july.changes.some(row=>row.position==='year'&&row.status==='added'));
 const june=next('2026-06-05');
 const myo=june.changes.find(row=>row.position==='month'&&row.natal==='Myo');
 assert.equal(myo.status,'same-reading-new-evidence');
 assert.equal(myo.before,myo.after);
});
test('Daily comparison with no recorded birth time does not treat the decade as stable',()=>{
 const {ilunTransitions}=analyzeTimingLayers({...input,birthTime:''},observation,{direction:'forward'});
 const v=ilunTransitions.entered.structuralContextTransition;
 assert.deepEqual(v.coverage,{status:'partially-checked',unchanged:['seun','wolun'],changed:[],withheld:['daeun']});
 assert.equal(v.before.pillars.daeun,null);
 assert.ok(v.before.contrasts.every(row=>row.position!=='hour'));
});
test('An exact Ipchun instant changes the year and month, not the instant one millisecond before',()=>{
 const old=solarTimingAtInstant(Date.parse('2027-02-04T01:40:00Z'));
 const edge=Date.parse(old.seun.endExclusiveUtc);
 const before=solarTimingAtInstant(edge-1),after=solarTimingAtInstant(edge);
 assert.equal(before.wolun.endExclusiveUtc,new Date(edge).toISOString());
 assert.equal(after.seun.startUtc,after.wolun.startUtc);
 const basis={daeun:'2',seun:before.seun.startUtc,wolun:before.wolun.startUtc};
 const change={daeun:'2',seun:after.seun.startUtc,wolun:after.wolun.startUtc};
 assert.deepEqual(timingCutoffCoverageFor(basis,change),{status:'changes-together',unchanged:['daeun'],changed:['seun','wolun'],withheld:[]});
});
