import {test} from 'node:test';
import assert from 'node:assert/strict';
import {chart,ilunFor,utcOptions,ZONES} from './index.mjs';

test('Fractional civil offsets give known UTC instants and distinct local Ipchun minutes',()=>{
 const samples=[
  ['Asia/Kolkata','06:30','13:56','13:57'],
  ['Asia/Kathmandu','06:15','14:11','14:12'],
 ];
 for(const [zone,utc,before,after] of samples){
  assert.ok(ZONES.includes(zone));
  assert.deepEqual(utcOptions('2024-02-04','12:00',zone),[Date.parse('2024-02-04T'+utc+':00Z')]);
  const at=birthTime=>chart({birthDate:'2024-02-04',birthTime,zone}).pillars;
  assert.equal(at(before).year.pillar,'Gye Myo');
  assert.equal(at(after).year.pillar,'Gap Jin');
 }
});

test('Adelaide distinguishes both occurrences of 02:30 and rejects the spring gap',()=>{
 const zone='Australia/Adelaide';
 assert.deepEqual(utcOptions('2024-04-07','02:30',zone),[
  Date.parse('2024-04-06T16:00:00Z'),Date.parse('2024-04-06T17:00:00Z'),
 ]);
 assert.equal(ilunFor('2024-04-07','02:30',zone,'midnight','earlier').observationUtc,'2024-04-06T16:00:00.000Z');
 assert.equal(ilunFor('2024-04-07','02:30',zone,'midnight','later').observationUtc,'2024-04-06T17:00:00.000Z');
 assert.throws(()=>ilunFor('2024-04-07','02:30',zone),/occurred twice/);
 assert.throws(()=>ilunFor('2024-10-06','02:30',zone),/did not occur/);
});
