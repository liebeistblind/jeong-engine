import test from 'node:test';
import assert from 'node:assert/strict';
import {compareRelationshipTimingObservations as compare} from './relationship-analysis.mjs';

const zone='Asia/Seoul';
const a={birthDate:'1994-03-09',birthTime:'10:10',zone};
const b={birthDate:'1994-03-25',birthTime:'10:10',zone};
const at=date=>({date,time:'12:00',zone});
const cue={aPosition:'day',bPosition:'day',axis:'branch',ruleId:'half-combination'};
const start=at('2004-03-18'),split=at('2021-03-01'),finish=at('2028-03-01');
const active=(birthA,birthB,first,second,aDirection,bDirection)=>
 compare(birthA,birthB,{...cue,first,second,daeunDirections:{a:aDirection,b:bDirection}}).daeunBoundaries;

test('reordering the two people swaps only the sided recurrence durations',()=>{
 const forward=active(a,b,start,finish,'reverse','forward').exactCueElapsed;
 const reversed=active(b,a,start,finish,'forward','reverse').exactCueElapsed;
 const {both,aOnly,bOnly,neither}=forward.buckets;
 assert.notEqual(aOnly,bOnly);
 assert.deepEqual(reversed,{checkedMs:forward.checkedMs,buckets:{both,aOnly:bOnly,bOnly:aOnly,neither}});
});

test('splitting a comparison inside shared coverage conserves every elapsed category',()=>{
 const bounds=active(a,b,start,finish,'reverse','forward');
 const whole=bounds.exactCueElapsed;
 const left=active(a,b,start,split,'reverse','forward').exactCueElapsed;
 const right=active(a,b,split,finish,'reverse','forward').exactCueElapsed;
 assert.equal(left.checkedMs+right.checkedMs,whole.checkedMs);
 for(const key of Object.keys(whole.buckets))assert.equal(left.buckets[key]+right.buckets[key],whole.buckets[key],key);
 assert.equal(bounds.concurrent.reduce((sum,span)=>sum+span.elapsedMs,0),whole.checkedMs);
});
