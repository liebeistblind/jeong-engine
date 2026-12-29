import test from 'node:test';import assert from 'node:assert/strict';
import {prepareRecordedMinuteRelationshipBranch,readRecordedMinuteRelationshipPair} from '@jeong-engine/pillars-core/recorded-minute-relationship-branch';
test('package preserves two independent recorded minutes and exact canonical relationship pairs without guessing',()=>{
 const a={birthDate:'1994-04-05',birthTime:'09:31',zone:'Asia/Seoul',dayRule:'midnight'},b={...a,birthLongitude:127.24583333333334};
 const model=prepareRecordedMinuteRelationshipBranch(a,b);
 assert.equal(model.status,'prepared-recorded-minute-relationship-branch');assert.equal(model.pairCount,6);
 const family=model.catalog('cross').families.find(x=>x.optimalPairs===1),q={kind:'family-positions',id:family.id};
 const checked=model.query([q],'cross');assert.equal(checked.status,'checked-recorded-minute-relationship-branch');assert.equal(checked.joint,1);assert.equal(checked.selectedBirthSecondA,null);assert.equal(checked.selectedBirthSecondB,null);
 const row=checked.allocation.rows.find(x=>x.joint),exact=readRecordedMinuteRelationshipPair(checked,{a:row.a,b:row.b,state:'supported'});assert.equal(exact.status,'checked-recorded-minute-relationship-pair');assert.equal(exact.rectangles.length,1);assert.equal(exact.temperatureAltered,false);
});
