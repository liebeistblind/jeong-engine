// Complete bounded reading of discovered relationship conditions. Alternatives
// for the same natal anchor are evaluated on the same actual chart-pair rows.
import {prepareRelationshipGroundedExplanation} from './relationship-grounded-explanation.mjs';
const STATES=['supported','excluded','unresolved'],META={temperatureAltered:false,countsAreProbabilities:false},check=x=>{if(!x)throw Error('canonical-relationship-domain-required');},key=(a,b)=>JSON.stringify([a,b]),counts=()=>Object.fromEntries(STATES.map(s=>[s,0])),or=(a,b)=>a==='supported'||b==='supported'?'supported':a==='unresolved'||b==='unresolved'?'unresolved':'excluded',and=(a,b)=>a==='excluded'||b==='excluded'?'excluded':a==='unresolved'||b==='unresolved'?'unresolved':'supported';
const words={
 en:{scope:'Each alternative is checked against the same pair of possible charts. A shared condition is not a measure of relationship success.',field:['Year','Month','Day','Hour'],slot:['Visible stem','Residual hidden stem','Middle hidden stem','Principal hidden stem'],side:'Recipient',all:'All checked anchors together',incomplete:'Only part of the condition catalog has been read.'},
 ko:{scope:'각 조건을 실제로 가능한 두 명식의 조합마다 비교합니다. 함께 성립하는 조건도 관계의 성패를 뜻하지는 않습니다.',field:['년주','월주','일주','시주'],slot:['천간','여기','중기','본기'],side:'받는 사람',all:'확인한 기준의 동시 성립',incomplete:'전체 조건 중 일부만 확인했습니다.'},
 ja:{scope:'それぞれの条件を実際に可能な二人の命式の組み合わせごとに照合します。同時に成立する条件も関係の成否を示すものではありません。',field:['年柱','月柱','日柱','時柱'],slot:['天干','余気','中気','本気'],side:'受ける側',all:'確認した基準の同時成立',incomplete:'条件の一部のみ確認済みです。'}
};
const fail=reason=>({status:'withheld',reason,...META});
export function prepareRelationshipAutomaticReading(a,b,options={}){
 try{
  const session=prepareRelationshipGroundedExplanation(a,b,options);if(session.status!=='prepared-relationship-grounded-explanation')return fail(session.reason);
  const cat=session.catalog(),known=cat.totalAreaMs2!==null,map=new Map(cat.pairDomain.map(x=>[x.id,x]));check(map.size===cat.pairCount);
  const mk=()=>({counts:counts(),areaMs2:known?counts():null}),add=(v,state,row)=>{check(STATES.includes(state));v.counts[state]++;if(known)v.areaMs2[state]+=row.areaMs2;};
  const fields=['year','month','day','hour'],slots=['visible','carryover','intermediate','principal'];
  const groups=new Map();
  for(const c of cat.conditions){
   const q=c.requirement,id=JSON.stringify([q.recipient,q.position,q.slot]),g=groups.get(id)??{id,recipient:q.recipient,owner:c.owner,position:q.position,slot:q.slot,anchors:new Map()};
   const k=JSON.stringify([q.from,q.to,q.match]),anchor=g.anchors.get(k)??{id:k,from:q.from,to:q.to,match:q.match,conditions:[]};anchor.conditions.push(c);g.anchors.set(k,anchor);groups.set(id,g);
  }
  return Object.freeze({status:'prepared-relationship-automatic-reading',...META,catalog(){return structuredClone(cat);},counterpartRoleBasis(){return session.counterpartRoleBasis();},readCondition(request){
   try{check(request&&Object.getPrototypeOf(request)===Object.prototype&&Object.keys(request).every(k=>['conditionId','locale','detail'].includes(k))&&typeof request.conditionId==='string'&&cat.conditions.some(c=>c.id===request.conditionId));const {conditionId,locale='en',detail='compact'}=request;check(Object.hasOwn(words,locale)&&['compact','witnesses'].includes(detail));return session.read({conditionIds:[conditionId],locale,detail});}catch{return fail('known-canonical-relationship-condition-required');}
  },read(request={}){
   try{
    check(request&&Object.getPrototypeOf(request)===Object.prototype&&Object.keys(request).every(k=>['locale','maxConditions','offset','limit'].includes(k)));
    const {locale='en',maxConditions=256,offset=0,limit=64}=request;check(Object.hasOwn(words,locale)&&Number.isInteger(maxConditions)&&maxConditions>=1&&maxConditions<=2048&&Number.isInteger(offset)&&offset>=0&&Number.isInteger(limit)&&limit>=1&&limit<=64);
    const w=words[locale],selected=cat.conditions.slice(0,maxConditions),checked=new Map();
    for(const c of selected){
     const v=session.read({conditionIds:[c.id],locale,detail:'witnesses'});check(v.status==='checked-relationship-grounded-explanation'&&v.pairCount===cat.pairCount&&v.source.rows.length===cat.pairCount);
     const r=new Map(v.source.rows.map(x=>[key(x.a,x.b),x.parts[0]]));check(r.size===map.size&&[...r.keys()].every(k=>map.has(k)));
     const axisMap=new Map();for(const g of v.conditions[0].groups)for(const ref of g.references){check(!axisMap.has(ref.id));axisMap.set(ref.id,Object.fromEntries(g.axes.map(x=>[x.axis,x.state])));}check(axisMap.size===map.size&&[...axisMap.keys()].every(k=>map.has(k)));
     checked.set(c.id,{c,v,r,axisMap});
    }
    const fieldRows=[];
    for(const g of groups.values()){
     const anchors=[...g.anchors.values()],allIds=anchors.flatMap(a=>a.conditions.map(c=>c.id)),complete=allIds.every(id=>checked.has(id)),joint=mk(),rows=[],anchorResults=[];
     for(const a of anchors){
      const alternatives=a.conditions.map(c=>checked.get(c.id)).filter(Boolean),allRead=alternatives.length===a.conditions.length,coverage=mk(),rowStates=new Map(),axisCoverage=Object.fromEntries(cat.criteria.axes.map(axis=>[axis,mk()]));
      for(const [id,row] of map){const parts=alternatives.map(x=>x.r.get(id));check(parts.every(p=>p.recipient===g.recipient&&p.owner===g.owner&&p.incoming.position===g.position&&p.incoming.slot===g.slot));
       const state=parts.map(p=>p.state).reduce(or,allRead?'excluded':'unresolved');add(coverage,state,row);rowStates.set(id,state);for(const axis of cat.criteria.axes){const axisState=alternatives.map(x=>x.axisMap.get(id)[axis]).reduce(or,allRead?'excluded':'unresolved');add(axisCoverage[axis],axisState,row);}
      }
      anchorResults.push({id:a.id,from:a.from,to:a.to,match:a.match,totalAlternatives:a.conditions.length,readAlternatives:alternatives.length,complete:allRead,coverage,axisCoverage,conditions:alternatives.map(x=>x.v.conditions[0]),rowStates});
     }
     for(const [id,row] of map){const states=anchorResults.map(a=>a.rowStates.get(id));const state=states.reduce(and,'supported');add(joint,state,row);rows.push({pairId:id,state,anchors:anchorResults.map((a,i)=>({id:a.id,state:states[i]}))});}
     fieldRows.push({id:g.id,recipient:g.recipient,owner:g.owner,position:g.position,slot:g.slot,title:w.side+' '+g.recipient+' · '+w.field[fields.indexOf(g.position)]+' · '+(w.slot[slots.indexOf(g.slot)]??g.slot),complete,totalConditions:allIds.length,readConditions:allIds.filter(id=>checked.has(id)).length,anchors:anchorResults.map(({rowStates,...r})=>r),joint:{label:w.all,...joint,rows}});
    }
    return structuredClone({status:'checked-relationship-automatic-reading',...META,locale,scope:w.scope,profile:cat.profile,basisA:cat.basisA,basisB:cat.basisB,pairCount:cat.pairCount,totalAreaMs2:cat.totalAreaMs2,complete:checked.size===cat.conditions.length,notice:checked.size===cat.conditions.length?null:w.incomplete,totalConditions:cat.conditions.length,readConditions:checked.size,totalFields:fieldRows.length,offset,limit,fields:fieldRows.slice(offset,offset+limit),nextOffset:offset+limit<fieldRows.length?offset+limit:null,pairDomain:cat.pairDomain,fieldCoverage:cat.fieldCoverage,natalPairs:cat.natalPairs});
   }catch{return fail('bounded-canonical-relationship-reading-required');}
  }});
 }catch{return fail('canonical-relationship-catalog-required');}
}
