// Source-bound compact explanations of actual blockers and withheld evidence.
// Used only by the localized session after it selects the engine's witnesses.
const labels={
 en:{timing:'Fortune timing',naming:'Naming',booking:'Date selection',relationship:'Compatibility',inactive:(p,n)=>'Condition '+n+': the '+p+' is not active in this interval.',block:(n,k)=>'Condition '+n+' does not match: '+k+'.',withheld:(n,k)=>'Condition '+n+' remains open: '+k+'.',relationshipCounts:(a,b,c)=>'Other-chart candidates: '+a+' meet the conditions, '+b+' do not, and '+c+' remain unresolved.',naming:(n,a,b)=>'Name condition '+n+': '+a+' symbolic hypotheses meet it; '+b+' remain unresolved. These are not natal stems.',booking:(n,c,s)=>'Date option '+n+', condition '+c+': '+s+'.',feature:{daeun:'ten-year cycle',seun:'yearly cycle',wolun:'monthly cycle',ilun:'daily cycle',pattern:'natal structure',reserve:'root support',incoming:'period contact',direction:'elemental direction'},state:{excluded:'not met',unresolved:'unresolved'},generic:'The recorded rule evidence does not support a more specific explanation.'},
 ko:{timing:'운세',naming:'작명',booking:'택일',relationship:'궁합',inactive:(p,n)=>n+'번 조건: 해당 범위에서는 '+p+'이 아직 시작되지 않았습니다.',block:(n,k)=>n+'번 조건은 '+k+'의 근거가 요청한 조건과 일치하지 않습니다.',withheld:(n,k)=>n+'번 조건은 '+k+'의 근거가 부족해 판단을 보류합니다.',relationshipCounts:(a,b,c)=>'상대 명식 후보 중 '+a+'개는 조건을 충족하고 '+b+'개는 충족하지 않으며, '+c+'개는 판단을 보류합니다.',naming:(n,a,b)=>'이름의 '+n+'번 조건을 충족하는 상징적 오행·음양 후보는 '+a+'개이며, 판단을 보류한 후보는 '+b+'개입니다. 실제 원국의 천간을 뜻하지 않습니다.',booking:(n,c,s)=>'택일 후보 '+n+'의 '+c+'번 조건은 '+s+'입니다.',feature:{daeun:'대운',seun:'세운',wolun:'월운',ilun:'일운',pattern:'원국 구조',reserve:'통근 여건',incoming:'운의 작용',direction:'오행의 작용 방향'},state:{excluded:'불충족',unresolved:'판단 보류'},generic:'기록된 규칙 근거로는 이보다 구체적인 설명을 확정할 수 없습니다.'},
 ja:{timing:'運勢',naming:'命名',booking:'日取り',relationship:'相性',inactive:(p,n)=>'条件 '+n+'：この範囲では'+p+'がまだ始まっていません。',block:(n,k)=>'条件 '+n+'は'+k+'の根拠が指定条件と一致しません。',withheld:(n,k)=>'条件 '+n+'は'+k+'の根拠が不足しているため、判断を保留します。',relationshipCounts:(a,b,c)=>'相手の命式候補のうち、'+a+'件は条件成立、'+b+'件は不成立、'+c+'件は判断保留です。',naming:(n,a,b)=>'名前の条件 '+n+'を満たす象徴的な五行・陰陽候補は'+a+'件、判断保留は'+b+'件です。実際の命式の天干ではありません。',booking:(n,c,s)=>'日取り候補 '+n+'の条件 '+c+'は'+s+'です。',feature:{daeun:'大運',seun:'年運',wolun:'月運',ilun:'日運',pattern:'命式の構造',reserve:'通根の条件',incoming:'運の作用',direction:'五行の作用方向'},state:{excluded:'不成立',unresolved:'判断保留'},generic:'記録された規則の根拠からは、これ以上具体的な説明を確定できません。'}
};
const known=['timing','naming','booking','relationship'],bad=['excluded','unresolved'];
function describe(c,w){
 const {feature,detail}=c.data,out=[];
 if(feature==='timing')for(const q of detail.conditions){
  if(!bad.includes(q.state))continue;
  const n=q.index+1,confirmed=q.blocking.filter(x=>Object.hasOwn(w.feature,x)),withheld=q.withheld.filter(x=>Object.hasOwn(w.feature,x));
  if(q.checkedCoverage==='inactive'&&q.blocking.includes('incoming')&&Object.hasOwn(w.feature,q.level))out.push({kind:'inactive-period',text:w.inactive(w.feature[q.level],n),condition:q.index,conditionState:q.state,reason:'incoming'});
  for(const x of confirmed.filter(x=>!(x==='incoming'&&q.checkedCoverage==='inactive')))out.push({kind:'checked-rule-block',text:w.block(n,w.feature[x]),condition:q.index,conditionState:q.state,reason:x});
  for(const x of withheld)out.push({kind:'rule-withheld',text:w.withheld(n,w.feature[x]),condition:q.index,conditionState:q.state,reason:x});
 }
 else if(feature==='relationship'){
  const x=detail.counterpartCounts;if(x&&Number.isSafeInteger(x.supported)&&Number.isSafeInteger(x.excluded)&&Number.isSafeInteger(x.unresolved))out.push({kind:'counterpart-counts',text:w.relationshipCounts(x.supported,x.excluded,x.unresolved),counts:{...x}});
 }
 else if(feature==='naming')for(const o of detail.occurrences)for(const q of o.conditions){if(bad.includes(q.state))out.push({kind:'symbolic-hypothesis-counts',text:w.naming(q.index+1,q.supportingHypotheses.length,q.unresolvedHypotheses.length),condition:q.index,conditionState:q.state,occurrence:o.index,counts:{supported:q.supportingHypotheses.length,unresolved:q.unresolvedHypotheses.length},physicalStem:false});}
 else if(feature==='booking')for(const q of detail.conditions){if(bad.includes(q.state))out.push({kind:'booking-condition',text:w.booking(q.bookingIndex+1,q.criterionIndex+1,w.state[q.state]),bookingIndex:q.bookingIndex,criterionIndex:q.criterionIndex,conditionState:q.state});}
 if(!out.length)out.push({kind:'source-detail-not-summarized',text:w.generic});
 return out.map(x=>({...x,feature,state:c.data.state,reference:c.refs[0]}));
}
// The selection is taken directly from the issued canonical session, not
// accepted as evidence from an outside caller by the public localized API.
export function summarizeGroundedConditionCauses(selection,locale){
 if(selection?.sourceKind!=='canonical-session-query'||selection.status!=='checked-grounded-answer-selection'||!Object.hasOwn(labels,locale))return null;
 const w=labels[locale],groups=selection.claims.filter(c=>c.kind==='condition-group'),witnesses=new Map(selection.claims.filter(c=>c.kind.startsWith('canonical-')).map(c=>[c.refs[0],c])),out=[];
 for(const g of groups){
  const facts=[];for(const seg of g.data.segmentIds)for(const f of known){
   if(!g.data.blocking.includes(f)&&!g.data.withheld.includes(f))continue;
   const c=witnesses.get(seg+'/'+f);if(!c||!bad.includes(c.data.state)||c.data.feature!==f)return null;
   facts.push(...describe(c,w));
  }
  out.push({groupReference:g.id,segmentReferences:[...g.data.segmentIds],facts});
 }
 return structuredClone(out);
}
