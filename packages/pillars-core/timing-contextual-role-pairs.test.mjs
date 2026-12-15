import assert from 'node:assert/strict';
import {test} from 'node:test';
import {analyzeTimingLayers} from './timing-analysis.mjs';
const birth={birthDate:'1994-03-18',birthTime:'10:10',zone:'Asia/Seoul'};
const at=(date,record=birth,opts={direction:'forward'})=>analyzeTimingLayers(record,{date},opts);

test('One position can carry the same Ten God beside a clash, then a different related Ten God beside changed monthly rules',()=>{
 const earlier=at('2024-07-05'),later=at('2024-07-07');
 const a=earlier.natalRoleContext.contextualRolePairs,b=later.natalRoleContext.contextualRolePairs;
 assert.deepEqual(a.seun,b.seun);
 assert.deepEqual(a.wolun,[]);
 assert.deepEqual(b.seun,[{
  position:'year',slot:'principal',axis:'branch',basis:'exact',
  role:{observed:'direct-officer',natal:'direct-officer',observedStem:'Mu',natalStem:'Mu'},
  signs:{natal:'Sul',observed:'Jin'},
  structural:[{id:'six-clash',label:'Six clash',lane:'adjustment'}],
 }]);
 assert.deepEqual(b.wolun.map(({position,slot,basis,role,signs,structural})=>
  [position,slot,basis,role.observed,role.natal,signs.observed,structural.map(r=>r.id)]),[
  ['year','principal','sameDirection','seven-killings','direct-officer','Mi',['six-break','punishment-pair']],
 ]);
 assert.ok(earlier.outlook.at.wolun.structure.adjustment.some(cue=>cue.position==='month'&&cue.id==='six-break'));
 assert.equal(b.wolun.some(row=>row.position!=='year'),false);
});

test('An unresolved anchor does not pair unrelated evidence or use a reference decade',()=>{
 const timed=at('2024-07-07').natalRoleContext.contextualRolePairs;
 const unavailable=at('2024-07-07',{...birth,birthTime:''}).natalRoleContext.contextualRolePairs;
 assert.deepEqual(unavailable.seun,timed.seun);
 assert.equal(unavailable.daeun,null);
 assert.equal(at('2024-07-07',{...birth,birthTime:'',dayRule:'late-rat'}).natalRoleContext.contextualRolePairs.ilun,null);
 assert.deepEqual(at('2024-07-07',birth,{direction:'forward',order:8}).natalRoleContext.contextualRolePairs,timed);
});
