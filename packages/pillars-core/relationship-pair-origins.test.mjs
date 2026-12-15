import assert from 'node:assert/strict';
import {test} from 'node:test';
import {analyzeRelationship as analyze} from './relationship-analysis.mjs';

const birth=(birthDate,birthTime='10:10')=>({birthDate,birthTime,zone:'Asia/Seoul'});
const a=birth('1994-03-09'),b=birth('1994-03-25');
const find=(view,id,signs)=>view.pairOrigins.find(row=>row.id===id&&row.signs.join(' ')===[...signs].sort().join(' '));

test('One exact rule and pair can repeat at multiple positions without becoming multiple origin groups',()=>{
 const r=analyze(a,b),group=find(r,'six-harmony',['Myo','Sul']);
 assert.equal(group.status,'already-in-both');
 assert.equal(group.cross.length,3);
 assert.ok(group.natal.a.positions.length&&group.natal.b.positions.length);
 assert.equal(r.pairOrigins.filter(row=>row.id==='six-harmony'&&row.signs.join(' ')==='Myo Sul').length,1);
 assert.equal(find(r,'half-combination',['O','Sul']).status,'already-in-a');
 const reversed=find(analyze(b,a),'half-combination',['O','Sul']);
 assert.equal(reversed.status,'already-in-b');
 assert.deepEqual(reversed.natal.b,find(r,'half-combination',['O','Sul']).natal.a);
});
test('A missing natal sign withholds absence without hiding a checked cross-chart match',()=>{
 const target=birth('1998-03-18');
 const both=analyze(a,target);
 assert.equal(find(both,'six-clash',['Ja','O']).status,'cross-chart-only');
 const partial=analyze({...a,birthTime:''},target);
 const group=find(partial,'six-clash',['Ja','O']);
 assert.equal(group.status,'natal-origin-unresolved');
 assert.deepEqual(group.natal.a.unchecked,['hour']);
 assert.equal(group.natal.b.status,'not-observed');
 assert.ok(group.cross.length);
});
