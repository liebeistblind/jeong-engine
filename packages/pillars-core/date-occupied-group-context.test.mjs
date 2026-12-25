import test from 'node:test';import assert from 'node:assert/strict';import {reviewCandidateDates} from './date-review.mjs';import {createOccupiedGroupContext as create} from './date-occupied-group-context.mjs';
const b={birthDate:'1994-01-07',birthTime:'00:10',zone:'Asia/Seoul',dayRule:'midnight',daeunDirection:'forward'};
const opts={start:'2024-07-06',end:'2024-07-06',zone:'Asia/Seoul',time:'22:00',windowEnd:'02:00',endDayOffset:1};
const actual=(birth,options)=>{const r=reviewCandidateDates(birth,options);return [r,create(r).row(r.rows[0].rootExposureWindow)];};
const group=(x,id,phase)=>x.groups.find(g=>g.id===id&&g.phase===phase);
const total=g=>Object.values(g.durations).reduce((a,b)=>a+b,0);
test('booking crosses exact Xiaoshu and midnight: Fire group ends, then Water group appears; alternatives are not added',()=>{
 const [r,v]=actual(b,opts),fire=group(v,'seasonal-meeting','Fire'),water=group(v,'three-harmony','Water');
 assert.equal(v.elapsedMs,14400000);assert.deepEqual(v.slices.map(s=>s.elapsedMs),[4807101,2392899,7200000]);assert.equal(fire.durations['timing-completion'],4807101);assert.equal(fire.durations['checked-absent'],9592899);
 assert.deepEqual(water.routes,[{route:[{level:'daeun',sign:'Jin'},{level:'ilun',sign:'Sin'}],elapsedMs:7200000},{route:[{level:'seun',sign:'Jin'},{level:'ilun',sign:'Sin'}],elapsedMs:7200000}]);assert.equal(water.durations['timing-completion'],7200000);assert.equal(water.durations['checked-absent'],7200000);
 assert.deepEqual(r.rows[0].rootExposureWindow.slices.map(s=>s.elapsedMs),v.slices.map(s=>s.elapsedMs));for(const x of v.groups)assert.equal(total(x),v.elapsedMs);
});
test('repeated 65 and 5 minute actual alternatives keep each group duration separate without choosing one',()=>{
 const [,v]=actual({birthDate:'1994-03-18',birthTime:'10:10',zone:'Asia/Seoul',dayRule:'midnight'},{start:'2010-11-07',end:'2010-11-07',zone:'America/St_Johns',time:'00:00',windowEnd:'00:05',minimumMinutes:10});
 assert.equal(v.status,'conditional-clocks');assert.equal(v.selected,null);assert.deepEqual(v.alternatives.map(a=>[a.id,a.window.elapsedMs]),[['earlier-fixed',3900000],['later-fixed',300000]]);for(const a of v.alternatives)for(const g of a.window.groups)assert.equal(total(g),a.window.elapsedMs);
});
test('unknown natal positions preserve observed physical completion but not a confirmed new timing group',()=>{
 const [,v]=actual({birthDate:'1994-03-18',birthTime:'',zone:'Asia/Seoul',dayRule:'late-rat',daeunDirection:'forward'},{start:'2024-07-01',end:'2024-07-01',zone:'Asia/Seoul',time:'10:00',windowEnd:'14:00'}),g=group(v,'three-harmony','Fire');
 assert.equal(g.durations['observed-with-unresolved-natal-completion'],14400000);assert.equal(g.durations['timing-completion'],0);assert.equal(g.durations['checked-absent'],0);assert.ok(v.slices.every(s=>s.groups.find(x=>x.id===g.id&&x.phase===g.phase).unknownNatal.includes('hour')));
});
test('mismatched record reference, incomplete period witnesses, and broken actual slices fail closed without partial totals',()=>{
 const [r]=actual(b,opts),w=r.rows[0].rootExposureWindow;
 for(const bad of [structuredClone(w),structuredClone(w)]){bad.slices[0].originalPeriodRefs[0]=bad.slices[0].originalPeriodRefs[1];assert.equal(create(r).row(bad).status,'incompatible-physical-record');}
 const copy=structuredClone(r);delete copy.rootExposureEvidence.records[0].witnessRefs['daeun/stem/visible'];assert.deepEqual(create(copy).row(w),{status:'incompatible-physical-record',groups:[],slices:[]});
 const bad=structuredClone(w);bad.slices[1].startUtc=bad.slices[0].startUtc;assert.deepEqual(create(r).row(bad),{status:'unconfirmed',groups:[],slices:[]});
});
test('20 synthetic bookings partition each group once per actual window, and each route has only the physically observed assigned level',()=>{
 let n=0;for(const birth of [b,{...b,birthDate:'1994-03-18',birthTime:'',dayRule:'late-rat'}])for(let day=1;day<=10;day++){
 const date='2024-07-'+String(day).padStart(2,'0'),[r,v]=actual(birth,{...opts,start:date,end:date});assert.equal(v.status,'compared');n++;
 for(const s of v.slices)for(const g of s.groups){assert.ok(['natal-complete','timing-completion','observed-with-unresolved-natal-completion','withheld','bounded-absent','checked-absent'].includes(g.state));const record=r.rootExposureEvidence.records[s.recordRef];for(const route of g.routes){assert.equal(new Set(route.map(x=>x.level)).size,route.length);for(const step of route){const w=Object.values(record.witnessRefs).find(x=>x.source===step.level&&x.axis==='branch');assert.equal(w.branch,step.sign);}}}
 for(const g of v.groups){assert.equal(total(g),v.elapsedMs);assert.ok(g.routes.every(x=>x.elapsedMs<=v.elapsedMs));}
 }
 assert.equal(n,20);
});

test('missing distinct signs cannot be supplied by fewer unavailable physical positions',()=>{
 const [,v]=actual({birthDate:'1994-03-18',birthTime:'10:10',zone:'Asia/Seoul',dayRule:'midnight'},{start:'2010-11-07',end:'2010-11-07',zone:'America/St_Johns',time:'00:00',windowEnd:'00:05',minimumMinutes:10});
 let checked=0;for(const a of v.alternatives)for(const s of a.window.slices)for(const g of s.groups){if(g.state==='bounded-absent'){assert.ok(g.unfilledSigns.length>g.unknownSlots);assert.ok(g.unknownSlots>0);checked++;}if(g.state==='withheld'){assert.ok(g.unfilledSigns.length<=g.unknownSlots);assert.ok(g.unknownSlots>0);}}
 assert.ok(checked>0);
});
