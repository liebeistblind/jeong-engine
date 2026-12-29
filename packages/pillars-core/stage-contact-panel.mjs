import {prepareStageContactOptions} from './stage-contact-options.mjs';
import {natalRecordedMinuteDomainFor} from './index.mjs';
import {prepareRecordedMinuteStageContactEvidence,readRecordedMinuteStageContactProfile,readRecordedMinuteStageContactCell} from './recorded-minute-stage-contact.mjs';
import {stageContactReadout} from './stage-contact-readout.mjs';
import {TWELVE_STAGE_TERMS} from './twelve-stages.mjs';
const positions=['year','month','day','hour'], stages=TWELVE_STAGE_TERMS.map(t=>t.id);
const distances=['toward-zero','away-from-zero','unchanged-distance'],directions=['increase','decrease','unchanged'];
const conventions=['kr-stage-fire-earth@1','kr-stage-water-earth@1'],models=['ordered-roots-base','principal-emphasis','compact-middle-and-early'];
const words={
 en:{title:'Twelve Stages and contact effects',intro:'Compare the model before and after excluding a position involved in a detected contact. The Day Stem and season remain fixed.',contact:'Detected contact',omit:'Positions to exclude in the model',position:'Stage position',stage:'Twelve Stages condition',direction:'Strength change condition',any:'Any',choose:'Select',compare:'Compare',none:'No supported contact is detected among the possible charts.',unavailable:'A complete comparable chart basis is unavailable.',stale:'Calculate the birth chart again.',rule:['Stem combination','Stem clash','Six clash'],shortRule:['Stem join','Stem clash','Six clash'],places:['Year','Month','Day','Hour'],stages:['Growth','Exposure','Assuming a role','Establishment','Peak','Easing','Strain','Closure','Storage','Discontinuity','Formation','Nurture'],directions:['Increase','Decrease','Unchanged'],chart:'Exact chart',chartNumber:n=>'Chart '+n,convention:'Stage convention',model:'Strength weights',conventions:['Fire–Earth','Water–Earth'],models:['Ordered hidden stems','Principal-stem emphasis','Reduced secondary roots'],exact:'Exact comparison',thermal:'Thermal vector',moisture:'Moisture vector',strength:'Strength numerator',scope:'The hypothetical exclusion is not a claim of an actual change or a prediction.',minuteNotice:'The entered minute crosses a chart boundary. No exact birth second is known.',minuteEnable:'Compare possible charts in this minute',minuteActive:'Comparing all possible charts within the entered minute; no birth second is selected.',minuteTitle:'Time coverage for the selected criteria',minuteBasis:'The durations describe the model within the entered minute, not probabilities.',minuteSupport:'Total matching time',minuteLongest:'Longest continuous matching time',minuteExcluded:'Nonmatching time',minuteUnresolved:'Unresolved time',minuteIntervals:'Selected chart intervals within that minute',seconds:n=>n+' s',coverage:(a,b)=>a+' of '+b+' charts'},
 ko:{title:'십이운성과 합충 작용 비교',intro:'성립한 합충의 자리를 가정상 제외한 전후의 조후와 강약을 비교합니다. 일간과 계절은 그대로 둡니다.',contact:'성립한 합충',omit:'가정에서 제외할 자리',position:'십이운성 기준 자리',stage:'십이운성 조건',direction:'강약 변화 조건',any:'전체',choose:'선택',compare:'비교하기',none:'가능한 명식에 비교할 천간합·천간충·지지충이 없습니다.',unavailable:'동일한 명식으로 비교할 수 있는 계산 근거가 부족합니다.',stale:'명식을 다시 조회해 주세요.',rule:['천간합','천간충','지지충'],places:['년주','월주','일주','시주'],stages:['장생','목욕','관대','건록','제왕','쇠','병','사','묘','절','태','양'],directions:['증가','감소','유지'],chart:'비교할 명식',chartNumber:n=>'명식 '+n,convention:'십이운성 기준',model:'강약 가중치',conventions:['화토 동법','수토 동법'],models:['지장간 순위별','본기 강조','중기·여기 축소'],exact:'선택한 기준의 상세 비교',thermal:'한난 지표',moisture:'조습 지표',strength:'강약 분자값',scope:'자리를 제외한 가정의 비교값입니다. 실제 기운이 변한다거나 사건이 예측된다는 뜻은 아닙니다.',minuteNotice:'입력한 출생 분 안에서 명식이 바뀝니다. 정확한 출생 초는 알 수 없습니다.',minuteEnable:'해당 분의 가능한 명식 비교',minuteActive:'입력한 분에 가능한 모든 명식을 비교합니다. 출생 초를 선택하지 않습니다.',minuteTitle:'선택한 기준의 시간 구간',minuteBasis:'입력한 분 안에서 조건이 성립하는 시간이며 확률이 아닙니다.',minuteSupport:'성립 누적 시간',minuteLongest:'최장 연속 성립 시간',minuteExcluded:'불성립 시간',minuteUnresolved:'판단 보류 시간',minuteIntervals:'선택한 명식의 분 내 구간',seconds:n=>n+'초',coverage:(a,b)=>b+'개 명식 중 '+a+'개'},
 ja:{title:'十二運と合・冲の作用の比較',intro:'成立した合・冲の位置を仮に除外し、調候と強弱の前後を比較します。日干と季節は固定します。',contact:'成立した合・冲',omit:'仮定で除外する位置',position:'十二運の位置',stage:'十二運の条件',direction:'強弱の変化条件',any:'すべて',choose:'選択',compare:'比較する',none:'候補命式に比較対象となる干合・天干の冲・地支の冲はありません。',unavailable:'同じ命式で比較するための計算根拠が不足しています。',stale:'命式を再計算してください。',rule:['干合','天干の冲','地支の冲'],places:['年柱','月柱','日柱','時柱'],stages:['長生','沐浴','冠帯','建禄','帝旺','衰','病','死','墓','絶','胎','養'],directions:['増加','減少','維持'],chart:'比較する命式',chartNumber:n=>'命式 '+n,convention:'十二運の基準',model:'強弱の重み',conventions:['火土同法','水土同法'],models:['蔵干の順序別','本気重視','中気・余気を縮小'],exact:'選択した基準の詳細',thermal:'寒暖の指標',moisture:'燥湿の指標',strength:'強弱の分子',scope:'仮の除外による比較であり、実際の作用や出来事を予測するものではありません。',minuteNotice:'入力した出生時刻の1分間で命式が切り替わります。正確な秒は不明です。',minuteEnable:'この1分間の候補命式を比較',minuteActive:'入力した1分間の候補命式すべてを比較します。出生秒は選びません。',minuteTitle:'選択した基準の時間範囲',minuteBasis:'入力された1分間のモデル上の時間であり、確率ではありません。',minuteSupport:'成立した累積時間',minuteLongest:'最長の連続成立時間',minuteExcluded:'不成立時間',minuteUnresolved:'判定保留時間',minuteIntervals:'選択した命式が成立する区間',seconds:n=>n+'秒',coverage:(a,b)=>b+'命式中'+a+'命式'}
};
const rules=['stem-combination','stem-clash','six-clash'];
const E=(tag,cls)=>{const n=document.createElement(tag);if(cls)n.className=cls;return n;};
export function renderStageContactPanel(birth,{localText,pillar,isCurrent}){
 const pane=E('details','tg-trace date-sampled-contact stage-contact-panel');pane.dataset.stageContact='';
 const txt=(tag,f,cls)=>localText(tag,l=>f(words[l],l),cls),t=(tag,k,cls)=>txt(tag,c=>c[k],cls);
 pane.append(t('summary','title'),t('p','intro','marker-lens'));const modeNotice=E('div','stage-contact-minute-notice');pane.append(modeNotice);
 const fields=E('div','date-sampled-fields'),coverage=E('div','date-sampled-readback'),answer=E('div');answer.dataset.stageContactResult='';answer.setAttribute('aria-live','polite');
 const select=(key)=>{const n=E('select');n.dataset.stageContactField=key;return n;};
 const option=(v,fn)=>{const n=txt('option',fn);n.value=v;return n;};
 const fill=(n,opts)=>n.replaceChildren(...opts.map(([v,f])=>option(v,f)));
 const label=(k,n)=>{const e=E('label');e.append(t('span',k),n);return e;};
 const contact=select('contact'),omit=select('omit'),position=select('position'),stage=select('stage'),direction=select('direction');
 fill(position,positions.map((p,i)=>[p,c=>c.places[i]]));position.value='day';
 fill(stage,[['',c=>c.any],...stages.map((s,i)=>[s,c=>c.stages[i]])]);
 fill(direction,[['',c=>c.any],...directions.map((s,i)=>[s,c=>c.directions[i]])]);
 const compare=t('button','compare');compare.type='button';compare.dataset.stageContactCompare='';
 fields.append(label('contact',contact),label('omit',omit),label('position',position),label('stage',stage),label('direction',direction));
 pane.append(fields,coverage,compare,answer,t('p','scope','marker-lens'));
 let model=null,result=null,roster=[],started=false,minuteModel=null,minuteResult=null,minuteDomain=null;
 const sync=()=>{contact.disabled=!model||!roster.length;compare.disabled=!model||!contact.value||!omit.value;omit.disabled=!contact.value;};
 const reset=()=>{result=null;minuteResult=null;answer.replaceChildren();};
 function setOmissions(){
  const r=roster.find(x=>x.key===contact.value);coverage.replaceChildren();if(r)coverage.append(txt('p',c=>c.rule[rules.indexOf(r.rule)]+' · '+r.participants.map(p=>c.places[positions.indexOf(p)]).join(' / ')+' · '+c.coverage(r.detectedChartCount,model.candidateCount)));
  fill(omit,[['',c=>c.choose],...(r?.omissions??[]).map(xs=>[xs.join('/'),c=>xs.map(x=>c.places[positions.indexOf(x)]).join(' / ')])]);sync();
 }
 function showSummary(){
  const summary=stageContactReadout(result,{lang:'en'});if(summary.status!=='checked-stage-contact-readout'){answer.append(t('p','unavailable','marker-lens'));return;}
  const data=(l,selection=null)=>stageContactReadout(result,{lang:l,selection});
  answer.append(txt('p',(_c,l)=>data(l).summary,'marker-lens'));
  const dl=E('dl','birth-date-pair multi-stem-metrics');dl.dataset.stageContactCounts=JSON.stringify(Object.fromEntries(summary.counts.map(x=>[x.state,x.count])));summary.counts.forEach((r,i)=>dl.append(txt('dt',(_c,l)=>data(l).counts[i].label),txt('dd',()=>String(r.count))));answer.append(dl);
  if(summary.conflict)answer.append(txt('p',(_c,l)=>data(l).conflict.text,'marker-lens'));
  const exact=E('div');exact.dataset.stageContactExact='';
  const controls=E('div','date-sampled-fields'),chart=select('chart'),convention=select('convention'),weight=select('model');
  const signatures=[...new Set(result.rows.map(r=>r.signature))];
  fill(chart,[['',c=>c.choose],...signatures.map((s,i)=>[s,(c,l)=>c.chartNumber(i+1)+' · '+pillar(s.split('|')[3],l)])]);
  fill(convention,[['',c=>c.choose],...conventions.map((x,i)=>[x,c=>c.conventions[i]])]);
  fill(weight,[['',c=>c.choose],...models.map((x,i)=>[x,c=>c.models[i]])]);
  if(signatures.length===1)chart.value=signatures[0];
  controls.append(label('chart',chart),label('convention',convention),label('model',weight));const chartDetail=E('div','date-sampled-readback');chartDetail.dataset.stageContactChartReadback='';const minuteDetail=E('div');minuteDetail.dataset.stageContactMinuteDetail='';answer.append(controls,chartDetail,minuteDetail,exact);
  const seconds=ms=>String(Number((ms/1000).toFixed(3)));
  function minuteProfile(){
   minuteDetail.replaceChildren();
   if(!minuteResult||!convention.value||!weight.value)return;
   const v=readRecordedMinuteStageContactProfile(minuteResult,{stageProfile:convention.value,strengthProfile:weight.value});
   if(v.status!=='checked-recorded-minute-stage-contact-profile'){minuteDetail.append(t('p','unavailable'));return;}
   minuteDetail.dataset.stageContactMinuteTotals=JSON.stringify(v.totals);
   minuteDetail.append(t('h5','minuteTitle'));
   const m=E('dl','birth-date-pair multi-stem-metrics');for(const [k,x] of [['minuteSupport',v.totals.supported],['minuteLongest',v.longest.supported],['minuteExcluded',v.totals.excluded],['minuteUnresolved',v.totals.unresolved]])m.append(t('dt',k),txt('dd',c=>c.seconds(seconds(x))));
   minuteDetail.append(m,t('p','minuteBasis','marker-lens'));
  }
  function draw(){
   exact.replaceChildren();chartDetail.replaceChildren();delete exact.dataset.stageContactCell;delete exact.dataset.stageContactMinuteCell;delete minuteDetail.dataset.stageContactMinuteTotals;minuteDetail.replaceChildren();
   if(chart.value)chartDetail.append(txt('p',(_c,l)=>chart.value.split('|').reverse().map(x=>pillar(x,l)).join(' · ')));
   if(!isCurrent()){exact.append(t('p','stale','marker-lens'));return;}
   minuteProfile();
   if(!chart.value||!convention.value||!weight.value)return;
   const row=result.rows.find(r=>r.signature===chart.value&&r.stageProfile===convention.value&&r.strengthProfile===weight.value);
   if(!row){exact.append(t('p','unavailable','marker-lens'));return;}
   const selection={cell:row.id,state:row.state,stageProfile:row.stageProfile,strengthProfile:row.strengthProfile};
   const v=data('en',selection);if(v.status!=='checked-stage-contact-readout'){exact.append(t('p','unavailable','marker-lens'));return;}
   const read=l=>data(l,selection).selection;exact.dataset.stageContactCell=row.id;
   if(minuteResult){
    const checked=readRecordedMinuteStageContactCell(minuteResult,{signature:row.signature,stageProfile:row.stageProfile,strengthProfile:row.strengthProfile,state:row.state});
    if(checked.status!=='checked-recorded-minute-stage-contact-cell'){exact.append(t('p','unavailable'));return;}
    const start=Date.parse(minuteDomain.startUtc),intervals=E('ul','stage-contact-minute-intervals');exact.dataset.stageContactMinuteCell=JSON.stringify(checked.intervals.map(x=>[Date.parse(x.startUtc)-start,Date.parse(x.endExclusiveUtc)-start]));
    for(const x of checked.intervals){const lo=Date.parse(x.startUtc)-start,hi=Date.parse(x.endExclusiveUtc)-start;intervals.append(txt('li',c=>c.seconds(seconds(lo))+' – '+c.seconds(seconds(hi))));}
    exact.append(t('h5','minuteIntervals'),intervals);
   }
   exact.append(t('h5','exact'),txt('p',(_c,l)=>read(l).state,'marker-lens'));
   const list=E('dl','birth-date-pair multi-stem-metrics');
   for(let i=0;i<v.selection.evidence.length;i++)list.append(txt('dt',(_c,l)=>read(l).evidence[i].label),txt('dd',(_c,l)=>read(l).evidence[i].value+' · '+read(l).evidence[i].state));
   list.append(txt('dt',(_c,l)=>read(l).contact.label),txt('dd',(_c,l)=>read(l).contact.state));
   for(let i=0;i<v.selection.after.length;i++)list.append(txt('dt',(_c,l)=>read(l).after[i].label),txt('dd',(_c,l)=>read(l).after[i].value+' · '+read(l).after[i].state));
   if(v.selection.values)for(const k of ['thermal','moisture','strength'])list.append(t('dt',k),txt('dd',()=>v.selection.values[k].join(' → ')+(k==='strength'?' / '+v.selection.values.denominator:'')));
   exact.append(list);
  }
  [chart,convention,weight].forEach(n=>n.addEventListener('change',draw));draw();
 }
 contact.addEventListener('change',()=>{reset();setOmissions();});omit.addEventListener('change',()=>{reset();sync();});
 [position,stage,direction].forEach(n=>n.addEventListener('change',reset));
 compare.addEventListener('click',()=>{
  reset();if(!isCurrent()){answer.append(t('p','stale','marker-lens'));return;}
  if(compare.disabled)return;
  const query={key:contact.value,omitted:omit.value.split('/'),stageConditions:[{kind:'stage',position:position.value,oneOf:stage.value?[stage.value]:stages}],afterConditions:[{kind:'strength-direction',oneOf:direction.value?[direction.value]:directions},{kind:'thermal-direction',oneOf:distances},{kind:'moisture-direction',oneOf:distances}]};
  result=model.query(query);
  if(minuteModel){
   const selected=roster.find(x=>x.key===query.key);
   minuteResult=minuteModel.query({physicalContacts:[{rule:selected.rule,participants:selected.participants,omitted:query.omitted}],stageConditions:query.stageConditions,afterConditions:query.afterConditions});
   if(minuteResult.status!=='checked-recorded-minute-stage-contact'||result.status!=='compared-stage-contact-evidence'||minuteResult.candidateCount!==result.candidateCount||['supported','excluded','unresolved'].some(k=>minuteResult.summary.totals[k]!==result.totals[k])){reset();answer.append(t('p','unavailable'));return;}
  }
  showSummary();
 });
 function populate(){
  roster=model.overview();
  fill(contact,[['',c=>c.choose],...roster.map(r=>[r.key,c=>(c.shortRule??c.rule)[rules.indexOf(r.rule)]+' · '+r.participants.map(p=>c.places[positions.indexOf(p)]).join('/')])]);
  if(!roster.length){contact.disabled=true;answer.append(t('p','none','marker-lens'));}
  setOmissions();
 }
 pane.addEventListener('toggle',()=>{
  if(!pane.open||started)return;
  if(!isCurrent()){answer.append(t('p','stale','marker-lens'));return;}started=true;
  try{const m=prepareStageContactOptions(birth);if(m.status==='prepared-stage-contact-options')model=m;}catch{}
  if(model){populate();return;}
  // The standard model remains withheld at a known split. An explicit
  // user selection enables a comparison over the exact complete minute.
  try{if(birth?.birthTime){const d=natalRecordedMinuteDomainFor(birth);if(d.status==='checked-recorded-minute-domain'&&new Set(d.rows.map(r=>r.signature)).size>1)minuteDomain=d;}}catch{}
  if(!minuteDomain){answer.append(t('p','unavailable','marker-lens'));return;}
  const enable=t('button','minuteEnable');enable.type='button';enable.dataset.stageContactMinuteEnable='';
  modeNotice.append(t('p','minuteNotice','marker-lens'),enable);
  enable.addEventListener('click',()=>{
   if(!isCurrent()){reset();modeNotice.replaceChildren(t('p','stale','marker-lens'));return;}
   try{
    const m=prepareStageContactOptions(birth,{basis:'recorded-minute'}),v=prepareRecordedMinuteStageContactEvidence(birth);
    if(m.status!=='prepared-stage-contact-options'||v.status!=='prepared-recorded-minute-stage-contact'||m.candidateCount!==v.candidateCount)throw Error('minute-domain');
    model=m;minuteModel=v;reset();modeNotice.replaceChildren(t('p','minuteActive','marker-lens'));populate();
   }catch{modeNotice.replaceChildren(t('p','unavailable','marker-lens'));}
  });
 });
 fill(contact,[['',c=>c.choose]]);setOmissions();return pane;
}
