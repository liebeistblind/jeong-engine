import {readPatternRelationshipDirectionSummary} from './pattern-relationship-direction.mjs';
const states=['supported','excluded','unresolved'],meta={actualRelationshipEffect:'not-established',countsAreProbabilities:false,selectedBirthSecondA:null,selectedBirthSecondB:null,temperatureAltered:false,personIdentityAsserted:false},fail=reason=>({status:'withheld',reason,...meta});
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),and=xs=>xs.includes('excluded')?'excluded':xs.every(x=>x==='supported')?'supported':'unresolved';
function axis(rows,owner,basis){
 const key=owner.toLowerCase(),by=new Map();
 for(const r of rows){const signature=r[key],intervals=r['intervals'+owner];if(typeof signature!=='string'||by.has(signature)&&!same(by.get(signature).intervals,intervals))throw Error('inconsistent-independent-axis');by.set(signature,{signature,intervals});}
 const entries=[...by.values()],recorded=basis==='recorded-minute';
 if(!entries.length||!['recorded-minute','unknown-clock-candidate-grid'].includes(basis))throw Error('invalid-axis-basis');
 if(recorded){const flat=entries.flatMap(r=>r.intervals.map(t=>({...t,signature:r.signature}))).sort((a,b)=>Date.parse(a.startUtc)-Date.parse(b.startUtc));let end=Date.parse(flat[0].startUtc),start=end;for(const t of flat){const lo=Date.parse(t.startUtc),hi=Date.parse(t.endExclusiveUtc);if(lo!==end||hi<=lo||hi-lo!==t.elapsedMs)throw Error('invalid-axis-intervals');end=hi;}if(end-start!==60000)throw Error('incomplete-axis-minute');}
 else if(entries.some(r=>r.intervals!==null))throw Error('unknown-clock-candidate-not-time');
 return {owner,unit:recorded?'birth-millisecond':'whole-chart-candidate',elapsedMs:recorded?60000:null,entries};
}
/** For an explicitly chosen recipient axis, the conservative projection is
 * supported only if every possible counterpart chart supports the same
 * full query. Any conflicting/withheld counterpart state stays unresolved.
 * No product, sum, or probability of two independent birth-minute axes. */
export function projectPatternRelationshipOwner(result,request,owner){
 if(!['A','B'].includes(owner))return fail('explicit-owner-axis-required');
 const x=readPatternRelationshipDirectionSummary(result,request);if(x.status!=='checked-pattern-relationship-direction-summary')return fail(x.reason);
 try{
  const rows=x.rows,axes={A:axis(rows,'A',x.basisA),B:axis(rows,'B',x.basisB)},other=owner==='A'?'B':'A',a=owner.toLowerCase(),b=other.toLowerCase(),n=x.requirements.length;
  if(rows.length!==axes.A.entries.length*axes.B.entries.length||new Set(rows.map(r=>JSON.stringify([r.a,r.b]))).size!==rows.length)throw Error('incomplete-pair-domain');
  if(axes.A.elapsedMs!==null&&axes.B.elapsedMs!==null){
   const expected=rows.flatMap(r=>r.intervalsA.flatMap(a=>r.intervalsB.map(b=>[r.a,a.startUtc,a.endExclusiveUtc,r.b,b.startUtc,b.endExclusiveUtc,r.state]))).map(v=>JSON.stringify(v)).sort();
   const actual=x.minuteCoverage?.rectangles?.map(r=>JSON.stringify([r.a.signature,r.a.startUtc,r.a.endExclusiveUtc,r.b.signature,r.b.startUtc,r.b.endExclusiveUtc,r.state])).sort();
   if(!same(expected,actual))throw Error('canonical-independent-rectangles-disagree');
  }else if(x.minuteCoverage!==null)throw Error('mixed-unknown-pair-not-timed');

  if(rows.some(r=>r.profile!==x.profile||r.parts.length!==n||r.parts.some((p,i)=>p.recipient!==x.requirements[i].recipient||p.owner!==(p.recipient==='A'?'B':'A')||!states.includes(p.state))||and(r.parts.map(p=>p.state))!==r.state))throw Error('invalid-pair-condition-domain');
  const count=rs=>Object.fromEntries(states.map(s=>[s,rs.filter(r=>r.state===s).length]));
  if(!same(count(rows),x.joint)||x.individual.some((v,i)=>!same(v.counts,count(rows.map(r=>r.parts[i])))))throw Error('pair-count-mismatch');
  const projected=axes[owner].entries.map(r=>{
   const pairs=rows.filter(v=>v[a]===r.signature);
   if(pairs.length!==axes[other].entries.length||new Set(pairs.map(v=>v[b])).size!==pairs.length)throw Error('incomplete-counterpart-domain');
   const c=count(pairs),state=c.supported===pairs.length?'supported':c.excluded===pairs.length?'excluded':'unresolved';
   const reasons=state==='supported'?['all-counterpart-candidates-supported']:state==='excluded'?['all-counterpart-candidates-excluded']:[...(c.supported&&c.excluded?['counterpart-candidates-disagree']:[]),...(c.unresolved?['counterpart-evidence-withheld']:[])];

   return {...r,state,reasons,counterpartCounts:c,counterpartPairs:pairs.map(v=>({signature:v[b],intervals:v['intervals'+other],state:v.state,parts:v.parts}))};
  });
  const weigh=r=>axes[owner].unit==='birth-millisecond'?r.intervals.reduce((n,i)=>n+i.elapsedMs,0):1,joint=Object.fromEntries(states.map(s=>[s,projected.filter(r=>r.state===s).reduce((n,r)=>n+weigh(r),0)]));
  const reasons=[...new Set(projected.flatMap(r=>r.reasons))],reasonCoverage=Object.fromEntries(reasons.map(s=>[s,projected.filter(r=>r.reasons.includes(s)).reduce((n,r)=>n+weigh(r),0)]));
  return structuredClone({status:'checked-pattern-relationship-owner-projection',...meta,owner,counterpart:other,profile:x.profile,requirements:x.requirements,unit:axes[owner].unit,elapsedMs:axes[owner].elapsedMs,independentAxes:true,quantifier:'all-counterpart-charts',candidateCount:projected.length,counterpartCandidateCount:axes[other].entries.length,counterpartUnit:axes[other].unit,counterpartElapsedMs:axes[other].elapsedMs,completeCoverage:true,joint,reasonCoverage,reasonCoverageMayOverlap:true,rows:projected});
 }catch{return fail('complete-independent-relationship-pair-domain-required');}
}
