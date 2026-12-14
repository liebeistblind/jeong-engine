import { HIDDEN_STEM_PROFILE } from './hidden-stems.mjs';
import { classifyTenGod } from './ten-gods.mjs';

export const DAY_STEM_ROOT_PROFILE = 'kr-day-stem-hidden-roster-evidence@1';
const positions = ['year', 'month', 'day', 'hour'];

// This is a comparison to the named hidden-stem roster, not a strength model.
export function dayStemRootEvidence(anchor, hidden) {
 const source = hidden?.profile ?? HIDDEN_STEM_PROFILE;
 const byPillar = Object.fromEntries(positions.map(position => {
  const roster = hidden?.byPillar?.[position] ?? null;
  const branch = hidden?.branches?.[position] ?? null;
  const missing = !anchor ? 'anchor-unresolved' : (hidden?.positionStatus?.[position] ?? 'unknown');
  if (!anchor || !roster || !branch) return [position, {branch, status:missing, matches:null}];
  const matches = roster.filter(record => record.element === anchor.element)
   .map(record => ({...record, relation:record.stem === anchor.stem ? 'same-stem' : 'same-phase'}));
  return [position, {branch, status:'compared', matches}];
 }));
 const month = hidden?.branches?.month??null;
 const principal=month?hidden.byPillar.month?.find(row=>row.role==='principal')??null:null;
 const monthMatches=byPillar.month.matches;
 const rosterStatus=monthMatches===null?'withheld':
  monthMatches.some(x=>x.relation==='same-stem')?'same-stem':
  monthMatches.length?'same-phase-only':'no-same-phase';
 const principalRole=anchor&&principal?classifyTenGod(anchor,principal):null;
 return {
  profile:DAY_STEM_ROOT_PROFILE,
  hiddenStemProfile:source,
  status:!anchor ? 'anchor-unresolved' :
   positions.every(k => byPillar[k].status === 'compared') ? 'complete' : 'partial',
  anchor:anchor ?? null,
  monthContext:month?{branch:month,principal,rosterStatus,principalRole}:null,
  byPillar,
 };
}
