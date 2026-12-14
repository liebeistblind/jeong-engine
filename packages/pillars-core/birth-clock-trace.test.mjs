import test from 'node:test';
import assert from 'node:assert/strict';
import {chart} from './index.mjs';

test('Birth clock trace reports the actual zone offset, including historical seconds',()=>{
 const winter=chart({birthDate:'1958-01-08',birthTime:'10:10',zone:'Asia/Seoul'}).birthClock;
 const summer=chart({birthDate:'1960-07-01',birthTime:'10:10',zone:'Asia/Seoul'}).birthClock;
 const seconds=chart({birthDate:'1901-06-01',birthTime:'12:00',zone:'Asia/Kolkata'}).birthClock;
 assert.deepEqual([winter.utcOffsetSeconds,summer.utcOffsetSeconds,seconds.utcOffsetSeconds],[30600,34200,19270]);
 assert.equal(seconds.utc,'1901-06-01T06:38:50.000Z');
 assert.equal(winter.longitudeCorrectionSeconds,null);
});

test('One repeated civil time has two clearly identified occurrences',()=>{
 const birth={birthDate:'2024-11-03',birthTime:'01:30',zone:'America/New_York'};
 const a=chart({...birth,fold:'earlier'}).birthClock;
 const b=chart({...birth,fold:'later'}).birthClock;
 assert.deepEqual([a.selectedOccurrence,b.selectedOccurrence],['earlier','later']);
 assert.deepEqual([a.utcOffsetSeconds,b.utcOffsetSeconds],[-14400,-18000]);
 assert.deepEqual([a.utc,b.utc],['2024-11-03T05:30:00.000Z','2024-11-03T06:30:00.000Z']);
 const single=chart({...birth,birthTime:'11:30',fold:'earlier'}).birthClock;
 assert.equal(single.selectedOccurrence,null);
});

test('A late day boundary never replaces the entered birth date or guesses a blank time',()=>{
 const basis={birthDate:'2024-03-05',zone:'Asia/Seoul',dayRule:'late-rat'};
 const known=chart({...basis,birthTime:'23:00'}).birthClock;
 assert.deepEqual([known.civilDate,known.dayPillarDate,known.thresholdLocal],['2024-03-05','2024-03-06','23:00']);
 const missing=chart(basis).birthClock;
 assert.equal(missing.status,'unknown-time');
 for(const key of ['utc','utcOffsetSeconds','selectedOccurrence','dayPillarDate','civilTime'])assert.equal(missing[key],null);
});


test('Known Korean civil offset periods preserve the selected late-Rat pillars under a matching mean-solar meridian',()=>{
 const expected=[
  ['1958-01-08',0,['丁酉','癸丑','乙酉','辛巳']],
  ['1960-07-01',-3600,['庚子','壬午','庚寅','辛巳']],
  ['1988-06-01',-5400,['戊辰','丁巳','丁亥','甲辰']],
 ];
 for(const [birthDate,shift,characters] of expected){
  const r=chart({birthDate,birthTime:'10:10',zone:'Asia/Seoul',dayRule:'late-rat',birthLongitude:127.5});
  assert.equal(r.birthClock.longitudeCorrectionSeconds,shift);
  assert.deepEqual(['year','month','day','hour'].map(p=>r.pillars[p].characters),characters);
 }
});
