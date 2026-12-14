import { HIDDEN_STEM_PROFILE } from './hidden-stems.mjs';

export const HIDDEN_STEM_VISIBILITY_PROFILE = 'kr-hidden-stem-visible-repetition@1';
const positions = ['year','month','day','hour'];

// The matching unit is the exact stem. A visible stem is shared by every
// candidate or stays unresolved; a same-phase stem is not a substitute.
export function hiddenStemVisibility(hidden, visible) {
 const visibleByPillar = Object.fromEntries(positions.map(position => {
  const entry = visible?.[position];
  return [position, entry?.value
   ? {stem:entry.value,status:'confirmed'}
   : {stem:null,status:entry?.status ?? 'unknown'}];
 }));
 const unresolvedVisible = positions.filter(k => !visibleByPillar[k].stem);
 const byPillar = Object.fromEntries(positions.map(position => {
  const branch=hidden?.branches?.[position] ?? null;
  const roster=hidden?.byPillar?.[position] ?? null;
  if(!branch||!roster)return [position,{branch,status:hidden?.positionStatus?.[position] ?? 'unknown',rows:null}];
  return [position,{branch,status:'compared',rows:roster.map(stem=>{
   const matches=positions.filter(k => visibleByPillar[k].stem===stem.stem);
   return {...stem,visiblePositions:matches,
    status:matches.length?'visible':unresolvedVisible.length?'undetermined':'not-visible'};
  })}];
 }));
 return {profile:HIDDEN_STEM_VISIBILITY_PROFILE,hiddenStemProfile:hidden?.profile ?? HIDDEN_STEM_PROFILE,
  visibleByPillar,unresolvedVisible,byPillar};
}
