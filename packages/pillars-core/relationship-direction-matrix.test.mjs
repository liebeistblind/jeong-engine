import test from 'node:test';
import assert from 'node:assert/strict';
import {prepareRelationshipDirectionMatrix as prepare} from './relationship-direction-matrix.mjs';
import {prepareMultiAxisProfileSensitivity} from './multi-axis-profile-sensitivity.mjs';
import {chart,natalClockCoverageFor,hiddenStemsFor} from './index.mjs';
const birth=(birthDate,birthTime='')=>({birthDate,birthTime,zone:'Asia/Seoul',dayRule:'late-rat'}),positions=['year','month','day','hour'];
const sig=p=>positions.map(k=>p[k].pillar).join('|'),charts=b=>b.birthTime?[chart(b).pillars]:natalClockCoverageFor(b).charts;
const category=xs=>xs.some(s=>['opposes','neutral','checked-absent'].includes(s))?'excluded':xs.every(s=>s==='supports')?'supported':'unresolved';
const q=(recipient,position,slot,axis)=>({recipient,position,slot,axis});
test('physical opposite chart slots and directional recipient evidence retain exact pair and one declared profile',()=>{
 const A=birth('1994-03-18'),B=birth('1998-03-18'),engine=prepare(A,B);
 assert.equal(engine.status,'prepared-relationship-direction-matrix');
 const a=charts(A),b=charts(B),m={A:prepareMultiAxisProfileSensitivity(A).overview(),B:prepareMultiAxisProfileSensitivity(B).overview()};
 const pairs=[ [q('A','hour','visible','thermal'),q('B','hour','principal','structure')], [q('B','month','intermediate','moisture'),q('A','day','visible','disease-remedy')], [q('A','year','principal','structure'),q('B','day','visible','thermal'),q('A','hour','carryover','moisture')] ];
 let comparisons=0,absent=0,unresolved=0;
 for(const qs of pairs){
  const got=engine.query(qs);assert.equal(got.cellCount,a.length*b.length*m.A.profiles.length);assert.equal(got.rows.length,got.cellCount);
  const expected=[];
  for(const A of a)for(const B of b)for(const profile of m.A.profiles){
   const row=got.rows.find(r=>r.a===sig(A)&&r.b===sig(B)&&r.profile===profile);assert.ok(row);
   const states=qs.map((c,i)=>{const source=c.recipient==='A'?B:A,target=c.recipient==='A'?A:B,owner=c.recipient==='A'?'B':'A',p=source[c.position];
    const stem=c.slot==='visible'?p.stem:hiddenStemsFor(p.branch).find(h=>h.role===c.slot)?.stem;
    const ev=row.evidence[i];assert.equal(ev.owner,owner);assert.equal(ev.stem,stem??null);
    if(!stem){absent++;assert.equal(ev.witness,null);return 'checked-absent';}
    const ref=m[c.recipient].rows.find(r=>r.signature===sig(target)).cells.find(c=>c.profile===profile).stems.find(s=>s.stem===stem).axes[c.axis];
    assert.deepEqual(ev.evidence,ref);assert.ok(ev.witness.startsWith(owner+'/'+c.position+'/'));
    if(['withheld','not-directional'].includes(ref.state))unresolved++;comparisons++;return ref.state;
   });
   assert.deepEqual(row.states,states);assert.equal(row.status,category(states));expected.push(row.status);
  }
  for(const s of ['supported','excluded','unresolved'])assert.equal(got.summary[s],expected.filter(x=>x===s).length);
 }
 assert.ok(comparisons>500&&absent&&unresolved);console.log({candidateA:a.length,candidateB:b.length,comparisons,absent,unresolved});
});
test('invalid duplicate and boundary requests are withheld; direction and physical source stay distinct',()=>{
 const A=birth('1994-03-18','10:10'),B=birth('1998-03-18','22:10'),m=prepare(A,B);
 const c=q('A','day','visible','structure');assert.equal(m.query([c,c]).status,'withheld');
 const r=m.query([c]),rev=prepare(B,A).query([q('B','day','visible','structure')]);
 assert.deepEqual(r.summary,rev.summary);
 assert.deepEqual(r.rows.map(x=>x.states),rev.rows.map(x=>x.states));
 r.rows[0].states[0]='forged';assert.notEqual(m.query([c]).rows[0].states[0],'forged');
 assert.equal(prepare(birth('1994-04-05','09:31'),B).status,'withheld');
});
test('actual two chart directions distinguish separate support, joint support, and profile-dependent cells',()=>{
 const m=prepare(birth('1994-03-18'),birth('1998-03-18'));
 const a=q('A','year','visible','moisture'),conflict=m.query([a,q('B','day','intermediate','thermal')]);
 assert.deepEqual(conflict.summary,{supported:0,excluded:507,unresolved:0});assert.deepEqual(conflict.individual.map(x=>x.supported),[117,39]);assert.deepEqual(conflict.minimalConflict,[1,2]);
 const positive=m.query([a,q('B','year','carryover','thermal')]);assert.deepEqual(positive.summary,{supported:117,excluded:390,unresolved:0});
 const sensitive=m.query([a,q('B','year','carryover','structure')]);assert.deepEqual(sensitive.summary,{supported:96,excluded:390,unresolved:21});
 assert.deepEqual(['ordered-roots-base','principal-emphasis','compact-middle-and-early'].map(p=>sensitive.rows.filter(r=>r.profile===p&&r.status==='supported').length),[30,30,36]);
});
