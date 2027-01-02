// Automatic synthesis of every discovered Fortune condition within an explicit
// scope and resource budget. Coverage describes the same possible birth
// domain, never the probability of a life outcome. No favourable-only filter.
import {prepareFortuneConditionDiscovery} from './fortune-condition-discovery.mjs';
const AXES=['thermal','moisture','structure','disease-remedy','mediation'],STATES=['supported','excluded','unresolved'],KINDS=['all','partial','excluded','withheld','mixed-no-confirmed'],LEVELS=['daeun','seun','wolun','ilun'];
const META={schema:'jeong-fortune-automatic-reading@1',sourceKind:'canonical-fortune-condition-catalog',ranking:null,selectedBirthSecond:null,countsAreProbabilities:false,predictionAccuracy:'not-established',actualEventEffect:'not-established',trainedModel:false};
const words={
 en:{axis:['Temperature','Moisture','Structural strength','Remedy','Mediation'],axisSummary:n=>n.all+' all, '+n.partial+' partial, '+n.excluded+' excluded, '+n.withheld+' withheld, '+n['mixed-no-confirmed']+' mixed without support',level:['Ten-year cycle','Year','Month','Day'],kind:['All checked birth alternatives meet the condition','Some checked birth alternatives meet the condition','No checked alternative meets the condition','Evidence is insufficient','Excluded or unresolved, with no confirmed support'],scope:'Each condition is assessed independently across the same birth alternatives. The joint axis requirement and each axis separately are different results; counts of conditions are not scores or probabilities.',none:'No generating path and incoming-stem relation was discovered within this scope.',unknownPeriod:'The applicable period is not established in this birth domain.',inactivePeriod:'The period has not begun within this birth domain.',noPath:'No matching natal generating path and period relation was found here.',alternatives:'These different relations concern the same natal anchor and incoming stem position. Their joint coverage is checked separately.',unit:['recorded birth minute','possible birth charts'],duration:n=>n+' s',charts:n=>n+' possible charts',quantity:n=>n+' conditions',jointPrefix:'All selected axes required together: ',overview:(n,e,u)=>n+' conditions checked; '+e+' are excluded throughout the birth domain, and '+u+' include unresolved evidence.'},
 ko:{axis:['한난','조습','강약 구조','병약','통관'],axisSummary:n=>'전체 충족 '+n.all+'개, 일부 충족 '+n.partial+'개, 불충족 '+n.excluded+'개, 보류 '+n.withheld+'개, 불충족·보류 혼재 '+n['mixed-no-confirmed']+'개',level:['대운','세운','월운','일운'],kind:['모든 출생 후보에서 조건 충족','일부 출생 후보에서 조건 충족','모든 출생 후보에서 조건 불충족','근거 부족으로 판단 보류','성립 확인 없이 불충족 또는 보류'],scope:'각 조건은 동일한 출생 후보를 기준으로 판정합니다. 지정한 모든 작용 방향의 동시 성립 여부와 개별 작용은 별도로 확인합니다. 조건 개수는 운세 점수나 확률이 아닙니다.',none:'이 범위에서 원국의 상생 구조와 운의 천간 관계가 함께 확인되는 조건이 없습니다.',unknownPeriod:'이 출생 정보만으로 해당 운의 적용 범위를 확정할 수 없습니다.',inactivePeriod:'이 출생 후보 범위에서는 아직 해당 운이 시작되지 않았습니다.',noPath:'이 시기의 운과 연결되는 원국 상생 구조를 확인하지 못했습니다.',alternatives:'같은 원국 기준 천간과 운의 자리에 대한 서로 다른 오행 관계입니다. 동시에 성립하는 범위는 별도로 확인합니다.',unit:['기록된 출생 시각의 1분 범위','가능한 명식'],duration:n=>n+'초',charts:n=>'명식 후보 '+n+'개',quantity:n=>'조건 '+n+'개',jointPrefix:'지정한 모든 작용 방향을 동시에 적용하면, ',overview:(n,e,u)=>'조건 '+n+'개 중 '+e+'개는 모든 후보에서 성립하지 않으며, '+u+'개는 아직 판단할 근거가 부족한 후보를 포함합니다.'},
 ja:{axis:['寒暖','燥湿','強弱構造','病薬','通関'],axisSummary:n=>'全候補で成立 '+n.all+'件、一部成立 '+n.partial+'件、不成立 '+n.excluded+'件、保留 '+n.withheld+'件、不成立・保留の混在 '+n['mixed-no-confirmed']+'件',level:['大運','年運','月運','日運'],kind:['すべての出生候補で条件成立','一部の出生候補で条件成立','すべての出生候補で条件不成立','根拠不足のため判断保留','成立の確認がなく、不成立または判断保留'],scope:'各条件は同じ出生候補の範囲で個別に判定します。指定した作用方向が同時に成立するかどうかと、個々の作用は別々に確認します。条件数は運勢の点数や確率ではありません。',none:'この範囲で、原局の相生構造と運の天干の関係がそろう条件は確認できませんでした。',unknownPeriod:'この出生情報から該当する運の適用範囲を確定できません。',inactivePeriod:'この出生候補の範囲では該当する運がまだ始まっていません。',noPath:'この時期の運と結び付く原局の相生構造を確認できませんでした。',alternatives:'同じ原局の基準天干と運の位置に対する異なる五行関係です。同時に成立する範囲は別に確認します。',unit:['記録された出生時刻の一分間','可能な命式'],duration:n=>n+'秒',charts:n=>'命式候補 '+n+'件',quantity:n=>'条件 '+n+' 件',jointPrefix:'指定した作用方向を同時に適用した場合、',overview:(n,e,u)=>'条件 '+n+' 件を検討しました。全候補で不成立 '+e+' 件、未確定の根拠を含む条件 '+u+' 件です。'}
};
for(const w of Object.values(words)){w.axis=Object.fromEntries(AXES.map((k,i)=>[k,w.axis[i]]));w.level=Object.fromEntries(LEVELS.map((k,i)=>[k,w.level[i]]));w.kind=Object.fromEntries(KINDS.map((k,i)=>[k,w.kind[i]]));}
const fail=reason=>({status:'withheld',reason,...META}),check=x=>{if(!x)throw Error('complete-canonical-coverage-required');},tally=()=>Object.fromEntries(STATES.map(k=>[k,0])),kinds=()=>Object.fromEntries(KINDS.map(k=>[k,0]));
const values=x=>Object.fromEntries(x.map(r=>[r.state,r.measure])),type=(v,total)=>v.supported===total?'all':v.supported>0?'partial':v.excluded===total?'excluded':v.unresolved===total?'withheld':'mixed-no-confirmed';
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),pairState=(a,b)=>a==='excluded'||b==='excluded'?'excluded':a==='supported'&&b==='supported'?'supported':'unresolved';
const directionState=x=>x==='supports'?'supported':['opposes','neutral','inactive','checked-absent'].includes(x)?'excluded':'unresolved';
const groupKey=q=>[q.from,q.to,q.match,q.level,q.slot].join('/');
const bucket=(counts)=>Object.entries(counts).map(([state,count])=>({state,count}));
function normalizeOptions(x,keys){
 check(x&&Object.getPrototypeOf(x)===Object.prototype&&Object.keys(x).every(k=>keys.includes(k)));const {locale='en',detail='compact'}=x;check(Object.hasOwn(words,locale)&&['compact','witnesses'].includes(detail));return {locale,detail};
}
export function prepareFortuneAutomaticReading(birth,observation,options={}){
 try{
  const discovery=prepareFortuneConditionDiscovery(birth,observation,options);if(discovery.status!=='prepared-fortune-condition-discovery')return fail(discovery.reason);
  const catalog=discovery.catalog();check(catalog.status==='checked-fortune-condition-catalog'&&catalog.completeDiscovery&&catalog.totalMeasure>0&&catalog.conditions.length===new Set(catalog.conditions.map(c=>c.id)).size);
  const total=catalog.totalMeasure,conditionById=new Map(catalog.conditions.map(c=>[c.id,c])),cache=new Map();
  function datum(c,locale,detail){
   const key=locale+'/'+c.id;
   if(!cache.has(key)){
    const out=discovery.read({conditionIds:[c.id],locale});
    check(out.status==='checked-fortune-grounded-explanation'&&out.conditions.length===1&&out.discovery.allCandidatesEvaluated&&out.discovery.conditionIds[0]===c.id&&out.domain===catalog.domain&&out.observationUtc===catalog.observationUtc&&out.profile===catalog.profile);
    const p=out.conditions[0],cov=values(p.coverage),rows=new Map();check(same(cov,values(out.joint.coverage))&&STATES.every(k=>Number.isSafeInteger(cov[k])&&cov[k]>=0)&&Object.values(cov).reduce((a,b)=>a+b,0)===total&&cov.supported<=c.discoveryMeasure);
    const axisTotals=Object.fromEntries(c.requirement.axes.map(axis=>[axis,tally()])),axisLabels={};
    for(const g of p.groups){
     check(g.axes.length===c.requirement.axes.length&&g.axisText.length===g.axes.length&&same(g.axes.map(a=>a.axis),c.requirement.axes));
     check([g.patternState,g.reserveState,g.incomingState].every(s=>STATES.includes(s)));
     const base=pairState(pairState(g.patternState,g.reserveState),g.incomingState),axisStates={};
     for(const [i,a] of g.axes.entries()){const state=pairState(base,directionState(a.state));axisStates[a.axis]=state;axisTotals[a.axis][state]+=g.measure;const label=g.axisText[i].label;check(typeof label==='string'&&(!axisLabels[a.axis]||axisLabels[a.axis]===label));axisLabels[a.axis]=label;}
     check(Object.values(axisStates).reduce(pairState,'supported')===g.state);
     for(const r of g.references){check(!rows.has(r.id)&&Number.isSafeInteger(r.measure)&&r.measure>0);rows.set(r.id,{id:r.id,measure:r.measure,interval:r.interval,state:g.state,axes:axisStates});}
    }
    check([...rows.values()].reduce((a,b)=>a+b.measure,0)===total);
    for(const k of STATES)check([...rows.values()].filter(r=>r.state===k).reduce((a,r)=>a+r.measure,0)===cov[k]);
    for(const a of c.requirement.axes)check(Object.values(axisTotals[a]).reduce((x,y)=>x+y,0)===total);
    // Cache only within this immutable prepared birth/observation session.
    cache.set(key,{result:out,rows,cov,axisTotals,axisLabels});if(cache.size>48)cache.delete(cache.keys().next().value);
   }
   const cached=cache.get(key);cache.delete(key);cache.set(key,cached);const {result,rows,cov,axisTotals,axisLabels}=cached,p=result.conditions[0],w=words[locale],resultKind=type(cov,total),text=n=>catalog.domain==='recorded-minute'?w.duration(String(n/1000)):w.charts(n),axisResults=c.requirement.axes.map(axis=>{const x=axisTotals[axis],state=type(x,total);return {axis,title:axisLabels[axis],state,label:w.kind[state],coverage:STATES.map(s=>({state:s,label:p.coverage.find(r=>r.state===s).label,measure:x[s],text:text(x[s])}))};});
   const item={id:c.id,title:p.title,requirement:c.requirement,discoveryMeasure:c.discoveryMeasure,discoveryReferences:c.references,state:resultKind,label:w.kind[resultKind],jointAxesRequired:c.requirement.axes.length>1,coverage:p.coverage,axisResults,groups:p.groups.map(g=>({state:g.state,label:g.label,measure:g.measure,measureText:g.measureText,sourceText:g.sourceText,anchorText:g.anchorText,anchorRoleText:g.anchorRoleText,relationText:g.relationText,reasonCodes:g.reasons,reasonText:g.reasonText,axisText:g.axisText,references:g.references}))};
   if(detail==='witnesses')item.witness=p;
   return {item,rows,cov,axisTotals};
  }
  function alternatives(results,locale){
   // Only compare relation alternatives for the same exact source/target
   // natal category, incoming period/position, fixed model and chart domain.
   // Do not infer joint support for unrelated conditions from their totals.
   const groups=new Map(),out=[];
   for(const r of results){const key=groupKey(r.item.requirement),a=groups.get(key)??[];a.push(r);groups.set(key,a);}
   for(const [key,group] of groups){
    if(group.length<2)continue;const comparisons=[];
    for(let i=0;i<group.length;i++)for(let j=i+1;j<group.length;j++){
     const a=group[i],b=group[j],cover=tally(),axisJoint=Object.fromEntries(a.item.requirement.axes.map(axis=>[axis,tally()])),refs=[];check(a.rows.size===b.rows.size&&a.item.requirement.relation!==b.item.requirement.relation);
     for(const [id,x] of a.rows){const y=b.rows.get(id);check(y&&x.measure===y.measure&&same(x.interval,y.interval));const state=pairState(x.state,y.state);cover[state]+=x.measure;const axes={};for(const axis of a.item.requirement.axes){const q=pairState(x.axes[axis],y.axes[axis]);axes[axis]=q;axisJoint[axis][q]+=x.measure;}refs.push({id,measure:x.measure,interval:x.interval,state,axes});}
     check(Object.values(cover).reduce((a,b)=>a+b,0)===total&&cover.supported===0);
     check(Object.values(axisJoint).every(x=>x.supported===0&&Object.values(x).reduce((m,n)=>m+n,0)===total));comparisons.push({conditionIds:[a.item.id,b.item.id],independent:[a.cov,b.cov],joint:cover,axisComparisons:a.item.requirement.axes.map(axis=>({axis,independent:[a.axisTotals[axis],b.axisTotals[axis]],joint:axisJoint[axis]})),rows:refs,confirmedMutualExclusion:cover.excluded===total});
    }
    out.push({key,conditionIds:group.map(r=>r.item.id),explanation:words[locale].alternatives,comparisons});
   }
   return out;
  }
  function summarize(results,locale,complete){
   const w=words[locale],overall=kinds(),overallAxes=Object.fromEntries(catalog.criteria.axes.map(axis=>[axis,kinds()])),byLevel=catalog.criteria.levels.map(level=>{
    const xs=results.filter(r=>r.item.requirement.level===level),counts=kinds(),axisCounts=Object.fromEntries(catalog.criteria.axes.map(axis=>[axis,kinds()])),positions=catalog.periodCoverage.filter(p=>p.level===level),discovered=catalog.conditions.filter(c=>c.requirement.level===level).length;
    for(const r of xs){counts[r.item.state]++;overall[r.item.state]++;for(const a of r.item.axisResults){axisCounts[a.axis][a.state]++;overallAxes[a.axis][a.state]++;}}
    const note=discovered?null:positions.every(p=>p.coverage.withheld===total)?w.unknownPeriod:positions.every(p=>p.coverage.inactive===total)?w.inactivePeriod:w.noPath;
    return {level,title:w.level[level],discoveredCount:discovered,evaluatedCount:xs.length,scope:positions,conditionCounts:bucket(counts),axisConditionCounts:catalog.criteria.axes.map(axis=>({axis,title:w.axis[axis],counts:bucket(axisCounts[axis]),text:w.axisSummary(axisCounts[axis])})),conditions:xs.map(r=>r.item),note};
   }),unresolved=results.filter(r=>r.cov.unresolved>0).length;
   return {status:complete?'checked-automatic-fortune-reading':'checked-partial-automatic-fortune-reading',...META,domain:catalog.domain,unit:catalog.unit,unitText:w.unit[catalog.domain==='recorded-minute'?0:1],locale,profile:catalog.profile,observationUtc:catalog.observationUtc,criteria:catalog.criteria,scope:w.scope,headline:catalog.conditions.length?(catalog.criteria.axes.length>1?w.jointPrefix:'')+w.overview(results.length,overall.excluded,unresolved):w.none,complete,evaluatedCount:results.length,discoveredCount:catalog.conditions.length,remainingCount:catalog.conditions.length-results.length,conditionCounts:bucket(overall),axisConditionCounts:catalog.criteria.axes.map(axis=>({axis,title:w.axis[axis],counts:bucket(overallAxes[axis]),text:w.axisSummary(overallAxes[axis])})),jointAxesRequired:catalog.criteria.axes.length>1,levels:byLevel,natalPairs:catalog.natalPairs,alternatives:alternatives(results,locale),allCandidatesEvaluatedForEachCondition:true,crossConditionJointNotInferred:true};
  }
  return Object.freeze({status:'prepared-automatic-fortune-reading',...META,domain:catalog.domain,
   catalog(){return structuredClone(catalog);},periodRoleBasis(){return discovery.periodRoleBasis();},
   readAll(options={}){
    try{
     const {locale,detail}=normalizeOptions(options,['locale','detail','maxConditions']);const max=options.maxConditions??256;check(Number.isSafeInteger(max)&&max>=1&&max<=2048);
     if(catalog.conditions.length>max)return {status:'budget-required',...META,discoveredCount:catalog.conditions.length,maxConditions:max,complete:false,reason:'full-catalog-exceeds-explicit-budget'};
     const results=catalog.conditions.map(c=>datum(c,locale,detail));
     return structuredClone(summarize(results,locale,true));
    }catch{return fail('complete-canonical-reading-required');}
   },
   readBatch(options={}){
    try{
     const {locale,detail}=normalizeOptions(options,['locale','detail','start','count']);const start=options.start??0,count=options.count??24;check(Number.isSafeInteger(start)&&start>=0&&start<=catalog.conditions.length&&Number.isSafeInteger(count)&&count>=1&&count<=64);
     const end=Math.min(start+count,catalog.conditions.length),results=catalog.conditions.slice(start,end).map(c=>datum(c,locale,detail)),out=summarize(results,locale,start===0&&end===catalog.conditions.length);
     // A batch must never present local overlaps as whole-catalog analysis.
     return structuredClone({...out,batch:{start,endExclusive:end,nextStart:end<catalog.conditions.length?end:null,remainingAfter:end<catalog.conditions.length?catalog.conditions.length-end:0,total:catalog.conditions.length},alternativesScope:'evaluated-conditions-only'});
    }catch{return fail('valid-canonical-batch-required');}
   }
  });
 }catch{return fail('complete-canonical-reading-required');}
}
