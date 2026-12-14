import {test} from 'node:test';
import assert from 'node:assert/strict';
import {ilunFor,utcOptions} from './index.mjs';

test('Minute-resolution local inputs retain the historical offset seconds',()=>{
 const cases=[
  ['1901-06-01','Asia/Kolkata','1901-06-01T06:38:50.000Z'],
  ['1910-06-01','Asia/Kathmandu','1910-06-01T06:18:44.000Z'],
 ];
 for(const [date,zone,instant] of cases){
  assert.deepEqual(utcOptions(date,'12:00',zone),[Date.parse(instant)]);
  assert.equal(ilunFor(date,'12:00',zone).observationUtc,instant);
 }
});

test('Kathmandu 1986 quarter-hour jump rejects local 00:10 but preserves the first existing minute',()=>{
 const zone='Asia/Kathmandu',date='1986-01-01';
 assert.deepEqual(utcOptions(date,'00:10',zone),[]);
 assert.deepEqual(utcOptions(date,'00:15',zone),[Date.parse('1985-12-31T18:30:00.000Z')]);
});
