import test from 'node:test';import assert from 'node:assert/strict';
import {prepareUsefulAxisAgreement as prepare} from './useful-axis-agreement.mjs';
import {prepareMultiAxisProfileSensitivity as matrix} from './multi-axis-profile-sensitivity.mjs';
const sets=[['thermal','moisture'],['thermal','structure'],['moisture','structure'],['thermal','moisture','structure'],['thermal','structure','disease-remedy'],['thermal','moisture','structure','disease-remedy','mediation']];
test('same retained chart and weight profile: exact stem intersections, checked conflict, genuinely withheld axes',()=>{
 const base={zone:'Asia/Seoul',dayRule:'midnight'},births=[];
 for(let m=1;m<=12;m++)for(const birthTime of ['','06:10','18:10'])births.push({...base,birthDate:'1994-'+String(m).padStart(2,'0')+'-18',birthTime});
 births.push({...base,birthDate:'1994-04-05',birthTime:'09:31'});
 let cells=0,stemChecks=0,conflicts=0,shared=0,noCommon=0,unresolved=0,modelChanges=0;
 for(const b of births){
  const m=matrix(b,{basis:b.birthTime?'recorded-minute':'standard'}).overview(),p=prepare(b);assert.equal(p.status,'prepared-useful-axis-agreement');
  for(const selected of sets){
   const results=m.profiles.map(profile=>p.query({profile,axes:selected}));
   for(const q of results){
    assert.equal(q.rows.length,m.rows.length);assert.equal(q.actualUsefulGod,'not-established');assert.equal(q.ranking,null);
    for(const x of q.rows){
     const c=m.rows.find(r=>r.signature===x.signature).cells.find(c=>c.profile===q.profile);
     const support=selected.map(a=>new Set(c.stems.filter(s=>s.axes[a].state==='supports').map(s=>s.stem)));
     const joint=c.stems.filter(s=>support.every(a=>a.has(s.stem))).map(s=>s.stem);
     assert.deepEqual(x.joint,joint);
     const opposite=selected.map(a=>new Set(c.stems.filter(s=>s.axes[a].state==='opposes').map(s=>s.stem)));
     const conflict=c.stems.filter(s=>support.some(a=>a.has(s.stem))&&opposite.some(a=>a.has(s.stem))).map(s=>s.stem);
     assert.deepEqual(x.conflict,conflict);
     assert.deepEqual(x.jointPhysicallyPresent,c.stems.filter(s=>joint.includes(s.stem)&&(s.visible.some(y=>!y.dayReference)||s.hidden.length)).map(s=>s.stem));
     const indeterminate=c.stems.filter(s=>!opposite.some(a=>a.has(s.stem))&&!joint.includes(s.stem)&&!selected.some(a=>s.axes[a].state==='neutral')&&selected.some(a=>['withheld','not-directional'].includes(s.axes[a].state))).map(s=>s.stem);
     assert.deepEqual(x.unresolved,indeterminate);
     if(selected.includes('disease-remedy'))assert.equal(x.joint.length,0);
     if(selected.includes('mediation'))assert.equal(x.individual.find(s=>s.axis==='mediation').unresolved.length,10);
     if(x.disposition==='separate-axis-support-no-common-stem')assert.ok(support.every(s=>s.size>0)&&!joint.length&&!indeterminate.length);
     if(x.disposition==='withheld-or-nondirectional')assert.ok(indeterminate.length&&!joint.length);
     cells++;stemChecks+=c.stems.length;conflicts+=conflict.length;shared+=joint.length;noCommon+=x.disposition==='separate-axis-support-no-common-stem';unresolved+=indeterminate.length;
    }
   }
   for(const x of m.rows)modelChanges+=new Set(results.map(r=>JSON.stringify(r.rows.find(a=>a.signature===x.signature).joint))).size>1;
  }
 }
 assert.ok(conflicts&&shared&&noCommon&&unresolved&&modelChanges);
 console.log({birthInputs:births.length,cells,stemChecks,conflicts,shared,noCommon,unresolved,modelChanges});
});

test('a prepared birth basis cannot be changed by later input mutation; checked neutral prevents false joint support',()=>{
 const input={zone:'Asia/Seoul',dayRule:'midnight',birthDate:'1994-04-05',birthTime:'09:31'},m=prepare(input);
 const options={profile:'ordered-roots-base',axes:['thermal','disease-remedy']};const original=m.query(options);input.birthTime='';input.birthDate='2000-01-01';
 for(const axes of [[,'thermal'],['thermal',,],['thermal',,'structure']])assert.equal(m.query({...options,axes}).status,'withheld');
 assert.deepEqual(m.query(options),original);assert.equal(original.basis,'recorded-minute');
 for(const r of original.rows)for(const s of r.rows)if(s.states.includes('neutral'))assert.notEqual(s.state,'unresolved');
});
