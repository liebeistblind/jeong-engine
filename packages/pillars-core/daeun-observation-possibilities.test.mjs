import assert from 'node:assert/strict';
import {test} from 'node:test';
import {chart,daeunObservationPossibilities,daeunPeriodAtAge,timingAt,utcOptions} from './index.mjs';
const zone='Asia/Seoul';
const birth={birthDate:'1998-03-18',zone};
const trace=(b,date,direction='forward')=>daeunObservationPossibilities(b,timingAt({date,time:'12:00',zone:b.zone}).observationUtc,direction);
const groupOnly=({windowLimits,...group})=>group;
test('Unknown clock keeps two orders separate without assigning exact ages',()=>{
 const split=trace(birth,'2024-03-10');
 assert.equal(split.status,'multiple-modeled-outcomes');
 assert.equal(split.occurrences,1440);
 assert.deepEqual(split.options.map(groupOnly),[
  {month:'Eul Myo',status:'active',order:2,pillar:'Jeong Sa'},
  {month:'Eul Myo',status:'active',order:3,pillar:'Mu O'},
 ]);
 const stable=trace(birth,'2024-07-18');
 assert.equal(stable.status,'same-modeled-outcome');
 assert.deepEqual(stable.options.map(groupOnly),[{month:'Eul Myo',status:'active',order:3,pillar:'Mu O'}]);
 assert.deepEqual(trace({...birth,birthLongitude:0},'2024-07-18'),stable);
 assert.equal(trace({...birth,birthTime:'10:10'},'2024-07-18'),null);
});
test('The same Daeun pillar can belong to different orders and natal months',()=>{
 const r=trace({...birth,birthDate:'1996-03-05'},'2024-03-05');
 assert.deepEqual(r.options.map(groupOnly),[
  {month:'Sin Myo',status:'active',order:2,pillar:'Gye Sa'},
  {month:'Gyeong In',status:'active',order:3,pillar:'Gye Sa'},
 ]);
});

const tuple=({month,status,order,pillar})=>[month,status,order??null,pillar??null].join('|');

function fromOrdinaryCharts(input,atUtc,direction){
 const at=Date.parse(atUtc),outcomes=new Set();
 let count=0;
 for(let step=0;step<1440;step++){
  const birthTime=[Math.floor(step/60),step%60].map(n=>String(n).padStart(2,'0')).join(':');
  const instants=utcOptions(input.birthDate,birthTime,input.zone);
  for(const [i,utc] of instants.entries()){
   const fold=instants.length===2?(i?'later':'earlier'):'';
   const reading=chart({...input,birthTime,fold,daeunDirection:direction});
   const age=(at-utc)/(365.2425*86400000);
   const choice=age<0?{status:'before-birth'}:daeunPeriodAtAge(reading.daeun,age);
   outcomes.add(tuple({month:reading.daeun.monthPillar,status:choice.status,order:choice.order,pillar:choice.pillar?.pillar}));
   count++;
  }
 }
 return {outcomes,count};
}
for(const [label,birthDate,place,date,direction,expectedMinutes,states] of [
 ['a repeated hour', '2024-11-03','America/New_York','2033-08-29','reverse',1500,['before-first','active']],
 ['a skipped hour','2024-03-10','America/New_York','2038-04-01','forward',1380,['active']],
 ['an observation on the birth date','1998-03-18','Asia/Seoul','1998-03-18','forward',1440,['before-birth','before-first']],
 ['the end of calendar coverage','1940-03-18','Asia/Seoul','2060-07-18','reverse',1440,['after-coverage']],
 ['the lower calendrical edge','1901-01-05','Asia/Seoul','1905-03-04','reverse',1440,['before-first']],
 ['a solar-month cutover','1996-03-05','Asia/Seoul','2024-03-05','forward',1440,['active']],
]){
 test('Attainable Daeun matches ordinary timed charts through '+label,()=>{
  const b={birthDate,zone:place},at=timingAt({date,time:'12:00',zone:place}).observationUtc;
  const actual=daeunObservationPossibilities(b,at,direction),expected=fromOrdinaryCharts(b,at,direction);
  assert.equal(expected.count,expectedMinutes);
  assert.equal(actual.occurrences,expected.count);
  assert.deepEqual(new Set(actual.options.map(tuple)),expected.outcomes);
  assert.deepEqual([...new Set(actual.options.map(x=>x.status))],states);
 });
}
test('A direction and a resolved UTC observation are explicit inputs',()=>{
 const at=timingAt({date:'2024-03-10',time:'12:00',zone}).observationUtc;
 assert.throws(()=>daeunObservationPossibilities(birth,at,''),/Choose one Daeun direction/);
 assert.throws(()=>daeunObservationPossibilities(birth,'2024-03-10','forward'),/exact UTC observation/);
 assert.throws(()=>daeunObservationPossibilities({...birth,birthLongitude:181},at,'forward'),/Longitude must be between/);
});
