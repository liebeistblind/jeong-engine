import {test} from 'node:test';
import assert from 'node:assert/strict';
import {CORE_VERSION,chart} from '@jeong-engine/pillars-core';
import {analyzeTimingLayers} from '@jeong-engine/pillars-core/timing-analysis';
import {analyzeRelationship} from '@jeong-engine/pillars-core/relationship-analysis';
import {reviewCandidateDates} from '@jeong-engine/pillars-core/date-review';

test('The three analysis entry points are usable without the calculator browser bundle',()=>{
 const birth={birthDate:'1994-03-18',birthTime:'10:10',zone:'Asia/Seoul'};
 const date='2024-02-04';
 assert.equal(chart(birth).version,CORE_VERSION);
 assert.ok(analyzeTimingLayers(birth,{date}).layers.ilun.pillar);
 const other={...birth,birthDate:'1994-03-25'};
 assert.equal(analyzeRelationship(birth,other).pairs.length,16);
 assert.equal(reviewCandidateDates(birth,{start:date,end:date}).rows[0].status,'reviewed');
});
