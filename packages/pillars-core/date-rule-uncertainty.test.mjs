import test from 'node:test';
import assert from 'node:assert/strict';
import {compareOccupiedDateRuleDurations as reduce} from './date-occupied-rule-duration.mjs';
const levels=['seun','wolun','ilun'],origin=Date.parse('2024-03-08T00:00:00Z');
function booking(states,durations){
 let start=origin;
 const slices=states.map((values,i)=>{
  const elapsedMs=durations[i],end=start+elapsedMs;
  const natalEvidence=Object.fromEntries(values.map((sign,j)=>[levels[j],sign==='?'?null:{branch:{
   natal:'Ja',observed:sign==='-'?'Myo':sign,matches:['Jin','Sin'].includes(sign)?[{category:'structural-relation',id:'half-combination',label:'Half combination'}]:[],
  }}]));
  const result={startUtc:new Date(start).toISOString(),endExclusiveUtc:new Date(end).toISOString(),elapsedMs,natalEvidence};
  start=end;return result;
 });
 return {status:states.flat().includes('?')?'partial':'checked',slices};
}
test('all pairs of synthetic rule evidence preserve independent lower and upper time bounds',()=>{
const stats={qualifying:0,withheld:0};
const groups=['?','-','Jin','Sin'].flatMap(a=>['?','-','Jin','Sin'].flatMap(b=>['?','-','Jin','Sin'].map(c=>[a,b,c])));
for(const x of groups)for(const y of groups){
 const out=reduce({first:booking([x],[7]),second:booking([y],[11])}).ruleFamilies;
 const signs=new Set([...x,...y].filter(s=>s==='Jin'||s==='Sin'));
 if(signs.size<2){assert.equal(out.length,0);stats.withheld++;continue;}
 assert.equal(out.length,1);stats.qualifying++;
 const bounds=(a,n)=>a.some(s=>s==='Jin'||s==='Sin')?{observedMs:n,upperMs:n}:a.includes('?')?{observedMs:0,upperMs:n}:{observedMs:0,upperMs:0};
 const f=bounds(x,7),s=bounds(y,11);
 const expected=f.observedMs>s.upperMs?'first-longer':s.observedMs>f.upperMs?'second-longer':f.observedMs!==f.upperMs||s.observedMs!==s.upperMs?'ordering-unresolved':'equal-checked';
 assert.deepEqual(out[0].durationBounds,{first:f,second:s,comparison:expected});
 const limited=expected!=='ordering-unresolved'?undefined:f.upperMs===s.observedMs?'first':s.upperMs===f.observedMs?'second':undefined;
 assert.equal(out[0].durationCannotBeLonger,limited);
 const share=f.observedMs*11>s.upperMs*7?'first-larger-share':s.observedMs*7>f.upperMs*11?'second-larger-share':f.observedMs!==f.upperMs||s.observedMs!==s.upperMs?'ordering-unresolved':'equal-checked-share';
 assert.equal(out[0].windowFractions.comparison,share);
}
assert.deepEqual(stats,{qualifying:2702,withheld:1394});
});

test('coincident signs and unchecked time do not produce a confirmed tie',()=>{
const [r]=reduce({first:booking([['Jin','Sin','?'],['?','-','-']],[7,11]),second:booking([['Sin','?','-'],['-','-','-']],[7,11])}).ruleFamilies;
assert.deepEqual(r.durationBounds,{first:{observedMs:7,upperMs:18},second:{observedMs:7,upperMs:7},comparison:'ordering-unresolved'});
assert.equal(r.windowFractions.comparison,'ordering-unresolved');
assert.equal(r.durationCannotBeLonger,'second');
});

test('rule-family spans preserve changes in coverage and never bridge an unverified gap',()=>{
 const first=booking([['Jin','-','-'],['Jin','?','-'],['?','-','-'],['Jin','-','-'],['Jin','-','-'],['Jin','-','Sin']],[5,7,3,9,11,13]);
 const second=booking([['Sin','-','-']],[48]);
 const [row]=reduce({first,second}).ruleFamilies;
 assert.deepEqual(row.first.spans.map(s=>[s.elapsedMs,s.partial,s.sources.map(x=>x.sign)]),[
  [5,false,['Jin']],[7,true,['Jin']],[20,false,['Jin']],[13,false,['Jin','Sin']],
 ]);
 assert.equal(Date.parse(row.first.spans[2].startUtc)-Date.parse(row.first.spans[1].endExclusiveUtc),3);
 assert.deepEqual(row.durationBounds.first,{observedMs:45,upperMs:48});
});

test('touching support from changed periods stays one run; uncertain gaps never become checked matches',()=>{
 const a=booking([['Jin','-','-'],['-','Jin','-'],['?','-','-'],['-','-','Jin']],[7,11,13,17]);
 const b=booking([['Jin','-','-'],['-','Jin','-'],['-','-','-'],['-','-','Jin']],[7,11,13,17]);
 const row=reduce({first:a,second:b}).rules.find(x=>x.natal==='Ja'&&x.observed==='Jin');
 assert.deepEqual([row.placement.first.status,row.placement.second.status],['partial','split']);
 assert.deepEqual(row.placement.first.runs.map(x=>x.elapsedMs),[18,17]);
 assert.deepEqual(row.placement.second.runs.map(x=>x.elapsedMs),[18,17]);
 assert.ok(row.placement.second.begins&&row.placement.second.finishes);
});
