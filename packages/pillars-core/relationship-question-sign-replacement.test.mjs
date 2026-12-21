import test from 'node:test';
import assert from 'node:assert/strict';
import {compareRelationshipTimingObservations as compare} from './relationship-analysis.mjs';
const zone='Asia/Seoul',dayRule='midnight';
const a={birthDate:'1994-03-18',birthTime:'10:10',zone,dayRule},b={...a,birthDate:'1994-03-24'};
const clock=date=>({date,time:'12:00',zone,dayRule});
const options={aPosition:'hour',bPosition:'day',axis:'branch',ruleId:'half-combination',contextLens:'partners'};
function row(left,right,first,second,swapped=false){
 const pos=swapped?{aPosition:'day',bPosition:'hour'}:{};
 const r=compare(left,right,{...options,...pos,first:clock(first),second:clock(second)});
 const q=r.questionProgression?.blocks.find(x=>x.id==='personal-space');
 const pair=q?.rows.find(x=>x.aPosition===(swapped?'day':'hour')&&x.bPosition===(swapped?'hour':'day')&&x.rule.id==='half-combination');
 return pair?.levels.find(x=>x.level==='ilun');
}
const evidence=x=>[x.status,x.alternateTransition,x.first.observed,x.second.observed,x.first.status,x.second.status];
test('the alternate daily sign becomes an exact sign and later becomes alternate again',()=>{
 const expected=[
  ['exact-appeared','alternate-to-exact','Chuk','Sa','same-rule-different-sign','same-sign-and-rule'],
  ['exact-ended','exact-to-alternate','Sa','Chuk','same-sign-and-rule','same-rule-different-sign'],
 ];
 assert.deepEqual(evidence(row(a,b,'2024-03-02','2024-03-06').b),expected[0]);
 assert.deepEqual(evidence(row(a,b,'2024-03-06','2024-03-14').b),expected[1]);
 assert.deepEqual(evidence(row(b,a,'2024-03-02','2024-03-06',true).a),expected[0]);
});
test('a different checked rule and an unknown natal hour do not imply a replacement',()=>{
 const exact=row(a,b,'2024-03-06','2024-03-12').b;
 assert.equal(exact.alternateTransition,undefined);
 assert.equal(exact.status,'exact-ended');
 assert.ok(['different-rule','no-supported-match'].includes(exact.second.status));
 assert.equal(row({...a,birthTime:''},b,'2024-03-02','2024-03-06'),undefined);
});
