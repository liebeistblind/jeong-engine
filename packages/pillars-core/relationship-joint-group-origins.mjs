// Conditional group origins: preserve joint origins for two observed
// groups on the same feasible A/B chart pair; never combine separate clocks.
const positions=['year','month','day','hour'],persons=['a','b'];
const branches=new Set(['Ja','Chuk','In','Myo','Jin','Sa','O','Mi','Sin','Yu','Sul','Hae']);
const withheld=reason=>({status:'withheld',reason,comparisons:[]});
const key=g=>g.id+'/'+g.signs.join('/');
const bitCount=m=>((m&1)?1:0)+((m&2)?1:0)+((m&4)?1:0);
function physicalRoster(root,person){
 const view=root?.[person+'Witnesses'];if(!view)return null;
 const roster=Object.fromEntries(positions.map(p=>[p,view[p+'/branch']?.branch??null]));
 return Object.values(roster).every(x=>x===null||branches.has(x))?roster:null;
}
function actualDomain(confirmed,getModeled){
 if(!confirmed)return null;
 if(positions.every(p=>confirmed[p]))return [confirmed];
 const charts=getModeled()?.charts;
 if(!charts?.length||!charts.every(c=>positions.every(p=>branches.has(c[p]?.branch)&&(!confirmed[p]||c[p].branch===confirmed[p]))))return null;
 return charts.map(c=>Object.fromEntries(positions.map(p=>[p,c[p].branch])));
}
function observedGroup(result,g){
 if(!Array.isArray(g.signs)||g.signs.length!==3||new Set(g.signs).size!==3||!g.signs.every(x=>branches.has(x)))return false;
 const directions=result.branchGroupGrounding?.byDirection;if(!directions)return false;
 return Object.values(directions).some(d=>d.groups.some(x=>x.id===g.id&&x.signs.join('/')===g.signs.join('/')&&x.routes.some(r=>r.status==='observed-triplet')));
}
function maskOf(chart,signs){const present=new Set(Object.values(chart));return signs.reduce((m,s,i)=>m|(present.has(s)?1<<i:0),0);}
function maskVectors(domain,groups){
 const unique=new Map();
 for(const chart of domain){const vector=groups.map(g=>maskOf(chart,g.signs));unique.set(vector.join('/'),vector);}
 return [...unique.values()];
}
export function origin(base,partner){return base===7?'already-natal':bitCount(base)===2&&(partner&(7^base))===(7^base)?'partner-completes':'no-completing-triplet';}
function classify(states,side,status){
 const x=states.some(s=>s[side][0]===status),y=states.some(s=>s[side][1]===status);
 return x&&y?(states.some(s=>s[side][0]===status&&s[side][1]===status)?'jointly-supported':'separate-candidates-only'):x?'first-only':y?'second-only':'neither';
}
export function jointRelationshipGroupOrigins(result,getModeled){
 if(persons.some(p=>result?.solarMinuteBoundaries?.[p]))return withheld('recorded-minute-whole-chart-candidates-not-enumerated');
 const roots=Object.fromEntries(persons.map(p=>[p,physicalRoster(result?.rootExposure,p)]));
 if(persons.some(p=>!roots[p]))return withheld('invalid-physical-roster');
 if(persons.every(p=>positions.every(q=>roots[p][q])))return withheld('no-unconfirmed-positions');
 const groups=result?.branchGroups?.origins?.filter(g=>['three-harmony','seasonal-meeting'].includes(g.id));
 if(!groups||groups.some(g=>!observedGroup(result,g))||new Set(groups.map(key)).size!==groups.length)return withheld('invalid-observed-group-basis');
 if(groups.length<2)return withheld('fewer-than-two-observed-groups');
 const domains=Object.fromEntries(persons.map(p=>[p,actualDomain(roots[p],()=>getModeled(p))]));
 if(persons.some(p=>!domains[p]?.length))return withheld('whole-chart-coverage-unavailable');
 const masks=Object.fromEntries(persons.map(p=>[p,maskVectors(domains[p],groups)]));
 if(masks.a.length*masks.b.length>1024)return withheld('joint-coverage-limit');
 const comparisons=[];
 for(let i=0;i<groups.length;i++)for(let j=i+1;j<groups.length;j++){
  const signatures=new Map();for(const A of masks.a)for(const B of masks.b){
   const row={a:[origin(A[i],B[i]),origin(A[j],B[j])],b:[origin(B[i],A[i]),origin(B[j],A[j])]};
   signatures.set(JSON.stringify(row),row);
  }
  const states=[...signatures.values()].sort((a,b)=>JSON.stringify(a).localeCompare(JSON.stringify(b)));
  const explanations=Object.fromEntries(persons.map(p=>[p,{alreadyNatal:classify(states,p,'already-natal'),partnerCompletes:classify(states,p,'partner-completes')}]));
  comparisons.push({first:key(groups[i]),second:key(groups[j]),states,explanations});
 }
 return {status:'checked-joint-origin-patterns',scope:'observed-groups-on-same-feasible-whole-chart-pair-only',unknownPositions:Object.fromEntries(persons.map(p=>[p,positions.filter(pos=>!roots[p][pos])])),comparisons,transformation:'not-determined'};
}
