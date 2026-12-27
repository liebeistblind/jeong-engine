import assert from 'node:assert/strict';import test from 'node:test';
import {chart,hiddenStemsFor,natalStructuralStrengthFor,natalStructuralStrengthPossibilitiesFor,STRENGTH_MODELS} from './index.mjs';
import {strengthBand} from './natal-structural-strength.mjs';
import {strengthUncertaintyMatrix} from './natal-strength-uncertainty.mjs';
const phases=['Wood','Fire','Earth','Metal','Water'],pos=['year','month','day','hour'],raw={principal:3,intermediate:2,carryover:1};
const sign=(a,b)=>a===b||phases[(phases.indexOf(b)+1)%5]===a?1:-1;
function checkOracle(p,excluded={excludedBranches:[],excludedStems:[]}){
 const hidden=Object.fromEntries(pos.map(k=>[k,hiddenStemsFor(p[k].branch)]));
 let n=0;for(const k of pos){if(excluded.excludedBranches?.includes(k+'/branch'))continue;const d=hidden[k].reduce((a,x)=>a+raw[x.role],0);for(const h of hidden[k])n+=60*raw[h.role]/d*sign(p.day.stemElement,h.element);}
 const hs=pos.filter(k=>!excluded.excludedBranches?.includes(k+'/branch')).flatMap(k=>hidden[k]);
 for(const k of ['year','month','hour'])if(!excluded.excludedStems?.includes(k+'/stem'))n+=(hs.some(h=>h.stem===p[k].stem)?30:hs.some(h=>h.element===p[k].stemElement)?20:5)*sign(p.day.stemElement,p[k].stemElement);
 return n;
}
test('core structural model preserves physical root units and explicit counterfactual contacts',()=>{
 let charts=0,scenarios=0;
 for(let y=1988;y<=2024;y+=4)for(let m=1;m<=12;m++)for(const birthTime of ['02:10','10:10','18:10']){
  const birthDate=y+'-'+String(m).padStart(2,'0')+'-18',c=chart({birthDate,birthTime,zone:'Asia/Seoul'}),s=natalStructuralStrengthFor(c);charts++;
  const expected=checkOracle(c.pillars);assert.equal(s.baseline.result.numerator,expected);assert.equal(s.baseline.result.grade,strengthBand(expected).grade);assert.equal(s.baseline.season.state,c.seasonalPhase.state);
  assert.equal(s.baseline.reasonTrace.weightStatus,'proposed');assert.equal(s.baseline.reasonTrace.actualStrength,'not-established');
  for(const x of s.scenarios){assert.equal(x.after.numerator,checkOracle(c.pillars,x.excluded));assert.equal(x.status,'counterfactual-only');scenarios++;}
  assert.equal(s.modelSensitivity.results.length,3);
 }
 assert.equal(charts,360);assert.ok(scenarios>500);
});
test('public possible-chart API holds either chart or weighting fixed, unknown minute stays withheld',()=>{
 const q=natalStructuralStrengthPossibilitiesFor({birthDate:'1994-04-05',zone:'Asia/Seoul',dayRule:'late-rat'});
 assert.equal(q.candidates.length,14);assert.equal(q.axes.coverage.checked,42);assert.equal(q.axes.activeClock.state,'varies');
 assert.ok(q.axes.weightsByChart.some(x=>x.state==='varies'));
 const a=natalStructuralStrengthPossibilitiesFor({birthDate:'1994-04-05',birthTime:'09:31',zone:'Asia/Seoul'});
 assert.equal(a.candidates,null);assert.equal(a.baseline.baseline.status,'withheld');assert.equal(a.axes.activeClock.state,'withheld');assert.equal(a.axes.weightSummary,'withheld');
 const k=natalStructuralStrengthPossibilitiesFor({birthDate:'1988-06-12',birthTime:'10:10',zone:'Asia/Seoul'});
 assert.equal(k.axes.activeClock.state,'single');assert.equal(k.axes.coverage.checked,3);
 const standard=natalStructuralStrengthPossibilitiesFor({birthDate:'1988-06-12',birthTime:'10:10',zone:'Asia/Seoul',dayRule:'midnight',birthLongitude:127.5});
 assert.equal(standard.baseline.baseline.result.numerator,190);assert.equal(standard.baseline.baseline.result.grade,'jung-gang');assert.equal(standard.axes.weightSummary,'varies');
 const recorded=natalStructuralStrengthPossibilitiesFor({birthDate:'1988-06-12',birthTime:'10:10',zone:'Asia/Seoul',dayRule:'midnight',birthLongitude:null});
 assert.equal(recorded.baseline.baseline.result.numerator,210);assert.equal(recorded.axes.weightSummary,'stable');

});
test('weight and clock axes distinguish equal marginal distributions',()=>{
 const make=xs=>strengthUncertaintyMatrix({chartIds:['a','b'],profileIds:['x','y'],activeProfile:'x',observations:xs.flatMap((r,i)=>r.map((grade,j)=>({chartId:['a','b'][i],profileId:['x','y'][j],grade})))});
 const a='sin-yak',b='sin-wang';
 assert.deepEqual([make([[a,a],[b,b]]).clockSummary,make([[a,a],[b,b]]).weightSummary],['varies','stable']);
 assert.deepEqual([make([[a,b],[a,b]]).clockSummary,make([[a,b],[a,b]]).weightSummary],['stable','varies']);
 assert.equal(make([[a,null],[b,b]]).weightsByChart[0].state,'withheld');
});

test('exported proposed profile definitions cannot be mutated by a consumer',()=>{
 assert.ok(Object.isFrozen(STRENGTH_MODELS)&&STRENGTH_MODELS.every(m=>Object.isFrozen(m)&&Object.isFrozen(m.hidden)&&Object.isFrozen(m.visible)));
 assert.throws(()=>{STRENGTH_MODELS[0].hidden.principal=99;},TypeError);
 assert.throws(()=>{STRENGTH_MODELS[1].visible['exact-root']=1;},TypeError);
 assert.equal(STRENGTH_MODELS[0].hidden.principal,3);
});
