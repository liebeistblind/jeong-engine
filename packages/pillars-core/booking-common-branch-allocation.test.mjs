import test from 'node:test';import assert from 'node:assert/strict';
import {compareBookingBranchAllocations as run} from './booking-common-branch-allocation.mjs';
import {prepareSampledBookingBranchComparison as prepare} from './booking-common-branch-calendar.mjs';
import {natalClockCoverageFor,daeunSampledOccupiedPaths} from './index.mjs';
import {reviewCandidateDates} from './date-review.mjs';
const pos=['year','month','day','hour','daeun','seun','wolun','ilun'];
const stamp=m=>new Date(Date.UTC(2020,0,1,0,m)).toISOString();
const natal={year:'Jin',month:'Myo',day:'Mi',hour:'Ja'},periods={daeun:'O',seun:'Ja',wolun:'Sa',ilun:'Yu'};
const slice=(a,b,periods,daeunStatus='active')=>({startUtc:stamp(a),endExclusiveUtc:stamp(b),elapsedMs:(b-a)*60000,periods,daeunStatus});
const fixture=rows=>({startUtc:stamp(0),endExclusiveUtc:stamp(12),rows});
const row=(key,natal,slices)=>({key,natal,slices});
const q1='mutual-punishment/month:Myo/hour:Ja',q2='mutual-punishment/month:Myo/seun:Ja';
const q3='six-break/month:Myo/daeun:O';
const exact=id=>({kind:'exact-witness',id}),family=id=>({kind:'family-positions',id}),familyId=id=>id.split('/').map((p,i)=>i?p.split(':')[0]:p).join('/');
const compare=(raw,ids,scope)=>run(raw,ids.map(q=>typeof q==='string'?exact(q):q),scope);
test('incomplete active decade is not an explicitly absent decade; each candidate retains its own exact interval',()=>{
 const raw=fixture([row('A',natal,[slice(0,4,periods),slice(4,8,{...periods,daeun:null},'after-coverage'),slice(8,12,{...periods,daeun:null},'before-first')]),row('B',natal,[slice(0,12,periods)])]);
 const result=compare(raw,[q3]);assert.equal(result.status,'compared-fixed-booking-paths');assert.deepEqual(result.rows[0].slices.map(x=>x.joint),['excluded','excluded','excluded']);assert.deepEqual(result.rows[0].slices[1].missing,['daeun']);assert.equal(result.rows[0].joint.totalLowerMs,0);assert.equal(result.rows[0].joint.totalUpperMs,0);assert.equal(result.rows[1].joint.totalUpperMs,0);
 assert.equal(compare(raw,[q1,q2]).rows.every(r=>r.slices.every(s=>s.joint!=='possible')),true);assert.equal(compare(raw,[q1],'natal').rows[0].slices[1].joint,'possible');
 const bad=structuredClone(raw);bad.rows[0].slices[1].periods.daeun='O';assert.equal(compare(bad,[q3]).reason,'contradictory-daeun-evidence');
 const gap=structuredClone(raw);gap.rows[0].slices[1].startUtc=stamp(5);assert.equal(compare(gap,[q3]).reason,'invalid-occupied-partition');
 assert.equal(compare(null,[q3]).status,'withheld');assert.equal(compare(raw,[q3,q3]).status,'withheld');assert.equal(compare(raw,[q3],'natal').status,'withheld');
});
const defs=[
 [0,'six-clash','Ja O|Chuk Mi|In Sin|Myo Yu|Jin Sul|Sa Hae'],[1,'three-harmony','Sin Ja Jin|Hae Myo Mi|In O Sul|Sa Yu Chuk'],[1,'seasonal-meeting','In Myo Jin|Sa O Mi|Sin Yu Sul|Hae Ja Chuk'],
 [2,'mutual-punishment','Ja Myo'],[2,'self-punishment','Jin Jin|O O|Yu Yu|Hae Hae'],[2,'punishment-pair','In Sa|Sa Sin|In Sin|Chuk Sul|Sul Mi|Chuk Mi'],[2,'punishment-trio','In Sa Sin|Chuk Sul Mi'],
 [3,'six-harmony','Ja Chuk|In Hae|Myo Sul|Jin Yu|Sa Sin|O Mi'],[4,'six-harm','Ja Mi|Chuk O|In Sa|Myo Jin|Sin Hae|Yu Sul'],[4,'six-break','Ja Yu|Chuk Jin|In Hae|Myo O|Sa Sin|Mi Sul']];
const tables=defs.flatMap(([tier,id,xs])=>xs.split('|').map(x=>({tier,id,key:x.split(' ').sort().join(' ')})));
function oracle(branches,ids){
 const events=[];for(let mask=1;mask<256;mask++){const slots=pos.filter((_,i)=>mask>>i&1);if(slots.length<2||slots.length>3||slots.some(p=>!branches[p]))continue;const key=slots.map(p=>branches[p]).sort().join(' ');for(const r of tables)if(r.key===key)events.push({mask,id:r.id+'/'+slots.map(p=>p+':'+branches[p]).join('/'),score:5**(4-r.tier)});}
 let best=-1,sets=[];function walk(from,mask,score,chosen){if(score>best){best=score;sets=[];}if(score===best)sets.push([...chosen]);for(let i=from;i<events.length;i++){const r=events[i];if(r.mask&mask)continue;walk(i+1,mask|r.mask,score+r.score,[...chosen,r.id]);}}
 walk(0,0,0,[]);const selected=ids.map(q=>typeof q==='string'?q:events.find(e=>q.kind==='exact-witness'?e.id===q.id:familyId(e.id)===q.id)?.id??null);return {individual:selected.map(q=>sets.some(s=>s.includes(q))?'possible':'excluded'),joint:sets.some(s=>selected.every(q=>s.includes(q)))?'possible':'excluded'};
}
const birth={birthDate:'1994-03-18',birthTime:'',zone:'Asia/Seoul',dayRule:'midnight',daeunDirection:'forward'};
const opts={start:'2010-11-07',end:'2010-11-07',zone:'America/St_Johns',time:'00:00',windowEnd:'00:05',minimumMinutes:10};
const nat=pos.slice(0,4),period=pos.slice(4),signature=p=>nat.map(k=>p[k].pillar).join('|');
test('actual repeated-clock witnesses preserve every whole natal chart, continuous span and personal Daeun path independently',()=>{
 const review=reviewCandidateDates(birth,opts),model=prepare(birth,opts);assert.equal(model.status,'prepared-sampled-booking-branches');
 const qs=[q1,q2],actual=model.query(0,qs.map(exact));assert.equal(actual.status,'conditional-clocks');assert.equal(actual.selectedClock,null);
 const charts=new Map(natalClockCoverageFor(birth).charts.map(c=>[signature(c),c]));const checked=review.rows[0].rootExposureWindow;let paths=0,comparisons=0;
 for(const alt of checked.alternatives){if(alt.status!=='calendar-checked'||!alt.window)continue;const w=alt.window,found=actual.alternatives.find(a=>a.id===alt.id).window;assert.equal(found.status,'compared-fixed-booking-paths');assert.equal(found.elapsedMs,w.elapsedMs);
  const raw=daeunSampledOccupiedPaths(birth,w.startUtc,w.endExclusiveUtc,birth.daeunDirection);assert.equal(raw.rows.length,found.rows.length);assert.equal(found.sampledOccurrences,raw.occurrences);
  for(const [i,r] of raw.rows.entries()){const c=charts.get(r.signature),got=found.rows[i];assert.equal(got.signature,r.signature);assert.equal(got.occurrences,r.occurrences);const expected=[];
   for(const d of r.spans)for(const s of w.slices){const a=Math.max(Date.parse(d.startUtc),Date.parse(s.startUtc)),b=Math.min(Date.parse(d.endExclusiveUtc),Date.parse(s.endExclusiveUtc));if(a>=b)continue;
    const branches=Object.fromEntries(nat.map(p=>[p,c[p].branch]));for(const [j,p] of period.entries()){const v=review.balanceEvidence.periods[s.originalPeriodRefs[j]];if(p==='daeun')branches[p]=d.status==='active'?d.pillar.split(' ')[1]:null;else if(v.pillar)branches[p]=v.pillar.split(' ')[1];}
    assert.notEqual(d.status,'after-coverage');assert.ok(period.slice(1).every(p=>branches[p]));const x=oracle(branches,qs);expected.push({startUtc:new Date(a).toISOString(),endExclusiveUtc:new Date(b).toISOString(),elapsedMs:b-a,daeunStatus:d.status,...x,missing:[],relaxed:null});comparisons++;
   }
   assert.deepEqual(got.slices,expected);assert.equal(got.joint.durations.possible,expected.filter(s=>s.joint==='possible').reduce((n,s)=>n+s.elapsedMs,0));paths++;
  }
 }
 assert.ok(paths&&comparisons);console.log(JSON.stringify({checkedFixedPaths:paths,independentAllocationSlices:comparisons}));
});

const branches='Ja Chuk In Myo Jin Sa O Mi Sin Yu Sul Hae'.split(' ');
test('family and exact aliases do not double consume a slot; one relaxed decade must satisfy all requested conditions',()=>{
 const raw=fixture([row('A',natal,[slice(0,12,{...periods,daeun:null},'after-coverage')])]);
 const defs=[...branches.flatMap(b=>['six-clash','six-harmony','six-break','six-harm','mutual-punishment','punishment-pair'].map(rule=>rule+'/month:Myo/daeun:'+b)),'six-clash/year:Jin/daeun:Sul','six-clash/day:Mi/daeun:Chuk','six-clash/hour:Ja/daeun:O'];
 let positive=0,excluded=0,conflict=0,comparisons=0;
 const requests=defs.filter(id=>branches.some(b=>oracle({...natal,...periods,daeun:b},[id]).joint==='possible'));
 for(const id of defs){
  const conditions=[exact(id),family(familyId(id))],r=compare(raw,conditions),s=r.rows[0].slices[0];
  const tested=branches.map(b=>({branch:b,model:oracle({...natal,...periods,daeun:b},conditions)}));
  const want=tested.filter(h=>h.model.joint==='possible').map(h=>h.branch);
  assert.deepEqual(s.relaxed.joint,want);assert.equal(s.relaxed.hypothesisCount,12);assert.equal(s.joint,want.length?'unresolved':'excluded');assert.equal(r.rows[0].joint.totalLowerMs,0);assert.equal(r.rows[0].joint.totalUpperMs,want.length?720000:0);
  if(want.length)positive++;else excluded++;comparisons++;
 }
 for(let i=0;i<requests.length;i++)for(let j=i+1;j<requests.length;j++){
  const conditions=[exact(requests[i]),exact(requests[j])],s=compare(raw,conditions).rows[0].slices[0];
  const want=branches.filter(b=>oracle({...natal,...periods,daeun:b},conditions).joint==='possible');assert.deepEqual(s.relaxed.joint,want);
  if(!want.length&&s.relaxed.individual.every(x=>x.length))conflict++;comparisons++;
 }
 console.log({positive,excluded,conflict,comparisons,requests});assert.ok(positive&&excluded&&conflict);
});
test('actual beyond-coverage sample paths preserve explicit unknown branches and only relaxed upper bounds',()=>{
 const birth={birthDate:'1905-03-18',birthTime:'',zone:'Asia/Seoul',dayRule:'midnight',daeunDirection:'forward'},opts={start:'2025-07-06',end:'2025-07-06',time:'12:00',windowEnd:'13:00',zone:'Asia/Seoul'};
 const m=prepare(birth,opts),review=reviewCandidateDates(birth,opts),w=review.rows[0].rootExposureWindow,charts=new Map(natalClockCoverageFor(birth).charts.map(c=>[signature(c),c]));
 assert.equal(m.status,'prepared-sampled-booking-branches');const conditions=[family('six-harmony/day/daeun')],r=m.query(0,conditions);
 assert.equal(r.status,'compared-fixed-booking-paths');assert.equal(r.sampledOccurrences,1440);assert.ok(r.rows.length);let n=0,positive=0;
 for(const row of r.rows){
  const c=charts.get(row.signature);for(const s of row.slices){
   assert.equal(s.daeunStatus,'after-coverage');const base=w.slices.find(x=>Date.parse(x.startUtc)<=Date.parse(s.startUtc)&&Date.parse(x.endExclusiveUtc)>=Date.parse(s.endExclusiveUtc));assert.ok(base);
   const roster=Object.fromEntries(nat.map(p=>[p,c[p].branch]));for(const [i,p] of period.entries())if(p!=='daeun'){const v=review.balanceEvidence.periods[base.originalPeriodRefs[i]];roster[p]=v.pillar.split(' ')[1];}
   const expected=branches.filter(b=>oracle({...roster,daeun:b},conditions).joint==='possible');assert.deepEqual(s.relaxed.joint,expected);assert.equal(s.joint,expected.length?'unresolved':'excluded');if(expected.length)positive++;n++;
  }assert.equal(row.joint.totalLowerMs,0);
 }console.log({actualPaths:r.rows.length,actualSlices:n,relaxedPositive:positive});assert.ok(n&&positive);
});
test('the catalogue preserves actual versus relaxed evidence and distinct repeated-clock alternatives',()=>{
 const a=prepare(birth,opts),r=a.catalog(0,'all');assert.equal(r.status,'conditional-clocks');assert.equal(r.selectedClock,null);
 const usable=r.alternatives.filter(x=>x.catalog);assert.ok(usable.length>1);let checks=0;
 for(const alt of usable){
  const c=alt.catalog;assert.equal(c.status,'sampled-booking-branch-catalogue');assert.ok(c.actualRosters>0);assert.equal(c.relaxedRosters,0);
  for(const group of [c.exact,c.families]){
   assert.ok(group.length);assert.ok(group.every(e=>e.observedDetected&&!e.relaxedDetected&&!e.relaxedOptimal));
   for(const e of group.slice(0,10)){
    const kind=group===c.exact?'exact-witness':'family-positions',q=a.query(0,[{kind,id:e.id}]).alternatives.find(x=>x.id===alt.id).window;
    assert.equal(q.joint.totalLowerMs.max>0,e.observedOptimal);checks++;
   }
  }
 }
 const old={birthDate:'1905-03-18',birthTime:'',zone:'Asia/Seoul',dayRule:'midnight',daeunDirection:'forward'},o={start:'2025-07-06',end:'2025-07-06',time:'12:00',windowEnd:'13:00',zone:'Asia/Seoul'},m=prepare(old,o);
 const relaxed=m.catalog(0,'all');assert.equal(relaxed.actualRosters,0);assert.ok(relaxed.relaxedRosters>0);assert.ok(relaxed.exact.every(x=>!x.observedDetected&&!x.observedOptimal&&x.relaxedDetected));
 const observed=m.catalog(0,'natal');assert.ok(observed.actualRosters>0);assert.equal(observed.relaxedRosters,0);assert.ok(observed.exact.every(x=>x.observedDetected&&!x.relaxedDetected));
 const chosen=relaxed.families.find(x=>x.id==='six-harmony/day/daeun');assert.ok(chosen.relaxedOptimal);assert.equal(m.query(0,[family(chosen.id)]).joint.totalLowerMs.max,0);
 assert.equal(m.catalog(0,'bad').status,'withheld');assert.equal(m.catalog(-1).status,'withheld');console.log({catalogueChecks:checks,relaxedRosters:relaxed.relaxedRosters,actualNatalRosters:observed.actualRosters});
});
