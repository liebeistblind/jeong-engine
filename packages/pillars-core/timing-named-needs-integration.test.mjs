import {test} from 'node:test';
import assert from 'node:assert/strict';
import {analyzeTimingLayers} from './timing-analysis.mjs';

const birth={birthDate:'1996-03-20',zone:'Asia/Seoul',dayRule:'late-rat'};
const obs={date:'2024-08-18',time:'12:00'};
const group=view=>view.groups.find(g=>g.id==='three-harmony');

test('The observation returns the named alternatives without replacing its conservative bound',()=>{
 const r=analyzeTimingLayers(birth,obs);
 const g=group(r.longFlow.concurrentSolarGroups);
 assert.deepEqual(g.neededPeriodSigns,{minimum:0,maximum:2});
 assert.deepEqual(g.namedPeriodNeeds,[[],['wolun'],['seun','wolun']]);
 const d=analyzeTimingLayers(birth,{date:'2024-08-08',time:'22:59'});
 const day=group(d.dailySolarGroups.wolun);
 assert.deepEqual(day.namedPeriodNeeds,[[],['wolun'],['wolun','ilun']]);
 assert.equal(d.layers.daeun.observationPeriod,null);
});

test('Known clocks, unaligned longitude, and separate transition results do not get a named unknown-clock trace',()=>{
 const timed=analyzeTimingLayers({...birth,birthTime:'10:10'},obs);
 assert.ok(group(timed.longFlow.concurrentSolarGroups));
 assert.equal(Object.hasOwn(group(timed.longFlow.concurrentSolarGroups),'namedPeriodNeeds'),false);
 const projected=analyzeTimingLayers({...birth,birthLongitude:127},obs);
 assert.equal(Object.hasOwn(group(projected.longFlow.concurrentSolarGroups),'namedPeriodNeeds'),false);
 const normal=analyzeTimingLayers(birth,obs);
 assert.ok(!JSON.stringify(normal.nextSolarTransitions).includes('namedPeriodNeeds'));
 assert.deepEqual(analyzeTimingLayers(birth,{date:'2024-04-18',time:'12:00'}).longFlow.concurrentSolarGroups.groups,[]);
});
