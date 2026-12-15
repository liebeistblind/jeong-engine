import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeTimingLayers,comparePersonalTimingObservations} from './timing-analysis.mjs';
const zone='Asia/Seoul';
const at=date=>({date,time:'12:00',zone});
const obs=[at('2025-03-12'),at('2025-03-16')];
const birth={birthDate:'1996-03-18',zone};
const combo=view=>view.branchRoutesAcrossObservations.groups.find(g=>g.signs.toSorted().join('/')==='Ja/Jin/Sin');

test('two observations share candidate work without sharing another input’s birth evidence',()=>{
 const unknown=comparePersonalTimingObservations(birth,...obs);
 assert.equal(combo(unknown).jointCoverage.eachButSeparate,true);
 const known=comparePersonalTimingObservations({...birth,birthTime:'10:10'},...obs);
 assert.equal(combo(known),undefined);
 const corrected=comparePersonalTimingObservations({...birth,birthLongitude:127},...obs);
 assert.equal(corrected.branchRoutesAcrossObservations.status,'withheld');
 const replay=comparePersonalTimingObservations(birth,...obs);
 assert.deepEqual(replay,unknown);
 assert.equal(analyzeTimingLayers(birth,obs[0]).longFlow.observedBranchRoutes.available.ilun,'Jin');
});

test('an override for one comparison is never reused for another',()=>{
 const time={birthDate:'1994-03-18',birthTime:'10:10',zone,daeunSex:'male'};
 const first=at('2012-08-11'),second=at('2026-08-11');
 const forward=comparePersonalTimingObservations(time,first,second,{direction:'forward'});
 const reverse=comparePersonalTimingObservations(time,first,second,{direction:'reverse'});
 assert.ok(forward.layers.daeun.beforePillar);
 assert.ok(reverse.layers.daeun.beforePillar);
 assert.notEqual(forward.layers.daeun.beforePillar,reverse.layers.daeun.beforePillar);
 assert.equal(comparePersonalTimingObservations(time,first,second).layers.daeun.beforePillar,null);
 assert.deepEqual(comparePersonalTimingObservations(time,first,second,{direction:'forward'}),forward);
});