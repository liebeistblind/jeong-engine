import assert from 'node:assert/strict';
import test from 'node:test';
import {analyzeRelationship} from './relationship-analysis.mjs';
const a={birthDate:'2000-01-11',birthTime:'10:10',zone:'Asia/Seoul'};
const b={birthDate:'1994-03-18',birthTime:'10:10',zone:'Asia/Seoul'};
const month=x=>x.slots.find(r=>r.position==='month'&&r.axis==='branch');

test('two directions distinguish the reference month, the incoming visible sign and the principal hidden-stem role',()=>{
 const r=analyzeRelationship(a,b),c=r.climateContext;
 assert.deepEqual(c.monthPair,{thermal:'opposite',moisture:'unassigned'});
 const x=month(c.aFromB),y=month(c.bFromA);
 assert.equal(x.sign,'Myo');assert.equal(y.sign,'Chuk');
 assert.equal(x.axes.thermal.monthRelation,'opposite');assert.equal(y.axes.thermal.monthRelation,'opposite');
 assert.equal(x.axes.thermal.category,'warm');assert.equal(y.axes.thermal.category,'cold');
 assert.equal(x.axes.moisture.category,null);assert.equal(y.axes.moisture.category,'moist');
 assert.equal(x.role.basis,'principal-hidden-stem');assert.equal(x.role.dayStem,'Mu');assert.equal(y.role.dayStem,'Gye');
 assert.equal(x.role.id,r.rolePositions.aFromB.month.principal.role.id);
 assert.equal(y.role.id,r.rolePositions.bFromA.month.principal.role.id);
 assert.equal(c.aFromB.slots.find(x=>x.position==='day'&&x.axis==='stem').role.basis,'visible-stem');
 assert.equal(x.axes.thermal.same.length,5);assert.equal(y.axes.thermal.same.length,1);
});
test('swapping people reverses the full directional evidence, not a compatibility verdict',()=>{
 const r=analyzeRelationship(a,b),z=analyzeRelationship(b,a);
 assert.deepEqual(r.climateContext.monthPair,z.climateContext.monthPair);
 assert.deepEqual(r.climateContext.aFromB,z.climateContext.bFromA);
 assert.deepEqual(r.climateContext.bFromA,z.climateContext.aFromB);
 assert.deepEqual(r.climateContext.natal.a,z.climateContext.natal.b);
 assert.deepEqual(r.climateContext.natal.b,z.climateContext.natal.a);
 assert.deepEqual(analyzeRelationship(a,b,'family').climateContext,r.climateContext);
});
test('the same incoming sign and birth month yield distinct witnesses on two natal structures',()=>{
 const x=analyzeRelationship(a,b).climateContext;
 const y=analyzeRelationship({...a,birthDate:'2000-01-12'},b).climateContext;
 assert.deepEqual(x.natal.a.month,y.natal.a.month);
 const first=month(x.aFromB).axes.thermal,second=month(y.aFromB).axes.thermal;
 assert.equal(first.monthRelation,second.monthRelation);
 assert.ok(first.same.includes('day/stem'));assert.ok(second.opposite.includes('day/stem'));
 assert.ok(first.unassigned.includes('day/branch'));assert.ok(second.same.includes('day/branch'));
});
test('unknown hours are withheld in both the incoming and reference directions, not negative matches',()=>{
 const c=analyzeRelationship(a,{...b,birthTime:'',dayRule:'late-rat'}).climateContext;
 assert.ok(c.aFromB.slots.filter(x=>x.position==='hour').every(x=>x.status==='withheld'&&x.axes===null));
 assert.equal(c.aFromB.withheld,4); // explicit late-rat also leaves the Day Pillar unresolved on this date
 const x=month(c.bFromA);
 assert.equal(x.status,'checked');assert.equal(x.axes.thermal.monthRelation,'opposite');
 assert.ok(x.axes.thermal.withheld.includes('hour/stem'));assert.ok(x.axes.thermal.withheld.includes('hour/branch'));
 assert.equal(x.role,null);
});
test('a birth-minute term boundary withholds only the changing chart positions and its month relation',()=>{
 const c=analyzeRelationship(a,{birthDate:'1994-04-05',birthTime:'09:31',zone:'Asia/Seoul'}).climateContext;
 assert.equal(c.natal.b.month.status,'withheld');
 assert.deepEqual(c.monthPair,{thermal:'withheld',moisture:'withheld'});
 assert.equal(month(c.aFromB).status,'withheld');assert.equal(month(c.aFromB).axes,null);
 const y=month(c.bFromA);assert.equal(y.status,'checked');assert.equal(y.axes.thermal.monthRelation,'withheld');
 assert.ok(y.axes.thermal.withheld.includes('month/stem'));
 assert.ok(y.axes.thermal.withheld.includes('month/branch'));
 assert.equal(y.axes.thermal.same.length+y.axes.thermal.opposite.length+y.axes.thermal.unassigned.length+y.axes.thermal.withheld.length+y.axes.thermal.notCompared.length,8);
});
