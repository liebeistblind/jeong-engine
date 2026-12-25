import assert from 'node:assert/strict';import test from 'node:test';
import {chart,natalClimateObservationsFor,tenGodFor,natalRootExposureFor as rootExposure} from './index.mjs';
import {directionalRootKind,directExposureKind} from './natal-root-exposure.mjs';
const inspectRootExposure=input=>rootExposure(chart(input));
const phases=['Wood','Fire','Earth','Metal','Water'],stems='Gap Eul Byeong Jeong Mu Gi Gyeong Sin Im Gye'.split(' ');
const base={birthDate:'1994-01-01',birthTime:'04:10',zone:'Asia/Seoul',dayRule:'midnight'};
test('all 100 physical stem pairs preserve exact, same-phase, and resource support separately',()=>{
 for(const a of stems)for(const b of stems){
  const td=tenGodFor(a,b),d=(phases.indexOf(td.day.element)-phases.indexOf(td.target.element)+5)%5;
  assert.equal(directionalRootKind(td.day,td.target,true),a===b?'exact-stem-root':d===0?'same-phase-root':d===1?'resource-support':'no-match');
  assert.equal(directExposureKind(td.target,td.day),a===b?'exact-stem-exposure':d===0?'same-phase-exposure':'no-match');
 }
 assert.equal(directionalRootKind(null,{element:'Wood'}),'withheld');
});
test('same visible element counts, Day Stem and number of exact roots, different Month hidden-stem exposure',()=>{
 const a=chart(base),b=chart({...base,birthTime:'06:10'}),x=rootExposure(a),y=rootExposure(b);
 const counts=c=>Object.values(c.pillars).flatMap(p=>[p.stemElement,p.branchElement]).sort();
 assert.deepEqual(counts(a),counts(b));assert.equal(a.pillars.day.pillar,b.pillars.day.pillar);assert.equal(a.pillars.month.pillar,b.pillars.month.pillar);
 const day=v=>v.roots[2].byBranch.flatMap(b=>b.hidden??[]).filter(h=>h.kind==='exact-stem-root').length;assert.equal(day(x),0);assert.equal(day(y),0);
 const targets=v=>v.exposures[1].rows.find(r=>v.witnesses[r.id].stem==='Im').visible.filter(v=>v.kind.endsWith('exposure')).map(v=>[v.position,v.kind]);
 assert.deepEqual(targets(x),[['year','same-phase-exposure'],['hour','exact-stem-exposure']]);
 assert.deepEqual(targets(y),[['year','same-phase-exposure'],['hour','same-phase-exposure']]);
});
test('month hidden principal matching only the Day Stem is not a non-Day exposure',()=>{
 const x=inspectRootExposure({...base,birthDate:'1994-01-12',birthTime:'10:10'});
 const row=x.exposures[1].rows.find(r=>x.witnesses[r.id].stem==='Gi');
 assert.equal(row.dayContact.kind,'same-phase-exposure');assert.equal(row.nonDayExposure,'checked-absent');
 assert.ok(row.otherBranches.every(b=>b.position!=='month'));
});
test('generating hidden support is not a same-phase or exact root',()=>{
 const x=inspectRootExposure({...base,birthTime:'10:10'});
 const day=x.roots[2].byBranch.find(r=>r.position==='day');
 assert.equal(day.branchKind,'no-match');assert.ok(day.hidden.some(h=>h.kind==='resource-support'));assert.ok(day.hidden.every(h=>!h.kind.endsWith('root')));
});
test('conditional birth minute masks the nominal physical roster and its every dependent comparison',()=>{
 const x=inspectRootExposure({birthDate:'1994-04-05',birthTime:'09:31',zone:'Asia/Seoul'});
 assert.equal(x.exposures[1].rows,null);assert.equal(x.roots[1].reference,null);
 assert.ok(Object.keys(x.witnesses).every(id=>!id.startsWith('month/')));
 for(const r of x.roots){const m=r.byBranch.find(p=>p.position==='month');assert.equal(m.branchKind,'withheld');assert.equal(m.hidden,null);}
});
test('unknown Day Stem does not erase unrelated checked physical contacts, unknown Hour is not negative evidence',()=>{
 const input={birthDate:'1994-03-18',birthTime:'',dayRule:'late-rat',zone:'Asia/Seoul'},c=chart(input),x=rootExposure(c),slots=natalClimateObservationsFor(c).slots;
 assert.equal(x.roots[2].reference,null);assert.equal(x.roots[3].reference,null);
 assert.ok(x.roots[0].reference);assert.ok(x.exposures[1].rows.length>0);
 assert.ok(x.exposures[1].rows.every(row=>row.visible.find(v=>v.position==='hour').kind==='withheld'));
 assert.ok(x.exposures[1].rows.every(row=>row.nonDayExposure!=='checked-absent'));
 assert.ok(slots.every(s=>s.status==='checked'||!Object.keys(x.witnesses).some(k=>k===s.position+'/'+s.axis||s.axis==='branch'&&k.startsWith(s.position+'/hidden/'))));
});
test('all 60 real charts preserve each checked physical stem and named hidden phase without duplicate identities',()=>{
 for(let i=0;i<60;i++){
  const date=new Date(Date.UTC(1994,0,1+i)).toISOString().slice(0,10),x=inspectRootExposure({...base,birthDate:date});
  assert.ok(x.roots.every(r=>r.reference&&r.byBranch.every(b=>b.hidden&&b.hidden.length>=1)));
  for(const r of x.exposures)for(const row of r.rows){const w=x.witnesses[row.id];assert.equal(w.position,r.position);assert.equal(w.axis,'hidden');for(const v of row.visible){assert.equal(x.witnesses[v.id].position,v.position);assert.equal(v.kind,directExposureKind(w,x.witnesses[v.id]));}}
 }
});

test('exact non-Day exposure remains independent of a same-phase contact or unknown slot',()=>{
 const a=inspectRootExposure(base),b=inspectRootExposure({...base,birthTime:'06:10'});
 const find=x=>x.exposures[1].rows.find(row=>x.witnesses[row.id].stem==='Im');
 assert.equal(find(a).nonDayExactExposure,'observed');
 assert.equal(find(a).nonDaySamePhaseExposure,'observed');
 assert.equal(find(b).nonDayExactExposure,'checked-absent');
 assert.equal(find(b).nonDaySamePhaseExposure,'observed');
 const c=inspectRootExposure({...base,birthTime:''});
 assert.equal(find(c).nonDayExactExposure,'withheld');
 assert.equal(find(c).nonDaySamePhaseExposure,'observed');
});
