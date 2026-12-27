import {timingHaegongFromPhysicalDomain,queryTimingHaegong,summarizeTimingVoidTargets} from './timing-haegong.mjs';
import {renderConditionalDaeunHaegong} from './timing-haegong-actual-daeun-panel.mjs';
const positions=['hour','day','month','year','daeun','seun','wolun','ilun'];
const copy={
 en:{title:'Void branches & contact evidence (beta)',intro:'Calculate Year- and Day-anchored void matches separately. Branch contacts and the Day-stem Noble Person are possible contextual evidence, not proof that a void has been released.',cand:'Birth-chart candidate',choose:'All feasible charts',physical:'Physical position',year:'Year anchor',day:'Day anchor',target:'Target position',pick:'Choose a position',scope:'Contact scope',natal:'Birth chart only',timing:'Includes incoming periods',combined:'Both',first:'First condition',second:'Additional condition',none:'None',harmony:'Complete harmony',clash:'Clash',punishment:'Complete punishment',noble:'Noble Person (Day stem)',joint:'Both conditions together',individual:'Each condition',observed:'Observed',excluded:'Not present',withheld:'Unresolved',inactive:'No active period',matched:'Void match',no:'No match',conditional:'Conditional block',confirmed:'Confirmed block',error:'The required complete chart or observation could not be established.',guide:'Void-branch guide',effects:'Contact evidence only; actual void removal is not established.',partial:'Partial contact (not a complete condition)',chooseTarget:'Select a position to inspect its contacts.',positions:{year:'Year',month:'Month',day:'Day',hour:'Hour',daeun:'Decade',seun:'Yearly',wolun:'Monthly',ilun:'Daily'},relations:{'six-harmony':'Six harmony','three-harmony':'Three harmony','seasonal-meeting':'Seasonal meeting','six-clash':'Six clash','mutual-punishment':'Mutual punishment','self-punishment':'Self-punishment','punishment-trio':'Complete punishment trio','half-combination':'Half combination','punishment-pair':'Punishment pair','cheoneul':'Noble Person'}},
 ko:{title:'공망과 해공 근거 (베타)',intro:'년주와 일주를 기준으로 한 공망을 각각 계산합니다. 합·충·형 및 일간 기준 천을귀인은 별도의 근거이며, 공망이 실제로 해제됐다는 뜻은 아닙니다.',cand:'자세히 볼 명식',choose:'가능한 명식 전체',physical:'위치',year:'년주 기준',day:'일주 기준',target:'확인할 위치',pick:'위치 선택',scope:'관계 범위',natal:'원국만',timing:'운이 포함된 관계',combined:'원국과 운 전체',first:'첫 번째 조건',second:'추가 조건',none:'없음',harmony:'완전한 합',clash:'충',punishment:'완전한 형',noble:'천을귀인 (일간 기준)',joint:'두 조건의 동시 성립',individual:'개별 조건',observed:'근거 확인',excluded:'해당 없음',withheld:'보류',inactive:'해당 운 없음',matched:'공망 해당',no:'해당 없음',conditional:'미확정 공망 범위',confirmed:'확인된 공망 범위',error:'필요한 명식이나 조회 시각을 확정할 수 없습니다.',guide:'공망 해설',effects:'관계의 근거만 표시하며, 실제 해공은 확정하지 않습니다.',partial:'부분 관계 (완전한 조건 아님)',chooseTarget:'위치를 선택하면 관련 근거를 확인할 수 있습니다.',positions:{year:'년주',month:'월주',day:'일주',hour:'시주',daeun:'대운',seun:'세운',wolun:'월운',ilun:'일운'},relations:{'six-harmony':'육합','three-harmony':'삼합','seasonal-meeting':'방합','six-clash':'육충','mutual-punishment':'상형','self-punishment':'자형','punishment-trio':'완전 삼형','half-combination':'반합','punishment-pair':'형의 두 글자','cheoneul':'천을귀인'}},
 ja:{title:'空亡と解空の根拠（ベータ版）',intro:'年柱・日柱を基準とする空亡を別々に算出します。合・冲・刑や日干基準の天乙貴人は個別の根拠であり、実際に解空したことを示しません。',cand:'確認する命式',choose:'可能な命式すべて',physical:'位置',year:'年柱基準',day:'日柱基準',target:'確認する位置',pick:'位置を選択',scope:'関係の範囲',natal:'命式のみ',timing:'運を含む関係',combined:'命式と運の全体',first:'一つ目の条件',second:'追加条件',none:'なし',harmony:'完全な合',clash:'冲',punishment:'完全な刑',noble:'天乙貴人（日干基準）',joint:'二条件の同時成立',individual:'個別条件',observed:'根拠あり',excluded:'該当なし',withheld:'保留',inactive:'該当する運なし',matched:'空亡に該当',no:'該当なし',conditional:'未確定の空亡範囲',confirmed:'確認済みの空亡範囲',error:'必要な命式または観測時刻を確定できませんでした。',guide:'空亡の解説',effects:'関係の根拠のみを示し、実際の解空は確定しません。',partial:'部分的な関係（完全な条件ではない）',chooseTarget:'位置を選択すると根拠を確認できます。',positions:{year:'年柱',month:'月柱',day:'日柱',hour:'時柱',daeun:'大運',seun:'年運',wolun:'月運',ilun:'日運'},relations:{'six-harmony':'六合','three-harmony':'三合','seasonal-meeting':'方合','six-clash':'六冲','mutual-punishment':'相刑','self-punishment':'自刑','punishment-trio':'完全な三刑','half-combination':'半合','punishment-pair':'刑の二支','cheoneul':'天乙貴人'}}
};
const statusKey={'matched':'matched','checked-non-match':'no','withheld':'withheld','inactive':'inactive'};
const tableStateCopy={en:{withheld:'Unknown'},ko:{},ja:{matched:'空亡あり'}};
const resultLabels={en:{cohort:n=>`All ${n} feasible charts`,selected:'Selected chart',states:{observed:'Condition met',excluded:'Condition not met',withheld:'Condition unresolved'}},ko:{cohort:n=>`가능한 명식 ${n}개 전체`,selected:'선택 명식',states:{observed:'조건 성립',excluded:'조건 미성립',withheld:'조건 보류'}},ja:{cohort:n=>`可能な命式 ${n} 件すべて`,selected:'選択した命式',states:{observed:'条件成立',excluded:'条件不成立',withheld:'条件保留'}}};

export function renderTimingHaegongPanel(loadBasis,{node,text,resultSign,chartLabel}){
 const t=(tag,key,cls)=>text(tag,l=>copy[l][key],cls);
 const d=node('details',null,'hidden-card calendar-trace');d.dataset.timingHaegong='';d.append(t('summary','title'));
 const body=node('div');d.append(body);
 d.addEventListener('toggle',()=>{
  if(!d.open||body.childNodes.length)return;
  body.append(t('p','intro','marker-lens'));
  let v;try{v=timingHaegongFromPhysicalDomain(loadBasis());}catch{body.append(t('p','error','marker-lens'));return;}
  body.dataset.timingHaegongStatus=v.status;
  if(v.status!=='evidence-only'){body.append(t('p','error','marker-lens'));return;}
  const s=summarizeTimingVoidTargets(v),chart=node('select');chart.dataset.timingHaegongCandidate='';
  if(v.candidates.length>1){const option=t('option','choose');option.value='';chart.append(option);}
  for(const c of v.candidates){const o=text('option',l=>chartLabel(c.signature,l));o.value=c.signature;chart.append(o);}
  const selectedChartReadback=node('div',null,'timing-haegong-selected-chart');selectedChartReadback.dataset.timingHaegongSelectedChart='';if(v.candidates.length>1){const l=t('label','cand');l.append(chart);const controls=node('div',null,'stem-allocation-controls');controls.append(l);body.append(controls,selectedChartReadback);}
  const block=node('dl',null,'birth-date-pair');body.append(block);
  const tableWrap=node('div',null,'timing-haegong-table-wrap'),table=node('table',null,'daeun-direction-table');
  tableWrap.append(table);const head=node('thead'),hr=node('tr');for(const k of ['physical','year','day'])hr.append(t('th',k));head.append(hr);const tbody=node('tbody');table.append(head,tbody);body.append(tableWrap);
  const anchor=node('select'),target=node('select'),scope=node('select'),one=node('select'),two=node('select');
  anchor.dataset.timingHaegongAnchor='';target.dataset.timingHaegongTarget='';scope.dataset.timingHaegongScope='';one.dataset.timingHaegongFamily='first';two.dataset.timingHaegongFamily='second';
  function option(select,key,value=key){const o=t('option',key);o.value=value;select.append(o);}
  for(const key of ['day','year'])option(anchor,key);
  option(target,'pick','');for(const p of positions){const o=text('option',l=>copy[l].positions[p]);o.value=p;target.append(o);}
  for(const k of ['combined','natal','timing'])option(scope,k);
  option(two,'none','');for(const k of ['harmony','clash','punishment','noble']){option(one,k);option(two,k);}
  const controls=node('div',null,'stem-allocation-controls');
  for(const [key,select] of [['year',anchor],['target',target],['scope',scope],['first',one],['second',two]]){const l=key==='year'?text('label',l=>l==='ko'?'공망 기준':l==='ja'?'空亡の基準':'Void anchor'):t('label',key);l.append(select);controls.append(l);}
  body.append(controls);
  const detail=node('div');detail.dataset.timingHaegongResult='';body.append(detail);
  let pendingQuery=null;const conditional=renderConditionalDaeunHaegong(loadBasis,()=>pendingQuery,{node,text,resultSign,chartLabel});if(conditional)body.append(conditional.detail);
  const guide=t('a','guide','theory-link');guide.href='void-branches.html';body.append(guide,t('p','effects','marker-lens'));
  const fullState=(state,l)=>copy[l][statusKey[state]];const shortState=(state,l)=>tableStateCopy[l][state]??fullState(state,l);
  const counts=(c,l,short=false)=>['matched','checked-non-match','withheld','inactive'].filter(k=>c[k]).map(k=>(short?shortState(k,l):fullState(k,l))+' '+c[k]).join(' · ');
  const states=(c,l)=>['observed','excluded','withheld'].map(k=>copy[l][k]+' '+c[k]).join(' · ');
  const witnessLabel=(w,l)=>{
   if(w.rule==='cheoneul')return copy[l].relations.cheoneul+' · '+copy[l].positions.day+' '+resultSign(w.dayStem,'stem',l)+' → '+copy[l].positions[w.target]+' '+resultSign(w.branch,'branch',l);
   return copy[l].relations[w.id]+' · '+w.positions.map((p,i)=>copy[l].positions[p]+' '+resultSign(w.signs[i],'branch',l)).join(' / ');
  };
  function paintTable(){
   const selected=s.rows.find(r=>r.signature===chart.value);tbody.replaceChildren();
   selectedChartReadback.replaceChildren();if(selected&&v.candidates.length>1)selectedChartReadback.append(text('p',l=>chartLabel(selected.signature,l)));
   block.replaceChildren();
   for(const a of ['year','day']){const pair=selected?.targets[0]?.flags[a].voidPair??s.anchors[a].voidPair;const dd=text('dd',l=>pair?pair.map(b=>resultSign(b,'branch',l)).join(' · '):copy[l].conditional);dd.dataset.timingHaegongBlock=a;dd.dataset.state=pair?'confirmed':'conditional';block.append(t('dt',a),dd);}
   for(const p of positions){
    const r=selected?.targets.find(r=>r.target===p),aggregate=s.targets.find(r=>r.target===p),tr=node('tr');tr.dataset.timingHaegongPhysicalTarget=p;
    tr.append(text('th',l=>copy[l].positions[p]));
    for(const a of ['year','day']){
     const td=node('td');const visible=text('span',l=>r?shortState(r.flags[a].state,l):counts(aggregate.anchors[a],l,true));visible.setAttribute('aria-hidden','true');td.append(visible,text('span',l=>r?fullState(r.flags[a].state,l):counts(aggregate.anchors[a],l),'timing-haegong-screen-reader'));td.dataset.timingHaegongAnchorCell=a;if(r)td.dataset.state=r.flags[a].state;tr.append(td);
    }tbody.append(tr);
   }
  }
  function paintQuery(){
   detail.replaceChildren();delete detail.dataset.timingHaegongJoint;delete detail.dataset.timingHaegongSelectedState;pendingQuery=null;if(!target.value){pendingQuery={question:null,signature:chart.value};detail.append(t('p','chooseTarget','marker-lens'));conditional?.paint();return;}
   if(two.value===one.value)two.value='';
   const selected=v.candidates.find(c=>c.signature===chart.value),required=[one.value,...(two.value?[two.value]:[])],q=queryTimingHaegong(v,{anchor:anchor.value,target:target.value,scope:scope.value,required});
   detail.dataset.timingHaegongJoint=[q.joint.observed,q.joint.excluded,q.joint.withheld].join('/');
   pendingQuery={question:{anchor:anchor.value,target:target.value,scope:scope.value,required},signature:chart.value};conditional?.paint();
   if(v.candidates.length>1)detail.append(text('h4',l=>resultLabels[l].cohort(v.candidates.length),'timing-haegong-result-heading'));
   for(const x of q.individual)detail.append(text('p',l=>copy[l].individual+' · '+copy[l][x.family]+': '+states(x,l),'marker-lens'));
   if(required.length>1)detail.append(text('p',l=>copy[l].joint+': '+states(q.joint,l),'marker-lens'));
   if(!selected)return;
   const row=q.rows.find(r=>r.signature===selected.signature);detail.dataset.timingHaegongSelectedState=row.joint;
   if(v.candidates.length>1)detail.append(text('h4',l=>resultLabels[l].selected+' · '+resultLabels[l].states[row.joint],'timing-haegong-result-heading'));
   const witnesses=node('ul',null,'stem-allocation-contacts');
   for(const [i,f] of required.entries())for(const w of row.witnesses[i]??[]){const li=text('li',l=>copy[l][f]+': '+witnessLabel(w,l));li.dataset.timingHaegongWitness=(w.positions??[w.anchor,w.target]).join('/');witnesses.append(li);}
   detail.append(witnesses);
   if(row.partial.length){const part=node('details');part.dataset.timingHaegongPartial='';part.append(t('summary','partial'));const list=node('ul');for(const w of row.partial){const li=text('li',l=>witnessLabel(w,l));li.dataset.scope=w.scope;list.append(li);}part.append(list);detail.append(part);}
  }
  chart.addEventListener('change',()=>{paintTable();paintQuery();});for(const control of [anchor,target,scope,one,two])control.addEventListener('change',paintQuery);
  paintTable();paintQuery();
 });return d;
}
