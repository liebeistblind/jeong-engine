// Directional evidence stays in the existing relationship overview. The
// potentially expensive full unknown-clock calculation runs in a local
// dedicated worker rather than blocking the page or guessing a birth clock.
const W={
 en:{title:'How the charts act on each other',scope:'Examine the two directions separately, then open the evidence for any checked position.',loading:'Calculating the chart connections…',error:'These conditions could not be established for the current charts.',stale:'Chart information changed. Compare again to update this reading.',choose:'Choose a position',condition:'Condition',detail:'View the evidence',source:'Position in the other chart',axis:'Individual influences',who:(r,o)=>o+' → '+r,roles:['Eating God','Hurting Officer','Indirect Wealth','Direct Wealth','Seven Killings','Direct Officer','Indirect Resource','Direct Resource'],slots:['Visible stem','Residual hidden stem','Middle hidden stem','Principal hidden stem'],rel:['Same phase','Generates','Controls','Is controlled by','Receives generation'],match:['Starting role','Receiving role']},
 ko:{title:'두 명식이 서로에게 작용하는 방향',scope:'A와 B의 작용을 각각 살피고, 원하는 자리의 근거를 자세히 확인할 수 있습니다.',loading:'두 명식의 관계를 계산하는 중입니다…',error:'현재 명식에서 이 조건의 근거를 확정할 수 없습니다.',stale:'명식 정보가 변경되었습니다. 다시 비교해 주세요.',choose:'확인할 자리 선택',condition:'조건',detail:'근거 보기',source:'상대 명식의 자리',axis:'개별 작용',who:(r,o)=>o+' → '+r,roles:['식신','상관','편재','정재','편관','정관','편인','정인'],slots:['천간','여기','중기','본기'],rel:['같은 오행','생함','극함','극을 받음','생을 받음'],match:['출발 십성','받는 십성']},
 ja:{title:'二つの命式が互いに作用する方向',scope:'AとBへの作用を別々に確認し、選んだ位置の根拠を詳しく見られます。',loading:'二つの命式の関係を計算中です…',error:'現在の命式では、この条件の根拠を確定できません。',stale:'命式の情報が変わりました。もう一度比較してください。',choose:'確認する位置を選択',condition:'条件',detail:'根拠を見る',source:'相手の命式の位置',axis:'個々の作用',who:(r,o)=>o+' → '+r,roles:['食神','傷官','偏財','正財','偏官','正官','偏印','印綬'],slots:['天干','余気','中気','本気'],rel:['同じ五行','生じる','剋する','剋される','生を受ける'],match:['起点の通変星','受ける通変星']}
};
const ROLES=['eating-god','hurting-officer','indirect-wealth','direct-wealth','seven-killings','direct-officer','indirect-resource','direct-resource'],SLOTS=['visible','carryover','intermediate','principal'],REL=['same-phase','generates','controls','controlled-by','generated-by'],MATCH=['source','target'];
const native=(id,l,short=false,index=0)=>{const p=id.split('/'),w=W[l],a=w.roles[ROLES.indexOf(p[1])],b=w.roles[ROLES.indexOf(p[2])],m=w.match[MATCH.indexOf(p[3])],s=w.slots[SLOTS.indexOf(p[5])],r=w.rel[REL.indexOf(p[6])];return a&&b?(short?a+' → '+b:m&&s&&r?a+' → '+b+' · '+m+' · '+s+' · '+r:a+' → '+b):w.condition+' '+(index+1);};
function representative(fields){
 for(const k of ['all','partial'])for(const f of fields){const c=f.compoundExamples.find(x=>x.kind===k);if(c)return {f,id:c.conditionId};}
 for(const f of fields)if(f.contrast)return {f,id:f.contrast.conditionId};
 const f=fields.find(f=>f.conditionCount>0)??fields[0];return {f,id:f?.conditionIds[0]??null};
}
export function renderRelationshipEvidencePanel(a,b,{localText,locale,isCurrent,watch=[],workerFactory}){
 const el=(tag,cls)=>{const n=document.createElement(tag);if(cls)n.className=cls;return n;},txt=(tag,value,cls)=>{const e=el(tag,cls);e.textContent=value;return e;};
 const root=el('details','calendar-trace tg-trace');root.dataset.relationshipEvidenceOverview='';root.append(localText('summary',l=>W[l].title),localText('p',l=>W[l].scope,'marker-lens'));
 const answer=el('div');answer.dataset.relationshipEvidenceResult='';answer.setAttribute('aria-live','polite');answer.setAttribute('translate','no');root.append(answer);
 let worker=null,init=null,seq=0,epoch=0,disposed=false,observer=null;const pending=new Map(),selections=new Map(),overviews=new Map(),detailCache=new Map(),cleanups=[];
 const current=()=>!disposed&&isCurrent();
 const stop=stale=>{if(disposed)return;disposed=true;epoch++;worker?.terminate();worker=null;for(const resolve of pending.values())resolve({status:'withheld',reason:'closed-worker'});pending.clear();observer?.disconnect();for(const f of cleanups)f();if(stale){answer.replaceChildren(localText('p',l=>W[l].stale,'marker-lens'));delete answer.dataset.relationshipEvidenceRecipients;}};
 const check=()=>{if(!root.isConnected){stop(false);return false;}if(!current()){stop(true);return false;}return true;};
 const edit=()=>queueMicrotask(check);for(const n of watch.filter(Boolean))for(const e of ['input','change','submit']){n.addEventListener(e,edit);cleanups.push(()=>n.removeEventListener(e,edit));}
 function send(type,params={}){
  if(!check())return Promise.resolve({status:'withheld'});
  if(!worker){try{worker=workerFactory?workerFactory():new Worker(new URL('relationship-evidence.worker.js?v='+__JEONG_RELATIONSHIP_EVIDENCE_WORKER_HASH__,location.href));worker.addEventListener('message',e=>{const {id,result}=e.data??{},resolve=pending.get(id);if(resolve){pending.delete(id);resolve(result);}});worker.addEventListener('error',()=>{for(const f of pending.values())f({status:'withheld',reason:'worker-error'});pending.clear();worker?.terminate();worker=null;});if(typeof MutationObserver!=='undefined'&&root.parentNode){observer=new MutationObserver(()=>{if(!root.isConnected)stop(false);});observer.observe(root.parentNode.parentNode??root.parentNode,{childList:true,subtree:true});}}catch{return Promise.resolve({status:'withheld',reason:'worker-unavailable'});}}
  const id=++seq;return new Promise(resolve=>{pending.set(id,resolve);try{worker.postMessage({id,type,...params});}catch{pending.delete(id);resolve({status:'withheld',reason:'worker-message-failed'});}});
 }
 async function issue(l){if(!init)init=send('init',{birthA:a,birthB:b});const r=await init;if(r.status!=='prepared-relationship-evidence-worker')return r;if(!check())return {status:'withheld'};if(!overviews.has(l))overviews.set(l,send('overview',{locale:l}));return overviews.get(l);}
 function getCondition(id,l){const k=l+'\0'+id;if(!detailCache.has(k))detailCache.set(k,send('condition',{locale:l,conditionId:id}));return detailCache.get(k);}
 async function draw(){
  if(!check())return;const l=locale(),w=W[l],stamp=++epoch,selectedLocale=()=>check()&&stamp===epoch&&l===locale();answer.lang=l;answer.replaceChildren(txt('p',w.loading,'marker-lens'));
  const v=await issue(l);if(!selectedLocale())return;answer.replaceChildren();if(v.status!=='checked-relationship-evidence-overview'){answer.append(txt('p',w.error,'marker-lens'));return;}
  answer.dataset.relationshipEvidenceRecipients=String(v.recipients.length);
  for(const r of v.recipients){
   const card=el('section','hidden-card');card.dataset.relationshipEvidenceDirection=r.recipient;card.append(txt('h4',w.who(r.recipient,r.owner)));
   const best=representative(r.fields),rep=el('div');rep.dataset.relationshipEvidenceRepresentative='';card.append(rep);
   if(best.id){rep.append(txt('p',native(best.id,l,true)),txt('p',best.f.title,'marker-lens'));const token=stamp;getCondition(best.id,l).then(x=>{if(selectedLocale()&&token===epoch&&x.status==='checked-relationship-overview-condition'){const c=x.condition,g=c.groups.find(z=>z.state==='supported')??c.groups[0];if(g)rep.append(txt('p',[g.sourceText,g.relationText,g.label].filter(Boolean).join(' · '),'marker-lens'));}});}else rep.append(txt('p',best.f?.emptyNote??w.error,'marker-lens'));
   const d=el('details','tg-trace');d.append(txt('summary',w.detail));const fs=el('select'),cs=el('select');fs.dataset.relationshipEvidenceField='';cs.dataset.relationshipEvidenceCondition='';
   const fieldLabel=el('label'),conditionLabel=el('label');fieldLabel.append(txt('span',w.source),fs);conditionLabel.append(txt('span',w.condition),cs);const detail=el('div');detail.dataset.relationshipEvidenceConditionDetail='';d.append(fieldLabel,conditionLabel,detail);card.append(d);
   for(const f of r.fields){const o=txt('option',f.title);o.value=f.fieldId;fs.append(o);}const prior=selections.get(r.recipient);let f=r.fields.find(x=>x.fieldId===prior?.fieldId)??best.f;fs.value=f?.fieldId??'';let selected=prior?.conditionId&&f?.conditionIds.includes(prior.conditionId)?prior.conditionId:f===best.f?best.id:f?.conditionIds[0];let detailEpoch=0;
   async function inspect(){const id=cs.value,token=++detailEpoch;detail.replaceChildren();if(!id)return;if(!selectedLocale())return;detail.append(txt('p',w.loading,'marker-lens'));const x=await getCondition(id,l);if(!selectedLocale()||token!==detailEpoch)return;detail.replaceChildren();if(x.status!=='checked-relationship-overview-condition'){detail.append(txt('p',w.error,'marker-lens'));return;}const c=x.condition;
    const axes=el('ul');for(const axis of c.axisResults){const li=el('li');li.textContent=axis.title+' · '+axis.coverage.filter(v=>v.pairCount>0).map(v=>v.label).join(' / ');axes.append(li);}detail.append(axes);
    for(const group of c.groups)detail.append(txt('p',[group.sourceText,group.relationText,group.label,...group.reasonText].filter(Boolean).join(' · '),'marker-lens'));
   }
   function installField(){f=r.fields.find(x=>x.fieldId===fs.value);cs.replaceChildren();detail.replaceChildren();detailEpoch++;if(!f)return;for(const [j,id] of f.conditionIds.entries()){const o=txt('option',native(id,l,false,j));o.value=id;cs.append(o);}selected=f.conditionIds.includes(selected)?selected:f.conditionIds[0]??null;cs.value=selected??'';conditionLabel.hidden=!selected;selections.set(r.recipient,{fieldId:f.fieldId,conditionId:selected,open:d.open});if(!selected){detail.append(txt('p',f.emptyNote??w.error,'marker-lens'));}else if(d.open)inspect();}
   fs.addEventListener('change',()=>{if(!selectedLocale())return;selected=null;installField();});cs.addEventListener('change',()=>{if(!selectedLocale())return;selected=cs.value;selections.set(r.recipient,{fieldId:fs.value,conditionId:selected,open:d.open});inspect();});d.addEventListener('toggle',()=>{if(d.open&&selected)inspect();});if(prior?.open)d.open=true;d.addEventListener('toggle',()=>{const old=selections.get(r.recipient);if(old)old.open=d.open;});installField();answer.append(card);
  }
 }
 const lang=()=>{if(root.open&&check())draw();};document.addEventListener('jeong:site-language',lang);cleanups.push(()=>document.removeEventListener('jeong:site-language',lang));root.addEventListener('toggle',()=>{if(root.open)draw();});
 return root;
}
