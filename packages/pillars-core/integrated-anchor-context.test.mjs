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

const otherBirth={birthDate:'1994-03-08',birthTime:'16:10',zone};
const work=(date,id='career-transition',record=otherBirth)=>analyze(record,{date,time:'12:00',zone},{direction:'reverse'}).questionReadings[id];

test('identical broad work stance can be based on break versus harm, not interchangeable flags',()=>{
 const a=work('2025-03-02'),b=work('2025-03-12'),[row]=detail(a,b);
 assert.equal(row.sameLaneChange,'rules-replaced');
 assert.deepEqual([row.stem,row.roleId,row.position,row.natal],['Gyeong','direct-resource','month','Myo']);
 assert.deepEqual([row.before.state,row.after.state],['adjustment','adjustment']);
 assert.deepEqual([row.before, row.after].map(x=>[x.observed,x.rules.map(y=>y.id)]),[['O',['six-break']],['Jin',['six-harm']]]);
 assert.deepEqual(detail(b,a),[{...row,before:row.after,after:row.before}]);
 assert.deepEqual(detail(a,a),[]);
});

test('same mixed branch preserves all three detected rules rather than selecting a net verdict',()=>{
 const a=work('2025-03-28','resource-commitment'),b=work('2025-04-27','resource-commitment');
 const row=compare(a,b).factors.find(x=>x.id==='resource-allocation').nearTerm.retainedAnchorContextChanges.find(x=>x.slot==='visible');
 assert.deepEqual([row.natal,row.position,row.before.state,row.after.state],['Sa','day','both','adjustment']);
 assert.deepEqual(row.before.rules.map(x=>x.id).sort(),['punishment-pair','six-break','six-harmony']);
 assert.deepEqual(row.after.rules.map(x=>x.id).sort(),['punishment-pair','six-harm']);
});

test('the same named half-combination on both dates can come from different sign pairs',()=>{
 const a=work('2025-03-07'),b=work('2025-03-27');
 const detail=(a,b)=>compare(a,b).factors.find(x=>x.id==='transferable-output').nearTerm.retainedAnchorContextChanges.find(x=>x.slot==='visible');
 const row=detail(a,b);
 assert.deepEqual([row.sameLaneChange,row.stem,row.roleId,row.position,row.natal],['witness-replaced','Eul','eating-god','month','Myo']);
 assert.deepEqual([row.before,row.after].map(x=>[x.state,x.observed,x.rules.map(y=>y.id)]),
  [['coordination','Hae',['half-combination']],['coordination','Mi',['half-combination']]]);
 assert.deepEqual(detail(b,a),{...row,before:row.after,after:row.before});
});
