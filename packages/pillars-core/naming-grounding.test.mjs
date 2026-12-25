import test from 'node:test';import assert from 'node:assert/strict';
import {chart,natalRootExposureFor} from './index.mjs';
import {reviewNamingParts} from './naming-review.mjs';
import {namingNatalContext,namingComparisonToNatal} from './naming-natal-context.mjs';
import {groundedNamingCandidates,groundedNamingView,namingGroundingBasisFor} from './naming-grounding.mjs';
const b=(birthDate,birthTime,dayRule='midnight')=>({birthDate,birthTime,dayRule,zone:'Asia/Seoul'});
const name=reviewNamingParts([{kind:'given',onsets:['b','tʃ','h'],meaning:{label:'river',phase:'Water'}}]);
const read=input=>{const natal=namingNatalContext(input),result=namingComparisonToNatal(natal,name);return {natal,balance:result.balanceContext,basis:natal.groundingBasis,view:result.groundingContext};};
test('same symbolic name and matching role summaries can have different physical natal exposure',()=>{
 const a=read(b('1994-01-04','12:10')),b2=read(b('1994-01-04','14:10'));
 assert.deepEqual(a.balance.confirmed.sound.occurrences,b2.balance.confirmed.sound.occurrences);
 const states=x=>x.balance.confirmed.sound.routes.map(r=>[r.natalState,r.groups]);
 assert.deepEqual(states(a),states(b2));
 const id='month/branch/carryover',x=a.view.confirmed.groundedWitnesses[id],y=b2.view.confirmed.groundedWitnesses[id];
 assert.equal(x.visible.find(p=>p.position==='hour').kind,'exact-stem-exposure');assert.equal(y.visible.find(p=>p.position==='hour').kind,'same-phase-exposure');
 assert.equal(x.nonDayExactExposure,'observed');assert.equal(y.nonDayExactExposure,'checked-absent');
 assert.deepEqual(a.view.confirmed.channels.sound.routeIds,a.balance.confirmed.sound.routes.map(r=>r.id));
});
test('name options reference actual witnessed natal roots but have no physical stem, polarity or Ten God',()=>{
 const {view}=read(b('1994-01-04','12:10'));
 for(const key of ['sound','meaning'])for(const o of view.confirmed.channels[key].occurrences)for(const h of o.options){
  assert.deepEqual(Object.keys(h),['phase','family','natalWitnessIds']);
  assert.ok(h.natalWitnessIds.every(id=>view.confirmed.groundedWitnesses[id]));
 }
});
test('all 13 real unknown-clock candidate signs preserved independently, no confirmed Day or chosen case',()=>{
 const {balance,view}=read(b('1994-03-18','','late-rat'));
 assert.equal(view.confirmed.status,'anchor-withheld');assert.equal(view.confirmed.channels,null);assert.ok(Object.keys(view.confirmed.physicalWitnesses).some(id=>id.startsWith('month/')));assert.ok(Object.keys(view.confirmed.physicalWitnesses).every(id=>!id.startsWith('day/')&&!id.startsWith('hour/')));assert.equal(view.candidates.totalCases,13);
 assert.deepEqual(view.candidates.cases.map(x=>x.chart),balance.candidates.cases.map(x=>x.chart));
 assert.ok(view.candidates.cases.every(x=>x.status==='compared'&&Object.keys(x.physicalWitnesses).length>0));
 assert.equal(new Set(view.candidates.cases.map(c=>JSON.stringify(c.chart))).size,13);
});
test('term-edge nominal Month is never a physical exposure witness; mismatched birth basis rejected',()=>{
 const inp=b('1994-04-05','09:31'),x=read(inp);assert.equal(x.view.confirmed.status,'compared');assert.ok(Object.keys(x.view.confirmed.groundedWitnesses).every(id=>!id.startsWith('month/')));
 const other=natalRootExposureFor(chart(b('1994-04-05','09:30')));
 assert.equal(groundedNamingView(other,x.balance.confirmed).status,'incompatible-natal-basis');
});

test('same exact cached birth basis can be reused for multiple names without changing a candidate or rerunning its calendar',()=>{
 const input=b('1994-03-18','','late-rat'),{basis,balance,view,natal}=read(input),snapshot=JSON.stringify(basis);
 const different=reviewNamingParts([{kind:'given',onsets:['tʃ','b','s'],meaning:{label:'metal',phase:'Metal'}}]);
 const result=namingComparisonToNatal(natal,different),other=result.balanceContext;
 const second=result.groundingContext;assert.equal(JSON.stringify(basis),snapshot);
 assert.equal(second.candidates.status,'compared');assert.deepEqual(second.candidates.cases.map(x=>x.chart),view.candidates.cases.map(x=>x.chart));
 assert.ok(second.candidates.cases.every((c,i)=>JSON.stringify(c.groundedWitnesses)===JSON.stringify(view.candidates.cases[i].groundedWitnesses)));
 assert.notDeepEqual(balance.candidates,other.candidates);
});
test('partial overlapping clock chart sets and duplicate cases fail closed instead of borrowing a case',()=>{
 const late=read(b('1994-03-18','','late-rat')),midnight=read(b('1994-03-18','','midnight'));
 assert.ok(late.balance.candidates.cases.some(x=>midnight.balance.candidates.cases.some(y=>JSON.stringify(x.chart)===JSON.stringify(y.chart))));
 const wrong=groundedNamingCandidates(late.basis,midnight.balance);
 assert.deepEqual(wrong.candidates,{status:'incompatible-natal-basis',totalCases:null,cases:null});
 const duplicate=structuredClone(late.balance);duplicate.candidates.cases[0]=duplicate.candidates.cases[1];
 assert.equal(groundedNamingCandidates(late.basis,duplicate).candidates.status,'incompatible-natal-basis');
 const missing=structuredClone(late.balance);missing.candidates.cases.pop();
 assert.equal(groundedNamingCandidates(late.basis,missing).candidates.status,'incompatible-natal-basis');
});

test('duplicate physical basis cannot silently choose the last chart',()=>{
 const {basis,balance}=read(b('1994-03-18','','late-rat'));const extra={...basis,candidates:[...basis.candidates,basis.candidates[0]]};assert.equal(groundedNamingCandidates(extra,balance).candidates.status,'incompatible-natal-basis');
});

test('positive local forward flow can coexist while a neutral or unknown sound leaves whole pronunciation unconfirmed',()=>{
 const ctx=namingNatalContext(b('2000-08-11','00:10'));
 const run=onsets=>namingComparisonToNatal(ctx,reviewNamingParts([{kind:'given',onsets}])).balanceContext.confirmed.soundFlow.routes.find(r=>r.id==='authority-peer');
 let result=run(['tʃ','','b','s']);assert.equal(result.withForwardEdge.status,'coexists');assert.equal(result.allEdgesForward.status,'not-applicable');
 result=run(['tʃ',null,'b','s']);assert.equal(result.withForwardEdge.status,'coexists');assert.equal(result.allEdgesForward.status,'unconfirmed');
 result=run(['tʃ','b','s']);assert.equal(result.withForwardEdge.status,'coexists');assert.equal(result.allEdgesForward.status,'coexists');
 result=run(['tʃ','h','s']);assert.equal(result.withForwardEdge.status,'separate-only');assert.equal(result.allEdgesForward.status,'not-observed');
});
