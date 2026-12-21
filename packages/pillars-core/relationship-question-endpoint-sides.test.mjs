import test from 'node:test';
import assert from 'node:assert/strict';
import {compareRelationshipTimingObservations as compare} from './relationship-analysis.mjs';
const zone='Asia/Seoul',dayRule='midnight';
const a={birthDate:'1994-03-18',birthTime:'10:10',zone,dayRule},b={...a,birthDate:'1994-03-24'};
const clock=(date,time='12:00')=>({date,time,zone,dayRule});
const options={aPosition:'day',bPosition:'day',axis:'branch',ruleId:'six-clash',contextLens:'partners',first:clock('2024-03-04'),second:clock('2024-03-10')};
const pair=r=>r.questionProgression.blocks.find(x=>x.id==='shared-commitments').rows.find(x=>x.rule.id==='six-clash');
const day=r=>pair(r).levels.find(x=>x.level==='ilun');
test('same exact Day positions and Six Clash appear on different chart sides at two entered observations',()=>{
 const r=compare(a,b,options),reference=day(r);
 assert.deepEqual([pair(r).left,pair(r).right],['Myo','Yu']);
 assert.deepEqual(reference.exactEndpointSideShift,{first:'b',second:'a'});
 assert.deepEqual([reference.a.first.status,reference.b.second.status],['no-supported-match','different-rule']);
 assert.equal(reference.b.checkedChange.rules[0].id,'self-punishment');
 assert.deepEqual(day(compare(b,a,options)).exactEndpointSideShift,{first:'a',second:'b'});
});
test('a noon fallback or two endpoint observations of the same side do not establish a shift',()=>{
 assert.equal(day(compare(a,b,{...options,first:clock('2024-03-04','')})).exactEndpointSideShift,undefined);
 assert.equal(day(compare(a,b,{...options,second:clock('2024-03-16')})).exactEndpointSideShift,undefined);
 assert.equal(compare(a,b,{...options,contextLens:null}).questionProgression,null);
});
