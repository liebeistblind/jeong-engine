import {test} from 'node:test';
import assert from 'node:assert/strict';
import {chart,hiddenStemsFor} from './index.mjs';
import {commonNatalPositions} from './natal-confirmation.mjs';
import {confirmedMonthBranchMarkersFor} from './month-branch-markers.mjs';

const common={zone:'Asia/Seoul',seunYear:2024,wolunYear:2024,wolunOrdinal:3,ilunDate:'2024-04-14',ilunTime:'12:00'};
const cases=[
 ['1994-03-18','late-rat',{year:'confirmed',month:'confirmed',day:'ambiguous',hour:'unknown'},['10:10','23:30']],
 ['2024-03-05','midnight',{year:'confirmed',month:'ambiguous',day:'confirmed',hour:'unknown'},['09:00','18:00']],
 ['2024-02-04','midnight',{year:'ambiguous',month:'ambiguous',day:'confirmed',hour:'unknown'},['09:00','18:00']],
];
for(const [birthDate,dayRule,statuses,clocks] of cases){
 test('Partial period comparisons keep only unanimous natal positions: '+birthDate,()=>{
  const input={...common,birthDate,dayRule};
  const unresolved=chart(input);
  assert.equal(unresolved.pillars,null);
  assert.equal(unresolved.natalInteractions,null);
  assert.deepEqual(unresolved.candidateAgreement.statuses,statuses);
  const confirmed=Object.keys(statuses).filter(k=>statuses[k]==='confirmed');
  const sources=clocks.map(birthTime=>chart({...input,birthTime}));
  for(const name of ['seun','wolun','ilun']){
   const o=unresolved[name];
   assert.equal(o.status,'natal-unresolved');
   assert.equal(o.byPillar,null);
   assert.equal(o.cheonbok,null);
   assert.deepEqual(o.positionStatus,statuses);
   assert.deepEqual(Object.keys(o.confirmedByPillar),confirmed);
   for(const p of confirmed)for(const source of sources){
    assert.deepEqual(o.confirmedByPillar[p],source[name].byPillar[p]);
   }
  }
  const k=Object.keys(statuses).find(p=>statuses[p]==='ambiguous');
  assert.notEqual(sources[0].pillars[k].pillar,sources[1].pillars[k].pillar);
  assert.equal(chart({...input,birthTime:'12:00'}).candidateAgreement,undefined);
 });
}

test('Natal interactions among unanimous positions are separated from the full natal scan',()=>{
 for(const [birthDate,dayRule,statuses,clocks] of cases){
  const input={birthDate,dayRule,zone:'Asia/Seoul'};
  const r=chart(input), partial=r.confirmedNatalInteractions;
  assert.equal(r.natalInteractions,null);
  const confirmed=Object.keys(statuses).filter(p=>statuses[p]==='confirmed');
  const pinned={...statuses};
  assert.deepEqual(partial.positionStatus,pinned);
  assert.deepEqual(partial.unknownPositions,Object.keys(statuses).filter(p=>!confirmed.includes(p)));
  for(const birthTime of clocks){
   const known=chart({...input,birthTime});
   const within=known.natalInteractions.events.filter(e=>e.participants.every(p=>confirmed.includes(p.position)));
   assert.deepEqual(partial.events,within);
   assert.equal(known.confirmedNatalInteractions,undefined);
  }
 }
 const worked=chart({birthDate:'1994-03-18',dayRule:'late-rat'});
 assert.deepEqual(worked.confirmedNatalInteractions.events.map(e=>e.id),['six-harmony']);
});

test('A branch can be agreed without promoting a different stem into a confirmed whole pillar',()=>{
 const a={year:{pillar:'Gap Ja',stem:'Gap',branch:'Ja'}};
 const b={year:{pillar:'Byeong Ja',stem:'Byeong',branch:'Ja'}};
 const found=commonNatalPositions([a,b]);
 assert.equal(found.statuses.year,'ambiguous');
 assert.equal(found.pillars.year,null);
 assert.deepEqual(found.signs.year.branch,{value:'Ja',status:'confirmed'});
 assert.deepEqual(found.signs.year.stem,{value:null,status:'ambiguous'});
 assert.equal(found.signs.hour.branch.status,'unknown');
});

test('Hidden Stems retain confirmed branch rosters, not a guessed role or a full-chart count',()=>{
 for(const [birthDate,dayRule] of cases){
  const r=chart({birthDate,dayRule,zone:'Asia/Seoul'});
  assert.equal(r.hiddenStems,null);
  assert.equal(r.tenGods,null);
  assert.equal(r.summary,null);
  const partial=r.confirmedHiddenStems;
  for(const [position,{branch}] of Object.entries(r.candidateAgreement.signs)){
   assert.equal(partial.positionStatus[position],branch.status);
   assert.equal(partial.branches[position],branch.value);
   assert.deepEqual(partial.byPillar[position],branch.value?hiddenStemsFor(branch.value):null);
  }
 }
 const resolved=chart({birthDate:'1994-03-18',birthTime:'10:10'});
 assert.equal(resolved.confirmedHiddenStems,undefined);
});

test('Partial Ten Gods require a confirmed day stem and compare each separately confirmed sign',()=>{
 for(const [birthDate,dayRule,expected,clocks] of cases){
  const input={birthDate,dayRule,zone:'Asia/Seoul'};
  const r=chart(input);
  assert.equal(r.tenGods,null);
  assert.equal(r.summary,null);
  const known=r.confirmedTenGods;
  if(expected.day==='ambiguous'){
   assert.equal(known,null);
   continue;
  }
  assert.equal(known.scope,'confirmed-signs-only');
  assert.equal(known.familyCounts,null);
  assert.equal(known.anchor.stem,'Mu');
  for(const time of clocks){
   const full=chart({...input,birthTime:time}).tenGods;
   for(const [p,signs] of Object.entries(r.candidateAgreement.signs)){
    const k=known.byPillar[p],reference=full.byPillar[p];
    assert.deepEqual(k.targetStatus,{stem:signs.stem.status,branch:signs.branch.status});
    assert.deepEqual(k.visible,signs.stem.value?reference.visible:null);
    assert.deepEqual(k.hidden,signs.branch.value?reference.hidden:[]);
    assert.deepEqual(k.principal,signs.branch.value?reference.principal:null);
   }
  }
 }
 const resolved=chart({birthDate:'1994-03-18',birthTime:'10:10'});
 assert.equal(resolved.confirmedTenGods,undefined);
 assert.ok(resolved.tenGods.familyCounts);
});

test('The reading guide compares layers with different prerequisites on two unresolved dates',()=>{
 const known=chart({birthDate:'2024-03-05',zone:'Asia/Seoul'});
 const unresolved=chart({birthDate:'1994-03-18',dayRule:'late-rat',zone:'Asia/Seoul'});
 assert.equal(known.pillars,null);
 assert.equal(known.confirmedTenGods.anchor.stem,'Mu');
 assert.deepEqual(Object.keys(known.confirmedHiddenStems.byPillar).filter(k=>known.confirmedHiddenStems.byPillar[k]),['year','day']);
 assert.deepEqual(Object.keys(known.confirmedTwelveStages.views.fireEarth.byPillar).filter(k=>known.confirmedTwelveStages.views.fireEarth.byPillar[k]),['year','day']);
 assert.equal(known.confirmedTenGods.familyCounts,null);
 assert.equal(unresolved.confirmedTenGods,null);
 assert.equal(unresolved.confirmedTwelveStages,null);
 assert.ok(unresolved.confirmedHiddenStems.byPillar.year);
 assert.deepEqual(Object.keys(unresolved.confirmedVoidBranches.views),['year']);
});

test('Confirmed signs, branch markers, Gongmang and Cheonbok agree with sampled times',()=>{
 const clocks=Array.from({length:48},(_,i)=>String(Math.floor(i/2)).padStart(2,'0')+(i%2?':30':':00'));
 for(const [birthDate,dayRule] of cases){
  const input={...common,birthDate,dayRule};
  const partial=chart(input);
  for(const birthTime of clocks){
   const full=chart({...input,birthTime});
   const timedPillars=full.pillars;
   for(const [position,signs] of Object.entries(partial.candidateAgreement.signs)){
    if(position==='hour')continue;
    for(const kind of ['stem','branch'])if(signs[kind].value!==null){
     assert.equal(signs[kind].value,timedPillars[position][kind],birthDate+' '+birthTime+' '+position+' '+kind);
    }
   }
   for(const [ref,view] of Object.entries(partial.confirmedBranchMarkers?.views??{})){
    assert.equal(view.anchor,full.twelveSpirits.views[ref].anchor);
    for(const [p,row] of Object.entries(view.byPillar))if(row)assert.deepEqual(row,full.twelveSpirits.views[ref].byPillar[p]);
   }
   for(const [ref,view] of Object.entries(partial.confirmedVoidBranches.views)){
    assert.deepEqual(view.branches,full.voidBranches.views[ref].branches);
    for(const [p,row] of Object.entries(view.byPillar))if(row)assert.deepEqual(row,full.voidBranches.views[ref].byPillar[p]);
   }
   for(const name of ['seun','wolun','ilun']){
    if(partial[name].confirmedCheonbok)assert.deepEqual(partial[name].confirmedCheonbok,full[name].cheonbok);
   }
  }
 }
});

test('Day-stem marker rosters retain confirmed targets and independent interpretations',()=>{
 const input={birthDate:'2024-03-05',zone:'Asia/Seoul'};
 const partial=chart(input);
 assert.equal(partial.dayStemMarkers,null);
 const {markers,positionStatus}=partial.confirmedDayStemMarkers;
 const normal=chart({...input,birthTime:'18:00'}).dayStemMarkers;
 assert.equal(markers.length,18);
 assert.deepEqual(markers.map(marker=>marker.id),normal.map(marker=>marker.id));
 assert.deepEqual(positionStatus,{year:'confirmed',month:'ambiguous',day:'confirmed',hour:'unknown'});
 function testView(view,expected){
  assert.deepEqual(view.anchor,expected.anchor);
  assert.deepEqual(view.branches,expected.branches);
  for(const [p,state] of Object.entries(positionStatus))assert.deepEqual(view.byPillar[p],state==='confirmed'?expected.byPillar[p]:null);
 }
 for(const [i,marker] of markers.entries()){
  testView(marker,normal[i]);
  if(marker.comparisons){
   assert.equal(marker.comparisons.length,2);
   marker.comparisons.forEach((view,j)=>testView(view,normal[i].comparisons[j]));
  }
 }
 assert.equal(chart({...input,dayRule:'late-rat'}).confirmedDayStemMarkers,null);
});

test('Month-branch markers compare the confirmed sign of the required type',()=>{
 const input={birthDate:'1994-03-18',zone:'Asia/Seoul',dayRule:'late-rat'};
 const partial=chart(input);
 assert.equal(partial.monthBranchMarkers,null);
 const {markers,positionStatus}=partial.confirmedMonthBranchMarkers;
 const full=chart({...input,birthTime:'10:10'}).monthBranchMarkers;
 assert.deepEqual(markers.map(({id,target})=>[id,target.kind]),[
  ['cheondeok','branch'],['woldeok','stem'],['cheonui','branch'],['gochosal','branch']]);
 for(const [i,m] of markers.entries()){
  for(const [p,states] of Object.entries(positionStatus)){
   assert.deepEqual(m.byPillar[p],states[m.target.kind]==='confirmed'?full[i].byPillar[p]:null);
  }
 }
 assert.equal(chart({birthDate:'2024-03-05',zone:'Asia/Seoul'}).confirmedMonthBranchMarkers,null);
 const pair=(stem,branch)=>({stem,branch,pillar:stem+' '+branch});
 const month=pair('Eul','Myo');
 const sameBranch=commonNatalPositions([{month,day:pair('Gap','Sin')},{month,day:pair('Mu','Sin')}]);
 const x=confirmedMonthBranchMarkersFor(sameBranch);
 assert.deepEqual(x.markers.find(m=>m.id==='cheondeok').byPillar.day,{sign:'Sin',match:true});
 assert.equal(x.markers.find(m=>m.id==='woldeok').byPillar.day,null);
});
