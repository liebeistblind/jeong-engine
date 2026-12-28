import {chart,ZONES,compareSharedPositions,compareParallelPositions,compareDayBoundaryPolicies,compareChartsAtObservation,compareParallelRoots,utcOptions} from './index.mjs';
import {studyClashContext,compareUnknownHourBranches} from './clash-context.mjs';
import {CLASH_PRESETS,readClashPresetSearch,encodeClashPresetSearch} from './clash-context-presets.mjs';
import {CLASH_LENS_LABELS,readClashLens,reflectionForClash} from './clash-context-lenses.mjs';
const names={
 'repeat-and-connection-share-an-endpoint':'Repeat and connection meet at one position',
 'repeat-and-connection-sit-on-separate-endpoints':'Repeat and connection meet different positions',
 'same-branch-pair-repeats-without-a-detected-connection':'Repeat without a detected connection',
 'clash-and-connection-coexist':'Connection without a repeated clash',
 'no-clash-in-focus-pair':'No Six Clash for the selected pair',
 'focus-position-unknown':'A selected position is unknown',
 'natal-chart-unresolved':'The natal chart is unresolved',
 'no-repeat-or-connection-detected-in-this-profile':'A localized Six Clash',
 'unknown-position-can-change-context':'Interpretation withheld: unknown birth hour',
};
const el=(tag,text)=>{const x=document.createElement(tag);x.textContent=text||'';return x;};
const readChart=item=>{
 try{return {value:chart({zone:'Asia/Seoul',...item})};}
 catch(error){return {error};}
};
const panel=(item,num,{value:c,error})=>{
 const a=el('article');a.className='study-card';
 const header=el('div');header.className='study-card-head';
 const heading=el('h2',num+' · '+item.name);
 const edit=el('button',(customCharts[num]?'Edit Chart ':'Enter Chart ')+num);
 edit.type='button';edit.className='study-chart-edit';
 edit.setAttribute('aria-controls','custom-chart-panel');
 edit.addEventListener('click',()=>openChartEditor(num,'birthDate'));
 header.append(heading,edit);a.append(header);
 if(customCharts[num]&&!error){
  const source=el('details');source.className='study-outside study-birth-source';
  source.append(el('summary','Show the birth input used for Chart '+num));
  const data=el('dl');
  data.append(el('dt','Gregorian date'),el('dd',item.birthDate),
   el('dt','Birth time'),el('dd',item.birthTime||'Unknown (not entered)'),
   el('dt','Birth time zone'),el('dd',item.zone),
   el('dt','Day boundary'),el('dd',item.dayRule==='late-rat'?'23:00':'Midnight'));
  if(item.birthTime&&item.fold&&utcOptions(item.birthDate,item.birthTime,item.zone).length>1){
   data.append(el('dt','Repeated time'),el('dd',item.fold==='earlier'?'Earlier occurrence':'Later occurrence'));
  }
  source.append(data,el('small','Shows the submitted input, not edits waiting in the form. This stays in the current tab.'));
  a.append(source);
 }
 if(error){
  const status=el('p',error.message||'Check the birth date and time.');status.setAttribute('role','alert');
  a.append(el('h3','Birth input needs attention'),status);
  return a;
 }
 const selected=document.querySelector('#focus').value.split(':');
 const result=studyClashContext(c.pillars,...selected);
 if(c.pillars)a.append(el('p',c.zone+' · '+Object.entries(c.pillars).map(([pos,p])=>pos+': '+(p?.branch??'unknown')).join(' / ')));
 else a.append(el('p',c.zone+' · More than one set of natal pillars is possible.'));
 const focus=result.evidence.fixedClash[0];
 a.append(el('h3',names[result.reason]??result.reason));
 if(focus)a.append(el('p','Fixed observation: '+focus.positions.map((p,k)=>p+' '+focus.signs[k]).join(' ↔ ')+(focus.adjacent?' · Adjacent pillars':' · Non-adjacent pillars')));
 const summary=rows=>rows.length?rows.map(row=>row.label+': '+row.positions.map((p,k)=>p+' '+row.signs[k]).join(' / ')).join('; '):'None in the known positions';
 for(const row of result.evidence.byEndpoint){
  a.append(el('h4',row.position+' position'));
  const d=el('dl');
  d.append(el('dt','Repeat'),el('dd',summary(row.repeats)),el('dt','Coexisting connection'),el('dd',summary(row.connections)));
  if(row.other.length)d.append(el('dt','Other observed relationships'),el('dd',summary(row.other)));
  a.append(d);
 }
 if(result.evidence.outsideFocus.length){
  const context=el('details');context.className='study-outside';
  context.append(el('summary','Observed outside the focus pair'),el('p','These branch relations do not share either selected position and are not used to choose the question.'));
  const list=el('ul');
  for(const item of result.evidence.outsideFocus)list.append(el('li',summary([item])));
  context.append(list);a.append(context);
 }
 const reflection=reflectionForClash(result,document.querySelector('#lens').value);
 if(reflection){
  a.append(el('h4','Question to explore'),el('p',reflection.text));
 }
 else if(result.status==='withheld')a.append(el('p','Known structure remains visible where available. Missing information can change the interpretation, so no reflection question is selected.'));
 if(result.reason==='unknown-position-can-change-context'){
  const alternatives=compareUnknownHourBranches(c.pillars,...selected);
  if(alternatives){
   const possibilities=el('details');possibilities.className='study-outside';
   possibilities.append(el('summary','What a missing hour could change'),
    el('p','The twelve hour branches below are hypothetical choices with the known pillars held fixed. They are not estimated times, odds, or a basis for selecting a question.'));
   const rows=el('dl');
   for(const group of alternatives.groups){
    rows.append(el('dt',names[group.reason]??group.reason),el('dd',group.branches.join(' / ')));
   }
   possibilities.append(rows);a.append(possibilities);
  }
 }
 a.append(el('small','Rule profile: '+result.profile));
 return a;
};
// Keep full preset names in result headings; compact only the selector labels.
const compactPresetSelectLabels=Object.freeze({"gap-in-month":"17 Feb 1994 · 10:10 (roots)","gap-sa-month":"28 May 1994 · 10:10 (roots)","same-endpoint":"24 Mar 1994 · 18:10","split-endpoints":"12 Mar 1994 · 06:10","connection-only":"24 Mar 1994 · 12:10","unknown-hour":"24 Mar 1994 · time unknown","repeat-only":"10 Mar 1992 · 06:10","separate-harmony":"15 Feb 1994 · 06:10"});
const first=document.querySelector('#first'),second=document.querySelector('#second');
for(const sel of [first,second])for(const [id,item] of Object.entries(CLASH_PRESETS)){
 const option=el('option',compactPresetSelectLabels[id]??item.name);option.value=id;sel.append(option);
}
const shared=readClashPresetSearch(location.search), focus=document.querySelector('#focus');
first.value=shared.a;second.value=shared.b;focus.value=shared.focus;
const lens=document.querySelector('#lens');
for(const [id,label] of Object.entries(CLASH_LENS_LABELS)){const option=el('option',label);option.value=id;lens.append(option);}
lens.value=readClashLens(location.search);
const shareLink=document.querySelector('#study-share'), shareNote=document.querySelector('#study-share-note');
const customCharts={A:null,B:null},customDrafts={A:null,B:null};
const customForm=document.querySelector('#custom-chart');
const customTarget=customForm.elements.namedItem('target');
const birthFold=customForm.elements.fold;
const birthFoldControl=document.querySelector('#birth-fold-control');
let birthClockKey=null;
function updateBirthFold(restoring=false){
 const {birthDate,birthTime,zone}=Object.fromEntries(new FormData(customForm));
 const key=[birthDate,birthTime,zone].join('|');
 if(!restoring&&key!==birthClockKey)birthFold.value='';
 birthClockKey=key;
 const repeated=renderFoldOptions(birthDate,birthTime,zone,birthFold);
 birthFoldControl.hidden=!repeated;
 birthFold.disabled=!repeated;
 if(!repeated)birthFold.value='';
}
const workedLink=document.querySelector('#load-two-chart-example'),workedNote=document.querySelector('#example-open-note');
function updateWorkedLink(){
 const protect=Boolean(customCharts.A||customCharts.B||customDrafts.A||customDrafts.B);
 if(protect)workedLink.target='_blank';else workedLink.removeAttribute('target');
 workedNote.textContent=protect?'Opens a separate tab and keeps your inputs here.':'';
 return protect;
}
const customError=document.querySelector('#custom-chart-error');
function clearCustomError(){customError.hidden=true;customError.textContent='';}
const customSubmit=customForm.querySelector('button[type="submit"]');
const customClear=document.querySelector('#custom-clear'),customState=document.querySelector('#custom-chart-state');
const customActions=document.querySelector('#chart-comparison-actions');
const reviewPositions=document.querySelector('#review-chart-positions');
let lastChangedChart=null;
let observationReturn=null;
const observationReturnActions=document.querySelector('#observation-return-actions');
const observationReturnButton=document.querySelector('#return-to-observation');
function syncCustomStatus(){
 const side=customTarget.value;
 customClear.hidden=!customCharts[side];
 customClear.textContent='Use selected Chart '+side+' example';
 const summary=['A','B'].map(letter=>'Chart '+letter+': '+(customCharts[letter]?'custom input':'example')
  +(customDrafts[letter]?' (draft not applied)':'')).join(' · ');
 customState.textContent=lastChangedChart?'Chart '+lastChangedChart+' updated. '+summary:summary;
 customActions.hidden=!customCharts.A&&!customCharts.B;
 observationReturnActions.hidden=observationReturn?.side!==side;
}
function syncCustomForm(){
 clearCustomError();
 const side=customTarget.value, saved=customDrafts[side]??customCharts[side];
 const defaults={birthDate:'',birthTime:'',zone:'Asia/Seoul',dayRule:'midnight',fold:''};
 for(const [key,value] of Object.entries(defaults))customForm.elements.namedItem(key).value=saved?.[key]??value;
 updateBirthFold(true);
 customSubmit.textContent='Compare as Chart '+side;
 updateWorkedLink();
 syncCustomStatus();
}
function openChartEditor(side,field,period=null){
 observationReturn=period?{side,period}:null;
 lastChangedChart=null;
 customTarget.value=side;
 syncCustomForm();
 const editor=document.querySelector('#custom-chart-panel');
 editor.open=true;
 customForm.elements[field].focus({preventScroll:true});
 editor.scrollIntoView({block:'start'});
}
const zones=document.querySelector('#zones');
for(const zone of ZONES){const option=el('option',zone);option.value=zone;zones.append(option);}
const pairA=document.querySelector('#shared-position-a'),pairB=document.querySelector('#shared-position-b');
const pairResult=document.querySelector('#shared-position-result');
const parallelLab=document.querySelector('#parallel-position-lab');
const parallelResult=document.querySelector('#parallel-position-result');
const boundaryLab=document.querySelector('#boundary-policy-lab');
const boundaryTarget=document.querySelector('#boundary-target');
const boundaryResult=document.querySelector('#boundary-policy-result');
const boundaryChangesOnly=document.querySelector('#boundary-changes-only');
const boundaryFilterStatus=document.querySelector('#boundary-filter-status');
let savedA,savedB;
function renderSelectedPair(){
 pairResult.replaceChildren();
 if(!savedA?.value||!savedB?.value){
  pairResult.append(el('p','Resolve the chart input before comparing the two positions.'));
  return;
 }
 const pair=compareSharedPositions(savedA.value,pairA.value,savedB.value,pairB.value);
 renderPairEvidence(pair,pairResult);
}
function ruleReference(rule){
 const link=el('a',rule.label);
 link.href='natal-interactions.html#'+rule.id;
 link.target='_blank';
 link.rel='noopener noreferrer';
 link.setAttribute('aria-label',rule.label+' rule table (opens in a new tab)');
 return link;
}
function renderPairEvidence(pair,container){
 const rec=p=>{
  if(p.status==='confirmed-across-candidates')return p.pillar.pillar+' (same in every candidate)';
  if(p.pillar)return p.pillar.pillar;
  if(p.status==='ambiguous')return 'Candidates disagree'+(p.alternatives.length?' ('+p.alternatives.join(' or ')+')':'');
  return 'Unknown';
 };
 container.append(el('p','A '+pair.left.position+': '+rec(pair.left)+' · B '+pair.right.position+': '+rec(pair.right)));
 if(pair.status==='withheld'){
  container.append(el('p','Comparison withheld: a selected position is not known.'));
 }else if(pair.status==='no-supported-match'){
  container.append(el('p','No supported pair match at these positions.'));
 }else{
  const rows=el('dl');
  for(const [title,items] of [['Structural matches',pair.structural],['Symbolic markers',pair.symbolic]]){
   const ruleList=el('dd');
   if(!items.length)ruleList.textContent='None';
   for(const [index,rule] of items.entries()){
    if(index)ruleList.append('; ');
    ruleList.append(ruleReference(rule),' ('+rule.leftSign+' / '+rule.rightSign+')');
   }
   rows.append(el('dt',title),ruleList);
  }
  container.append(rows);
 }
}
function renderParallel(){
 if(!parallelLab.open)return;
 parallelResult.replaceChildren();
 if(!savedA?.value||!savedB?.value){
  parallelResult.append(el('p','Resolve the chart input before comparing positions.'));
  return;
 }
 for(const [position,pair] of Object.entries(compareParallelPositions(savedA.value,savedB.value))){
  const card=el('article');card.className='study-card '+position;
  card.append(el('h3',position[0].toUpperCase()+position.slice(1)+' in both charts'));
  renderPairEvidence(pair,card);parallelResult.append(card);
 }
}
const rootLab=document.querySelector('#root-position-lab');
const rootResult=document.querySelector('#root-position-result');
function renderParallelRoots(){
 if(!rootLab.open)return;
 rootResult.replaceChildren();
 if(!savedA?.value||!savedB?.value){
  rootResult.append(el('p','Resolve the chart input before comparing roots.'));
  return;
 }
 const result=compareParallelRoots(savedA.value,savedB.value);
 const title=position=>position[0].toUpperCase()+position.slice(1);
 rootResult.append(el('p','Day Stem anchors: A '+(result.anchors.a?.stem??'unresolved')+' · B '+(result.anchors.b?.stem??'unresolved')));
 const countText=counts=>Object.entries(counts).map(([phase,n])=>phase+' '+n).join(', ');
 if(result.counts.status==='withheld'){
  rootResult.append(el('p','Visible count comparison withheld until both charts have eight visible signs.'));
 }else{
  rootResult.append(el('p','Visible phase counts: '+result.counts.status+'.'));
  rootResult.append(el('p','A: '+countText(result.counts.a)+' · B: '+countText(result.counts.b)));
 }
 const describe=rows=>rows.length?rows.map(row=>row.stem+' ('+row.role+'; '+
  (row.relation==='same-stem'?'same stem':'same phase, other polarity')+')').join('; '):'None in the supplied roster';
 const grid=el('div');grid.className='study-grid';
 for(const [position,row] of Object.entries(result.rows)){
  const card=el('article');card.className='study-card '+position;
  card.append(el('h3',title(position)+' in both charts'));
  for(const [prefix,side] of [['A',row.left],['B',row.right]]){
   const branch=side.branch??'branch unsettled';
   const line=side.matches===null?(side.status==='anchor-unresolved'?'day stem unsettled':
    side.status==='ambiguous'?'candidates disagree on the branch':'not enough birth information'):describe(side.matches);
   card.append(el('p',prefix+' · '+branch+': '+line+'.'));
  }
  if(position==='month'){
   for(const [side,view] of [['A',result.monthContexts.a],['B',result.monthContexts.b]]){
    const line=el('p',side+' Month principal: ');line.dataset.monthPrincipalSide=side;
    if(!view?.principal)line.append('withheld because the Month branch is not settled.');
    else {
     line.append(view.principal.stem+' in '+view.branch+'. ');
     if(view.principalRole){
      const link=el('a',view.principalRole.label);
      link.href='ten-gods.html#'+view.principalRole.id;line.append(link);
     }else line.append('The Day Stem is not settled, so no role is assigned.');
    }
    card.append(line);
   }
   card.append(el('p','Principal roles compare each Month stem with its own Day Stem. Root matches are shown separately above.'));
  }
  if(row.status==='withheld'){
   card.append(el('p','Comparison withheld. The known side remains visible.'));
  }else{
   const findings=el('dl');
   findings.append(el('dt','Same stem, slot and relation'),el('dd',describe(row.shared)),
    el('dt','Only in A'),el('dd',describe(row.onlyA)),el('dt','Only in B'),el('dd',describe(row.onlyB)));
   card.append(findings);
  }
  grid.append(card);
 }
 rootResult.append(grid);
}
rootLab.addEventListener('toggle',renderParallelRoots);
function renderDayBoundary(){
 if(!boundaryLab.open)return;
 boundaryResult.replaceChildren();
 boundaryFilterStatus.textContent='';
 if(!savedA?.value||!savedB?.value){
  boundaryResult.append(el('p','Resolve the chart input before comparing day boundaries.'));
  return;
 }
 const records=[customCharts.A??CLASH_PRESETS[first.value],customCharts.B??CLASH_PRESETS[second.value]];
 const {rows}=compareDayBoundaryPolicies(...records,boundaryTarget.value);
 const boundaryReport={midnight:'Midnight',lateRat:'23:00'};
 const show=p=>p.pillar?.pillar??(p.alternatives?.join(' or ')||'Unknown');
 const evidence=items=>items.map(r=>r.label+' ('+r.leftSign+' / '+r.rightSign+')').join('; ')||'None';
 const all=Object.entries(rows);
 const visible=boundaryChangesOnly.checked?all.filter(([,row])=>row.status!=='unchanged'):all;
 boundaryFilterStatus.textContent=visible.length
  ? 'Showing '+visible.length+' of '+all.length+' positions.'
  : 'No positions changed or remain unresolved under these two boundaries.';
 for(const [position,row] of visible){
  const card=el('article');card.className='study-card '+position;
  card.append(el('h3',position[0].toUpperCase()+position.slice(1)+' under both boundaries'));
  for(const [key,label] of Object.entries(boundaryReport)){
   const pair=row[key];
   card.append(el('p',label+' · A '+show(pair.left)+' / B '+show(pair.right)));
  }
  if(row.status==='withheld')card.append(el('p','Evidence change withheld: at least one boundary does not give two settled positions.'));
  else if(row.status==='unchanged')card.append(el('p','No change to this pair.'));
  else if(!row.midnightOnly.length&&!row.lateRatOnly.length)card.append(el('p','Signs changed, but the supported matches did not.'));
  else {
   const groups=el('dl');
   for(const [label,items] of [['At both boundaries',row.retained],['Midnight only',row.midnightOnly],['23:00 only',row.lateRatOnly]]){
    groups.append(el('dt',label));
    const content=el('dd');
    content.append(el('p','Structural: '+evidence(items.filter(r=>row.midnight.structural.includes(r)||row.lateRat.structural.includes(r)))),
     el('p','Symbolic: '+evidence(items.filter(r=>row.midnight.symbolic.includes(r)||row.lateRat.symbolic.includes(r)))));
    groups.append(content);
   }
   card.append(groups);
  }
  boundaryResult.append(card);
 }
}
const observationLab=document.querySelector('#shared-observation-lab');
const observationForm=document.querySelector('#timing-shared-form');
const observationContext=document.querySelector('#shared-observation-context');
const observationScope=document.querySelector('#observation-scope');
const observationScopeControl=document.querySelector('#observation-scope-control');
const observationError=document.querySelector('#shared-observation-error');
const observationResult=document.querySelector('#shared-observation-result');
for(const zone of ZONES){
 const option=el('option',zone);option.value=zone;observationForm.elements.zone.append(option);
}
let currentObservation=null;
const useRecords=()=>[customCharts.A??CLASH_PRESETS[first.value],customCharts.B??CLASH_PRESETS[second.value]];
const observationLabels={seun:'Seun · solar year',wolun:'Wolun · solar month',ilun:'Ilun · day'};
const observationComparisonOpen=new Set();
const observationDifferencesOnly=new Set();
const observationReasons={unknown:'position unknown',withheld:'candidates disagree'};
function observedCandidateBoundary(mark){
 const civil=new Intl.DateTimeFormat('en-GB',{timeZone:mark.zone,dateStyle:'medium',timeStyle:'medium'}).format(new Date(mark.atUtc));
 const node=el('small');node.className='birth-candidate-boundary';
 const value=el('time',civil);value.dateTime=mark.atUtc;
 node.append('Birth-zone boundary: '+mark.label+' · ',value,' ('+mark.zone+')');
 return node;
}
function observationComparison(period,rows,individual){
 const panel=el('details');panel.className='study-outside observation-evidence-comparison';
 panel.open=observationComparisonOpen.has(period);
 panel.addEventListener('toggle',()=>{
  if(!panel.isConnected)return;
  if(panel.open)observationComparisonOpen.add(period);else observationComparisonOpen.delete(period);
 });
 panel.append(el('summary','Compare evidence by position'),
  el('p','Each row uses the same named natal position. A shared match requires the same rule and both signs. No overall score is calculated.'));
 const only=el('input');only.type='checkbox';only.checked=observationDifferencesOnly.has(period);
 const filter=el('label');filter.className='study-filter comparison-filter';
 filter.append(only,' Show chart-specific or unresolved positions only');
 const status=el('p');status.setAttribute('role','status');status.className='study-note evidence-filter-status';
 const grid=el('div');grid.className='study-grid';
 const cards=[];
 const applyFilter=()=>{
  if(only.checked)observationDifferencesOnly.add(period);else observationDifferencesOnly.delete(period);
  let visible=0;
  for(const [card,hasDifference] of cards){
   card.hidden=only.checked&&!hasDifference;
   if(!card.hidden)visible++;
  }
  status.textContent=visible?'Showing '+visible+' of '+cards.length+' positions.':'No chart-specific or unresolved positions.';
 };
 only.addEventListener('change',applyFilter);
 for(const [position,row] of Object.entries(rows)){
  const card=el('article');card.className='study-card evidence-'+position;
  card.append(el('h4',position[0].toUpperCase()+position.slice(1)));
  if(row.status==='withheld'){
   const reasons=[['A',row.aStatus],['B',row.bStatus]].filter(([,s])=>observationReasons[s])
    .map(([side,status])=>'Chart '+side+': '+observationReasons[status]);
   card.append(el('p','Comparison withheld. '+reasons.join('; ')+'.'));
   for(const [side,status] of [['A',row.aStatus],['B',row.bStatus]]){
    if(!observationReasons[status]||!customCharts[side])continue;
    const change=el('button','Edit Chart '+side+' birth time');
    change.type='button';change.className='study-chart-edit';
    change.setAttribute('aria-controls','custom-chart-panel');
    change.addEventListener('click',()=>openChartEditor(side,'birthTime',period));
    card.append(change);
   }
   for(const side of ['a','b']){
    const labels=individual[side][position].candidates;
    if(labels.length)card.append(el('p','Chart '+side.toUpperCase()+' possible pillars: '+labels.join(' or ')));
    for(const mark of individual[side][position].candidateBoundaries)card.append(observedCandidateBoundary(mark));
   }
  }else if(!row.common.length&&!row.onlyA.length&&!row.onlyB.length){
   card.append(el('p','No supported match in either chart at this position.'));
  }else{
   const groups=el('dl');
   for(const [label,rules] of [['Shared evidence',row.common],['Chart A only',row.onlyA],['Chart B only',row.onlyB]]){
    const list=el('dd');
    if(!rules.length)list.textContent='None';
    for(const [index,rule] of rules.entries()){
     if(index)list.append('; ');
     list.append(ruleReference(rule),' ('+rule.natalSign+' / '+rule.periodSign+')');
    }
    groups.append(el('dt',label),list);
   }
   card.append(groups);
  }
  cards.push([card,row.status==='withheld'||row.onlyA.length>0||row.onlyB.length>0]);
  grid.append(card);
 }
 panel.append(filter,status,grid);applyFilter();return panel;
}
function renderSharedObservation(){
 if(!observationLab.open)return;
 observationResult.replaceChildren();
 observationError.hidden=true;
 observationError.textContent='';
 observationContext.textContent='';
 observationScopeControl.hidden=true;
 if(!currentObservation)return;
 let result;
 try{result=compareChartsAtObservation(...useRecords(),currentObservation);}
 catch(error){
  observationError.textContent=error.message||'Check the birth records or observation clock.';
  observationError.hidden=false;return;
 }
 observationScopeControl.hidden=false;
 const {timing}=result;
 const showTime=new Intl.DateTimeFormat('en-GB',{timeZone:timing.zone,dateStyle:'medium',timeStyle:'short'});
 const localClock=value=>showTime.format(new Date(value));
 observationContext.textContent='Shared observation: '+timing.zone+' · '+timing.observationUtc
  +(timing.timeMode==='local-noon'?' · Local noon (time not entered)':'');
 for(const [name,label] of Object.entries(observationLabels)){
  if(observationScope.value!=='all'&&name!==observationScope.value)continue;
  const layer=el('section');layer.id='shared-observation-'+name;layer.className='study-timing-layer';
  const heading=el('h3',label+' · '+timing[name].pillar.pillar);
  layer.append(heading);
  const period=timing[name];
  if(period.startUtc&&period.endExclusiveUtc){
   const label=el('p');
   label.className='study-note timing-boundary';
   const start=el('time',localClock(period.startUtc));start.dateTime=period.startUtc;
   const end=el('time',localClock(period.endExclusiveUtc));end.dateTime=period.endExclusiveUtc;
   label.append(period.startTerm?'Starts at '+period.startTerm+' · ':'Starts · ',start,
    period.endTerm?' · Ends at '+period.endTerm+' · ':' · Ends · ',end,' (end not included; '+timing.zone+' local time)');
   layer.append(label);
  }else if(name==='ilun'){
   const rule=period.dayRule==='late-rat'?'23:00':'Midnight';
   layer.append(el('p','Day boundary: '+rule+' in '+timing.zone+'.'));
  }
  const grid=el('div');grid.className='study-grid';
  for(const side of ['a','b']){
   const card=el('article');card.className='study-card chart-'+side;
   card.append(el('h4','Chart '+side.toUpperCase()));
   const rows=el('dl');
   for(const [position,row] of Object.entries(result[side].layers[name])){
    const title=el('dt',position[0].toUpperCase()+position.slice(1)+(row.natalPillar?' · '+row.natalPillar.pillar:''));
    const note=el('dd');
    if(row.status==='matched'){
     for(const [index,rule] of row.relations.entries()){
      if(index)note.append('; ');
      note.append(ruleReference(rule),' ('+rule.natalSign+' / '+rule.periodSign+')');
     }
    }else note.append(el('span',row.status==='withheld'?'Withheld: candidates disagree':
     row.status==='unknown'?'Unknown position':'No supported match'));
    if(row.candidates.length)note.append(el('small','Possible pillars: '+row.candidates.join(' or ')));
    for(const mark of row.candidateBoundaries)note.append(observedCandidateBoundary(mark));
    rows.append(title,note);
   }
   card.append(rows);grid.append(card);
  }
  const individual={a:result.a.layers[name],b:result.b.layers[name]};
  layer.append(grid,observationComparison(name,result.comparisons[name],individual));observationResult.append(layer);
 }
}
observationForm.addEventListener('submit',event=>{
 event.preventDefault();
 currentObservation=Object.fromEntries(new FormData(observationForm));
 renderSharedObservation();
});
const observationFold=observationForm.elements.fold;
const foldControl=document.querySelector('#observation-fold-control');
let observationClockKey=null;
function syncObservationOccurrences(){
 const {date,time,zone}=Object.fromEntries(new FormData(observationForm));
 const key=[date,time,zone].join('|');
 if(key!==observationClockKey)observationFold.value='';
 observationClockKey=key;
 const repeated=renderFoldOptions(date,time,zone,observationFold);
 foldControl.hidden=!repeated;
 observationFold.disabled=!repeated;
}
function renderFoldOptions(date,time,zone,fold){
 let instants=[];
 if(date&&time)try{instants=utcOptions(date,time,zone);}catch{}
 if(instants.length<2)return false;
 const formatter=new Intl.DateTimeFormat('en',{timeZone:zone,timeZoneName:'shortOffset'});
 for(const [value,title,instant] of [['earlier','Earlier occurrence',instants[0]],['later','Later occurrence',instants.at(-1)]]){
  const offset=formatter.formatToParts(instant).find(part=>part.type==='timeZoneName')?.value;
  fold.querySelector('[value="'+value+'"]').textContent=title+' ('+offset+')';
 }
 return true;
}
observationForm.addEventListener('input',()=>{
 syncObservationOccurrences();
 if(!currentObservation)return;
 currentObservation=null;
 renderSharedObservation();
 observationContext.textContent='Observation edited. Compare again to see the new evidence.';
});
syncObservationOccurrences();
observationLab.addEventListener('toggle',renderSharedObservation);
observationScope.addEventListener('change',renderSharedObservation);
document.querySelector('#load-shared-clock').addEventListener('click',()=>{
 const example={date:'2024-02-04',time:'17:28',zone:'Asia/Seoul',dayRule:'midnight',fold:''};
 for(const [key,value] of Object.entries(example))observationForm.elements[key].value=value;
 syncObservationOccurrences();
 currentObservation=example;
 observationLab.open=true;
 renderSharedObservation();
 observationLab.querySelector(':scope > summary').focus({preventScroll:true});
 if(location.hash!=='#shared-observation-lab')history.pushState(null,'','#shared-observation-lab');
 observationLab.scrollIntoView({block:'start'});
});
boundaryLab.addEventListener('toggle',renderDayBoundary);
boundaryTarget.addEventListener('change',renderDayBoundary);
boundaryChangesOnly.addEventListener('change',renderDayBoundary);
parallelLab.addEventListener('toggle',renderParallel);
pairA.addEventListener('change',renderSelectedPair);
pairB.addEventListener('change',renderSelectedPair);
function render(){
 const a=customCharts.A??CLASH_PRESETS[first.value], b=customCharts.B??CLASH_PRESETS[second.value];
 savedA=readChart(a);savedB=readChart(b);
 document.querySelector('#result').replaceChildren(panel(a,'A',savedA),panel(b,'B',savedB));
 renderSelectedPair();
 renderParallelRoots();
 renderParallel();
 renderDayBoundary();
 renderSharedObservation();
 updateWorkedLink();
 syncCustomStatus();
 if(customCharts.A||customCharts.B){
  shareLink.hidden=true;shareLink.removeAttribute('href');
  shareNote.textContent='Sharing is available for the example charts only. Custom birth input is not included in any link.';
 }else{
  const query=encodeClashPresetSearch(first.value,second.value,focus.value,lens.value);
  if(query){
   shareLink.href=location.pathname+'?'+query+'#lab';
   shareLink.hidden=false;
  }
  shareNote.textContent='';
 }
}
const pairLab=document.querySelector('#shared-position-lab');
function revealLinkedComparison(){
 const panel={
  '#shared-position-lab':pairLab,
  '#parallel-position-lab':parallelLab,
  '#boundary-policy-lab':boundaryLab,
  '#shared-observation-lab':observationLab,
  '#root-position-lab':rootLab,
 }[location.hash];
 for(let detail=panel;detail;detail=detail.parentElement.closest('details'))detail.open=true;
}
reviewPositions.addEventListener('click',event=>{
 if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey||event.button!==0)return;
 event.preventDefault();
 if(location.hash!=='#parallel-position-lab')history.pushState(null,'','#parallel-position-lab');
 revealLinkedComparison();
 parallelLab.querySelector(':scope > summary').focus({preventScroll:true});
 parallelLab.scrollIntoView({block:'start'});
});
observationReturnButton.addEventListener('click',()=>{
 if(!observationReturn)return;
 const {period}=observationReturn;
 observationLab.open=true;
 renderSharedObservation();
 const summary=observationResult.querySelector('#shared-observation-'+period+' .observation-evidence-comparison > summary')
  ??observationLab.querySelector(':scope > summary');
 summary.focus({preventScroll:true});
 summary.scrollIntoView({block:'center'});
 observationReturn=null;
 syncCustomStatus();
});
window.addEventListener('hashchange',revealLinkedComparison);
revealLinkedComparison();
workedLink.addEventListener('click',event=>{
 if(updateWorkedLink())return;
 if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey||event.button!==0)return;
 event.preventDefault();
 first.value='same-endpoint';
 second.value='split-endpoints';
 focus.value='month:day';
 pairA.value='month';pairB.value='day';
 customCharts.A=null;customCharts.B=null;syncCustomForm();
 render();
 pairLab.open=true;
 pairA.focus();
});
first.addEventListener('change',()=>{lastChangedChart=null;customCharts.A=null;if(customTarget.value==='A')syncCustomForm();render();});
second.addEventListener('change',()=>{lastChangedChart=null;customCharts.B=null;if(customTarget.value==='B')syncCustomForm();render();});
focus.addEventListener('change',render);
lens.addEventListener('change',render);
customTarget.addEventListener('change',()=>{lastChangedChart=null;observationReturn=null;syncCustomForm();});
customForm.addEventListener('input',event=>{
 clearCustomError();
 if(event.target!==customTarget){
  updateBirthFold();
  const {target,...draft}=Object.fromEntries(new FormData(customForm));
  const current=customCharts[target]??{birthDate:'',birthTime:'',zone:'Asia/Seoul',dayRule:'midnight',fold:''};
  const keys=['birthDate','birthTime','zone','dayRule','fold'];
  customDrafts[target]=keys.some(key=>(draft[key]??'')!==(current[key]??''))?draft:null;
  lastChangedChart=null;
  syncCustomStatus();
  updateWorkedLink();
 }
});
customClear.addEventListener('click',()=>{
 customCharts[customTarget.value]=null;
 lastChangedChart=null;
 syncCustomForm();
 render();
 customTarget.focus();
});
customForm.addEventListener('submit',event=>{
 event.preventDefault();
 const {target,...date}=Object.fromEntries(new FormData(customForm));
 if(target!=='A'&&target!=='B')return;
 clearCustomError();
 const candidate={name:'Custom date',...date};
 const checked=readChart(candidate);
 if(checked.error){
  customError.textContent=(checked.error.message||'Check the birth date and time.')+' Chart '+target+' was not changed.';
  customError.hidden=false;
  return;
 }
 customCharts[target]=candidate;
 lastChangedChart=target;
 customDrafts[target]=null;
 render();
});
syncCustomForm();
render();
