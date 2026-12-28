// Readable candidate aggregation for an outer/inner structural model.
// Never combine independently supported evidence into an invented chart.
const positions=['year','month','day','hour'],roles=['carryover','intermediate','principal'];
const metadata={countsAreProbabilities:false,actualPsychology:'not-established',actualBranchEffect:'not-established'};
function withheld(reason){return {status:'withheld',reason,...metadata};}
function aggregate(rows,value){
 const groups=new Map();
 for(const r of rows){
  const item=value(r),key=JSON.stringify(item);
  let g=groups.get(key);
  if(!g){g={value:item,witnesses:[]};groups.set(key,g);}
  g.witnesses.push(r.signature);
 }
 return [...groups.values()].map(g=>({...g,count:g.witnesses.length,stable:g.witnesses.length===rows.length}));
}
function hiddenBundle(p,h){
 if(!h)return null;
 return {outerStem:p.visibleStem,outerDayRole:p.visibleDayRole,dayReference:p.dayReference,branch:p.branch,branchPolarity:p.branchPolarity,principalPolarity:p.principalPolarity,bodyUsePolarity:p.bodyUsePolarity,hiddenStem:h.stem,hiddenDayRole:h.dayRole,relation:h.relation,exactExposure:h.exactExposures.map(x=>x.position),oppositeExposure:h.oppositePolarityExposures.map(x=>x.position)};
}
export function outerInnerReadout(view,{selectedSignature=null}={}){
 if(view?.status!=='prepared-outer-inner-evidence'||typeof view.overview!=='function')return withheld(view?.reason??'checked-outer-inner-model-required');
 const o=view.overview(),rows=o.rows;
 if(o.status!=='checked-outer-inner-evidence'||!Array.isArray(rows)||rows.length!==o.candidateCount||!rows.length||new Set(rows.map(r=>r.signature)).size!==rows.length)return withheld('complete-whole-chart-domain-required');
 const signature=selectedSignature===null?null:rows.find(r=>r.signature===selectedSignature)?.signature;
 if(selectedSignature!==null&&!signature)return withheld('unknown-candidate-signature');
 const domain=signature?rows.filter(r=>r.signature===signature):rows;
 if(domain.some(r=>!Array.isArray(r.positions)||r.positions.length!==4||positions.some(position=>r.positions.filter(p=>p.position===position).length!==1)))return withheld('incomplete-physical-roster');
 const out=positions.map(position=>{
  const at=r=>r.positions.find(p=>p.position===position);
  const hidden=roles.map(role=>({role,alternatives:aggregate(domain,r=>{const p=at(r),h=p.hidden.find(x=>x.role===role);return hiddenBundle(p,h);})}));
  const contacts=new Map();
  for(const r of domain)for(const e of at(r).contacts){
   const g=contacts.get(e.id)??{id:e.id,detected:[],inAnyOptimum:[],inEveryOptimum:[]};g.detected.push(r.signature);
   if(e.state==='in-some-optima'||e.state==='in-every-optimum')g.inAnyOptimum.push(r.signature);
   if(e.state==='in-every-optimum')g.inEveryOptimum.push(r.signature);
   contacts.set(e.id,g);
  }
  return {position,visible:aggregate(domain,r=>{const p=at(r);return {stem:p.visibleStem,dayRole:p.visibleDayRole,dayReference:p.dayReference,branch:p.branch,bodyUsePolarity:p.bodyUsePolarity};}),hidden,contacts:[...contacts.values()]};
 });
 return structuredClone({status:'checked-outer-inner-readout',candidateCount:domain.length,originalCandidateCount:rows.length,selectedSignature:signature,signatures:domain.map(r=>r.signature),positions:out,...metadata});
}
