import test from 'node:test';
import assert from 'node:assert/strict';
import {compareDailySignals,dailySignalFor} from './daily-signal.mjs';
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

test('Same daily total and matched locations can retain different sign and rule evidence',()=>{
 const birth={birthDate:'1994-03-18',birthTime:'10:10',zone:'Asia/Seoul'};
 const a={date:'2024-02-01'},b={date:'2024-02-10'};
 const signal=compareTimingEndpoints(birth,a,b).dailySignal;
 assert.equal(signal.delta,0);
 assert.equal(signal.a.score,3);assert.equal(signal.b.score,3);
 assert.ok(signal.positions.every(x=>x.status==='at-both'||x.status==='neither'));
 assert.deepEqual(signal.changedAtBoth.map(x=>[x.position,x.axis]),[['year','branch'],['month','branch'],['day','branch']]);
 const [year]=signal.changedAtBoth;
 assert.deepEqual([year.a.observed,year.b.observed,year.changedRules],['Mi','Jin',true]);
 assert.deepEqual(year.a.rules.map(x=>x.id),['six-break','punishment-pair']);
 assert.deepEqual(year.b.rules.map(x=>x.id),['six-clash']);
 assert.deepEqual(compareTimingEndpoints(birth,a,a).dailySignal.changedAtBoth,[]);
 assert.ok(compareTimingEndpoints({...birth,birthTime:''},a,b).dailySignal.changedAtBoth.every(x=>x.position!=='hour'));
});

test('Different branches can use the same rule at the same known location even without an overall score',()=>{
 const natal={month:{branch:'Ja'}};
 const a=dailySignalFor(natal,{stem:'Gap',branch:'Sin'});
 const b=dailySignalFor(natal,{stem:'Gap',branch:'Jin'});
 const view=compareDailySignals(a,b);
 assert.equal(view.delta,null);
 assert.deepEqual(view.changedAtBoth,[{position:'month',axis:'branch',changedRules:false,
  a:{natal:'Ja',observed:'Sin',rules:[{id:'half-combination',label:'Half combination'}]},
  b:{natal:'Ja',observed:'Jin',rules:[{id:'half-combination',label:'Half combination'}]},
 }]);
});

test('Daily observations keep bounds for known partial counts without inventing a score or delta',()=>{
 const natal={day:{branch:'Sin'}};
 const a=dailySignalFor(natal,{stem:'Gap',branch:'Myo'});
 const b=dailySignalFor(natal,{stem:'Gap',branch:'In'});
 const r=compareDailySignals(a,b);
 assert.equal(r.delta,null);
 assert.deepEqual(r.a.possibleScoreRange,{min:0,max:7});
 assert.deepEqual(r.b.possibleScoreRange,{min:1,max:8});
 assert.equal(r.a.confirmed,1);assert.equal(r.b.confirmed,1);
 const noData=dailySignalFor({}, {stem:'Gap',branch:'In'});
 assert.equal(compareDailySignals(noData,b).a.possibleScoreRange,null);
 assert.equal(compareDailySignals(noData,b).a.confirmed,0);
});

test('Compare only the common birth signs while both full daily totals remain unknown',()=>{
 const birth={birthDate:'1994-03-18',birthTime:'',zone:'Asia/Seoul'};
 const a={date:'2024-02-01'},b={date:'2024-02-02'};
 const falling=compareTimingEndpoints(birth,a,b).dailySignal;
 assert.equal(falling.delta,null);
 assert.equal(falling.a.score,null);
 assert.equal(falling.b.score,null);
 assert.deepEqual(falling.shared,{checked:6,matchedA:3,matchedB:0,both:0,onlyA:3,onlyB:0,neither:3});
 assert.deepEqual(compareTimingEndpoints(birth,b,a).dailySignal.shared,
  {checked:6,matchedA:0,matchedB:3,both:0,onlyA:0,onlyB:3,neither:3});
 const same=compareTimingEndpoints(birth,a,{date:'2024-02-04'}).dailySignal;
 assert.deepEqual(same.shared,{checked:6,matchedA:3,matchedB:3,both:2,onlyA:1,onlyB:1,neither:2});
 assert.deepEqual(same.a.possibleScoreRange,{min:3,max:5});
 assert.deepEqual(same.b.possibleScoreRange,{min:3,max:5});
});

test('Uneven coverage compares only common locations with identical natal signs',()=>{
 const a=dailySignalFor({day:{branch:'Sin'},month:{stem:'Gap'}},{stem:'Gi',branch:'Myo'});
 const b=dailySignalFor({day:{branch:'Sin'},year:{branch:'Myo'}},{stem:'Gyeong',branch:'In'});
 const result=compareDailySignals(a,b);
 assert.equal(result.a.confirmed,2);
 assert.equal(result.b.confirmed,2);
 assert.equal(result.a.activated,1);
 assert.deepEqual(result.shared,{checked:1,matchedA:0,matchedB:1,both:0,onlyA:0,onlyB:1,neither:0});
 assert.equal(result.delta,null);
 const disjoint=dailySignalFor({hour:{branch:'Ja'}},{stem:'Gap',branch:'Chuk'});
 assert.equal(compareDailySignals(a,disjoint).shared,null);
 const different=dailySignalFor({day:{branch:'In'}},{stem:'Gap',branch:'Sin'});
 assert.equal(compareDailySignals(a,different).shared,null);
 assert.equal(compareDailySignals(a,different).positions.find(r=>r.position==='day'&&r.axis==='branch').status,'different-natal-sign');
});

test('Individually complete charts do not yield a full delta on different natal inputs',()=>{
 const inPillar={stem:'Gap',branch:'In'};
 const natal={year:inPillar,month:inPillar,day:inPillar,hour:inPillar};
 const x=dailySignalFor(natal,{stem:'Gi',branch:'Hae'});
 const same=compareDailySignals(x,x);
 assert.equal(same.delta,0);
 assert.equal(same.shared.checked,8);
 const y=dailySignalFor({...natal,hour:{stem:'Gap',branch:'Ja'}},{stem:'Gi',branch:'Hae'});
 const alternate=compareDailySignals(x,y);
 assert.equal(alternate.delta,null);
 assert.equal(alternate.shared.checked,7);
 assert.equal(alternate.changedAtBoth.length,0);
});

test('The active locations split into exclusive rule groups without filling an unknown Hour',()=>{
 const input={birthDate:'1998-03-18',birthTime:'10:10',zone:'Asia/Seoul',ilunDate:'2026-06-03'};
 const full=chart(input).ilun.signal;
 assert.deepEqual(full.footprint,{coordinationOnly:1,adjustmentOnly:1,both:1,otherOnly:0});
 assert.equal(Object.values(full.footprint).reduce((total,value)=>total+value,0),full.score);
 const partial=chart({...input,birthTime:''}).ilun.signal;
 assert.equal(partial.score,null);
 assert.equal(partial.activated,2);
 assert.deepEqual(partial.footprint,{coordinationOnly:1,adjustmentOnly:1,both:0,otherOnly:0});
});

test('Daily endpoints can change cue group without changing the active positions or their count',()=>{
 const birth={birthDate:'1994-03-18',birthTime:'10:10',zone:'Asia/Seoul'};
 const observe=date=>({date:'2024-02-'+date});
 const view=(a,b,timed=birth)=>compareTimingEndpoints(timed,observe(a),observe(b)).dailySignal;
 const change=(r,position)=>r.changedAtBoth.find(row=>row.position===position)?.cueGroupChange;
 const r=view('01','10');
 assert.equal(r.delta,0);
 assert.deepEqual(r.shared,{checked:8,matchedA:3,matchedB:3,both:3,onlyA:0,onlyB:0,neither:5});
 assert.equal(change(r,'year'),undefined);
 assert.deepEqual(change(r,'month'),{a:'coordinationOnly',b:'adjustmentOnly'});
 assert.deepEqual(change(view('10','01'),'month'),{a:'adjustmentOnly',b:'coordinationOnly'});
 assert.deepEqual(change(view('02','20'),'hour'),{a:'both',b:'adjustmentOnly'});
 assert.equal(change(view('02','20',{...birth,birthTime:''}),'hour'),undefined);
});