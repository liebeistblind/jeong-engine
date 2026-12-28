// UI projection only: never select a repeated booking occurrence or birth path implicitly.
// All values are already computed over a single actual booking interval.
const metrics=['totalLowerMs','totalUpperMs','continuousLowerMs','continuousUpperMs'];
const validId=x=>typeof x==='string'&&x.length>0;
const clockSet=(value,field)=>{
 if(value?.status!=='conditional-clocks')return {clocks:[],resolved:value};
 const alts=value.alternatives;
 if(!Array.isArray(alts)||!alts.length||alts.some(x=>!validId(x.id))||new Set(alts.map(x=>x.id)).size!==alts.length)return {clocks:[],resolved:null};
 return {clocks:alts.map(x=>({id:x.id,usable:x[field]?.status===(field==='catalog'?'sampled-booking-branch-catalogue':'compared-fixed-booking-paths'),elapsedMs:x[field]?.elapsedMs??null})),alts,resolved:null};
};
function selectClock(value,field,clockId){
 const x=clockSet(value,field);
 if(!x.clocks.length)return {...x,invalid:clockId!=null};
 if(clockId==null)return {...x,choose:true};
 const a=x.alts.find(a=>a.id===clockId);
 return {...x,resolved:a?.[field]??null,invalid:!x.clocks.some(c=>c.id===clockId&&c.usable)};
}
const withheld=(reason,clocks=[])=>({status:'withheld',reason,clocks,selectedClock:null,countsAreProbabilities:false,rankingAltered:false});
const evidence=r=>r.observedOptimal?'checked-optimal':r.relaxedOptimal?'hypothetical-optimal':r.observedDetected?'checked-excluded':'hypothetical-excluded';
export function bookingBranchCatalogueReadout(value,{clockId=null,kind='family-positions'}={}){
 if(!['family-positions','exact-witness'].includes(kind))return withheld('invalid-condition-kind');
 const x=selectClock(value,'catalog',clockId),c=x.resolved;
 if(x.invalid)return withheld('incompatible-clock',x.clocks);
 if(x.choose)return {status:'choose-clock',clocks:x.clocks,selectedClock:null,countsAreProbabilities:false,rankingAltered:false};
 if(c?.status!=='sampled-booking-branch-catalogue')return withheld(c?.reason??'unchecked-catalogue',x.clocks);
 const rows=kind==='family-positions'?c.families:c.exact;
 if(!Array.isArray(rows)||rows.some(r=>!validId(r.id)||r.observedOptimal&&!r.observedDetected||r.relaxedOptimal&&!r.relaxedDetected||!r.observedDetected&&!r.relaxedDetected)||new Set(rows.map(r=>r.id)).size!==rows.length)return withheld('incompatible-catalogue',x.clocks);
 return {status:'catalogue',clocks:x.clocks,selectedClock:clockId,scope:c.scope,kind,options:rows.map(r=>({id:r.id,state:evidence(r),observedDetected:r.observedDetected,observedOptimal:r.observedOptimal,relaxedDetected:r.relaxedDetected,relaxedOptimal:r.relaxedOptimal})),actualRosters:c.actualRosters,relaxedRosters:c.relaxedRosters,withheldSlices:c.withheldSlices,countsAreProbabilities:false,rankingAltered:false};
}
const bounds=(m,elapsed)=>metrics.every(k=>Number.isSafeInteger(m?.[k])&&m[k]>=0&&m[k]<=elapsed)&&m.totalLowerMs<=m.totalUpperMs&&m.continuousLowerMs<=m.continuousUpperMs&&m.continuousLowerMs<=m.totalLowerMs&&m.continuousUpperMs<=m.totalUpperMs;
const envelope=rows=>Object.fromEntries(metrics.map(k=>[k,{min:Math.min(...rows.map(r=>r[k])),max:Math.max(...rows.map(r=>r[k]))}]));
export function bookingBranchResultReadout(value,{clockId=null,signature=null,pathKey=null}={}){
 const x=selectClock(value,'window',clockId),r=x.resolved;
 if(x.invalid)return withheld('incompatible-clock',x.clocks);
 if(x.choose)return {status:'choose-clock',clocks:x.clocks,selectedClock:null,countsAreProbabilities:false,rankingAltered:false};
 if(r?.status!=='compared-fixed-booking-paths')return withheld(r?.reason??'unchecked-booking',x.clocks);
 const rows=r.rows,elapsed=r.elapsedMs,count=r.individual?.length;
 if(!Number.isSafeInteger(elapsed)||elapsed<=0||!Number.isSafeInteger(count)||count<1||count>4||!Array.isArray(rows)||!rows.length||rows.some(p=>!validId(p.key)||!validId(p.signature)||!Number.isSafeInteger(p.occurrences)||p.occurrences<1||!bounds(p.joint,elapsed)||p.individual?.length!==count||p.individual.some(v=>!bounds(v,elapsed))||!Array.isArray(p.slices)||!p.slices.length)||new Set(rows.map(p=>p.key)).size!==rows.length)return withheld('invalid-checked-window',x.clocks);
 const groups=new Map();for(const p of rows){const g=groups.get(p.signature)??[];g.push(p);groups.set(p.signature,g);}
 if(groups.size!==r.candidateCount||rows.reduce((n,p)=>n+p.occurrences,0)!==r.sampledOccurrences)return withheld('incompatible-sampled-roster',x.clocks);
 const chosen=signature==null?rows:groups.get(signature);
 if(!chosen?.length||pathKey!=null&&(signature==null||!chosen.some(p=>p.key===pathKey)))return withheld('incompatible-fixed-path',x.clocks);
 const scoped=pathKey==null?chosen:chosen.filter(p=>p.key===pathKey);
 const selected=pathKey==null?null:scoped[0];
 const paths=signature==null?[]:chosen.map(p=>({key:p.key,occurrences:p.occurrences}));
 return {status:'compared',clocks:x.clocks,selectedClock:clockId,signature,pathKey,elapsedMs:elapsed,charts:[...groups].map(([signature,rows])=>({signature,pathCount:rows.length,occurrences:rows.reduce((n,p)=>n+p.occurrences,0)})),paths,wholeCandidateCount:groups.size,candidateCount:new Set(scoped.map(p=>p.signature)).size,pathCount:scoped.length,sampledOccurrences:scoped.reduce((n,p)=>n+p.occurrences,0),joint:envelope(scoped.map(p=>p.joint)),individual:Array.from({length:count},(_,i)=>envelope(scoped.map(p=>p.individual[i]))),relaxedPathCount:scoped.filter(p=>p.slices.some(s=>s.relaxed!=null)).length,afterCoveragePathCount:scoped.filter(p=>p.slices.some(s=>s.daeunStatus==='after-coverage')).length,selectedPhysicalPath:selected?{signature:selected.signature,key:selected.key,occurrences:selected.occurrences,slices:selected.slices}:null,countsAreProbabilities:false,rankingAltered:false};
}
