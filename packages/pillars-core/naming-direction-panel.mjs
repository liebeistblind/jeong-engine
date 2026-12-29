import {renderPatternNamingPanel} from './pattern-naming-panel.mjs';
import {natalRecordedMinuteDomainFor} from './index.mjs';
import {prepareRecordedMinuteNamingDirection,readRecordedMinuteNamingDirectionCell} from './recorded-minute-naming-direction.mjs';
import {renderNamingMediationPanel} from './naming-mediation-panel.mjs';
import {prepareNamingDirectionMatrix as prepare} from './naming-direction-matrix.mjs';
const channels=['sound','meaning'],axes=['thermal','moisture','structure'],profiles=['ordered-roots-base','principal-emphasis','compact-middle-and-early'];
const copy={
 en:{minuteEnable:"Compare possible charts within the entered minute",minuteIntro:"Inspect the possible charts within the entered birth minute. The birth second is not selected.",minuteWeight:"Choose one strength profile before inspecting the time windows.",minuteTotal:"Matching time",minuteLongest:"Longest match",minuteExcluded:"Nonmatching time",minuteUnresolved:"Unresolved time",minuteIndividual:"Individual conditions",minuteIntervals:"Selected chart intervals",minuteOrigin:"Offsets from the start of the entered minute; the end is excluded.",minuteNote:"Time windows are not odds or outcomes. Name phases and polarities remain hypothetical.",title:'Name phases and chart direction (beta)',intro:'Compare a named sound or chosen meaning with the chart’s climate and strength. A name phase has no known stem polarity; test both symbolic possibilities without selecting one.',channel:'Name source',sound:'Sound',meaning:'Meaning',occurrence:'Name position',axis:'Direction',axes:['Temperature','Moisture','Structural strength'],profiles:['Ordered roots','Principal emphasis','Compact secondary roots'],add:'Add condition',remove:'Remove',clear:'Clear',compare:'Compare',waiting:'Calculating…',stale:'Apply the edited birth or name details first.',unavailable:'Checked evidence is unavailable.',all:'Chart and weight combinations',supported:'All alternatives support',excluded:'All alternatives excluded',unresolved:'Unresolved or mixed',profile:'Strength weights',chart:'Inspect a chart',choose:'Choose',details:'Selected chart and weights',hypotheses:'Symbolic stem alternatives',declared:'Declared phase',experimental:'Alternative phases',neutral:'No consonant onset',unknown:'Unconfirmed phase',states:{supports:'Tested direction supported',opposes:'Opposite direction',neutral:'No improvement','not-directional':'Middle strength band',withheld:'Unconfirmed'},note:'These are symbolic comparisons, not actual stems, probabilities, or predictions. Each occurrence retains one shared hypothesis for all its selected directions.'},
 ko:{minuteEnable:"입력한 시각의 명식 후보 비교",minuteIntro:"입력 시각 1분 동안 가능한 명식을 비교합니다. 출생 초는 추정하지 않습니다.",minuteWeight:"시간 구간을 살펴볼 강약 가중치를 하나 선택하세요.",minuteTotal:"성립 누적 시간",minuteLongest:"최장 연속 성립 시간",minuteExcluded:"불성립 시간",minuteUnresolved:"판단 보류 시간",minuteIndividual:"개별 조건",minuteIntervals:"선택한 명식의 가능 구간",minuteOrigin:"입력 시각의 0초를 기준으로 표시하며 끝 시각은 포함하지 않습니다.",minuteNote:"시간 구간은 확률이나 사건 예측이 아닙니다. 이름의 오행과 음양은 가설로 비교합니다.",title:'이름 오행과 조후·강약 비교 (베타)',intro:'이름의 발음이나 선택한 뜻을 원국의 조후·강약과 대조합니다. 이름 오행의 음양은 정해져 있지 않으므로 두 천간을 가정해 비교합니다.',channel:'이름의 요소',sound:'발음',meaning:'뜻',occurrence:'이름의 위치',axis:'판단 기준',axes:['한난','조습','강약'],profiles:['지장간 순차 가중','본기 중심','여기·중기 완화'],add:'조건 추가',remove:'삭제',clear:'초기화',compare:'비교',waiting:'계산 중…',stale:'수정한 출생 정보나 이름을 먼저 반영하세요.',unavailable:'필요한 계산 근거를 확인할 수 없습니다.',all:'원국과 가중치 조합',supported:'모든 가정에서 보완',excluded:'모든 가정에서 불성립',unresolved:'판단 보류 또는 가정별 차이',profile:'강약 가중치',chart:'원국별 근거',choose:'선택하세요',details:'선택한 원국·가중치',hypotheses:'가정한 천간별 비교',declared:'확인된 오행',experimental:'가능한 오행 가설',neutral:'첫 자음 없음',unknown:'오행 미확정',states:{supports:'가정상 보완 방향',opposes:'가정상 반대 방향',neutral:'개선 없음','not-directional':'중간 강약 구간',withheld:'확인 보류'},note:'가정한 명리 규칙의 비교이며 실제 천간이나 확률, 사건 예측이 아닙니다. 같은 위치의 여러 조건은 하나의 오행·음양 가정에서 비교합니다.'},
 ja:{minuteEnable:"入力時刻の候補命式を比較",minuteIntro:"入力時刻の1分間に成立し得る命式を比較します。出生秒は推定しません。",minuteWeight:"時間区間を確認する強弱の重みを一つ選択してください。",minuteTotal:"成立した累積時間",minuteLongest:"最長の連続成立時間",minuteExcluded:"不成立時間",minuteUnresolved:"判定保留時間",minuteIndividual:"個別条件",minuteIntervals:"選んだ命式の候補区間",minuteOrigin:"入力時刻の0秒を基準に表示します。区間の終了時刻は含みません。",minuteNote:"時間区間は確率や出来事の予測ではありません。名前の五行と陰陽は仮説として比較します。",title:'名前の五行と調候・強弱（ベータ版）',intro:'名前の音や選んだ意味を命式の調候・強弱と照合します。名前の五行には陰陽が定まっていないため、二つの天干を仮定して比較します。',channel:'名前の要素',sound:'音',meaning:'意味',occurrence:'名前の位置',axis:'判断基準',axes:['寒暖','燥湿','強弱'],profiles:['蔵干の順序','本気重視','余気・中気の緩和'],add:'条件を追加',remove:'削除',clear:'クリア',compare:'比較',waiting:'計算中…',stale:'編集した出生情報や名前を先に反映してください。',unavailable:'必要な計算根拠を確認できません。',all:'命式と重みの組合せ',supported:'全仮定で補完',excluded:'全仮定で不成立',unresolved:'判断保留または仮定別の差',profile:'強弱の重み',chart:'命式別の根拠',choose:'選択',details:'選択した命式・重み',hypotheses:'仮定した天干別の比較',declared:'確認した五行',experimental:'五行の仮説',neutral:'語頭子音なし',unknown:'五行未確定',states:{supports:'仮定上の補完方向',opposes:'仮定上の反対方向',neutral:'改善なし','not-directional':'強弱の中間域',withheld:'確認保留'},note:'命理の規則に基づく仮定の比較であり、実際の天干や確率、出来事の予測ではありません。同じ位置の複数条件は一つの五行・陰陽の仮定で比較します。'}
};
const E=(tag,c)=>{const e=document.createElement(tag);if(c)e.className=c;return e;};
const keys=q=>[q.channel,q.occurrence,q.axis].join('/');
const symbols='Gap Eul Byeong Jeong Mu Gi Gyeong Sin Im Gye'.split(' '),stemLabel=(s,l)=>l==='en'?s:(l==='ko'?'갑을병정무기경신임계':'甲乙丙丁戊己庚辛壬癸')[symbols.indexOf(s)];
export function renderNamingDirectionPanel({birth,parts,isCurrent,localText,phaseLabel,pillarLabel}){
 const pane=E('details','tg-trace naming-direction');pane.dataset.namingDirection='';
 const t=(tag,k,cls)=>localText(tag,l=>copy[l][k],cls),text=(tag,fn,cls)=>localText(tag,l=>fn(copy[l],l),cls);
 const field=n=>{const s=E('select');s.dataset.namingDirectionField=n;return s;};
 const fill=(s,values,caption)=>{s.replaceChildren();for(const v of values){const o=text('option',(c,l)=>caption(v,c,l));o.value=String(v);s.append(o);}};
 const label=(k,s)=>{const x=E('label');x.append(t('span',k),s);return x;},channel=field('channel'),occurrence=field('occurrence'),axis=field('axis');
 fill(channel,channels,(v,c)=>c[v]);fill(axis,axes,(v,c)=>c.axes[axes.indexOf(v)]);
 const grid=E('div','naming-direction-fields'),saved=E('ol','naming-direction-saved'),actions=E('div','naming-direction-actions'),status=E('p','marker-lens'),answer=E('div');status.setAttribute('role','status');answer.dataset.namingDirectionResult='';
 const btn=n=>{const b=t('button',n);b.type='button';b.dataset.namingDirectionAction=n;return b;},add=btn('add'),clear=btn('clear'),compare=btn('compare');
 grid.append(label('channel',channel),label('occurrence',occurrence),label('axis',axis));actions.append(add,clear,compare);pane.append(t('summary','title'),t('p','intro','marker-lens'),grid,saved,actions,status,answer,t('p','note','marker-lens'));
 pane.insertBefore(renderNamingMediationPanel({birth,parts,isCurrent,localText,phaseLabel,pillarLabel}),pane.lastElementChild);
 pane.insertBefore(renderPatternNamingPanel({birth,parts,isCurrent,localText,phaseLabel,pillarLabel}),pane.lastElementChild);
 let model=null,minuteMode=false,roster=null,busy=false,seq=0,conditions=[],result=null,signature='',profile='';
 const getQ=()=>({channel:channel.value,occurrence:Number(occurrence.value),axis:axis.value});
 const name=(q,c,l)=>{const o=roster[q.channel][q.occurrence];return c[q.channel]+' '+(q.occurrence+1)+(o.symbol?' · '+o.symbol:'')+' · '+c.axes[axes.indexOf(q.axis)];};
 const source=(o,c,l)=>{const st={declared:'declared','experimental-alternative':'experimental',neutral:'neutral',unresolved:'unknown'}[o.status];return '#'+(o.index+1)+(o.symbol?' · '+o.symbol:'')+' · '+(o.options.length?o.options.map(x=>phaseLabel(x,l)).join(' / '):c[st]);};
 const sync=()=>{const q=getQ(),enabled=!!roster?.[q.channel]?.[q.occurrence];channel.disabled=axis.disabled=busy||!model;occurrence.disabled=busy||!enabled;add.disabled=busy||!enabled||conditions.length>=6||conditions.some(x=>keys(x)===keys(q));clear.disabled=busy||!conditions.length;compare.disabled=busy||!conditions.length;for(const b of saved.querySelectorAll('button'))b.disabled=busy;};
 const wipe=()=>{result=null;signature=profile='';answer.replaceChildren();delete answer.dataset.summary;delete answer.dataset.minuteMode;delete answer.dataset.minuteTotals;};
 function refresh(){fill(occurrence,(roster?.[channel.value]??[]).map(x=>x.index),(v,c,l)=>source(roster[channel.value][v],c,l));sync();}
 function save(){saved.replaceChildren();conditions.forEach((q,i)=>{const li=E('li'),num=E('span'),rm=btn('remove');num.textContent=String(i+1);rm.addEventListener('click',()=>{if(busy)return;conditions.splice(i,1);wipe();save();add.focus();});li.append(num,text('span',(c,l)=>name(q,c,l)),rm);saved.append(li);});sync();}
 function drawEvidence(row){
  answer.append(t('h5','details'),text('p',(c,l)=>signature.split('|').reverse().map(v=>pillarLabel(v,l)).join(' · ')));
  for(const e of row.evidence){const section=E('section','naming-direction-evidence');section.dataset.namingDirectionOccurrence=e.channel+'/'+e.occurrence;section.dataset.state=e.status;
   const o=roster[e.channel][e.occurrence];section.append(text('h6',(c,l)=>source(o,c,l)+' · '+c[e.status]));if(e.options.length){
    section.append(t('p','hypotheses','marker-lens'));for(const x of e.options){const item=E('div','naming-direction-option');item.dataset.phase=x.phase;item.dataset.hypotheticalStem=x.hypotheticalStem;item.dataset.state=x.status;item.append(text('strong',(c,l)=>phaseLabel(x.phase,l)+' · '+stemLabel(x.hypotheticalStem,l)));
     const dl=E('dl','naming-direction-metrics');for(const d of x.directions)dl.append(text('dt',c=>c.axes[axes.indexOf(d.axis)]),text('dd',c=>c.states[d.state]));item.append(dl);section.append(item);}
   }answer.append(section);
  }
 }
 const seconds=(n,l)=>String(n/1000)+(l==='ko'?'초':l==='ja'?'秒':' s');
 function drawMinute(){
  answer.dataset.minuteMode='true';
  if(result?.status!=='checked-recorded-minute-naming-direction'){answer.append(t('p','unavailable','marker-lens'));return;}
  answer.append(t('p','minuteIntro','marker-lens'));
  const sigs=[...new Set(result.coverage.profiles[0].runs.flatMap(r=>r.signatures))],s=field('chart'),p=field('profile');
  fill(s,['',...sigs],(v,c,l)=>v?'#'+(sigs.indexOf(v)+1)+' · '+pillarLabel(v.split('|').at(-1),l):c.choose);
  fill(p,['',...profiles],(v,c)=>v?c.profiles[profiles.indexOf(v)]:c.choose);s.value=signature;p.value=profile;s.disabled=!profile;
  for(const [x,key] of [[s,'chart'],[p,'profile']])x.addEventListener('change',()=>{if(key==='chart')signature=x.value;else{profile=x.value;signature='';}draw();answer.querySelector('[data-naming-direction-field='+key+']')?.focus();});
  const filter=E('div','naming-direction-fields');filter.append(label('profile',p),label('chart',s));answer.append(filter);
  if(!profile){answer.append(t('p','minuteWeight','marker-lens'));return;}
  const selected=result.coverage.profiles.find(x=>x.profile===profile);answer.dataset.minuteTotals=JSON.stringify(selected.totals);
  const cts=Object.fromEntries(['supported','excluded','unresolved'].map(st=>[st,new Set(selected.runs.filter(x=>x.state===st).flatMap(x=>x.signatures)).size]));
  answer.dataset.summary=JSON.stringify(cts);
  const dl=E('dl','naming-direction-metrics');for(const [k,n] of [['minuteTotal',selected.totals.supported],['minuteLongest',selected.longest.supported],['minuteExcluded',selected.totals.excluded],['minuteUnresolved',selected.totals.unresolved]])dl.append(t('dt',k),text('dd',(c,l)=>seconds(n,l)));answer.append(dl);
  if(result.individual.length>1){const each=E('section','naming-direction-minute-individual');each.append(t('h5','minuteIndividual'));const list=E('div','naming-direction-minute-conditions');for(const v of result.individual){const p=v.coverage.profiles.find(x=>x.profile===profile),row=E('section');row.dataset.namingDirectionMinuteCondition='';row.dataset.totals=JSON.stringify(p.totals);row.append(text('h6',(c,l)=>name(v.condition,c,l)));const dl=E('dl','naming-direction-metrics');for(const [k,n] of [['minuteTotal',p.totals.supported],['minuteExcluded',p.totals.excluded],['minuteUnresolved',p.totals.unresolved]])dl.append(t('dt',k),text('dd',(c,l)=>seconds(n,l)));row.append(dl);list.append(row);}each.append(list);answer.append(each);}
  if(signature){const st=selected.runs.find(x=>x.signatures.includes(signature))?.state,row=readRecordedMinuteNamingDirectionCell(result,{signature,profile,state:st});if(row.status==='checked-recorded-minute-naming-direction-cell'){
   const detail=E('section','naming-direction-evidence');detail.dataset.namingDirectionMinuteIntervals='';detail.append(t('h5','minuteIntervals'),text('p',c=>c[row.state]),t('p','minuteOrigin','marker-lens'));
   const start=Date.parse(result.coverage.startUtc),ranges=row.intervals.map(x=>[Date.parse(x.startUtc)-start,Date.parse(x.endExclusiveUtc)-start]),ul=E('ul');ul.dataset.namingDirectionMinuteRanges=JSON.stringify(ranges);
   for(const [lo,hi] of ranges)ul.append(text('li',(c,l)=>seconds(lo,l)+' – '+seconds(hi,l)));detail.append(ul);answer.append(detail);drawEvidence(row);
  }}
  answer.append(t('p','minuteNote','marker-lens'));
 }
 function initialize(next){model=next;roster=model.occurrences();if(!roster.sound.length)channel.value='meaning';refresh();}
 function offerMinute(){
  const domain=natalRecordedMinuteDomainFor(birth);if(domain.status!=='checked-recorded-minute-domain'||domain.rows.length<2)return;
  const enable=btn('minuteEnable');enable.addEventListener('click',()=>run(()=>{const next=prepareRecordedMinuteNamingDirection(birth,parts);if(next.status!=='prepared-recorded-minute-naming-direction'){status.append(t('span','unavailable'));return;}minuteMode=true;initialize(next);status.append(t('span','minuteIntro'));}));status.append(enable);
 }
 function draw(){
  answer.replaceChildren();delete answer.dataset.summary;delete answer.dataset.minuteMode;delete answer.dataset.minuteTotals;if(!isCurrent()){answer.append(t('p','stale','marker-lens'));return;}if(minuteMode){drawMinute();return;}if(result?.status!=='compared-naming-direction-matrix'){answer.append(t('p','unavailable','marker-lens'));return;}
  answer.dataset.summary=JSON.stringify(result.summary);
  const dl=E('dl','naming-direction-metrics');for(const [k,n] of [['all',result.cellCount],...Object.entries(result.summary)])dl.append(t('dt',k),text('dd',()=>String(n)));answer.append(dl);
  const sigs=[...new Set(result.rows.map(r=>r.signature))],s=field('chart'),p=field('profile');fill(s,['',...sigs],(v,c,l)=>v?'#'+(sigs.indexOf(v)+1)+' · '+pillarLabel(v.split('|').at(-1),l):c.choose);fill(p,['',...profiles],(v,c)=>v?c.profiles[profiles.indexOf(v)]:c.choose);s.value=signature;p.value=profile;
  for(const [x,key] of [[s,'chart'],[p,'profile']])x.addEventListener('change',()=>{if(key==='chart')signature=x.value;else profile=x.value;draw();answer.querySelector('[data-naming-direction-field='+key+']')?.focus();});
  const filter=E('div','naming-direction-fields');filter.append(label('chart',s),label('profile',p));answer.append(filter);
  const row=result.rows.find(r=>r.signature===signature&&r.profile===profile);if(!row)return;
  drawEvidence(row);
 }
 function run(fn){const token=++seq;busy=true;status.replaceChildren(t('span','waiting'));sync();setTimeout(()=>{if(token!==seq||!pane.isConnected)return;busy=false;status.replaceChildren();if(!isCurrent()){status.append(t('span','stale'));sync();return;}try{fn();}catch{status.append(t('span','unavailable'));}sync();},0);}
 pane.addEventListener('toggle',()=>{if(!pane.open||model||busy)return;run(()=>{const next=prepare(birth,parts);if(next.status!=='prepared-naming-direction-matrix'){model=null;status.append(t('span','unavailable'));offerMinute();return;}initialize(next);});});
 channel.addEventListener('change',refresh);for(const f of [occurrence,axis])f.addEventListener('change',sync);
 add.addEventListener('click',()=>{if(add.disabled)return;conditions.push(getQ());wipe();save();});clear.addEventListener('click',()=>{conditions=[];wipe();save();});compare.addEventListener('click',()=>{if(compare.disabled)return;wipe();run(()=>{result=model.query(conditions);draw();});});
 sync();return pane;
}
