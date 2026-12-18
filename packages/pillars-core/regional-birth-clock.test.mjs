import assert from 'node:assert/strict';
import test from 'node:test';
import {birthHourPossibilitiesFor,chart} from './index.mjs';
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

test('corrected Korean clock windows for an unknown birth time are alternatives, not natal assignments',()=>{
 const birth={birthDate:'1988-07-01',birthTime:'',zone:'Asia/Seoul'};
 const normalInput={...birth,...defaults(birth)};
 const correctedInput={...normalInput,birthLongitude:defaults({...birth,birthTime:'00:30'}).birthLongitude};
 const timeline=given=>birthHourPossibilitiesFor(given).candidates.flatMap(item=>item.windows);
 const civil=timeline(normalInput),corrected=timeline(correctedInput);
 assert.equal(civil.find(w=>w.first==='00:00').pillars.day.pillar,'Jeong Sa');
 const first=corrected.find(w=>w.first==='00:00');
 const next=corrected.find(w=>w.first==='00:30');
 assert.equal(first.last,'00:29');
 assert.equal(first.pillars.day.pillar,'Byeong Jin');
 assert.equal(next.pillars.day.pillar,'Jeong Sa');
 for(const w of corrected){
  for(const birthTime of new Set([w.first,w.last])){
   assert.deepEqual(chart({...correctedInput,birthTime}).pillars,w.pillars);
  }
 }
 const unknown=chart(normalInput);
 assert.equal(unknown.pillars,null);
 assert.equal(unknown.birthClock.longitudeCorrectionSeconds,null);
 assert.equal(unknown.birthClock.utc,null);
});
