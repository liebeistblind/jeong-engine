import {namingComparisonToNatal,namingNatalContext} from './naming-natal-context.mjs';
import {reviewNamingParts} from './naming-review.mjs';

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
