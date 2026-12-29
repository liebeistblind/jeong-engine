import test from 'node:test';import assert from 'node:assert/strict';
import {natalRecordedMinuteDomainFor} from './index.mjs';
import {natalInteractionsForChart} from './natal-interactions.mjs';
import {prepareStageContactEvidence} from './stage-contact-joint.mjs';
import {prepareRecordedMinuteStageContactEvidence,readRecordedMinuteStageContactProfile,readRecordedMinuteStageContactCell} from './recorded-minute-stage-contact.mjs';
import {TWELVE_STAGE_TERMS} from './twelve-stages.mjs';
const pos=['year','month','day','hour'],rules=['stem-combination','stem-clash','six-clash'];
const key=e=>e.id+'/'+e.participants.map(p=>p.position).join('/'),roster=row=>natalInteractionsForChart(row.pillars).events.filter(e=>rules.includes(e.id));
const cases=[
 {birthDate:'1994-04-05',birthTime:'09:31',zone:'Asia/Seoul',dayRule:'midnight'},
 {birthDate:'1994-04-05',birthTime:'09:31',zone:'Asia/Seoul',dayRule:'midnight',birthLongitude:127.24583333333334},
 {birthDate:'1994-03-18',birthTime:'01:00',zone:'Asia/Seoul',dayRule:'midnight',birthLongitude:134.99583333333334},
 {birthDate:'1994-03-23',birthTime:'02:10',zone:'Asia/Seoul',dayRule:'midnight'},
 {birthDate:'1994-03-18',birthTime:'23:00',zone:'Asia/Seoul',dayRule:'late-rat',birthLongitude:134.99583333333334}
];
test('joint stage and actual-contact support durations stay bound to every exact natal segment',()=>{
 let scenarios=0,partial=0,profiles=0,boundary=0,canonicalCellChecks=0;
 for(const birth of cases){
  const d=natalRecordedMinuteDomainFor(birth);assert.equal(d.status,'checked-recorded-minute-domain');
  const m=prepareRecordedMinuteStageContactEvidence(birth);assert.equal(m.status,'prepared-recorded-minute-stage-contact',JSON.stringify(m));
  assert.equal(m.candidateCount,new Set(d.rows.map(x=>x.signature)).size);
  if(d.rows.length>1){boundary++;assert.equal(prepareStageContactEvidence(birth).status,'withheld');}
  const contacts=[...new Map(d.rows.flatMap(r=>roster(r).map(e=>[key(e),e]))).values()];
  for(const e of contacts){
   const participants=e.participants.map(p=>p.position),omission=participants.filter(p=>e.kind==='branch'||p!=='day').slice(0,1);if(!omission.length)continue;
   const q={physicalContacts:[{rule:e.id,participants,omitted:omission}],stageConditions:[{kind:'stage',position:'day',oneOf:TWELVE_STAGE_TERMS.map(t=>t.id)}],afterConditions:[{kind:'strength-direction',oneOf:['increase','decrease','unchanged']}]};
   const r=m.query(q);assert.equal(r.status,'checked-recorded-minute-stage-contact',JSON.stringify({birth,q,r}));assert.equal(r.coverage.profiles.length,6);
   const expected=d.rows.reduce((n,row)=>n+(roster(row).some(x=>key(x)===key(e))?row.elapsedMs:0),0);
   if(expected>0&&expected<60000)partial++;
   for(const p of r.coverage.profiles){assert.equal(p.totals.supported,expected);assert.equal(p.totals.excluded,60000-expected);assert.equal(p.totals.unresolved,0);assert.equal(p.fullSupport,expected===60000);
    const checked=readRecordedMinuteStageContactProfile(r,{stageProfile:p.stageProfile,strengthProfile:p.strengthProfile});assert.equal(checked.status,'checked-recorded-minute-stage-contact-profile');assert.deepEqual(checked.totals,p.totals);
    assert.equal(readRecordedMinuteStageContactProfile(structuredClone(r),{stageProfile:p.stageProfile,strengthProfile:p.strengthProfile}).status,'withheld');
    for(const sig of [...new Set(d.rows.map(x=>x.signature))]){
     const matching=d.rows.filter(x=>x.signature===sig);const present=roster(matching[0]).some(x=>key(x)===key(e)),state=present?'supported':'excluded';
     const request={signature:sig,stageProfile:p.stageProfile,strengthProfile:p.strengthProfile,state};const cell=readRecordedMinuteStageContactCell(r,request);assert.equal(cell.status,'checked-recorded-minute-stage-contact-cell');
     assert.equal(cell.elapsedMs,matching.reduce((n,x)=>n+x.elapsedMs,0));assert.deepEqual(cell.intervals.map(x=>[x.startUtc,x.endExclusiveUtc]),matching.map(x=>[x.startUtc,x.endExclusiveUtc]));
     assert.equal(Boolean(cell.contactSource),present);if(present)assert.ok(cell.contactSource.omittedIds.length);
     assert.equal(readRecordedMinuteStageContactCell(r,{...request,state:state==='supported'?'excluded':'supported'}).status,'withheld');
     assert.equal(readRecordedMinuteStageContactCell(structuredClone(r),request).status,'withheld');
     if(cell.stageEvidence.length)cell.stageEvidence[0].value='forged';assert.notEqual(readRecordedMinuteStageContactCell(r,request).stageEvidence[0].value,'forged');canonicalCellChecks++;
    }profiles++;
   }
   const sel=r.coverage.profiles[0],request={stageProfile:sel.stageProfile,strengthProfile:sel.strengthProfile};sel.totals.supported=12345;assert.equal(readRecordedMinuteStageContactProfile(r,request).totals.supported,expected);scenarios++;
  }
 }
 assert.ok(scenarios>0&&partial>0&&boundary>=3);console.log({scenarios,partial,profiles,boundary,canonicalCellChecks});
});
test('unknown, invalid and ambiguous repeated birth clock cannot supply a precise-minute profile',()=>{
 for(const i of [{birthDate:'1994-04-05',zone:'Asia/Seoul'},{birthDate:'2024-11-03',birthTime:'01:30',zone:'America/New_York'},{birthDate:'invalid',birthTime:'02:10'}])assert.equal(prepareRecordedMinuteStageContactEvidence(i).status,'withheld');
});
