import assert from 'node:assert/strict';
import {test} from 'node:test';
import {chart} from './index.mjs';
import {relationshipCueExampleLocations,relationshipCuePossibilities} from './relationship-analysis.mjs';

const positions=['year','month','day','hour'];
const signature=rows=>JSON.stringify(rows);
const chartRows=({pillars})=>positions.map(position=>({
 position,stem:pillars[position].stem,branch:pillars[position].branch
}));
const dates=['1998-03-18','1998-01-08'];
const hours=Array.from({length:12},(_,i)=>String(2*i).padStart(2,'0')+':00');

function evidence(pair){
 const rows=relationshipCueExampleLocations(pair);
 const tally={warmth:0,adjustment:0,both:0};
 for(const {track} of rows){
  if(track!=='adjustment')tally.warmth++;
  if(track!=='warmth')tally.adjustment++;
  if(track==='both')tally.both++;
 }
 const rules=rows.map(({aPosition,bPosition,axis,track,warmth,adjustment})=>[
  aPosition,bPosition,axis,track,warmth.map(rule=>rule.id).sort(),adjustment.map(rule=>rule.id).sort()
 ]);
 const signs=rows.map(row=>[row.leftSign,row.rightSign]);
 return {counts:signature(tally),rules:signature(rules),signs:signature(signs)};
}

for(const dayRule of ['midnight','late-rat'])test('Every relationship sign witness is supported by exact '+dayRule+' input pairs',()=>{
 const inputs=dates.map(birthDate=>({birthDate,zone:'Asia/Seoul',dayRule}));
 const samples=dayRule==='late-rat'?[...hours,'23:20']:hours;
 const [left,right]=inputs.map(record=>samples.map(birthTime=>chartRows(chart({...record,birthTime}))));
 const byCount=new Map();
 const exactPairs=new Set();
 for(const a of left)for(const b of right){
  const pair={a,b};
  exactPairs.add(signature(pair));
  const {counts,rules,signs}=evidence(pair);
  const groups=byCount.get(counts)??new Map();
  const distinct=groups.get(rules)??new Set();
  distinct.add(signs);
  groups.set(rules,distinct);
  byCount.set(counts,groups);
 }
 assert.equal(exactPairs.size,dayRule==='late-rat'?169:144);
 const result=relationshipCuePossibilities(...inputs,{includeExamples:true,includeSameRuleSignPairs:true});
 assert.deepEqual(new Set(result.outcomes.map(signature)),new Set(byCount.keys()));
 let withWitness=0,withoutWitness=0;
 for(const [i,count] of result.outcomes.entries()){
  const groups=byCount.get(signature(count)),primary=result.examples[i],witness=result.sameRuleSignPairs[i];
  assert.ok(exactPairs.has(signature(primary)));
  const primaryHasContrast=groups.get(evidence(primary).rules).size>1;
  const anyContrast=[...groups.values()].some(signs=>signs.size>1);
  assert.equal(Boolean(witness),anyContrast,signature(count));
  if(!witness){withoutWitness++;continue;}
  withWitness++;
  assert.equal(witness.usesPrimary,primaryHasContrast);
  if(witness.usesPrimary)assert.deepEqual(witness.first,primary);
  else assert.notDeepEqual(witness.first,primary);
  assert.ok(exactPairs.has(signature(witness.first))&&exactPairs.has(signature(witness.second)));
  const first=evidence(witness.first),second=evidence(witness.second);
  assert.equal(first.counts,signature(count));
  assert.equal(second.counts,first.counts);
  assert.equal(second.rules,first.rules);
  assert.notEqual(second.signs,first.signs);
 }
 assert.ok(withWitness>0&&withoutWitness>0);
});
