import {hiddenStemsFor,tenGodFor} from './index.mjs';

/** Construct the reference person's actual confirmed natal stem witnesses.
 * The visible Day Stem is the comparison anchor, not an additional role.
 * A confirmed hidden stem remains valid even when another position is unknown. */
export function relationshipNatalRoleRoster(positions){
 return positions.map(row=>{
  const stem=row.stem?.stem??null,branch=row.branch?.branch??null;
  return {position:row.position,branch,visibleChecked:row.position==='day'||Boolean(stem),hiddenChecked:Boolean(branch),
   entries:[...(row.position!=='day'&&stem?[{slot:'visible',stem}]:[]),
    ...(branch?hiddenStemsFor(branch).map(x=>({slot:x.role,stem:x.stem})):[])]};
 });
}

/** Use the same person's Day Stem for both incoming and natal witnesses.
 * Different yin-yang polarity in the same phase is not an exact echo. */
export function relationshipNatalRoleEcho(anchor,incoming,roster){
 const unchecked=roster.flatMap(row=>[
  ...(!row.visibleChecked?[{position:row.position,axis:'stem'}]:[]),
  ...(!row.hiddenChecked?[{position:row.position,axis:'branch'}]:[]),
 ]);
 if(!anchor)return {status:'anchor-unconfirmed',exact:[],counterparts:[],unchecked};
 const exact=[],counterparts=[];
 for(const row of roster)for(const entry of row.entries){
  const role=tenGodFor(anchor,entry.stem),evidence={position:row.position,slot:entry.slot,stem:entry.stem,roleId:role.id,...(entry.slot==='visible'?{}:{branch:row.branch})};
  if(entry.stem===incoming.stem&&role.id===incoming.roleId)exact.push(evidence);
  else if(entry.stem!==incoming.stem&&tenGodFor(incoming.stem,entry.stem).relation==='same-phase')counterparts.push(evidence);
 }
 return {status:exact.length?(counterparts.length?'exact-and-counterpart':'exact'):
  counterparts.length?(unchecked.length?'phase-counterpart-reference-unconfirmed':'phase-counterpart'):unchecked.length?'reference-unconfirmed':'not-in-checked-natal',
  exact,counterparts,unchecked};
}
