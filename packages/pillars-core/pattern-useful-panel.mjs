import {renderPatternContactPanel} from './pattern-contact-panel.mjs';
import {preparePatternUsefulReasoning} from './pattern-useful-reasoning.mjs';
import {REGULAR_PATTERN_CATEGORIES as categories} from './natal-pattern-evidence.mjs';
const pos=['year','month','day','hour'],slots=['carryover','intermediate','principal'],profileIds=['ordered-roots-base','principal-emphasis','compact-middle-and-early'];
const kinds=['same-phase','incoming-generation','incoming-control','control-of-controller','generation-bridge'],roles=['peer','rival',...categories],axes=['thermal','moisture','structure','disease-remedy','mediation'];
const choices=[['thermal','moisture'],['thermal','structure'],['moisture','structure'],['thermal','moisture','structure'],['thermal','structure','disease-remedy'],['thermal','moisture','structure','disease-remedy','mediation']];
const states=['supported','excluded','unresolved'],axisStates=['supports','opposes','neutral','withheld','not-directional'];
const policies=['outside-regular-eight','carryover-excluded-by-proposal','exact-exposure-candidate','no-exact-exposure'];
const copy={
 en:{title:'Pattern candidates and useful-element conditions (beta)',intro:'Examine the Month Branch, exact exposed stems and physical paths on each possible chart. Compare the direction of a contributor under one strength model.',scope:'An experimental model of structural evidence. Neither the final Gyeokguk nor a useful element is selected. Candidate counts are not probabilities.',model:'Strength weights',models:['Ordered hidden stems','Principal-stem emphasis','Reduced secondary roots'],category:'Pattern candidate',mechanism:'Physical path',contributor:'Contributor',visibility:'Source scope',axis:'Required directions',second:'Add condition B',shared:'Require the same physical contributor',compare:'Compare conditions',select:'Choose',chart:'Inspect chart',chartN:n=>'Chart '+n,roster:'Month hidden stems',noExposure:'No exact exposure',exposure:'Exposed at',policy:['Outside eight regular types','Excluded by proposed filter','Exposure candidate','No exact exposure'],roles:['Peer','Rival','Eating God','Hurting Officer','Indirect Wealth','Direct Wealth','Seven Killings','Direct Officer','Indirect Resource','Direct Resource'],paths:['Same phase','Generates candidate','Controls candidate','Controls controller','Generation bridge'],contributors:['First contributor','Intermediate position'],scopes:['Visible and hidden','Visible sources only'],axes:['Temperature','Moisture','Strength','Disease/remedy','Mediation'],axisChoices:['Heat + moisture','Heat + strength','Moisture + strength','Climate + strength','Heat/strength/remedy','All five directions'],places:['Year','Month','Day','Hour'],slots:['Carryover','Middle','Principal'],visible:'Visible stem',hidden:'Hidden stem',states:['Supported','Excluded','Unresolved'],axisStates:['Supports','Opposes','Neutral','Unverified','No direction'],candidateAbsent:'No eligible exposure candidate for this chart.',pathAbsent:'No matching physical path.',pathRows:(a,b,c)=>a+' support · '+b+' excluded · '+c+' unresolved paths',noShared:'Individual paths are supported, but the same physical contributor is not supported.',inspect:'Inspect path',pathN:n=>'#'+n,exact:'Physical evidence',stale:'Calculate the birth chart again.',unavailable:'No checked comparison basis.',condition:i=>'Condition '+i,counts:'Possible charts',sharedWitnesses:'Shared physical contributors',separate:'Independent path support',knownMinute:n=>(n/1000).toFixed(3)+' s of recorded minute',unknownClock:'Possible birth chart'},
 ko:{title:'격국 후보와 용신 조건 (베타)',intro:'월지 지장간의 투간 여부와 실제 명식의 작용 경로를 살펴봅니다. 강약 기준을 하나 정해 각 경로의 기여 천간이 조후·강약 조건에 부합하는지 비교합니다.',scope:'구조를 비교하는 실험적 모형입니다. 격국이나 용신을 확정하지 않으며, 후보 명식의 수는 확률이 아닙니다.',model:'강약 가중치',models:['지장간 순위별','본기 강조','중기·여기 축소'],category:'격국 후보',mechanism:'작용 경로',contributor:'기여하는 자리',visibility:'작용 범위',axis:'요구 방향',second:'조건 B 추가',shared:'같은 자리의 천간으로 충족',compare:'조건 비교',select:'선택',chart:'세부 명식',chartN:n=>'명식 '+n,roster:'월지 지장간과 투간',noExposure:'투간 없음',exposure:'투간 자리',policy:['내격 8종 외','가정 기준에서 제외','투간 후보','투간 없음'],roles:['비견','겁재','식신','상관','편재','정재','편관','정관','편인','정인'],paths:['같은 오행','후보 천간을 생함','후보 천간을 극함','극하는 천간을 극함','통관 생의 경로'],contributors:['첫 번째 자리','중간 자리'],scopes:['천간·지장간 포함','겉으로 드러난 천간만'],axes:['한난','조습','강약','병약','통관'],axisChoices:['한난·조습','한난·강약','조습·강약','조후·강약','한난·강약·병약','다섯 방향 전체'],places:['년주','월주','일주','시주'],slots:['여기','중기','본기'],visible:'천간',hidden:'지장간',states:['충족','불충족','판단 보류'],axisStates:['부합','상충','중립','미검증','방향 없음'],candidateAbsent:'이 명식에는 해당 투간 후보가 없습니다.',pathAbsent:'조건에 맞는 작용 경로가 없습니다.',pathRows:(a,b,c)=>'충족 '+a+' · 불충족 '+b+' · 보류 '+c+'개 경로',noShared:'개별 경로는 충족하지만 같은 자리에서 함께 충족되지는 않습니다.',inspect:'경로 상세',pathN:n=>'경로 '+n,exact:'실제 자리와 근거',stale:'명식을 다시 조회해 주세요.',unavailable:'비교할 수 있는 계산 근거가 없습니다.',condition:i=>'조건 '+i,counts:'가능한 명식',sharedWitnesses:'공통 기여 자리',separate:'개별 경로 충족',knownMinute:n=>'기록된 1분 중 '+(n/1000).toFixed(3)+'초',unknownClock:'가능한 명식'},
 ja:{title:'格局候補と用神の条件（試験版）',intro:'月支の蔵干、透干した位置、命式内の経路を確認します。強弱の基準を固定して、各経路の干が調候・強弱の条件に合うか比較します。',scope:'構造を比較する試験的なモデルです。格局・用神を確定するものではなく、候補命式の数は確率ではありません。',model:'強弱の重み',models:['蔵干の順序別','本気重視','中気・余気を縮小'],category:'格局候補',mechanism:'作用の経路',contributor:'関与する位置',visibility:'作用の範囲',axis:'必要な方向',second:'条件 B を追加',shared:'同じ位置の干で満たす',compare:'条件を比較',select:'選択',chart:'詳細を見る命式',chartN:n=>'命式 '+n,roster:'月支の蔵干と透干',noExposure:'透干なし',exposure:'透干した位置',policy:['八種の内格以外','仮の基準から除外','透干候補','透干なし'],roles:['比肩','劫財','食神','傷官','偏財','正財','偏官','正官','偏印','印綬'],paths:['同じ五行','候補の干を生じる','候補の干を剋す','剋す干を剋す','通関の生の経路'],contributors:['最初の位置','中間の位置'],scopes:['天干・蔵干を含む','表の天干のみ'],axes:['寒暖','燥湿','強弱','病薬','通関'],axisChoices:['寒暖・燥湿','寒暖・強弱','燥湿・強弱','調候・強弱','寒暖・強弱・病薬','五つの方向すべて'],places:['年柱','月柱','日柱','時柱'],slots:['余気','中気','本気'],visible:'天干',hidden:'蔵干',states:['充足','不充足','保留'],axisStates:['合致','対立','中立','未検証','方向なし'],candidateAbsent:'この命式には該当する透干候補がありません。',pathAbsent:'条件に合う経路がありません。',pathRows:(a,b,c)=>'充足 '+a+'・不充足 '+b+'・保留 '+c+' 経路',noShared:'各経路は条件を満たしますが、同じ位置では同時に満たしません。',inspect:'経路の詳細',pathN:n=>'経路 '+n,exact:'位置と根拠',stale:'命式を再計算してください。',unavailable:'比較できる計算根拠がありません。',condition:i=>'条件 '+i,counts:'候補命式',sharedWitnesses:'共通する位置',separate:'個別の経路の充足',knownMinute:n=>'記録された1分のうち '+(n/1000).toFixed(3)+'秒',unknownClock:'候補命式'}
};
const E=(tag,cls)=>{const e=document.createElement(tag);if(cls)e.className=cls;return e;};
export function renderPatternUsefulPanel(birth,{localText,pillar,stemLabel,isCurrent,form}){
 const panel=E('details','tg-trace pattern-useful-panel');panel.dataset.patternUseful='';
 const txt=(tag,fn,cls)=>localText(tag,l=>fn(copy[l],l),cls),t=(tag,k,cls)=>txt(tag,c=>c[k],cls);
 panel.append(t('summary','title'),t('p','intro','marker-lens'));
 const base=E('div','date-sampled-fields'),cards=E('div','pattern-useful-cards'),status=E('div','date-sampled-readback'),answer=E('div');answer.dataset.patternUsefulResult='';answer.setAttribute('aria-live','polite');
 const select=(key)=>{const e=E('select');e.dataset.patternUsefulField=key;return e;};
 const fill=(el,values)=>el.replaceChildren(...values.map(([v,fn])=>{const o=txt('option',fn);o.value=v;return o;}));
 const field=(k,e)=>{const l=E('label');l.append(t('span',k),e);return l;};
 const check=(k)=>{const box=E('input');box.type='checkbox';box.dataset.patternUsefulField=k;const l=E('label','pattern-useful-check');l.append(box,t('span',k));return {box,l};};
 const profile=select('profile');fill(profile,[['',c=>c.select],...profileIds.map((v,i)=>[v,c=>c.models[i]])]);
 const chart=select('chart');fill(chart,[['',c=>c.select]]);
 const second=check('second'),shared=check('shared');shared.box.disabled=true;shared.l.hidden=true;
 const compare=t('button','compare');compare.type='button';compare.dataset.patternUsefulCompare='';compare.disabled=true;
 const roster=E('div','pattern-useful-roster');roster.dataset.patternUsefulRoster='';
 const detail=E('div','pattern-useful-detail');detail.dataset.patternUsefulDetail='';
 const contact=renderPatternContactPanel(birth,{localText,stemLabel,isCurrent});
 base.append(field('model',profile),field('chart',chart));panel.append(base,roster,contact.panel,cards,compare,status,answer,detail,t('p','scope','marker-lens'));
 let model=null,data=null,result=null,stale=false,started=false;
 function card(id){
  const wrap=E('fieldset','pattern-useful-card');wrap.append(txt('legend',c=>c.condition(id)));
  const grid=E('div','date-sampled-fields'),category=select(id+'-category'),kind=select(id+'-path'),who=select(id+'-contributor'),vis=select(id+'-visibility'),axis=select(id+'-axes');
  fill(category,[['',c=>c.select],...categories.map((v,i)=>[v,c=>c.roles[i+2]])]);fill(kind,kinds.map((v,i)=>[v,c=>c.paths[i]]));fill(who,[['source',c=>c.contributors[0]]]);fill(vis,[['all',c=>c.scopes[0]],['outer',c=>c.scopes[1]]]);fill(axis,choices.map((_,i)=>[String(i),c=>c.axisChoices[i]]));
  const contributorField=field('contributor',who);contributorField.hidden=true;grid.append(field('category',category),field('mechanism',kind),contributorField,field('visibility',vis),field('axis',axis));wrap.append(grid);cards.append(wrap);
  kind.addEventListener('change',()=>{const prior=who.value;contributorField.hidden=!['control-of-controller','generation-bridge'].includes(kind.value);fill(who,[['source',c=>c.contributors[0]],...(['control-of-controller','generation-bridge'].includes(kind.value)?[['intermediate',c=>c.contributors[1]]]:[])]);if([...who.options].some(x=>x.value===prior))who.value=prior;});
  for(const x of [category,kind,who,vis,axis])x.addEventListener('change',()=>{clear();sync();});
  return {wrap,category,value:()=>({category:category.value,kind:kind.value,contributor:who.value,visibility:vis.value,axes:choices[Number(axis.value)]})};
 }
 const a=card('A'),b=card('B');b.wrap.hidden=true;cards.append(a.wrap,second.l,b.wrap,shared.l);
 function sync(){compare.disabled=stale||!model||!profile.value||!a.category.value||second.box.checked&&!b.category.value;shared.l.hidden=!second.box.checked;shared.box.disabled=!second.box.checked||stale;b.wrap.hidden=!second.box.checked;}
 function clear(){result=null;answer.replaceChildren();detail.replaceChildren();delete detail.dataset.patternUsefulState;status.replaceChildren();}
 function labelId(id,c){
  const [p,channel,slot]=id.split('/');return c.places[pos.indexOf(p)]+' '+(channel==='stem'?c.visible:c.hidden+' · '+c.slots[slots.indexOf(slot)]);
 }
 function drawRoster(){
  roster.replaceChildren();contact.setChart(stale?null:chart.value);if(stale||!data||!chart.value)return;
  const r=data.rows.find(x=>x.signature===chart.value);if(!r)return;
  roster.append(t('h5','roster'),txt('p',(_c,l)=>r.signature.split('|').reverse().map(x=>pillar(x,l)).join(' · '),'marker-lens'));
  const list=E('ul','pattern-useful-roster-list');
  for(const w of r.roster){
   const li=E('li');li.append(txt('strong',(c,l)=>stemLabel(w.stem,l)+' · '+c.roles[roles.indexOf(w.tenGod)]+' ('+c.slots[slots.indexOf(w.slot)]+')'),txt('span',c=> (w.exactVisible.length?c.exposure+': '+w.exactVisible.map(p=>c.places[pos.indexOf(p)]).join(' / '):c.noExposure)+(w.policy==='no-exact-exposure'?'':' · '+c.policy[policies.indexOf(w.policy)])));list.append(li);
  }roster.append(list);
 }
 function drawDetail(){
  detail.replaceChildren();delete detail.dataset.patternUsefulState;if(!result||!chart.value||stale)return;
  const row=result.rows.find(r=>r.signature===chart.value);if(!row)return;
  detail.dataset.patternUsefulState=row.state;detail.append(txt('h5',(c,l)=>c.states[states.indexOf(row.state)]+' · '+c.chartN(result.rows.indexOf(row)+1)),txt('p',c=>row.intervals?c.knownMinute(row.intervals.reduce((a,v)=>a+v.elapsedMs,0)):c.unknownClock,'marker-lens'));
  if(result.sharedContributor&&row.reason==='independent-paths-not-joint-on-same-contributor'||result.sharedContributor&&row.independentState==='supported'&&row.state!=='supported')detail.append(t('p','noShared','marker-lens'));
  if(result.sharedContributor&&row.sharedContributors.length){const dl=E('div','date-sampled-readback');dl.append(t('strong','sharedWitnesses'));for(const x of row.sharedContributors)dl.append(txt('p',c=>labelId(x.id,c)+' · '+c.states[states.indexOf(x.state)]));detail.append(dl);}
  row.parts.forEach((part,i)=>{
   const section=E('section','pattern-useful-condition-result');section.append(txt('h5',c=>c.condition(i?'B':'A')+' · '+c.states[states.indexOf(part.state)]));
   if(!part.paths.length){section.append(t('p',part.targetId?'pathAbsent':'candidateAbsent','marker-lens'));detail.append(section);return;}
   const counts=states.map(s=>part.paths.filter(x=>x.state===s).length);
   section.append(txt('p',c=>c.pathRows(...counts),'marker-lens'));
   const pathSel=select((i?'B':'A')+'-inspect');fill(pathSel,[['',c=>c.select],...part.paths.map((x,j)=>[String(j),(c,l)=>c.pathN(j+1)+' · '+stemLabel(x.stem,l)+' · '+c.states[states.indexOf(x.state)]])]);
   const shape=E('div','date-sampled-fields');shape.append(field('inspect',pathSel));const read=E('div','pattern-useful-path');section.append(shape,read);
   function draw(){read.replaceChildren();delete read.dataset.patternUsefulPath;if(pathSel.value==='')return;const p=part.paths[Number(pathSel.value)];if(!p)return;read.dataset.patternUsefulPath=p.id;
    read.append(t('strong','exact'),txt('p',c=>p.witnessIds.map(id=>labelId(id,c)).join(' → ')),txt('p',(c,l)=>labelId(p.contributor,c)+' · '+stemLabel(p.stem,l),'marker-lens'));
    const dl=E('dl','pattern-useful-axis-readout');for(const state of p.axisStates)dl.append(txt('dt',c=>c.axes[axes.indexOf(state.axis)]),txt('dd',c=>c.axisStates[axisStates.indexOf(state.state)]));read.append(dl);
   }pathSel.addEventListener('change',draw);detail.append(section);
  });
 }
 profile.addEventListener('change',()=>{clear();sync();});chart.addEventListener('change',()=>{drawRoster();drawDetail();});
 second.box.addEventListener('change',()=>{shared.box.checked=false;clear();sync();});shared.box.addEventListener('change',clear);
 compare.addEventListener('click',()=>{clear();if(stale||!isCurrent()){status.append(t('p','stale'));return;}if(compare.disabled)return;
  const requirements=[a.value(),...(second.box.checked?[b.value()]:[])];result=model.query({profile:profile.value,requirements,sharedContributor:shared.box.checked});
  if(result.status!=='checked-pattern-useful-reasoning'){status.append(t('p','unavailable'));result=null;return;}
  const list=E('dl','pattern-useful-counts');list.dataset.patternUsefulCounts=JSON.stringify(result.counts);for(const state of states)list.append(txt('dt',c=>c.states[states.indexOf(state)]),txt('dd',()=>String(result.counts[state])));answer.append(t('h5','counts'),list);drawDetail();
 });
 panel.addEventListener('toggle',()=>{if(!panel.open||started||stale)return;started=true;if(!isCurrent()){status.append(t('p','stale'));return;}
  try{const m=preparePatternUsefulReasoning(birth);if(m.status==='prepared-pattern-useful-reasoning'){model=m;data=m.overview();}}catch{}
  if(!model){status.append(t('p','unavailable'));return;}
  const preferred=[3,2,1,0],distinct=i=>new Set(data.rows.map(r=>r.signature.split('|')[i])).size,discriminator=preferred.find(i=>distinct(i)===data.rows.length)??preferred.find(i=>distinct(i)>1)??3;
  fill(chart,[['',c=>c.select],...data.rows.map((r,i)=>[r.signature,(c,l)=>c.chartN(i+1)+' · '+pillar(r.signature.split('|')[discriminator],l)])]);if(data.rows.length===1)chart.value=data.rows[0].signature;
  drawRoster();sync();
 });
 if(form){const onEdit=()=>{if(!panel.isConnected){for(const type of ['input','change'])form.removeEventListener(type,onEdit);return;}stale=true;contact.invalidate();clear();roster.replaceChildren();status.append(t('p','stale'));sync();};for(const type of ['input','change'])form.addEventListener(type,onEdit);}
 sync();return panel;
}
