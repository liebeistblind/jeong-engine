import assert from 'node:assert/strict';
import test from 'node:test';
import {chart,natalClimateObservationsFor,climateSignMembership,NATAL_CLIMATE_PROFILE} from './index.mjs';
const stem=['Gap','Eul','Byeong','Jeong','Mu','Gi','Gyeong','Sin','Im','Gye'];
const branch=['Ja','Chuk','In','Myo','Jin','Sa','O','Mi','Sin','Yu','Sul','Hae'];
const warm='warm',cold='cold',dry='dry',moist='moist';
test('all 22 signs have an independent two-axis membership, not a Five-Phase temperature',()=>{
 const expectedStem=[[warm,null],[warm,null],[warm,dry],[warm,dry],[warm,dry],[cold,moist],[cold,null],[cold,null],[cold,moist],[cold,moist]];
 const expectedBranch=[[cold,moist],[cold,moist],[warm,null],[warm,null],[null,moist],[warm,dry],[warm,dry],[warm,dry],[cold,null],[cold,null],[null,dry],[cold,moist]];
 for(const [axis,signs,expected] of [['stem',stem,expectedStem],['branch',branch,expectedBranch]]) {
  for(const [i,sign] of signs.entries())assert.deepEqual(climateSignMembership(axis,sign),{thermal:expected[i][0],moisture:expected[i][1]});
 }
 assert.equal(climateSignMembership('stem','Jin'),null);
 assert.equal(climateSignMembership('branch',null),null);
 assert.equal(climateSignMembership('toString','Sin'),null);
});
test('all Earth branches are distinct, and no thermal assignment is not an unknown chart sign',()=>{
 const earth=['Chuk','Jin','Mi','Sul'].map(x=>climateSignMembership('branch',x));
 assert.equal(new Set(earth.map(x=>JSON.stringify(x))).size,4);
 assert.equal(earth[1].thermal,null);
 assert.equal(earth[3].thermal,null);
 assert.notEqual(earth[1].moisture,earth[3].moisture);
});
test('real natal chart preserves month membership separately from visible counts and timing',()=>{
 const options={birthDate:'1994-03-18',birthTime:'10:10',zone:'Asia/Seoul'};
 const r=chart(options),v=natalClimateObservationsFor(r);
 assert.equal(v.profile,NATAL_CLIMATE_PROFILE);
 assert.equal(v.checked,8);assert.equal(v.withheld,0);
 assert.deepEqual(v.month,{position:'month',axis:'branch',sign:'Myo',status:'checked',thermal:warm,moisture:null});
 assert.equal(Object.values(v.counts.thermal).reduce((a,b)=>a+b),8);
 assert.equal(Object.values(v.counts.moisture).reduce((a,b)=>a+b),8);
 assert.deepEqual(natalClimateObservationsFor(chart({...options,annualYear:2027,monthlyYear:2027})),v);
});
test('unknown hour and a birth minute at a solar boundary remain withheld rather than unclassified',()=>{
 const b={birthDate:'1994-03-18',zone:'Asia/Seoul'};
 const u=natalClimateObservationsFor(chart(b));assert.equal(u.checked+u.withheld,8);assert.equal(u.withheld,2);
 assert.ok(u.slots.filter(x=>x.position==='hour').every(x=>x.status==='withheld'));
 const edge=natalClimateObservationsFor(chart({birthDate:'1994-04-05',birthTime:'09:31',zone:'Asia/Seoul'}));
 assert.equal(edge.withheld,2);assert.equal(edge.month.status,'withheld');assert.equal(edge.month.sign,null);
 assert.equal(Object.values(edge.counts.thermal).reduce((a,b)=>a+b),6);
 const ip=natalClimateObservationsFor(chart({birthDate:'2024-02-04',birthTime:'17:26',zone:'Asia/Seoul'}));
 assert.equal(ip.withheld,4);assert.ok(ip.slots.filter(x=>x.position==='month'||x.position==='year').every(x=>x.status==='withheld'));
});
test('equal month and visible Five-Phase totals can hide different climate evidence in real charts',()=>{
 const opts={birthTime:'10:10',zone:'Asia/Seoul'};
 const a=chart({...opts,birthDate:'2000-01-11'}),b=chart({...opts,birthDate:'2000-01-12'});
 assert.deepEqual(a.summary.phases,b.summary.phases);
 const x=natalClimateObservationsFor(a),y=natalClimateObservationsFor(b);
 assert.deepEqual(x.month,y.month);
 assert.deepEqual(x.counts,{thermal:{cold:2,warm:5,unclassified:1},moisture:{dry:4,moist:3,unclassified:1}});
 assert.deepEqual(y.counts,{thermal:{cold:4,warm:4,unclassified:0},moisture:{dry:3,moist:4,unclassified:1}});
 assert.deepEqual(x.slots.find(s=>s.position==='day'&&s.axis==='branch'),{position:'day',axis:'branch',sign:'Jin',status:'checked',thermal:null,moisture:'moist'});
});
test('a missing Day Stem does not erase independent confirmed month climate membership',()=>{
 const r=chart({birthDate:'1994-03-18',zone:'Asia/Seoul',dayRule:'late-rat'});
 const v=natalClimateObservationsFor(r);
 assert.equal(v.slots.find(s=>s.position==='day'&&s.axis==='stem').status,'withheld');
 assert.equal(v.month.status,'checked');
 assert.equal(v.month.thermal,'warm');
 assert.equal(v.checked+v.withheld,8);
});
