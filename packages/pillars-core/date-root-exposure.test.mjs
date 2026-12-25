import test from 'node:test';import assert from 'node:assert/strict';
import {chart,natalRootExposureFor} from './index.mjs';
import {reviewCandidateDates} from './date-review.mjs';
import {occupiedRootExposure,bindOccupiedPhysicalBasis,accumulateRootDuration} from './date-root-exposure.mjs';
import {restorePeriodRootExposure} from './timing-root-exposure.mjs';
const birth={birthDate:'1994-03-18',birthTime:'10:10',zone:'Asia/Seoul'};
const book=(date,zone,time,windowEnd,more={})=>({start:date,end:date,zone,time,windowEnd,...more});
const repeated=book('2010-11-07','America/St_Johns','00:00','00:05',{minimumMinutes:10});
function read(b,opts){
 const r=reviewCandidateDates(b,opts),n=natalRootExposureFor(chart(b)),dict=bindOccupiedPhysicalBasis(n,r.balanceEvidence),p=occupiedRootExposure(n,dict);
 const rows=r.rows.map(row=>p.row(row.balanceWindow));return {r,p,rows,n,dict};
}
const group=(w,level,position,direction)=>w.durations.find(g=>g.level===level&&g.position===position&&g.direction===direction);
function verify(w){
 assert.equal(w.status,'compared');assert.equal(w.slices.reduce((n,s)=>n+s.elapsedMs,0),w.elapsedMs);
 assert.ok(w.slices.slice(1).every((s,i)=>s.startUtc===w.slices[i].endExclusiveUtc));
 assert.equal(w.durations.length,32);assert.ok(w.durations.every(g=>Object.values(g.kinds).every(k=>Object.values(k).reduce((a,b)=>a+b,0)===w.elapsedMs)));
}
test('actual repeated clocks give separate 65/5 minute physical-root durations, including simultaneous resource support',()=>{
 const {r,p,rows:[x]}=read(birth,repeated);assert.equal(x.selected,null);assert.deepEqual(x.alternatives.map(a=>a.elapsedMs),[3900000,300000]);
 const [a,b]=x.alternatives.map(v=>v.window);verify(a);verify(b);
 assert.equal(a.slices[0].recordRef,a.slices[2].recordRef);assert.equal(b.slices[0].recordRef,a.slices[2].recordRef);
 const d=group(a,'ilun','year','period-to-natal'),e=group(b,'ilun','year','period-to-natal');
 assert.deepEqual(d.kinds['exact-stem-root'],{observed:360000,'checked-absent':3540000,withheld:0});
 assert.deepEqual(d.kinds['same-phase-root'],{observed:3540000,'checked-absent':360000,withheld:0});
 assert.equal(d.kinds['resource-support'].observed,3900000);assert.equal(e.kinds['exact-stem-root'].observed,300000);
 assert.equal(e.kinds['same-phase-root'].observed,0);assert.equal(e.kinds['resource-support'].observed,300000);
 // The totals are separate categories, not an aggregate score or combined occupied duration.
 assert.deepEqual(r.rows[0].repeatedWindowPairs.map(x=>x.durationCheck.status),['meets-minimum','below-minimum']);
 assert.equal(p.evidence().records.length,2);
});
test('readiness exclusion does not turn into a negative duration or select a different alternative',()=>{
 const {rows:[x]}=read(birth,{...repeated,readyFrom:'2010-11-07',readyTime:'00:00',readyFold:'later'});
 assert.equal(x.selected,null);assert.equal(x.alternatives[0].status,'excluded-before-ready');assert.equal(x.alternatives[0].window,null);verify(x.alternatives[1].window);
});
test('birth-minute Daeun remains entirely withheld even though the nominal decay path splits',()=>{
 const b={birthDate:'1994-03-09',birthTime:'10:10',zone:'Asia/Seoul',daeunDirection:'reverse'};
 const {r,rows:[x]}=read(b,book('2015-04-06','Asia/Seoul','14:54','14:55'));
 assert.equal(r.rows[0].personalDaeunWindow.minuteSensitivity.occupiedMayDiffer,true);verify(x);
 assert.ok(x.durations.filter(g=>g.level==='daeun').every(g=>Object.values(g.kinds).every(s=>s.withheld===x.elapsedMs)));
});
test('term transition and midnight retain exact original half-open slices and all physical witness records',()=>{
 const {r,p,rows:[x]}=read(birth,book('2024-02-03','Asia/Seoul','23:00','18:00',{endDayOffset:1}));verify(x);assert.equal(x.elapsedMs,19*3600000);
 assert.deepEqual(x.slices.map(s=>s.startUtc),r.rows[0].balanceWindow.slices.map(s=>s.startUtc));
 const d=p.evidence();for(const rec of d.records)assert.ok(restorePeriodRootExposure(rec.compact,{...d.natalWitnesses,...rec.witnessRefs}));
});
test('different natal basis cannot silently project another person’s occupied interval',()=>{
 const {r,dict}=read(birth,repeated);const other=natalRootExposureFor(chart({...birth,birthDate:'1994-03-19'}));
 const x=occupiedRootExposure(other,dict).row(r.rows[0].balanceWindow);
 assert.ok(x.alternatives.every(a=>a.window?.status==='incompatible-natal-basis'));
});

test('unknown Day Stem cannot erase independent calendar contacts or bind another partially known chart',()=>{
 const unknown={birthDate:'1994-03-18',birthTime:'',zone:'Asia/Seoul',dayRule:'late-rat'};
 const {r,dict,rows:[x],n,p}=read(unknown,book('2024-07-07','Asia/Seoul','12:00','14:00'));
 assert.equal(r.balanceEvidence.natalBasis.anchor,null);verify(x);
 for(const level of ['seun','wolun','ilun'])for(const position of ['year','month']){
  const g=group(x,level,position,'period-to-natal');
  assert.equal(g.kinds['exact-stem-root'].withheld,0);
  assert.equal(g.kinds['exact-stem-root'].observed+g.kinds['exact-stem-root']['checked-absent'],x.elapsedMs);
 }
 assert.ok(x.durations.filter(g=>['day','hour'].includes(g.position)||g.level==='daeun').every(g=>Object.values(g.kinds).every(s=>s.withheld===x.elapsedMs)));
 const evidence=p.evidence();
 for(const v of evidence.records)assert.ok(Object.values(v.witnessRefs).every(w=>!Object.hasOwn(w,'tenGod')));
 const other=natalRootExposureFor(chart({...unknown,birthDate:'1994-05-18'}));
 const wrong=occupiedRootExposure(other,dict).row(r.rows[0].balanceWindow);
 assert.equal(wrong.status,'incompatible-natal-basis');
 assert.equal(occupiedRootExposure(n,r.balanceEvidence).row(r.rows[0].balanceWindow).status,'incompatible-natal-basis');
});
test('root duration is a count of checked physical presence in each interval, not an endpoint or an aggregate score',()=>{
 const {r,rows:[x]}=read(birth,book('2024-07-07','Asia/Seoul','23:00','01:00',{endDayOffset:1}));verify(x);
 const group0=group(x,'ilun','year','period-to-natal');
 assert.equal(Object.values(group0.kinds['exact-stem-root']).reduce((a,b)=>a+b,0),x.elapsedMs);
 assert.equal(x.elapsedMs,120*60000);assert.ok(x.slices.length>=2);
 assert.deepEqual(x.slices.map(s=>s.originalPeriodRefs),r.rows[0].balanceWindow.slices.map(s=>s.periodRefs));
});

test('public date review projects the exact same verified slices without replacing schedule facts',()=>{
 const {r,rows:[expected]}=read(birth,repeated);
 assert.deepEqual(r.rows[0].rootExposureWindow,expected);
 assert.equal(r.rows[0].rootExposureWindow.selected,null);
 assert.equal(r.rootExposureEvidence.records.length,2);
 assert.deepEqual(r.rows[0].repeatedWindowPairs.map(x=>x.durationCheck.status),['meets-minimum','below-minimum']);
});
test('all nine independent evidence-state pairs allocate the real duration exactly once per category',()=>{
 const states=['observed','checked-absent','withheld'];
 for(const a of states)for(const b of states){
  const total={observed:0,'checked-absent':0,withheld:0};
  accumulateRootDuration(total,a,65*60000);accumulateRootDuration(total,b,5*60000);
  assert.equal(Object.values(total).reduce((x,y)=>x+y,0),70*60000);
  for(const state of states)assert.equal(total[state],(state===a?65*60000:0)+(state===b?5*60000:0));
 }
 assert.throws(()=>accumulateRootDuration({observed:0},'observed',0),TypeError);
});
