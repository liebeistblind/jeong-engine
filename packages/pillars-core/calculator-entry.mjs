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
 const title=node('h3',null,'title'), position=node('a',key);
 position.href='reading.html#position-'+key;
 position.setAttribute('aria-label','About the '+key+' position');
 title.append(position);
 h.append(title,node('p',p?.pillar||'Unknown','roman'));
 if(p){
  const refs=node('p',null,'pillar-refs');
  for(const [type, label] of [['stem',p.stem],['branch',p.branch]]){
   const a=node('a',type==='stem'?'Stem':'Branch'); a.href=(type==='stem'?'stems.html#':'branches.html#')+type+'-'+label.toLowerCase();
   a.setAttribute('aria-label','Read about '+label+' (the '+key+' '+type+')');
   refs.append(a);
  }
  const g=node('p',p.characters,'ideographs');g.lang='zh-Hant';
  h.append(g,node('p',p.stemPolarity+' '+p.stemElement+' · '+p.branchPolarity+' '+p.branchElement,'detail'),refs);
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
 const trace=get("calendar-trace"); trace.hidden=true;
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
  const {solarBoundary}=result;
  if(solarBoundary){
   const fmt=new Intl.DateTimeFormat("en-GB",{timeZone:result.zone,day:"numeric",month:"short",year:"numeric",hour:"2-digit",minute:"2-digit",hourCycle:"h23"});
   const show=utc=>fmt.format(new Date(utc));
   get("trace-detail").textContent=solarBoundary.previous+" ("+show(solarBoundary.previousUtc)+") to "+solarBoundary.next+" ("+show(solarBoundary.nextUtc)+"), local time in "+result.zone+".";
   trace.hidden=false;
  }
  const summary=result.summary;
  counts('phases',summary.phases);counts('polarity',summary.polarity);
  distribution.hidden=false;
 }catch(e){status.textContent=e.message||'Chart could not be calculated.';}
}
form.addEventListener('submit',event=>{event.preventDefault();update();});
form.querySelector('button[type="submit"]').disabled=false;
update();
