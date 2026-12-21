import test from 'node:test';
import assert from 'node:assert/strict';
import {namingNatalContext,namingComparisonToNatal,namingPartSoundMeaning,namingAcrossNamePartsClockEvidence,keptNamingMeaningClockComparison} from './naming-natal-context.mjs';
import {reviewNamingParts} from './naming-review.mjs';
const natal=namingNatalContext({birthDate:'1994-02-17',birthTime:'10:10',zone:'Asia/Seoul'});
const view=parts=>namingComparisonToNatal(natal,reviewNamingParts(parts));

test('a chosen meaning aligns with only its own name part, not the other parts',()=>{
 const input=view([
  {kind:'given',onsets:['s','n','n'],meaning:{label:'sunlight',phase:'Fire'}},
  {kind:'family',onsets:['k'],meaning:{label:'a shore',phase:'Water'}},
 ]);
 const r=namingPartSoundMeaning(input);
 assert.deepEqual(r[0].channels[0].checked,[
  {phase:'Metal',syllables:[0],relation:'reverse-restraint'},
  {phase:'Fire',syllables:[1,2],relation:'same-phase'},
 ]);
 assert.equal(r[0].channels[0].status,'meaning-and-other-sound-phases');
 assert.equal(r[1].channels[0].status,'different-checked-phases');
 assert.equal(r[1].channels[0].checked.length,1);
 assert.equal(r[1].channels[0].checked[0].phase,'Wood');
});

test('an alternate pronunciation can share a meaning phase without reclassifying the primary pronunciation',()=>{
 const input=view([{kind:'given',onsets:['s','r',null],meaning:{label:'sunlight',phase:'Fire'}}]);
 const other=view([{kind:'given',onsets:['s','n',null]}]).sounds;
 const [{channels}]=namingPartSoundMeaning(input,other);
 assert.equal(channels[0].status,'different-checked-phases');
 assert.deepEqual(channels[0].unclassified,[{syllable:1,status:'outside-profile'},{syllable:2,status:'unrecorded'}]);
 assert.equal(channels[1].status,'meaning-and-other-sound-phases');
 assert.deepEqual(channels[1].unclassified,[{syllable:2,status:'unrecorded'}]);
});

test('missing meaning or unsupported sounds never turn into a disagreement',()=>{
 const input=view([{kind:'given',onsets:['r']},{kind:'family',onsets:['r'],meaning:{label:'a grove',phase:'Wood'}}]);
 const records=namingPartSoundMeaning(input);
 assert.equal(records.length,1);
 assert.equal(records[0].part,1);
 assert.equal(records[0].channels[0].status,'no-classified-sounds');
});
const completeName=[
 {kind:'given',onsets:['k'],meaning:{label:'warmth',phase:'Fire'}},
 {kind:'family',onsets:['m'],meaning:{label:'clarity',phase:'Metal'}},
];
function uncertainName(parts=completeName,dayRule='midnight',birthDate='1990-01-18'){
 return namingComparisonToNatal(namingNatalContext({birthDate,birthTime:'',zone:'Asia/Seoul',dayRule}),reviewNamingParts(parts));
}

test('each part can be wholly visible in a different chart while all phases require hidden stems',()=>{
 const view=uncertainName();
 const split=namingAcrossNamePartsClockEvidence(view);
 assert.deepEqual(split,{totalCases:12,partCounts:[{part:0,visible:2},{part:1,visible:2}],visible:0,withHidden:12,missing:0});
 const reverse=namingAcrossNamePartsClockEvidence(uncertainName([...completeName].reverse()));
 assert.deepEqual(reverse,split);
 const duplicate={...view,phaseClockCoverage:{...view.phaseClockCoverage,placements:[...view.phaseClockCoverage.placements,view.phaseClockCoverage.placements[0]]}};
 assert.deepEqual(namingAcrossNamePartsClockEvidence(duplicate),split);
});

test('a shared phase can serve two parts, but the whole name still lacks a phase in some charts',()=>{
 const input=uncertainName([
  {kind:'given',onsets:['k'],meaning:{label:'clarity',phase:'Metal'}},
  {kind:'family',onsets:['k'],meaning:{label:'a shore',phase:'Water'}},
 ],'midnight','1994-02-09');
 assert.deepEqual(namingAcrossNamePartsClockEvidence(input),
  {totalCases:12,partCounts:[{part:0,visible:4},{part:1,visible:4}],visible:0,withHidden:6,missing:6});
});

test('one jointly visible chart or an incomplete declared name rules out the split note',()=>{
 const early=uncertainName(completeName,'late-rat');
 assert.equal(early.phaseClockCoverage.placements.filter(({states})=>['Wood','Fire','Earth','Metal'].every(x=>states[x]==='visible')).length,1);
 assert.equal(namingAcrossNamePartsClockEvidence(early),null);
 assert.equal(namingAcrossNamePartsClockEvidence(uncertainName([completeName[0]])),null);
 for(const amend of [{onsets:['m',null]},{onsets:['m','r']},{onsets:['']},{meaning:null}])
  assert.equal(namingAcrossNamePartsClockEvidence(uncertainName([completeName[0],{...completeName[1],...amend}])),null);
 assert.deepEqual(namingAcrossNamePartsClockEvidence(uncertainName([{...completeName[0],onsets:['','k']},completeName[1]])),
  namingAcrossNamePartsClockEvidence(uncertainName()));
});


test('the same declared pronunciation can support two chosen meanings in different whole charts',()=>{
 const first={kind:'given',label:'Tate',onsets:['t'],meaning:{phase:'Wood',label:'grove'}};
 const second={...first,meaning:{phase:'Metal',label:'silver'}};
 const make=(part,rule='midnight')=>({parts:[part],view:uncertainName([part],rule)});
 const a=make(first),b=make(second);
 const [sense]=keptNamingMeaningClockComparison([a,b]);
 const counts=item=>Object.fromEntries(item.candidates.map(row=>[row.evidence.join('/'),row.cases]));
 assert.deepEqual(sense.meanings,[{phase:'Wood',label:'grove'},{phase:'Metal',label:'silver'}]);
 assert.deepEqual(sense.sounds,['Fire']);assert.equal(sense.totalCases,12);
 assert.deepEqual(counts(sense),{'hidden-included/hidden-included':8,'visible/hidden-included':2,'hidden-included/visible':2});
 assert.deepEqual(counts(keptNamingMeaningClockComparison([b,a])[0]),counts(sense));
 for(const alternate of [make({...second,onsets:['d']}),make({...second,label:'Tait'}),make({...second,meaning:null}),
  make(second,'late-rat'),make({...second,meaning:{phase:'Wood',label:'woods'}})])
 assert.deepEqual(keptNamingMeaningClockComparison([a,alternate]),[]);
 assert.deepEqual(keptNamingMeaningClockComparison([make({...first,onsets:['r']}),make({...second,onsets:['r']})]),[]);
});

test('saved meaning groups retain differing phase witnesses despite the same summary',()=>{
 const first={kind:'given',label:'Kai',onsets:['k'],meaning:{phase:'Fire',label:'warmth'}};
 const second={...first,meaning:{phase:'Metal',label:'silver'}};
 const saved=part=>({parts:[part],view:uncertainName([part])});
 const [a,b]=[saved(first),saved(second)];
 const [result]=keptNamingMeaningClockComparison([a,b]);
 assert.equal(result.totalCases,12);
 assert.deepEqual(result.sounds,['Wood']);
 const groups=result.candidates;
 assert.deepEqual(groups.map(({evidence,cases})=>[evidence,cases]),[
  [['hidden-included','hidden-included'],10],[['visible','hidden-included'],2],
 ]);
 const patterns=groups[0].phasePatterns;
 assert.deepEqual(patterns.map(({cases,states,example})=>[cases,states,example.hour]),[
  [8,{Wood:'hidden-only',Fire:'visible',Metal:'hidden-only'},'Im Ja'],
  [2,{Wood:'hidden-only',Fire:'visible',Metal:'visible'},'Gyeong Sin'],
 ]);
 for(const {phasePatterns,cases} of groups)assert.equal(phasePatterns.reduce((n,row)=>n+row.cases,0),cases);
 const [reverse]=keptNamingMeaningClockComparison([b,a]);
 assert.deepEqual(reverse.candidates[0].phasePatterns,patterns);
 assert.deepEqual(reverse.candidates[1].evidence,['hidden-included','visible']);
 const coverage=a.view.phaseClockCoverage;
 const dedup={...a,view:{...a.view,phaseClockCoverage:{...coverage,placements:[...coverage.placements,coverage.placements[0]]}}};
 assert.deepEqual(keptNamingMeaningClockComparison([dedup,b]),[result]);
});
