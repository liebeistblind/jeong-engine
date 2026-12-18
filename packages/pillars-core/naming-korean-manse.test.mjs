import assert from 'node:assert/strict';
import test from 'node:test';
import {effectiveBirthLongitude} from './korean-manse-reference.mjs';
import {namingNatalContext} from './naming-natal-context.mjs';

test('Naming uses the selected birth clock for day, hour and unknown-time evidence',()=>{
 const input={birthDate:'1994-03-18',birthTime:'23:15',zone:'Asia/Seoul',dayRule:'late-rat'};
 const birthLongitude=effectiveBirthLongitude(input.zone,undefined,true);
 const civil=namingNatalContext(input),common=namingNatalContext({...input,birthLongitude});
 assert.equal(common.birthClock.utc,civil.birthClock.utc);
 assert.equal(common.birthClock.pillarReferenceTime,'1994-03-18T22:45:00');
 assert.deepEqual(common.positions.slice(0,2),civil.positions.slice(0,2));
 const pillar=({stem,branch})=>stem?.sign+' '+branch?.sign;
 assert.deepEqual(civil.positions.slice(2).map(pillar),['Gap Jin','Gap Ja']);
 assert.deepEqual(common.positions.slice(2).map(pillar),['Gye Myo','Gye Hae']);
 const unknown=namingNatalContext({...input,birthLongitude,birthTime:''});
 assert.equal(unknown.birthClock.pillarReferenceTime,null);
 assert.equal(unknown.positions.find(p=>p.position==='hour').branch,null);
 assert.equal(unknown.phaseClockCoverage.status,'checked');
});
