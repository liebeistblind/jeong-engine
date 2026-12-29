import {renderPatternTimingPanel} from './pattern-timing-panel.mjs';
import {natalRecordedMinuteDomainFor} from './index.mjs';
import {prepareRecordedMinuteTimingDirection,readRecordedMinuteTimingDirectionCell} from './recorded-minute-timing-direction.mjs';
import {renderTimingMediationPanel} from './timing-mediation-panel.mjs';
import {prepareTimingDirectionMatrix as observed} from './timing-direction-matrix.mjs';
import {prepareConditionalTimingDirection as conditional} from './conditional-timing-direction.mjs';
const levels=['daeun','seun','wolun','ilun'],slots=['visible','carryover','intermediate','principal'],axes=['thermal','moisture','structure'];
const profileIds=['ordered-roots-base','principal-emphasis','compact-middle-and-early'];
const copy={
 en:{minute:"Recorded birth minute",minuteIntro:"Compare the complete entered birth minute. A chart can remain unchanged while its decade period changes.",minuteChoice:"Select an interval",minutePick:"Choose one strength profile to inspect possible birth intervals.",minuteTotal:"Matching time",minuteLongest:"Longest match",minuteExcluded:"Nonmatching time",minuteUnresolved:"Unresolved time",minuteIndividual:"Individual conditions",minuteSlice:"Birth-minute interval",minuteDetail:"Selected interval evidence",minuteOrigin:"Offsets from the start of the entered minute; the end is excluded.",minuteDaeun:"Decade at this observation",minuteBeforeBirth:"Before birth",minuteAfterCoverage:"Decade coverage ended",minuteNote:"The intervals describe the entered birth minute, not forecast duration or odds.",minuteStatus:{supported:"All conditions supported",excluded:"Condition excluded",unresolved:"Unresolved"},title:'Timing direction: climate and strength (beta)',intro:'Compare the actual stems in the incoming periods with the climate and strength of each birth-chart candidate. A match means support under the tested symbolic rule, not an event prediction.',mode:'Evidence basis',observed:'Checked periods',conditional:'Possible decade periods',level:'Period',slot:'Stem position',axis:'Direction',levels:['Decade','Yearly','Monthly','Daily'],slots:['Visible stem','Carryover stem','Intermediate stem','Principal stem'],axes:['Temperature','Moisture','Structural strength'],add:'Add condition',remove:'Remove',clear:'Clear',compare:'Compare',waiting:'Choose at least one condition.',needDecade:'Choose a Decade condition for possible-decade evidence.',withheld:'The required calendar evidence is unavailable.',support:'Joint support',excluded:'Checked exclusion',unresolved:'Unresolved',cells:'Chart and weight combinations',profiles:['Ordered roots','Principal emphasis','Compact secondary roots'],profile:'Strength weights',chart:'Inspect one chart',allCharts:'No chart selected',chooseProfile:'Choose weights',duration:'Modeled birth-time support',samples:'Recorded-minute samples',withheldMinutes:'Birth minutes withheld',exact:'Selected chart and weights',noPeriod:'No active decade',unavailable:'Period unconfirmed',absent:'No stem in this position',states:{supports:'Tested direction supported',opposes:'Opposite direction',neutral:'No improvement','not-directional':'No direction in the middle band',withheld:'Unconfirmed',inactive:'Period not active','checked-absent':'Position absent'},note:'Time counts describe the retained birth-time model, not odds. Do not add support across weight profiles or use it to select a birth hour. No useful-god or actual period effect is established.',zero:'No joint support in the retained model; excluded birth minutes and unresolved conditions are not ruled out.'},
 ko:{minute:"출생 시각 1분 범위",minuteIntro:"입력한 출생 시각 1분 전체를 비교합니다. 원국이 같아도 대운은 달라질 수 있습니다.",minuteChoice:"구간 선택",minutePick:"출생 시각의 가능 구간을 확인할 강약 가중치를 하나 선택하세요.",minuteTotal:"성립 누적 시간",minuteLongest:"최장 연속 성립 시간",minuteExcluded:"불성립 시간",minuteUnresolved:"판단 보류 시간",minuteIndividual:"개별 조건",minuteSlice:"출생 시각 구간 선택",minuteDetail:"선택 구간의 근거",minuteOrigin:"입력 시각의 0초를 기준으로 표시하며 끝 시각은 포함하지 않습니다.",minuteDaeun:"조회 시점의 대운",minuteBeforeBirth:"출생 전",minuteAfterCoverage:"대운 계산 범위 종료",minuteNote:"입력한 출생 시각의 1분에 대한 구간이며 운세 지속 시간이나 확률이 아닙니다.",minuteStatus:{supported:"모든 조건 성립",excluded:"조건 불성립",unresolved:"판단 보류"},title:'운의 조후·강약 방향 (베타)',intro:'대운부터 일운까지 실제 천간과 지장간을 각 원국의 조후·강약과 대조합니다. 가정한 명리 규칙에 따른 보완 방향이며 사건 예측은 아닙니다.',mode:'근거 범위',observed:'확인된 운',conditional:'가능한 대운',level:'운의 구분',slot:'천간 위치',axis:'판단 기준',levels:['대운','세운','월운','일운'],slots:['천간','여기','중기','본기'],axes:['한난','조습','강약'],add:'조건 추가',remove:'삭제',clear:'초기화',compare:'비교',waiting:'조건을 하나 이상 추가하세요.',needDecade:'가능한 대운을 비교하려면 대운 조건을 추가하세요.',withheld:'필요한 명식이나 운의 근거를 확인할 수 없습니다.',support:'동시 보완 방향',excluded:'확인된 불성립',unresolved:'판단 보류',cells:'원국과 가중치 조합',profiles:['지장간 순차 가중','본기 중심','여기·중기 완화'],profile:'강약 가중치',chart:'원국별 근거',allCharts:'원국을 선택하세요',chooseProfile:'가중치를 선택하세요',duration:'모형 내 해당 출생 시간',samples:'분 단위 표본',withheldMinutes:'보류한 출생 시각(분)',exact:'선택한 원국·가중치 근거',noPeriod:'대운 시작 전',unavailable:'운 미확정',absent:'해당 위치에 지장간 없음',states:{supports:'가정상 보완 방향',opposes:'가정상 반대 방향',neutral:'개선 없음','not-directional':'중간 강약 구간',withheld:'확인 보류',inactive:'대운 시작 전','checked-absent':'해당 위치 없음'},note:'출생 시간은 모형에서 조건이 성립한 구간의 합계이며 확률이 아닙니다. 가중치별 시간은 합산하지 않으며 출생 시각을 추정하지 않습니다. 용신과 실제 운의 작용은 확정하지 않습니다.',zero:'모형 내 동시 보완 근거가 없습니다. 보류된 출생 시각이나 불확실한 조건까지 배제되는 것은 아닙니다.'},
 ja:{minute:"出生時刻の1分間",minuteIntro:"入力した出生時刻の1分間を比較します。同じ命式でも大運が変わる場合があります。",minuteChoice:"区間を選択",minutePick:"出生時刻の候補区間を確認する強弱の重みを一つ選択してください。",minuteTotal:"成立した累積時間",minuteLongest:"最長の連続成立時間",minuteExcluded:"不成立時間",minuteUnresolved:"判定保留時間",minuteIndividual:"個別条件",minuteSlice:"出生時刻内の区間",minuteDetail:"選択区間の根拠",minuteOrigin:"入力時刻の0秒を基準に表示します。区間の終了時刻は含みません。",minuteDaeun:"参照時点の大運",minuteBeforeBirth:"出生前",minuteAfterCoverage:"大運の計算範囲終了",minuteNote:"入力した出生時刻の1分間の区間です。運勢の継続時間や確率ではありません。",minuteStatus:{supported:"全条件成立",excluded:"条件不成立",unresolved:"判断保留"},title:'運の調候・強弱の方向（ベータ版）',intro:'大運から日運まで、実際の天干と蔵干を各命式の調候・強弱と照合します。仮定した命理の規則における補完方向であり、出来事の予測ではありません。',mode:'根拠の範囲',observed:'確認済みの運',conditional:'可能な大運',level:'運の区分',slot:'天干の位置',axis:'判断基準',levels:['大運','年運','月運','日運'],slots:['天干','余気','中気','本気'],axes:['寒暖','燥湿','強弱'],add:'条件を追加',remove:'削除',clear:'クリア',compare:'比較',waiting:'条件を1つ以上追加してください。',needDecade:'可能な大運を比較するには大運の条件を追加してください。',withheld:'必要な命式や運の根拠を確認できません。',support:'同時補完',excluded:'確認済みの不成立',unresolved:'判断保留',cells:'命式と重みの組合せ',profiles:['蔵干の順序','本気重視','余気・中気の緩和'],profile:'強弱の重み',chart:'命式別の根拠',allCharts:'命式を選択してください',chooseProfile:'重みを選択してください',duration:'モデル内の該当出生時間',samples:'一分ごとの標本',withheldMinutes:'保留した出生時刻（分）',exact:'選択した命式・重みの根拠',noPeriod:'大運の開始前',unavailable:'運未確定',absent:'該当位置に蔵干なし',states:{supports:'仮定上の補完方向',opposes:'仮定上の反対方向',neutral:'改善なし','not-directional':'強弱の中間域',withheld:'確認保留',inactive:'大運の開始前','checked-absent':'該当位置なし'},note:'出生時間はモデル内で条件が成立した時間の合計であり、確率ではありません。重みごとの時間を足し合わせず、出生時刻も推定しません。用神や実際の運の作用は確定しません。',zero:'モデル内に同時補完の根拠はありません。保留した出生時刻や未確定の条件まで除外するものではありません。'}
};
const el=(tag,cls)=>{const e=document.createElement(tag);if(cls)e.className=cls;return e;};
const qKey=q=>[q.level,q.slot,q.axis].join('/');
const qName=(q,c)=>[c.levels[levels.indexOf(q.level)],c.slots[slots.indexOf(q.slot)],c.axes[axes.indexOf(q.axis)]].join(' · ');
function timeText(ms,l){const n=ms/60000;return new Intl.NumberFormat(l,{maximumFractionDigits:3}).format(n)+(l==='en'?' min':l==='ko'?'분':'分');}
export function renderTimingDirectionPanel(birth,observation,direction,{localText,pillar,stemLabel,isCurrent}){
 const pane=el('details','tg-trace date-sampled-contact multi-stem-direction timing-direction');pane.dataset.timingDirection='';
 const t=(tag,k,cls)=>localText(tag,l=>copy[l][k],cls),text=(tag,fn,cls)=>localText(tag,l=>fn(copy[l],l),cls);
 pane.append(t('summary','title'),t('p','intro','marker-lens'));
 const label=(k,s)=>{const o=el('label');o.append(t('span',k),s);return o;};
 const select=(name,values,fn)=>{const o=el('select');o.dataset.timingDirectionField=name;for(const val of values){const v=text('option',(c,l)=>fn(val,c,l));v.value=val;o.append(v);}return o;};
 const canConditional=!birth.birthTime&&['forward','reverse','birth-rule'].includes(direction);
 const canMinute=!!birth.birthTime&&natalRecordedMinuteDomainFor(birth).status==='checked-recorded-minute-domain';
 const mode=select('mode',canConditional?['observed','conditional']:canMinute?['observed','minute']:['observed'],(v,c)=>c[v]),level=select('level',levels,(v,c)=>c.levels[levels.indexOf(v)]),slot=select('slot',slots,(v,c)=>c.slots[slots.indexOf(v)]),axis=select('axis',axes,(v,c)=>c.axes[axes.indexOf(v)]);
 mode.value=canConditional?'conditional':'observed';
 const fields=el('div','date-sampled-fields');fields.append(label('mode',mode),label('level',level),label('slot',slot),label('axis',axis));pane.append(fields);
 const saved=el('ol','haegong-multi-saved'),actions=el('div','haegong-multi-actions'),answer=el('div');answer.dataset.timingDirectionResult='';
 const btn=k=>{const b=t('button',k);b.type='button';b.dataset.timingDirectionAction=k;return b;};const add=btn('add'),clear=btn('clear'),compare=btn('compare');actions.append(add,clear,compare);pane.append(saved,actions,answer,t('p','note','marker-lens'));
 const mediation=renderTimingMediationPanel(birth,observation,direction,{localText,pillar,stemLabel,isCurrent});pane.append(mediation,renderPatternTimingPanel(birth,observation,direction,{localText,pillar,stemLabel,isCurrent}));
 const cache=new Map();let selected=[],result=null,sig='',profile='';
 const question=()=>({level:level.value,slot:slot.value,axis:axis.value});
 const sync=()=>{add.disabled=selected.length>=6||selected.some(q=>qKey(q)===qKey(question()));clear.disabled=!selected.length;compare.disabled=!selected.length;};
 function wipe(){result=null;sig=profile='';answer.replaceChildren();delete answer.dataset.mode;delete answer.dataset.joint;delete answer.dataset.minuteTotals;}
 function drawSaved(){saved.replaceChildren();selected.forEach((q,i)=>{const li=el('li'),n=el('span','haegong-multi-index'),rm=btn('remove');n.textContent=String(i+1);rm.addEventListener('click',()=>{selected.splice(i,1);wipe();drawSaved();add.focus();});li.append(n,text('span',c=>qName(q,c),'haegong-multi-label'),rm);saved.append(li);});sync();}
 function metrics(items){const dl=el('dl','birth-date-pair multi-stem-metrics');for(const [k,v] of items)dl.append(t('dt',k),typeof v==='function'?text('dd',v):text('dd',()=>String(v)));return dl;}
 function chartName(s,l){return s.split('|').reverse().map(p=>pillar(p,l)).join(' · ');}
 function detail(row){const d=el('section','multi-stem-exact');d.dataset.timingDirectionExact='';d.append(t('h5','exact'));
  const variants=mode.value==='conditional'?row.variants:[{evidence:row.evidence,result:row.status}];
  for(const v of variants){
   const a=el('article','multi-stem-evidence');
   if(mode.value==='conditional'){a.append(text('h6',(c,l)=>v.pillar?pillar(v.pillar,l):['before-first','before-birth'].includes(v.status)?c.noPeriod:c.unavailable),metrics([['duration',(c,l)=>timeText(v.modeledBirthMs,l)],['samples',v.sampledOccurrences]]));}
   for(const [i,e] of v.evidence.entries()){
    const line=text('p',(c,l)=>qName(selected[i],c)+' · '+(e.pillar?pillar(e.pillar,l)+' · ':'')+(e.stem?stemLabel(e.stem,l)+' · ':'')+c.states[e.state]);line.dataset.timingDirectionState=e.state;a.append(line);
   }d.append(a);
  }return d;
 }
 const seconds=(n,l)=>String(n/1000)+(l==='ko'?'초':l==='ja'?'秒':' s');
 function drawMinute(){
  answer.dataset.mode='minute';
  if(!isCurrent()||result?.status!=='checked-recorded-minute-timing-direction'){answer.append(t('p','withheld','marker-lens'));return;}
  const start=Date.parse(result.coverage.startUtc),slices=result.slices;
  answer.append(t('p','minuteIntro','marker-lens'));
  const weight=select('profile',['',...profileIds],(v,c)=>v?c.profiles[profileIds.indexOf(v)]:c.chooseProfile);
  const slice=select('slice',['',...slices.map(x=>x.sliceId)],(v,c,l)=>{if(!v)return c.minuteChoice;const x=slices.find(x=>x.sliceId===v);return '#'+(slices.indexOf(x)+1)+' · '+seconds(Date.parse(x.startUtc)-start,l)+' – '+seconds(Date.parse(x.endExclusiveUtc)-start,l);});
  weight.value=profile;slice.value=sig;slice.disabled=!profile;
  const more=el('div','date-sampled-fields');more.append(label('profile',weight),label('minuteSlice',slice));answer.append(more);
  weight.addEventListener('change',()=>{profile=weight.value;sig='';draw();answer.querySelector('[data-timing-direction-field=profile]')?.focus();});
  slice.addEventListener('change',()=>{sig=slice.value;draw();answer.querySelector('[data-timing-direction-field=slice]')?.focus();});
  if(!profile){answer.append(t('p','minutePick','marker-lens'));return;}
  const cov=result.coverage.profiles.find(x=>x.profile===profile);answer.dataset.minuteTotals=JSON.stringify(cov.totals);
  const duration=p=>metrics([['minuteTotal',(c,l)=>seconds(p.totals.supported,l)],['minuteLongest',(c,l)=>seconds(p.longest.supported,l)],['minuteExcluded',(c,l)=>seconds(p.totals.excluded,l)],['minuteUnresolved',(c,l)=>seconds(p.totals.unresolved,l)]]);
  answer.append(duration(cov));
  if(result.individual.length>1){const each=el('section','timing-direction-minute-individual');each.append(t('h5','minuteIndividual'));for(const v of result.individual){const p=v.coverage.profiles.find(x=>x.profile===profile),d=el('article');d.dataset.timingDirectionMinuteCondition='';d.dataset.totals=JSON.stringify(p.totals);d.append(text('h6',c=>qName(v.condition,c)),duration(p));each.append(d);}answer.append(each);}
  if(sig){const x=slices.find(y=>y.sliceId===sig),state=cov.runs.find(r=>r.sliceIds.includes(sig))?.state,w=readRecordedMinuteTimingDirectionCell(result,{sliceId:sig,signature:x.signature,profile,state});
   if(w.status==='checked-recorded-minute-timing-direction-cell'){
    const d=el('section','multi-stem-exact');d.dataset.timingDirectionMinuteSlice='';d.dataset.interval=JSON.stringify([Date.parse(w.startUtc)-start,Date.parse(w.endExclusiveUtc)-start]);
    d.append(t('h5','minuteDetail'),text('p',c=>c.minuteStatus[w.state]),text('p',(c,l)=>chartName(w.signature,l)),t('p','minuteOrigin','marker-lens'),text('p',(c,l)=>seconds(Date.parse(w.startUtc)-start,l)+' – '+seconds(Date.parse(w.endExclusiveUtc)-start,l)));
    d.append(text('p',(c,l)=>c.minuteDaeun+' · '+(w.daeun.pillar?pillar(w.daeun.pillar.pillar,l):w.daeun.status==='before-birth'?c.minuteBeforeBirth:w.daeun.status==='before-first'?c.noPeriod:w.daeun.status==='after-coverage'?c.minuteAfterCoverage:c.unavailable)));
    answer.append(d,detail(w));
   }}
  answer.append(t('p','minuteNote','marker-lens'));
 }
 function draw(){
  answer.replaceChildren();delete answer.dataset.joint;delete answer.dataset.minuteTotals;if(mode.value==='minute'){drawMinute();return;}if(!result||result.status==='withheld'){answer.append(t('p','withheld','marker-lens'));return;}
  const conditionalMode=mode.value==='conditional',rows=conditionalMode?result.cells:result.rows;
  answer.dataset.mode=mode.value;
  if(conditionalMode){
   const table=el('div','timing-direction-profile-results');for(const r of result.profiles){const block=el('section','multi-stem-evidence');block.dataset.profile=r.profile;block.dataset.modeledMs=String(r.jointModeledBirthMs);block.append(text('h5',c=>c.profiles[profileIds.indexOf(r.profile)]),metrics([['duration',(c,l)=>timeText(r.jointModeledBirthMs,l)],['samples',r.jointSampledOccurrences]]));table.append(block);}answer.append(table,metrics([['withheldMinutes',result.withheldMinutes]]));
   if(!result.profiles.some(r=>r.jointModeledBirthMs))answer.append(t('p','zero','marker-lens'));
  }else {answer.dataset.joint=JSON.stringify(result.summary);answer.append(metrics([['cells',result.cellCount],['support',result.summary.supported],['excluded',result.summary.excluded],['unresolved',result.summary.unresolved]]));}
  const signatures=[...new Set(rows.map(r=>r.signature))];
  const chart=select('chart',['',...signatures],(v,c,l)=>v?'#'+(signatures.indexOf(v)+1)+' · '+pillar(v.split('|').at(-1),l):c.allCharts),weight=select('profile',['',...profileIds],(v,c)=>v?c.profiles[profileIds.indexOf(v)]:c.chooseProfile);chart.value=sig;weight.value=profile;
  const more=el('div','date-sampled-fields');more.append(label('chart',chart),label('profile',weight));answer.append(more);
  chart.addEventListener('change',()=>{sig=chart.value;draw();answer.querySelector('[data-timing-direction-field=chart]')?.focus();});weight.addEventListener('change',()=>{profile=weight.value;draw();answer.querySelector('[data-timing-direction-field=profile]')?.focus();});
  const row=rows.find(r=>r.signature===sig&&r.profile===profile);if(row)answer.append(text('p',(c,l)=>chartName(sig,l),'marker-lens'),detail(row));
 }
 mode.addEventListener('change',wipe);for(const s of [level,slot,axis])s.addEventListener('change',sync);add.addEventListener('click',()=>{if(add.disabled)return;selected.push(question());wipe();drawSaved();});clear.addEventListener('click',()=>{selected=[];wipe();drawSaved();});
 compare.addEventListener('click',()=>{if(compare.disabled||!pane.isConnected)return;wipe();
  if(mode.value==='conditional'&&!selected.some(q=>q.level==='daeun')){answer.append(t('p','needDecade','marker-lens'));return;}
  try{if(!cache.has(mode.value))cache.set(mode.value,(mode.value==='conditional'?conditional:mode.value==='minute'?prepareRecordedMinuteTimingDirection:observed)(birth,observation,{direction}));const m=cache.get(mode.value);result=m.query?.(selected)??m;draw();}catch{answer.append(t('p','withheld','marker-lens'));}});
 sync();return pane;
}
