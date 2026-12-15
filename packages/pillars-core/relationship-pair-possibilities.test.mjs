import assert from 'node:assert/strict';
import {test} from 'node:test';
import {analyzeRelationship,relationshipPairPossibilities} from './relationship-analysis.mjs';
import {chart,utcOptions} from './index.mjs';
import {natalInteractionRulesFor} from './natal-interactions.mjs';
const zone='Asia/Seoul';
const a={birthDate:'1998-03-18',zone},b={birthDate:'1994-03-18',birthTime:'10:10',zone};
const positions={aPosition:'hour',bPosition:'day'};
const ruleKey=row=>[row.stem.map(x=>x.id).join('+'),row.branch.map(x=>x.id).join('+')].join('|');

test('One withheld pair keeps attainable stem and branch patterns together',()=>{
 const before=analyzeRelationship(a,b);
 const p=relationshipPairPossibilities(a,b,positions);
 assert.equal(p.status,'multiple-patterns');
 assert.deepEqual(p.existing,{stem:'withheld',branch:'withheld'});
 const keys=new Set(p.outcomes.map(ruleKey));
 assert.equal(keys.size,8);
 assert.ok(keys.has('stem-combination|six-harm'));
 assert.ok(keys.has('|six-harmony'));
 assert.ok(keys.has('|'));
 assert.ok(!keys.has('stem-combination|six-harmony'));
 assert.equal(before.pairs.find(p=>p.aPosition==='hour'&&p.bPosition==='day').branch.status,'withheld');
 assert.deepEqual(analyzeRelationship(a,b),before);
 assert.deepEqual(new Set(relationshipPairPossibilities(b,a,{aPosition:'day',bPosition:'hour'}).outcomes.map(ruleKey)),keys);
 assert.equal('temperature' in p,false);
});
test('Known visible pairs stay in the existing checked comparison',()=>{
 assert.equal(relationshipPairPossibilities(a,b,{aPosition:'year',bPosition:'day'}).status,'already-checked');
 assert.equal(relationshipPairPossibilities({...a,birthTime:'10:10'},b,positions).status,'already-checked');
 assert.throws(()=>relationshipPairPossibilities(a,b,{aPosition:'minute',bPosition:'day'}),/supported position/);
});

function independentlyTimedPositions(record,position){
 const stored=new Map();let count=0;
 const minutes=record.birthTime?[record.birthTime]:Array.from({length:1440},(_,i)=>
  [Math.floor(i/60),i%60].map(n=>String(n).padStart(2,'0')).join(':'));
 for(const birthTime of minutes){
  const instants=utcOptions(record.birthDate,birthTime,record.zone);
  const occurrences=record.birthTime?[record.fold??'']:instants.length===2?['earlier','later']:instants.length?['']:[];
  for(const fold of occurrences){
   const {stem,branch}=chart({...record,birthTime,fold}).pillars[position];
   stored.set(stem+'/'+branch,{stem,branch});
   count++;
  }
 }
 return {count,positions:[...stored.values()]};
}
for(const {name,first,second,pair,totals} of [
 {name:'a spring gap independently of a fall repeat',
  first:{birthDate:'2024-03-10',zone:'America/New_York'},
  second:{birthDate:'2024-11-03',zone:'America/New_York'},
  pair:{aPosition:'hour',bPosition:'hour'},totals:[1380,1500]},
 {name:'a solar cutover with an unsettled day',
  first:{birthDate:'1996-03-05',dayRule:'late-rat',zone},
  second:b,pair:{aPosition:'day',bPosition:'month'},totals:[1440,1]},
]){
 test('Joint structural alternatives equal entered-clock charts through '+name,()=>{
  const left=independentlyTimedPositions(first,pair.aPosition),right=independentlyTimedPositions(second,pair.bPosition);
  assert.deepEqual([left.count,right.count],totals);
  const attainable=new Set();
  for(const x of left.positions)for(const y of right.positions){
   const row=['stem','branch'].map(axis=>natalInteractionRulesFor(axis,x[axis],y[axis])
    .filter(rule=>rule.category==='structural-relation'&&rule.id!=='hidden-combination')
    .map(rule=>rule.id).sort().join('+')).join('|');
   attainable.add(row);
  }
  const result=relationshipPairPossibilities(first,second,pair);
  assert.deepEqual(new Set(result.outcomes.map(ruleKey)),attainable);
  const swap=relationshipPairPossibilities(second,first,{aPosition:pair.bPosition,bPosition:pair.aPosition});
  assert.deepEqual(new Set(swap.outcomes.map(ruleKey)),attainable);
 });
}
test('One attainable no-match pattern is different from incompatible clock coverage',()=>{
 const unknown={birthDate:'1996-03-05',zone,dayRule:'late-rat'};
 const noMatch=relationshipPairPossibilities(unknown,b,{aPosition:'day',bPosition:'day'});
 assert.equal(noMatch.status,'same-pattern-for-all');
 assert.deepEqual(noMatch.existing,{stem:'withheld',branch:'withheld'});
 assert.deepEqual(noMatch.outcomes,[{stem:[],branch:[]}]);
 const incompatible=relationshipPairPossibilities({...a,birthLongitude:0},b,positions);
 assert.equal(incompatible.status,'clock-coverage-unavailable');
 assert.deepEqual(incompatible.outcomes,[]);
 assert.deepEqual(incompatible.blockers,[{chart:'A',reason:'confirmed-signs-would-change',clockBasis:'mean-solar',
  changed:[{position:'day',axis:'stem'},{position:'day',axis:'branch'}],
 }]);
});

test('Each displayed example reproduces its whole conditional pattern using real candidate pillars',()=>{
 const p=relationshipPairPossibilities(a,b,positions);
 const left=independentlyTimedPositions(a,'hour').positions,right=independentlyTimedPositions(b,'day').positions;
 assert.equal(p.examples.length,p.outcomes.length);
 for(const [index,{a:x,b:y}] of p.examples.entries()){
  assert.deepEqual(left.find(candidate=>candidate.stem===x.stem&&candidate.branch===x.branch),x);
  assert.deepEqual(right.find(candidate=>candidate.stem===y.stem&&candidate.branch===y.branch),y);
  assert.equal(ruleKey(p.outcomes[index]),ruleKey(Object.fromEntries(['stem','branch'].map(axis=>[axis,
   natalInteractionRulesFor(axis,x[axis],y[axis])
    .filter(rule=>rule.category==='structural-relation'&&rule.id!=='hidden-combination')
    .map(({id,label})=>({id,label})).sort((a,b)=>a.id.localeCompare(b.id))]))));
 }
 assert.deepEqual(relationshipPairPossibilities(a,b,positions).examples,p.examples);
});
test('Pattern coverage separates rules that are merely possible from absent matches and missing coverage',()=>{
 const found=relationshipPairPossibilities(a,b,positions);
 assert.deepEqual(found.ruleCoverage.stem.every,[]);
 assert.deepEqual(found.ruleCoverage.stem.some.map(({id,patterns})=>[id,patterns]),[['stem-clash',1],['stem-combination',1]]);
 assert.ok(found.ruleCoverage.branch.some.some(row=>row.id==='six-harmony'));
 const none=relationshipPairPossibilities({birthDate:'1996-03-05',zone,dayRule:'late-rat'},b,{aPosition:'day',bPosition:'day'});
 assert.deepEqual(none.ruleCoverage,{stem:{every:[],some:[]},branch:{every:[],some:[]}});
 assert.equal('ruleCoverage' in relationshipPairPossibilities({...a,birthLongitude:0},b,positions),false);
});

test('A second full sign pair can reproduce the same rules without identifying a clock',()=>{
 const p=relationshipPairPossibilities(a,b,positions);
 const left=independentlyTimedPositions(a,'hour').positions,right=independentlyTimedPositions(b,'day').positions;
 assert.equal(p.otherExamples.length,p.outcomes.length);
 assert.ok(p.otherExamples.some(Boolean));
 assert.ok(p.otherExamples.some(x=>x===null));
 for(const [i,witness] of p.otherExamples.entries()){
  if(!witness)continue;
  const {a:x,b:y}=witness;
  assert.notDeepEqual(witness,p.examples[i]);
  assert.ok(left.some(candidate=>candidate.stem===x.stem&&candidate.branch===x.branch));
  assert.ok(right.some(candidate=>candidate.stem===y.stem&&candidate.branch===y.branch));
  const trace=Object.fromEntries(['stem','branch'].map(axis=>[axis,
   natalInteractionRulesFor(axis,x[axis],y[axis])
    .filter(rule=>rule.category==='structural-relation'&&rule.id!=='hidden-combination')
    .map(({id,label})=>({id,label})).sort((u,v)=>u.id.localeCompare(v.id))]));
  assert.equal(ruleKey(trace),ruleKey(p.outcomes[i]));
 }
});
