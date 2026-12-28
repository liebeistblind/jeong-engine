import test from 'node:test';import assert from 'node:assert/strict';
import {prepareBookingDirectionMatrix as prepare} from './booking-direction-matrix.mjs';
import {reviewCandidateDates} from './date-review.mjs';
import {daeunSampledOccupiedPaths,hiddenStemsFor} from './index.mjs';
import {prepareMultiAxisProfileSensitivity} from './multi-axis-profile-sensitivity.mjs';
const b={birthDate:'1994-03-18',birthTime:'',zone:'Asia/Seoul',dayRule:'midnight',daeunDirection:'forward'},levels=['daeun','seun','wolun','ilun'];
const repeated={start:'2010-11-07',end:'2010-11-07',zone:'America/St_Johns',time:'00:00',windowEnd:'00:05',minimumMinutes:10},seoul={start:'2025-07-06',end:'2025-07-06',zone:'Asia/Seoul',time:'10:00',windowEnd:'14:00'};
const q=[{level:'daeun',slot:'visible',axis:'thermal'},{level:'ilun',slot:'visible',axis:'moisture'}],other=[{level:'seun',slot:'principal',axis:'structure'},{level:'wolun',slot:'carryover',axis:'thermal'}];
const classify=ss=>ss.some(s=>['opposes','neutral','inactive','checked-absent'].includes(s))?'excluded':ss.every(s=>s==='supports')?'supported':'unresolved';
function bruteDurations(slices,which){
 const accepted=which.map(s=>s==='supported'),possible=which.map(s=>s!=='excluded');
 const f=mask=>{let sum=0,best=0;for(const [i,s] of slices.entries()){if(!mask[i])continue;sum+=s.elapsedMs;let run=0;for(let j=i;j<slices.length&&mask[j];j++)run+=slices[j].elapsedMs;best=Math.max(best,run);}return [sum,best];};
 const lo=f(accepted),hi=f(possible);return {lowerMs:lo[0],upperMs:hi[0],longestLowerMs:lo[1],longestUpperMs:hi[1]};
}
function actualCheck(chartModel,review,result,window,qs){
 assert.equal(result.status,'compared-fixed-booking-direction');const paths=daeunSampledOccupiedPaths(b,window.startUtc,window.endExclusiveUtc,'forward');
 assert.equal(result.elapsedMs,window.elapsedMs);assert.equal(result.rows.length,paths.rows.length*chartModel.profiles.length);assert.equal(result.sampledOccurrences,paths.occurrences);
 let count=0;
 for(const r of result.rows){
  const path=paths.rows[Number(r.path)-1],cell=chartModel.rows.find(x=>x.signature===r.signature).cells.find(x=>x.profile===r.profile);assert.equal(path.signature,r.signature);assert.equal(path.occurrences,r.occurrences);
  let cursor=Date.parse(window.startUtc);
  for(const s of r.slices){
   const start=Date.parse(s.startUtc),end=Date.parse(s.endExclusiveUtc);
   assert.equal(start,cursor);assert.equal(end-start,s.elapsedMs);cursor=end;
   const d=path.spans.find(x=>Date.parse(x.startUtc)<=start&&Date.parse(x.endExclusiveUtc)>=end),w=window.slices.find(x=>Date.parse(x.startUtc)<=start&&Date.parse(x.endExclusiveUtc)>=end);
   assert.ok(d&&w);assert.equal(s.daeunStatus,d.status);
   const original=review.rootExposureEvidence.records[w.recordRef].periodRefs;
   const states=qs.map((q,j)=>{
    const period=review.balanceEvidence.periods[original[levels.indexOf(q.level)]],pillar=q.level==='daeun'?(d.status==='active'?d.pillar:null):['at-observation','anchor-withheld'].includes(period.status)?period.pillar:null;
    const stem=pillar?(q.slot==='visible'?pillar.split(' ')[0]:hiddenStemsFor(pillar.split(' ')[1]).find(x=>x.role===q.slot)?.stem??null):null;
    const coverage=!pillar?['before-birth','before-first'].includes(d.status)&&q.level==='daeun'?'inactive':'withheld':stem?'checked':'checked-absent';
    const state=coverage==='checked'?cell.stems.find(x=>x.stem===stem).axes[q.axis].state:coverage,e=s.evidence[j];
    assert.deepEqual([e.pillar,e.stem,e.coverage,e.state],[pillar,stem,coverage,state]);count++;return state;
   });
   assert.equal(s.state,classify(states));
  }
  assert.equal(cursor,Date.parse(window.endExclusiveUtc));assert.deepEqual(r.joint,bruteDurations(r.slices,r.slices.map(s=>s.state)));
  for(const [i,z] of r.individual.entries())assert.deepEqual({...z,condition:undefined},{...bruteDurations(r.slices,r.slices.map(s=>classify([s.evidence[i].state]))),condition:undefined});
 }
 for(const profile of result.profiles){const rows=result.rows.filter(r=>r.profile===profile.profile);assert.equal(rows.reduce((n,r)=>n+r.occurrences,0),result.sampledOccurrences);assert.equal(profile.minLowerMs,Math.min(...rows.map(x=>x.joint.lowerMs)));assert.equal(profile.maxUpperMs,Math.max(...rows.map(x=>x.joint.upperMs)));assert.equal(profile.minLongestLowerMs,Math.min(...rows.map(x=>x.joint.longestLowerMs)));assert.equal(profile.maxLongestUpperMs,Math.max(...rows.map(x=>x.joint.longestUpperMs)));assert.ok(profile.maxUpperMs<=result.elapsedMs);}
 return count;
}
test('actual repeated booking alternatives preserve independent elapsed durations and fixed chart/profile paths',()=>{
 const cm=prepareMultiAxisProfileSensitivity(b).overview();let count=0;
 const mr=prepare(b,repeated),review=reviewCandidateDates(b,repeated);assert.equal(mr.status,'prepared-booking-direction-matrix');
 const r=mr.query(0,q);assert.equal(r.status,'conditional-clocks');assert.equal(r.selectedClock,null);assert.equal(r.rankingAltered,false);
 assert.deepEqual(r.alternatives.map(a=>[a.id,a.elapsedMs,a.durationCheck.status]),[['earlier-fixed',3900000,'meets-minimum'],['later-fixed',300000,'below-minimum']]);
 for(const a of r.alternatives){const w=review.rows[0].rootExposureWindow.alternatives.find(x=>x.id===a.id).window;count+=actualCheck(cm,review,a.window,w,q);}
 const ms=prepare(b,seoul),rs=reviewCandidateDates(b,seoul);for(const qs of [q,other])count+=actualCheck(cm,rs,ms.query(0,qs),rs.rows[0].rootExposureWindow,qs);
 assert.equal(mr.query(0,[q[0],q[0]]).status,'withheld');assert.equal(prepare({...b,birthTime:'10:10'},seoul).status,'withheld');
 console.log({actualPhysicalConditionChecks:count});assert.ok(count>100);
});
