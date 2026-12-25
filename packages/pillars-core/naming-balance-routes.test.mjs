import test from 'node:test';
import assert from 'node:assert/strict';
import {namingNatalContext,namingComparisonToNatal} from './naming-natal-context.mjs';
import {reviewNamingParts} from './naming-review.mjs';
import {namingRoleFamily,namingBalance,orderedRouteCompatibility,namingBalanceCandidateAt,orderedRoleFlowStates,familyMasks} from './naming-balance-routes.mjs';
const input={birthDate:'2000-08-11',birthTime:'00:10',zone:'Asia/Seoul'};
const natal=namingNatalContext(input);
const name=onsets=>reviewNamingParts([{kind:'given',onsets}]);
const route=(x,id)=>x.routes.find(r=>r.id===id);
const phases=['Wood','Fire','Earth','Metal','Water'],families=['peer','output','wealth','authority','resource'];
test('symbolic role families are directional and distinct from physical Ten Gods',()=>{
 for(let i=0;i<5;i++)for(let j=0;j<5;j++)assert.equal(namingRoleFamily(phases[i],phases[j]),['peer','resource','authority','wealth','output'][(j-i+5)%5]);
 const a=namingComparisonToNatal(natal,name(['tʃ'])).balanceContext.confirmed.sound;
 assert.deepEqual(a.occurrences[0].options,[{phase:'Fire',family:'authority'},{phase:'Metal',family:'peer'}]);
 assert.equal(route(a,'authority-peer').groups.withinName.state,'no-observed-pair');
 const b=namingComparisonToNatal(natal,name(['tʃ','dʒ'])).balanceContext.confirmed.sound;
 assert.equal(route(b,'authority-peer').groups.withinName.state,'some-declared-hypotheses');
});
test('one pronunciation hypothesis must satisfy the role conjunction and ordered sound flow simultaneously',()=>{
 const a=namingComparisonToNatal(natal,name(['tʃ','h','s'])).balanceContext.confirmed.soundFlow;
 assert.deepEqual(route(a,'authority-peer').withForwardEdge,{routePossible:true,flowPossible:true,together:false,status:'separate-only'});
 const b=namingComparisonToNatal(natal,name(['tʃ','b','s'])).balanceContext.confirmed.soundFlow;
 assert.deepEqual(route(b,'authority-peer').allEdgesForward,{routePossible:true,flowPossible:true,together:true,status:'coexists'});
 const c=namingComparisonToNatal(natal,name(['tʃ',null,'h','s'])).balanceContext.confirmed.soundFlow;
 assert.equal(route(c,'authority-peer').allEdgesForward.status,'unconfirmed');
});
test('sound and symbolic meaning remain separate; unknown does not imply checked absence',()=>{
 const review=reviewNamingParts([{kind:'given',onsets:['t'],meaning:{label:'silver',phase:'Metal'}}]);
 const v=namingComparisonToNatal(natal,review).balanceContext.confirmed;
 assert.equal(route(v.sound,'authority-peer').groups.withinName.state,'no-observed-pair');
 assert.equal(route(v.meaning,'authority-peer').groups.withinName.state,'no-observed-pair');
 assert.equal(v.sound.occurrences[0].options[0].family,'authority');assert.equal(v.meaning.occurrences[0].options[0].family,'peer');
 const gap=namingComparisonToNatal(natal,name([null])).balanceContext.confirmed.sound;
 assert.equal(route(gap,'authority-peer').groups.natalToName.state,'no-observed-pair');
 assert.equal(route(gap,'authority-peer').groups.withinName.state,'unconfirmed');
});
test('same name phonemes yield different route evidence on two independently calculated birth charts',()=>{
 const review=name(['b','tʃ','h']);
 const a=namingComparisonToNatal(natal,review).balanceContext.confirmed,b=namingComparisonToNatal(namingNatalContext({...input,birthDate:'2000-09-02'}),review).balanceContext.confirmed;
 assert.equal(route(a.sound,'wealth-resource').natalState,'confirmed');assert.equal(route(b.sound,'wealth-resource').natalState,'checked-absent');
 assert.notDeepEqual(a.sound.occurrences,b.sound.occurrences);
});
test('actual unknown-clock candidates use the same existing chart basis; dictionary expansion is exact',()=>{
 const b=namingNatalContext({birthDate:'1994-03-18',birthTime:'',dayRule:'late-rat',zone:'Asia/Seoul'}),review=name(['tʃ','h','s']);
 const x=namingComparisonToNatal(b,review).balanceContext;
 assert.equal(x.confirmed.anchor,null);assert.equal(x.confirmed.sound.routes,null);assert.equal(x.candidates.totalCases,13);
 const actualKeys=new Set(b.phaseClockCoverage.placements.map(p=>JSON.stringify(p.example)));
 assert.deepEqual(new Set(x.candidates.cases.map(p=>JSON.stringify(p.chart))),actualKeys);
 assert.equal(new Set(x.candidates.groups.flatMap(g=>g.chartIndices)).size,13);
 assert.equal(x.candidates.groups.reduce((n,g)=>n+g.chartIndices.length,0),13);
 for(const [i,c] of b.balanceBasis.candidates.entries()){
  const raw=namingBalance(c.natal,review),reconstructed=namingBalanceCandidateAt(JSON.parse(JSON.stringify(x.candidates)),i);
  assert.deepEqual(reconstructed,{chart:c.chart,...raw,soundFlow:orderedRouteCompatibility(raw.sound)});
  for(const r of reconstructed.sound.routes)for(const side of ['from','to'])for(const id of r.natalWitnesses[side]){
   const w=reconstructed.natalBasis.witnesses[id];assert.equal(w.family,r[side+'Family']);
   const [st,br]=c.chart[w.position].split(' ');if(w.axis==='stem')assert.equal(w.stem,st);else assert.equal(w.branch,br);
  }
 }
});
test('recorded solar-term minute withholds nominal month signs and named rosters in the new route evidence',()=>{
 const x=namingComparisonToNatal(namingNatalContext({birthDate:'1994-04-05',birthTime:'09:31',zone:'Asia/Seoul'}),name(['b','tʃ'])).balanceContext;
 assert.equal(x.candidates,null);assert.ok(x.confirmed.natalBasis.slots.filter(s=>s.position==='month').every(s=>s.state==='withheld'));
 assert.ok(Object.keys(x.confirmed.natalBasis.witnesses).every(id=>!id.startsWith('month/')));
});
test('bounded finite family and ordered-flow state sets match independent concrete assignments',()=>{
 const opts=[[],['peer'],['resource'],['authority','peer'],['output','wealth'],['resource','output']];
 const bit=f=>1<<families.indexOf(f);
 for(const a of opts)for(const b of opts)for(const c of opts)assert.deepEqual(familyMasks([a,b,c]),[...new Set([a,b,c].reduce((m,x)=>x.length?m.flatMap(n=>x.map(f=>n|bit(f))):m,[0]))].sort((x,y)=>x-y));
 const options=[[],['Fire'],['Water'],['Metal'],['Fire','Metal']].map(xs=>xs.map(phase=>({phase,family:namingRoleFamily(phase,'Metal')})));
 const produces=(a,b)=>(phases.indexOf(b)-phases.indexOf(a)+5)%5===1;
 const signature=rows=>[...new Set(rows.map(x=>JSON.stringify(x)))].sort();
 for(const a of options)for(const b of options)for(const c of options){
  const rows=[a,b,c];const expected=rows.reduce((seq,opts)=>seq.flatMap(x=>(opts.length?opts:[null]).map(v=>[...x,v])),[[]]).map(seq=>{
   let mask=0,hasForward=false,hasOther=false,last=null;
   for(const item of seq){if(last&&item){if(produces(last,item.phase))hasForward=true;else hasOther=true;}if(item)mask|=bit(item.family);last=item?.phase??null;}
   return {last,mask,hasForward,hasOther};
  });
  assert.deepEqual(signature(orderedRoleFlowStates(rows.map(options=>({options}))).states),signature(expected));
 }
});
test('a declared vowel-starting syllable supplies no phase and does not behave like a missing sound',()=>{
 const actual=namingComparisonToNatal(natal,name(['tʃ','','h','s'])).balanceContext.confirmed;
 assert.equal(actual.sound.occurrences[1].status,'neutral');assert.deepEqual(actual.sound.unresolved,[]);
 const row=route(actual.soundFlow,'authority-peer');
 assert.equal(row.allEdgesForward.status,'not-applicable');assert.equal(row.withForwardEdge.status,'not-observed');
 const wrong=namingComparisonToNatal(natal,name(['tʃ',null,'h','s'])).balanceContext.confirmed;
 assert.equal(wrong.sound.occurrences[1].status,'unresolved');assert.deepEqual(wrong.sound.unresolved,[1]);assert.equal(route(wrong.soundFlow,'authority-peer').allEdgesForward.status,'unconfirmed');
});
import {tenGodFor} from './index.mjs';
import {balanceRoleFamily} from './natal-balance-routes.mjs';
test('symbolic name families agree with the shared natal role contract across all 100 physical Day Stem/target Stem pairs',()=>{
 const stems='Gap Eul Byeong Jeong Mu Gi Gyeong Sin Im Gye'.split(' ');
 for(const day of stems)for(const target of stems){
  const actual=tenGodFor(day,target);
  assert.equal(namingRoleFamily(actual.target.element,actual.day.element),balanceRoleFamily(actual.relation));
 }
 // Known and unknown sources retain their own prerequisites, even when the
 // two-member natal mechanism as a whole has a checked absent condition.
 for(const birth of [input,{...input,birthTime:''},{birthDate:'1994-04-05',birthTime:'09:31',zone:'Asia/Seoul'}]){
  const context=namingNatalContext(birth),result=namingComparisonToNatal(context,name(['tʃ','h','s'])).balanceContext.confirmed;
  if(!result.anchor)continue;
  for(const row of result.sound.routes)for(const side of ['from','to']){
   const expected=context.balanceBasis.confirmed.roles[row[side+'Family']];assert.equal(row.natalFamilyStates[side],expected.state);assert.deepEqual(row.natalWitnesses[side],expected.witnessIds);
  }
 }
});
