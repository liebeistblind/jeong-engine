import test from 'node:test';import assert from 'node:assert/strict';
import {prepareOuterInnerEvidence as prepare} from './outer-inner-evidence.mjs';
import {outerInnerReadout as readout} from './outer-inner-readout.mjs';
const keys=['year','month','day','hour'],roles=['carryover','intermediate','principal'],base={zone:'Asia/Seoul',dayRule:'late-rat'};
const birth=(birthDate,birthTime='')=>({...base,birthDate,birthTime});
const sorted=x=>[...x].sort();
const expected=(p,h)=>!h?null:{outerStem:p.visibleStem,outerDayRole:p.visibleDayRole,dayReference:p.dayReference,branch:p.branch,branchPolarity:p.branchPolarity,principalPolarity:p.principalPolarity,bodyUsePolarity:p.bodyUsePolarity,hiddenStem:h.stem,hiddenDayRole:h.dayRole,relation:h.relation,exactExposure:h.exactExposures.map(x=>x.position),oppositeExposure:h.oppositePolarityExposures.map(x=>x.position)};
test('every aggregate structural alternative comes from one actual whole-chart row, with explicit missing roles',()=>{
 let chartRows=0,alternatives=0,contactRows=0,missing=0;
 for(const b of [birth('1994-03-18'),birth('1998-03-18'),birth('1980-01-18','10:10')]){
  const m=prepare(b),o=m.overview();
  for(const selection of [null,...o.rows.map(r=>r.signature)]){
   const got=readout(m,{selectedSignature:selection}),rows=selection?o.rows.filter(r=>r.signature===selection):o.rows;
   assert.equal(got.status,'checked-outer-inner-readout');assert.equal(got.candidateCount,rows.length);assert.equal(got.originalCandidateCount,o.rows.length);assert.equal(got.selectedSignature,selection);assert.equal(got.countsAreProbabilities,false);
   assert.deepEqual(got.signatures,rows.map(r=>r.signature));
   for(const [i,pos] of keys.entries()){
    const p=got.positions[i];assert.equal(p.position,pos);const modelRows=rows.map(r=>({signature:r.signature,p:r.positions.find(x=>x.position===pos)}));
    assert.equal(p.visible.reduce((n,x)=>n+x.count,0),rows.length);
    for(const [j,role] of roles.entries()){
     const h=p.hidden[j];assert.equal(h.role,role);assert.equal(h.alternatives.reduce((n,x)=>n+x.count,0),rows.length);
     assert.deepEqual(sorted(h.alternatives.flatMap(a=>a.witnesses)),sorted(got.signatures));
     for(const a of h.alternatives){
      assert.equal(a.count,a.witnesses.length);assert.equal(a.stable,a.count===rows.length);assert.ok(a.count>0);
      const want=modelRows.filter(r=>JSON.stringify(expected(r.p,r.p.hidden.find(x=>x.role===role)))===JSON.stringify(a.value)).map(r=>r.signature);
      assert.deepEqual(a.witnesses,want);if(a.value===null)missing++;alternatives++;
     }
    }
    const ids=new Set(modelRows.flatMap(x=>x.p.contacts.map(e=>e.id)));assert.deepEqual(new Set(p.contacts.map(e=>e.id)),ids);
    for(const e of p.contacts){
     const states=modelRows.map(r=>({signature:r.signature,state:r.p.contacts.find(c=>c.id===e.id)?.state}));
     assert.deepEqual(e.detected,states.filter(x=>x.state).map(x=>x.signature));
     assert.deepEqual(e.inAnyOptimum,states.filter(x=>x.state==='in-some-optima'||x.state==='in-every-optimum').map(x=>x.signature));
     assert.deepEqual(e.inEveryOptimum,states.filter(x=>x.state==='in-every-optimum').map(x=>x.signature));contactRows++;
    }
   }chartRows+=rows.length;
  }
 }
 assert.ok(chartRows>50&&alternatives>300&&contactRows>0&&missing>0);console.log({chartRows,alternatives,contactRows,missing});
});
test('explicit chart selection does not overwrite whole-domain evidence; unresolved minute and forged selection withhold',()=>{
 const m=prepare(birth('1994-03-18')),whole=readout(m),selected=readout(m,{selectedSignature:whole.signatures[0]});assert.equal(selected.candidateCount,1);assert.ok(whole.candidateCount>1);
 assert.ok(selected.positions.every(p=>p.hidden.every(h=>h.alternatives.length===1&&h.alternatives[0].stable)));
 selected.positions[0].hidden[0].alternatives[0].witnesses.push('forged');assert.deepEqual(readout(m),whole);
 assert.equal(readout(m,{selectedSignature:'forged'}).status,'withheld');
 assert.equal(readout(prepare(birth('1994-04-05','09:31'))).status,'withheld');
});
