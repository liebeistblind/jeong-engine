import test from 'node:test';
import assert from 'node:assert/strict';
import {chart,DAEUN_PROFILE} from './index.mjs';
const input={birthDate:'1994-03-18',birthTime:'10:10',zone:'Asia/Seoul'};

test('Daeun direction steps away from the month anchor without changing the natal chart',()=>{
 const f=chart({...input,daeunDirection:'forward'}),r=chart({...input,daeunDirection:'reverse'});
 assert.deepEqual(f.pillars,r.pillars);
 assert.equal(f.daeun.profile,DAEUN_PROFILE);
 assert.equal(f.daeun.monthPillar,'Jeong Myo');
 assert.deepEqual(f.daeun.periods.slice(0,2).map(x=>x.pillar.pillar),['Mu Jin','Gi Sa']);
 assert.deepEqual(r.daeun.periods.slice(0,2).map(x=>x.pillar.pillar),['Byeong In','Eul Chuk']);
 assert.equal(f.daeun.boundary.name,'Clear and Bright');
 assert.equal(r.daeun.boundary.name,'Awakening of Insects');
 assert.ok(Math.abs(f.daeun.firstAgeYears-6.0)<0.1);
 assert.ok(Math.abs(r.daeun.firstAgeYears-4.1)<0.1);
 assert.equal(f.daeun.periods[1].startsAtAgeYears-f.daeun.firstAgeYears,10);
 assert.equal(chart(input).daeun,null);
});

test('Daeun withholds a start age for blank hours and an entire sequence for an unresolved chart',()=>{
 const s=chart({...input,birthTime:'',daeunDirection:'forward'}).daeun;
 assert.equal(s.status,'sequence-only');
 assert.equal(s.firstAgeYears,null);
 assert.ok(s.periods.every(p=>p.startsAtAgeYears===null));
 const a=chart({...input,birthDate:'2024-02-04',birthTime:'',daeunDirection:'forward'}).daeun;
 assert.equal(a.status,'chart-unresolved');
 assert.deepEqual(a.periods,[]);
 assert.throws(()=>chart({...input,daeunDirection:'guess'}),/Choose forward or reverse/);
});

test('Daeun stepping wraps both components of the sexagenary cycle',()=>{
 const f=chart({birthDate:'2027-03-18',birthTime:'12:00',daeunDirection:'forward'}).daeun;
 assert.equal(f.monthPillar,'Gye Myo');
 assert.equal(f.periods[0].pillar.pillar,'Gap Jin');
 const r=chart({birthDate:'2027-04-18',birthTime:'12:00',daeunDirection:'reverse'}).daeun;
 assert.equal(r.monthPillar,'Gap Jin');
 assert.equal(r.periods[0].pillar.pillar,'Gye Myo');
});
