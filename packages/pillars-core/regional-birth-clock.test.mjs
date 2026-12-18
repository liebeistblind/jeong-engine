import assert from 'node:assert/strict';
import test from 'node:test';
import {chart} from './index.mjs';
import {resolveBirthClockConvention as defaults} from './korean-manse-reference.mjs';

test('Korean births default to Late Rat and the common reference, independently of language',()=>{
 const zone='Asia/Seoul';
 assert.deepEqual(defaults({zone,dayRule:'',birthLongitude:''}),{dayRule:'late-rat',birthLongitude:'127.5'});
 assert.deepEqual(defaults({zone,dayRule:'midnight',birthLongitude:'126.98'}),{dayRule:'midnight',birthLongitude:'126.98'});
 assert.deepEqual(defaults({zone,dayRule:'',birthLongitude:'',recorded:true}),{dayRule:'midnight',birthLongitude:''});
 assert.deepEqual(defaults({zone:'America/New_York',dayRule:'',birthLongitude:''}),{dayRule:'midnight',birthLongitude:''});
 const base={birthDate:'1994-03-18',birthTime:'23:15',zone};
 const result=chart({...base,...defaults(base)});
 assert.deepEqual([result.birthClock.pillarReferenceTime,result.pillars.day.pillar,result.pillars.hour.pillar],
  ['1994-03-18T22:45:00','Gye Myo','Gye Hae']);
 const untimed={...base,birthTime:''};
 assert.equal(defaults(untimed).birthLongitude,undefined);
 const unknown=chart({...untimed,...defaults(untimed)});
 assert.equal(unknown.birthClock.pillarReferenceTime,null);
 assert.equal(unknown.pillars,null);
});
