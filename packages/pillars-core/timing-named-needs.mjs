/** Keep attainable named layer sets, not frequencies or suggested birth times. */
export function namedNeedsForClockCandidates(candidates,anchors,observed,groupSigns){
 if(!candidates?.length||!anchors.length||groupSigns.length!==3||new Set(groupSigns).size!==3)return null;
 if(candidates.some(chart=>anchors.some(({position,sign})=>chart[position]?.branch!==sign)))return null;
 const layers=Object.entries(observed);
 if(layers.length!==2||layers.some(([,sign])=>!sign)||new Set(layers.map(([,sign])=>sign)).size!==layers.length)return null;
 const covered=new Set(layers.map(([,sign])=>sign));
 const distinct=new Map();
 for(const chart of candidates){
  const natal=new Set(Object.values(chart).map(p=>p?.branch).filter(Boolean));
  // Never assign a sign to a timing layer that cannot actually supply it.
  if(groupSigns.some(sign=>!natal.has(sign)&&!covered.has(sign)))return null;
  const needed=layers.filter(([,sign])=>groupSigns.includes(sign)&&!natal.has(sign)).map(([level])=>level);
  distinct.set(JSON.stringify(needed),needed);
 }
 return [...distinct.values()].sort((a,b)=>a.length-b.length||a.join('/').localeCompare(b.join('/'),'en'));
}
