import assert from 'node:assert/strict';
import {test} from 'node:test';
import {chart,solarTerms,utcOptions} from './index.mjs';
const base={birthDate:'1994-03-18',birthTime:'10:10',zone:'Asia/Seoul'};
test('four pillars and phase / polarity counts use visible positions only',()=>{
 const x=chart(base);
 assert.deepEqual(Object.values(x.pillars).map(z=>z.characters),['甲戌','丁卯','癸卯','丁巳']);
 assert.deepEqual(x.summary,{visibleSigns:8,phases:{Wood:3,Fire:3,Earth:1,Metal:0,Water:1},polarity:{Yin:6,Yang:2}});
 assert.equal(x.pillars.year.pillar,'Gap Sul');
 for(const key of ['timing','relations','score']) assert.equal(Object.hasOwn(x,key),false);
 for(const key of ['hidden','stage','stemRole']) assert.equal(Object.hasOwn(x.pillars.day,key),false);
});
test('day conventions differ at 23:00',()=>{
 const a=chart({...base,birthTime:'23:20'}),b=chart({...base,birthTime:'23:20',dayRule:'late-rat'});
 assert.equal(a.pillars.day.characters,'癸卯');assert.equal(b.pillars.day.characters,'甲辰');
 assert.equal(a.pillars.hour.branch,'Ja');assert.equal(b.pillars.hour.branch,'Ja');
});
test('unknown hour and unknown side of a solar term stay uncertain',()=>{
 const c=chart({...base,birthTime:''});
 assert.equal(c.pillars.hour,null);assert.equal(c.summary.visibleSigns,6);
 const a=chart({...base,birthDate:'2024-02-04',birthTime:''});
 assert.equal(a.pillars,null);assert.equal(a.alternatives.length,2);
 // KASI's 2024 almanac lists Ipchun on February 4 at 17:27 Korea Standard Time.
 assert.ok(Math.abs(solarTerms(2024)[1].at-Date.parse('2024-02-04T17:27:00+09:00'))<120000);
});
test('DST gaps and repeated local times are not guessed',()=>{
 assert.equal(utcOptions('2024-03-10','02:30','America/New_York').length,0);
 assert.equal(utcOptions('2024-11-03','01:30','America/New_York').length,2);
 assert.throws(()=>chart({...base,zone:'America/New_York',birthDate:'2024-11-03',birthTime:'01:30'}),/twice/);
 assert.throws(()=>chart({...base,birthDate:'2024-02-30'}),/does not exist/);
});
