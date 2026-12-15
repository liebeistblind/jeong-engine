import assert from 'node:assert/strict';
import {test} from 'node:test';
import {chart,utcOptions} from './index.mjs';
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
 assert.deepEqual(incompatible.blockers,[{chart:'A',reason:'confirmed-signs-would-change',clockBasis:'mean-solar',
  changed:[{position:'day',axis:'stem'},{position:'day',axis:'branch'}],
 }]);
});

test('Two unresolved clocks retain valid whole charts across a spring gap and a fall repeat',()=>{
 const region='America/New_York';
 const first={birthDate:'2024-03-10',zone:region};
 const second={birthDate:'2024-11-03',zone:region};
 function independentInputRepresentatives(record){
  const distinct=new Map();let occurrences=0;
  for(let minute=0;minute<1440;minute++){
   const birthTime=[Math.floor(minute/60),minute%60].map(n=>String(n).padStart(2,'0')).join(':');
   const options=utcOptions(record.birthDate,birthTime,record.zone);
   for(const fold of options.length===2?['earlier','later']:options.length?['']:[]){
    const input={...record,birthTime,fold};
    const {pillars}=chart(input);
    const key=['year','month','day','hour'].map(position=>pillars[position].pillar).join('/');
    if(!distinct.has(key))distinct.set(key,input);
    occurrences++;
   }
  }
  return {occurrences,rows:[...distinct.values()]};
 }
 const left=independentInputRepresentatives(first),right=independentInputRepresentatives(second);
 assert.deepEqual([left.occurrences,right.occurrences],[1380,1500]);
 const expected=new Set(left.rows.flatMap(x=>right.rows.map(y=>text(tuple(coverage(x,y))))));
 assert.equal(expected.size,37);
 assert.ok(expected.has(text({warmth:8,adjustment:8,both:0})));
 assert.ok(expected.has(text({warmth:5,adjustment:11,both:0})));
 assert.ok(!expected.has(text({warmth:8,adjustment:11,both:0})));
 assert.deepEqual(new Set(relationshipCuePossibilities(first,second).outcomes.map(text)),expected);
});

test('Two Late Rat clocks use the same count roster and retain each simultaneous cue once',()=>{
 const first={birthDate:'1994-03-18',zone:'Asia/Seoul',dayRule:'late-rat'};
 const second={...first,birthDate:'1994-05-10'};
 const result=relationshipCuePossibilities(first,second);
 const hours=[...Array.from({length:12},(_,i)=>String(i*2).padStart(2,'0')+':00'),'23:20'];
 const expected=new Set(hours.flatMap(x=>hours.map(y=>text(tuple(coverage({...first,birthTime:x},{...second,birthTime:y}))))));
 assert.equal(result.outcomes.length,57);
 assert.ok(result.outcomes.some(row=>row.both>0));
 assert.deepEqual(new Set(result.outcomes.map(text)),expected);
 assert.deepEqual(relationshipCuePossibilities(second,first),result);
});
