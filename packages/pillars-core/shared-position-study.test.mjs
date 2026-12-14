import {test} from 'node:test';
import assert from 'node:assert/strict';
import {chart,compareDayBoundaryPolicies} from './index.mjs';
import {readFileSync} from 'node:fs';
import {NATAL_INTERACTION_RULES} from './natal-interactions.mjs';
import {CLASH_PRESETS} from './clash-context-presets.mjs';
import {compareSharedPositions,compareParallelPositions} from './shared-position-study.mjs';

const a=chart({birthDate:'1994-03-18',birthTime:'10:10'});
const b=chart({birthDate:'1994-03-24',birthTime:'18:10'});

test('Compare two named endpoints and do not promote their matches to a relationship verdict',()=>{
 const c=compareSharedPositions(a,'month',b,'hour');
 assert.equal(c.status,'compared');
 assert.deepEqual(c.structural.map(x=>[x.id,x.leftSign,x.rightSign]),[
  ['stem-clash','Jeong','Gye'],['six-clash','Myo','Yu'],
 ]);
 const reversed=compareSharedPositions(b,'hour',a,'month');
 assert.deepEqual(reversed.structural.map(x=>[x.id,x.rightSign,x.leftSign]),
  c.structural.map(x=>[x.id,x.leftSign,x.rightSign]));
 assert.equal(c.left.position,'month');
 assert.equal(c.right.position,'hour');
 assert.ok(!Object.hasOwn(c,'score'));
 assert.ok(!Object.hasOwn(c,'compatibility'));
});

test('Keep symbolic markers, known nonmatches and unknown positions distinct',()=>{
 const symbolic=compareSharedPositions(a,'hour',b,'year');
 assert.deepEqual(symbolic.symbolic.map(x=>x.id),['wonjin','gwimun']);
 assert.deepEqual(symbolic.structural,[]);
 assert.equal(compareSharedPositions(a,'month',b,'month').status,'no-supported-match');
 const x=chart({birthDate:'1994-03-18',dayRule:'late-rat'});
 assert.equal(compareSharedPositions(x,'hour',b,'year').left.status,'unavailable');
 const blocked=compareSharedPositions(x,'day',b,'year');
 assert.equal(blocked.status,'withheld');
 assert.equal(blocked.left.status,'ambiguous');
 assert.deepEqual(blocked.structural,[]);
 assert.deepEqual(blocked.symbolic,[]);
 const agreed=compareSharedPositions(x,'month',b,'hour');
 assert.equal(agreed.left.status,'confirmed-across-candidates');
 assert.deepEqual(agreed.structural,compareSharedPositions(a,'month',b,'hour').structural);
 assert.throws(()=>compareSharedPositions(a,'partner',b,'hour'),/choose/i);
});

test('The Lab worked example distinguishes focus changes from a missing endpoint',()=>{
 const a=chart({birthDate:'1994-03-24',birthTime:'18:10'});
 const b=chart({birthDate:'1994-03-12',birthTime:'06:10'});
 const missing=chart({birthDate:'1994-03-24',birthTime:''});
 const match=compareSharedPositions(a,'month',b,'day');
 const none=compareSharedPositions(a,'year',b,'year');
 const uncertain=compareSharedPositions(a,'year',missing,'hour');
 assert.deepEqual(match.structural.map(x=>[x.id,x.leftSign,x.rightSign]),[['six-clash','Myo','Yu']]);
 assert.deepEqual([none.left.pillar.branch,none.right.pillar.branch,none.status],['Sul','Sul','no-supported-match']);
 assert.equal(uncertain.status,'withheld');
 assert.equal(uncertain.right.status,'unavailable');
});

test('Swapping any two preset endpoints preserves evidence but not its assignment to A and B',()=>{
 const presets=Object.values(CLASH_PRESETS).map(p=>chart({...p,zone:'Asia/Seoul'}));
 const positions=['year','month','day','hour'];
 let matched=0, empty=0, withheld=0;
 for(const first of presets)for(const second of presets){
  for(const left of positions)for(const right of positions){
   const normal=compareSharedPositions(first,left,second,right);
   const swap=compareSharedPositions(second,right,first,left);
   assert.equal(normal.status,swap.status);
   assert.deepEqual(normal.left,swap.right);
   assert.deepEqual(normal.right,swap.left);
   for(const key of ['structural','symbolic']){
    const row=(rule,flip)=>[rule.kind,rule.id,flip?rule.rightSign:rule.leftSign,flip?rule.leftSign:rule.rightSign].join(':');
    assert.deepEqual(normal[key].map(x=>row(x,false)).sort(),swap[key].map(x=>row(x,true)).sort());
   }
   if(normal.status==='withheld'){
    assert.ok(!normal.left.pillar||!normal.right.pillar);
    assert.equal(normal.structural.length+normal.symbolic.length,0);
    withheld++;
   }else{
    assert.ok(normal.left.pillar&&normal.right.pillar);
    if(normal.status==='no-supported-match'){
     assert.equal(normal.structural.length+normal.symbolic.length,0);
     empty++;
    }else{
     assert.ok(normal.structural.length+normal.symbolic.length>0);
     matched++;
    }
   }
  }
 }
 const endpoints=presets.length*positions.length;
 const known=presets.reduce((total,c)=>total+positions.filter(pos=>c.pillars?.[pos]||c.candidateAgreement?.pillars?.[pos]).length,0);
 assert.equal(matched+empty+withheld,endpoints**2);
 assert.equal(withheld,endpoints**2-known**2);
 assert.ok(matched&&empty);
});

test('Parallel study compares the four like-named positions without scoring an unresolved hour',()=>{
 const a=chart({birthDate:'1994-03-24',birthTime:'10:10',zone:'Asia/Seoul'});
 const b=chart({birthDate:'1994-03-12',zone:'Asia/Seoul'});
 const report=compareParallelPositions(a,b);
 assert.deepEqual(Object.keys(report),['year','month','day','hour']);
 for(const [position,row] of Object.entries(report)){
  assert.deepEqual(row,compareSharedPositions(a,position,b,position));
 }
 assert.equal(report.hour.status,'withheld');
 assert.deepEqual(report.hour.structural,[]);
 assert.equal(report.year.status,'no-supported-match');
 const disputed=chart({birthDate:'2024-03-05',zone:'Asia/Seoul'});
 assert.equal(compareParallelPositions(disputed,b).month.status,'withheld');
 assert.equal(compareParallelPositions(disputed,b).month.left.status,'ambiguous');
});

test('The parallel workshop keeps simultaneous year clash and day harmony separate',()=>{
 const a=chart({birthDate:'2024-03-05',zone:'Asia/Seoul'});
 const b=chart({birthDate:'1994-03-12',birthTime:'10:10',zone:'Asia/Seoul'});
 const report=compareParallelPositions(a,b);
 const labels=row=>row.structural.map(r=>[r.id,r.leftSign,r.rightSign]);
 assert.deepEqual(labels(report.year),[['six-clash','Jin','Sul']]);
 assert.deepEqual(labels(report.day),[['six-harmony','Jin','Yu']]);
 assert.equal(report.month.left.status,'ambiguous');
 assert.equal(report.hour.left.status,'unavailable');
});

test('Every visible cross-chart pair rule links to its own theory table or chapter',()=>{
 const reference=readFileSync(new URL('../../docs/natal-interactions.html',import.meta.url),'utf8');
 const anchors=new Set(Array.from(reference.matchAll(/\bid="([^"]+)"/g),match=>match[1]));
 const visiblePairs=NATAL_INTERACTION_RULES.filter(rule=>rule.signs.length===2&&rule.id!=='hidden-combination');
 assert.ok(visiblePairs.length>0);
 for(const rule of visiblePairs)assert.ok(anchors.has(rule.id),rule.id);
});

test('Disputed endpoints expose distinct labels without choosing or comparing either candidate',()=>{
 const crossing=chart({birthDate:'2024-03-05',zone:'Asia/Seoul'});
 const pair=compareSharedPositions(crossing,'month',b,'day');
 assert.equal(pair.status,'withheld');
 assert.deepEqual(pair.left.alternatives,['Byeong In','Jeong Myo']);
 assert.equal(pair.left.pillar,null);
 assert.deepEqual(pair.structural,[]);
 assert.deepEqual(pair.symbolic,[]);
 assert.ok(!Object.hasOwn(compareSharedPositions(crossing,'hour',b,'day').left,'alternatives'));
});

test('Alternative calendar policies can change the selected Day evidence without a changed civil clock',()=>{
 const a={birthDate:'1994-03-18',birthTime:'23:15',zone:'Asia/Seoul'};
 const b=chart({birthDate:'1994-03-12',birthTime:'10:10',zone:'Asia/Seoul'});
 const midnight=compareParallelPositions(chart({...a,dayRule:'midnight'}),b);
 const late=compareParallelPositions(chart({...a,dayRule:'late-rat'}),b);
 assert.equal(midnight.day.left.pillar.pillar,'Gye Myo');
 assert.equal(late.day.left.pillar.pillar,'Gap Jin');
 assert.deepEqual(midnight.day.structural.map(rule=>rule.id),['stem-clash','six-clash']);
 assert.deepEqual(late.day.structural.map(rule=>rule.id),['six-harmony']);
 assert.deepEqual(midnight.year,late.year);
 assert.deepEqual(midnight.month,late.month);
 assert.notEqual(midnight.hour.left.pillar.pillar,late.hour.left.pillar.pillar);
 assert.equal(midnight.hour.status,'no-supported-match');
 assert.equal(late.hour.status,'no-supported-match');
});

test('Policy comparison changes only its selected chart and uses exact evidence identity',()=>{
 const a={birthDate:'1994-03-18',birthTime:'23:15',zone:'Asia/Seoul'};
 const b={birthDate:'1994-03-12',birthTime:'10:10',zone:'Asia/Seoul'};
 const diff=compareDayBoundaryPolicies(a,b);
 assert.equal(diff.target,'A');
 assert.equal(diff.rows.year.status,'unchanged');
 assert.equal(diff.rows.month.status,'unchanged');
 assert.equal(diff.rows.day.status,'changed');
 assert.equal(diff.rows.day.samePillars,false);
 assert.deepEqual(diff.rows.day.midnightOnly.map(r=>r.id),['stem-clash','six-clash']);
 assert.deepEqual(diff.rows.day.lateRatOnly.map(r=>r.id),['six-harmony']);
 assert.deepEqual(diff.rows.hour.midnightOnly,[]);
 assert.deepEqual(diff.rows.hour.lateRatOnly,[]);
 assert.equal(diff.rows.hour.status,'changed');
 assert.deepEqual(diff.rows.day.midnight.right,diff.rows.day.lateRat.right);
 const other=compareDayBoundaryPolicies(a,b,'B');
 assert.ok(Object.values(other.rows).every(r=>r.status==='unchanged'));
 assert.throws(()=>compareDayBoundaryPolicies(a,b,'both'),/Select Chart/);
});

test('A policy with an unresolved endpoint cannot lose or gain evidence by default',()=>{
 const a={birthDate:'1994-03-18',zone:'Asia/Seoul'};
 const b={birthDate:'1994-03-12',birthTime:'10:10',zone:'Asia/Seoul'};
 const diff=compareDayBoundaryPolicies(a,b);
 assert.equal(diff.rows.day.status,'withheld');
 assert.equal(diff.rows.day.midnight.status,'compared');
 assert.equal(diff.rows.day.lateRat.status,'withheld');
 assert.equal(diff.rows.day.midnightOnly,null);
 assert.equal(diff.rows.day.lateRatOnly,null);
 assert.equal(diff.rows.hour.status,'withheld');
 assert.deepEqual(Object.keys(diff.rows),['year','month','day','hour']);
});
