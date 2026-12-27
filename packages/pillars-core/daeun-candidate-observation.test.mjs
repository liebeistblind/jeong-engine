import test from 'node:test';import assert from 'node:assert/strict';
import {daeunCandidateObservationPossibilities as exact,daeunObservationPossibilities as aggregate,natalClockCoverageFor,chart,civilClockAt} from './index.mjs';
import {currentDaeun} from './current-calendar-periods.mjs';
const birth={birthDate:'1994-04-05',zone:'Asia/Seoul',dayRule:'late-rat',birthTime:''};
const fixtures=[
 [birth,'forward'],[{...birth,birthLongitude:127.5},'reverse'],[{...birth,birthDate:'1994-03-18'},'forward'],
 [{...birth,birthDate:'2000-02-04',daeunSex:'male'},'birth-rule'],[{...birth,birthDate:'1988-10-30',zone:'America/St_Johns'},'forward'],
 [{...birth,birthDate:'2018-11-04',zone:'America/Sao_Paulo'},'reverse'],[{...birth,birthDate:'1988-02-18',daeunSex:'female'},'birth-rule'],
 [{...birth,birthDate:'2027-01-01'},'forward']
];
const at='2026-12-27T01:00:00.000Z',rank=xs=>[...new Set(xs)].sort();
const boundaryBirth={...birth,birthDate:'1994-03-18'},boundaryChart=chart({...boundaryBirth,birthTime:'10:10',daeunDirection:'forward'});
const boundary=currentDaeun(boundaryChart.daeun,boundaryChart.birthClock,Date.parse(at)).startUtc;assert.ok(boundary);
fixtures.push([boundaryBirth,'forward',boundary]);
test('one recorded minute retains whole natal identity and Daeun at same UTC occurrence, including term cuts and repeated labels',()=>{
 let occurrences=0,candidates=0,checkedWitnesses=0,multi=0;
 for(const [b,direction,obs=at] of fixtures){
  const v=exact(b,obs,direction),old=aggregate(b,obs,direction),natal=natalClockCoverageFor(b,{hourWindows:true});assert.equal(v.occurrences,old.occurrences);assert.equal(v.occurrences,natal.occurrences);occurrences+=v.occurrences;
  const groupKey=x=>[x.month,x.direction??direction,x.status,x.order,x.pillar].join('|');
  assert.deepEqual(rank(v.options.map(groupKey)),rank(old.options.map(groupKey)));
  const counts=new Map();for(const w of natal.hourWindows){const signature=['year','month','day','hour'].map(p=>w.pillars[p].pillar).join('|');counts.set(signature,(counts.get(signature)??0)+w.samples);}
  const actual=new Map();for(const w of v.options)actual.set(w.signature,(actual.get(w.signature)??0)+w.occurrences);
  assert.deepEqual([...actual.entries()].sort(),[...counts.entries()].sort());
  assert.equal(v.selectedBirthClock,null);assert.equal(v.countsAreProbabilities,false);assert.equal(v.continuousBirthSeconds,'unresolved');candidates+=actual.size;
  if(v.options.length>actual.size){multi++;const example=v.options.find(x=>v.options.filter(y=>y.signature===x.signature).length>1);console.log({boundaryObservation:obs,signature:example.signature,outcomes:v.options.filter(x=>x.signature===example.signature).map(x=>({pillar:x.pillar,order:x.order,occurrences:x.occurrences}))});}
  for(const row of v.options)for(const instant of new Set([row.firstUtc,row.lastUtc])){
   const civil=civilClockAt(Date.parse(instant),b.zone),time=civil.time.slice(0,5);
   let reading;
   for(const fold of ['', 'earlier','later']){
    try{const x=chart({...b,birthTime:time,fold,...(direction==='birth-rule'?{daeunSex:b.daeunSex}:{daeunDirection:direction})});if(x.birthClock?.utc===instant){reading=x;break}}catch{}
   }
   assert.ok(reading,instant+' exact local clock '+time);assert.equal(['year','month','day','hour'].map(p=>reading.pillars[p].pillar).join('|'),row.signature);
   const outcome=currentDaeun(reading.daeun,reading.birthClock,Date.parse(obs)),status=outcome.status==='current'?'active':outcome.status;
   assert.equal(status,row.status);assert.equal(outcome.pillar?.pillar??null,row.pillar);assert.equal(outcome.order??null,row.order);checkedWitnesses++;
  }
 }
 assert.ok(multi&&checkedWitnesses>100);console.log({occurrences,candidates,checkedWitnesses,chartsWithMultipleDaeun:multi});
});
