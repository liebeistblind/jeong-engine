import test from 'node:test';import assert from 'node:assert/strict';
import {prepareBookingMediationDirection as prepare} from './booking-mediation-direction.mjs';
import {prepareBookingDirectionMatrix as direction} from './booking-direction-matrix.mjs';
import {natalClockCoverageFor,daeunSampledOccupiedPaths,hiddenStemsFor} from './index.mjs';
import {reviewCandidateDates} from './date-review.mjs';
import {prepareMultiAxisProfileSensitivity} from './multi-axis-profile-sensitivity.mjs';
const b={birthDate:'1994-03-18',birthTime:'',zone:'Asia/Seoul',dayRule:'midnight',daeunDirection:'forward'},positions=['year','month','day','hour'],levels=['daeun','seun','wolun','ilun'];
const phases=['Wood','Fire','Earth','Metal','Water'],stems='Gap Eul Byeong Jeong Mu Gi Gyeong Sin Im Gye'.split(' '),phase=s=>phases[Math.floor(stems.indexOf(s)/2)],sig=c=>positions.map(x=>c[x].pillar).join('|');
const repeated={start:'2010-11-07',end:'2010-11-07',zone:'America/St_Johns',time:'00:00',windowEnd:'00:05',minimumMinutes:10},seoul={start:'2025-07-06',end:'2025-07-06',zone:'Asia/Seoul',time:'10:00',windowEnd:'14:00'};
const q=(from,level,slot,axis,natalScope='all',distinctNatalPillars=true)=>({from,to:phases[(phases.indexOf(from)+2)%5],level,slot,axis,natalScope,distinctNatalPillars});
const queries=[[q('Wood','ilun','visible','moisture'),q('Water','daeun','visible','thermal')],[q('Fire','seun','principal','structure','hidden'),q('Earth','wolun','carryover','thermal','visible')],[q('Wood','ilun','visible','moisture'),q('Metal','ilun','visible','moisture')]];
const join=xs=>xs.includes('excluded')?'excluded':xs.every(s=>s==='supported')?'supported':'unresolved';
function duration(slices,states){
 const f=mask=>{let total=0,best=0;for(let i=0;i<slices.length;i++){if(!mask[i])continue;total+=slices[i].elapsedMs;let run=0;for(let j=i;j<slices.length&&mask[j];j++)run+=slices[j].elapsedMs;best=Math.max(best,run);}return [total,best];};
 const [lowerMs,longestLowerMs]=f(states.map(s=>s==='supported')),[upperMs,longestUpperMs]=f(states.map(s=>s!=='excluded'));return {lowerMs,upperMs,longestLowerMs,longestUpperMs};
}
function native(c,scope){return positions.flatMap(k=>[{id:k+'/stem',position:k,kind:'visible',phase:phase(c[k].stem)},...hiddenStemsFor(c[k].branch).map(h=>({id:k+'/hidden/'+h.role,position:k,kind:'hidden',phase:phase(h.stem)}))]).filter(w=>scope==='all'||scope===w.kind);}
test('occupied timing bridges retain exact physical calendar and sampled path, no cross-clock or profile mixing',()=>{
 const charts=natalClockCoverageFor(b).charts,cm=prepareMultiAxisProfileSensitivity(b).overview();let count=0,positive=0,excluded=0,unresolved=0,triples=0,conflicts=0;
 function inspect(result,review,window,qs){
  assert.equal(result.status,'compared-fixed-booking-mediation');const paths=daeunSampledOccupiedPaths(b,window.startUtc,window.endExclusiveUtc,'forward');assert.equal(result.elapsedMs,window.elapsedMs);assert.equal(result.rows.length,paths.rows.length*cm.profiles.length);
  for(const r of result.rows){
   const path=paths.rows[Number(r.path)-1],c=charts.find(x=>sig(x)===r.signature),cell=cm.rows.find(x=>x.signature===r.signature).cells.find(x=>x.profile===r.profile);assert.equal(path.signature,r.signature);assert.equal(path.occurrences,r.occurrences);
   let cursor=Date.parse(window.startUtc);const all=[];
   for(const s of r.slices){
    const start=Date.parse(s.startUtc),end=Date.parse(s.endExclusiveUtc);assert.equal(start,cursor);assert.equal(end-start,s.elapsedMs);cursor=end;
    const d=path.spans.find(x=>Date.parse(x.startUtc)<=start&&Date.parse(x.endExclusiveUtc)>=end),w=window.slices.find(x=>Date.parse(x.startUtc)<=start&&Date.parse(x.endExclusiveUtc)>=end);assert.ok(d&&w);assert.equal(s.daeunStatus,d.status);
    const refs=review.rootExposureEvidence.records[w.recordRef].periodRefs;
    const states=qs.map((q,j)=>{
     const p=review.balanceEvidence.periods[refs[levels.indexOf(q.level)]],pillar=q.level==='daeun'?(d.status==='active'?d.pillar:null):['at-observation','anchor-withheld'].includes(p.status)?p.pillar:null;
     const stem=pillar?(q.slot==='visible'?pillar.split(' ')[0]:hiddenStemsFor(pillar.split(' ')[1]).find(x=>x.role===q.slot)?.stem??null):null;
     const coverage=!pillar?['before-birth','before-first'].includes(d.status)&&q.level==='daeun'?'inactive':'withheld':stem?'checked':'checked-absent',axis=coverage==='checked'?cell.stems.find(x=>x.stem===stem).axes[q.axis].state:coverage;
     const r=native(c,q.natalScope),m=phases[(phases.indexOf(q.from)+1)%5],pairs=r.filter(x=>x.phase===q.from).flatMap(x=>r.filter(y=>y.phase===q.to&&(!q.distinctNatalPillars||x.position!==y.position)).map(y=>[x.id,y.id]));
     const bridge=!pairs.length?'no-natal-restraining-pair':coverage==='withheld'?'incoming-unresolved':['inactive','checked-absent'].includes(coverage)?'incoming-absent':phase(stem)!==m?'different-incoming-phase':'incoming-bridge-witnessed';
     const state=['no-natal-restraining-pair','incoming-absent','different-incoming-phase'].includes(bridge)||['opposes','neutral','inactive','checked-absent'].includes(axis)?'excluded':bridge==='incoming-bridge-witnessed'&&axis==='supports'?'supported':'unresolved';
     const actual=s.conditions[j];assert.equal(actual.status,state);assert.equal(actual.directionState,axis);assert.deepEqual(actual.bridge.source,{level:q.level,slot:q.slot,pillar,stem,coverage});assert.equal(actual.bridge.state,bridge);assert.deepEqual(actual.bridge.pairs,pairs);assert.deepEqual(actual.bridge.triples,bridge==='incoming-bridge-witnessed'?pairs.map(([a,b])=>[a,q.level+'/'+q.slot,b]):[]);
     triples+=actual.bridge.triples.length;count++;if(state==='supported')positive++;else if(state==='excluded')excluded++;else unresolved++;return state;
    });all.push(states);assert.equal(s.status,join(states));
   }
   assert.equal(cursor,Date.parse(window.endExclusiveUtc));assert.deepEqual(r.joint,duration(r.slices,all.map(join)));
   for(const [i,x] of r.individual.entries()){const {condition,...v}=x;assert.deepEqual(condition,qs[i]);assert.deepEqual(v,duration(r.slices,all.map(s=>s[i])));}
   if(r.individual.every(x=>x.lowerMs>0)&&r.joint.upperMs===0)conflicts++;
  }
  for(const p of result.profiles){const rows=result.rows.filter(r=>r.profile===p.profile);assert.equal(p.minLowerMs,Math.min(...rows.map(r=>r.joint.lowerMs)));assert.equal(p.maxUpperMs,Math.max(...rows.map(r=>r.joint.upperMs)));assert.equal(p.minLongestLowerMs,Math.min(...rows.map(r=>r.joint.longestLowerMs)));assert.equal(p.maxLongestUpperMs,Math.max(...rows.map(r=>r.joint.longestUpperMs)));assert.ok(p.maxUpperMs<=result.elapsedMs);}
 }
 for(const options of [repeated,seoul]){
  const model=prepare(b,options),r=reviewCandidateDates(b,options),base=direction(b,options);assert.equal(model.status,'prepared-booking-mediation-direction');
  for(const qs of queries){const out=model.query(0,qs),raw=base.query(0,[...new Map(qs.map(q=>[q.level+'/'+q.slot+'/'+q.axis,{level:q.level,slot:q.slot,axis:q.axis}])).values()]);
   if(out.status==='conditional-clocks'){assert.equal(out.selectedClock,null);assert.equal(out.rankingAltered,false);assert.deepEqual(out.alternatives.map(a=>[a.id,a.elapsedMs,a.durationCheck]),raw.alternatives.map(a=>[a.id,a.elapsedMs,a.durationCheck]));for(const a of out.alternatives)inspect(a.window,r,r.rows[0].rootExposureWindow.alternatives.find(x=>x.id===a.id).window,qs);}
   else inspect(out,r,r.rows[0].rootExposureWindow,qs);
  }
  assert.equal(model.query(0,[queries[0][0],queries[0][0]]).status,'withheld');assert.equal(model.query(-1,queries[0]).status,'withheld');
 }
 assert.equal(prepare({...b,birthTime:'10:00'},seoul).status,'withheld');console.log({count,positive,excluded,unresolved,triples,conflicts});assert.ok(count>100&&positive>0&&excluded>0&&triples>0);
});
