const grades=['sin-yak','so-yak','so-gang','jung-gang','sin-wang'];
const ordered=xs=>grades.filter(g=>xs.includes(g));
export function compareAxis(expected,cells){
 if(!Number.isInteger(expected)||expected<0||cells.length!==expected)throw Error('Invalid expected evidence matrix.');
 if(cells.some(c=>c!==null&&!grades.includes(c)))throw Error('Unknown strength grade.');
 const known=cells.filter(c=>c!==null),observed=ordered(known),missing=expected-known.length;
 const state=expected===0?'withheld':expected===1?(missing?'withheld':'single'):observed.length>1?'varies':missing?'withheld':'stable';
 return {state,expected,checked:known.length,missing,observed,range:observed.length?{min:observed[0],max:observed.at(-1)}:null};
}
const summary=rows=>!rows.length?'withheld':rows.some(r=>r.state==='varies')?'varies':rows.every(r=>r.state==='stable'||r.state==='single')?(rows.some(r=>r.state==='stable')?'stable':'single'):'withheld';
export function strengthUncertaintyMatrix({chartIds,profileIds,observations,activeProfile}){
 if(new Set(chartIds).size!==chartIds.length||new Set(profileIds).size!==profileIds.length||!profileIds.includes(activeProfile))throw Error('Duplicate IDs or active profile absent.');
 const chartKeys=new Set(chartIds),profileKeys=new Set(profileIds),map=new Map();
 for(const {chartId,profileId,grade} of observations){
  if(!chartKeys.has(chartId)||!profileKeys.has(profileId))throw Error('Observation outside expected domain.');
  if(grade!==null&&!grades.includes(grade))throw Error('Unknown grade.');
  const key=JSON.stringify([chartId,profileId]);if(map.has(key))throw Error('Duplicate chart/profile cell.');
  map.set(key,grade);
 }
 const get=(c,p)=>map.get(JSON.stringify([c,p]))??null;
 const byProfile=profileIds.map(profileId=>({profileId,...compareAxis(chartIds.length,chartIds.map(c=>get(c,profileId)))}));
 const byChart=chartIds.map(chartId=>({chartId,...compareAxis(profileIds.length,profileIds.map(p=>get(chartId,p)))}));
 const activeClock=byProfile.find(x=>x.profileId===activeProfile),clockSummary=summary(byProfile),weightSummary=summary(byChart);
 return {activeProfile,activeClock,clockByProfile:byProfile,weightsByChart:byChart,clockSummary,weightSummary,
  coverage:{expected:chartIds.length*profileIds.length,checked:[...map.values()].filter(x=>x!==null).length},
  observations:chartIds.flatMap(chartId=>profileIds.map(profileId=>({chartId,profileId,grade:get(chartId,profileId)}))),
  scope:'Clock change within a fixed proposed profile; weight change within a fixed chart. No grades or probabilities inferred from gaps.'};
}
