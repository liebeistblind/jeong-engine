import test from 'node:test';
import assert from 'node:assert/strict';
import {chart,utcOptions} from './index.mjs';

const zone='Asia/Seoul';
for(const [birthDate,firstClock,lastSkipped] of [['1961-08-10','00:30','00:29'],['1960-05-01','01:00','00:59']]){
 test(`Unknown time uses the actual civil date after the Seoul gap on ${birthDate}`,()=>{
  const input={birthDate,zone};
  assert.deepEqual(utcOptions(birthDate,'00:00',zone),[]);
  assert.deepEqual(utcOptions(birthDate,lastSkipped,zone),[]);
  assert.equal(utcOptions(birthDate,firstClock,zone).length,1);
  const known=chart({...input,birthTime:'12:00'});
  const unknown=chart(input);
  assert.deepEqual(unknown.pillars,{...known.pillars,hour:null});
  assert.equal(unknown.summary.visibleSigns,6);
  assert.throws(()=>chart({...input,birthTime:'00:00'}),/did not occur/);
  const late=chart({...input,dayRule:'late-rat'});
  assert.equal(late.pillars,null);
  assert.deepEqual(late.alternatives.map(p=>p.day),['12:00','23:59'].map(birthTime=>chart({...input,birthTime,dayRule:'late-rat'}).pillars.day.pillar));
 });
}
