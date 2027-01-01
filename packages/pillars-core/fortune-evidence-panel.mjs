// A compact continuation of the existing timing-result summary. The complete
// canonical reading is prepared only when the user opens this detail.
import {prepareFortuneEvidenceOverview} from './fortune-evidence-overview.mjs';
const WORDS={
 en:{title:'How the current periods connect to the birth chart',scope:'Read one concrete connection for each period; expand to inspect the other checked conditions and separate influences.',stale:'The birth or observation was changed. Calculate again to update this reading.',error:'This reading cannot be established for the current input.',budget:'The complete reading exceeds the available condition budget.',choose:'Choose a condition to inspect',other:'All checked conditions',details:'View this evidence',axis:'Individual influences',condition:'Condition',representative:'Representative connection',empty:'No matching connection is established in this period.',relation:['Same phase','Generates','Overcomes','Is overcome by','Receives generation'],role:['Eating God','Hurting Officer','Indirect Wealth','Direct Wealth','Seven Killings','Direct Officer','Indirect Resource','Direct Resource'],slot:['Visible stem','Residual hidden stem','Middle hidden stem','Principal hidden stem'],match:['Starting role','Receiving role']},
 ko:{title:'원국과 현재 운의 연결',scope:'시기별 대표 근거를 살피고, 다른 조건이나 개별 작용은 아래에서 확인할 수 있습니다.',stale:'출생 정보나 조회 시각이 변경되었습니다. 다시 조회해 주세요.',error:'현재 입력으로 이 풀이의 근거를 확정할 수 없습니다.',budget:'전체 조건을 확인하는 데 필요한 계산 범위를 초과했습니다.',choose:'확인할 조건 선택',other:'전체 조건',details:'이 근거 보기',axis:'개별 작용',condition:'조건',representative:'대표 근거',empty:'이 시기에 원국과 연결되는 조건을 확인하지 못했습니다.',relation:['같은 오행','생함','극함','극을 받음','생을 받음'],role:['식신','상관','편재','정재','편관','정관','편인','정인'],slot:['천간','여기','중기','본기'],match:['출발 십성','받는 십성']},
 ja:{title:'原局と現在の運のつながり',scope:'時期ごとの代表的な根拠を確認し、ほかの条件や個々の作用は下から詳しく確認できます。',stale:'出生情報または照会時刻が変わりました。もう一度計算してください。',error:'現在の入力では、この読みの根拠を確定できません。',budget:'すべての条件を確認するための計算範囲を超えています。',choose:'確認する条件を選択',other:'すべての条件',details:'この根拠を見る',axis:'個々の作用',condition:'条件',representative:'代表的な根拠',empty:'この時期に原局と結び付く条件を確認できませんでした。',relation:['同じ五行','生じる','剋する','剋される','生を受ける'],role:['食神','傷官','偏財','正財','偏官','正官','偏印','印綬'],slot:['天干','余気','中気','本気'],match:['起点の通変星','受ける通変星']}
};
const ROLES=['eating-god','hurting-officer','indirect-wealth','direct-wealth','seven-killings','direct-officer','indirect-resource','direct-resource'],SLOTS=['visible','carryover','intermediate','principal'],REL=['same-phase','generates','controls','controlled-by','generated-by'],MATCH=['source','target'];
function label(id,index,l){const w=WORDS[l],p=id.split('/'),a=w.role[ROLES.indexOf(p[0])],b=w.role[ROLES.indexOf(p[1])],s=w.slot[SLOTS.indexOf(p[4])],r=w.relation[REL.indexOf(p[5])],m=w.match[MATCH.indexOf(p[2])];return a&&b&&s&&r&&m?a+' → '+b+' · '+m+' · '+s+' · '+r:w.condition+' '+(index+1);}
function shortTitle(id,l){const p=id.split('/'),w=WORDS[l],a=w.role[ROLES.indexOf(p[0])],b=w.role[ROLES.indexOf(p[1])];return a&&b?a+' → '+b:label(id,0,l);}
const chooseExample=l=>l.compoundExamples.find(x=>x.kind==='all')??l.compoundExamples.find(x=>x.kind==='partial')??(l.contrast?{conditionId:l.contrast.conditionId}:null)??l.compoundExamples[0]??null;
export function renderFortuneEvidencePanel(birth,observation,direction,{localText,locale,isCurrent,watch=[]}){
 const el=(tag,cls)=>{const n=document.createElement(tag);if(cls)n.className=cls;return n;},t=(tag,f,cls)=>localText(tag,l=>f(WORDS[l],l),cls);
 const root=el('details','calendar-trace tg-trace');root.dataset.fortuneEvidenceOverview='';
 const answer=el('div');answer.dataset.fortuneEvidenceResult='';answer.setAttribute('aria-live','polite');root.append(t('summary',w=>w.title),t('p',w=>w.scope,'marker-lens'),answer);
 let session=null,drawn=false,stale=false;const views=new Map(),detailCache=new Map(),cleanups=[];
 function current(){return !stale&&isCurrent();}
 function get(l){if(!current())return null;if(!session)session=prepareFortuneEvidenceOverview(birth,observation,['forward','reverse'].includes(direction)?{direction}:{});if(session.status!=='prepared-fortune-evidence-overview')return session;if(!views.has(l))views.set(l,session.issue({locale:l,maxConditions:2048}));return views.get(l);}
 function data(l){const v=get(l);return v?.status==='issued-fortune-evidence-overview'?v.overview():null;}
 function condition(l,id){if(!current())return null;const k=l+'\0'+id;if(!detailCache.has(k)){const r=get(l)?.readCondition?.({conditionId:id});detailCache.set(k,r?.status==='checked-fortune-overview-condition'?r.condition:null);}return detailCache.get(k);}
 function clearStale(){if(stale||isCurrent())return false;stale=true;views.clear();detailCache.clear();delete answer.dataset.fortuneEvidencePeriodCount;answer.replaceChildren(t('p',w=>w.stale,'marker-lens'));for(const f of cleanups)f();return true;}
 function handleEdit(){queueMicrotask(()=>{if(!root.isConnected){for(const f of cleanups)f();return;}clearStale();});}
 for(const input of watch.filter(Boolean)){for(const event of ['input','change']){input.addEventListener(event,handleEdit);cleanups.push(()=>input.removeEventListener(event,handleEdit));}}
 function detail(parent,id){
  parent.replaceChildren();if(!current()){clearStale();return;}const c=condition(locale(),id);if(!c){parent.append(t('p',w=>w.error,'marker-lens'));return;}
  parent.append(t('p',(_w,l)=>condition(l,id)?.label??'','marker-lens'));
  const axes=el('ul');for(const axis of c.axisResults){const li=el('li');li.append(t('span',(_w,l)=>{const x=condition(l,id)?.axisResults.find(v=>v.axis===axis.axis);return x?x.title+' · '+x.label:'';}));axes.append(li);}parent.append(axes);
  for(const [j,g] of c.groups.entries()){const line=el('p','marker-lens');line.append(t('span',(_w,l)=>{const x=condition(l,id)?.groups[j];return x?[x.sourceText,x.relationText,x.label,x.measureText].filter(Boolean).join(' · '):'';}),t('span',(_w,l)=>{const x=condition(l,id)?.groups[j];return x?.reasonText?.length?' '+x.reasonText.join(' '):'';}));parent.append(line);}
 }
 function draw(){if(drawn||!current()){clearStale();return;}drawn=true;const l=locale(),v=data(l);if(!v){const r=get(l);answer.append(t('p',w=>r?.status==='budget-required'?w.budget:w.error,'marker-lens'));return;}
  answer.dataset.fortuneEvidencePeriodCount=String(v.levels.length);
  for(const region of v.levels){const card=el('section','hidden-card'),by=lang=>data(lang)?.levels.find(x=>x.level===region.level);card.dataset.fortuneEvidenceLevel=region.level;card.append(t('h4',(_w,lang)=>by(lang)?.title??''));
   if(!region.conditionCount){card.append(t('p',(w,lang)=>by(lang)?.emptyNote??w.empty,'marker-lens'));answer.append(card);continue;}
   const best=chooseExample(region),c=best?.conditionId&&condition(l,best.conditionId);if(c){const groupIndex=Math.max(0,c.groups.findIndex(g=>g.state==='supported'));const headline=t('p',(_w,lang)=>shortTitle(best.conditionId,lang));headline.dataset.fortuneRepresentative='';card.append(headline,t('p',(_w,lang)=>{const x=condition(lang,best.conditionId)?.groups[groupIndex];return x?[x.sourceText,x.relationText].filter(Boolean).join(' · '):'';},'marker-lens'),t('p',(_w,lang)=>condition(lang,best.conditionId)?.label??'','marker-lens'));}
   if(region.contrast)card.append(t('p',(_w,lang)=>by(lang)?.contrast?.text??'','marker-lens'));
   const d=el('details','tg-trace'),all=el('select');all.dataset.fortuneEvidenceCondition='';const blank=t('option',w=>w.choose);blank.value='';all.append(blank);
   for(const [j,id] of region.conditionIds.entries()){const opt=t('option',(_w,lang)=>label(id,j,lang));opt.value=id;all.append(opt);}const lab=el('label');lab.append(t('span',w=>w.other),all);const result=el('div');result.dataset.fortuneEvidenceConditionDetail='';d.append(t('summary',w=>w.details),lab,result);if(best?.conditionId)all.value=best.conditionId;
   all.addEventListener('change',()=>{if(current()&&all.value)detail(result,all.value);else{result.replaceChildren();clearStale();}});
   d.addEventListener('toggle',()=>{if(d.open&&all.value)detail(result,all.value);});card.append(d);answer.append(card);
  }
 }
 root.addEventListener('toggle',()=>{if(root.open)draw();});return root;
}
