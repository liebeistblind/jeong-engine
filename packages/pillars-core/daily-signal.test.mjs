import test from 'node:test';
import assert from 'node:assert/strict';
import {dailySignalFor} from './daily-signal.mjs';
import {chart,compareTimingEndpoints} from './index.mjs';

test('Contrasting structural rules on one axis count once and retain both labels',()=>{
 const day={stem:'Gap',branch:'In'};
 const natal={year:day,month:day,day,hour:day};
 const result=dailySignalFor(natal,{stem:'Gap',branch:'Hae'});
 assert.equal(result.score,4);
 assert.equal(result.confirmed,8);
 assert.deepEqual(result.checks[1].matches.map(x=>x.id),['six-harmony','six-break']);
});
test('Symbolic markers add no point and an unknown axis is not counted as zero',()=>{
 const result=dailySignalFor({day:{branch:'Sin'}},{stem:'Gap',branch:'Myo'});
 assert.equal(result.status,'partial');
 assert.equal(result.score,null);
 assert.equal(result.activated,0);
 assert.equal(result.confirmed,1);
 assert.deepEqual(result.possibleScoreRange,{min:0,max:7});
 assert.deepEqual(result.checks[5].matches,[]);
});
test('The chart exposes a daily-only score and keeps unknown birth hour partial',()=>{
 const input={birthDate:'1994-03-18',birthTime:'10:10',zone:'Asia/Seoul',seunYear:2024,wolunYear:2024,wolunOrdinal:1,ilunDate:'2024-02-04'};
 const full=chart(input);
 assert.equal(full.ilun.signal.status,'complete');
 assert.equal(full.ilun.signal.possible,8);
 assert.equal(full.seun.signal,undefined);
 assert.equal(full.wolun.signal,undefined);
 const partial=chart({...input,birthTime:'',dayRule:'late-rat'}).ilun.signal;
 assert.equal(partial.status,'partial');
 assert.equal(partial.score,null);
 assert.ok(partial.checks.find(x=>x.position==='hour'&&x.axis==='stem').status==='withheld');
});

test('Adjacent Ilun highlights can shift without changing their total score',()=>{
 const birth={birthDate:'1994-03-18',birthTime:'10:10',zone:'Asia/Seoul'};
 const a={date:'2024-02-01'},b={date:'2024-02-04'};
 const sameScore=compareTimingEndpoints(birth,a,b).dailySignal;
 assert.equal(sameScore.a.score,3);assert.equal(sameScore.b.score,3);assert.equal(sameScore.delta,0);
 assert.equal(sameScore.positions.find(x=>x.position==='day'&&x.axis==='stem').status,'only-b');
 assert.equal(sameScore.positions.find(x=>x.position==='year'&&x.axis==='branch').status,'only-a');
 const less=compareTimingEndpoints(birth,a,{date:'2024-02-02'}).dailySignal;
 assert.equal(less.delta,-2);
 assert.equal(compareTimingEndpoints(birth,{date:'2024-02-02'},a).dailySignal.delta,2);
 const partial=compareTimingEndpoints({...birth,birthTime:''},a,b).dailySignal;
 assert.equal(partial.delta,null);
 assert.ok(partial.positions.some(x=>x.status==='withheld'&&x.position==='hour'));
});
