import test from 'node:test';import assert from 'node:assert/strict';
import {prepareTimingKnownMinuteMonthStudy,prepareTimingConditionalMonthStudy} from './index.mjs';
import {prepareKnownMinuteMonthlyRoleBasis} from './timing-known-minute-role-basis.mjs';
const zone='Asia/Seoul',birth={birthDate:'1994-03-09',birthTime:'10:10',zone,dayRule:'midnight'},a={date:'2015-03-25',time:'12:00',zone},b={date:'2015-04-10',time:'12:00',zone};
const paths=[["Gap","hurting-officer-resource","daeun/branch/carryover>year/hidden/intermediate","Gye","Jeong","Chuk","Sul"],["Gap","hurting-officer-resource","daeun/branch/carryover>year/hidden/intermediate","Im","Jeong","Ja","Sul"]].map(path=>JSON.stringify(path));
test('confirmed known-minute calendar and stable Daeun durations retain exact physical path without guessing seconds',()=>{
 const v=prepareTimingKnownMinuteMonthStudy(birth,a,b,{direction:'reverse'}),raw=prepareKnownMinuteMonthlyRoleBasis(birth,a,b,{direction:'reverse'});
 assert.equal(v.status,'prepared-known-minute-month-study');assert.equal(v.candidateCount,1);assert.equal(v.birthSecondSelected,false);assert.equal(v.countsAreProbabilities,false);
 assert.equal(v.uncertainDaeunMs,7364727);assert.equal(v.unresolvedDaeunMs,7364727);assert.equal(v.periodCoverage.daeun,1375035273);assert.equal(v.periodCoverage.seun,v.elapsedMs);assert.equal(v.periodCoverage.wolun,v.elapsedMs);assert.equal(v.periodCoverage.ilun,v.elapsedMs);
 const q=v.query(paths.map(path=>({path,minimumMs:60000})),60000);assert.equal(q.status,'known-minute-duration-excluded');assert.equal(q.jointPossible,false);assert.equal(q.observedJointPossible,false);assert.deepEqual(q.minimalConflicts,[[0,1]]);assert.equal(q.pairs[0].possible,false);assert.deepEqual(q.structuralBounds.shared,{lower:{total:0,longest:0},upper:{total:0,longest:0},coherentDaeun:false});
 assert.deepEqual(q.rows[0].individualMs,paths.map(p=>raw.slices.filter(s=>s.pathKeys.includes(p)).reduce((n,s)=>n+s.elapsedMs,0)));assert.equal(q.rows[0].overlapMs,0);
 assert.ok(q.rows[0].individualMs.every(x=>x>60000));assert.equal(q.selectedBirthClock,null);
});
test('calendar-only paths remain exact even if Daeun is withheld or not selected',()=>{
 const raw=prepareKnownMinuteMonthlyRoleBasis(birth,a,b,{direction:'reverse'});const same=raw.slices.find(s=>s.pathKeys.filter(k=>!JSON.parse(k)[2].includes('daeun/')).length>=2).pathKeys.filter(k=>!JSON.parse(k)[2].includes('daeun/')).slice(0,2);
 const v=prepareTimingKnownMinuteMonthStudy(birth,a,b,{direction:'reverse'}),w=prepareTimingKnownMinuteMonthStudy(birth,a,b,{direction:''});
 const req=same.map(path=>({path,minimumMs:60000})),q=v.query(req,60000),z=w.query(req,60000);assert.deepEqual(q,z);assert.equal(q.stableDurationOnly,false);assert.equal(q.jointPossible,true);
 assert.equal(w.periodCoverage.daeun,0);assert.ok(Object.values(w.mechanisms).flat().every(x=>!x.positions.includes('daeun/')));
});
test('first active vs finite coverage end and unsupported inputs stay distinct',()=>{
 const before=prepareTimingKnownMinuteMonthStudy(birth,{date:'1995-04-05',time:'12:00',zone},{date:'1995-04-08',time:'12:00',zone},{direction:'reverse'}),after=prepareTimingKnownMinuteMonthStudy(birth,{date:'2095-04-04',time:'12:00',zone},{date:'2095-04-07',time:'12:00',zone},{direction:'reverse'});
 assert.equal(before.status,'prepared-known-minute-month-study');assert.equal(before.uncertainDaeunMs,7364727);assert.equal(before.unresolvedDaeunMs,before.uncertainDaeunMs);assert.ok(before.notActiveDaeunMs>0);
 assert.equal(after.status,'prepared-known-minute-month-study');assert.equal(after.uncertainDaeunMs,7364727);assert.ok(after.unresolvedDaeunMs>after.uncertainDaeunMs);assert.equal(after.notActiveDaeunMs,0);
 assert.equal(prepareTimingKnownMinuteMonthStudy({...birth,birthTime:''},a,b,{direction:'reverse'}).status,'withheld');
 assert.equal(prepareTimingKnownMinuteMonthStudy({...birth,birthLongitude:127.5},a,b,{direction:'reverse'}).status,'withheld');
 assert.equal(prepareTimingKnownMinuteMonthStudy(birth,a,{date:'2015-06-01',time:'12:00',zone},{direction:'reverse'}).status,'withheld');
 assert.equal(prepareTimingConditionalMonthStudy(birth,a,b).status,'withheld');
});
test('known minute continuous lower bound keeps unresolved Daeun separate and exact calendar paths independent',()=>{
 const v=prepareTimingKnownMinuteMonthStudy(birth,a,b,{direction:'reverse'}),req=paths.map(path=>({path,minimumMs:60000}));
 const q=v.query(req,60000,86400000);assert.equal(q.status,'known-minute-duration-excluded');assert.equal(q.jointPossible,false);assert.equal(q.rows[0].overlapContinuousMs,0);assert.deepEqual(q.minimalConflicts,[[0,1]]);
 const raw=prepareKnownMinuteMonthlyRoleBasis(birth,a,b,{direction:'reverse'}),same=raw.slices.find(s=>s.pathKeys.filter(k=>!JSON.parse(k)[2].includes('daeun/')).length>=2).pathKeys.filter(k=>!JSON.parse(k)[2].includes('daeun/')).slice(0,2);
 const exact=same.map(path=>({path,minimumMs:60000})),w=prepareTimingKnownMinuteMonthStudy(birth,a,b,{direction:''});
 assert.deepEqual(v.query(exact,60000,60000),w.query(exact,60000,60000));
});

test('known calendar endpoint incompatibility excludes shared time even with a coherent unresolved Daeun',()=>{
 const v=prepareTimingKnownMinuteMonthStudy(birth,a,b,{direction:'reverse'});
 const req=[["Gap","direct-officer-resource","daeun/branch/intermediate>ilun/branch/carryover","Sin","Im","Chuk","Ja"],["Gap","direct-officer-resource","daeun/branch/intermediate>ilun/branch/carryover","Sin","Gye","Chuk","Chuk"]].map(x=>({path:JSON.stringify(x),minimumMs:1}));
 const q=v.query(req,1,1);assert.equal(q.status,'known-minute-duration-excluded');assert.equal(q.jointPossible,false);assert.deepEqual(q.structuralBounds.shared,{lower:{total:0,longest:0},upper:{total:0,longest:0},coherentDaeun:true});assert.deepEqual(q.minimalConflicts,[[0,1]]);
});
test('compatible distinct hidden slots preserve unresolved cumulative and continuous ranges and never promote upper to certainty',()=>{
 const v=prepareTimingKnownMinuteMonthStudy(birth,a,b,{direction:'reverse'});
 const req=[["Gap","direct-officer-resource","daeun/branch/intermediate>daeun/branch/carryover","Sin","Gye","Chuk","Chuk"],["Gap","direct-officer-resource","daeun/branch/intermediate>ilun/branch/carryover","Sin","Im","Chuk","Ja"]].map(x=>({path:JSON.stringify(x),minimumMs:1}));
 const q=v.query(req,90000000,60000000);assert.equal(q.status,'known-minute-duration-unconfirmed');assert.equal(q.jointPossible,null);assert.equal(q.observedJointPossible,false);assert.deepEqual(q.structuralBounds.shared,{lower:{total:96881317,longest:53681317},upper:{total:104246044,longest:61046044},coherentDaeun:true});assert.equal(q.structuralBounds.upperIsFeasibilityProof,false);assert.deepEqual(q.minimalConflicts,[]);
 assert.equal(v.query(req,90000000,50000000).jointPossible,true);assert.equal(v.query(req,90000000,61046045).jointPossible,false);assert.equal(v.query(req,104246045,1).jointPossible,false);assert.equal(v.query(req,104246044,1).jointPossible,null);
 assert.equal(v.queryModeled(req,90000000,60000000).status,'some-modeled-birth-instants-meet-all');assert.equal(q.birthSecondSelected,false);assert.equal(q.countsAreProbabilities,false);
});
