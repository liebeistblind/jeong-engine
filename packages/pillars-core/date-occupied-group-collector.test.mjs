import test from 'node:test';import assert from 'node:assert/strict';
import {reviewCandidateDates} from './date-review.mjs';
import {createOccupiedGroupContext} from './date-occupied-group-context.mjs';
import {createOccupiedGroupCollector,restoreOccupiedGroupWindow} from './date-occupied-group-collector.mjs';
const birth={birthDate:'1994-01-07',birthTime:'00:10',zone:'Asia/Seoul',dayRule:'midnight',daeunDirection:'forward'};
const opts={start:'2024-07-01',end:'2024-07-14',zone:'Asia/Seoul',time:'22:00',windowEnd:'02:00',endDayOffset:1};
function compare(r){
 const base=createOccupiedGroupContext(r),collector=createOccupiedGroupCollector(r);
 assert.ok(base&&collector);
 const expanded=r.rows.map(row=>base.row(row.rootExposureWindow));
 const compact=r.rows.map(row=>collector.row(row.rootExposureWindow)),evidence=collector.evidence();
 for(let i=0;i<compact.length;i++)assert.deepEqual(restoreOccupiedGroupWindow(compact[i],evidence),expanded[i]);
 const checked=expanded.flatMap(x=>x.status==='conditional-clocks'?x.alternatives.flatMap(a=>a.window?.slices??[]):x.slices??[]);
 const unique=new Set(checked.map(s=>s.recordRef));
 assert.deepEqual(new Set(Object.keys(evidence.records).map(Number)),unique);
 for(const s of checked)assert.deepEqual(evidence.records[s.recordRef],s.groups);
 return {expanded,compact,evidence,slices:checked.length,records:unique.size};
}
test('fourteen overnight bookings share only exact physical records, preserve every duration and restore the original projection',()=>{
 const r=reviewCandidateDates(birth,opts),result=compare(r);
 assert.equal(r.rows.length,14);assert.ok(result.slices>result.records);
 const expandedBytes=Buffer.byteLength(JSON.stringify(result.expanded));
 const compactBytes=Buffer.byteLength(JSON.stringify({rows:result.compact,evidence:result.evidence}));
 assert.ok(compactBytes<expandedBytes);
});
test('repeated clocks remain separate alternatives, no selected occurrence, no merged durations or physical coverage',()=>{
 const r=reviewCandidateDates({...birth,birthDate:'1994-03-18',birthTime:'10:10'},{start:'2010-11-07',end:'2010-11-07',zone:'America/St_Johns',time:'00:00',windowEnd:'00:05',minimumMinutes:10});
 const x=compare(r);assert.equal(x.compact[0].selected,null);
 assert.deepEqual(x.compact[0].alternatives.map(a=>[a.id,a.window.elapsedMs]),[['earlier-fixed',3900000],['later-fixed',300000]]);
 for(const a of x.compact[0].alternatives)for(const g of a.window.groups)assert.equal(Object.values(g.durations).reduce((s,v)=>s+v,0),a.window.elapsedMs);
});
test('unknown Day and Hour preserve source-specific unconfirmed group state and cannot cross-fill records',()=>{
 const r=reviewCandidateDates({...birth,birthDate:'1994-03-18',birthTime:'',dayRule:'late-rat'},opts);
 const x=compare(r);assert.ok(x.expanded.some(row=>row.slices.some(s=>s.groups.some(g=>g.state==='observed-with-unresolved-natal-completion'))));
 const witnesses=Object.values(x.evidence.records).flat(1);
 assert.ok(witnesses.every(g=>g.unknownNatal.includes('hour')));
});
test('inconsistent physical reference fails closed and does not expose partial dictionary from that window',()=>{
 const r=reviewCandidateDates(birth,{...opts,end:opts.start}),c=createOccupiedGroupCollector(r);
 const w=structuredClone(r.rows[0].rootExposureWindow);assert.ok(w.slices.length>=2);
 w.slices.at(-1).originalPeriodRefs[0]=w.slices.at(-1).originalPeriodRefs[1];
 assert.deepEqual(c.row(w),{status:'incompatible-physical-record',groups:[],slices:[]});assert.deepEqual(c.evidence().records,{});
 const valid=c.row(r.rows[0].rootExposureWindow),e=c.evidence(),bad=structuredClone(e);delete bad.records[valid.slices.at(-1).recordRef];
 assert.deepEqual(restoreOccupiedGroupWindow(valid,bad),{status:'incompatible-physical-record',groups:[],slices:[]});
});

test('the actual date review exposes exactly the shared compact group evidence and distinct clock alternatives',()=>{
 const r=reviewCandidateDates(birth,opts);const expected=compare(r);
 assert.deepEqual(r.rows.map(row=>row.occupiedGroupWindow),expected.compact);
 assert.deepEqual(r.occupiedGroupEvidence,expected.evidence);
 const without=reviewCandidateDates(null,{start:'2024-07-01',end:'2024-07-01',zone:'Asia/Seoul',time:'10:00',windowEnd:'14:00'});
 assert.equal(without.occupiedGroupEvidence,undefined);
 assert.ok(without.rows.every(row=>row.occupiedGroupWindow===undefined));
});
