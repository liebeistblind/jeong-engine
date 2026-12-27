import {prepareHaegongActualDaeunSupportFromPhysicalDomain} from './timing-haegong-actual-daeun-support.mjs';
import {timingPhysicalDomainInputs} from './timing-physical-domain.mjs';
const copy={
 en:{title:'Conditional decade evidence (beta)',intro:'Compare possible decade pillars within one chart. The model uses birth-minute intervals with stable calendar rules; boundary-crossing intervals remain unresolved. Counts are not birth-time probabilities.',pick:'Choose a target position above to compare the evidence.',all:'All candidate charts',selected:'Selected candidate chart',joint:'Both conditions',harmony:'Complete harmony',clash:'Clash',punishment:'Complete punishment',noble:'Noble Person',countLabels:['Observed','Excluded','Model support','Unresolved'],observed:'Observed evidence',excluded:'Logically excluded',supported:'Modeled support',unresolved:'No model support; unresolved',periods:'Supporting decades',none:'None in the retained model',withheld:n=>`Birth-minute intervals withheld: ${n}.`,error:'A conditional decade domain could not be established.',limit:'Unresolved means the retained model has no supporting evidence, not that all possible birth times are excluded. Contacts do not establish actual void removal.'},
 ko:{title:'미확정 대운의 조건별 근거 (베타)',intro:'같은 명식에서 가능한 대운을 비교합니다. 절입·시차 등 계산 기준이 유지되는 출생 시각만 모형에 포함하며, 경계를 지나는 분은 보류합니다. 후보 수는 확률이 아닙니다.',pick:'위에서 확인할 위치를 선택하면 조건별 근거가 표시됩니다.',all:'전체 명식 후보',selected:'선택 명식',joint:'두 조건의 동시 성립',harmony:'완전한 합',clash:'충',punishment:'완전한 형',noble:'천을귀인',countLabels:['기존 근거','논리적 제외','모형 내 근거','보류'],observed:'기존 근거',excluded:'논리적 제외',supported:'모형 내 근거',unresolved:'모형 내 근거 없음·보류',periods:'해당 대운',none:'확인된 모형 범위에서 없음',withheld:n=>`보류한 출생 시각: ${n}분.`,error:'미확정 대운의 조건 범위를 확인할 수 없습니다.',limit:'보류는 모형 안에서 근거를 찾지 못했다는 뜻이며, 가능한 출생 시각 전체를 배제하지 않습니다. 합·충 등의 근거만으로 실제 해공을 확정하지 않습니다.'},
 ja:{title:'未確定の大運の条件別根拠（ベータ版）',intro:'同じ命式で可能な大運を比較します。節入りや時差などの計算基準が変わらない出生時刻をモデルに含め、境界をまたぐ一分間は保留します。候補数は確率ではありません。',pick:'上で確認する位置を選ぶと条件別の根拠を表示します。',all:'すべての命式候補',selected:'選択した命式',joint:'二条件の同時成立',harmony:'完全な合',clash:'冲',punishment:'完全な刑',noble:'天乙貴人',countLabels:['既存の根拠','論理的除外','モデル内の根拠','保留'],observed:'既存の根拠',excluded:'論理的に除外',supported:'モデル内の根拠あり',unresolved:'モデル内に根拠なし・保留',periods:'該当する大運',none:'確認済みモデル内になし',withheld:n=>`保留した出生時刻：${n}分。`,error:'未確定の大運の条件範囲を確定できませんでした。',limit:'保留はモデル内に根拠がないことを示し、可能な出生時刻すべてを除外するものではありません。実際の解空は確定しません。'}
};
const keys=['observed-existing','excluded-in-relaxed-domain','retained-model-support','no-support-in-retained-model-unresolved-outside'];
const statusLabels=['observed','excluded','supported','unresolved'];
const pill=(p,l,resultSign)=>{const [s,b]=p.split(' ');return resultSign(s,'stem',l)+' '+resultSign(b,'branch',l);};
export function renderConditionalDaeunHaegong(loadBasis,getQuery,{node,text,resultSign,chartLabel}){
 const basis=loadBasis(),inputs=timingPhysicalDomainInputs(basis);if(!inputs||inputs.birth.birthTime||!['forward','reverse','birth-rule'].includes(inputs.direction)||basis.unavailable.length!==1||basis.unavailable[0]!=='daeun')return null;
 const t=(tag,key,cls)=>text(tag,l=>copy[l][key],cls),detail=node('details',null,'timing-haegong-conditional');detail.dataset.haegongConditionalDaeun='';
 const summary=node('summary');summary.append(t('span','title'));detail.append(summary);const body=node('div');detail.append(body);let prepared;
 function paint(){
  if(!detail.open)return;body.replaceChildren();body.append(t('p','intro','marker-lens'));
  const current=getQuery();if(!current?.question){body.append(t('p','pick','marker-lens'));return;}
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
  body.append(t('p','limit','marker-lens'));
 }
 detail.addEventListener('toggle',paint);
 return {detail,paint};
}
