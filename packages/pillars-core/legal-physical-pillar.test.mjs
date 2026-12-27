import test from 'node:test';
import assert from 'node:assert/strict';
import {isLegalPhysicalPillar,pillarPairMarkersForChart,confirmedPillarPairMarkersFor,pillarPairMarkerEvidenceForPeriod} from './pillar-pair-markers.mjs';

const stems='Gap Eul Byeong Jeong Mu Gi Gyeong Sin Im Gye'.split(' ');
const branches='Ja Chuk In Myo Jin Sa O Mi Sin Yu Sul Hae'.split(' ');
const positions=['year','month','day','hour'];
const cycle=new Set(Array.from({length:60},(_,i)=>stems[i%10]+' '+branches[i%12]));
const row=(rows,id)=>rows.find(m=>m.id===id);
const recorded=new Set(['Gap Hae','Eul Ja','Byeong In','Jeong Myo','Mu Sa','Gi O','Gyeong Jin','Gyeong Sul','Sin Mi','Sin Chuk','Im Sin','Gye Yu']);
const principal=(stem,branch)=>({stem,branch,match:true});
const agreementFor=(pillars)=>({pillars,statuses:Object.fromEntries(positions.map(p=>[p,pillars[p]?'confirmed':'unknown'])),signs:Object.fromEntries(positions.map(p=>[p,Object.fromEntries(['stem','branch'].map(k=>[k,{value:pillars[p]?.[k]??null,status:pillars[p]?.[k]?'confirmed':'unknown'}]))]))});
test('all 120 written stem and branch pairs agree with the independent sixty-cycle oracle',()=>{
 let legal=0,invalid=0;const hit=[];
 for(const stem of stems)for(const branch of branches){
  const p={stem,branch},id=stem+' '+branch,valid=cycle.has(id);
  assert.equal(isLegalPhysicalPillar(stem,branch),valid);
  valid?legal++:invalid++;
  for(const position of positions){
   const pillars={day:{stem:'Gap',branch:'Ja'},[position]:p};
   const rows=pillarPairMarkersForChart(pillars,principal);
   const hyosin=row(rows,'hyosin');
   if(valid){
    for(const m of rows)if(m.byPillar[position]?.status!=='out-of-scope')assert.equal(typeof m.byPillar[position].match,'boolean');
    assert.equal(hyosin.byPillar[position].match,recorded.has(id));
    assert.deepEqual(hyosin.principalComparison.byPillar[position],principal(stem,branch));
    if(position==='day'&&hyosin.byPillar.day.match)hit.push(id);
   }else{
    for(const m of rows)assert.ok(m.byPillar[position]===null||m.byPillar[position].status==='out-of-scope');
    assert.equal(hyosin.principalComparison.byPillar[position],null);
    const signs=row(rows,'hyeonchim').signComparison;
    assert.ok(!signs.occurrences.some(x=>x.position===position)&&signs.unknownPositions.includes(position));
    const c=confirmedPillarPairMarkersFor(agreementFor(pillars),principal);
    const ch=row(c.markers,'hyosin');
    if(position==='day'){assert.equal(hyosin.dayStemView,null);assert.equal(ch.dayStemView,null);}
    else{assert.equal(hyosin.dayStemView.byPillar[position],null);assert.equal(ch.dayStemView.byPillar[position],null);}
    assert.ok(!row(c.markers,'hyeonchim').signComparison.occurrences.some(x=>x.position===position));
   }
  }
  assert.ok(pillarPairMarkerEvidenceForPeriod(p).every(m=>valid?typeof m.evidence?.match==='boolean':m.evidence===null));
 }
 assert.equal(legal,60);assert.equal(invalid,60);
 assert.deepEqual(hit.sort(),[...recorded].filter(p=>cycle.has(p)).sort());
});
test('partial signs can support the independent day-stem rule, never a full-pair match',()=>{
 const p={day:{stem:'Gap'},hour:{branch:'Hae'}};
 for(const rows of [pillarPairMarkersForChart(p,principal),confirmedPillarPairMarkersFor(agreementFor(p),principal).markers]){
  const h=row(rows,'hyosin');
  assert.equal(h.byPillar.day,null);assert.equal(h.byPillar.hour,null);
  assert.equal(h.principalComparison.byPillar.hour,null);
  assert.deepEqual(h.dayStemView.byPillar.hour,principal('Gap','Hae'));
  assert.equal(h.dayStemView.byPillar.day,null);
 }
 const bad={day:{stem:'not-a-stem'},hour:{branch:'not-a-branch'}};
 assert.equal(row(pillarPairMarkersForChart(bad,principal),'hyosin').dayStemView,null);
});
test('the impossible Gap-Hae whole pair never blocks a valid separate Gap Day to Eul-Hae contact',async()=>{
 const {hyosinPrincipalFor}=await import('./index.mjs');
 const day={stem:'Gap',branch:'Ja'},hour={stem:'Eul',branch:'Hae'};
 const valid=row(pillarPairMarkersForChart({day,hour},hyosinPrincipalFor),'hyosin');
 const invalid=row(pillarPairMarkersForChart({day,hour:{stem:'Gap',branch:'Hae'}},hyosinPrincipalFor),'hyosin');
 assert.deepEqual(valid.dayStemView.byPillar.hour,{stem:'Im',role:'Indirect Resource',match:true});
 assert.equal(valid.byPillar.hour.match,false);
 assert.equal(invalid.byPillar.hour,null);
 assert.equal(invalid.dayStemView.byPillar.hour,null);
 const partial=row(pillarPairMarkersForChart({day,month:{branch:'Hae'}},hyosinPrincipalFor),'hyosin');
 assert.equal(partial.byPillar.month,null);
 assert.deepEqual(partial.dayStemView.byPillar.month,{stem:'Im',role:'Indirect Resource',match:true});
 assert.equal(partial.dayStemView.byPillar.hour,null);
});
test('compact natal marker index follows the primary Day-stem Hyosin rule, not the legacy fixed pair',async()=>{
 const {chart,natalMarkerIndexFor}=await import('./index.mjs');
 const birth={birthDate:'1998-03-18',zone:'Asia/Seoul'};
 const read=time=>chart({...birth,birthTime:time});
 const a=read('22:10'),b=read('14:10'),c=read('');
 const h=r=>row(r.pillarPairMarkers??r.confirmedPillarPairMarkers.markers,'hyosin');
 assert.equal(h(a).byPillar.hour.match,false);assert.equal(h(a).dayStemView.byPillar.hour.match,true);
 assert.equal(h(b).byPillar.hour.match,true);assert.equal(h(b).dayStemView.byPillar.hour.match,false);
 const hit=r=>natalMarkerIndexFor(r).byPillar.hour.filter(x=>x.id==='hyosin');
 assert.deepEqual(hit(a),[{id:'hyosin',profile:'kr-hyosin-day-stem-indirect-resource@1',scope:'day-stem-principal',section:'pillar-pair-markers',anchor:'Gap',principalStem:'Im'}]);
 assert.deepEqual(hit(b),[]);assert.deepEqual(hit(c),[]);
});
test('compact Hyosin exactly equals the primary chart evidence across known and unknown birth time cases',async()=>{
 const {chart,natalMarkerIndexFor}=await import('./index.mjs');let checks=0,positive=0,legacyDiff=0;
 for(const birthDate of ['1998-03-18','1994-04-05','1994-03-18','2024-02-04','1988-07-01','2000-01-01','2026-12-27','2017-02-26'])for(const birthTime of ['02:10','06:10','10:10','14:10','22:10','']){
  const reading=chart({birthDate,birthTime,zone:'Asia/Seoul',dayRule:'late-rat'}),index=natalMarkerIndexFor(reading),primary=row(reading.pillarPairMarkers??reading.confirmedPillarPairMarkers.markers,'hyosin');
  for(const p of positions){
   const proof=primary.dayStemView?.byPillar[p],expected=proof?.match===true;
   const found=index.byPillar[p].filter(x=>x.id==='hyosin');
   assert.equal(found.length,+expected);
   if(expected){assert.equal(found[0].profile,primary.dayStemView.profile);assert.equal(found[0].anchor,primary.dayStemView.anchor);assert.equal(found[0].principalStem,proof.stem);positive++;}
   legacyDiff+=Number((primary.byPillar[p]?.match===true)!==expected);checks++;
  }
 }
 assert.equal(checks,192);assert.equal(positive,12);assert.equal(legacyDiff,26);
});
