import {test} from 'node:test';
import assert from 'node:assert/strict';
import {chart,natalBasicsFor,koreanLunarToGregorian} from './index.mjs';
import {reviewNamingParts} from './naming-review.mjs';
import {keptNamePhaseContrast,namingComparisonToNatal,namingNatalContext,summarizeNamingPhasePresence} from './naming-natal-context.mjs';

test('Naming preserves the applied chart while flagging a solar boundary within its recorded minute',()=>{
 const make=(birthDate,birthTime)=>namingNatalContext({birthDate,birthTime,zone:'Asia/Seoul'});
 for(const [date,first,later,instant,emerges,recedes] of [
  ['2024-02-04','17:26','17:27','2024-02-04T08:26:49.630Z','Fire','Water'],
  ['2027-02-04','10:46','10:47','2027-02-04T01:46:24.431Z','Water','Metal'],
 ]){
  const a=make(date,first),b=make(date,later);
  assert.equal(a.solarMinuteBoundary.utc,instant);
  assert.equal(b.solarMinuteBoundary,null);
  assert.deepEqual(a.positions.slice(2),b.positions.slice(2));
  assert.equal(a.visibleLocations[emerges].length,0);
  assert.ok(a.hiddenLocations[emerges].length>0&&b.visibleLocations[emerges].length>0);
  assert.ok(a.visibleLocations[recedes].length>0&&b.hiddenLocations[recedes].length>0);
  assert.equal(b.visibleLocations[recedes].length,0);
 }
 const month=make('2024-03-05','11:22').solarMinuteBoundary;
 assert.equal(month.before.year,month.after.year);
 assert.notEqual(month.before.month,month.after.month);
 assert.equal(make('2024-02-04','').solarMinuteBoundary,null);
});

const seoul={birthDate:'1994-03-18',birthTime:'10:10',zone:'Asia/Seoul'};
const review=reviewNamingParts([{kind:'given',onsets:['m','f',null],meaning:{label:'Quiet care',phase:'Wood'}}]);

test('Name evidence is compared to the real Day Stem and Month Branch separately',()=>{
 const context=namingNatalContext(seoul),natal=natalBasicsFor(chart(seoul));
 assert.equal(context.status,'complete');
 assert.equal(context.confirmedSigns,8);
 assert.equal(context.dayStem.stem,natal[2].stem.stem);
 assert.equal(context.monthBranch.branch,natal[1].branch.branch);
 const result=namingComparisonToNatal(context,review);
 assert.deepEqual([result.sounds[0].phase,result.sounds[0].dayStemRelation,result.sounds[0].monthBranchRelation],
  ['Earth','forward-restraint','reverse-restraint']);
 assert.deepEqual([result.meanings[0].phase,result.meanings[0].dayStemRelation,result.meanings[0].monthBranchRelation],
  ['Wood','reverse-generation','same-phase']);
 assert.equal(result.sounds[1].visibleInChart,null);
 assert.equal(result.sounds[1].sourceStatus,'outside-profile');
 assert.equal(result.sounds[2].sourceStatus,'unrecorded');
 assert.ok(!Object.hasOwn(result,'score')&&!Object.hasOwn(result,'recommended'));
});

test('The same name can have different relationships to different confirmed birth anchors',()=>{
 const first=namingComparisonToNatal(namingNatalContext(seoul),review);
 const second=namingComparisonToNatal(namingNatalContext({...seoul,birthDate:'1994-05-10'}),review);
 assert.notEqual(first.dayStem.phase,second.dayStem.phase);
 assert.notEqual(first.sounds[0].dayStemRelation,second.sounds[0].dayStemRelation);
});

test('No hour or unsettled Day Stem is invented for a birth date without time',()=>{
 const context=namingNatalContext({...seoul,birthTime:'',dayRule:'late-rat'});
 const result=namingComparisonToNatal(context,review);
 assert.equal(context.status,'partial');assert.equal(context.positions[3].stem,null);assert.equal(context.positions[3].branch,null);
 assert.ok(context.confirmedSigns<8);
 assert.equal(context.dayStem,null);
 assert.equal(result.sounds[0].dayStemRelation,null);
 assert.ok(result.sounds[0].monthBranchRelation);
 assert.ok(result.sounds[0].visibleInChart.every(row=>row.position!=='hour'));
});

test('An explicitly converted Korean lunar date uses the same civil chart',()=>{
 const converted=koreanLunarToGregorian('2024-01-01',{leap:false}).gregorian;
 assert.equal(converted,'2024-02-10');
 assert.deepEqual(namingNatalContext({...seoul,birthDate:converted}),namingNatalContext({...seoul,birthDate:'2024-02-10'}));
});

test('A name phase absent from visible signs can still occur in confirmed hidden stems',()=>{
 const chosen=reviewNamingParts([{kind:'given',onsets:['s']}]);
 const full=namingComparisonToNatal(namingNatalContext(seoul),chosen);
 assert.equal(full.hiddenPositionsChecked,4);
 assert.deepEqual(full.sounds[0].visibleInChart,[]);
 assert.deepEqual(full.sounds[0].hiddenInChart,[
  {position:'year',stem:'Sin',role:'carryover'},{position:'hour',stem:'Gyeong',role:'intermediate'},
 ]);
 const partial=namingComparisonToNatal(namingNatalContext({...seoul,birthTime:''}),chosen);
 assert.equal(partial.chartStatus,'partial');
 assert.deepEqual(partial.sounds[0].hiddenInChart,[{position:'year',stem:'Sin',role:'carryover'}]);
});

test('The same Day Stem and visible phase counts can have different Month roots',()=>{
 const first=namingNatalContext({...seoul,birthDate:'1994-02-17'});
 const second=namingNatalContext({...seoul,birthDate:'1994-05-28'});
 const counts=v=>Object.values(v.visibleLocations).map(x=>x.length);
 assert.deepEqual(counts(first),counts(second));
 assert.equal(first.dayStem.stem,'Gap');assert.equal(second.dayStem.stem,'Gap');
 assert.deepEqual(first.birthBasis,{
  monthToDay:'same-phase',monthPrincipal:{stem:'Gap',phase:'Wood'},monthRootStatus:'same-stem',
  monthExactRoots:[{stem:'Gap',role:'principal'}],
 });
 assert.deepEqual(second.birthBasis,{
  monthToDay:'reverse-generation',monthPrincipal:{stem:'Byeong',phase:'Fire'},monthRootStatus:'no-same-phase',
  monthExactRoots:[],
 });
 const uncertain=namingNatalContext({...seoul,birthTime:'',dayRule:'late-rat'});
 assert.equal(uncertain.birthBasis.monthToDay,null);
 assert.equal(uncertain.birthBasis.monthRootStatus,'withheld');
 assert.deepEqual(uncertain.birthBasis.monthPrincipal,{stem:'Eul',phase:'Wood'});
});

test('Kept name contrast compares only recorded phases and never mixes meanings or pronunciation alternatives',()=>{
 const row=phase=>({phase});
 const candidate=(sounds,meanings,other)=>({view:{sounds:sounds.map(row),meanings:meanings.map(row)},otherRows:other.map(row)});
 const [sounds,meanings]=keptNamePhaseContrast([
  candidate(['Earth','Metal',null],['Water'],['Fire']),
  candidate(['Earth','Fire'],[],['Metal']),
  candidate([null],['Water','Wood'],[]),
 ]);
 assert.deepEqual(sounds,{channel:'sounds',comparable:[0,1],skipped:[2],shared:['Earth'],
  only:[{index:0,phases:['Metal']},{index:1,phases:['Fire'],unresolvedOptions:[0]}]});
 assert.deepEqual(meanings,{channel:'meanings',comparable:[0,2],skipped:[1],shared:['Water'],only:[{index:2,phases:['Wood']}]});
 assert.deepEqual(keptNamePhaseContrast([candidate([],['Water'],[])])[1].only,[]);
});

test('Presence separates visible, hidden-only, absent from complete chart and unknown slot',()=>{
 const review=reviewNamingParts([{kind:'given',onsets:['s','h','k','h']}]);
 const birth={birthDate:'1994-02-17',birthTime:'10:10',zone:'Asia/Seoul'};
 const complete=namingComparisonToNatal(namingNatalContext(birth),review);
 const partial=namingComparisonToNatal(namingNatalContext({...birth,birthTime:''}),review);
 assert.deepEqual(summarizeNamingPhasePresence(complete,complete.sounds).map(({phase,status})=>[phase,status]),
  [['Metal','hidden-only'],['Water','not-found'],['Wood','visible']]);
 assert.deepEqual(summarizeNamingPhasePresence(partial,partial.sounds).map(({phase,status})=>[phase,status]),
  [['Metal','hidden-only'],['Water','unconfirmed'],['Wood','visible']]);
});
