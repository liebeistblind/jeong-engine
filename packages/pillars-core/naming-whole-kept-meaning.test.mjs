import test from 'node:test';
import assert from 'node:assert/strict';
import {namingNatalContext,namingComparisonToNatal,keptNamingMeaningClockComparison} from './naming-natal-context.mjs';
import {reviewNamingParts} from './naming-review.mjs';
const zone='Asia/Seoul',dayRule='midnight';
const natal=namingNatalContext({birthDate:'1990-01-18',birthTime:'',zone,dayRule});
const meaning=(phase,label)=>({phase,label});
function option(phase,label, familyOnsets=['m','s'],familyMeaning=meaning('Fire','warmth')){
 const parts=[{kind:'given',label:'Kaya',onsets:['k'],meaning:meaning(phase,label)},
  {kind:'family',label:'Mason',onsets:familyOnsets,meaning:familyMeaning}];
 return {parts,view:namingComparisonToNatal(natal,reviewNamingParts(parts))};
}
const compare=(onsets,meaning)=>keptNamingMeaningClockComparison([
 option('Fire','hearth',onsets,meaning),option('Metal','silver',onsets,meaning)])[0];
test('the edited part has different evidence while the whole name retains both phases through specific unchanged sources',()=>{
 const info=compare();
 assert.deepEqual(info.candidates.map(r=>[r.evidence,r.cases]),[
  [['hidden-included','hidden-included'],10],[['visible','hidden-included'],2],
 ]);
 assert.deepEqual(info.wholeUnchanged,{roster:['Wood','Fire','Earth','Metal'],phaseSources:[
  {phase:'Fire',sources:[{part:1,channel:'meaning'}]},
  {phase:'Metal',sources:[{part:1,channel:'sound'}]},
 ],totals:{visible:0,'hidden-included':12,missing:0}});
 assert.equal(info.totalCases,12);
 const reversed=keptNamingMeaningClockComparison([option('Metal','silver'),option('Fire','hearth')])[0];
 assert.deepEqual(reversed.wholeUnchanged,{...info.wholeUnchanged,phaseSources:info.wholeUnchanged.phaseSources.toReversed()});
});
test('do not make a whole-name claim with a missing phase, unknown pronunciation, or missing meaning',()=>{
 for(const item of [compare(['m']),compare(['m','f']),compare(['m',null]),compare(['m','s'],null),compare(['m','s'],meaning('Water','stream'))]){
  assert.ok(item.candidates.some(r=>r.evidence[0]!==r.evidence[1]));
  assert.equal(item.wholeUnchanged,undefined);
 }
});

test('the same complete result can hide a visible versus hidden witness for one changed meaning',()=>{
 const basis=namingNatalContext({birthDate:'1990-02-02',birthTime:'',zone,dayRule});
 const make=(phase,label,onsets=['k'])=>{
  const parts=[{kind:'given',label:'Kaya',onsets,meaning:meaning(phase,label)}];
  return {parts,view:namingComparisonToNatal(basis,reviewNamingParts(parts))};
 };
 const a=make('Metal','silver'),b=make('Water','stream');
 const [x]=keptNamingMeaningClockComparison([a,b]);
 assert.equal(x.totalCases,12);
 assert.ok(x.candidates.every(({evidence})=>evidence[0]===evidence[1]));
 assert.deepEqual(x.meaningWitnessTies,[{states:['hidden-only','visible'],cases:1}]);
 assert.equal(x.wholeUnchanged,undefined);
 assert.deepEqual(keptNamingMeaningClockComparison([b,a])[0].meaningWitnessTies,[{states:['visible','hidden-only'],cases:1}]);
 assert.deepEqual(keptNamingMeaningClockComparison([a,a]),[]);
 assert.deepEqual(keptNamingMeaningClockComparison([a,make('Water','stream',['m'])]),[]);
});

test('two hidden-only meanings with identical broad scope can differ by an actual common natal pillar',()=>{
 const natal=namingNatalContext({birthDate:'1990-02-02',birthTime:'',zone,dayRule});
 const option=(phase,label,basis=natal)=>{
  const parts=[{kind:'given',label:'Kaya',onsets:['k'],meaning:meaning(phase,label)}];
  return {parts,view:namingComparisonToNatal(basis,reviewNamingParts(parts))};
 };
 const silver=option('Metal','silver'),stream=option('Water','stream');
 const [result]=keptNamingMeaningClockComparison([silver,stream]);
 const example={year:'Gi Sa',month:'Jeong Chuk',day:'Mu Sul',hour:'Byeong Jin'};
 assert.deepEqual(result.hiddenPillarTies,[{shared:[[],['hour']],cases:1,example}]);
 assert.deepEqual(result.meaningWitnessTies,[{states:['hidden-only','visible'],cases:1}],'different visibility belongs to a different whole chart');
 assert.deepEqual(keptNamingMeaningClockComparison([stream,silver])[0].hiddenPillarTies,[{shared:[['hour'],[]],cases:1,example}]);
 const bad=structuredClone(silver),rows=bad.view.phaseClockCoverage.placements;
 rows.find(r=>r.example.hour==='Byeong Jin').locations.Water=[];
 assert.equal(keptNamingMeaningClockComparison([bad,stream])[0].hiddenPillarTies,undefined,'missing exact locations cannot suggest different pillars');
 assert.equal(keptNamingMeaningClockComparison([stream,bad])[0].hiddenPillarTies,undefined,'the withheld witness cannot depend on which option is first');
 const duplicate=structuredClone(silver);
 const placement=duplicate.view.phaseClockCoverage.placements.find(p=>p.example.hour==='Byeong Jin');
 duplicate.view.phaseClockCoverage.placements.push(placement);
 assert.deepEqual(keptNamingMeaningClockComparison([duplicate,stream])[0].hiddenPillarTies,result.hiddenPillarTies);
 assert.deepEqual(keptNamingMeaningClockComparison([silver,option('Water','stream',namingNatalContext({birthDate:'1990-02-02',birthTime:'08:10',zone,dayRule}))]),[]);
});

test('resolved Naming clock keeps the checked hidden-pillar contrast for the same birth basis',()=>{
 const make=(phase,label,birthTime,extra={})=>{
  const parts=[{kind:'given',label:'Kaya',onsets:['k'],meaning:meaning(phase,label)}];
  const natal=namingNatalContext({birthDate:'1990-02-02',birthTime,zone,dayRule,...extra});
  return {parts,view:namingComparisonToNatal(natal,reviewNamingParts(parts))};
 };
 const pair=(time,extra)=>[make('Metal','silver',time,extra),make('Water','stream',time,extra)];
 const [a,b]=pair('08:10');
 const [result]=keptNamingMeaningClockComparison([a,b]);
 const example={year:'Gi Sa',month:'Jeong Chuk',day:'Mu Sul',hour:'Byeong Jin'};
 assert.equal(result.chartScope,'resolved');
 assert.equal(result.totalCases,undefined);
 assert.equal(result.candidates,undefined);
 assert.equal(a.view.phaseClockCoverage,undefined);
 assert.deepEqual(result.hiddenPillarTies,[{shared:[[],['hour']],cases:1,example}]);
 assert.deepEqual(keptNamingMeaningClockComparison([b,a])[0].hiddenPillarTies,[{shared:[['hour'],[]],cases:1,example}]);
 for(const time of ['06:10','10:10'])assert.deepEqual(keptNamingMeaningClockComparison(pair(time)),[]);
 for(const other of [pair('08:11')[1],pair('06:10')[1],pair('')[1],pair('08:10',{dayRule:'late-rat'})[1]]){
  assert.deepEqual(keptNamingMeaningClockComparison([a,other]),[],'different clock input or basis must not be combined');
 }
 const damaged=structuredClone(b);damaged.view.resolvedMeaningChart.hidden.Water.pop();
 assert.deepEqual(keptNamingMeaningClockComparison([a,damaged]),[]);
 assert.deepEqual(keptNamingMeaningClockComparison([damaged,a]),[]);
});

test('a single resolved chart shows a changed meaning that is absent, without candidate counts',()=>{
 const n=namingNatalContext({birthDate:'1994-02-17',birthTime:'10:10',zone,dayRule});
 const keep=(phase,label,onsets=['k'])=>{
  const parts=[{kind:'given',label:'Kaya',onsets,meaning:meaning(phase,label)}];
  return {parts,view:namingComparisonToNatal(n,reviewNamingParts(parts))};
 };
 const a=keep('Metal','silver'),b=keep('Water','stream');
 const [out]=keptNamingMeaningClockComparison([a,b]);
 assert.equal(out.chartScope,'resolved');
 assert.equal(out.totalCases,undefined);
 assert.equal(out.candidates,undefined);
 assert.deepEqual(out.resolvedContrast,{
  evidence:['hidden-included','missing'],meaningStates:['hidden-only','not-found'],
  soundStates:[{phase:'Wood',state:'visible'}],
 });
 assert.deepEqual(keptNamingMeaningClockComparison([b,a])[0].resolvedContrast,
  {...out.resolvedContrast,evidence:['missing','hidden-included'],meaningStates:['not-found','hidden-only']});
 for(const row of [keep('Metal','silver leaf'),keep('Water','stream',['m'])])assert.deepEqual(keptNamingMeaningClockComparison([a,row]),[]);
 const damaged=structuredClone(b);damaged.view.resolvedMeaningChart.hidden.Metal=[];
 assert.deepEqual(keptNamingMeaningClockComparison([a,damaged]),[]);
 assert.deepEqual(keptNamingMeaningClockComparison([damaged,a]),[]);
 const c=keep('Fire','hearth'),d=keep('Wood','woodland');
 assert.deepEqual(keptNamingMeaningClockComparison([c,d]),[]);
});


test('entering the actual clock keeps the visible versus hidden meaning witness when both summaries agree',()=>{
 const make=(phase,label,time='21:10')=>{
  const basis=namingNatalContext({birthDate:'1990-02-02',birthTime:time,zone,dayRule});
  const parts=[{kind:'given',label:'Kaya',onsets:['k'],meaning:meaning(phase,label)}];
  return {parts,view:namingComparisonToNatal(basis,reviewNamingParts(parts))};
 };
 const a=make('Metal','silver'),b=make('Water','stream'),[x]=keptNamingMeaningClockComparison([a,b]);
 assert.equal(x.chartScope,'resolved');
 assert.deepEqual(x.resolvedContrast,{evidence:['hidden-included','hidden-included'],
  meaningStates:['hidden-only','visible'],soundStates:[{phase:'Wood',state:'hidden-only'}]});
 assert.equal(x.totalCases,undefined);
 assert.equal(x.meaningWitnessTies,undefined);
 assert.deepEqual(keptNamingMeaningClockComparison([b,a])[0].resolvedContrast.meaningStates,['visible','hidden-only']);
 assert.deepEqual(keptNamingMeaningClockComparison([a,make('Water','stream','22:10')]),[]);
 assert.deepEqual(keptNamingMeaningClockComparison([a,make('Metal','argent')]),[]);
 assert.deepEqual(keptNamingMeaningClockComparison([a,make('Water','stream','')])[0],undefined);
});
