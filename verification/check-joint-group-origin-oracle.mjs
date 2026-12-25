import assert from 'node:assert/strict';
import {analyzeRelationship} from '../packages/pillars-core/relationship-analysis.mjs';
import {natalClockCoverageFor} from '../packages/pillars-core/index.mjs';
const dates=['1998-03-10','1998-03-18','1994-03-18','1994-05-01','1994-05-10','1994-02-04','1994-01-07','1994-01-10','1994-04-05','1990-07-15','2000-01-01','1988-07-01'];
const births=dates.flatMap(birthDate=>['','08:10'].map(birthTime=>({birthDate,birthTime,dayRule:'midnight',zone:'Asia/Seoul'})));
const pos=['year','month','day','hour'],cache=new Map();function domain(input,result,who){
 const known=pos.map(p=>result.rootExposure[who+'Witnesses'][p+'/branch']?.branch??null);
 if(known.every(Boolean))return [known];
 const k=JSON.stringify(input);if(!cache.has(k))cache.set(k,natalClockCoverageFor(input).charts.map(c=>pos.map(p=>c[p].branch)));
 const rows=cache.get(k);assert.ok(rows.length);assert.ok(rows.every(c=>known.every((x,i)=>!x||x===c[i])));return rows;
}
const origin=(base,other,g)=>{
 const missing=g.signs.filter(x=>!base.includes(x));
 return missing.length===0?'already-natal':missing.length===1&&other.includes(missing[0])?'partner-completes':'no-completing-triplet';
};
const counts={};let pairs=0,groups=0,comparisons=0,states=0,fullPairsEvaluated=0;
for(let i=0;i<births.length;i++)for(let j=i+1;j<births.length;j++){
 const a=births[i],b=births[j];if(a.birthTime&&b.birthTime)continue;pairs++;
 const r=analyzeRelationship(a,b),v=r.jointGroupOrigins;
 const A=domain(a,r,'a'),B=domain(b,r,'b'),gs=r.branchGroups.origins.filter(g=>['three-harmony','seasonal-meeting'].includes(g.id));
 groups+=gs.length;assert.equal(v.status,gs.length<2?'withheld':'checked-joint-origin-patterns');assert.equal(v.comparisons.length,gs.length<2?0:gs.length*(gs.length-1)/2);
 for(let x=0;x<gs.length;x++)for(let y=x+1;y<gs.length;y++){
  const g=gs[x],h=gs[y],c=v.comparisons.find(c=>c.first===g.id+'/'+g.signs.join('/')&&c.second===h.id+'/'+h.signs.join('/'));assert.ok(c);
  const tuples=new Set();for(const Achart of A)for(const Bchart of B){
   const tuple={a:[origin(Achart,Bchart,g),origin(Achart,Bchart,h)],b:[origin(Bchart,Achart,g),origin(Bchart,Achart,h)]};tuples.add(JSON.stringify(tuple));fullPairsEvaluated++;
  }
  assert.deepEqual(new Set(c.states.map(JSON.stringify)),tuples);comparisons++;states+=tuples.size;
  for(const p of ['a','b'])for(const [condition,label] of [['alreadyNatal','already-natal'],['partnerCompletes','partner-completes']]){
   const all=[...tuples].map(x=>JSON.parse(x)[p]);
   const first=all.some(x=>x[0]===label),second=all.some(x=>x[1]===label),both=all.some(x=>x[0]===label&&x[1]===label);
   const status=first&&second?(both?'jointly-supported':'separate-candidates-only'):first?'first-only':second?'second-only':'neither';
   assert.equal(c.explanations[p][condition],status);counts[status]=(counts[status]??0)+1;
  }
 }
}
assert.equal(pairs,210);assert.equal(groups,112);assert.equal(comparisons,12);assert.equal(states,43);assert.equal(fullPairsEvaluated,540);
console.log(JSON.stringify({pairs,groups,comparisons,states,fullPairsEvaluated,counts,independentExactWholeChartPairOracle:true},null,2));
