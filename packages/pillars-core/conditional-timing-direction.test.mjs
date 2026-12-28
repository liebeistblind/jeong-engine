import test from 'node:test';import assert from 'node:assert/strict';
import {prepareConditionalTimingDirection as prepare} from './conditional-timing-direction.mjs';
import {resolveTimingPhysicalDomain} from './timing-physical-domain.mjs';
import {daeunStableRecordedMinuteIntervals,hiddenStemsFor} from './index.mjs';
import {prepareMultiAxisProfileSensitivity} from './multi-axis-profile-sensitivity.mjs';
const birth=(birthDate,birthTime='')=>({birthDate,birthTime,zone:'Asia/Seoul',dayRule:'late-rat'}),obs=(date,time='12:00')=>({date,time,zone:'Asia/Seoul'}),q=(level,slot,axis)=>({level,slot,axis});
const classify=ss=>ss.some(s=>['opposes','neutral','inactive','checked-absent'].includes(s))?'excluded':ss.every(s=>s==='supports')?'supported':'unresolved';
const key=r=>JSON.stringify([r.status,r.order??null,r.pillar??null]);
test('same exact natal candidate, fixed weighting profile and actual Daeun period evidence; no multiplied birth duration',()=>{
 let cases=0,compared=0,modeled=0,missing=0,inactive=0;
 for(const [b,o] of [[birth('1994-03-18'),obs('2025-02-04')],[birth('2024-07-05'),obs('2024-07-06')],[birth('1905-03-18'),obs('2025-07-06')]]){
  const direction='forward',p=prepare(b,o,{direction}),basis=resolveTimingPhysicalDomain(b,o,{direction});assert.equal(p.status,'prepared-conditional-timing-direction');
  const m=daeunStableRecordedMinuteIntervals(b,basis.observationUtc,direction),matrix=prepareMultiAxisProfileSensitivity(b).overview();
  const qs=[q('daeun','visible','structure'),q('daeun','intermediate','thermal'),q('ilun','visible','moisture')],result=p.query(qs);
  assert.equal(result.cellCount,matrix.rows.length*matrix.profiles.length);
  for(const r of result.cells){
   const a=m.rows.find(x=>x.signature===r.signature),samples=m.sampledOptions.filter(x=>x.signature===r.signature),model=matrix.rows.find(x=>x.signature===r.signature).cells.find(c=>c.profile===r.profile);
   assert.equal(r.variants.reduce((n,v)=>n+v.modeledBirthMs,0),a?.modeledMs??0);
   assert.equal(r.variants.reduce((n,v)=>n+v.sampledOccurrences,0),samples.reduce((n,v)=>n+v.occurrences,0));
   for(const v of r.variants){
    assert.equal(v.modeledBirthMs,a?.periods.find(x=>key(x)===key(v))?.modeledMs??0);
    assert.equal(v.sampledOccurrences,samples.filter(x=>key(x)===key(v)).reduce((n,x)=>n+x.occurrences,0));
    const states=qs.map(c=>{
     if(c.level==='daeun'&&['before-birth','before-first'].includes(v.status)){inactive++;return 'inactive';}
     if(c.level==='daeun'&&v.status!=='active'){missing++;return 'withheld';}
     const [stem,branch]=c.level==='daeun'?v.pillar.split(' '):[basis.observed[c.level].stem,basis.observed[c.level].branch];
     const s=c.slot==='visible'?stem:hiddenStemsFor(branch).find(h=>h.role===c.slot)?.stem;
     if(!s)return 'checked-absent';return model.stems.find(x=>x.stem===s).axes[c.axis].state;
    });
    assert.deepEqual(v.states,states);assert.equal(v.result,classify(states));compared++;
   }
   assert.ok(r.joint.modeledBirthMs<=Math.min(...r.individual.map(x=>x.modeledBirthMs)));modeled+=r.joint.modeledBirthMs;
  }
  for(const profile of result.profiles){const rows=result.cells.filter(c=>c.profile===profile.profile);assert.equal(rows.flatMap(r=>r.variants).reduce((n,v)=>n+v.modeledBirthMs,0),m.coveredMs);assert.equal(profile.jointModeledBirthMs,rows.reduce((n,r)=>n+r.joint.modeledBirthMs,0));}
  cases++;
 }
 console.log({cases,compared,modeled,missing,inactive});assert.ok(compared>60&&inactive&&missing);
 assert.equal(prepare(birth('1994-03-18','10:10'),obs('2025-02-04'),{direction:'forward'}).status,'withheld');
});
test('positive retained evidence and weight sensitivity do not multiply or invent shared birth minutes',()=>{
 const a=prepare(birth('1994-03-18'),obs('2025-07-06'),{direction:'forward'}).query([q('daeun','visible','thermal'),q('ilun','visible','moisture')]);
 assert.deepEqual(a.profiles.map(p=>p.jointModeledBirthMs),[18000000,18000000,18000000]);
 assert.deepEqual(a.profiles.map(p=>p.jointSampledOccurrences),[300,300,300]);
 assert.ok(a.cells.some(c=>c.signature==='Gap Sul|Jeong Myo|Gye Myo|Im Ja'&&c.joint.modeledBirthMs>0));
 const b=prepare(birth('1994-12-18'),obs('2025-12-01'),{direction:'forward'}).query([q('daeun','principal','structure'),q('ilun','visible','structure')]);
 assert.deepEqual(b.profiles.map(p=>p.jointModeledBirthMs),[7200000,0,0]);
 assert.deepEqual(b.profiles.map(p=>p.jointSampledOccurrences),[120,0,0]);
 assert.ok(b.cells.some(c=>c.signature==='Gap Sul|Byeong Ja|Mu In|Mu O'&&c.profile==='ordered-roots-base'&&c.joint.modeledBirthMs>0));
});
