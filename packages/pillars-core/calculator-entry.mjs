import { chart } from './index.mjs';
import { normalizeBirthFields } from './birth-fields.mjs';
const get=id=>document.getElementById(id);
const form=get('chart-form');
function node(tag, text, cls){
 const el=document.createElement(tag);
 if(text!==null&&text!==undefined)el.textContent=text;
 if(cls)el.className=cls;
 return el;
}
function card(key,p){
 const h=node('article',null,'pillar-card '+key);
 h.append(node('h3',key,'title'),node('p',p?.pillar||'Unknown','roman'));
 if(p){
  const g=node('p',p.characters,'ideographs');g.lang='zh-Hant';
  h.append(g,node('p',p.stemPolarity+' '+p.stemElement+' · '+p.branchPolarity+' '+p.branchElement,'detail'));
 }
 return h;
}
function counts(id,values){
 get(id).replaceChildren(...Object.entries(values).map(([k,v])=>{
   const d=node('div');d.append(node('dt',k),node('dd',v));return d;
 }));
}
function update(){
 const pills=get('pillars'),status=get('calc-status'),distribution=get('distribution');
 pills.replaceChildren();distribution.hidden=true;
 try{
  const input=Object.fromEntries(new FormData(form));
  Object.assign(input,normalizeBirthFields(get('birth-date').value,get('birth-time').value));
  const result=chart(input);
  get('birth-date').value=input.birthDate;
  get('birth-time').value=input.birthTime;
  status.textContent=result.note;
  if(!result.pillars){
   const list=node('ul',null,'alternatives');
   for(const p of result.alternatives)list.append(node('li','Year '+p.year+' · Month '+p.month+' · Day '+p.day));
   pills.append(list);return;
  }
  pills.replaceChildren(...Object.entries(result.pillars).map(([k,v])=>card(k,v)));
  const summary=result.summary;
  counts('phases',summary.phases);counts('polarity',summary.polarity);
  distribution.hidden=false;
 }catch(e){status.textContent=e.message||'Chart could not be calculated.';}
}
form.addEventListener('submit',event=>{event.preventDefault();update();});
form.querySelector('button[type="submit"]').disabled=false;
update();
