import {compareNamingPronunciations,parseDeclaredOnsetList,reviewNamingParts,supportedNamingOnsets} from './naming-review.mjs';
import {namingSoundChoices} from './naming-sound-choices.mjs';

const form=document.getElementById('naming-form');
const result=document.getElementById('naming-result'),status=document.getElementById('naming-status');
const el=(tag,text)=>{const n=document.createElement(tag);if(text!=null)n.textContent=text;return n;};
const label=(text,field)=>{const group=el('label',text);group.append(field);return group;};
const namingPartLabels={given:'Given name',family:'Family name',additional:'Additional name'};
const phases=['Wood','Fire','Earth','Metal','Water'];
const meaningExamples=[
 ['Wood','Growth or renewal'],['Fire','Warmth or expression'],['Earth','Stability or care'],
 ['Metal','Clarity or precision'],['Water','Adaptability or depth'],
];
const pickers=new Map();
function action(text){const button=el('button',text);button.type='button';return button;}
function details(text){
 const node=el('details');node.className='tg-trace';node.append(el('summary',text));return node;
}
for(const [key,title] of [['given','Given name'],['family','family name'],['additional','additional name']]){
 const part=el('fieldset');part.className='naming-part';part.append(el('legend',title[0].toUpperCase()+title.slice(1)));
 const advanced=details('Enter phonetics or compare pronunciations');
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
 const source=el('small','If you enter phonetics here, they replace the sound choices above.');
 source.id=key+'-manual-override';
 advanced.append(source);
 for(const [id,text,hint] of [['name','Name','Name as written'],['sounds','First sounds in phonetic notation','m n'],['other','Other pronunciation (optional)','g m'],['meaning','Meaning or association','e.g. growing, sheltering']]){
  const input=el('input');input.name=key+'-'+id;input.placeholder=hint;input.maxLength=80;
  if(id==='sounds'||id==='other')input.setAttribute('aria-describedby','naming-sound-format '+source.id);
  (id==='name'?part:id==='meaning'?meaningFields:advanced).append(label(text,input));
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
 el('p','An onset is the first consonant sound of a syllable, not its first written letter. For example, the sound /m/ at the start of “map” is written m here.'),
 el('p','The symbolic phase assignments below belong to this experiment. Sounds outside the list are shown without a phase.'));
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
const practice=action('Load a pronunciation example');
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
function phaseDirection(a,b,relation){
 return {
  'same-phase':'Both are '+a.phase+'.',
  'forward-generation':a.phase+' generates '+b.phase+' in this order.',
  'reverse-generation':b.phase+' generates '+a.phase+' in the opposite direction.',
  'forward-restraint':a.phase+' restrains '+b.phase+' in this order.',
  'reverse-restraint':b.phase+' restrains '+a.phase+' in the opposite direction.',
 }[relation]??'At least one phase is unresolved.';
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
  if(hasPrimary)listRows(card,'Declared sounds',review.sounds.entries,review.sounds.adjacent,parts);
  if(parts.some(part=>part.meaning))listRows(card,'Chosen meanings',review.meanings.entries,review.meanings.adjacent,parts);
  if(!hasPrimary)card.append(el('p','No first sounds entered. This result uses meaning only.'));
  if(!parts.some(part=>part.meaning))card.append(el('p','No meaning selected. This result uses sounds only.'));
  if(hasAlternative){
   const alternatives=compareNamingPronunciations(parts,[primary,alternate]);
   listRows(card,'Other declared pronunciation',alternatives.variants[1].entries,alternatives.variants[1].adjacent,parts);
   const boundaries=el('ul');boundaries.dataset.namingPronunciationBoundaries='';
   const variants=alternatives.variants.map(({entries,adjacent})=>({
    entries,edges:adjacent.filter(edge=>edge.acrossNameParts),
   }));
   for(const [index,edge] of alternatives.boundaries.entries()){
    const row=el('li',parts[edge.fromPart].label+' to '+parts[edge.toPart].label+': '+
     (edge.stableRelation?'same phase relation in both ('+human(edge.stableRelation)+')':edge.status==='differs'?'relation changes between these pronunciations':'not enough evidence to compare'));
    for(const [n,{entries,edges}] of variants.entries()){
     const {from,to,relation}=edges[index];
     const note=el('p',(n===0?'First pronunciation: ':'Other pronunciation: ')+phaseDirection(entries[from],entries[to],relation));
     note.className='marker-lens';row.append(note);
    }
    boundaries.append(row);
   }
   if(boundaries.childElementCount)card.append(el('h3','Sound at the name boundary'),boundaries);
  }
  card.append(el('p','These associations are not a name grade and do not predict outcomes.'));
  result.append(card);
  status.focus();
 }catch(error){status.textContent=error.message;}
});
form.querySelector('button[type=submit]').disabled=false;
