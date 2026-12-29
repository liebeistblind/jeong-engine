import test from 'node:test';import assert from 'node:assert/strict';
import {patternContactReserveFromPillars as raw,preparePatternContactReserve as prep} from './pattern-contact-reserve.mjs';
import {dayPillarReferenceFor as p,natalRecordedMinuteDomainFor,natalClockCoverageFor} from './index.mjs';
const stems='Gap Eul Byeong Jeong Mu Gi Gyeong Sin Im Gye'.split(' '),branches='Ja Chuk In Myo Jin Sa O Mi Sin Yu Sul Hae'.split(' '),slots=['carryover','intermediate','principal'],pos=['year','month','day','hour'];
const hidden=[[8,null,9],[9,7,5],[4,2,0],[0,null,1],[1,9,4],[4,6,2],[2,5,3],[3,1,5],[4,8,6],[6,null,7],[7,3,4],[4,0,8]];
const ph=s=>Math.floor(s/2),p0=(s,b)=>p(stems[s],branches[b]),sig=c=>pos.map(k=>c[k].pillar).join('|');
function independent(c,mode){
 const s=pos.map(k=>stems.indexOf(c[k].stem)),m=branches.indexOf(c.month.branch),d=s[2],edges=[];
 for(let i=0;i<4;i++)for(let j=i+1;j<4;j++)if((mode==='all'||j===i+1)&&Math.abs(s[i]-s[j])===5)edges.push([i,j]);
 let best=-1,rows=[];
 for(let mask=0;mask<1<<edges.length;mask++){let placed=[],n=0,valid=true;for(let i=0;i<edges.length;i++)if(mask>>i&1){if(edges[i].some(x=>placed.includes(x))){valid=false;break;}placed.push(...edges[i]);n++;}if(!valid)continue;if(n>best){best=n;rows=[];}if(n===best)rows.push(placed.map(x=>pos[x]+'/stem/visible').sort());}
 const candidates=hidden[m].flatMap((t,i)=>{
  if(t===null||ph(t)===ph(d)||i===0&&t===4&&(m===2||m===8))return [];
  const exposures=pos.flatMap((k,index)=>index!==2&&s[index]===t?[k+'/stem/visible']:[]);if(!exposures.length)return [];
  const exact=[],same=[];for(const k of pos){if(k==='month')continue;hidden[branches.indexOf(c[k].branch)].forEach((x,j)=>{if(x===t)exact.push(k+'/branch/'+slots[j]);else if(x!==null&&ph(x)===ph(t))same.push(k+'/branch/'+slots[j]);});}
  return [{stem:stems[t],phase:ph(t),exposures,exact,same}];
 });return {rows,candidates};
}
function check(c){
 const r=raw(c);assert.equal(r.status,'checked-pattern-contact-reserve',r.reason);assert.equal(r.signature,sig(c));
 let allocs=0,allocated=0,pairs=0,pathBlocked=0,pathAvailable=0;
 for(const mode of ['all','direct']){
  const o=independent(c,mode),model=r.models[mode];assert.equal(model.allocationCount,o.rows.length);
  assert.deepEqual(model.assignments.map(a=>a.occupied.slice().sort().join('|')).sort(),o.rows.map(a=>a.join('|')).sort());
  for(const candidate of r.candidates){const x=o.candidates.find(x=>x.stem===candidate.stem);assert.ok(x);assert.deepEqual(candidate.exposures,x.exposures);assert.deepEqual(candidate.outsideMonthExact,x.exact);assert.deepEqual(candidate.outsideMonthSamePhase,x.same);}
  assert.equal(o.candidates.length,r.candidates.length);
  for(const a of model.assignments){
   for(const x of a.roles){const s=r.candidates.find(c=>c.category===x.category),free=s.exposures.filter(id=>!a.occupied.includes(id));assert.deepEqual(x.available,free);assert.deepEqual(x.allocated,s.exposures.filter(id=>a.occupied.includes(id)));allocated+=x.allocated.length;}
   for(const x of a.paths){const s=r.candidates.find(c=>c.category===x.from),t=r.candidates.find(c=>c.category===x.to),oo=o.candidates.find(c=>c.stem===s.stem),tt=o.candidates.find(c=>c.stem===t.stem);assert.equal((tt.phase+5-oo.phase)%5,1);const free=s.exposures.filter(id=>!a.occupied.includes(id)),target=t.exposures.filter(id=>!a.occupied.includes(id));assert.deepEqual(x.availableGeneratingWitnesses,free.map(id=>[id,t.targetId]));assert.deepEqual(x.targetAvailable,target);assert.equal(x.state,free.length&&target.length?'available-in-hypothesis':'excluded-by-allocation');pathBlocked+=x.state==='excluded-by-allocation';pathAvailable+=x.state==='available-in-hypothesis';pairs++;}
   allocs++;
  }
 }return {allocs,allocated,pairs,pathBlocked,pathAvailable};
}
test('independent finite graph oracle checks exact maximum disjoint allocations and preserved outside-month roots',()=>{
 const sums={allocs:0,allocated:0,pairs:0,pathBlocked:0,pathAvailable:0};let charts=0;
 for(let d=0;d<10;d++)for(let m=0;m<12;m++)for(let y=0;y<10;y++)for(let h=0;h<10;h++){
  const c={day:p0(d,d%2),month:p0((m+y*2)%10,m),year:p0(y,(m*2+y%2)%12),hour:p0(h,(m*4+h%2)%12)},a=check(c);
  for(const k of Object.keys(sums))sums[k]+=a[k];charts++;
 }
 assert.equal(charts,12000);assert.ok(sums.allocated&&sums.pathBlocked&&sums.pathAvailable);console.log({charts,...sums});
});
test('actual retained natal candidates and explicit allocation mode preserve joint vs independent availability',()=>{
 const base={zone:'Asia/Seoul',dayRule:'midnight'},births=[];
 for(let m=1;m<=12;m++)for(const birthTime of ['','00:10','08:10','16:10'])births.push({...base,birthDate:'1994-'+String(m).padStart(2,'0')+'-18',birthTime});
 births.push({...base,birthDate:'1994-02-14',birthTime:'10:10'},{...base,birthDate:'1994-04-05',birthTime:'09:31'});
 let charts=0,checks=0,blocked=0,available=0,rootDifference=0,modeDifferent=0;
 for(const b of births){const m=prep(b);assert.equal(m.status,'prepared-pattern-contact-reserve',m.reason);const view=m.overview(),domain=b.birthTime?natalRecordedMinuteDomainFor(b).rows.map(r=>r.pillars):natalClockCoverageFor(b).charts,cases=new Map(domain.map(c=>[sig(c),c]));assert.equal(view.rows.length,cases.size);charts+=cases.size;
  for(const r of view.rows){
   const c=cases.get(r.signature);check(c);
   for(const pair of r.pairs.filter(p=>p.relation==='generation')){
    const from=r.candidates.find(a=>a.category===pair.from),to=r.candidates.find(a=>a.category===pair.to);
    const states=[];
    for(const mode of ['all','direct']){
     const independentRow=independent(c,mode),x=independentRow.candidates.find(a=>a.stem===from.stem),y=independentRow.candidates.find(a=>a.stem===to.stem);
     const f=(ids,occupied)=>ids.some(id=>!occupied.includes(id)),joint=independentRow.rows.filter(o=>f(x.exposures,o)&&f(y.exposures,o)).length;
     const actual=m.query({mode,from:pair.from,to:pair.to}).rows.find(x=>x.signature===r.signature);assert.equal(actual.joint,joint);assert.equal(actual.allocationCount,independentRow.rows.length);assert.equal(actual.source,independentRow.rows.filter(o=>f(x.exposures,o)).length);assert.equal(actual.target,independentRow.rows.filter(o=>f(y.exposures,o)).length);
     const ext=m.query({mode,from:pair.from,to:pair.to,externalRoots:true}).rows.find(x=>x.signature===r.signature);assert.equal(ext.joint,x.exact.length&&y.exact.length?joint:0);
     rootDifference+=actual.joint!==ext.joint;blocked+=actual.joint===0;available+=actual.joint>0;states.push(actual.state);checks++;
    }modeDifferent+=states[0]!==states[1];
   }
  }
 }
 assert.ok(checks&&blocked&&available&&rootDifference);console.log({birthInputs:births.length,charts,checks,blocked,available,rootDifference,modeDifferent});
});
test('actual nonadjacent stem combination changes modeled reserve without deleting the observed generation or root',()=>{
 const b={zone:'Asia/Seoul',dayRule:'midnight',birthDate:'1991-10-13',birthTime:'00:10'},model=prep(b),r=model.overview().rows[0];
 assert.equal(r.signature,'Sin Mi|Mu Sul|Byeong Jin|Mu Ja');assert.equal(r.proposal.primary,'eating-god');assert.deepEqual(r.proposal.secondary,['direct-wealth']);
 const requirement={from:'eating-god',to:'direct-wealth'},all=model.query({...requirement,mode:'all'}).rows[0],direct=model.query({...requirement,mode:'direct'}).rows[0];
 assert.equal(all.observedGeneration,true);assert.equal(direct.observedGeneration,true);assert.deepEqual([all.source,all.target,all.joint],[1,0,0]);assert.deepEqual([direct.source,direct.target,direct.joint],[1,1,1]);
 assert.deepEqual(all.targetOutsideExact,direct.targetOutsideExact);assert.equal(r.actualContactEffect,'not-established');assert.equal(model.query({...requirement,mode:'bogus'}).status,'withheld');
 console.log({signature:r.signature,all:[all.source,all.target,all.joint],adjacent:[direct.source,direct.target,direct.joint],actualGeneratingWitnessesRetained:r.pairs.find(x=>x.from==='eating-god'&&x.to==='direct-wealth').evidence.length});
});
