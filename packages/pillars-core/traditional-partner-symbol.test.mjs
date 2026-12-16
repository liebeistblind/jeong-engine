import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeRelationship} from './relationship-analysis.mjs';
import {traditionalPartnerSymbolFor as read,traditionalPartnerSymbols as pair} from './traditional-partner-symbol.mjs';

const zone='Asia/Seoul',a={birthDate:'1994-03-09',birthTime:'10:10',zone},b={birthDate:'1994-03-25',birthTime:'10:10',zone};
const confirmed=r=>r.evidence.flatMap(row=>[row.visible,row.principal]).filter(row=>row.status==='matched').map(row=>row.role.id);

test('an optional historical symbol is selected separately for each chart, not inferred from sex',()=>{
 assert.deepEqual(pair(a,b),{a:null,b:null});
 assert.equal(pair(a,b,{a:'wealth'}).b,null);
 const selected=pair(a,b,{a:'wealth',b:'authority'});
 assert.deepEqual(pair({...a,daeunSex:'male'},{...b,daeunSex:'male'},{a:'wealth',b:'authority'}),selected);
 assert.deepEqual(pair(b,a,{a:'authority',b:'wealth'}),{a:selected.b,b:selected.a});
 assert.deepEqual(analyzeRelationship(a,b,'partners-commitment'),analyzeRelationship({...a,daeunSex:'male'},{...b,daeunSex:'male'},'partners-commitment'));
 assert.throws(()=>pair(a,b,{a:'male'}),/Wealth or Authority/);
});

test('the same chart can show relevant Wealth and Authority in different known slots without changing its Day branch',()=>{
 const wealth=read(b,'wealth'),authority=read(b,'authority');
 assert.deepEqual(wealth.dayBranch,authority.dayBranch);
 assert.deepEqual(wealth.dayBranch,{status:'confirmed',sign:'Sul'});
 assert.equal(wealth.evidence.find(row=>row.position==='day').visible.status,'reference-only');
 assert.deepEqual(confirmed(wealth),['indirect-wealth','direct-wealth']);
 assert.deepEqual(confirmed(authority),['direct-officer','seven-killings']);
 assert.ok(confirmed(wealth).every(id=>id.endsWith('wealth')));
 assert.deepEqual(confirmed(read(a,'authority')),[]);
 assert.equal(read(a,'authority').coverage,'fully-checked');
});

test('an unconfirmed birth hour withholds its own slots; an unconfirmed Day Stem withholds all role classifications',()=>{
 const partial=read({...a,birthTime:''},'wealth');
 assert.equal(partial.coverage,'partial');
 assert.equal(partial.evidence.find(row=>row.position==='hour').principal.status,'unconfirmed');
 const unresolved=read({...a,birthTime:'',dayRule:'late-rat'},'authority');
 assert.equal(unresolved.dayStem,null);
 assert.equal(unresolved.coverage,'unresolved');
 assert.deepEqual(confirmed(unresolved),[]);
});
