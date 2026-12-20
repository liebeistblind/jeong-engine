import assert from 'node:assert/strict';
import {test} from 'node:test';
import {analyzeRelationship,compareConditionalPairOrigins as compare} from './relationship-analysis.mjs';

const first={birthDate:'1994-03-09',zone:'Asia/Seoul'};
const second={birthDate:'1998-03-18',birthTime:'10:10',zone:'Asia/Seoul'};
const pick=(r,id,signs)=>r.pairOrigins.find(row=>row.id===id&&row.signs.join('/')===signs);

test('Comparing conditional pairs cannot combine two different possible birth hours',()=>{
 const r=analyzeRelationship(first,second);
 const clash=pick(r,'six-clash','Ja/O');
 const punishment=pick(r,'mutual-punishment','Ja/Myo');
 const half=pick(r,'half-combination','In/O');
 assert.equal(compare(r.pairOrigins,clash,clash),null);
 const shared=compare(r.pairOrigins,clash,punishment);
 assert.equal(shared.a.status,'shared-natal-candidate');
 assert.equal(shared.a.witnesses[0].pillars.hour,'Gap Ja');
 assert.deepEqual(shared.a.witnesses[0].firstPositions,[['day','hour']]);
 assert.deepEqual(shared.a.witnesses[0].secondPositions,[['month','hour']]);
 assert.equal(shared.b.status,'not-compared');
 assert.equal(compare(r.pairOrigins,clash,half).a.status,'separate-natal-candidates');
 assert.equal(compare(r.pairOrigins,clash,half).a.witnesses.length,0);
});

test('The same hour alone does not prove shared year, month, and day signs',()=>{
 const build=(id,month)=>({axis:'branch',id,signs:['Ja','O'],natal:{a:{possibility:{
  clockBasis:'civil',candidateCharts:2,supported:[{pillars:{year:'Gap Ja',month,day:'Gap Ja',hour:'Gap Ja'},positions:[['day','hour']]}]
 }},b:{possibility:null}}});
 const a=build('rule-a','Byeong In'),b=build('rule-b','Jeong Myo');
 assert.equal(compare([a,b],a,b).a.status,'separate-natal-candidates');
 assert.equal(compare([a,b],a,b).b.status,'not-compared');
});


test('A confirmed natal pair can coexist with a conditional pair on one complete candidate, in either order',()=>{
 const r=analyzeRelationship(first,second);
 const harmony=pick(r,'six-harmony','Myo/Sul'),punishment=pick(r,'mutual-punishment','Ja/Myo');
 assert.equal(harmony.natal.a.status,'observed');
 assert.equal(harmony.natal.a.possibility,null);
 const forward=compare(r.pairOrigins,harmony,punishment);
 assert.equal(forward.a.confirmedPair,'first');
 assert.equal(forward.a.status,'shared-natal-candidate');
 assert.deepEqual(forward.a.witnesses,[{
  pillars:{year:'Gap Sul',month:'Jeong Myo',day:'Gap O',hour:'Gap Ja'},
  firstPositions:[['year','month']],secondPositions:[['month','hour']],
 }]);
 assert.equal(forward.b.status,'not-compared');
 const backward=compare(r.pairOrigins,punishment,harmony);
 assert.equal(backward.a.confirmedPair,'second');
 assert.deepEqual(backward.a.witnesses[0].firstPositions,forward.a.witnesses[0].secondPositions);
 assert.deepEqual(backward.a.witnesses[0].secondPositions,forward.a.witnesses[0].firstPositions);
 const broken=structuredClone(punishment);
 broken.natal.a.possibility.supported[0].pillars.year='Gap Ja';
 assert.equal(compare([harmony,broken],harmony,broken).a.status,'not-compared');
});
