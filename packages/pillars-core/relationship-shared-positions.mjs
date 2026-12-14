const positions=['year','month','day','hour'];

/** Identify one confirmed chart position used in different pairs by the two cue types. */
export function crossPairSharedPositions(cues){
 const sides={a:new Map(),b:new Map()};
 for(const lane of ['warmth','adjustment'])for(const cue of cues[lane])for(const location of cue.positions){
  for(const chart of ['a','b']){
   const other=chart==='a'?'b':'a',position=location[chart],partner=location[other];
   const current=sides[chart].get(position)??{warmth:new Set(),adjustment:new Set()};
   current[lane].add(partner);sides[chart].set(position,current);
  }
 }
 return ['a','b'].flatMap(chart=>positions.flatMap(position=>{
  const current=sides[chart].get(position);
  if(!current||!current.warmth.size||!current.adjustment.size)return [];
  const warmth=positions.filter(p=>current.warmth.has(p)&&[...current.adjustment].some(q=>p!==q));
  const adjustment=positions.filter(p=>current.adjustment.has(p)&&[...current.warmth].some(q=>p!==q));
  return warmth.length&&adjustment.length?[{chart,position,warmth,adjustment}]:[];
 }));
}
