import test from 'node:test';
import assert from 'node:assert/strict';
import {chart} from './index.mjs';
import {compareClassicalOfficerPlacement as read} from './classical-natal-placement.mjs';
const chartAt=(birthDate,birthTime)=>chart({birthDate,birthTime,zone:'Asia/Seoul',dayRule:'midnight'});
test('the source-specific natal patterns keep their ordering, direct officer, and separate routes',()=>{
 const a=read(chartAt('1977-09-14','08:30')),b=read(chartAt('2018-09-09','06:30'));
 assert.equal(a.anchor.role,'direct-officer');
 assert.equal(a.emphasis,'hurt-before-wealth');assert.equal(b.emphasis,'wealth-before-hurt');
 assert.equal(a.status,'source-example-wealth-route');assert.equal(b.status,'source-example-later-pressure');
 assert.deepEqual(a.exposures.filter(x=>['Jeong','Mu'].includes(x.stem)).map(x=>x.role).sort(),['hurting-officer','indirect-wealth']);
 assert.deepEqual(b.exposures.filter(x=>['Jeong','Mu'].includes(x.stem)).map(x=>x.role).sort(),['hurting-officer','indirect-wealth']);
 assert.notDeepEqual(a.route,b.route);
});
test('the commentary explicitly provides exceptions to classifying by the two exposed stems alone',()=>{
 const x=read(chartAt('1981-09-13','08:30')),y=read(chartAt('1972-09-10','06:30'));
 assert.equal(x.emphasis,'hurt-before-wealth');
 assert.equal(x.status,'commentary-counterexample-adjacent-pressure');
 assert.ok(x.route.check.includes('jeong-restrains-exposed-sin'));
 assert.equal(y.status,'commentary-counterexample-other-stems');
 assert.ok(y.route.support.includes('im-combines-with-jeong'));
});
test('unknown hour, another solar month or a transient/hypothetical stem are not filled in',()=>{
 const missing=read(chartAt('1977-09-14',''));
 assert.equal(missing.status,'position-unconfirmed');assert.equal(missing.route,null);
 assert.deepEqual(missing.unconfirmed,['hour']);
 assert.equal(read(chartAt('1977-08-14','08:30')),null);
 const raw=chartAt('1977-09-14','08:30');
 const notTheHour={...raw,pillars:{...raw.pillars,hour:{...raw.pillars.hour,stem:'Gyeong'}},observationPeriod:{status:'active',pillar:{stem:'Mu'}}};
 assert.equal(read(notTheHour),null);
});
test('the same exposed pair with another complete position does not become the precedent',()=>{
 const real=chartAt('1977-09-14','08:30');
 const notThatPattern={...real,pillars:{...real.pillars,year:{...real.pillars.year,stem:'Byeong'},month:{...real.pillars.month,stem:'Jeong'}}};
 const result=read(notThatPattern);
 assert.equal(result.emphasis,'hurt-before-wealth');
 assert.equal(result.status,'positions-observed-example-not-established');
 assert.equal(result.route,null);
});
