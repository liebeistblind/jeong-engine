import test from 'node:test';
import assert from 'node:assert/strict';
import {projectDirectionReasoningBundle as project,validateDirectionClaim as check} from './direction-reasoning-bundle.mjs';
import {prepareMultiStemDirection as prepare} from './multi-stem-direction.mjs';
const birth={birthDate:'1994-03-18',birthTime:'',zone:'Asia/Seoul',dayRule:'late-rat'};
test('each structured statement must cite the same candidate/profile and exact condition witness',()=>{
 const model=prepare(birth),qs=[{stem:'Gap',axis:'thermal'},{stem:'Gye',axis:'structure'},{stem:'Im',axis:'mediation'}],raw=model.query(qs),bundle=project(raw);
 assert.equal(bundle.status,'checked-direction-reasoning-projection');assert.equal(bundle.cells.length,raw.rows.length);assert.equal(bundle.witnesses.length,raw.rows.length*qs.length);assert.equal(bundle.actualUsefulGod,'not-established');
 const serialized=JSON.stringify(bundle);assert.ok(!serialized.includes(birth.birthDate)&&!serialized.includes(birth.zone));
 let checked=0,rejected=0;
 for(const cell of bundle.cells){const claim={kind:'joint',cell:cell.id,state:cell.status,witnessIds:cell.witnessIds};assert.equal(check(bundle,claim).status,'accepted');checked++;
  assert.equal(check(bundle,{...claim,witnessIds:claim.witnessIds.slice(1)}).status,'rejected');rejected++;
  const other=bundle.cells.find(c=>c.id!==cell.id);assert.equal(check(bundle,{...claim,witnessIds:[other.witnessIds[0],...claim.witnessIds.slice(1)]}).status,'rejected');rejected++;
  assert.equal(check(bundle,{...claim,state:cell.status==='supported'?'excluded':'supported'}).status,'rejected');rejected++;
  assert.equal(check(bundle,{...claim,conclusion:'This is a real useful god.'}).status,'rejected');rejected++;
  for(const id of cell.witnessIds){const w=bundle.witnesses.find(x=>x.id===id);const axis={kind:'axis',cell:cell.id,condition:w.condition,state:w.state,witnessIds:[id]};assert.equal(check(bundle,axis).status,'accepted');checked++;
   assert.equal(check(bundle,{...axis,witnessIds:[other.witnessIds[0]]}).status,'rejected');rejected++;
   assert.equal(check(bundle,{...axis,state:w.state==='supports'?'opposes':'supports'}).status,'rejected');rejected++;
   if(w.axis==='mediation')assert.equal(w.state,'withheld');
  }
 }
 const inconsistent=structuredClone(raw);inconsistent.rows[0].evidence[2].state='supports';inconsistent.rows[0].evidence[2].evidence.state='supports';assert.equal(project(inconsistent).reason,'unverified-axis-not-withheld');
 console.log({checked,rejected,cells:bundle.cells.length,witnesses:bundle.witnesses.length});
});
