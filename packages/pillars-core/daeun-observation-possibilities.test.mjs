import assert from 'node:assert/strict';
import {test} from 'node:test';
import {daeunObservationPossibilities,timingAt} from './index.mjs';
const zone='Asia/Seoul';
const birth={birthDate:'1998-03-18',zone};
const trace=(b,date,direction='forward')=>daeunObservationPossibilities(b,timingAt({date,time:'12:00',zone:b.zone}).observationUtc,direction);
test('Unknown clock keeps two orders separate without assigning exact ages',()=>{
 const split=trace(birth,'2024-03-10');
 assert.equal(split.status,'multiple-modeled-outcomes');
 assert.equal(split.occurrences,1440);
 assert.deepEqual(split.options,[
  {month:'Eul Myo',status:'active',order:2,pillar:'Jeong Sa'},
  {month:'Eul Myo',status:'active',order:3,pillar:'Mu O'},
 ]);
 const stable=trace(birth,'2024-07-18');
 assert.equal(stable.status,'same-modeled-outcome');
 assert.deepEqual(stable.options,[{month:'Eul Myo',status:'active',order:3,pillar:'Mu O'}]);
 assert.deepEqual(trace({...birth,birthLongitude:0},'2024-07-18'),stable);
 assert.equal(trace({...birth,birthTime:'10:10'},'2024-07-18'),null);
});
test('The same Daeun pillar can belong to different orders and natal months',()=>{
 const r=trace({...birth,birthDate:'1996-03-05'},'2024-03-05');
 assert.deepEqual(r.options,[
  {month:'Sin Myo',status:'active',order:2,pillar:'Gye Sa'},
  {month:'Gyeong In',status:'active',order:3,pillar:'Gye Sa'},
 ]);
});
