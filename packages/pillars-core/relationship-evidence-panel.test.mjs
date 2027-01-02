import test from 'node:test';import assert from 'node:assert/strict';
import {renderRelationshipEvidencePanel} from './relationship-evidence-panel.mjs';
import {createRelationshipEvidenceWorkerHandler} from './relationship-evidence-worker.mjs';
import {prepareRelationshipEvidenceOverview} from './relationship-evidence-overview.mjs';
class El extends EventTarget{
 constructor(tag){super();this.tagName=tag;this.children=[];this.dataset={};this.attributes={};this.className='';this.open=false;this.value='';this.hidden=false;this.isConnected=true;this._text='';}
 append(...xs){for(const x of xs){this.children.push(x);if(x instanceof El)x.parentNode=this;}}
 replaceChildren(...xs){this.children=[];this.append(...xs);}
 setAttribute(k,v){this.attributes[k]=v;}
 get textContent(){return this._text+this.children.map(x=>typeof x==='string'?x:x.textContent).join('');}
 set textContent(x){this._text=String(x);this.children=[];}
}
class FakeWorker extends EventTarget{
 constructor(){super();this.terminated=false;this.requests=[];this.handler=createRelationshipEvidenceWorkerHandler(data=>{if(this.terminated)return;const e=new Event('message');Object.defineProperty(e,'data',{value:data});this.dispatchEvent(e);});}
 postMessage(data){this.requests.push(data);queueMicrotask(()=>{if(!this.terminated)this.handler(data);});}
 terminate(){this.terminated=true;}
}
const flatten=e=>[e,...e.children.filter(x=>x instanceof El).flatMap(flatten)],by=(e,k)=>flatten(e).filter(x=>Object.hasOwn(x.dataset,k)),A={birthDate:'1991-10-13',birthTime:'00:10',zone:'Asia/Seoul',dayRule:'midnight'},B={...A,birthDate:'1994-04-05',birthTime:'09:31'},C={...A,birthDate:'1994-02-14',birthTime:'10:10'},tick=()=>new Promise(resolve=>setImmediate(resolve));
async function until(f){for(let i=0;i<30;i++){if(f())return;await tick();}throw Error('asynchronous render did not settle');}
function mount(a=A,b=C){
 let lang='ko',valid=true,worker=null;const watchers=[new El('form'),new El('form')],bindings=[];globalThis.document=new EventTarget();document.createElement=tag=>new El(tag);
 const localText=(tag,fn,cls)=>{const e=new El(tag);e.className=cls??'';const draw=()=>{e.textContent=fn(lang);};bindings.push(draw);draw();return e;};
 const root=renderRelationshipEvidencePanel(a,b,{localText,locale:()=>lang,isCurrent:()=>valid,watch:watchers,workerFactory:()=>worker=new FakeWorker()});
 return {root,watchers,get worker(){return worker;},setLanguage(l){lang=l;for(const draw of bindings)draw();document.dispatchEvent(new Event('jeong:site-language'));},invalidate(){valid=false;watchers[0].dispatchEvent(new Event('input'));}};
}
test('relationship primary overview is lazy and prepares the worker only when opened; all directional fields and details remain selectable',async()=>{
 const a=mount(),r=a.root,answer=by(r,'relationshipEvidenceResult')[0];assert.equal(answer.children.length,0);assert.equal(a.worker,null);r.open=true;r.dispatchEvent(new Event('toggle'));await until(()=>answer.dataset.relationshipEvidenceRecipients==='2');
 const oracle=prepareRelationshipEvidenceOverview(A,C),issued=oracle.issue({locale:'ko',maxConditions:2048}),v=issued.overview(),cards=by(r,'relationshipEvidenceDirection');assert.equal(cards.length,2);let fields=0,conditions=0;
 for(const [j,card] of cards.entries()){const side=v.recipients[j];assert.equal(card.dataset.relationshipEvidenceDirection,side.recipient);const fs=by(card,'relationshipEvidenceField')[0],cs=by(card,'relationshipEvidenceCondition')[0];assert.deepEqual(fs.children.map(x=>x.value),side.fields.map(x=>x.fieldId));fields+=side.fields.length;const f=side.fields.find(x=>x.conditionCount>0);fs.value=f.fieldId;fs.dispatchEvent(new Event('change'));assert.deepEqual(cs.children.map(x=>x.value),f.conditionIds);conditions+=f.conditionCount;const d=flatten(card).find(x=>x.tagName==='details');d.open=true;d.dispatchEvent(new Event('toggle'));const detail=by(card,'relationshipEvidenceConditionDetail')[0],ref=issued.readCondition({conditionId:cs.value}).condition;await until(()=>ref.groups.every(g=>detail.textContent.includes(g.sourceText)));assert.ok(ref.axisResults.every(x=>detail.textContent.includes(x.title)));}
 const selected=by(cards[0],'relationshipEvidenceCondition')[0].value;for(const lang of ['en','ja','ko']){a.setLanguage(lang);await until(()=>answer.dataset.relationshipEvidenceRecipients==='2'&&by(r,'relationshipEvidenceDirection').length===2);const c=by(r,'relationshipEvidenceDirection')[0];assert.equal(by(c,'relationshipEvidenceCondition')[0].value,selected);assert.equal(a.worker.requests.filter(x=>x.type==='init').length,1);}
 console.log(JSON.stringify({directions:2,fields,selectedConditions:conditions,locales:3,workerInit:1}));
});
test('stale edit terminates worker and prevents late responses from displaying old evidence',async()=>{
 const a=mount(A,B),r=a.root;r.open=true;r.dispatchEvent(new Event('toggle'));await until(()=>a.worker!==null);a.invalidate();await tick();assert.equal(a.worker.terminated,true);assert.equal(by(r,'relationshipEvidenceDirection').length,0);assert.match(by(r,'relationshipEvidenceResult')[0].textContent,/다시 비교/);a.setLanguage('en');assert.match(by(r,'relationshipEvidenceResult')[0].textContent,/Compare again/);r.dispatchEvent(new Event('toggle'));await tick();assert.equal(by(r,'relationshipEvidenceDirection').length,0);
});

test('direct roles still render in a field without a named condition and no empty input remains, including partial physical absence',async()=>{
 const a=mount(A,B),r=a.root,answer=by(r,'relationshipEvidenceResult')[0];r.open=true;r.dispatchEvent(new Event('toggle'));await until(()=>answer.dataset.relationshipEvidenceRecipients==='2');
 const v=prepareRelationshipEvidenceOverview(A,B).issue({locale:'ko',maxConditions:2048}).overview(),cards=by(r,'relationshipEvidenceDirection');assert.equal(v.pairCount,2);
 for(const [j,c] of cards.entries()){
  const side=v.recipients[j],fs=by(c,'relationshipEvidenceField')[0],cs=by(c,'relationshipEvidenceCondition')[0],label=cs.parentNode;
  for(const f of side.fields){fs.value=f.fieldId;fs.dispatchEvent(new Event('change'));const panel=by(c,'relationshipDirectRoles')[0],actual=by(panel,'relationshipDirectRole').map(x=>[x.dataset.relationshipDirectRole,x.dataset.relationshipDirectAll]);assert.deepEqual(actual,f.directRoles.map(x=>[x.role.id,String(x.counts===v.pairCount)]));assert.equal(by(panel,'relationshipDirectAbsent').length,f.directRoles.length?0:1);assert.equal(by(panel,'relationshipDirectPartialAbsent').length,f.directRoles.length&&f.physicalCoverage.counts['checked-absent']>0?1:0);assert.equal(label.hidden,!f.conditionCount);assert.equal(label.attributes.style,f.conditionCount?'':'display:none');assert.deepEqual(cs.children.map(x=>x.value),f.conditionIds);}
 }
 assert.ok(v.recipients[0].fields.some(f=>f.directRoles.length&&f.physicalCoverage.counts['checked-absent']>0));assert.ok(v.recipients[1].fields.some(f=>f.directRoles.length&&!f.conditionCount));
});
