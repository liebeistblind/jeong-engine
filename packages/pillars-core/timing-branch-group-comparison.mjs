export const BRANCH_GROUP_COMPARISON_PROFILE='jeong-observed-branch-group-comparison@1';

function views(result){
 const flow=result.longFlow;
 return {
  yearAndMonth:flow.concurrentSolarGroups,
  decadeAndYear:flow.observedDaeunGroups?.comparisons?.seun??null,
  decadeAndMonth:flow.observedDaeunGroups?.comparisons?.wolun??null,
  yearAndDay:result.dailySolarGroups?.seun??null,
  monthAndDay:result.dailySolarGroups?.wolun??null,
 };
}

const groupKey=group=>JSON.stringify([group.id,[...group.signs].sort()]);
const coverage=view=>!view?'unavailable':view.unsettled.length?'partial':'checked';
const signature=(group,view)=>JSON.stringify([
 group.status,
 group.addedBy,
 group.neededPeriodSigns,
 group.anchors,
 group.namedPeriodNeeds??null,
 Object.entries(view.observed),
]);

/** Compare one pair of active periods at a time; keep already-natal groups and
 * incomplete birth coverage distinct from timing-only evidence. */
export function compareObservedTimingBranchGroups(earlier,later){
 const left=views(earlier),right=views(later);
 const comparisons=Object.fromEntries(Object.keys(left).map(scope=>{
  const first=left[scope],second=right[scope];
  const firstCoverage=coverage(first),secondCoverage=coverage(second);
  const before=new Map((first?.groups??[]).map(group=>[groupKey(group),group]));
  const after=new Map((second?.groups??[]).map(group=>[groupKey(group),group]));
  const groups=[...new Set([...before.keys(),...after.keys()])].map(key=>{
   const a=before.get(key)??null,b=after.get(key)??null;
   const {id,label,signs}=a??b;
   let status;
   if(a&&b)status=signature(a,first)===signature(b,second)?'retained':'timing-basis-changed';
   else{
    const other=a?secondCoverage:firstCoverage;
    const absent=a?'later':'earlier',present=a?'earlier':'later';
    status=other==='unavailable'?present+'-observed-'+absent+'-unavailable':
     (a??b).status==='already-natal'?'existing-natal-group-different-observed-pair':
     other==='partial'?present+'-observed-'+absent+'-partial':present+'-only';
   }
   return {id,label,signs,status,earlier:a,later:b};
  });
  return [scope,{coverage:{earlier:firstCoverage,later:secondCoverage},
   signs:{earlier:first?.observed??null,later:second?.observed??null},groups}];
 }));
 return {profile:BRANCH_GROUP_COMPARISON_PROFILE,comparisons};
}
