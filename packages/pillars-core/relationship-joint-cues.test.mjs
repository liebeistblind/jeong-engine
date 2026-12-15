import assert from 'node:assert/strict';
import {test} from 'node:test';
import {relationshipCuePossibilities,analyzeRelationship} from './relationship-analysis.mjs';

const a={birthDate:'1998-03-18',zone:'Asia/Seoul'};
const b={birthDate:'1994-03-18',zone:'Asia/Seoul',birthTime:'10:10'};
const coverage=(x,y)=>analyzeRelationship(x,y).temperature.cueCoverage;
const tuple=({warmth,adjustment,bothConfirmed})=>({warmth:warmth.confirmed,adjustment:adjustment.confirmed,both:bothConfirmed});
const text=value=>JSON.stringify(value);

test('Joint cue counts preserve one complete chart across all positions',()=>{
 const reading=relationshipCuePossibilities(a,b);
 assert.equal(reading.status,'multiple-counts');
 const expected=new Set(Array.from({length:12},(_,i)=>String(2*i).padStart(2,'0')+':00')
  .map(birthTime=>text(tuple(coverage({...a,birthTime},b)))));
 assert.deepEqual(new Set(reading.outcomes.map(text)),expected);
 assert.deepEqual(relationshipCuePossibilities(b,a),reading);
 const warm=Math.max(...reading.outcomes.map(x=>x.warmth));
 const adjust=Math.max(...reading.outcomes.map(x=>x.adjustment));
 assert.ok(!reading.outcomes.some(x=>x.warmth===warm&&x.adjustment===adjust));
 for(const possible of reading.outcomes){
  assert.ok(possible.both<=Math.min(possible.warmth,possible.adjustment));
  assert.deepEqual(Object.keys(possible),['warmth','adjustment','both']);
 }
});

test('Confirmed charts and inconsistent clock conventions are not expanded',()=>{
 assert.equal(relationshipCuePossibilities({...a,birthTime:'10:10'},b).status,'already-checked');
 const incompatible=relationshipCuePossibilities({...a,birthLongitude:0},b);
 assert.equal(incompatible.status,'clock-coverage-unavailable');
 assert.deepEqual(incompatible.outcomes,[]);
});
