import test from 'node:test';import assert from 'node:assert/strict';
import {renderFortuneEvidencePanel} from './fortune-evidence-panel.mjs';
import {prepareFortuneEvidenceOverview} from './fortune-evidence-overview.mjs';
class El extends EventTarget{
 constructor(tag){super();this.tagName=tag;this.children=[];this.dataset={};this.attributes={};this.className='';this.open=false;this.value='';this.isConnected=true;this._text='';}
 append(...xs){for(const x of xs)this.children.push(x);}
 replaceChildren(...xs){this.children=[];this.append(...xs);}
 setAttribute(k,v){this.attributes[k]=v;}
 get textContent(){return this._text+this.children.map(x=>typeof x==='string'?x:x.textContent).join('');}
 set textContent(x){this._text=String(x);this.children=[];}
}
const flatten=e=>[e,...e.children.filter(x=>x instanceof El).flatMap(flatten)],by=(e,k)=>flatten(e).filter(x=>Object.hasOwn(x.dataset,k)),birth={birthDate:'1991-10-13',birthTime:'00:10',zone:'Asia/Seoul',dayRule:'midnight'},obs={date:'2010-07-18',time:'04:00',zone:'Asia/Seoul'};
function mount(input=birth,direction='forward'){
 let lang='ko',valid=true;const watchers=[new El('form'),new El('form')],bindings=[];globalThis.document={createElement:tag=>new El(tag)};
 const localText=(tag,fn,cls)=>{const e=new El(tag);e.className=cls??'';const draw=()=>{e.textContent=fn(lang);};bindings.push(draw);draw();return e;};
 const root=renderFortuneEvidencePanel(input,obs,direction,{localText,locale:()=>lang,isCurrent:()=>valid,watch:watchers});
 return {root,watchers,setLanguage(l){lang=l;for(const draw of bindings)draw();},invalidate(){valid=false;watchers[0].dispatchEvent(new Event('input'));}};
}
test('existing timing disclosure is lazy, keeps all four levels and exact selectable source conditions',()=>{
 const a=mount(),r=a.root,answer=by(r,'fortuneEvidenceResult')[0];assert.equal(answer.children.length,0);r.open=true;r.dispatchEvent(new Event('toggle'));
 const oracle=prepareFortuneEvidenceOverview(birth,obs,{direction:'forward'}).issue({locale:'ko',maxConditions:2048}).overview();assert.equal(answer.dataset.fortuneEvidencePeriodCount,'4');const cards=by(r,'fortuneEvidenceLevel');assert.deepEqual(cards.map(c=>c.dataset.fortuneEvidenceLevel),['daeun','seun','wolun','ilun']);let options=0,actualDetails=0;
 for(const [j,c] of cards.entries()){const v=oracle.levels[j],select=by(c,'fortuneEvidenceCondition')[0];assert.ok(c.textContent.includes(v.title));if(!v.conditionCount){assert.ok(c.textContent.includes(v.emptyNote));continue;}assert.deepEqual(select.children.slice(1).map(x=>x.value),v.conditionIds);options+=v.conditionCount;const detail=by(c,'fortuneEvidenceConditionDetail')[0];select.value=v.conditionIds[0];select.dispatchEvent(new Event('change'));const read=prepareFortuneEvidenceOverview(birth,obs,{direction:'forward'}).issue({locale:'ko',maxConditions:2048}).readCondition({conditionId:select.value}).condition;assert.ok(detail.textContent.includes(read.label));assert.ok(read.groups.every(g=>detail.textContent.includes(g.sourceText)));actualDetails++;}
 for(const lang of ['en','ja','ko']){a.setLanguage(lang);const v=prepareFortuneEvidenceOverview(birth,obs,{direction:'forward'}).issue({locale:lang,maxConditions:2048}).overview();assert.ok(cards.every((c,i)=>c.textContent.includes(v.levels[i].title)));assert.equal(answer.dataset.fortuneEvidencePeriodCount,'4');}
 console.log(JSON.stringify({levels:cards.length,options,actualDetails,locales:3}));
});
test('changing the birth or observation invalidates visible details immediately and prevents stale readback',async()=>{
 const a=mount(),r=a.root; r.open=true;r.dispatchEvent(new Event('toggle'));assert.equal(by(r,'fortuneEvidenceLevel').length,4);a.invalidate();await new Promise(queueMicrotask);assert.equal(by(r,'fortuneEvidenceLevel').length,0);assert.match(by(r,'fortuneEvidenceResult')[0].textContent,/다시 조회/);r.dispatchEvent(new Event('toggle'));assert.equal(by(r,'fortuneEvidenceLevel').length,0);a.setLanguage('en');assert.match(by(r,'fortuneEvidenceResult')[0].textContent,/Calculate again/);
});
test('unresolved birth-rule direction is never passed as a fixed forward or reverse inference',()=>{
 const a=mount({...birth,birthTime:''},'birth-rule');a.root.open=true;a.root.dispatchEvent(new Event('toggle'));const first=by(a.root,'fortuneEvidenceLevel')[0];assert.ok(first);assert.match(first.textContent,/대운/);assert.match(first.textContent,/확정할 수 없습니다/);
});
