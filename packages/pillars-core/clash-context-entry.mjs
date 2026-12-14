import {chart,ZONES} from './index.mjs';
import {studyClashContext} from './clash-context.mjs';
const inputs=[
 {name:'24 March 1994 · 18:10',birthDate:'1994-03-24',birthTime:'18:10'},
 {name:'12 March 1994 · 06:10',birthDate:'1994-03-12',birthTime:'06:10'},
 {name:'24 March 1994 · 12:10',birthDate:'1994-03-24',birthTime:'12:10'},
 {name:'24 March 1994 · unknown time',birthDate:'1994-03-24',birthTime:''},
 {name:'10 March 1992 · 06:10',birthDate:'1992-03-10',birthTime:'06:10'},
];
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
const panel=(item,num)=>{
 const a=el('article');a.className='study-card';
 a.append(el('h2',num+' · '+item.name));
 let c;
 try{c=chart({zone:'Asia/Seoul',...item});}
 catch(e){
  const status=el('p',e.message||'Check the birth date and time.');status.setAttribute('role','alert');
  a.append(el('h3','Birth input needs attention'),status);
  return a;
 }
 const result=studyClashContext(c.pillars,...document.querySelector('#focus').value.split(':'));
 if(c.pillars)a.append(el('p',c.zone+' · '+Object.entries(c.pillars).map(([pos,p])=>pos+': '+(p?.branch??'unknown')).join(' / ')));
 else a.append(el('p',c.zone+' · More than one set of natal pillars is possible.'));
 const focus=result.evidence.fixedClash[0];
 a.append(el('h3',names[result.reason]??result.reason));
 if(focus)a.append(el('p','Fixed observation: '+focus.positions.map((p,k)=>p+' '+focus.signs[k]).join(' ↔ ')));
 const summary=rows=>rows.length?rows.map(row=>row.ruleId+': '+row.positions.map((p,k)=>p+' '+row.signs[k]).join(' / ')).join('; '):'None in the known positions';
 for(const row of result.evidence.byEndpoint){
  a.append(el('h4',row.position+' position'));
  const d=el('dl');
  d.append(el('dt','Repeat'),el('dd',summary(row.repeats)),el('dt','Coexisting connection'),el('dd',summary(row.connections)));
  if(row.other.length)d.append(el('dt','Other observed relationships'),el('dd',summary(row.other)));
  a.append(d);
 }
 if(result.question)a.append(el('h4','Question to explore'),el('p',result.question));
 else if(result.status==='withheld')a.append(el('p','Known structure remains visible where available. Missing information can change the interpretation, so no reflection question is selected.'));
 a.append(el('small','Rule profile: '+result.profile));
 return a;
};
const first=document.querySelector('#first'),second=document.querySelector('#second');
for(const sel of [first,second])inputs.forEach((item,i)=>{const option=el('option',item.name);option.value=i;sel.append(option);});
second.value='1';
let customInput=null;
const customForm=document.querySelector('#custom-chart');
const zones=document.querySelector('#zones');
for(const zone of ZONES){const option=el('option',zone);option.value=zone;zones.append(option);}
function render(){document.querySelector('#result').replaceChildren(panel(inputs[first.value],'A'),panel(customInput||inputs[second.value],'B'));}
first.addEventListener('change',render);
second.addEventListener('change',()=>{customInput=null;render();});
document.querySelector('#focus').addEventListener('change',render);
customForm.addEventListener('submit',event=>{
 event.preventDefault();
 customInput={name:'Custom date',...Object.fromEntries(new FormData(customForm))};
 render();
});
render();
