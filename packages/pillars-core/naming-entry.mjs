import {namingJointWitnessCopy} from './naming-joint-witness-copy.mjs';
import {RELATIONSHIP_SCALE_LOCALES,RELATIONSHIP_SCALE_LOCALE_KEY,relationshipScaleLocale} from './relationship-scale-copy.mjs';
import {resolveBirthClockConvention,mountRegionalBirthClock,namingKoreanManseCopy} from './korean-manse-reference.mjs';
import {namingPhoneticHelpCopy} from './naming-phonetic-help-copy.mjs';
import {namingPartialWitnessCopy} from './naming-partial-witness-copy.mjs';
import {compareNamingPronunciations,parseDeclaredOnsetList,reviewNamingParts,supportedNamingOnsets,summarizeNamingSequence,namingFlowDirections} from './naming-review.mjs';
import {namingSoundChoices} from './naming-sound-choices.mjs';
import {CHART_ZONE_GROUPS,DEFAULT_CHART_ZONE} from './chart-zones.mjs';
import {civilClockAt,koreanLunarToGregorian,utcOptions} from './index.mjs';
import {keptNamePhaseContrast,keptNamingOrderContrast,keptGivenNameOrderContrast,keptNamingEvidenceKey,namingComparisonToNatal,namingNatalContext,namingJointPhasePresence,namingPronunciationClockContrast,namingPartSoundMeaning,namingPartClockContrast,summarizeNamingPhasePresence} from './naming-natal-context.mjs';
import {namingChartContrast,namingFitExamples,namingFlowExamples} from './naming-chart-contrast.mjs';

const form=document.getElementById('naming-form');
const result=document.getElementById('naming-result'),status=document.getElementById('naming-status');
const el=(tag,text)=>{const n=document.createElement(tag);if(text!=null)n.textContent=text;return n;};
const label=(text,field)=>{const group=el('label',text);group.append(field);return group;};
const namingPartLabels={given:'Given name',family:'Family name',additional:'Additional name'};
const phases=['Wood','Fire','Earth','Metal','Water'];
const birthForm=document.getElementById('naming-birth-form');
const birthStep=document.getElementById('naming-birth-step');
const birthStatus=document.getElementById('naming-birth-status');
const chartResult=document.getElementById('naming-chart-result');
const chartSummary=document.getElementById('naming-chart-summary');
const modeButton=document.getElementById('naming-practice-mode');
const scope=document.getElementById('naming-comparison-scope');
const entryTitle=document.getElementById('naming-entry-title');
const positionLabel=p=>p[0].toUpperCase()+p.slice(1);
let natal=null,birthRecord=null,confirmedBirthFields=null,practiceMode=false;
const held=document.getElementById('naming-held-comparisons');
const heldStatus=document.getElementById('naming-held-status');
const heldNames=[];
const heldLimit=3;
let sampleChartEvidence=null,sampleChartNotice=null;
function resetExampleChartEvidence(){
 sampleChartEvidence?.replaceChildren();
 if(sampleChartNotice)sampleChartNotice.textContent='';
}

function clearHeldNames(){
 const hadNames=heldNames.length>0;
 heldNames.length=0;held.replaceChildren();held.hidden=true;
 heldStatus.textContent='';
 return hadNames;
}

function showNamingMode(){
 document.getElementById('main').dataset.namingMode=practiceMode?'practice':'natal';
 birthStep.hidden=practiceMode;
 form.hidden=!practiceMode&&!natal;
 chartResult.hidden=practiceMode||!natal;
 held.hidden=practiceMode||!natal||!heldNames.length;
 heldStatus.hidden=practiceMode;
 modeButton.textContent=practiceMode?'Back to birth chart':'Try without a birth chart';
 entryTitle.textContent=practiceMode?'Try a name':'2. Compare a name';
 scope.textContent=practiceMode?'Name-only practice. These results are not compared with a birth chart.':
  natal?'Only the confirmed chart signs are used below.':'Calculate a birth chart to compare a name with its confirmed signs.';
}
for(const {label,locations} of CHART_ZONE_GROUPS){
 const group=el('optgroup');group.label=label;
 for(const {value,city} of locations){
  const option=el('option',city);option.value=value;group.append(option);
 }
 birthForm.elements.zone.append(group);
}
birthForm.elements.zone.value=DEFAULT_CHART_ZONE;
const namingManseLocale=savedNamingLocale();
mountRegionalBirthClock(birthForm,{id:'naming-recorded-birth-clock',advanced:document.getElementById('naming-birth-clock-options'),locale:namingManseLocale});
modeButton.addEventListener('click',()=>{
 practiceMode=!practiceMode;resetExampleChartEvidence();
 status.textContent='';result.replaceChildren();
 showNamingMode();
 if(practiceMode||natal)entryTitle.focus();
 else {birthStep.open=true;birthForm.elements.date.focus();}
});
birthForm.elements.calendar.addEventListener('change',()=>{
 const lunar=birthForm.elements.calendar.value==='korean-lunar';
 document.getElementById('naming-leap-option').hidden=!lunar;
 if(!lunar)birthForm.elements.leap.checked=false;
});
const foldField=birthForm.elements.fold;
const foldLabels=['Ask if ambiguous','Earlier occurrence','Later occurrence'];
function labelFoldChoices(date,time,zone){
 const options=time?utcOptions(date,time,zone):[];
 foldField.options[0].textContent=foldLabels[0];
 for(const [i,instant] of [options[0],options.at(-1)].entries()){
  const label=foldLabels[i+1];
  foldField.options[i+1].textContent=options.length>1?label+' ('+namingOffset(civilClockAt(instant,zone).offsetSeconds)+')':label;
 }
 return options;
}
function namingOffset(seconds){
 let absolute=Math.abs(seconds);
 const values=[Math.floor(absolute/3600),Math.floor(absolute/60)%60];
 if(absolute%60)values.push(absolute%60);
 return 'UTC'+(seconds<0?'-':'+')+values.map(value=>String(value).padStart(2,'0')).join(':');
}
function clearFoldOnClockChange({target}){
 if(!['date','time','zone','calendar','leap'].includes(target.name))return;
 if(confirmedBirthFields&&new FormData(birthForm).get(target.name)===confirmedBirthFields[target.name])return;
 foldField.value='';
 for(const [index,option] of Array.from(foldField.options).entries())option.textContent=foldLabels[index];
}
birthForm.addEventListener('input',clearFoldOnClockChange);
birthForm.addEventListener('change',clearFoldOnClockChange);
function birthFields(data){
 return Object.fromEntries(['date','time','zone','calendar','leap','dayRule','fold','recordedBirthClock'].map(name=>[name,data.get(name)]));
}
function sameBirthFields(fields){
 return confirmedBirthFields&&Object.keys(fields).every(name=>fields[name]===confirmedBirthFields[name]);
}
function changeBirthEntry(){
 if(!natal||sameBirthFields(birthFields(new FormData(birthForm))))return;
 natal=null;birthRecord=null;confirmedBirthFields=null;resetExampleChartEvidence();
 chartResult.replaceChildren();result.replaceChildren();status.textContent='';
 chartSummary.textContent='1. Calculate the birth chart';
 birthStatus.textContent='Birth details changed. Calculate again to compare the name.'+
  (clearHeldNames()?' Names kept for the previous chart were cleared.':'');
 showNamingMode();
}
birthForm.addEventListener('input',changeBirthEntry);
birthForm.addEventListener('change',changeBirthEntry);
function chartSign(sign){return sign?sign.sign+' '+sign.character+' ('+sign.phase+')':'Not confirmed';}
function renderNamingBirthChart(){
 const heading=el('h2','Your birth chart');heading.tabIndex=-1;
 chartResult.replaceChildren(heading);
 const list=el('dl');
 for(const item of natal.positions){
  list.append(el('dt',positionLabel(item.position)),el('dd',chartSign(item.stem)+' / '+chartSign(item.branch)));
 }
 chartResult.append(list,el('p',natal.confirmedSigns+' of '+natal.totalSigns+' visible signs confirmed. This is not a strength count.'));
 const record=details('Check which birth details were used');
 record.id='naming-birth-record';
 const shown=el('div');
 const when=birthRecord.time?birthRecord.time+' '+birthRecord.offset+(birthRecord.occurrence?' ('+birthRecord.occurrence+' occurrence)':''):'Time unknown; no clock time or offset was selected';
 shown.append(el('p','Date used: '+birthRecord.date+(birthRecord.lunar?' (Gregorian equivalent of the entered Korean lunar date)':' (Gregorian)')),
  el('p','Birth clock: '+when),el('p','Time zone: '+birthRecord.zone+'; day boundary: '+(birthRecord.dayRule==='late-rat'?'23:00 (Late Rat)':'00:00 (Midnight)')+'.'));
 if(birthRecord.birthLongitude){
  const copy=namingKoreanManseCopy[namingManseLocale],reference=natal.birthClock?.pillarReferenceTime;
  const line=el('p',copy.trace+': '+(reference?reference.replace('T',' '):copy.unknown));
  line.id='naming-birth-reference-time';line.lang=namingManseLocale;shown.append(line);
 }
 record.append(shown);chartResult.append(record);
 chartResult.append(renderPreNamePhaseEvidence(natal));
}
function renderPreNamePhaseEvidence(context){
 const panel=details('See the chart’s Five-Phase evidence');
 panel.id='naming-pre-name-phases';
 panel.append(el('p','These counts describe confirmed slots, not strengths or elements to add.'));
 const items=el('ul');
 for(const phase of phases){
  const visible=context.visibleLocations[phase].length;
  const hidden=context.hiddenLocations[phase].length;
  const item=el('li');
  item.dataset.chartPhase=phase;
  item.append(el('strong',phase+': '),el('span',visible+' visible; '+hidden+' in checked hidden-stem slots.'));
  items.append(item);
 }
 panel.append(items,el('p',context.hiddenPositionsChecked+' of 4 branch rosters checked.'));
 if(context.status==='partial')panel.append(el('p','Unconfirmed signs are not counted. Zero here does not prove a phase is absent.'));
 panel.append(showNamingBirthBasis(context,{beforeName:true}));
 return panel;
}
birthForm.addEventListener('submit',event=>{
 event.preventDefault();
 const data=new FormData(birthForm),fields=birthFields(data);
 if(natal&&sameBirthFields(fields)){
  birthStep.open=false;
  chartResult.querySelector('h2').focus();
  return;
 }
 result.replaceChildren();chartResult.replaceChildren();status.textContent='';natal=null;birthRecord=null;confirmedBirthFields=null;resetExampleChartEvidence();
 try{
  const date=String(data.get('date')),lunar=data.get('calendar')==='korean-lunar';
  const birthDate=lunar?koreanLunarToGregorian(date,{leap:data.has('leap')}).gregorian:date;
  const birthTime=String(data.get('time')),zone=String(data.get('zone')),fold=String(data.get('fold'));
  const {dayRule,birthLongitude}=resolveBirthClockConvention({zone,birthTime,dayRule:data.get('dayRule'),recorded:data.has('recordedBirthClock')});
  const options=labelFoldChoices(birthDate,birthTime,zone);
  natal=namingNatalContext({birthDate,birthTime,zone,dayRule,fold,birthLongitude});
  const offset=birthTime?namingOffset(civilClockAt(fold==='later'?options.at(-1):options[0],zone).offsetSeconds):null;
  birthRecord={date:birthDate,lunar,time:birthTime,zone,dayRule,offset,occurrence:options.length>1?fold:null,birthLongitude};
  confirmedBirthFields=fields;
  birthStatus.textContent='Birth chart calculated.'+(clearHeldNames()?' Previous kept comparisons were cleared.':'');
  chartSummary.textContent='1. Birth chart calculated (edit)';
  renderNamingBirthChart();
  birthStep.open=false;
  showNamingMode();chartResult.querySelector('h2').focus();
 }catch(error){
  birthStatus.textContent=error.message;clearHeldNames();showNamingMode();
  if(error.code==='clock-ambiguous'){
   foldField.closest('details').open=true;
   foldField.focus();
  }else if(error.code==='clock-gap'){birthForm.elements.time.focus();}
  else {birthStatus.scrollIntoView({block:'nearest'});}

 }
});
birthForm.querySelector('button[type=submit]').disabled=false;
modeButton.disabled=false;
showNamingMode();
const meaningExamples=[
 ['Wood','Growth or renewal'],['Fire','Warmth or expression'],['Earth','Stability or care'],
 ['Metal','Clarity or precision'],['Water','Adaptability or depth'],
];
const pickers=new Map();
function action(text){const button=el('button',text);button.type='button';return button;}
function details(text){
 const node=el('details');node.className='tg-trace';node.append(el('summary',text));return node;
}
function savedNamingLocale(){
 try{return relationshipScaleLocale(localStorage.getItem(RELATIONSHIP_SCALE_LOCALE_KEY));}catch{return 'en';}
}
function renderNamingPhoneticHints(locale){
 for(const hint of document.querySelectorAll('[data-naming-phonetic-format]')){
  hint.lang=locale;hint.textContent=namingPhoneticHelpCopy[locale].format;
 }
}
for(const [key,title] of [['given','Given name'],['family','family name'],['additional','additional name']]){
 const part=el('fieldset');part.className='naming-part';part.append(el('legend',title[0].toUpperCase()+title.slice(1)));
 const advanced=details('Enter phonetics or compare pronunciations');
 const format=el('p');format.id=key+'-sound-format';format.dataset.namingPhoneticFormat='';
 advanced.append(format);
 const meaningFields=details('Add a meaning (optional)');
 const meaningHint=el('small','Use a starting example or write your own. This uses your association, not a claim about the name’s origin.');
 meaningHint.id=key+'-meaning-hint';
 const meaningExample=el('select');meaningExample.setAttribute('aria-label','Use a meaning example');
 meaningExample.setAttribute('aria-describedby',meaningHint.id);
 meaningExample.append(el('option','Choose an example'));meaningExample.options[0].value='';
 for(const [phase,description] of meaningExamples){
  const option=el('option',description+' ('+phase+')');option.value=phase;meaningExample.append(option);
 }
 meaningFields.append(meaningHint,label('Use a meaning example',meaningExample));
 const rows=el('div');rows.className='naming-sound-rows';
 const add=action('Add a syllable'),remove=action('Remove last syllable');
 const buttons=el('div');buttons.className='naming-sound-actions';buttons.append(add,remove);
 const source=el('small','Optional. This replaces the first-sound choices above.');
 source.id=key+'-manual-override';
 const alternate=el('small','Compare a second pronunciation without changing the first sound choices.');
 alternate.id=key+'-pronunciation-comparison';
 for(const [id,text,hint] of [['name','Name','Name as written'],['sounds','First sounds in phonetic notation','m n'],['other','Other pronunciation (optional)','g m'],['meaning','Meaning or association','e.g. growing, sheltering']]){
  const input=el('input');input.name=key+'-'+id;input.placeholder=hint;input.maxLength=80;
  const help=id==='sounds'?source:id==='other'?alternate:null;
  if(help)input.setAttribute('aria-describedby',format.id+' '+help.id);
  (id==='name'?part:id==='meaning'?meaningFields:advanced).append(label(text,input));
  if(help)advanced.append(help);
 }
 function showButtons(){remove.hidden=rows.childElementCount<2;add.hidden=rows.childElementCount>=12;}
 function addRow(showFocus=false){
  const index=rows.childElementCount+1;
  const select=el('select');
  select.append(el('option','Choose a first sound'));select.options[0].value='';
  for(const {label:caption,options} of namingSoundChoices){
   const group=el('optgroup');group.label=caption;
   for(const [value,text] of options){
    const option=el('option',text);option.value=value;group.append(option);
   }
   select.append(group);
  }
  const caption=index===1?'First sound':'First sound of syllable '+index;
  select.setAttribute('aria-label',caption);
  rows.append(label(caption,select));
  showButtons();if(showFocus)select.focus();return select;
 }
 addRow();
 pickers.set(key,{get:()=>Array.from(rows.querySelectorAll('select'),select=>select.value),addRow,first:rows.querySelector('select')});
 add.addEventListener('click',()=>{addRow(true);clearStaleResult();});
 remove.addEventListener('click',()=>{if(rows.childElementCount>1){rows.lastElementChild.remove();showButtons();rows.lastElementChild.querySelector('select').focus();clearStaleResult();}});
 part.append(rows,buttons,meaningFields,advanced);
 const phase=el('select');phase.name=key+'-phase';
 for(const value of ['',...phases]){const option=el('option',value||'No phase selected');option.value=value;phase.append(option);}
 meaningFields.append(label('Phase you associate with that meaning',phase));
 const meaningInput=meaningFields.querySelector('input');
 meaningExample.addEventListener('change',()=>{
  const found=meaningExamples.find(([key])=>key===meaningExample.value);
  if(!found)return;
  phase.value=found[0];meaningInput.value=found[1];
  clearStaleResult();
 });
 for(const input of [meaningInput,phase])input.addEventListener('input',()=>{meaningExample.value='';});
 const parts=document.getElementById('naming-parts');
 if(key==='given')parts.append(part);
 else {
  const extra=details('Include '+(key==='family'?'a ':'an ')+title+' (optional)');
  extra.id='naming-'+key+'-part';
  if(key==='additional')extra.append(el('small','This goes immediately after the given name in the spoken order.'));
  extra.append(part);parts.append(extra);
 }
}
const human=value=>value?.replaceAll('-',' ')??'unresolved';
const soundGuide=el('details');soundGuide.id='naming-sound-guide';soundGuide.className='tg-trace';
soundGuide.append(el('summary','Which sounds can this test version read?'),
 el('p'),
 el('p','The symbolic phase assignments below belong to this experiment. Sounds outside the list are shown without a phase.'));
soundGuide.querySelector('p').dataset.namingPhoneticFormat='';
const dictionary=el('dl');dictionary.className='birth-date-pair';
for(const {phase,symbols} of supportedNamingOnsets()){
 const row=el('dd',symbols.join(', '));row.dataset.namingOnsetPhase=phase;
 dictionary.append(el('dt',phase),row);
}
function hasNamingInputs(){
 return Array.from(new FormData(form)).some(([key,value])=>key!=='order'&&String(value).trim())||
  Array.from(pickers.values()).some(picker=>picker.get().some(Boolean));
}
function preserveNamingInputs(){
 if(!hasNamingInputs())return false;
 status.textContent='Your entries were left unchanged. Clear them or open a fresh Naming page to load an example.';
 return true;
}
const quickExample=document.getElementById('naming-try-example');
quickExample.disabled=false;
quickExample.addEventListener('click',()=>{
 if(preserveNamingInputs())return;
 const picker=pickers.get('given');
 form.elements['given-name'].value='Mina';picker.first.value='m';picker.addRow().value='n';
 form.requestSubmit();
});
const practice=action('Load a pronunciation example');practice.id='naming-pronunciation-example';
practice.addEventListener('click',()=>{
 if(preserveNamingInputs())return;
 const example={
  'given-name':'Sample A','given-sounds':'k','given-other':'s','given-meaning':'spring growth','given-phase':'Wood',
  'family-name':'Sample B','family-sounds':'m','family-meaning':'shelter','family-phase':'Earth',
 };
 document.getElementById('naming-family-part').open=true;
 for(const [field,value] of Object.entries(example)){
  const input=form.elements[field];input.value=value;
  for(let parent=input.parentElement;parent&&parent!==form;parent=parent.parentElement)if(parent.tagName==='DETAILS')parent.open=true;
 }
 result.replaceChildren();
 status.textContent='Practice inputs loaded. The example labels are fictional; the sounds and meanings are chosen separately.';
});
soundGuide.append(dictionary,practice);result.before(soundGuide);
renderNamingPhoneticHints(savedNamingLocale());
function clearNamingProblem(field){
 field.removeAttribute('aria-invalid');field.removeAttribute('aria-errormessage');
}
function clearStaleResult(){
 const flagged=form.querySelectorAll('[aria-invalid]');
 if(flagged.length){flagged.forEach(clearNamingProblem);status.textContent='';}
 if(result.childElementCount){
  result.replaceChildren();
  status.textContent='Inputs changed. Compare again to see the new result.';
 }
}
form.addEventListener('input',clearStaleResult);
function namingPartialWitnessSection(alternatives,parts){
 const groups=alternatives.boundaries.flatMap(edge=>edge.partialWitnesses?[
  {kind:'boundary',first:parts[edge.fromPart].label,second:parts[edge.toPart].label,rows:edge.partialWitnesses}]:[]);
 for(const part of alternatives.withinParts??[])for(const edge of part.edges){
  if(edge.partialWitnesses)groups.push({kind:'syllables',first:edge.fromSyllable+1,second:edge.toSyllable+1,part:parts[part.part].label,rows:edge.partialWitnesses});
 }
 if(!groups.length)return null;
 const section=details('One known sound does not establish a pair');section.dataset.namingPartialWitnesses='';
 const heading=section.querySelector('summary'),label=el('label'),prompt=el('span'),select=el('select'),scope=el('p'),list=el('ul');
 for(const [index,text] of ['English','한국어','日本語'].entries()){
  const option=el('option',text);option.value=RELATIONSHIP_SCALE_LOCALES[index];option.lang=option.value;select.append(option);
 }
 label.append(prompt,' ',select);section.append(label,scope,list);
 let locale=savedNamingLocale();
 const render=()=>{
  const copy=namingPartialWitnessCopy[locale];
  section.lang=locale;select.value=locale;heading.textContent=copy.title;prompt.textContent=copy.language;scope.textContent=copy.scope;
  list.replaceChildren();
  for(const group of groups){
   const title=copy[group.kind].replace('{first}',group.first).replace('{second}',group.second);
   const item=el('li',group.part?group.part+': '+title:title),variants=el('ul');
   for(const [i,pair] of group.rows.entries()){
    const row=el('li',i?copy.other:copy.first);row.dataset.namingPartialVariant=String(i);
    for(const [position,witness] of pair.entries()){
     const known=witness.phase?copy[witness.phase]:copy[witness.status];
     const detail=el('p',(position?copy.right:copy.left)+': '+known);
     detail.dataset.namingWitnessSide=position?'right':'left';
     detail.dataset.namingWitnessPhase=witness.phase??'';detail.dataset.namingWitnessStatus=witness.status;row.append(detail);
    }
    variants.append(row);
   }
   item.append(variants);list.append(item);
  }
 };
 select.addEventListener('change',()=>{
  locale=relationshipScaleLocale(select.value);
  try{localStorage.setItem(RELATIONSHIP_SCALE_LOCALE_KEY,locale);}catch{}
  renderNamingPhoneticHints(locale);render();
 });
 render();return section;
}

function phaseDirection(a,b,relation){
 return {
  'same-phase':'Both are '+a.phase+'.',
  'forward-generation':a.phase+' generates '+b.phase+' in this order.',
  'reverse-generation':b.phase+' generates '+a.phase+' in the opposite direction.',
  'forward-restraint':a.phase+' restrains '+b.phase+' in this order.',
  'reverse-restraint':b.phase+' restrains '+a.phase+' in the opposite direction.',
 }[relation]??'At least one phase is unresolved.';
}
function describeNamingFlow(items){
 return {...summarizeNamingSequence(items),directions:namingFlowDirections(items)};
}
function namingDirectionSentence(directions){
 const reverse=directions.reverse;
 if(!reverse.generation&&!reverse.restraint)return '';
 const count=values=>['generation','restraint'].filter(key=>values[key]>0).map(key=>
  values[key]+' '+key+' '+(values[key]===1?'pair':'pairs')).join(' and ');
 const forward=count(directions.forward);
 return (forward?' Along the spoken order: '+forward+'.':'')+' Opposite the spoken order: '+count(reverse)+'.';
}
function namingFlowSentence({type,counts,directions}){
 const names={mixed:'Mixed generation and restraint',generation:'Generation without a checked restraint',restraint:'Restraint without a checked generation',phase:'Repeated phase without a checked directional pair',unresolved:'No pair can be classified yet'};
 return names[type]+'. '+counts.generation+' generation, '+counts.restraint+' restraint, '+counts.same+' same-phase and '+counts.unresolved+' unclassified adjacent pairs.'+
  (directions?namingDirectionSentence(directions):'');
}
function listRows(section,label,rows,adjacent,parts){
 section.append(el('h3',label));
 const list=el('ul');
 const chosenLabels=new Map(namingSoundChoices[1].options);
 for(const row of rows){
  const choice=chosenLabels.get(row.symbol);
  const declared=choice&&row.symbol!=='other'?choice+' ('+row.symbol+')':choice??row.symbol;
  const part=parts[row.part].label;
  const caption=Number.isInteger(row.syllable)?part+', syllable '+(row.syllable+1):part;
  const text=row.status==='no-consonant-onset'?'No consonant at the start':
   row.status==='unrecorded'?(Number.isInteger(row.syllable)?'Sound unrecorded':'No meaning selected'):
   (declared??row.label)+' \u00b7 '+(row.phase??human(row.status));
  list.append(el('li',caption+': '+text));
 }
 section.append(list);
 if(!adjacent.length)return;
 const pattern=describeNamingFlow(adjacent);
 const summary=el('p',namingFlowSentence(pattern));
 const {partial}=pattern;
 summary.dataset.namingSequenceSummary=label;
 section.append(summary);
 if(partial)section.append(el('p','This describes only the checked pairs. Unmapped or unrecorded sounds do not join the sounds on either side.'));
 const sequence=el('ol');sequence.dataset.namingSequence=label;
 const position=row=>{
  const part=namingPartLabels[row.kind];
  return Number.isInteger(row.syllable)?part+', syllable '+(row.syllable+1):part;
 };
 for(const {from,to,relation} of adjacent){
  const a=rows[from],b=rows[to];
  const explanation=phaseDirection(a,b,relation);
  sequence.append(el('li',position(a)+' to '+position(b)+': '+explanation));
 }
 section.append(el('p','Read each pair in the order you chose:'),sequence);
}
function describeNamingLink(name,anchor,relation){
 if(!relation||!anchor)return 'Not compared; one phase is not confirmed.';
 return phaseDirection({phase:name},{phase:anchor.phase},relation);
}
function showNamingBirthBasis(view,{beforeName=false}={}){
 const evidence=el('details');evidence.className='tg-trace';
 if(beforeName)evidence.dataset.namingChartBasis='';
 else evidence.dataset.namingBirthBasis='';
 evidence.append(el('summary','How the Month relates to the Day Stem'));
 const basis=view.birthBasis;
 if(basis.monthToDay)evidence.append(el('p','Month Branch compared with Day Stem: '+describeNamingLink(view.monthBranch.phase,view.dayStem,basis.monthToDay)));
 else evidence.append(el('p','The Month-to-Day relation is withheld until both anchors are confirmed.'));
 if(basis.monthPrincipal)evidence.append(el('p','Principal hidden stem of this Month Branch: '+basis.monthPrincipal.stem+' ('+basis.monthPrincipal.phase+').'));
 const root={
  'same-phase-only':'The Month roster contains the same phase as the Day Stem, but not the exact stem.',
  'no-same-phase':'No hidden stem in the Month roster shares the Day Stem phase. Other branches are separate evidence.',
  withheld:'The Month rooting check is withheld from the current birth evidence.',
 }[basis.monthRootStatus];
 if(root)evidence.append(el('p',root));
 else if(basis.monthRootStatus==='same-stem'&&basis.monthExactRoots.length){
  evidence.append(el('p','The exact Day Stem occurs in the Month roster: '+basis.monthExactRoots.map(({stem,role})=>stem+' ('+role+' slot)').join(', ')+'.'));
 }
 const lesson=el('a','See why Month roles and roots are separate');lesson.href='hidden-stems.html#month-principal-context';lesson.className='theory-link';
 evidence.append(lesson,el('p','This records the Month evidence before the name is added. It does not measure overall strength or decide what is favorable.'));
 return evidence;
}
function namingPresenceList(rows,evidenceRows=[]){
 const firstByPhase=new Map();
 for(const row of evidenceRows)if(row.phase&&!firstByPhase.has(row.phase))firstByPhase.set(row.phase,row);
 const list=el('ul');
 for(const {phase,visible,hidden,status} of rows){
  const text=status==='visible'?visible+' visible; '+hidden+' in checked hidden-stem slots.':
   status==='hidden-only'?'Not seen in confirmed visible signs; found in '+hidden+' checked hidden-stem '+(hidden===1?'slot.':'slots.'):
   status==='not-found'?'Not found in any of the eight visible signs or four hidden-stem rosters.':
   'Not seen in confirmed signs or checked hidden stems. Unresolved birth positions may still contain it.';
  const item=el('li');
  item.dataset.namingPresence=status;item.dataset.namingPresencePhase=phase;
  item.append(el('strong',phase+': '),el('span',text));
  const evidence=firstByPhase.get(phase);
  if(evidence&&(evidence.visibleInChart.length||evidence.hiddenInChart.length)){
   const spots=details('Where '+phase+' appears');
   spots.dataset.namingPresenceLocations=phase;
   const list=el('ul');
   for(const {position,axis,sign} of evidence.visibleInChart){
    const place=el('li',positionLabel(position)+' '+axis+': '+sign);
    place.dataset.namingPresenceLocation='visible';list.append(place);
   }
   for(const {position,stem,role} of evidence.hiddenInChart){
    const place=el('li',positionLabel(position)+' hidden stem: '+stem+' ('+role+' slot)');
    place.dataset.namingPresenceLocation='hidden';list.append(place);
   }
   spots.append(list);item.append(spots);
  }
  list.append(item);
 }
 return list;
}
function namingPersonalPresence(view,alternateRows){
 const groups=[['Sound',view.sounds],['Chosen meaning',view.meanings]];
 if(alternateRows)groups.splice(1,0,['Other pronunciation',alternateRows]);
 const compared=groups.map(([label,evidence])=>[label,summarizeNamingPhasePresence(view,evidence),evidence]).filter(([,rows])=>rows.length);
 if(!compared.length)return null;
 const detail=details('Which name phases are already in this chart?');
 detail.dataset.namingPersonalPresence='';
 for(const [label,rows,evidence] of compared)detail.append(el('h4',label),namingPresenceList(rows,evidence));
 detail.append(el('p','A phase not found in the chart is not automatically needed or favorable.'));
 return detail;
}
function namingWitnessClockBasis(coverage){
 const locale=savedNamingLocale(),copy=namingJointWitnessCopy[locale];
 const label=coverage?.clockBasis==='civil'?copy.civilClockBasis:
  coverage?.clockBasis==='mean-solar'?copy.solarClockBasis:null;
 if(!label)return null;
 const note=el('p',label);note.className='marker-lens';note.lang=locale;
 note.dataset.namingWitnessClockBasis=coverage.clockBasis;
 return note;
}
function showNamingPhaseClockCoverage(view,alternateRows){
 const coverage=view.phaseClockCoverage;
 if(coverage?.status!=='checked')return null;
 const phases=[...new Set([...view.sounds,...view.meanings,...(alternateRows??[])]
  .map(row=>row.phase).filter(Boolean))];
 const comparable=phases.map(phase=>[phase,coverage.byPhase[phase]])
  .filter(([phase,options])=>options?.length&&(options.length>1||
   ![...view.sounds,...view.meanings,...(alternateRows??[])].some(row=>
    row.phase===phase&&(row.visibleInChart.length||row.hiddenInChart.length))));
 if(!comparable.length)return null;
 const panel=details('What can change without a birth time?');
 panel.dataset.namingPhaseClockCoverage='';
 panel.append(el('p','Each row comes from a whole possible chart for the recorded birth date. A row is an example, not a guessed time or a likelihood.','marker-lens'));
 const basis=namingWitnessClockBasis(coverage);if(basis)panel.append(basis);
 const labels={visible:'In the visible signs','hidden-only':'In hidden stems only','not-found':'Not found in that chart'};
 for(const [phase,options] of comparable){
  const group=el('section');group.dataset.namingClockPhase=phase;
  group.append(el('h4',phase),el('p',options.length>1?
   'Its presence can change with the recorded birth time.':'All checked charts give the same presence result.','marker-lens'));
  const list=el('ul');
  for(const {state,example} of options){
   const row=el('li');row.dataset.namingClockPresence=state;
   row.append(el('strong',labels[state]),el('p',Object.entries(example).map(([position,sign])=>
    positionLabel(position)+' '+sign).join(' · '),'marker-lens'));
   list.append(row);
  }
  group.append(list);panel.append(group);
 }
 const lesson=el('a','Read how unknown birth times are handled');lesson.href='hidden-stems.html#confirmed-branches';lesson.className='theory-link';
 panel.append(lesson);
 return panel;
}
function namingWholeChartWitness(copy,fill,example,locations){
 const witness=details(copy.witness);witness.dataset.namingJointWitness='';
 const signs=el('p',null,'marker-lens');
 for(const [i,position] of ['year','month','day','hour'].entries()){
  if(i)signs.append('; ');
  const value=el('span',copy[position]+' '+example[position]);value.dataset.witnessPosition=position;signs.append(value);
 }
 witness.append(signs);
 const traces=el('ul');
 for(const [phase,slots] of Object.entries(locations)){
  const line=el('li',copy[phase]+': ');line.dataset.namingJointWitnessPhase=phase;
  if(!slots.length)line.append(copy.noLocation);
  else for(const [i,{position,axis,sign,branch}] of slots.entries()){
   if(i)line.append('; ');
   const slot=el('span',fill(axis==='hidden'?copy.hidden:copy.where,{position:copy[position],axis:copy[axis],sign,branch}));
   slot.dataset.namingJointWitnessSlot=axis;slot.dataset.position=position;slot.dataset.sign=sign;line.append(slot);
  }
  traces.append(line);
 }
 witness.append(traces);
 return witness;
}

function showJointNamingPhaseCoverage(view,alternateRows){
 const locale=savedNamingLocale(),copy=namingJointWitnessCopy[locale];
 const groups=[['sound',copy.sound,view.sounds],['meaning',copy.meaning,view.meanings]];
 if(alternateRows)groups.splice(1,0,['alternate',copy.alternate,alternateRows]);
 const covered=groups.map(([kind,label,rows])=>({kind,label,view:namingJointPhasePresence(view,rows)})).filter(row=>row.view);
 if(!covered.length)return null;
 const panel=details(copy.heading);panel.dataset.namingJointPhases='';panel.lang=locale;
 panel.append(el('p',copy.scope,'marker-lens'));
 const basis=namingWitnessClockBasis(view.phaseClockCoverage);if(basis)panel.append(basis);
 const labels={visible:copy.visible,'hidden-only':copy.hiddenOnly,'not-found':copy.notFound};
 const fill=(template,fields)=>template.replace(/\{(\w+)\}/gu,(_,key)=>fields[key]);
 for(const {kind,label,view:row} of covered){
  const section=el('section');section.dataset.namingJointChannel=kind;section.append(el('h4',label));
  for(const [phase,status] of Object.entries(row.constant)){
   const line=el('p',fill(copy.constant,{phase:copy[phase],status:labels[status]}),'marker-lens');
   line.dataset.namingJointConstant=phase;line.dataset.presence=status;section.append(line);
  }
  if(row.separatelyVisible.length>1&&!row.jointVisible){
   const phases=new Intl.ListFormat(locale,{type:'conjunction'}).format(row.separatelyVisible.map(phase=>copy[phase]));
   const note=el('p',fill(copy.separate,{phases}),'marker-lens');
   note.dataset.noJointVisibility='';section.append(note);
  }
  const records=el('ul');
  for(const {states,example,locations} of row.records){
   const item=el('li',Object.entries(states).map(([phase,status])=>fill(copy.pattern,{phase:copy[phase],status:labels[status]})).join('; '));
   item.dataset.namingJointPattern=Object.entries(states).map(([phase,state])=>phase+':'+state).join(',');
   item.append(namingWholeChartWitness(copy,fill,example,locations));records.append(item);
  }
  section.append(records);panel.append(section);
 }
 const guide=el('a',copy.guide);guide.href='hidden-stems.html#naming-joint-phase-presence';
 guide.className='theory-link';panel.append(guide);return panel;
}

const namingPronunciationClockCopy={
 en:{title:'Compare both pronunciations on the same possible chart',scope:'Each row checks both sets of declared sounds on one feasible birth chart. A phase found in one chart cannot fill a gap in another. These examples do not choose a birth time or a pronunciation.',primary:'First pronunciation'},
 ko:{title:'같은 명식 후보에서 두 발음 비교',scope:'각 줄은 가능한 명식 하나에 두 발음의 오행을 대조합니다. 한 명식에 있는 오행을 다른 명식에 보태지 않습니다. 출생 시각이나 어느 발음이 더 나은지는 판단하지 않습니다.',primary:'첫 번째 발음'},
 ja:{title:'同じ命式候補で二つの発音を比較',scope:'各行では一つの命式候補に二つの発音の五行を照らし合わせます。別の候補にある五行を補いません。出生時刻や、どちらの発音が良いかを判定するものではありません。',primary:'最初の発音'},
};
function showNamingPronunciationClockContrast(view,alternateRows){
 const contrasted=namingPronunciationClockContrast(view,alternateRows);
 if(!contrasted)return null;
 const locale=savedNamingLocale(),copy=namingJointWitnessCopy[locale],labels=namingPronunciationClockCopy[locale];
 const panel=details(labels.title);panel.dataset.namingPronunciationClockContrast='';panel.lang=locale;
 panel.append(el('p',labels.scope,'marker-lens'));
 const basis=namingWitnessClockBasis(view.phaseClockCoverage);if(basis)panel.append(basis);
 const presence={visible:copy.visible,'hidden-only':copy.hiddenOnly,'not-found':copy.notFound};
 const fill=(template,fields)=>template.replace(/\{(\w+)\}/gu,(_,key)=>fields[key]);
 const list=el('ul');
 for(const {states,locations,example,allVisible} of contrasted.records){
  const row=el('li');row.dataset.namingClockPronunciationPattern='';
  for(const [kind,channel] of [['primary',labels.primary],['alternate',copy.alternate]]){
   const side=el('p');side.dataset.namingClockPronunciationKind=kind;side.dataset.allVisible=String(allVisible[kind]);
   side.append(el('strong',channel+': '));
   for(const [i,phase] of contrasted[kind].entries()){
    if(i)side.append('; ');
    const value=el('span',fill(copy.pattern,{phase:copy[phase],status:presence[states[phase]]}));
    value.dataset.phase=phase;value.dataset.presence=states[phase];side.append(value);
   }
   row.append(side);
  }
  row.append(namingWholeChartWitness(copy,fill,example,locations));list.append(row);
 }
 panel.append(list);
 const caption={en:'Read the two-pronunciation example',ko:'두 발음 비교 예제 읽기',ja:'二つの発音を比べる例を読む'};
 const guide=el('a',caption[locale]);guide.href='hidden-stems.html#naming-pronunciations-one-clock';
 guide.className='theory-link';panel.append(guide);
 return panel;
}

function showPartSoundMeaning(view,parts,alternateRows){
 const rows=namingPartSoundMeaning(view,alternateRows);
 if(!rows.length)return null;
 const panel=details('Where do sound and meaning agree?');panel.dataset.namingPartSoundMeaning='';
 panel.append(el('p','This compares the sounds and your chosen meaning within each name part. It does not decide which pronunciation or name fits better.','marker-lens'));
 const statuses={'same-checked-phase':'The checked sounds share the chosen meaning phase.',
  'meaning-and-other-sound-phases':'One checked sound phase matches the meaning, and another differs.',
  'different-checked-phases':'The checked sound phases differ from the chosen meaning phase.',
  'no-classified-sounds':'No sound in this part can be classified from the recorded inputs.'};
 for(const row of rows){
  const section=el('section');section.dataset.namingSoundMeaningPart=row.part;
  section.append(el('h4',parts[row.part].label),el('p','Chosen meaning: '+row.meaning+' ('+row.phase+').','marker-lens'));
  for(const track of row.channels){
   const block=el('div');block.dataset.namingSoundMeaningTrack=track.kind;block.dataset.namingSoundMeaningStatus=track.status;
   block.append(el('h5',track.kind==='primary'?'Sound':'Other pronunciation'),el('p',statuses[track.status],'marker-lens'));
   const list=el('ul');
   for(const {phase,syllables,relation} of track.checked){
    const text={'same-phase':'both use '+row.phase,'forward-generation':phase+' generates the meaning phase '+row.phase,
     'reverse-generation':row.phase+' generates the sound phase '+phase,'forward-restraint':phase+' restrains the meaning phase '+row.phase,
     'reverse-restraint':row.phase+' restrains the sound phase '+phase}[relation];
    list.append(el('li',(syllables.length===1?'Syllable ':'Syllables ')+syllables.map(x=>x+1).join(', ')+': '+text+'.'));
   }
   for(const item of track.unclassified)list.append(el('li','Syllable '+(item.syllable+1)+': not classified ('+human(item.status)+').'));
   if(list.childElementCount)block.append(list);
   section.append(block);
  }
  panel.append(section);
 }
 const matches=namingPartClockContrast(view,alternateRows);
 if(matches.length){
  const contrast=details('Can these sound and meaning phases appear together?');
  contrast.dataset.namingPartClockContrast='';
  contrast.append(el('p','Each row shows one example chart for that pattern. It does not estimate a birth time, count possible charts or indicate likelihood.','marker-lens'));
  const labels={visible:'visible','hidden-only':'hidden stems only','not-found':'not found'};
  for(const comparison of matches){
   const row=el('section');
   row.dataset.namingPartClockTrack=comparison.kind;
   row.dataset.namingPartClockPart=comparison.part;
   const channel=comparison.kind==='primary'?'Sound':'Other pronunciation';
   row.append(el('h4',parts[comparison.part].label+': '+channel+' '+comparison.sound+' / meaning '+comparison.meaning));
   if(comparison.eachVisible&&!comparison.visibleTogether){
    const note=el('p','Each phase can appear in visible signs, but not together in any checked chart.','marker-lens');
    note.dataset.namingPartVisibility='separate-only';row.append(note);
   }
   const list=el('ul');
   for(const {sound,meaning,example,soundLocations,meaningLocations} of comparison.records){
    const item=el('li','Sound phase: '+labels[sound]+'; meaning phase: '+labels[meaning]+'.');
    item.dataset.namingPartClockPair=sound+':'+meaning;
    const witness=el('p','Example chart: ','marker-lens');
    witness.dataset.namingPartClockWitness='';
    for(const [i,position] of ['year','month','day','hour'].entries()){
     if(i)witness.append('; ');
     const detail=el('span',positionLabel(position)+' '+example[position]);
     detail.dataset.namingPartClockWitnessPosition=position;witness.append(detail);
    }
    item.append(witness);
    for(const [key,phase,locations] of [['sound',comparison.sound,soundLocations],['meaning',comparison.meaning,meaningLocations]]){
     const line=el('p',(key==='sound'?'Sound':'Meaning')+' '+phase+': ','marker-lens');
     line.dataset.namingPartWitnessTrace=key;
     if(!locations.length)line.append('No checked location in this example.');
     else for(const [i,{position,axis,sign,branch,role}] of locations.entries()){
      if(i)line.append('; ');
      const label=axis==='hidden'?positionLabel(position)+' branch '+branch+' carries '+sign+' ('+role+' hidden stem)':
       positionLabel(position)+' '+axis+' '+sign;
      const slot=el('span',label);slot.dataset.namingPartWitnessLocation=axis;line.append(slot);
     }
     item.append(line);
    }
    list.append(item);
   }
   row.append(list);contrast.append(row);
  }
  const lesson=el('a','Work through an example of sound and meaning');
  lesson.href='hidden-stems.html#naming-sound-meaning-clock';lesson.className='theory-link';
  contrast.append(lesson);panel.append(contrast);
 }
 const guide=el('a','See the Sunny example');guide.href='naming.html#meaning-and-sound-within-part';guide.className='theory-link';
 panel.append(guide);return panel;
}
function renderNamingChartComparison(view,parts,alternateRows=null){
 const box=el('section');box.className='naming-chart-comparison';box.dataset.namingNatalComparison=view.chartStatus;
 box.append(el('h3','Name with your birth chart'));
 const anchors=el('dl');
 anchors.append(el('dt','Day Stem'),el('dd',view.dayStem?view.dayStem.stem+' '+view.dayStem.character+' ('+view.dayStem.phase+')':'Not confirmed'));
 anchors.append(el('dt','Month Branch'),el('dd',view.monthBranch?view.monthBranch.branch+' '+view.monthBranch.character+' ('+view.monthBranch.phase+')':'Not confirmed'));
 box.append(anchors,showNamingBirthBasis(view));
 const presence=namingPersonalPresence(view,alternateRows);
 if(presence)box.append(presence);
 const clockCoverage=showNamingPhaseClockCoverage(view,alternateRows);
 if(clockCoverage)box.append(clockCoverage);
 const jointCoverage=showJointNamingPhaseCoverage(view,alternateRows);
 if(jointCoverage)box.append(jointCoverage);
 const pronunciationContrast=showNamingPronunciationClockContrast(view,alternateRows);
 if(pronunciationContrast)box.append(pronunciationContrast);
 const soundMeaning=showPartSoundMeaning(view,parts,alternateRows);
 if(soundMeaning)box.append(soundMeaning);
 if(view.chartStatus==='partial')box.append(el('p','Unconfirmed birth signs are omitted. Comparison of a confirmed anchor is still possible.'));
 const groups=[['primary','Sound phases',view.sounds],['meaning','Meaning phases',view.meanings]];
 if(alternateRows)groups.splice(1,0,['alternate','Other pronunciation with this chart',alternateRows]);
 for(const [kind,heading,rows] of groups){
  const known=rows.filter(r=>r.phase);
  if(!known.length&&kind!=='alternate')continue;
  const section=el('section');section.dataset.namingChartEvidence=kind;
  section.append(el('h4',heading));
  if(!known.length){
   section.append(el('p','No phase was established for the other pronunciation.'));box.append(section);continue;
  }
  const list=el('ul');
  for(const row of known){
   const part=parts[row.part].label;
   const caption=Number.isInteger(row.syllable)?part+', syllable '+(row.syllable+1):part;
   const item=el('li');item.dataset.namingChartPhase=row.phase;
   item.append(el('strong',caption+' ('+row.phase+')'));
   const detail=el('ul');
   detail.append(el('li','With the Day Stem: '+describeNamingLink(row.phase,view.dayStem,row.dayStemRelation)),
    el('li','With the Month Branch: '+describeNamingLink(row.phase,view.monthBranch,row.monthBranchRelation)),
    el('li',row.visibleInChart.length?row.phase+' already appears in confirmed signs: '+row.visibleInChart.map(s=>positionLabel(s.position)+' '+s.axis+' '+s.sign).join(', ')+'.':
     row.phase+' does not appear in the confirmed visible signs. This is not proof that the chart needs it.'));
   if(row.hiddenInChart.length)detail.append(el('li','Confirmed hidden stems also contain '+row.phase+': '+
    row.hiddenInChart.map(s=>positionLabel(s.position)+' '+s.stem+' ('+s.role+')').join(', ')+'.'));
   else if(view.hiddenPositionsChecked)detail.append(el('li','No '+row.phase+' was found in the '+view.hiddenPositionsChecked+
    ' checked branch'+(view.hiddenPositionsChecked===1?' roster.':' rosters.')));
   item.append(detail);list.append(item);
  }
  section.append(list);box.append(section);
 }
 if(![...view.sounds,...view.meanings,...(alternateRows??[])].some(row=>row.phase))box.append(el('p','No name phase was established for comparison.'));
 box.append(el('p','These are rule-based relationships to two chart anchors, not a favorable-element determination or a name recommendation.'));
 return box;
}
const flowSample=document.getElementById('naming-flow-examples');
flowSample.addEventListener('toggle',()=>{
 if(!flowSample.open||flowSample.childElementCount>1)return;
 const {birth,samples,hourContrast,meaningContrast}=namingFlowExamples();
 flowSample.append(el('p','One fictional chart: '+birth.birthDate+' at '+birth.birthTime+' in Seoul. Read the sound phases in spoken order, one adjacent pair at a time. The last sound does not loop back to the first. The listed onsets are declared for these examples, not guessed from spelling.'));
 const labels={generation:'Generation',restraint:'Restraint',mixed:'Mixed generation and restraint',phase:'Same phase repeated',unresolved:'Incomplete sound evidence'};
 const examplePicker=el('div');examplePicker.className='hidden-card naming-example-personal';
 const picker=el('select');picker.id='naming-example-for-chart';picker.setAttribute('aria-label','Example name');
 for(const [i,sample] of samples.entries()){
  const option=el('option',sample.name);option.value=String(i);picker.append(option);
 }
 const compareExample=action('Compare this example with my chart');
 sampleChartNotice=el('p');sampleChartNotice.setAttribute('role','status');
 sampleChartEvidence=el('div');sampleChartEvidence.id='naming-example-personal-evidence';
 picker.addEventListener('change',resetExampleChartEvidence);
 compareExample.addEventListener('click',()=>{
  resetExampleChartEvidence();
  if(!natal){
   if(practiceMode){practiceMode=false;showNamingMode();}
   sampleChartNotice.textContent='Calculate your birth chart first.';
   birthStep.open=true;birthForm.elements.date.focus();return;
  }
  if(practiceMode){practiceMode=false;showNamingMode();}
  const sample=samples[Number(picker.value)];
  if(!sample)return;
  const view=namingComparisonToNatal(natal,sample.review);
  const presence=summarizeNamingPhasePresence(view,view.sounds);
  const title=el('h5',sample.name+' in your current birth chart');
  sampleChartEvidence.append(title,presence.length?namingPresenceList(presence,view.sounds):el('p','No sound phase can be checked for this example.'));
  sampleChartEvidence.append(el('p','Your written names and kept comparisons have not been changed.'));
  sampleChartNotice.textContent='Compared '+sample.name+' with your current chart.';
 });
 const controls=el('div');controls.className='naming-example-controls';
 controls.append(label('Example name',picker),compareExample);
 examplePicker.append(el('h4','Try an example against your own chart'),
  el('p','Use the same declared sounds with your chart. This does not fill or replace the name form.'),
  controls,sampleChartNotice,sampleChartEvidence);
 const examples=el('div');examples.className='naming-example-grid';
 flowSample.append(examplePicker,examples);
 for(const sample of samples){
  const section=el('section');section.className='hidden-card';section.dataset.namingFlowExample=sample.type;
  section.append(el('h4',sample.name+' · '+labels[sample.type]),
   el('p',sample.sequence.map(row=>row.sound+' ('+(row.phase??'not mapped')+')').join(' → ')));
  const directions=el('ul');
  for(const [i,relation] of sample.edges.entries()){
   directions.append(el('li',phaseDirection(sample.sequence[i],sample.sequence[i+1],relation)));
  }
  section.append(el('h5','Within the spoken name'),directions);
  const orientation=namingDirectionSentence(namingFlowDirections(sample.edges));
  if(orientation)section.append(el('p',orientation.trim()));
  section.append(el('h5','In this example birth chart'),namingPresenceList(sample.presence));
  examples.append(section);
 }
 const clock=el('details');clock.className='hidden-card';clock.id='naming-example-hour-contrast';
 clock.append(el('summary','Sam Holt: What if the birth hour is unknown?'),
  el('p','Keep the same name, declared sounds, date and city. Withhold the birth time in the second chart. The name still has the same sound sequence; the chart no longer confirms every place to check.'));
 const sides=el('div');sides.className='naming-example-grid';
 for(const [key,title,rows,rosters] of [
  ['known','Birth hour supplied',hourContrast.known,hourContrast.knownRosters],
  ['unknown','Birth hour withheld',hourContrast.unknown,hourContrast.unknownRosters],
 ]){
  const side=el('section');side.dataset.namingExampleHour=key;
  side.append(el('h5',title),el('p',rosters+' of 4 hidden-stem rosters checked.'),namingPresenceList(rows));
  sides.append(side);
 }
 clock.append(sides,el('p','Nothing is inferred about which phase the missing hour actually contains.'));
 flowSample.append(clock,el('p','These are different patterns, not grades. For Sam Holt, Water appears in the sound sequence but not in the fully specified example chart; Metal is present in hidden stems even though it is not visible.'));
 const meanings=el('details');meanings.className='hidden-card';meanings.id='naming-example-meaning-contrast';
 meanings.append(el('summary','Hazel: one pronunciation, two meanings'),
  el('p','Keep the same practice birth chart and the declared consonants /h/ and /z/. The sound check stays Water and Metal. The two meanings below are chosen symbolic readings, not automatic translations of the name.'),
  el('h5','Sound phases in the chart'),namingPresenceList(meaningContrast[0].sounds));
 const sideBySide=el('div');sideBySide.className='naming-example-grid';
 for(const {meaning,meaningPresence} of meaningContrast){
  const side=el('section');side.dataset.namingExampleMeaning=meaning.phase;
  side.append(el('h5',meaning.label+' as '+meaning.phase),namingPresenceList(meaningPresence));
  sideBySide.append(side);
 }
 meanings.append(sideBySide,el('p','Changing a chosen meaning does not add a new sound phase or give the name a grade.'));
 flowSample.append(meanings);
});
function revealLinkedNameFlows(){
 if(location.hash==='#naming-flow-examples')flowSample.open=true;
}
window.addEventListener('hashchange',revealLinkedNameFlows);
document.querySelector('a[href="#naming-flow-examples"]').addEventListener('click',()=>{
 flowSample.open=true;
});
revealLinkedNameFlows();
const fitSample=document.getElementById('naming-fit-examples');
fitSample.addEventListener('toggle',()=>{
 if(!fitSample.open||fitSample.childElementCount>1)return;
 const {birth,dayStem,monthBranch,candidates}=namingFitExamples();
 fitSample.append(el('p','Fictional chart: '+birth.birthDate+' at '+birth.birthTime+' in Seoul. Day Stem: '+dayStem.phase+'; Month Branch: '+monthBranch.phase+'.'),
  el('p','Try one narrow goal: a name sound phase that generates the Day Stem phase in this model. These examples use sound only, without guessing a meaning.'));
 const rows=el('ul');
 for(const {name,sound,row,meetsExampleGoal} of candidates){
  const item=el('li');
  item.dataset.namingFitExample=name.toLowerCase();
  item.append(el('strong',name+' · '+sound+' · '+row.phase),
   el('p',meetsExampleGoal?'Fits this example goal.':'Does not fit this example goal.'),
   el('p','Day Stem: '+describeNamingLink(row.phase,dayStem,row.dayStemRelation)),
   el('p','Month Branch: '+describeNamingLink(row.phase,monthBranch,row.monthBranchRelation)));
  rows.append(item);
 }
 fitSample.append(rows,el('p','Notice that Sam fits the Day Stem goal but also restrains the Month Branch. Meeting one goal is not a verdict on the name. A different chart or goal can change the comparison.'));
});
const sample=document.getElementById('naming-chart-contrast');
sample.addEventListener('toggle',()=>{
 if(!sample.open||sample.childElementCount>1)return;
 const {name,examples}=namingChartContrast();
 const description=el('p','The declared sounds m (Earth) and n (Fire) stay the same. Only the fictional birth chart changes. Your own form is not changed.','marker-lens');
 const chooser=el('div');chooser.className='naming-sound-actions';chooser.setAttribute('role','group');chooser.setAttribute('aria-label','Fictional birth charts');
 const sampleResult=el('div');sampleResult.className='hidden-card';sampleResult.setAttribute('aria-live','polite');
 const buttons=examples.map(example=>{
  const button=action(example.label);chooser.append(button);
  button.addEventListener('click',()=>show(example));
  return button;
 });
 function show(example){
  buttons.forEach((button,i)=>button.setAttribute('aria-pressed',String(examples[i]===example)));
  const {view,birth}=example;
  const title=el('h4',name+' with '+example.label);
  const confirmed=el('p',birth.birthDate+' at '+birth.birthTime+' in '+birth.zone+
   ' · Day Stem '+view.dayStem.stem+' ('+view.dayStem.phase+')'+
   ' · Month Branch '+view.monthBranch.branch+' ('+view.monthBranch.phase+').','marker-lens');
  const list=el('ul');
  for(const row of view.sounds){
   const item=el('li');item.dataset.namingContrastPhase=row.phase;
   item.append(el('strong','Syllable '+(row.syllable+1)+' · '+row.phase));
   item.append(el('p','Day Stem: '+describeNamingLink(row.phase,view.dayStem,row.dayStemRelation)),
    el('p','Month Branch: '+describeNamingLink(row.phase,view.monthBranch,row.monthBranchRelation)));
   list.append(item);
  }
  sampleResult.dataset.namingContrastChart=example.id;
  sampleResult.replaceChildren(title,confirmed,list,el('p','These differences explain the comparison. Neither chart gives the name a grade.','marker-lens'));
 }
 sample.append(description,chooser,sampleResult);
 show(examples[0]);
});
function showHeldPhaseContrast(){
 const detail=el('details');detail.className='tg-trace';detail.dataset.namingHeldContrast='';
 detail.append(el('summary','What is shared or different?'));
 const option=i=>'Option '+(i+1)+' ('+heldNames[i].name+')';
 for(const {channel,comparable,skipped,shared,only,partlyShared=[]} of keptNamePhaseContrast(heldNames)){
  const box=el('section');box.dataset.namingContrastChannel=channel;
  box.append(el('h4',channel==='sounds'?'Mapped sound phases':'Chosen meaning phases'));
  if(comparable.length>=2){
   box.append(el('p',shared.length?'Shared by the checked options: '+shared.join(', ')+'.':'No recorded phase is shared by all checked options.'));
   if(partlyShared.length||only.length){
    const list=el('ul');
    for(const entry of partlyShared){
     const row=el('li',entry.phases.join(', ')+' recorded in '+entry.options.map(option).join(' and ')+'.');
     row.dataset.namingPartlyShared=entry.options.map(i=>i+1).join(',');
     list.append(row);
    }
    for(const entry of only)list.append(el('li','Recorded only for '+option(entry.index)+': '+entry.phases.join(', ')+'.'));
    box.append(list);
   }
  }else box.append(el('p','At least two options need recorded phases for this comparison.'));
  if(skipped.length)box.append(el('p','Not compared here: '+skipped.map(option).join('; ')+'.','marker-lens'));
  detail.append(box);
 }
 const fullOrder=keptNamingOrderContrast(heldNames);
 const givenOrder=keptGivenNameOrderContrast(heldNames);
 for(const [scope,order] of [['full',fullOrder],['given',givenOrder]]){
  if(!order.length)continue;
  const section=el('section');section.dataset.namingHeldOrder=scope;
  section.append(el('h4',scope==='full'?'Same phases, different spoken sequence':'Compare the given-name sequence only'),
   el('p',scope==='full'?'Only fully mapped first pronunciations of the same name-part structure are compared here. This is a flow comparison, not a name grade.':
    'The first pronunciations of the given names are mapped. At least one sound outside those parts is unmapped, so no whole-name sequence is compared here.','marker-lens'));
  for(const row of order){
   const pair=el('div');pair.dataset.namingOrderContrast=row.status;
   pair.append(el('h5',row.options.map(option).join(' and ')),
    el('p',row.status==='same-counts-different-order'?'The same phases occur equally often, but in a different order.':
     'The same phases appear, but they repeat a different number of times.'));
   const list=el('ul');
   for(const [i,trace] of row.traces.entries()){
    const side=el('li',option(row.options[i])+': '+trace.join(' \→ ')+'.');
    if(row.firstRelationChange){
     const labels={'forward-generation':'generation in spoken order','reverse-generation':'generation against spoken order',
      'forward-restraint':'restraint in spoken order','reverse-restraint':'restraint against spoken order','same-phase':'the same phase'};
     side.append(' First changed relation: '+labels[row.firstRelationChange.relations[i]]+'.');
    }
    list.append(side);
   }
   pair.append(list);section.append(pair);
  }
  detail.append(section);
 }
 detail.append(el('p','An unrecorded or unmapped sound is not treated as a missing phase in the name. Alternative pronunciations stay in their own cards.','marker-lens'));
 return detail;
}
function showHeldNamingInputs(entry){
 const panel=details('See the exact inputs kept');
 panel.dataset.namingKeptInputs='';
 const labels=['First pronunciation','Chosen meanings','Other pronunciation'];
 for(const [i,rows] of [entry.view.sounds,entry.view.meanings,entry.otherRows??[]].entries()){
  if(!rows.length)continue;
  const list=el('ul');
  for(const row of rows){
   const syllable=Number.isInteger(row.syllable)?', syllable '+(row.syllable+1):'';
   const input=i===1?(row.declaredMeaning??'Not entered'):
    row.sourceStatus==='no-consonant-onset'?'No initial consonant':
    row.declaredOnset?'/'+row.declaredOnset+'/'+(row.sourceStatus==='outside-profile'?' (outside this profile)':''):'Not entered';
   list.append(el('li',entry.parts[row.part].label+syllable+': '+input));
  }
  panel.append(el('h5',labels[i]),list);
 }
 return panel;
}
function renderHeldNames(){
 held.replaceChildren();
 held.hidden=!heldNames.length||practiceMode||!natal;
 if(held.hidden)return;
 held.append(el('h3','Names kept for this chart'),el('p','These comparisons stay on this page and are cleared when the birth chart changes. No name is ranked.','marker-lens'));
 if(heldNames.length>1)held.append(showHeldPhaseContrast());
 const cards=el('div');cards.className='naming-held-grid';
 heldNames.forEach((entry,index)=>{
  const card=el('article');card.dataset.namingHeldName='';
  const title=el('h4','Option '+(index+1)+': '+entry.name);title.tabIndex=-1;
  card.append(title,showHeldNamingInputs(entry));
  for(const [label,rows,pattern] of [['Sounds',entry.view.sounds,entry.flows.sound],['Meaning',entry.view.meanings,entry.flows.meaning],['Other pronunciation',entry.otherRows??[],entry.flows.other]]){
   const phases=[...new Map(rows.filter(row=>row.phase).map(row=>[row.phase,row])).values()];
   if(!phases.length)continue;
   const list=el('ul');
   for(const row of phases){
    const item=el('li',row.phase+': ');
    item.append('Day Stem: '+describeNamingLink(row.phase,entry.view.dayStem,row.dayStemRelation)+' ',
     'Month Branch: '+describeNamingLink(row.phase,entry.view.monthBranch,row.monthBranchRelation));
    list.append(item);
   }
   card.append(el('h5',label));
   if(pattern&&pattern.type!=='none'){
    const narrative=el('p',namingFlowSentence(pattern));narrative.className='marker-lens';narrative.dataset.namingKeptFlow=label;
    card.append(narrative);
   }
   card.append(list);
  }
  const presence=namingPersonalPresence(entry.view,entry.otherRows);
  if(presence)card.append(presence);
  const remove=action('Remove');remove.setAttribute('aria-label','Remove '+entry.name+' from this comparison');
  remove.addEventListener('click',()=>{
   heldNames.splice(index,1);renderHeldNames();
   heldStatus.textContent=entry.name+' removed from the comparison.';
   const replacement=held.querySelector('h4')??document.getElementById('naming-entry-title');
   replacement.focus();
  });
  card.append(remove);cards.append(card);
 });
 held.append(cards);
}
function holdNamingComparison(card,view,otherRows,parts,flows){
 if(![...view.sounds,...view.meanings,...(otherRows??[])].some(row=>row.phase))return;
 const current=natal;
 const name=parts.map(p=>p.label).join(' ');
 const key=keptNamingEvidenceKey(parts,view,otherRows);
 const add=action('Keep this name for comparison');add.dataset.keepNamingComparison='';
 card.append(add);
 add.addEventListener('click',()=>{
  if(practiceMode||natal!==current)return;
  if(heldNames.some(entry=>entry.key===key)){
   heldStatus.textContent='This exact comparison is already kept.';return;
  }
  if(heldNames.length>=heldLimit){
   heldStatus.textContent='Keep up to three names. Remove one before adding another.';return;
  }
  heldNames.push({key,name,parts,view,otherRows,flows});renderHeldNames();
  heldStatus.textContent=name+' kept with this chart.';
 });
}
function focusNamingProblem(kind,name,message){
 const field=form.elements[kind+'-'+name];
 for(let parent=field.parentElement;parent&&parent!==form;parent=parent.parentElement)if(parent.tagName==='DETAILS')parent.open=true;
 const title=namingPartLabels[kind];
 field.setAttribute('aria-invalid','true');field.setAttribute('aria-errormessage',status.id);
 status.textContent=title+': '+message;
 field.focus();
}
form.addEventListener('submit',event=>{
 event.preventDefault();result.replaceChildren();status.textContent='';
 if(!practiceMode&&!natal){status.textContent='Calculate a birth chart first.';return;}
 form.querySelectorAll('[aria-invalid]').forEach(clearNamingProblem);
 try{
  const data=new FormData(form);const get=key=>String(data.get(key)??'').trim();
  const keys=get('order')==='family-first'?['family','given','additional']:['given','additional','family'];
  const parts=[],primary=[],alternate=[];
  let hasAlternative=false,hasPrimary=false;
  for(const kind of keys){
   const name=get(kind+'-name'),meaning=get(kind+'-meaning'),phase=get(kind+'-phase');
   const choices=pickers.get(kind).get();
   const chosen=choices.some(Boolean)?choices.map(value=>value||'?').join(' '):'';
   const sound=parseDeclaredOnsetList(get(kind+'-sounds')||chosen),other=parseDeclaredOnsetList(get(kind+'-other'));
   if(!(name||sound.length||other.length||meaning||phase))continue;
   if(Boolean(meaning)!==Boolean(phase)){
    focusNamingProblem(kind,meaning?'phase':'meaning',meaning?'Choose a phase for this meaning.':'Enter the meaning you associate with this phase.');
    return;
   }
   if(other.length&&!sound.length){
    focusNamingProblem(kind,'sounds','Enter the first set of onsets before trying an alternative.');
    return;
   }
   const part={kind,label:name||namingPartLabels[kind],meaning:meaning?{label:meaning,phase}:null};
   const first=sound.length?sound:[null];
   parts.push(part);hasPrimary||=sound.length>0;primary.push(first);alternate.push(other.length?other:first);hasAlternative||=other.length>0;
  }
  if(!parts.length)throw Error('Enter at least one name part and its sounds or meaning.');
  if(!parts.some((part,i)=>part.meaning||[...primary[i],...alternate[i]].some(onset=>onset!==null))){
   status.textContent='There is nothing to compare yet. Pick a first sound or add a meaning. Spelling alone is not interpreted.';
   const firstNamed=keys.find(key=>get(key+'-name'))??'given';
   pickers.get(firstNamed).first.focus();
   return;
  }
  const review=reviewNamingParts(parts.map((part,i)=>({...part,onsets:primary[i]})));
  status.textContent='Compared '+parts.map(p=>p.label).join(' ')+' using only the details you entered.';
  const card=el('section');card.className='hidden-card';
  const alternatives=hasAlternative?compareNamingPronunciations(parts,[primary,alternate]):null;
  let chartView=null,otherRows=null;
  if(!practiceMode&&natal){
   chartView=namingComparisonToNatal(natal,review);
   otherRows=alternatives?namingComparisonToNatal(natal,{sounds:alternatives.variants[1],meanings:{entries:[]}}).sounds:null;
   card.append(renderNamingChartComparison(chartView,parts,otherRows));
  }
  if(hasPrimary)listRows(card,'Declared sounds',review.sounds.entries,review.sounds.adjacent,parts);
  if(parts.some(part=>part.meaning))listRows(card,'Chosen meanings',review.meanings.entries,review.meanings.adjacent,parts);
  if(!hasPrimary)card.append(el('p','No first sounds entered. This result uses meaning only.'));
  if(!parts.some(part=>part.meaning))card.append(el('p','No meaning selected. This result uses sounds only.'));
  if(alternatives){
   listRows(card,'Other declared pronunciation',alternatives.variants[1].entries,alternatives.variants[1].adjacent,parts);
   const boundaries=el('ul');boundaries.dataset.namingPronunciationBoundaries='';
   const variants=alternatives.variants.map(({entries,adjacent})=>({
    entries,edges:adjacent.filter(edge=>edge.acrossNameParts),
   }));
   for(const [index,edge] of alternatives.boundaries.entries()){
    const description=edge.pairStatus==='same-phase-pair'?'same phase pair and relation in both ('+human(edge.stableRelation)+')':
     edge.pairStatus==='same-flow-different-phases'?'same kind of flow ('+human(edge.stableRelation)+'), but the phases change':
     edge.pairStatus==='different-flow'?'relation changes between these pronunciations':
     edge.pairStatus==='different-pairs-with-gap'?'checked phase pairs differ; some pronunciation evidence is missing':'not enough evidence to compare';
    const row=el('li',parts[edge.fromPart].label+' to '+parts[edge.toPart].label+': '+description);
    row.dataset.namingBoundaryPair=edge.pairStatus;
    for(const [n,{entries,edges}] of variants.entries()){
     const {from,to,relation}=edges[index];
     const note=el('p',(n===0?'First pronunciation: ':'Other pronunciation: ')+phaseDirection(entries[from],entries[to],relation));
     note.className='marker-lens';row.append(note);
    }
    boundaries.append(row);
   }
   if(boundaries.childElementCount)card.append(el('h3','Sound at the name boundary'),boundaries);
   const witnesses=namingPartialWitnessSection(alternatives,parts);
   if(witnesses)card.append(witnesses);
   if(alternatives.withinParts?.length){
    const section=details('What changes within one name part?');
    section.dataset.namingWithinPronunciations='';
    section.append(el('p','This compares the same declared syllable positions within each name part. It never aligns pronunciations with different syllable counts.','marker-lens'));
    for(const item of alternatives.withinParts){
     const part=el('section');part.dataset.namingWithinPart=parts[item.part].kind;part.dataset.status=item.status;
     part.append(el('h4',parts[item.part].label));
     if(item.status==='different-syllable-counts'){
      part.append(el('p','The two pronunciations have different syllable counts ('+item.counts.join(' and ')+'). No pairs are aligned.','marker-lens'));
     }else{
      const list=el('ol');
      for(const edge of item.edges){
       const row=el('li','Syllables '+(edge.fromSyllable+1)+' and '+(edge.toSyllable+1)+'.');
       row.dataset.namingWithinPairStatus=edge.pairStatus;
       for(const [n,phases] of edge.phasePairs.entries()){
        const prefix=n===0?'First pronunciation: ':'Other pronunciation: ';
        const sentence=phases?phaseDirection({phase:phases[0]},{phase:phases[1]},edge.relations[n]):'At least one sound phase is not classified.';
        row.append(el('p',prefix+sentence,'marker-lens'));
       }
       list.append(row);
      }
      part.append(list);
     }
     section.append(part);
    }
    card.append(section);
   }
  }
  card.append(el('p','These associations are not a name grade and do not predict outcomes.'));
  if(chartView)holdNamingComparison(card,chartView,otherRows,parts,{
   sound:describeNamingFlow(review.sounds.adjacent),
   meaning:describeNamingFlow(review.meanings.adjacent),
   other:alternatives?describeNamingFlow(alternatives.variants[1].adjacent):null,
  });
  result.append(card);
  status.focus();
 }catch(error){status.textContent=error.message;}
});
form.querySelector('button[type=submit]').disabled=false;
