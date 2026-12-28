import test from 'node:test';import assert from 'node:assert/strict';
import {prepareObservedTemporalBranchContext as prepare,prepareObservedTemporalBranchContextFromPhysicalDomain as from} from './temporal-branch-observation.mjs';
import {prepareTemporalBranchAllocation as direct} from './temporal-branch-allocation.mjs';
import {resolveTimingPhysicalDomain as physical} from './timing-physical-domain.mjs';
import {chart,natalClockCoverageFor,timingAt} from './index.mjs';
import {currentDaeun} from './current-calendar-periods.mjs';
const birth={birthDate:'1994-03-18',birthTime:'10:10',zone:'Asia/Seoul'},obs={date:'2026-12-27',time:'10:00',zone:'Asia/Seoul'};
const pos=['year','month','day','hour'];
const scope=['natal','cross','period','all'];
const signature=p=>pos.map(k=>p[k].pillar).join('|');
test('same physical domain, not selected reference decade; direct independent calendar calls and exact roster projections agree',()=>{
 let rows=0,events=0,queries=0,positive=0;
 for(const b of [birth,{...birth,birthDate:'1988-07-01',birthTime:'00:30'},{...birth,daeunSex:'female'},{...birth,birthDate:'2000-01-01',zone:'Asia/Tokyo'}])for(const o of [obs,{date:'2024-11-03',time:'01:30',zone:'America/New_York',fold:'earlier'},{date:'2024-11-03',time:'01:30',zone:'America/New_York',fold:'later'}])for(const direction of ['forward','reverse']){
  const basis=physical(b,o,{direction,order:1}),v=from(basis),w=prepare(b,o,{direction,order:10});
  if(v.status==='withheld'){assert.equal(w.reason,v.reason);continue;}
  const c=chart({...b,daeunDirection:direction}),at=timingAt({...o,dayRule:c.dayRule,allowPartialSolarRange:true}),decade=currentDaeun(c.daeun,c.birthClock,Date.parse(at.observationUtc));
  assert.equal(v.candidateCount,1);assert.deepEqual(v.observed,{daeun:decade.pillar.pillar,seun:at.seun.pillar.pillar,wolun:at.wolun.pillar.pillar,ilun:at.ilun.pillar.pillar});
  const roster={...Object.fromEntries(pos.map(k=>[k,c.pillars[k].branch])),daeun:decade.pillar.branch,seun:at.seun.pillar.branch,wolun:at.wolun.pillar.branch,ilun:at.ilun.pillar.branch};
  for(const s of scope){
   const out=v.overview(s),expect=direct(roster,s),oracle=expect.overview();assert.deepEqual(out,w.overview(s));assert.equal(out.rows.length,1);
   assert.deepEqual(out.rows[0],{signature:signature(c.pillars),roster,...oracle});
   rows++;events+=oracle.events.length;
   const eligible=oracle.events.filter(e=>e.tier!==null&&(s==='all'||e.scope===s));
   for(const e of eligible.slice(0,4)){
    const q=v.query([e.id],s),q0=expect.query([e.id]);assert.equal(q.rows[0].jointCount,q0.jointCount);assert.equal(q.joint.length,q0.jointCount==='0'?0:1);queries++;positive+=q.joint.length;
   }
   if(eligible.length>=2){const ids=eligible.slice(0,2).map(e=>e.id),q=v.query(ids,s);assert.equal(q.rows[0].jointCount,expect.query(ids).jointCount);queries++;}
  }
  assert.equal(from(structuredClone(basis)).reason,'trusted-physical-domain-required');
  assert.equal(from(basis),v);
  assert.throws(()=>{v.observed.daeun='x'},TypeError);
 }
 assert.ok(rows>=48&&queries>0&&positive>0);console.log({rows,events,queries,positive});
});
test('unknown birth hour retains each actual complete natal candidate; missing current Daeun is not a failed allocation or a guessed period',()=>{
 let checked=0,negative=0,positive=0;
 for(const b of [{...birth,birthTime:'',dayRule:'late-rat'},{...birth,birthDate:'1994-04-05',birthTime:''},{...birth,birthDate:'1988-10-30',birthTime:'',zone:'America/St_Johns'},{...birth,birthDate:'2018-11-04',birthTime:'',zone:'America/Sao_Paulo'}]){
  const v=prepare(b,obs,{direction:'forward'}),native=natalClockCoverageFor(b),ov=v.overview('natal');
  assert.deepEqual(ov.rows.map(r=>r.signature),native.charts.map(signature));assert.ok(v.unavailable.includes('daeun'));assert.deepEqual(v.inactive,[]);
  for(const s of ['all','cross','period']){const out=v.overview(s);assert.equal(out.status,'withheld');assert.ok(out.missing.includes('daeun'));}
  const ids=ov.counts.filter(e=>e.scope==='natal'&&e.everyOptimumCandidates+e.someOptimumCandidates>0).slice(0,9).map(x=>x.id);
  for(const id of ids){const q=v.query([id],'natal');const matching=ov.rows.filter(r=>r.events.some(e=>e.id===id&&e.optimalAllocationCount!=='0')).map(r=>r.signature);assert.deepEqual(q.joint,matching);for(const r of q.rows){checked++;if(r.individual[0].state==='not-detected'){negative++;assert.equal(r.jointCount,'0');}else if(r.jointCount!=='0')positive++;}}
  if(ids.length){const q=v.query(ids.slice(0,2),'natal');for(const r of q.rows){const ovRow=ov.rows.find(x=>x.signature===r.signature);const m=direct(ovRow.roster,'natal');const valid=ids.slice(0,2).every(id=>ovRow.events.some(e=>e.id===id));assert.equal(r.jointCount,valid?m.query(ids.slice(0,2)).jointCount:'0');}}
  const changed=v.overview('natal');changed.rows[0].roster.day='bad';assert.notEqual(v.overview('natal').rows[0].roster.day,'bad');
 }
 assert.ok(checked>0&&negative>0&&positive>0);console.log({checked,negative,positive});
});
test('inactive and unresolved periods remain distinct, with actual solar/longitude uncertainty withheld',()=>{
 const early=prepare(birth,{...obs,date:'1990-01-01'},{direction:'forward'});
 assert.deepEqual(early.inactive,['daeun']);assert.ok(!early.unavailable.includes('daeun'));assert.equal(early.overview('all').status,'modeled-observation');assert.deepEqual(early.overview('all').inactive,['daeun']);assert.equal(early.overview('natal').status,'modeled-observation');
 const known=early.overview('all'),row=known.rows[0];assert.ok(!row.roster.daeun);assert.equal(row.events.some(e=>e.positions.includes('daeun')),false);
 const expected=direct(row.roster,'all',{inactive:['daeun']}).overview();assert.deepEqual(row,{signature:row.signature,roster:row.roster,...expected});
 const inactive=early.query(['six-clash/year:Sul/daeun:Jin'],'cross');assert.equal(inactive.rows[0].individual[0].state,'inactive-position');assert.equal(inactive.rows[0].jointCount,'0');assert.deepEqual(inactive.inactive,['daeun']);
 for(const b of [{...birth,birthDate:'1994-04-05',birthTime:'09:31'},{...birth,birthTime:'09:00',birthLongitude:134.875}])assert.equal(prepare(b,obs,{direction:'forward'}).reason,'recorded-minute-chart-unverified');
 const v=prepare(birth,obs,{direction:'forward'});for(const id of ['six-clash/hour:Ja/day:O','six-clash/year:dummy/day:O','unknown/year:Ja/day:O','six-clash/year:Ja/daeun:O'])assert.equal(v.query([id],'natal').status,'withheld');
 const ov=v.overview('all');assert.equal(ov.actualEffect,'not-established');assert.equal(ov.countsAreProbabilities,false);
});
