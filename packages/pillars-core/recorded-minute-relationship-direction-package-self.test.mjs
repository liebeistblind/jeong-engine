import test from 'node:test';import assert from 'node:assert/strict';
import {prepareRecordedMinuteRelationshipDirection,readRecordedMinuteRelationshipDirectionCell,classifyRecordedMinuteDirectionStates} from '@jeong-engine/pillars-core/recorded-minute-relationship-direction';
test('package keeps actual pair and one declared weight profile through recorded-minute direction evidence',()=>{
 const a={birthDate:'1994-04-05',birthTime:'09:31',zone:'Asia/Seoul',dayRule:'midnight'},b={...a,birthLongitude:127.24583333333334};
 const p=prepareRecordedMinuteRelationshipDirection(a,b);assert.equal(p.status,'prepared-recorded-minute-relationship-direction');assert.equal(p.pairCount,6);assert.equal(p.profileCount,3);
 const q=[{recipient:'A',position:'year',slot:'carryover',axis:'thermal'},{recipient:'A',position:'year',slot:'intermediate',axis:'moisture'}],r=p.query(q);assert.deepEqual(r.summary,{supported:0,excluded:18,unresolved:0});assert.deepEqual(r.individual.map(x=>x.supported),[9,9]);
 const m=r.profiles[0],x=m.coverage.rectangles[0],w=readRecordedMinuteRelationshipDirectionCell(r,{a:x.a.signature,b:x.b.signature,profile:m.profile,state:'excluded'});assert.equal(w.status,'checked-recorded-minute-relationship-direction-cell');assert.equal(w.selectedBirthSecondA,null);assert.equal(w.selectedBirthSecondB,null);assert.equal(classifyRecordedMinuteDirectionStates(['supports','withheld']),'unresolved');
});
