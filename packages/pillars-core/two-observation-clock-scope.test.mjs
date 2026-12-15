import test from 'node:test';
import assert from 'node:assert/strict';
import {comparePersonalTimingObservations,compareFeasibleTimingRoleObservations} from './timing-analysis.mjs';
import {compareRelationshipTimingObservations} from './relationship-analysis.mjs';

const birth={birthDate:'1994-03-18',birthTime:'10:10',zone:'Asia/Seoul'};
const first={date:'2024-07-05',time:'12:00',zone:'Asia/Seoul'};
const later={date:'2024-07-07',time:'12:00',zone:'Asia/Seoul'};

test('Do not present a change of observation zone as a change in personal timing',()=>{
 assert.throws(()=>comparePersonalTimingObservations(birth,first,{...later,zone:'UTC'}),/one observation time zone/);
 assert.throws(()=>compareFeasibleTimingRoleObservations({...birth,birthTime:'',dayRule:'late-rat'},first,{...later,zone:'UTC'}),/one observation time zone/);
 const fold={date:'2024-11-03',time:'01:30',zone:'America/New_York'};
 const review=comparePersonalTimingObservations(birth,{...fold,fold:'earlier'},{...fold,fold:'later'});
 assert.equal(Date.parse(review.after.utc)-Date.parse(review.before.utc),3600000);
 assert.equal(review.before.zone,review.after.zone);
});

test('The relationship date comparison keeps the same cutover policy and zone',()=>{
 const a={...birth,birthDate:'1994-03-09'},b={...birth,birthDate:'1994-03-25'};
 const cue={aPosition:'day',bPosition:'day',axis:'branch',ruleId:'half-combination'};
 const laterDate={...later,date:'2024-07-09'};
 assert.throws(()=>compareRelationshipTimingObservations(a,b,{...cue,first,second:{...laterDate,dayRule:'late-rat'}}),/same observation time zone and day boundary/);
 assert.throws(()=>compareRelationshipTimingObservations(a,b,{...cue,first,second:{...laterDate,zone:'UTC'}}),/same observation time zone and day boundary/);
 assert.equal(compareRelationshipTimingObservations(a,b,{...cue,first,second:laterDate}).layers.ilun.exactBothSides.scope,'switches-confirmed-side');
});
