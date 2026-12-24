import {namingComparisonToNatal,namingNatalContext,summarizeNamingPhasePresence} from './naming-natal-context.mjs';
import {reviewNamingParts,summarizeNamingSequence} from './naming-review.mjs';

const examples=[
 {id:'march',label:'Chart A: March in Seoul',birthDate:'1994-03-18'},
 {id:'may',label:'Chart B: May in Seoul',birthDate:'1994-05-10'},
];
const name='Mina';

/** Both examples use an identical fictional name and declared sounds. */
export function namingChartContrast(){
 const review=reviewNamingParts([{kind:'given',onsets:['m','n']}]);
 return {name,examples:examples.map(({id,label,birthDate})=>{
  const birth={birthDate,birthTime:'10:10',zone:'Asia/Seoul',dayRule:'midnight'};
  const natal=namingNatalContext(birth);
  return {id,label,birth,view:namingComparisonToNatal(natal,review)};
 })};
}

/** Compare familiar given names with one fictional chart and one stated sound-phase goal. */
export function namingFitExamples(){
 const birth={birthDate:examples[0].birthDate,birthTime:'10:10',zone:'Asia/Seoul',dayRule:'midnight'};
 const natal=namingNatalContext(birth);
 const goal='forward-generation';
 const candidates=[{name:'Sam',onset:'s',sound:'S as in sun'},{name:'Max',onset:'m',sound:'M as in map'}]
  .map(({name,onset,sound})=>{
   const review=reviewNamingParts([{kind:'given',onsets:[onset]}]);
   const {sounds:[row]}=namingComparisonToNatal(natal,review);
   return {name,sound,row,meetsExampleGoal:row.dayStemRelation===goal};
  });
 return {birth,dayStem:natal.dayStem,monthBranch:natal.monthBranch,candidates};
}

/** Separate the spoken sequence from presence in the same fully specified fictional chart. */
export function namingFlowExamples(){
 const birth={birthDate:'1994-02-17',birthTime:'10:10',zone:'Asia/Seoul',dayRule:'midnight'};
 const natal=namingNatalContext(birth);
 const cases=[
  {name:'Sam Holt',parts:[['s'],['h']],spoken:['/s/','/h/']},
  {name:'Cole Banks',parts:[['k'],['b']],spoken:['/k/','/b/']},
  {name:'Cole Mason',parts:[['k'],['m','s']],spoken:['/k/','/m/','/s/']},
  {name:'Kate Hall',parts:[['k'],['h']],spoken:['/k/','/h/']},
  {name:'Nina',parts:[['n','n']],spoken:['/n/','/n/']},
  {name:'Alice White',parts:[['','l'],['w']],spoken:['no initial consonant','/l/','/w/']},
 ];
 const samples=cases.map(({name,parts,spoken})=>{
  const review=reviewNamingParts(parts.map((onsets,i)=>({kind:i?'family':'given',onsets})));
  const view=namingComparisonToNatal(natal,review);
  const sequence=review.sounds.entries.map((row,i)=>({sound:spoken[i],phase:row.phase}));
  const edges=review.sounds.adjacent.map(({relation})=>relation);
  const {type}=summarizeNamingSequence(edges);
  return {name,sequence,edges,type,review,presence:summarizeNamingPhasePresence(view,view.sounds)};
 });
 const comparisonSample=samples[0];
 const unknownBirth={...birth,birthTime:''};
 const unknown=namingComparisonToNatal(namingNatalContext(unknownBirth),comparisonSample.review);
 const hourContrast={
  name:comparisonSample.name,known:comparisonSample.presence,
  unknown:summarizeNamingPhasePresence(unknown,unknown.sounds),
  knownRosters:natal.hiddenPositionsChecked,unknownRosters:unknown.hiddenPositionsChecked,
 };
 const meaningContrast=Object.freeze([
  {label:'Hazel tree',phase:'Wood'}, {label:'Earth-toned hazel color',phase:'Earth'},
 ].map(meaning=>{
  const review=reviewNamingParts([{kind:'given',onsets:['h','z'],meaning}]);
  const view=namingComparisonToNatal(natal,review);
  return {meaning,sounds:summarizeNamingPhasePresence(view,view.sounds),
   meaningPresence:summarizeNamingPhasePresence(view,view.meanings)};
 }));
 return {birth,samples,hourContrast,meaningContrast};
}
