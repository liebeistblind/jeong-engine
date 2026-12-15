import test from 'node:test';
import assert from 'node:assert/strict';
import {chart,tenGodFor,hiddenStemsFor} from './index.mjs';
import {comparePersonalTimingObservations as compare} from './timing-analysis.mjs';
import {natalInteractionRulesFor} from './natal-interactions.mjs';

const births=[
 {birthDate:'1994-03-18',birthTime:'10:10',zone:'Asia/Seoul'},
 {birthDate:'1994-03-19',birthTime:'10:10',zone:'Asia/Seoul'},
 {birthDate:'1988-06-04',birthTime:'14:40',zone:'Asia/Seoul',dayRule:'late-rat'},
 {birthDate:'1992-11-09',birthTime:'23:10',zone:'Asia/Seoul',dayRule:'late-rat'},
 {birthDate:'1984-08-29',birthTime:'09:10',zone:'America/New_York'},
 {birthDate:'2000-02-28',birthTime:'18:25',zone:'America/Sao_Paulo'},
 {birthDate:'2003-04-01',birthTime:'16:05',zone:'UTC'},
 {birthDate:'1982-01-12',birthTime:'11:05',zone:'Asia/Seoul'},
];
const windows=[
 [{date:'2024-02-04',time:'17:26',zone:'Asia/Seoul'},{date:'2024-02-04',time:'17:28',zone:'Asia/Seoul'}],
 [{date:'2024-07-03',zone:'Asia/Seoul'},{date:'2024-07-07',zone:'Asia/Seoul'}],
 [{date:'2024-11-03',time:'01:30',zone:'America/New_York',fold:'earlier'},{date:'2024-11-03',time:'01:30',zone:'America/New_York',fold:'later'}],
 [{date:'2018-11-03',time:'23:45',zone:'America/Sao_Paulo'},{date:'2018-11-04',time:'01:30',zone:'America/Sao_Paulo'}],
];
const levels=['daeun','seun','wolun','ilun'];
const allDirections=['','forward','reverse'];

test('Ninety-six two-clock readings preserve independently checked natal signs and exact roles',()=>{
 let checked=0;
 for(const birth of births)for(const [first,second] of windows)for(const direction of allDirections){
  const natal=chart(birth),dayStem=natal.pillars.day.stem;
  const result=compare(birth,first,second,{direction});
  const pairs=[['before','beforePillar'],['after','afterPillar']];
  for(const level of levels){
   const horizon=result.layers[level];
   for(const [side,pillarKey] of pairs){
    const pillar=horizon[pillarKey];
    if(!pillar)continue;
    const [expectedStem,expectedBranch]=pillar.split(' ');
    const principal=hiddenStemsFor(expectedBranch).find(row=>row.role==='principal')?.stem;
    for(const [slot,stem] of [['visible',expectedStem],['principal',principal]]){
     if(!stem)continue;
     const piece=horizon.slots[slot][side];
     assert.equal(piece.dayStem,dayStem);
     assert.equal(piece.observedStem,stem);
     assert.equal(piece.roleId,tenGodFor(dayStem,stem).id);
    }
   }
  }
  for(const group of result.structural.groups){
   const {position,axis,natal:sign,id}=group;
   assert.equal(sign,natal.pillars[position][axis]);
   for(const [side,pillarKey] of pairs)for(const row of group[side]){
    const [stem,branch]=result.layers[row.level][pillarKey].split(' ');
    assert.equal(row.observed,axis==='stem'?stem:branch);
    assert.ok(natalInteractionRulesFor(axis,sign,row.observed).some(x=>x.id===id&&x.category==='structural-relation'));
   }
   for(const [level,row] of Object.entries(group.byLevel)){
    if(row.status==='only-before')assert.equal(result.structural.coverage.after.withheld.includes(level),false);
    if(row.status==='only-after')assert.equal(result.structural.coverage.before.withheld.includes(level),false);
   }
  }
  for(const row of result.cutovers.groups){
   const time=Date.parse(row.utc);
   assert.ok(time>Date.parse(result.before.utc)&&time<=Date.parse(result.after.utc));
   assert.equal(new Set(row.events.map(x=>x.level)).size,row.events.length);
  }
  if(!direction)assert.ok(!result.themes.some(x=>x.status==='only-before'||x.status==='only-after'));
  checked++;
 }
 assert.equal(checked,96);
});


test('Changing a reference decade does not change the two observed readings',()=>{
 const birth=births[0];
 const [first,second]=windows[1];
 const motion={direction:'forward'};
 const observed=compare(birth,first,second,motion);
 assert.equal(observed.layers.daeun.periodStatus,'same-signs');
 assert.deepEqual(compare(birth,first,second,{...motion,order:1}),observed);
 assert.deepEqual(compare(birth,first,second,{...motion,order:10}),observed);
});
