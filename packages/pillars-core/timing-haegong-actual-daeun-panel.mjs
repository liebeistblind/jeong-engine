import {prepareHaegongActualDaeunSupportFromPhysicalDomain} from './timing-haegong-actual-daeun-support.mjs';
import {timingPhysicalDomainInputs} from './timing-physical-domain.mjs';
const copy={
 en:{title:'Conditional decade evidence (beta)',intro:'Compare possible decade pillars within one chart. The model uses birth-minute intervals with stable calendar rules; boundary-crossing intervals remain unresolved. Counts are not birth-time probabilities.',pick:'Choose a target position above to compare the evidence.',all:'All candidate charts',selected:'Selected candidate chart',joint:'Both conditions',harmony:'Complete harmony',clash:'Clash',punishment:'Complete punishment',noble:'Noble Person',countLabels:['Observed','Excluded','Model support','Unresolved'],observed:'Observed evidence',excluded:'Logically excluded',supported:'Modeled support',unresolved:'No model support; unresolved',periods:'Supporting decades',none:'None in the retained model',withheld:n=>`Birth-minute intervals withheld: ${n}.`,error:'A conditional decade domain could not be established.',limit:'Unresolved means the retained model has no supporting evidence, not that all possible birth times are excluded. Contacts do not establish actual void removal.'},
 ko:{title:'미확정 대운의 조건별 근거 (베타)',intro:'같은 명식에서 가능한 대운을 비교합니다. 절입·시차 등 계산 기준이 유지되는 출생 시각만 모형에 포함하며, 경계를 지나는 분은 보류합니다. 후보 수는 확률이 아닙니다.',pick:'위에서 확인할 위치를 선택하면 조건별 근거가 표시됩니다.',all:'전체 명식 후보',selected:'선택 명식',joint:'두 조건의 동시 성립',harmony:'완전한 합',clash:'충',punishment:'완전한 형',noble:'천을귀인',countLabels:['기존 근거','논리적 제외','모형 내 근거','보류'],observed:'기존 근거',excluded:'논리적 제외',supported:'모형 내 근거',unresolved:'모형 내 근거 없음·보류',periods:'해당 대운',none:'확인된 모형 범위에서 없음',withheld:n=>`보류한 출생 시각: ${n}분.`,error:'미확정 대운의 조건 범위를 확인할 수 없습니다.',limit:'보류는 모형 안에서 근거를 찾지 못했다는 뜻이며, 가능한 출생 시각 전체를 배제하지 않습니다. 합·충 등의 근거만으로 실제 해공을 확정하지 않습니다.'},
 ja:{title:'未確定の大運の条件別根拠（ベータ版）',intro:'同じ命式で可能な大運を比較します。節入りや時差などの計算基準が変わらない出生時刻をモデルに含め、境界をまたぐ一分間は保留します。候補数は確率ではありません。',pick:'上で確認する位置を選ぶと条件別の根拠を表示します。',all:'すべての命式候補',selected:'選択した命式',joint:'二条件の同時成立',harmony:'完全な合',clash:'冲',punishment:'完全な刑',noble:'天乙貴人',countLabels:['既存の根拠','論理的除外','モデル内の根拠','保留'],observed:'既存の根拠',excluded:'論理的に除外',supported:'モデル内の根拠あり',unresolved:'モデル内に根拠なし・保留',periods:'該当する大運',none:'確認済みモデル内になし',withheld:n=>`保留した出生時刻：${n}分。`,error:'未確定の大運の条件範囲を確定できませんでした。',limit:'保留はモデル内に根拠がないことを示し、可能な出生時刻すべてを除外するものではありません。実際の解空は確定しません。'}
};
const multiCopy={
 en:{title:'Compare multiple conditions (beta)',intro:'Save up to four conditions from the controls above. Check whether they can share one chart and one possible Decade pillar.',add:'Add condition',added:'Already added',full:'Four conditions saved',choose:'Select a condition',clear:'Clear',remove:n=>'Remove '+n,waiting:'Add at least two distinct conditions.',limit:'A shared witness must belong to the same candidate and period. Sampled birth minutes and modeled intervals are separate; neither measures probability.',joint:'Conditions together',conflict:'Conflicting conditions',sample:'Sampled minute',sampleCount:n=>n===1?'1 sample':n+' samples',model:'Retained modeled support',anchors:{year:'Year anchor',day:'Day anchor'},targets:{year:'Year',month:'Month',day:'Day',hour:'Hour',daeun:'Decade',seun:'Yearly',wolun:'Monthly',ilun:'Daily'},scopes:{natal:'Birth chart',timing:'Incoming periods',combined:'Birth chart & periods'},families:{harmony:'Harmony',clash:'Clash',punishment:'Punishment',noble:'Noble Person'}},
 ko:{title:'복합 조건 비교 (베타)',intro:'위에서 선택한 조건을 최대 4개까지 추가해 같은 명식과 대운에서 동시에 성립하는지 비교합니다.',add:'조건 추가',added:'추가된 조건',full:'최대 4개 추가됨',choose:'조건 선택 필요',clear:'초기화',remove:n=>n+'번 삭제',waiting:'서로 다른 조건을 2개 이상 추가하세요.',limit:'동시 성립은 동일한 명식과 대운에서 확인합니다. 분 단위 표본과 모형 속 시간 구간은 별개이며 확률이 아닙니다.',joint:'복합 조건 동시 성립',conflict:'양립할 수 없는 조건',sample:'분 단위 표본',sampleCount:n=>n+'개',model:'모형 내 근거',anchors:{year:'년주 기준',day:'일주 기준'},targets:{year:'년주',month:'월주',day:'일주',hour:'시주',daeun:'대운',seun:'세운',wolun:'월운',ilun:'일운'},scopes:{natal:'원국',timing:'운 포함',combined:'원국과 운'},families:{harmony:'합',clash:'충',punishment:'형',noble:'천을귀인'}},
 ja:{title:'複数条件の比較（ベータ版）',intro:'上の設定から最大4条件を追加し、同じ命式と大運で同時に成立するかを比較します。',add:'条件を追加',added:'追加済み',full:'上限4条件',choose:'条件を選択',clear:'クリア',remove:n=>n+'番を削除',waiting:'異なる条件を2つ以上追加してください。',limit:'同時成立は同じ命式と大運で確認します。一分ごとの標本とモデル内の時間区間は別であり、確率を示しません。',joint:'複数条件の同時成立',conflict:'両立しない条件',sample:'一分ごとの標本',sampleCount:n=>n+'件',model:'モデル内の根拠',anchors:{year:'年柱基準',day:'日柱基準'},targets:{year:'年柱',month:'月柱',day:'日柱',hour:'時柱',daeun:'大運',seun:'年運',wolun:'月運',ilun:'日運'},scopes:{natal:'命式',timing:'運を含む',combined:'命式と運'},families:{harmony:'合',clash:'冲',punishment:'刑',noble:'天乙貴人'}}
};
const conditionKey=q=>JSON.stringify([q.anchor,q.target,q.scope,[...q.required].sort()]);
const conditionLabel=(q,l)=>{const c=multiCopy[l];return [c.anchors[q.anchor],c.targets[q.target],c.scopes[q.scope],q.required.map(f=>c.families[f]).join(' + ')].join(' · ');};
const keys=['observed-existing','excluded-in-relaxed-domain','retained-model-support','no-support-in-retained-model-unresolved-outside'];
const statusLabels=['observed','excluded','supported','unresolved'];
const pill=(p,l,resultSign)=>{const [s,b]=p.split(' ');return resultSign(s,'stem',l)+' '+resultSign(b,'branch',l);};
export function renderConditionalDaeunHaegong(loadBasis,getQuery,{node,text,resultSign,chartLabel}){
 const basis=loadBasis(),inputs=timingPhysicalDomainInputs(basis);if(!inputs||inputs.birth.birthTime||!['forward','reverse','birth-rule'].includes(inputs.direction)||basis.unavailable.length!==1||basis.unavailable[0]!=='daeun')return null;
 const t=(tag,key,cls)=>text(tag,l=>copy[l][key],cls),detail=node('details',null,'timing-haegong-conditional');detail.dataset.haegongConditionalDaeun='';
 const summary=node('summary');summary.append(t('span','title'));detail.append(summary);const body=node('div');detail.append(body);let prepared;
 const saved=[];let multiOpen=false;
 function renderMulti(current){
  const m=node('details',null,'haegong-multi-conditions');m.dataset.haegongMultiConditions='';m.open=multiOpen;
  const st=node('summary');st.append(text('span',l=>multiCopy[l].title));m.append(st);body.append(m);
  m.addEventListener('toggle',()=>{if(m.isConnected)multiOpen=m.open;});
  const contents=node('div');m.append(contents);
  contents.append(text('p',l=>multiCopy[l].intro,'marker-lens'));
  const q=current?.question,duplicate=q&&saved.some(x=>conditionKey(x)===conditionKey(q)),canAdd=q&&saved.length<4&&!duplicate;
  const addKey=!q?'choose':duplicate?'added':saved.length>=4?'full':'add';
  const actions=node('div',null,'haegong-multi-actions'),add=text('button',l=>multiCopy[l][addKey]),clear=text('button',l=>multiCopy[l].clear);
  add.type=clear.type='button';add.dataset.haegongMultiAdd='';clear.dataset.haegongMultiClear='';add.disabled=!canAdd;clear.disabled=!saved.length;
  const rerender=(selector)=>{multiOpen=true;paint();const requested=body.querySelector(selector);const target=(requested&&!requested.disabled?requested:null)??body.querySelector('[data-haegong-multi-add]:not(:disabled)')??body.querySelector('[data-haegong-multi-clear]:not(:disabled)')??body.querySelector('[data-haegong-multi-conditions] > summary');target?.focus();};
  add.addEventListener('click',()=>{if(!canAdd)return;saved.push({anchor:q.anchor,target:q.target,scope:q.scope,required:[...q.required]});rerender('[data-haegong-multi-remove="'+saved.length+'"]');});
  clear.addEventListener('click',()=>{saved.length=0;rerender('[data-haegong-multi-add]');});
  actions.append(add,clear);contents.append(actions);
  const list=node('ol',null,'haegong-multi-saved');list.dataset.haegongMultiSaved='';list.setAttribute('role','list');
  for(const [index,condition] of saved.entries()){
   const li=node('li'),number=node('span',String(index+1),'haegong-multi-index'),label=text('span',l=>conditionLabel(condition,l),'haegong-multi-label'),remove=text('button',l=>multiCopy[l].remove(index+1));number.setAttribute('aria-hidden','true');li.dataset.conditionIndex=String(index+1);
   remove.type='button';remove.dataset.haegongMultiRemove=String(index+1);remove.addEventListener('click',()=>{saved.splice(index,1);rerender('[data-haegong-multi-remove="'+Math.min(index+1,saved.length)+'"]');});li.append(number,label,remove);list.append(li);
  }contents.append(list);
  if(saved.length<2||!prepared?.queryMultiple){contents.append(text('p',l=>multiCopy[l].waiting,'marker-lens'));return;}
  const result=prepared.queryMultiple(saved);if(result.status!=='multiple-conditional-evidence-only'){contents.append(t('p','error','marker-lens'));return;}
  const summary=keys.map(k=>result.jointSummary[k]),all=text('p',l=>multiCopy[l].joint+': '+summary.map((n,i)=>copy[l].countLabels[i]+' '+n).join(' · '),'marker-lens');all.dataset.haegongMultiJoint=summary.join('/');contents.append(all);
  const selected=result.rows.find(r=>r.signature===current?.signature);
  if(selected){
   const x=selected.joint,heading=text('h4',l=>copy[l].selected+' · '+chartLabel(selected.signature,l),'timing-haegong-result-heading'),state=text('p',l=>copy[l][statusLabels[keys.indexOf(x.state)]]+(x.retainedModeledMatched.length?' · '+copy[l].periods+': '+x.retainedModeledMatched.map(p=>pill(p,l,resultSign)).join(' / '):''));
   state.dataset.haegongMultiSelected=x.state;state.dataset.modeledMs=String(x.retainedModeledMs);state.dataset.sampledOccurrences=String(x.sampledActiveOccurrences);contents.append(heading,state);
   
   if(x.sampledActiveMatched.length&&x.retainedModeledMatched.length===0)contents.append(text('p',l=>multiCopy[l].sample+': '+x.sampledActiveMatched.map(p=>pill(p,l,resultSign)).join(' / ')+' · '+multiCopy[l].sampleCount(x.sampledActiveOccurrences),'marker-lens'));
   if(x.minimalRelaxedConflict){const conflict=text('p',l=>multiCopy[l].conflict+': '+x.minimalRelaxedConflict.map(n=>l==='ko'?n+'번':l==='ja'?n+'番':String(n)).join(', '),'marker-lens');conflict.dataset.haegongMultiConflict=x.minimalRelaxedConflict.join(',');contents.append(conflict);}
  }contents.append(text('p',l=>multiCopy[l].limit,'marker-lens'));
 }
 function paint(){
  if(!detail.open)return;body.replaceChildren();body.append(t('p','intro','marker-lens'));
  const current=getQuery();if(!current?.question){body.append(t('p','pick','marker-lens'));if(saved.length||multiOpen)renderMulti(current);return;}
  try{prepared??=prepareHaegongActualDaeunSupportFromPhysicalDomain(basis);}catch{body.append(t('p','error','marker-lens'));return;}
  if(prepared.status!=='prepared-conditional-daeun-support'){body.append(t('p','error','marker-lens'));return;}
  const q=prepared.query(current.question);if(q.status!=='conditional-evidence-only'){body.append(t('p','error','marker-lens'));return;}
  body.append(text('p',l=>copy[l].withheld(q.withheldMinutes),'marker-lens'));
  const selected=q.rows.find(r=>r.signature===current.signature);
  const conditions=q.required.map((f,i)=>({label:f,items:q.rows.map(r=>r.individual[i]),selected:selected?.individual[i]}));
  if(q.required.length>1)conditions.push({label:'joint',items:q.rows.map(r=>r.joint),selected:selected?.joint});
  body.append(t('h4','all','timing-haegong-result-heading'));
  for(const c of conditions){
   const summary=keys.map(k=>c.items.filter(r=>r.state===k).length),line=text('p',l=>copy[l][c.label]+': '+summary.map((n,i)=>copy[l].countLabels[i]+' '+n).join(' · '),'marker-lens');
   line.dataset.haegongConditionalCount=c.label;line.dataset.counts=summary.join('/');body.append(line);
  }
  if(selected){body.append(text('h4',l=>copy[l].selected+' · '+chartLabel(selected.signature,l),'timing-haegong-result-heading'));
   const list=node('dl',null,'birth-date-pair');for(const c of conditions){
    const x=c.selected,label=statusLabels[keys.indexOf(x.state)],dd=text('dd',l=>copy[l][label]+(x.retainedModeledMatched.length?' · '+copy[l].periods+': '+x.retainedModeledMatched.map(p=>pill(p,l,resultSign)).join(' / '):''));
    dd.dataset.haegongConditionalSelected=c.label;dd.dataset.state=x.state;dd.dataset.modeledMs=String(x.retainedModeledMs);list.append(t('dt',c.label),dd);
   }body.append(list);
  }
  body.append(t('p','limit','marker-lens'));renderMulti(current);
 }
 detail.addEventListener('toggle',paint);
 return {detail,paint};
}
