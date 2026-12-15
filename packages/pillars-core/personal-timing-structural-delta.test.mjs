import test from 'node:test';
import assert from 'node:assert/strict';
import {comparePersonalTimingObservations as compare} from './timing-analysis.mjs';

const birth={birthDate:'1994-03-18',birthTime:'10:10',zone:'Asia/Seoul'};
const forward={direction:'forward'};
const july=day=>({date:'2024-07-'+String(day).padStart(2,'0')});
const find=(view,id,position)=>view.structural.groups.find(row=>row.id===id&&row.position===position);

test('A fixed natal pair can lose two timing sources without losing its checked Daeun source',()=>{
 const view=compare(birth,july(5),july(7),forward);
 const row=find(view,'half-combination','year');
 assert.equal(row.natal,'Sul');
 assert.equal(row.state,'retained-with-different-basis');
 assert.equal(row.byLevel.daeun.status,'same-sign-pair');
 assert.equal(row.byLevel.wolun.status,'only-before');
 assert.equal(row.byLevel.ilun.status,'only-before');
 assert.equal(row.byLevel.seun.status,'no-match-in-checked-periods');
 assert.deepEqual(row.sameSignsDifferentLevels,[{
  observed:'O',lost:['wolun','ilun'],gained:[],unknownBefore:[],unknownAfter:[],
 }]);
});

test('The same named rule with a new sign is not the same natal/period pair',()=>{
 const row=find(compare(birth,july(1),july(7),forward),'punishment-pair','hour');
 assert.equal(row.natal,'Sa');
 assert.deepEqual(row.byLevel.ilun,{status:'same-rule-different-sign',before:'In',after:'Sin'});
 assert.notEqual(row.state,'retained');
});

test('Unavailable horizons and unclear birth positions are explicit instead of negative evidence',()=>{
 const partial=compare(birth,july(5),july(7));
 const earlier=find(partial,'half-combination','year');
 assert.equal(earlier.state,'checked-before-other-side-partial');
 assert.deepEqual(earlier.byLevel.daeun,{status:'unchecked',before:null,after:null});
 assert.equal(earlier.byLevel.wolun.status,'only-before');
 const unknown=compare({...birth,birthTime:'',dayRule:'late-rat'},july(5),july(7),forward);
 assert.deepEqual(unknown.structural.uncheckedBirth.filter(x=>x.position==='hour'),[
  {position:'hour',axis:'stem',status:'unknown'},{position:'hour',axis:'branch',status:'unknown'},
 ]);
 assert.equal(unknown.structural.groups.some(x=>x.position==='hour'),false);
});
