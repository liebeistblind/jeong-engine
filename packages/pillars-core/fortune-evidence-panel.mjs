// A compact continuation of the existing timing-result summary. The complete
// canonical reading is prepared only when the user opens this detail.
import {prepareFortuneEvidenceOverview} from './fortune-evidence-overview.mjs';
import {longConditionalSolarCopy} from './long-conditional-solar-copy.mjs';
const WORDS={
 en:{directTitle:'Related Ten Gods',directPeer:'Peer',directRival:'Rival',directAll:'all',directSome:'part',directMinute:'recorded minute',directCharts:'chart candidates',directSlots:['Visible','Residual','Middle','Principal'],directWithheld:'Some period positions remain unconfirmed.',focusNote:'Review related Ten Gods and generation or control paths. Individual evidence does not establish a compound condition.',focusEmpty:'No matching compound path.',focusOther:'Conditions related to this question',focusLead:'Relevant aspect',focusCheck:'Point to examine',title:'How the current periods connect to the birth chart',scope:'Read one concrete connection for each period; expand to inspect the other checked conditions and separate influences.',stale:'The birth or observation was changed. Calculate again to update this reading.',error:'This reading cannot be established for the current input.',budget:'The complete reading exceeds the available condition budget.',choose:'Choose a condition to inspect',other:'All checked conditions',details:'View this evidence',axis:'Individual influences',condition:'Condition',representative:'Representative connection',empty:'No matching connection is established in this period.',relation:['Same phase','Generates','Overcomes','Is overcome by','Receives generation'],role:['Eating God','Hurting Officer','Indirect Wealth','Direct Wealth','Seven Killings','Direct Officer','Indirect Resource','Direct Resource'],slot:['Visible stem','Residual hidden stem','Middle hidden stem','Principal hidden stem'],match:['Starting role','Receiving role']},
 ko:{directTitle:'관련 십성',directPeer:'비견',directRival:'겁재',directAll:'전체',directSome:'일부',directMinute:'기록 시각 1분 기준',directCharts:'명식 후보 기준',directSlots:['천간','여기','중기','본기'],directWithheld:'일부 운의 십성은 확인하지 못했습니다.',focusNote:'선택한 상황의 십성과 생극 관계를 살펴봅니다. 개별 십성이 확인되어도 복합 조건이 성립하는 것은 아닙니다.',focusEmpty:'관련 복합 생극 경로 없음.',focusOther:'이 질문의 관련 조건',focusLead:'관련 요소',focusCheck:'살펴볼 점',title:'원국과 현재 운의 연결',scope:'시기별 대표 근거를 살피고, 다른 조건이나 개별 작용은 아래에서 확인할 수 있습니다.',stale:'출생 정보나 조회 시각이 변경되었습니다. 다시 조회해 주세요.',error:'현재 입력으로 이 풀이의 근거를 확정할 수 없습니다.',budget:'전체 조건을 확인하는 데 필요한 계산 범위를 초과했습니다.',choose:'확인할 조건 선택',other:'전체 조건',details:'이 근거 보기',axis:'개별 작용',condition:'조건',representative:'대표 근거',empty:'이 시기에 원국과 연결되는 조건을 확인하지 못했습니다.',relation:['같은 오행','생함','극함','극을 받음','생을 받음'],role:['식신','상관','편재','정재','편관','정관','편인','정인'],slot:['천간','여기','중기','본기'],match:['출발 십성','받는 십성']},
 ja:{directTitle:'関連する通変星',directPeer:'比肩',directRival:'劫財',directAll:'全体',directSome:'一部',directMinute:'記録された1分間',directCharts:'命式候補',directSlots:['天干','余気','中気','本気'],directWithheld:'運の一部の位置は判断を保留します。',focusNote:'選んだ状況の通変星と生剋の関係を確認します。個別の通変星が確認できても、複合条件が成立するとは限りません。',focusEmpty:'該当する複合的な生剋の関係なし。',focusOther:'この質問に関連する条件',focusLead:'関連する要素',focusCheck:'確認したい点',title:'原局と現在の運のつながり',scope:'時期ごとの代表的な根拠を確認し、ほかの条件や個々の作用は下から詳しく確認できます。',stale:'出生情報または照会時刻が変わりました。もう一度計算してください。',error:'現在の入力では、この読みの根拠を確定できません。',budget:'すべての条件を確認するための計算範囲を超えています。',choose:'確認する条件を選択',other:'すべての条件',details:'この根拠を見る',axis:'個々の作用',condition:'条件',representative:'代表的な根拠',empty:'この時期に原局と結び付く条件を確認できませんでした。',relation:['同じ五行','生じる','剋する','剋される','生を受ける'],role:['食神','傷官','偏財','正財','偏官','正官','偏印','印綬'],slot:['天干','余気','中気','本気'],match:['起点の通変星','受ける通変星']}
};
const ROLES=['eating-god','hurting-officer','indirect-wealth','direct-wealth','seven-killings','direct-officer','indirect-resource','direct-resource'],SLOTS=['visible','carryover','intermediate','principal'],REL=['same-phase','generates','controls','controlled-by','generated-by'],MATCH=['source','target'];
function label(id,index,l){const w=WORDS[l],p=id.split('/'),a=w.role[ROLES.indexOf(p[0])],b=w.role[ROLES.indexOf(p[1])],s=w.slot[SLOTS.indexOf(p[4])],r=w.relation[REL.indexOf(p[5])],m=w.match[MATCH.indexOf(p[2])];return a&&b&&s&&r&&m?a+' → '+b+' · '+m+' · '+s+' · '+r:w.condition+' '+(index+1);}
function shortTitle(id,l){const p=id.split('/'),w=WORDS[l],a=w.role[ROLES.indexOf(p[0])],b=w.role[ROLES.indexOf(p[1])];return a&&b?a+' → '+b:label(id,0,l);}
const chooseExample=l=>l.compoundExamples.find(x=>x.kind==='all')??l.compoundExamples.find(x=>x.kind==='partial')??(l.contrast?{conditionId:l.contrast.conditionId}:null)??l.compoundExamples[0]??null;
export function renderFortuneEvidencePanel(birth,observation,direction,{localText,locale,isCurrent,watch=[],questionSelect=null}){
 const el=(tag,cls)=>{const n=document.createElement(tag);if(cls)n.className=cls;return n;},t=(tag,f,cls)=>localText(tag,l=>f(WORDS[l],l),cls);
 const root=el('details','calendar-trace tg-trace');root.dataset.fortuneEvidenceOverview='';
 let activeQuestion=questionSelect?.value??'';const answer=el('div');answer.dataset.fortuneEvidenceResult='';answer.setAttribute('aria-live','polite');
 let scope=t('p',w=>activeQuestion?w.focusNote:w.scope,'marker-lens');root.append(t('summary',w=>w.title),scope,answer);
 let session=null,drawn=false,stale=false;const views=new Map(),detailCache=new Map(),lensCache=new Map(),cleanups=[];
 function current(){return !stale&&isCurrent();}
 function get(l){if(!current())return null;if(!session)session=prepareFortuneEvidenceOverview(birth,observation,['forward','reverse'].includes(direction)?{direction}:{});if(session.status!=='prepared-fortune-evidence-overview')return session;if(!views.has(l))views.set(l,session.issue({locale:l,maxConditions:2048}));return views.get(l);}
 function lens(l){
  if(!activeQuestion||!current())return null;
  if(!lensCache.has(activeQuestion)){const v=get(l)?.readLifeQuestion?.({question:activeQuestion});lensCache.set(activeQuestion,v?.status==='checked-fortune-life-lens'?v:null);}
  return lensCache.get(activeQuestion);
 }
 function row(l,id){return lens(l)?.levels.flatMap(x=>x.rows).find(x=>x.id===id);}
 function data(l){
  const v=get(l);if(v?.status!=='issued-fortune-evidence-overview')return null;const overview=v.overview();
  if(!activeQuestion)return overview;const focus=lens(l);if(!focus)return null;
  return {...overview,levels:overview.levels.map((level,j)=>{
   const selected=focus.levels[j],rows=selected.rows,contrast=rows.find(x=>x.independentOnly);
   const examples=['all','partial','excluded','withheld','mixed-no-confirmed'].flatMap(kind=>{const r=rows.find(x=>x.state===kind);return r?[{kind,conditionId:r.id}]:[];});
   return {...level,directRoleFields:selected.directRoleFields,directRoleDomain:focus.domain,directRoleTotal:focus.totalMeasure,conditionCount:rows.length,conditionIds:rows.map(x=>x.id),compoundExamples:examples,
    contrast:contrast?{conditionId:contrast.id,text:level.contrast?.text}:null,
    emptyNote:level.conditionCount===0?level.emptyNote:WORDS[l].focusEmpty};
  })};
 }
 function condition(l,id){if(!current())return null;const k=l+'\0'+activeQuestion+'\0'+id;if(!detailCache.has(k)){
  const r=activeQuestion?get(l)?.readLifeCondition?.({question:activeQuestion,conditionId:id}):get(l)?.readCondition?.({conditionId:id});
  detailCache.set(k,['checked-fortune-overview-condition','checked-fortune-life-lens-condition'].includes(r?.status)?r.condition:null);
 }return detailCache.get(k);}
 function factors(l,id){
  const w=WORDS[l],r=row(l,id);if(!r)return '';
  return [...new Set(r.factors.map(f=>{const name=longConditionalSolarCopy[l].names[f.factor];const role=w.role[ROLES.indexOf(f.role)];return name&&role?(f.lane==='lead'?w.focusLead:w.focusCheck)+': '+name+' ('+role+')':null;}).filter(Boolean))].join(' · ');
 }
 function clearStale(){if(stale||isCurrent())return false;stale=true;session=null;views.clear();detailCache.clear();lensCache.clear();delete answer.dataset.fortuneEvidencePeriodCount;delete answer.dataset.fortuneEvidenceQuestion;answer.replaceChildren(t('p',w=>w.stale,'marker-lens'));for(const f of cleanups)f();return true;}
 function handleEdit(){queueMicrotask(()=>{if(!root.isConnected){for(const f of cleanups)f();return;}clearStale();});}
 for(const input of watch.filter(Boolean)){for(const event of ['input','change']){input.addEventListener(event,handleEdit);cleanups.push(()=>input.removeEventListener(event,handleEdit));}}
 function directSummary(region){
  if(!activeQuestion||!region.directRoleFields)return null;
  const fields=region.directRoleFields,roles=fields.flatMap(f=>f.roles.map(g=>({slot:f.slot,g}))),withheld=fields.some(f=>f.coverage.withheld>0);
  // If an entire period is withheld, its existing period message already
  // explains the same lack of evidence; only add a note for partial gaps.
  const allWithheld=fields.every(f=>f.coverage.withheld===region.directRoleTotal);
  if(!roles.length&&(!withheld||allWithheld))return null;
  const block=el('div');block.dataset.fortuneDirectRoleSummary='';
  if(roles.length){
   const line=el('p','marker-lens');line.append(t('strong',w=>w.directTitle+' · '+(region.directRoleDomain==='recorded-minute'?w.directMinute:w.directCharts)));
   for(const field of fields.filter(f=>f.roles.length)){
    line.append(document.createElement('br'),t('strong',w=>w.directSlots[SLOTS.indexOf(field.slot)]+': '));
    for(const [j,g] of field.roles.entries()){
     if(j)line.append(document.createTextNode(' / '));
     const label=t('span',(_w,l)=>{
      const w=WORDS[l],name=g.role==='peer'?w.directPeer:g.role==='rival'?w.directRival:w.role[ROLES.indexOf(g.role)];
      const scope=g.measure===region.directRoleTotal?w.directAll:w.directSome;
      const factors=[...new Set(g.factors.map(x=>longConditionalSolarCopy[l].names[x.factor]).filter(Boolean))];
      return name+' ('+scope+')'+(factors.length?' · '+factors.join(' / '):'');
     });
     label.dataset.fortuneDirectRole=g.role;label.dataset.fortuneDirectSlot=field.slot;label.dataset.fortuneDirectAll=String(g.measure===region.directRoleTotal);line.append(label);
    }
   }
   block.append(line);
  }
  if(withheld){const note=t('p',w=>w.directWithheld,'marker-lens');note.dataset.fortuneDirectWithheld='';block.append(note);}
  return block;
 }
 function questionChanged(){
  if(!current()){clearStale();return;}const next=questionSelect?.value??'';if(next===activeQuestion)return;
  activeQuestion=next;drawn=false;const nextScope=t('p',w=>activeQuestion?w.focusNote:w.scope,'marker-lens');scope.replaceWith(nextScope);scope=nextScope;answer.replaceChildren();delete answer.dataset.fortuneEvidencePeriodCount;delete answer.dataset.fortuneEvidenceQuestion;if(root.open)draw();
 }
 if(questionSelect){questionSelect.addEventListener('change',questionChanged);cleanups.push(()=>questionSelect.removeEventListener('change',questionChanged));}
 function detail(parent,id){
  parent.replaceChildren();if(!current()){clearStale();return;}const c=condition(locale(),id);if(!c){parent.append(t('p',w=>w.error,'marker-lens'));return;}
  parent.append(t('p',(_w,l)=>condition(l,id)?.label??'','marker-lens'));
  if(activeQuestion&&parent.closest('[data-fortune-evidence-level]')?.dataset.fortuneRepresentativeCondition!==id)parent.append(t('p',(_w,l)=>factors(l,id),'marker-lens'));
  const axes=el('ul');for(const axis of c.axisResults){const li=el('li');li.append(t('span',(_w,l)=>{const x=condition(l,id)?.axisResults.find(v=>v.axis===axis.axis);return x?x.title+' · '+x.label:'';}));axes.append(li);}parent.append(axes);
  for(const [j,g] of c.groups.entries()){const line=el('p','marker-lens');line.append(t('span',(_w,l)=>{const x=condition(l,id)?.groups[j];return x?[x.sourceText,x.relationText,x.label,x.measureText].filter(Boolean).join(' · '):'';}),t('span',(_w,l)=>{const x=condition(l,id)?.groups[j];return x?.reasonText?.length?' '+x.reasonText.join(' '):'';}));parent.append(line);}
 }
 function draw(){if(drawn||!current()){clearStale();return;}drawn=true;const l=locale(),v=data(l);if(!v){const r=get(l);answer.append(t('p',w=>r?.status==='budget-required'?w.budget:w.error,'marker-lens'));return;}
  answer.dataset.fortuneEvidencePeriodCount=String(v.levels.length);
  if(activeQuestion)answer.dataset.fortuneEvidenceQuestion=activeQuestion;
  for(const region of v.levels){const card=el('section','hidden-card'),by=lang=>data(lang)?.levels.find(x=>x.level===region.level);card.dataset.fortuneEvidenceLevel=region.level;card.append(t('h4',(_w,lang)=>by(lang)?.title??''));const roleSummary=directSummary(region);if(roleSummary)card.append(roleSummary);
   if(!region.conditionCount){card.append(t('p',(w,lang)=>by(lang)?.emptyNote??w.empty,'marker-lens'));answer.append(card);continue;}
   const best=chooseExample(region),c=best?.conditionId&&condition(l,best.conditionId);if(c){const groupIndex=Math.max(0,c.groups.findIndex(g=>g.state==='supported'));const headline=t('p',(_w,lang)=>shortTitle(best.conditionId,lang));headline.dataset.fortuneRepresentative='';card.dataset.fortuneRepresentativeCondition=best.conditionId;card.append(headline,t('p',(_w,lang)=>{const x=condition(lang,best.conditionId)?.groups[groupIndex];return x?[x.sourceText,x.relationText].filter(Boolean).join(' · '):'';},'marker-lens'),t('p',(_w,lang)=>condition(lang,best.conditionId)?.label??'','marker-lens'));if(activeQuestion)card.append(t('p',(_w,lang)=>factors(lang,best.conditionId),'marker-lens'));}
   if(region.contrast)card.append(t('p',(_w,lang)=>by(lang)?.contrast?.text??'','marker-lens'));
   const d=el('details','tg-trace'),all=el('select');all.dataset.fortuneEvidenceCondition='';const blank=t('option',w=>w.choose);blank.value='';all.append(blank);
   for(const [j,id] of region.conditionIds.entries()){const opt=t('option',(_w,lang)=>label(id,j,lang));opt.value=id;all.append(opt);}const lab=el('label');lab.append(t('span',w=>activeQuestion?w.focusOther:w.other),all);const result=el('div');result.dataset.fortuneEvidenceConditionDetail='';d.append(t('summary',w=>w.details),lab,result);if(best?.conditionId)all.value=best.conditionId;
   all.addEventListener('change',()=>{if(current()&&all.value)detail(result,all.value);else{result.replaceChildren();clearStale();}});
   d.addEventListener('toggle',()=>{if(d.open&&all.value)detail(result,all.value);});card.append(d);answer.append(card);
  }
 }
 root.addEventListener('toggle',()=>{if(root.open)draw();});return root;
}
