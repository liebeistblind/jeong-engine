// Interpret complete feasible route-pattern signatures
// without deciding which birth chart applies or mixing separate pattern routes.
const levels=['daeun','seun','wolun','ilun'];
const positions=['year','month','day','hour'];
const branches=new Set(['Ja','Chuk','In','Myo','Jin','Sa','O','Mi','Sin','Yu','Sul','Hae']);
const validSign=s=>branches.has(s);
const unsupported=(reason)=>({status:'withheld',reason,groups:[]});
function checkedPeriodRoster(root){
 const available={},unconfirmed=[];
 for(const level of levels){
  const signs=[...new Set(Object.values(root).filter(w=>w?.source===level&&w.axis==='branch').map(w=>w.branch))];
  if(signs.length>1||signs.some(s=>!validSign(s)))return null;
  if(signs.length)available[level]=signs[0];else unconfirmed.push(level);
 }
 return {available,unconfirmed};
}
const routeKey=r=>r.map(x=>x.level+'/'+x.sign).sort().join('|');
function groupCertificate(group,nominal,checked){
 if(!Array.isArray(group.signs)||group.signs.length!==3||new Set(group.signs).size!==3||!group.signs.every(validSign)
 ||!Array.isArray(group.patterns)||!group.patterns.length)return null;
 const patterns=[];
 for(const [index,p] of group.patterns.entries()){
  if(!Array.isArray(p.routes))return null;
  if(p.status==='already-natal'){
   if(p.routes.length!==1||!Array.isArray(p.routes[0])||p.routes[0].length!==0)return null;
   patterns.push({index,status:'already-natal',checkedRoutes:[[]],withheldRouteCount:0});continue;
  }
  if(p.status==='not-established'){
   if(p.routes.length)return null;
   patterns.push({index,status:'not-established-by-checked-levels',checkedRoutes:[],withheldRouteCount:0});continue;
  }
  if(p.status!=='observed-routes'||!p.routes.length)return null;
  const seen=new Set(),complete=[];let withheldRouteCount=0;
  for(const r of p.routes){
   if(!Array.isArray(r)||!r.length||r.some(x=>!levels.includes(x?.level)||!group.signs.includes(x.sign)||nominal[x.level]!==x.sign)
     ||new Set(r.map(x=>x.level)).size!==r.length||new Set(r.map(x=>x.sign)).size!==r.length)return null;
   const key=routeKey(r);if(seen.has(key))return null;seen.add(key);
   if(r.some(x=>checked[x.level]!=null&&checked[x.level]!==x.sign))return null;
   if(r.every(x=>checked[x.level]===x.sign))complete.push(r.map(x=>x.level));else withheldRouteCount++;
  }
  patterns.push({index,status:complete.length?'checked-timing-route':'nominal-route-withheld',checkedRoutes:complete,withheldRouteCount});
 }
 return {id:group.id,signs:[...group.signs],...summarizeCheckedPatterns(patterns)};
}
export function summarizeCheckedPatterns(patterns){
 const covered=patterns.filter(p=>p.checkedRoutes.length),all=covered.length===patterns.length,some=covered.length>0;
 const routes=covered.flatMap(p=>p.checkedRoutes);
 const required=some?levels.filter(l=>routes.every(r=>r.includes(l))):null;
 const minimums=covered.map(p=>Math.min(...p.checkedRoutes.map(r=>r.length)));
 const alreadyNatal=patterns.some(p=>p.status==='already-natal');
 return {status:all?'all-patterns-covered':some?'some-patterns-covered':'no-checked-pattern-covered',
  alreadyNatalPossible:alreadyNatal,allCoveredPatternsRequireTiming:some&&covered.every(p=>p.status!=='already-natal'),
  allPatternsRequireTiming:all&&!alreadyNatal,requiredWhenCoveredAmongChecked:required,universallyRequiredAmongChecked:all?required:null,
  minimumRangeAcrossCoveredPatterns:some?[Math.min(...minimums),Math.max(...minimums)]:null,patterns:patterns.map(({checkedRoutes,...p})=>({...p,checkedRouteCount:checkedRoutes.length,minimumCheckedLevels:checkedRoutes.length?Math.min(...checkedRoutes.map(r=>r.length)):null}))};
}

export function conditionalGroupPatternCoverage(timing){
 if(timing?.natalSolarMinute)return unsupported('recorded-minute-candidates-not-enumerated');
 const root=timing?.rootExposure?.witnesses,view=timing?.longFlow?.observedBranchRoutes;
 if(!root||view?.status!=='checked'||!view.available||!Array.isArray(view.groups))return unsupported('timing-basis-unavailable');
 const unset=positions.filter(p=>!root[p+'/branch']);
 if(!unset.length)return unsupported('no-unconfirmed-natal-position');
 if(positions.some(p=>root[p+'/branch']&&!validSign(root[p+'/branch'].branch)))return unsupported('invalid-natal-witness');
 const roster=checkedPeriodRoster(root);if(!roster)return unsupported('conflicting-period-witness');
 for(const l of levels)if(view.available[l]!=null&&(!validSign(view.available[l])||(roster.available[l]!=null&&roster.available[l]!==view.available[l])))return unsupported('conflicting-observed-period');
 const groups=[];
 for(const g of view.groups){
  if(!['three-harmony','seasonal-meeting'].includes(g.id))continue;
  if(!g.anchors?.length||g.anchors.some(a=>!positions.includes(a.position)||root[a.position+'/branch']?.branch!==a.sign))return unsupported('candidate-basis-not-physically-anchored');
  const cert=groupCertificate(g,view.available,roster.available);if(!cert)return unsupported('invalid-pattern-certificate');groups.push(cert);
 }
 return {status:'checked-candidate-pattern-coverage',scope:'represented-feasible-whole-civil-chart-patterns-and-confirmed-timing-levels-only',unknownNatalPositions:unset,checkedLevels:levels.filter(l=>roster.available[l]),uncheckedLevels:roster.unconfirmed,groups,transformation:'not-determined'};
}
