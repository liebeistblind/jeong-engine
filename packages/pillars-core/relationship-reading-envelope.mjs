// Numeric evidence from an issued full automatic Relationship reading.
// Candidate counts, two-clock areas and outcomes are distinct quantities.
import {prepareRelationshipAutomaticReading} from './relationship-automatic-reading.mjs';
const STATES=['supported','excluded','unresolved'],REASONS=['no-pattern','reserve-excluded','anchor-absent','source-absent','source-withheld','relation-mismatch','direction-excluded','direction-withheld','confirmed'];
const META={schema:'jeong-relationship-reading-envelope@1',sourceKind:'canonical-issued-relationship-reading',temperatureAltered:false,countsAreProbabilities:false,selectedBirthSecond:null,relationshipOutcome:'not-established',trainedModel:false};
const fail=reason=>({status:'withheld',reason,...META}),check=x=>{if(!x)throw Error('canonical-reading-required');},same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),plain=(x,ks)=>x&&Object.getPrototypeOf(x)===Object.prototype&&Object.keys(x).every(k=>ks.includes(k)),state=x=>{const i=STATES.indexOf(x);check(i>=0);return i;},sum=x=>x.reduce((a,b)=>a+b,0);
const or=(a,b)=>a===0||b===0?0:a===2||b===2?2:1,and=(a,b)=>a===1||b===1?1:a===2||b===2?2:0;
const vec=x=>STATES.map(k=>{const n=x[k];check(Number.isSafeInteger(n)&&n>=0);return n;});
const cov=x=>({counts:vec(x.counts),areaMs2:x.areaMs2===null?null:vec(x.areaMs2)}),localizedCov=xs=>({counts:STATES.map(k=>xs.find(x=>x.state===k).pairCount),areaMs2:xs.every(x=>x.areaMs2===null)?null:STATES.map(k=>xs.find(x=>x.state===k).areaMs2)});
function mask(rs){check(Array.isArray(rs)&&new Set(rs).size===rs.length&&rs.length>0);return rs.reduce((m,r)=>{const i=REASONS.indexOf(r);check(i>=0);return m|1<<i;},0);}
const axesFrom=(a,axes)=>axes.map(x=>cov(a.axisCoverage[x]));
function compact(cat,r){
 check(r.status==='checked-relationship-automatic-reading'&&r.complete&&r.readConditions===cat.conditions.length&&r.totalConditions===cat.conditions.length&&r.offset===0&&r.nextOffset===null&&same(r.pairDomain,cat.pairDomain)&&same(r.fieldCoverage,cat.fieldCoverage)&&same(r.natalPairs,cat.natalPairs)&&r.profile===cat.profile);
 const domain=cat.pairDomain,ids=cat.conditions.map(x=>x.id),byId=new Map(ids.map((x,i)=>[x,i])),byRow=new Map(domain.map((x,i)=>[x.id,i])),axes=cat.criteria.axes,known=cat.totalAreaMs2!==null;
 check(byId.size===ids.length&&byRow.size===domain.length&&domain.length===cat.pairCount&&domain.length===cat.candidateCountA*cat.candidateCountB&&(!known||sum(domain.map(x=>x.areaMs2))===cat.totalAreaMs2));
 const reference=x=>{const i=byRow.get(x.id);check(i!==undefined&&same(x,domain[i]));return i;};
 const coverage=(rows,j)=>{const counts=[0,0,0],area=known?[0,0,0]:null;check(rows.length===domain.length);for(let i=0;i<rows.length;i++){const s=j===null?rows[i]:rows[i][j];check(STATES[s]!==undefined);counts[s]++;if(known)area[s]+=domain[i].areaMs2;}return {counts,areaMs2:area};};
 const wire=Array(ids.length).fill(null),fields=[];
 for(const f of r.fields){
  check(f.complete&&f.readConditions===f.totalConditions&&f.anchors.length>0);const anchors=[];
  for(const a of f.anchors){
   check(a.complete&&a.readAlternatives===a.totalAlternatives&&a.conditions.length===a.totalAlternatives);
   const ix=[];
   for(const c of a.conditions){
    const i=byId.get(c.id),source=cat.conditions[i];check(i!==undefined&&wire[i]===null&&same(source.requirement,c.requirement)&&source.owner===f.owner&&c.requirement.recipient===f.recipient&&c.requirement.position===f.position&&c.requirement.slot===f.slot&&c.requirement.from===a.from&&c.requirement.to===a.to&&c.requirement.match===a.match&&same(c.axisResults.map(x=>x.axis),axes));
    const rows=Array(domain.length).fill(null);
    for(const g of c.groups){check(g.recipient===f.recipient&&g.owner===f.owner&&g.position===f.position&&g.slot===f.slot&&same(g.axes.map(x=>x.axis),axes));const s=state(g.state),as=g.axes.map(x=>state(x.state)),m=mask(g.reasons);check(as.reduce(and,0)===s);for(const ref of g.references){const j=reference(ref);check(rows[j]===null);rows[j]=[s,...as,m];}}
    check(rows.every(Boolean));const total=localizedCov(c.coverage),ax=c.axisResults.map(x=>localizedCov(x.coverage));check(same(total,coverage(rows,0))&&ax.every((x,j)=>same(x,coverage(rows,j+1))));
    const origins=source.references.map(x=>{const j=byRow.get(x.pairId);check(j!==undefined&&x.a===domain[j].a&&x.b===domain[j].b&&x.areaMs2===domain[j].areaMs2&&x.recipient===f.recipient&&x.owner===f.owner);return j;}).sort((a,b)=>a-b);
    check(new Set(origins).size===origins.length&&source.discoveredPairs===origins.length&&(!known||sum(origins.map(j=>domain[j].areaMs2))===source.discoveredAreaMs2));
    wire[i]={id:i,originRows:origins,observedPairs:source.discoveredPairs,observedAreaMs2:source.discoveredAreaMs2,coverage:total,axes:ax,rows};ix.push(i);
   }
   const rows=domain.map((_,j)=>axes.map((__,k)=>ix.reduce((v,i)=>or(v,wire[i].rows[j][k+1]),1)));
   const combined=domain.map((_,j)=>ix.reduce((v,i)=>or(v,wire[i].rows[j][0]),1));
   const cv=coverage(combined,null),ax=axes.map((x,k)=>coverage(rows,k));check(same(cv,cov(a.coverage))&&ax.every((x,k)=>same(x,cov(a.axisCoverage[axes[k]]))));
   anchors.push({id:a.id,from:a.from,to:a.to,match:a.match,conditionIndices:ix,coverage:cv,axes:ax,rows:combined});
  }
  const rows=domain.map((x,j)=>{const src=f.joint.rows[j];check(src.pairId===x.id&&same(src.anchors.map(v=>v.id),anchors.map(v=>v.id)));const v=anchors.map(a=>a.rows[j]);check(src.anchors.every((s,k)=>state(s.state)===v[k]));const u=v.reduce(and,0);check(state(src.state)===u);return u;});
  const joint=coverage(rows,null);check(same(joint,cov(f.joint)));fields.push({id:f.id,recipient:f.recipient,owner:f.owner,position:f.position,slot:f.slot,anchors:anchors.map(({rows,...v})=>v),joint});
 }
 check(wire.every(Boolean)&&fields.length===r.totalFields&&fields.reduce((n,x)=>n+x.anchors.reduce((m,a)=>m+a.conditionIndices.length,0),0)===ids.length);
 return {status:'checked-relationship-reading-envelope',...META,profile:cat.profile,basisA:cat.basisA,basisB:cat.basisB,candidateCountA:cat.candidateCountA,candidateCountB:cat.candidateCountB,pairCount:cat.pairCount,totalAreaMs2:cat.totalAreaMs2,areaUnit:cat.areaUnit,criteria:cat.criteria,complete:true,dictionary:{stateOrder:STATES,axisOrder:axes,reasonBitOrder:REASONS,rowLayout:['compoundState',...axes,'reasonMask'],pairDomainLayout:['pairId','chartA','chartB','intervalsA','intervalsB','areaMs2']},rowDomain:domain.map(r=>[r.id,r.a,r.b,r.intervalsA,r.intervalsB,r.areaMs2]),conditionIds:ids,conditions:wire,fields,physicalFieldCoverage:cat.fieldCoverage,natalPairs:cat.natalPairs};
}
export function prepareRelationshipReadingEnvelope(a,b,options={}){
 try{
  const p=prepareRelationshipAutomaticReading(a,b,options);check(p.status==='prepared-relationship-automatic-reading');const cat=p.catalog();let canonical=null;
  return Object.freeze({status:'prepared-relationship-reading-envelope',...META,issue(request={}){
   try{check(plain(request,['maxConditions']));const max=request.maxConditions??256;check(Number.isInteger(max)&&max>=1&&max<=2048);if(cat.conditions.length>max)return {status:'budget-required',conditionCount:cat.conditions.length,maxConditions:max,...META};
    if(!canonical){const r=p.read({locale:'en',maxConditions:max,limit:64}),e=compact(cat,r);canonical={r,e};}
    const {r,e}=canonical,byId=new Map(e.conditionIds.map((x,i)=>[x,i])),byField=new Map(e.fields.map(x=>[x.id,x]));
    return Object.freeze({status:'issued-relationship-reading-envelope',...META,envelope(){return structuredClone(e);},counterpartRoleBasis(){const b=p.counterpartRoleBasis();return b.status==='checked-relationship-counterpart-role-basis'&&b.profile===e.profile&&b.pairCount===e.pairCount&&b.totalAreaMs2===e.totalAreaMs2?b:fail('complete-counterpart-role-basis-required');},readCondition(req){
     try{check(plain(req,['conditionId','locale'])&&byId.has(req.conditionId));const locale=req.locale??'en';check(['en','ko','ja'].includes(locale));const i=byId.get(req.conditionId),x=p.readCondition({conditionId:req.conditionId,locale,detail:'compact'}),c=x.conditions?.[0];check(x.status==='checked-relationship-grounded-explanation'&&c?.id===req.conditionId&&same(localizedCov(c.coverage),e.conditions[i].coverage)&&same(c.axisResults.map(a=>localizedCov(a.coverage)),e.conditions[i].axes));return structuredClone({status:'checked-relationship-envelope-condition',...META,locale,index:i,condition:c});}catch{return fail('known-issued-condition-required');}
    },readField(req){
     try{check(plain(req,['fieldId','locale'])&&byField.has(req.fieldId));const locale=req.locale??'en';check(['en','ko','ja'].includes(locale));const f=byField.get(req.fieldId),localized=locale==='en'?r:p.read({locale,maxConditions:max,limit:64}),x=localized.fields?.find(x=>x.id===req.fieldId);check(localized.status==='checked-relationship-automatic-reading'&&localized.complete&&x&&same(cov(x.joint),f.joint)&&same(x.anchors.map(a=>a.id),f.anchors.map(a=>a.id))&&x.anchors.every((a,k)=>same(cov(a.coverage),f.anchors[k].coverage)&&same(a.conditions.map(c=>byId.get(c.id)),f.anchors[k].conditionIndices)&&same(axesFrom(a,e.dictionary.axisOrder),f.anchors[k].axes)));return structuredClone({status:'checked-relationship-envelope-field',...META,locale,field:x});}catch{return fail('known-issued-field-required');}
    }});
   }catch{return fail('complete-canonical-reading-required');}
  }});
 }catch{return fail('canonical-relationship-catalog-required');}
}
