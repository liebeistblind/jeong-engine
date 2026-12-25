import assert from 'node:assert/strict';
import {reviewCandidateDates} from '../packages/pillars-core/date-review.mjs';
import {restoreOccupiedGroupWindow} from '../packages/pillars-core/date-occupied-group-collector.mjs';
import {occupiedGroupNecessityFor} from '../packages/pillars-core/date-review.mjs';
const births=[['1994-01-07','00:10','midnight'],['1994-03-18','10:10','midnight'],['1998-03-10','00:10','midnight'],['1994-05-10','08:10','midnight'],['1994-03-18','','late-rat']].map(([birthDate,birthTime,dayRule])=>({birthDate,birthTime,dayRule,zone:'Asia/Seoul',daeunDirection:'forward'}));
const levels=['daeun','seun','wolun','ilun'],pos=['year','month','day','hour'],categories=['globallyRequiredMs','checkedScopeRequiredMs','alternativeMs','checkedNotUsedMs','unavailableMs','natalCompleteMs','unresolvedMs','groupAbsentMs'];
let rows=0,groups=0,segments=0,continuous=0,changed=0,noSingle=0,requiredChanged=0;
for(const b of births)for(const month of ['06','07','08']){
 const r=reviewCandidateDates(b,{start:'2024-'+month+'-01',end:'2024-'+month+'-14',zone:'Asia/Seoul',time:'22:00',windowEnd:'02:00',endDayOffset:1});
 const natal=pos.map(p=>r.rootExposureEvidence.natalWitnesses[p+'/branch']?.branch??null);
 for(const row of r.rows){
  rows++;const w=restoreOccupiedGroupWindow(row.occupiedGroupWindow,r.occupiedGroupEvidence),v=occupiedGroupNecessityFor(row.occupiedGroupWindow,r.occupiedGroupEvidence);
  assert.equal(v.status,'compared');assert.equal(w.elapsedMs,v.elapsedMs);assert.equal(w.groups.length,v.groups.length);
  for(const group of w.groups){groups++;const g=v.groups.find(g=>g.id===group.id&&g.phase===group.phase);assert.ok(g);
   const allDurations=Object.fromEntries(levels.map(l=>[l,Object.fromEntries(categories.map(k=>[k,0]))]));
   const missing=group.signs.filter(s=>!natal.includes(s)),unconfirmedNatal=natal.filter(x=>x===null).length;
   const perSlice=[];
   for(const s of w.slices){
    segments++;const record=r.rootExposureEvidence.records[s.recordRef];const available=levels.map(l=>Object.values(record.witnessRefs).find(x=>x.source===l&&x.axis==='branch')?.branch??null);
    const used=new Set([...natal,...available].filter(Boolean));const deficit=group.signs.filter(x=>!used.has(x)).length,unknown=available.filter(x=>x===null).length;
    const checked=Array.from({length:16},(_,m)=>group.signs.every(sign=>natal.includes(sign)||available.some((v,i)=>v===sign&&(m&(1<<i)))));
    const minimal=checked.flatMap((ok,m)=>ok&&!levels.some((_,i)=>(m&(1<<i))&&checked[m^(1<<i)])?[m]:[]);
    const state=missing.length===0?'natal-complete':minimal.length?(unconfirmedNatal?'observed-with-unresolved-natal-completion':'timing-completion'):unknown+unconfirmedNatal===0?'checked-absent':deficit>unknown+unconfirmedNatal?'bounded-absent':'withheld';
    const expected=s.groups.find(x=>x.id===group.id&&x.phase===group.phase);assert.equal(expected.state,state);
    assert.deepEqual(new Set(expected.routes.map(z=>z.reduce((m,x)=>m|(1<<levels.indexOf(x.level)),0))),new Set(missing.length?minimal:[]));
    const required=state==='timing-completion'?levels.filter((_,i)=>minimal.every(m=>m&(1<<i))):null;
    for(const [i,l] of levels.entries()){
     const bit=1<<i;const cat=state==='natal-complete'?'natalCompleteMs':['checked-absent','bounded-absent'].includes(state)?'groupAbsentMs':state!=='timing-completion'?'unresolvedMs':available[i]===null?'unavailableMs':minimal.every(m=>m&bit)?unknown?'checkedScopeRequiredMs':'globallyRequiredMs':minimal.some(m=>m&bit)?'alternativeMs':'checkedNotUsedMs';
     allDurations[l][cat]+=s.elapsedMs;
    }
    const routeKeys=minimal.map(m=>levels.flatMap((l,i)=>m&(1<<i)?[l+'/'+available[i]]:[]).sort().join('|')).sort();
    perSlice.push({state,routeKeys,required,at:s.startUtc,unknown:levels.filter((l,i)=>available[i]===null)});
   }
   assert.deepEqual(g.levelDurations,allDurations);
   const full=perSlice.every(s=>s.state==='timing-completion');assert.equal(g.timingCompletionThroughout,full);
   const common=full?perSlice[0].routeKeys.filter(x=>perSlice.every(s=>s.routeKeys.includes(x))):null;
   assert.deepEqual(g.commonCheckedRoutesThroughout,common);assert.equal(g.unchangedCheckedRouteThroughout,full?common.length>0:null);
   const exchanges=[];for(let i=1;i<perSlice.length;i++){const a=perSlice[i-1],b=perSlice[i];if(a.required&&b.required&&JSON.stringify(a.required)!==JSON.stringify(b.required))exchanges.push({atUtc:b.at,before:a.required,after:b.required,beforeUncheckedLevels:a.unknown,afterUncheckedLevels:b.unknown});}
   assert.deepEqual(g.checkedRequirementChanges,exchanges);
   if(full&&w.slices.length>=2){continuous++;if(perSlice.some(x=>JSON.stringify(x.routeKeys)!==JSON.stringify(perSlice[0].routeKeys)))changed++;if(!common.length)noSingle++;if(exchanges.length)requiredChanged++;}
  }
 }
}
assert.equal(rows,210);assert.equal(groups,1092);assert.equal(continuous,31);assert.equal(changed,7);assert.equal(noSingle,1);assert.equal(requiredChanged,5);
console.log(JSON.stringify({rows,groups,segments,continuous,changed,noSingle,requiredChanged,independentPhysical16SubsetOracle:true},null,2));
