import {prepareTimingBranchAllocationContextFromPhysicalDomain as prepare} from './timing-branch-allocation-context.mjs';
const copy={
 en:{title:'Branch interaction priorities (beta)',intro:'Compare a stated priority hypothesis on the same natal chart and observed periods. A physical branch can be assigned to at most one competing contact within this model.',scope:'Scope',mode:'Evidence basis',natal:'Natal chart',cross:'Natal and period contacts',period:'Incoming periods only',all:'Natal and timing',observed:'Checked physical positions',conditional:'Possible Daeun candidates',chart:'Chart to inspect',allCharts:'All feasible charts',condition:'Contact condition',kind:'Condition detail',family:'Rule and positions',exact:'Exact branch witnesses',modeledCharts:'Charts with retained modeled support',pick:'Choose a contact',add:'Add condition',remove:'Remove',clear:'Clear',compare:'Compare',noCatalog:'No ranked contacts in this scope.',withheld:'The required positions are not fully established. No branch has been inferred.',inactive:'Daeun has not started in the checked roster.',natalCount:'Feasible natal charts',detected:'Detected in chart candidates',joint:'All chosen contacts together',individual:'Each contact',matches:'Candidates with a compatible allocation',conflict:'An incompatible subset',optimal:'Compatible optimal allocations',none:'No compatible allocation',notDetected:'Contact not detected',inactivePosition:'Position has no active period',unranked:'Outside priority model',some:'Some optimal allocations',every:'Every optimal allocation',excluded:'No optimal allocation',selected:'Selected physical witnesses',example:'One compatible allocation',modelBasis:'Total modeled birth-time support',samples:'Matching recorded-minute samples',inactiveModel:'Retained before-start or before-birth support',relaxed:'Relaxed active branch hypotheses',relaxedInactive:'Also checked a nonactive Daeun hypothesis',unavailable:'Unresolved outside checked birth intervals',sampleOnly:'Recorded-minute sample only',retained:'Retained modeled support',excludedRelaxed:'Excluded in the relaxed branch domain',note:'Counts are not probabilities. Priority is a model assumption, not proof of actual interaction, root loss, or future outcomes.',positions:{year:'Year',month:'Month',day:'Day',hour:'Hour',daeun:'Daeun',seun:'Yearly',wolun:'Monthly',ilun:'Daily'},relations:{'six-clash':'Six clash','three-harmony':'Three harmony','seasonal-meeting':'Seasonal meeting','mutual-punishment':'Mutual punishment','self-punishment':'Self-punishment','punishment-pair':'Punishment pair','punishment-trio':'Punishment trio','six-harmony':'Six harmony','six-harm':'Six harm','six-break':'Six break'}},
 ko:{title:'지지 관계의 우선순위 (베타)',intro:'동일한 원국과 조회 시점의 운으로 합·충·형·해·파의 우선순위를 비교합니다. 서로 경합하는 관계에서는 한 위치의 지지를 중복 배정하지 않는 가정을 적용합니다.',scope:'관계 범위',mode:'비교 기준',natal:'원국',cross:'원국과 운 사이',period:'운끼리',all:'원국과 운 전체',observed:'확인된 지지 관계',conditional:'대운 미확정 후보별 관계',chart:'확인할 명식',allCharts:'가능한 명식 전체',condition:'비교할 관계',kind:'관계의 세부 기준',family:'관계 유형과 위치',exact:'실제 지지까지 지정',modeledCharts:'모델로 확인된 성립 명식 수',pick:'관계 선택',add:'조건 추가',remove:'삭제',clear:'모두 지우기',compare:'비교',noCatalog:'이 범위에 비교할 관계가 없습니다.',withheld:'필요한 지지를 확정할 수 없어 분석을 보류합니다. 미확정 지지를 임의로 채우지 않습니다.',inactive:'조회 시점에 대운이 아직 시작되지 않았습니다.',natalCount:'가능한 원국 수',detected:'해당 관계가 있는 명식',joint:'선택한 관계의 동시 성립',individual:'개별 관계',matches:'같이 성립 가능한 명식 수',conflict:'동시에 성립할 수 없는 조건',optimal:'조건을 충족하는 최적 배정 수',none:'동시 성립 불가',notDetected:'해당 관계 없음',inactivePosition:'아직 시작되지 않은 운',unranked:'우선순위 모델 외 관계',some:'일부 최적 배정에서 성립',every:'모든 최적 배정에서 성립',excluded:'최적 배정에서 성립하지 않음',selected:'선택한 명식의 근거',example:'동시 성립 가능한 배정 예시',modelBasis:'조건을 충족하는 출생 시각 범위의 합계',samples:'조건을 충족하는 분 단위 출생 시각 표본 수',inactiveModel:'출생 전·첫 대운 시작 전 범위의 합계',relaxed:'가정 가능한 대운 지지',relaxedInactive:'대운 시작 전인 후보도 별도로 확인',unavailable:'확인된 출생 시각 범위 밖은 미확정',sampleOnly:'기록 시각 표본만 확인',retained:'모델로 확인된 근거 있음',excludedRelaxed:'가정 가능한 지지 범위에서 성립 불가',note:'후보 수는 확률이 아닙니다. 우선순위는 명리 규칙의 작용을 비교하기 위한 가정이며, 실제 변화나 사건을 확정하지 않습니다.',positions:{year:'년주',month:'월주',day:'일주',hour:'시주',daeun:'대운',seun:'세운',wolun:'월운',ilun:'일운'},relations:{'six-clash':'육충','three-harmony':'삼합','seasonal-meeting':'방합','mutual-punishment':'상형','self-punishment':'자형','punishment-pair':'형의 두 지지','punishment-trio':'삼형','six-harmony':'육합','six-harm':'육해','six-break':'육파'}},
 ja:{title:'地支関係の優先順位（ベータ版）',intro:'同じ命式と観測時点の運を用い、合・冲・刑・害・破の優先順位を比較します。競合する関係に同じ位置の地支を重複して割り当てないモデルです。',scope:'関係の範囲',mode:'比較の根拠',natal:'命式',cross:'命式と運の間',period:'運同士',all:'命式と運の全体',observed:'確認済みの地支関係',conditional:'大運未確定の候補別関係',chart:'確認する命式',allCharts:'可能な命式すべて',condition:'比較する関係',kind:'条件の詳細',family:'関係の種類と位置',exact:'地支まで指定',modeledCharts:'モデルで成立を確認した命式数',pick:'関係を選択',add:'条件を追加',remove:'削除',clear:'すべて削除',compare:'比較',noCatalog:'この範囲に比較できる関係はありません。',withheld:'必要な地支を確定できないため、分析を保留します。未確定の地支を推測しません。',inactive:'観測時点で大運はまだ始まっていません。',natalCount:'可能な命式数',detected:'該当関係のある命式',joint:'選んだ関係の同時成立',individual:'個別の関係',matches:'両立できる命式数',conflict:'両立できない条件',optimal:'条件を満たす最適割り当て数',none:'同時成立しない',notDetected:'該当関係なし',inactivePosition:'まだ始まっていない運',unranked:'優先順位モデルの対象外',some:'一部の最適割り当てで成立',every:'すべての最適割り当てで成立',excluded:'最適割り当てで成立しない',selected:'選んだ命式の根拠',example:'両立できる割り当ての例',modelBasis:'条件を満たす出生時刻範囲の合計',samples:'条件を満たす分単位の出生時刻の標本数',inactiveModel:'出生前・最初の大運開始前の範囲の合計',relaxed:'仮定上の大運地支',relaxedInactive:'大運開始前の候補も別途確認',unavailable:'確認済みの出生時刻範囲外は未確定',sampleOnly:'記録時刻の標本のみ確認',retained:'モデルで確認済みの根拠あり',excludedRelaxed:'仮定上の地支範囲では成立しない',note:'候補数は確率ではありません。優先順位は命理規則の作用を比べるための仮定であり、実際の変化や出来事を確定するものではありません。',positions:{year:'年柱',month:'月柱',day:'日柱',hour:'時柱',daeun:'大運',seun:'年運',wolun:'月運',ilun:'日運'},relations:{'six-clash':'六冲','three-harmony':'三合','seasonal-meeting':'方合','mutual-punishment':'相刑','self-punishment':'自刑','punishment-pair':'刑の二支','punishment-trio':'三刑','six-harmony':'六合','six-harm':'六害','six-break':'六破'}}
};
const stateKey={'in-some-optima':'some','in-every-optimum':'every','in-no-optimum':'excluded','not-detected':'notDetected','inactive-position':'inactivePosition','outside-ranked-policy':'unranked','outside-scope':'unranked'};
const conditionState={'retained-modeled-support':'retained','recorded-minute-sample-only':'sampleOnly','excluded-in-relaxed-branch-domain':'excludedRelaxed','unresolved-outside-retained-model':'unavailable'};
export function renderTimingBranchAllocationPanel(loadBasis,{node,text,resultSign,chartLabel}){
 const t=(tag,key,cls)=>text(tag,l=>copy[l][key],cls),d=node('details',null,'hidden-card calendar-trace timing-branch-allocation');d.dataset.timingBranchAllocation='';d.append(t('summary','title'));const body=node('div');d.append(body);
 const label=(key,input)=>{const a=t('label',key);a.append(input);return a;};
 const option=(s,key,value=key)=>{const o=t('option',key);o.value=value;s.append(o);};
 const contact=(id,l)=>{const [rule,...parts]=id.split('/'),c=copy[l];return c.relations[rule]+' · '+parts.map(p=>{const [slot,sign]=p.split(':');return c.positions[slot]+(sign?' '+resultSign(sign,'branch',l):'');}).join(' / ');};
 const localizedQuestions=(id,l)=>contact(id,l);
 const duration=(ms,l)=>{const u={en:['h','m','s','ms'],ko:['시간','분','초','밀리초'],ja:['時間','分','秒','ミリ秒']}[l],v=[3600000,60000,1000,1],parts=[];for(let i=0;i<v.length;i++){const n=Math.floor(ms/v[i]);if(n)parts.push(n+' '+u[i]);ms%=v[i];}return parts.join(' ')||'0 '+u[3];};
 const qKey=q=>q.kind+'|'+q.id;
 const metric=(dl,key,value)=>dl.append(t('dt',key),text('dd',()=>String(value)));
 const pMetric=(out,key,value)=>out.append(text('p',l=>copy[l][key]+': '+value,'marker-lens'));
 const showExample=(out,ids)=>{if(!ids?.length)return;out.append(t('h5','example'));const list=node('ul',null,'timing-branch-witness-list');for(const id of ids)list.append(text('li',l=>contact(id,l)));out.append(list);};
 d.addEventListener('toggle',()=>{
  if(!d.open||body.childNodes.length)return;
  body.append(t('p','intro','marker-lens'));
  let api;try{api=prepare(loadBasis());}catch{body.append(t('p','withheld','marker-lens'));return;}
  if(api.status!=='prepared-timing-branch-allocation-context'){body.append(t('p','withheld','marker-lens'));return;}
  const coverage=api.coverage(),controls=node('div',null,'stem-allocation-controls'),scope=node('select'),mode=node('select'),condition=node('select'),kind=node('select'),chart=node('select');
  scope.dataset.timingBranchScope='';mode.dataset.timingBranchMode='';condition.dataset.timingBranchCondition='';kind.dataset.timingBranchKind='';chart.dataset.timingBranchChart='';
  for(const s of ['cross','all','natal','period'])option(scope,s);
  option(mode,'observed');if(coverage.conditionalDaeunAdmissible)option(mode,'conditional');if(coverage.conditionalDaeunAdmissible)mode.value='conditional';
  controls.append(label('scope',scope),label('mode',mode));body.append(controls);
  const message=node('div'),list=node('ol',null,'timing-branch-selected-conditions'),actions=node('div',null,'haegong-multi-actions'),answer=node('div');answer.dataset.timingBranchResult='';
  const add=t('button','add'),clear=t('button','clear'),compare=t('button','compare');for(const b of [add,clear,compare])b.type='button';add.dataset.timingBranchAdd='';clear.dataset.timingBranchClear='';compare.dataset.timingBranchCompare='';actions.append(add,clear,compare);
  const picker=node('div',null,'stem-allocation-controls timing-branch-condition-controls'),kindLabel=label('kind',kind);option(kind,'family','family-positions');option(kind,'exact','exact-witness');picker.append(kindLabel,label('condition',condition));body.append(message,picker,list,actions,answer,t('p','note','marker-lens'));
  let selected=[],overview=null,options=[],result=null;
  const modeNow=()=>scope.value==='natal'?'observed':mode.value;
  function wipeResult(){result=null;answer.replaceChildren();delete answer.dataset.timingBranchJoint;chart.value='';}
  function showSelected(){
   list.replaceChildren();for(const [i,q] of selected.entries()){const li=node('li'),span=text('span',l=>localizedQuestions(q.id,l)),remove=t('button','remove');remove.type='button';remove.addEventListener('click',()=>{selected.splice(i,1);wipeResult();showSelected();});li.append(span,remove);list.append(li);}
   add.disabled=!condition.value||selected.length>=4||selected.some(q=>qKey(q)===condition.value);clear.disabled=!selected.length;compare.disabled=!selected.length;
  }
  function reset(preserve=false){
   if(!preserve)selected=[];wipeResult();message.replaceChildren();condition.replaceChildren();option(condition,'pick','');options=[];overview=null;
   mode.disabled=scope.value==='natal';
   const basis=modeNow();kindLabel.hidden=basis==='observed';
   const dl=node('dl',null,'birth-date-pair');metric(dl,'natalCount',coverage.natalCandidateCount);message.append(dl);if(coverage.inactive.includes('daeun'))message.append(t('p','inactive','marker-lens'));
   if(basis==='observed'){
    overview=api.observedOverview(scope.value);if(overview.status==='modeled-observation'){
     options=overview.counts.filter(e=>e.someOptimumCandidates+e.everyOptimumCandidates+e.noOptimumCandidates>0).map(e=>({id:e.id,kind:'exact-witness',detected:e.detectedCandidates}));
    }
   }else{const c=api.conditionalCatalog(scope.value);if(c.status==='conditional-catalog')options=(kind.value==='family-positions'?c.families:c.exact).map(id=>({kind:kind.value,id}));else overview=c;}
   if(overview?.status==='withheld'){message.append(t('p','withheld','marker-lens'));}
   else if(!options.length)message.append(t('p','noCatalog','marker-lens'));
   for(const q of options){const o=text('option',l=>contact(q.id,l));o.value=qKey(q);condition.append(o);}
   condition.disabled=!options.length;showSelected();
  }
  function observedResult(out,row){
   const dl=node('dl',null,'birth-date-pair');metric(dl,'optimal',row.jointCount+' / '+row.optimalAllocationCount);out.append(dl);
   const ol=node('ol');for(const r of row.individual)ol.append(text('li',l=>contact(r.id,l)+' · '+copy[l][stateKey[r.state]??'excluded']+' · '+r.count));out.append(ol);showExample(out,row.jointExample);
  }
  function conditionalMetrics(out,r){
   out.append(text('p',l=>copy[l][conditionState[r.state]],'marker-lens'));const dl=node('dl',null,'birth-date-pair');metric(dl,'samples',r.sampledOccurrences);dl.append(t('dt','modelBasis'),text('dd',l=>duration(r.modeledBirthMs,l)));
   if(r.inactiveModeledBirthMs)dl.append(t('dt','inactiveModel'),text('dd',l=>duration(r.inactiveModeledBirthMs,l)));out.append(dl);
   if(r.relaxedBranches.length)out.append(text('p',l=>copy[l].relaxed+': '+r.relaxedBranches.map(s=>resultSign(s,'branch',l)).join(' · '),'marker-lens'));
   if(r.relaxedInactive)out.append(t('p','relaxedInactive','marker-lens'));
  }
  function renderResult(){
   answer.replaceChildren();delete answer.dataset.timingBranchJoint;if(!result||result.status==='withheld'){answer.append(t('p','withheld','marker-lens'));return;}
   const conditional=modeNow()==='conditional',rows=result.rows,chosen=chart.value;const supported=conditional?rows.filter(r=>r.joint.modeledBirthMs>0):rows.filter(r=>r.jointCount!=='0');
   const joint=conditional?supported.length:result.joint.length;answer.dataset.timingBranchJoint=joint+'/'+rows.length;
   const dl=node('dl',null,'birth-date-pair');metric(dl,conditional?'modeledCharts':'joint',joint+' / '+rows.length);answer.append(dl);
   const conditions=node('ol');for(const [i,q] of selected.entries()){
    const n=conditional?rows.filter(r=>r.individual[i].modeledBirthMs>0).length:result.individual[i].length;
    conditions.append(text('li',l=>contact(q.id,l)+' · '+copy[l].individual+': '+n+' / '+rows.length));
   }answer.append(conditions);
   if(!conditional&&result.minimalConflict)answer.append(text('p',l=>copy[l].conflict+': '+result.minimalConflict.map(id=>selected.findIndex(q=>q.id===id)+1).join(', '),'marker-lens'));
   if(conditional&&!joint){const samples=rows.filter(r=>r.joint.sampledOccurrences>0).length;if(samples)answer.append(text('p',l=>copy[l].sampleOnly+': '+samples+' / '+rows.length,'marker-lens'));}
   const prev=chosen,controls=node('div',null,'stem-allocation-controls timing-branch-chart-controls');chart.replaceChildren();option(chart,'allCharts','');for(const row of rows){const o=text('option',l=>chartLabel(row.signature,l));o.value=row.signature;chart.append(o);}chart.value=rows.some(r=>r.signature===prev)?prev:rows.length===1?rows[0].signature:'';
   controls.append(label('chart',chart));answer.append(controls);const row=rows.find(x=>x.signature===chart.value);
   if(row){const detail=node('section',null,'timing-branch-selected-detail');detail.append(t('h5','selected'),text('p',l=>chartLabel(row.signature,l),'timing-branch-chart-readback'));if(conditional){detail.dataset.timingBranchModeledMs=String(row.joint.modeledBirthMs);detail.dataset.timingBranchSampled=String(row.joint.sampledOccurrences);detail.dataset.timingBranchInactiveMs=String(row.joint.inactiveModeledBirthMs);conditionalMetrics(detail,row.joint);
    const individual=node('ul',null,'timing-branch-witness-list');for(const [i,r] of row.individual.entries())individual.append(text('li',l=>contact(selected[i].id,l)+' · '+copy[l][conditionState[r.state]]+' · '+duration(r.modeledBirthMs,l)));detail.append(individual);
    const k=row.joint.relaxedMinimalConflict;if(k)detail.append(text('p',l=>copy[l].conflict+': '+k.join(', '),'marker-lens'));const actual=row.joint.allocationWitnesses.find(w=>row.joint.modeledWitnesses.some(m=>m.status==='active'?m.pillar?.split(' ')[1]===w.daeunBranch:w.daeunActivity==='inactive'));if(actual)showExample(detail,actual.assignment);}else{detail.dataset.timingBranchOptimalJoint=row.jointCount;observedResult(detail,row);}answer.append(detail);}
  }
  scope.addEventListener('change',()=>reset());mode.addEventListener('change',()=>reset());kind.addEventListener('change',()=>reset(true));condition.addEventListener('change',showSelected);chart.addEventListener('change',renderResult);
  add.addEventListener('click',()=>{if(add.disabled)return;const q=options.find(x=>qKey(x)===condition.value);if(!q)return;selected.push(q);wipeResult();condition.value='';showSelected();});
  clear.addEventListener('click',()=>{selected=[];wipeResult();showSelected();});
  compare.addEventListener('click',()=>{if(compare.disabled)return;chart.value='';result=modeNow()==='observed'?api.observedQuery(selected.map(q=>q.id),scope.value):api.conditionalQuery(selected.map(({kind,id})=>({kind,id})),scope.value);renderResult();});reset();
 });
 return d;
}
