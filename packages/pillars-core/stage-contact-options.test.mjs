import test from 'node:test';
import assert from 'node:assert/strict';
import {chart,natalClockCoverageFor,natalRecordedMinuteDomainFor} from './index.mjs';
import {natalInteractionsForChart} from './natal-interactions.mjs';
import {prepareStageContactOptions} from './stage-contact-options.mjs';
const positions=['year','month','day','hour'];
const rules=['stem-combination','stem-clash','six-clash'];
const stageConditions=[{kind:'strength',oneOf:['sin-yak','so-yak','so-gang','jung-gang','sin-wang']}],afterConditions=[{kind:'strength-direction',oneOf:['increase','decrease','unchanged']}];
test('actual contact option coverage retains complete possible charts and protects the Day Stem',()=>{
 let total=0,partial=0,absences=0;
 for(const birthDate of ['1994-03-18','1994-03-23','1994-03-24','2003-03-18','2024-06-18'])for(const birthTime of ['02:10','10:10','18:10',null]){
  const input={birthDate,...birthTime?{birthTime}:{},zone:'Asia/Seoul'};
  const m=prepareStageContactOptions(input);assert.equal(m.status,'prepared-stage-contact-options');
  const cs=birthTime?[chart(input).pillars]:natalClockCoverageFor(input,{hourWindows:true}).charts;
  const observed=new Map();
  for(const p of cs){for(const e of natalInteractionsForChart(p).events.filter(e=>rules.includes(e.id))){
   const parts=e.participants.map(z=>z.position),k=e.id+'/'+parts.join('/');
   if(!observed.has(k))observed.set(k,0);observed.set(k,observed.get(k)+1);
  }}
  assert.equal(m.candidateCount,cs.length);
  const options=m.overview();assert.deepEqual(options.map(x=>x.key).sort(),[...observed.keys()].sort());
  if(!options.length)absences++;
  for(const x of options){total++;assert.equal(x.detectedChartCount,observed.get(x.key));assert.equal(x.coverage,x.detectedChartCount===cs.length?'all-candidates':'some-candidates');if(x.coverage==='some-candidates')partial++;
   assert.ok(x.omissions.length&&x.omissions.every(os=>os.every(p=>x.participants.includes(p))));if(x.rule!=='six-clash')assert.ok(x.omissions.every(os=>!os.includes('day')));
   const r=m.query({key:x.key,omitted:x.omissions[0],stageConditions,afterConditions});
   assert.equal(r.status,'compared-stage-contact-evidence');assert.equal(r.candidateCount,cs.length);
   const expectedSignatures=cs.map(p=>positions.map(k=>p[k].pillar).join('|')).sort();assert.deepEqual([...new Set(r.rows.map(z=>z.signature))].sort(),expectedSignatures);
   assert.equal(new Set(r.rows.filter(z=>z.contactState==='supported').map(z=>z.chart)).size,x.detectedChartCount);
  }
  assert.equal(m.query({key:'invented',omitted:['hour'],stageConditions,afterConditions}).status,'withheld');
  if(options.length){options[0].rule='forged';assert.notEqual(m.overview()[0].rule,'forged');}
 }
 assert.ok(total>0&&partial>0&&absences>0);console.log({total,partial,absences});
});
test('unsafe or boundary-unresolved chart cannot offer an arbitrary contact option',()=>{
 assert.equal(prepareStageContactOptions({birthDate:'1994-04-05',birthTime:'09:31',zone:'Asia/Seoul'}).status,'withheld');
 assert.equal(prepareStageContactOptions({birthDate:'invalid'}).status,'withheld');
});

test('explicit minute-specific option roster retains only actual contacts on the real split charts',()=>{
 const input={birthDate:'1994-04-05',birthTime:'09:31',zone:'Asia/Seoul',dayRule:'midnight',birthLongitude:127.24583333333334};
 const domain=natalRecordedMinuteDomainFor(input),m=prepareStageContactOptions(input,{basis:'recorded-minute'});assert.equal(domain.status,'checked-recorded-minute-domain');assert.equal(domain.rows.length,3);assert.equal(m.status,'prepared-stage-contact-options');assert.equal(m.candidateCount,3);
 const actual=new Map();
 for(const row of domain.rows)for(const e of natalInteractionsForChart(row.pillars).events.filter(e=>rules.includes(e.id))){
  const key=e.id+'/'+e.participants.map(p=>p.position).join('/');if(!actual.has(key))actual.set(key,new Set());actual.get(key).add(row.signature);
 }
 const roster=m.overview();assert.deepEqual(roster.map(x=>x.key).sort(),[...actual.keys()].sort());assert.ok(roster.some(x=>x.coverage==='some-candidates'));
 for(const x of roster){assert.equal(x.detectedChartCount,actual.get(x.key).size);const r=m.query({key:x.key,omitted:x.omissions[0],stageConditions,afterConditions});assert.equal(r.status,'compared-stage-contact-evidence');assert.deepEqual([...new Set(r.rows.filter(c=>c.contactState==='supported').map(c=>c.signature))].sort(),[...actual.get(x.key)].sort());}
 assert.equal(prepareStageContactOptions(input).status,'withheld');
 assert.equal(prepareStageContactOptions({...input,birthTime:''},{basis:'recorded-minute'}).status,'withheld');
 console.log({splitContactOptions:roster.length,conditional:roster.filter(x=>x.coverage==='some-candidates').length});
});
