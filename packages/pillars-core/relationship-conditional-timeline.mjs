const key=({axis,aPosition,bPosition,left,right})=>JSON.stringify([axis,aPosition,bPosition,left,right]);
const shared='both-same-pair';
const validLevels=['seun','wolun','ilun'];
const states=[shared,'both-different-pairs','a-only','b-only','neither'];

const dailyMask=origins=>origins.reduce((mask,levels,i)=>mask|((levels.length===1&&levels[0]==='ilun'?1:0)<<i),0);

// At least one shared route is enough. Test the alternatives inside the same
// whole-chart pairing; evidence in two disjoint cases does not offer a choice.
function dailyAlternativesForPairs(byPair,sharedCases){
 const byCase=new Map();
 for(const [,item] of byPair)for(const index of item.caseIndexes){
  const origins=item.origins.get(index);
  if(!origins)return null;
  const options=byCase.get(index)??new Set();
  options.add(dailyMask(origins));byCase.set(index,options);
 }
 if(byCase.size!==sharedCases)return null;
 const counts={either:0,aOnly:0,bOnly:0,withoutDay:0,both:0};
 for(const masks of byCase.values()){
  const outcome=masks.has(0)?'withoutDay':masks.has(1)&&masks.has(2)?'either':
   masks.has(1)?'aOnly':masks.has(2)?'bOnly':'both';
  counts[outcome]++;
 }
 return {sharedCases,counts};
}


/** Partition the checked clock once; compare exact coordinates, axis and signs,
 * not just the category, or the overall durations from a chart pair. Counts
 * only describe feasible whole chart pairs. */
export function conditionalRelationshipTimeline(frame){
 if(!Array.isArray(frame?.spans)||!frame.spans.length)return null;
 const rows=frame.spans.map(({startUtc,endExclusiveUtc,elapsedMs})=>({
  startUtc,endExclusiveUtc,elapsedMs,states:new Map(),pairs:new Map(),
 }));
 let cases=0;
 return {
  add(intervals){
   if(!Array.isArray(intervals)||!intervals.length||intervals[0]?.startUtc!==rows[0].startUtc||
     intervals.at(-1)?.endExclusiveUtc!==rows.at(-1).endExclusiveUtc||
     intervals.some((row,i)=>!Number.isSafeInteger(row.elapsedMs)||row.elapsedMs<=0||
      Date.parse(row.endExclusiveUtc)-Date.parse(row.startUtc)!==row.elapsedMs||
      (i>0&&row.startUtc!==intervals[i-1].endExclusiveUtc)))return false;
   // Validate the entire case before changing any tally.
   let slot=0;
   const found=[];
   for(const span of rows){
    while(intervals[slot]?.endExclusiveUtc<=span.startUtc)slot++;
    const row=intervals[slot];
    if(!row||row.startUtc>span.startUtc||row.endExclusiveUtc<span.endExclusiveUtc||!states.includes(row.state)||
      !Array.isArray(row.sharedPairs)||(row.state===shared)!==Boolean(row.sharedPairs.length))return false;
    if(row.sharedPairs.some(p=>![p.axis,p.aPosition,p.bPosition,p.left,p.right].every(x=>typeof x==='string'&&x)))return false;
    const sources=new Map();
    for(const detail of row.sharedSources??[]){
     const a=detail.checked?.a?.calendar,b=detail.checked?.b?.calendar;
     if(![a,b].every(levels=>Array.isArray(levels)&&levels.length&&levels.every(level=>validLevels.includes(level))))continue;
     const sorted=levels=>validLevels.filter(level=>levels.includes(level));
     const normalized=[sorted(a),sorted(b)];
     const id=key(detail), prior=sources.get(id);
     if(prior&&JSON.stringify(prior)!==JSON.stringify(normalized))return false;
     sources.set(id,normalized);
    }
    found.push({row,sources});
   }
   for(const [i,{row,sources}] of found.entries()){
    const tally=rows[i];
    const stateCases=tally.states.get(row.state)??[];
    stateCases.push(cases);
    tally.states.set(row.state,stateCases);
    for(const [id,pair] of new Map(row.sharedPairs.map(p=>[key(p),p]))){
     const item=tally.pairs.get(id)??{pair,caseIndexes:[],origins:new Map()};
     item.caseIndexes.push(cases);
     const origins=sources.get(id);
     if(origins)item.origins.set(cases,origins);
     tally.pairs.set(id,item);
    }
   }
   cases++;
   return true;
  },
  finish(expectedCases){
   if(cases!==expectedCases||!cases)return null;
   const intervals=[];
   let lastCohorts=null,previousShared=null,previousPairs=null;
   for(const {states:counts,pairs,...span} of rows){
    const byState=states.filter(s=>counts.has(s)).map(state=>[state,counts.get(state)]);
    const statesSeen=byState.map(([state,list])=>({state,cases:list.length}));
    if(statesSeen.reduce((sum,row)=>sum+row.cases,0)!==cases)return null;
    const byPair=[...pairs.entries()].sort(([a],[b])=>a<b?-1:a>b?1:0);
    const seen=byPair.map(([,item])=>{
     const dailyBasis={calendarWithoutDay:0,aNeedsDay:0,bNeedsDay:0,bothNeedDay:0,unverified:0};
     for(const index of item.caseIndexes){
      const origins=item.origins.get(index);
      if(!origins){dailyBasis.unverified++;continue;}
      const mask=dailyMask(origins);
      dailyBasis[['calendarWithoutDay','aNeedsDay','bNeedsDay','bothNeedDay'][mask]]++;
     }
     // Each exact pair has its own cohort. Dropping Ilun for this pair
     // cannot say what other positions or sign pairs still provide.
     return {...item.pair,cases:item.caseIndexes.length,
      ...(dailyBasis.aNeedsDay||dailyBasis.bNeedsDay||dailyBasis.bothNeedDay?{dailyBasis}:{})};
    });
    const every=seen.filter(pair=>pair.cases===cases);
    const sharedInAny=counts.get(shared)?.length??0;
    const sharedAgreement=every.length?'same-exact-pair-in-all':
     sharedInAny===cases?'shared-in-all-pair-varies':sharedInAny?'shared-in-some':'not-shared-in-checked-scope';
    const row={...span,states:statesSeen,sharedPairs:seen,sharedAgreement};
    const alternatives=byPair.length>1?dailyAlternativesForPairs(byPair,sharedInAny):null;
    if(alternatives?.counts.either)row.sharedDailyAlternatives=alternatives;
    // Pair labels are not independent: the same feasible chart pairing may
    // support several exact pairs. Count that chart pairing only once here.
    if(byPair.length>1){
     const multiplicity=new Map();
     for(const [,item] of byPair)for(const index of item.caseIndexes)
      multiplicity.set(index,(multiplicity.get(index)??0)+1);
     const multiple=[...multiplicity.values()].filter(n=>n>1).length;
     if(multiple){
      row.sharedPairMultiplicity={one:sharedInAny-multiple,multiple};
      // A single pair needing someone's Ilun does not establish that all
      // alternative exact pairs need that person's Ilun on the same charts.
      const counts=alternatives?.counts;
      const person=counts?.aOnly===sharedInAny?'a':counts?.bOnly===sharedInAny?'b':null;
      if(person)row.sharedDailyAnchor={person,sharedCases:sharedInAny,withMultiplePairs:multiple};
     }
    }
    const prior=intervals.at(-1);
    // Matching totals alone cannot join intervals: a different pair of
    // feasible charts may produce the same count in the next interval.
    const cohorts=JSON.stringify([byState,byPair.map(([id,item])=>[id,item.caseIndexes,[...item.origins]])]);
    if(prior?.endExclusiveUtc===row.startUtc&&lastCohorts===cohorts){
     prior.endExclusiveUtc=row.endExclusiveUtc;prior.elapsedMs+=row.elapsedMs;
    }else{
     const here=counts.get(shared)??[];
     if(prior?.endExclusiveUtc===row.startUtc&&previousShared){
      const retained=here.filter(index=>previousShared.has(index)).length;
      const gained=here.length-retained,ended=previousShared.size-retained;
      if(gained||ended)row.sharedTransition={retained,gained,ended,neither:cases-retained-gained-ended};
      // A chart pairing can keep some common evidence when this exact pair
      // ends. Match the candidate indexes, not identical before/after counts.
      const exactChanges=[];
      for(const [id,item] of new Map([...previousPairs,...pairs])){
       const earlier=new Set(previousPairs.get(id)?.caseIndexes??[]);
       const current=pairs.get(id)?.caseIndexes??[];
       const kept=current.filter(index=>earlier.has(index)).length;
       const began=current.length-kept,stopped=earlier.size-kept;
       if(!began&&!stopped)continue;
       // The overall transition already explains a pair covering the entire
       // shared cohort on both sides. Do not repeat those same totals.
       if(earlier.size===previousShared.size&&current.length===here.length)continue;
       exactChanges.push({pair:item.pair,retained:kept,gained:began,ended:stopped});
      }
      if(exactChanges.length)row.exactPairChanges=exactChanges;
      const movements=[];
      for(const [id,item] of byPair){
       const prior=previousPairs?.get(id);
       if(!prior)continue;
       const groups=new Map();
       for(const [index,after] of item.origins){
        const before=prior.origins.get(index);
        if(!before||JSON.stringify(before)===JSON.stringify(after))continue;
        const ref=JSON.stringify([before,after]);
        const group=groups.get(ref)??{pair:item.pair,before,after,cases:0};
        group.cases++;groups.set(ref,group);
       }
       movements.push(...groups.values());
      }
      if(movements.length)row.sharedSourceChanges=movements;
     }
     intervals.push(row);
    }
    previousShared=new Set(counts.get(shared)??[]);
    previousPairs=pairs;
    lastCohorts=cohorts;
   }
   return {cases,intervals};
  },
 };
}
