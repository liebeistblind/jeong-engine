import {test} from 'node:test';
import assert from 'node:assert/strict';
import {compareDaeunDirectionsAtObservation,daeunObservationPossibilities} from './index.mjs';

test('Two directions are matched by the same unknown-time solar anchor, never a Cartesian product',()=>{
 const b={birthDate:'2027-02-04',zone:'Asia/Seoul'},at='2049-07-04T03:00:00.000Z';
 const result=compareDaeunDirectionsAtObservation(b,at);
 assert.equal(result.status,'multiple-modeled-outcomes');
 assert.deepEqual(result.options.map(r=>[r.month,r.forward.order,r.reverse.order]),[['Sin Chuk',3,2],['Im In',2,3]]);
 assert.equal(result.options.some(r=>r.forward.order===r.reverse.order),false);
 for(const dir of ['forward','reverse']){
  const single=daeunObservationPossibilities(b,at,dir);
  assert.deepEqual(new Set(result.options.map(r=>[r.month,r[dir].order,r[dir].pillar].join('/'))),
   new Set(single.options.map(r=>[r.month,r.order,r.pillar].join('/'))));
 }
 assert.equal(compareDaeunDirectionsAtObservation({...b,birthTime:'12:00'},at),null);
});

test('Unknown Daeun clocks can agree about both directions without confirming a birth instant',()=>{
 const result=compareDaeunDirectionsAtObservation({birthDate:'1998-03-18',zone:'Asia/Seoul'},'2024-07-18T03:00:00.000Z');
 assert.equal(result.status,'same-modeled-outcome');
 assert.deepEqual(result.options,[{month:'Eul Myo',forward:{status:'active',order:3,pillar:'Mu O'},
  reverse:{status:'active',order:3,pillar:'Im Ja'}}]);
 assert.ok(!('birthTime' in result.options[0]));
});
