import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeTimingLayers as analyze} from './timing-analysis.mjs';
import {compareIntegratedQuestionReadings as compare} from './integrated-reading.mjs';
const zone='Asia/Seoul',birth={birthDate:'1994-03-09',birthTime:'10:10',zone};
const q=(date,options={direction:'reverse'})=>analyze(birth,{date,time:'12:00',zone},options).questionReadings['career-transition'];
const focus=result=>result.factors.find(x=>x.id==='preparation').nearTerm;
const detail=(a,b)=>focus(compare(a,b)).retainedAnchorContextChanges;
const first=q('2025-03-05'),second=q('2025-03-15');
const expected={level:'ilun',slot:'visible',stem:'Gye',roleId:'direct-resource',roleLabel:'Direct Resource',position:'month',natal:'Myo',
 before:{state:'adjustment',observed:'Yu',rules:[{id:'six-clash',label:'Six clash',lane:'adjustment'}]},
 after:{state:'coordination',observed:'Mi',rules:[{id:'half-combination',label:'Half combination',lane:'coordination'}]}};

test('the same daily Resource and preparation factor takes a different stance at the work anchor',()=>{
 assert.equal(focus(compare(first,second)).status,'retained-source');
 assert.deepEqual(detail(first,second),[expected]);
 assert.deepEqual(detail(second,first),[{...expected,before:expected.after,after:expected.before}]);
 assert.deepEqual(detail(first,first),[]);
 assert.deepEqual(detail(q('2025-03-05',{}),q('2025-03-15',{})),[expected]);
});

test('mixed lanes are both retained, and unknown or off-anchor signs cannot supply a stance',()=>{
 const mixed=structuredClone(second);
 focus(mixed)[0].branchContext.rules.push({id:'six-break',label:'Six break',lane:'adjustment'});
 const [transition]=detail(first,mixed);
 assert.equal(transition.after.state,'both');
 assert.equal(transition.after.rules.length,2);
 for(const alter of [row=>row.branchContext=null,row=>row.branchContext.position='year',
  row=>row.branchContext.observed=null,row=>row.roleId='indirect-resource']){
  const changed=structuredClone(second);alter(focus(changed)[0]);assert.deepEqual(detail(first,changed),[]);
 }
});
