import assert from 'node:assert/strict';
import {test} from 'node:test';
import {reviewCandidateDates} from './date-review.mjs';
const birth={birthDate:'1994-03-18',birthTime:'10:10',zone:'Asia/Seoul'};
const options={position:'year',start:'2024-07-05',end:'2024-07-07'};
const review=(b=birth,o=options)=>reviewCandidateDates(b,o);

test('A later date can add a monthly Ten God and branch pairing without affecting practical fit',()=>{
 const result=review(),[first,,later]=result.rows;
 const earlyRole=first.layers.seun.contextualRoles[0];
 assert.equal(earlyRole.role.observed,'direct-officer');
 assert.equal(earlyRole.structural[0].id,'six-clash');
 assert.deepEqual(first.layers.seun.contextualRoles,later.layers.seun.contextualRoles);
 assert.deepEqual(first.layers.wolun.contextualRoles,[]);
 const monthly=later.layers.wolun.contextualRoles[0];
 assert.equal(monthly.basis,'sameDirection');
 assert.equal(monthly.role.observed,'seven-killings');
 assert.deepEqual(monthly.structural.map(x=>x.id),['six-break','punishment-pair']);
 assert.deepEqual(result.rows.map(row=>row.fit),review(null).rows.map(row=>row.fit));
 const other=review(birth,{...options,position:'month'}).rows;
 assert.ok(other.every(row=>Object.values(row.layers).every(layer=>(layer.contextualRoles??[]).every(match=>match.position==='month'))));
 assert.deepEqual(other[0].layers.seun.contextualRoles,[]);
});

test('An uncertain Day Stem or schedule-only review never yields a guessed Ten God combination',()=>{
 const unresolved=review({...birth,birthTime:'',dayRule:'late-rat'}).rows;
 assert.ok(unresolved.every(row=>Object.values(row.layers).every(layer=>layer.contextualRoles===null)));
 assert.ok(review(null).rows.every(row=>row.layers===null));
 const excluded=review(birth,{...options,unavailableDates:['2024-07-07']}).rows.at(-1);
 assert.equal(excluded.status,'excluded');
 assert.equal(excluded.layers,null);
});
