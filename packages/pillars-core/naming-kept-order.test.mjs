import test from 'node:test';
import assert from 'node:assert/strict';
import {keptNamingOrderContrast,keptGivenNameOrderContrast,namingComparisonToNatal,namingNatalContext} from './naming-natal-context.mjs';
import {reviewNamingParts} from './naming-review.mjs';
const natal=namingNatalContext({birthDate:'1994-02-17',birthTime:'10:10',zone:'Asia/Seoul'});
const entry=(onsets,kind='given')=>{
 const parts=[{kind,label:'Example',onsets}];
 return {parts,view:namingComparisonToNatal(natal,reviewNamingParts(parts))};
};
test('same roster and counts can reverse the adjacent relation',()=>{
 const [row]=keptNamingOrderContrast([entry(['d','b']),entry(['m','d'])]);
 assert.deepEqual(row,{options:[0,1],roster:['Fire','Earth'],counts:[[1,1],[1,1]],
  status:'same-counts-different-order',traces:[['Fire','Earth'],['Earth','Fire']],
  firstRelationChange:{from:0,to:1,relations:['forward-generation','reverse-generation']}});
});
test('same roster retains unequal counts, rather than calling the options reorderings',()=>{
 const [row]=keptNamingOrderContrast([entry(['d','d','b']),entry(['m','m','d'])]);
 assert.equal(row.status,'same-phases-different-counts');
 assert.deepEqual(row.counts,[[2,1],[1,2]]);
 assert.equal(row.firstRelationChange.from,1);
});
test('unmapped sounds, distinct part structure and identical traces are not false contrasts',()=>{
 const a=entry(['d','b']),missing=entry(['d',null]),alt=entry(['m','d']);
 missing.otherRows=alt.view.sounds;
 assert.deepEqual(keptNamingOrderContrast([a,missing,entry(['m','d'],'family'),entry(['n','p'])]),[]);
});


test('known given-name sequences remain comparable without filling in a family sound',()=>{
 const withFamily=(given,family)=>{
  const parts=[{kind:'given',label:'Example',onsets:given},{kind:'family',label:'Example family',onsets:family}];
  return {parts,view:namingComparisonToNatal(natal,reviewNamingParts(parts))};
 };
 const a=withFamily(['d','b'],['r']),b=withFamily(['m','d'],['m']),incomplete=withFamily(['m','r'],['r']);
 incomplete.otherRows=b.view.sounds;
 assert.deepEqual(keptNamingOrderContrast([a,b,incomplete]),[]);
 const only=keptGivenNameOrderContrast([a,b,incomplete]);
 assert.equal(only.length,1);
 assert.deepEqual(only[0].options,[0,1]);
 assert.deepEqual(only[0].traces,[['Fire','Earth'],['Earth','Fire']]);
 assert.deepEqual(keptGivenNameOrderContrast([withFamily(['d','b'],['m']),b]),[]);
});
