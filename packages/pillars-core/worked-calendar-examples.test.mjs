import assert from 'node:assert/strict';
import {test} from 'node:test';
import {chart,tenGodFor} from './index.mjs';
import {workedCalendarExample} from './worked-calendar-examples.mjs';

test('Only links to a single named calendar lesson can prefill the calculator',()=>{
 assert.deepEqual(workedCalendarExample('?example=2027-before-ipchun&birthDate=1901-01-01'),{calendar:'gregorian',date:'2027-02-04',time:'10:40'});
 assert.deepEqual(workedCalendarExample('?example=2027-after-ipchun'),{calendar:'gregorian',date:'2027-02-04',time:'10:52'});
 assert.deepEqual(workedCalendarExample('?example=2027-seollal'),{calendar:'korean-lunar',date:'2027-01-01',time:'12:00'});
 for(const search of ['', '?example=2099-01-01','?example=constructor','?example=2027-seollal&example=2027-before-ipchun']){
  assert.equal(workedCalendarExample(search),null);
 }
});

test('The two named Day Pillar studies share exactly three pillars without accepting arbitrary inputs',()=>{
 const primary=workedCalendarExample('?example=day-pillar-gap-in-spring&date=1901-01-01');
 const alternate=workedCalendarExample('?example=day-pillar-gap-in-summer&zone=America%2FLos_Angeles');
 assert.deepEqual(primary,{calendar:'gregorian',date:'2027-02-04',time:'12:00',lesson:'day-pillar-studies'});
 assert.deepEqual(alternate,{calendar:'gregorian',date:'2027-06-04',time:'12:00',lesson:'day-pillar-studies'});
 assert.equal((Date.parse(alternate.date)-Date.parse(primary.date))/86400000,120);
 const [spring,summer]=[primary,alternate].map(({date,time})=>chart({birthDate:date,birthTime:time,zone:'Asia/Seoul',dayRule:'midnight'}));
 for(const position of ['year','day','hour'])assert.deepEqual(spring.pillars[position],summer.pillars[position]);
 assert.equal(spring.pillars.day.pillar,'Gap In');
 assert.equal(spring.pillars.month.pillar,'Im In');
 assert.equal(summer.pillars.month.pillar,'Eul Sa');
 assert.equal(spring.solarBoundary.previous,'Start of Spring');
 assert.equal(summer.solarBoundary.previous,'Start of Summer');
 assert.equal(tenGodFor('Gap',spring.pillars.month.stem).id,'indirect-resource');
 assert.equal(tenGodFor('Gap',summer.pillars.month.stem).id,'rival');
 assert.equal(workedCalendarExample('?example=day-pillar-gap-in-spring&example=day-pillar-gap-in-summer'),null);
});
