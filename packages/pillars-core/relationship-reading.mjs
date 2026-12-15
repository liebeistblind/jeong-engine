export const RELATIONSHIP_READING_PROFILE='jeong-grounded-relationship-overview@3';

const cuePrompts=Object.freeze({
 'stem-combination':'Name one decision or task that would benefit from working together.',
 'six-harmony':'Identify one expectation you both share instead of assuming it is understood.',
 'half-combination':'Check what extra support would help a shared plan work in practice.',
 'stem-clash':'Compare how each of you would start the same task before choosing an approach.',
 'six-clash':'Agree on what to do when your plans or preferred pace differ.',
 'six-harm':'Ask about a need that could be easy to miss rather than guessing it.',
 'six-break':'Name a small expectation that could become a repeated misunderstanding.',
 'mutual-punishment':'Notice which repeated response keeps the disagreement going.',
 'self-punishment':'Ask what each of you can do differently if the same pattern keeps returning.',
 'punishment-pair':'Agree on a way to interrupt a recurring disagreement without blaming the other person.',
});
const firstPositions=['day','month','hour','year'];
const compare=(a,b)=>a===b?0:a<b?-1:1;
const rank=row=>[row.aPosition,row.bPosition].filter(x=>x==='day').length*-1;
function chartKey(pairs,side){
 const signatures=new Map();
 const sidePosition=side==='left'?'aPosition':'bPosition';
 for(const pair of pairs){
  const position=pair[sidePosition];
  if(!signatures.has(position))signatures.set(position,[pair.stem?.[side]??null,pair.branch?.[side]??null]);
 }
 return JSON.stringify(firstPositions.map(position=>signatures.get(position)??null));
}

function orderFor(pairs){
 const aFirst=compare(chartKey(pairs,'left'),chartKey(pairs,'right'))<=0;
 const key=row=>{
  const a=firstPositions.indexOf(row.aPosition),b=firstPositions.indexOf(row.bPosition);
  return [Math.min(a,b),Math.max(a,b),row.axis??'',row.id??'',aFirst?a:b].join(':');
 };
 return (a,b)=>rank(a)-rank(b)||compare(key(a),key(b));
}
const cite=(aPosition,bPosition,axis,signs,rule)=>({aPosition,bPosition,axis,signs,id:rule.id,label:rule.label,prompt:cuePrompts[rule.id]});

/** Describe the visible Day Stem operation once, independently of who is listed first. */
export function visibleDayPhaseBridge(roles){
 const first=roles?.aFromB?.role,reverse=roles?.bFromA?.role;
 if(!first||!reverse)return null;
 const a={chart:'A',stem:first.day.stem,phase:first.day.element};
 const b={chart:'B',stem:reverse.day.stem,phase:reverse.day.element};
 if(first.relation==='same-phase')return {kind:'same-phase',a,b};
 switch(first.relation){
  case 'day-generates-target':return {kind:'generation',from:a,to:b};
  case 'target-generates-day':return {kind:'generation',from:b,to:a};
  case 'day-restrains-target':return {kind:'restraint',from:a,to:b};
  case 'target-restrains-day':return {kind:'restraint',from:b,to:a};
  default:return null;
 }
}

/** Pick traceable illustrations, never the strongest matches or predictions. */
export function relationshipReading({temperature,birthClocks,reflection,pairs=[]}){
 const order=orderFor(pairs);
 const selections={};
 for(const lane of ['warmth','adjustment']){
  const rows=temperature.cues[lane].flatMap(row=>row.positions.map(item=>cite(item.a,item.b,row.axis,row.signs,row)));
  selections[lane]=rows.sort(order)[0]??null;
 }
 const mixed=temperature.mixedLocations;
 const same=[...mixed.atSameAxis].sort(order)[0];
 const cross=[...mixed.acrossAxes].sort(order)[0];
 let connection='separate-or-single';
 if(same){
  for(const lane of ['warmth','adjustment']){
   selections[lane]=cite(same.aPosition,same.bPosition,same.axis,[same.signA,same.signB],same[lane][0]);
  }
  connection='same-axis';
 }else if(cross){
  for(const lane of ['warmth','adjustment']){
   const side=[cross.stem,cross.branch].find(row=>row[lane].length);
   if(side)selections[lane]=cite(cross.aPosition,cross.bPosition,side.axis,[side.signA,side.signB],side[lane][0]);
  }
  connection='same-position-pair';
 }
 // Keep all other cues of the same kind at the selected axis and position pair.
 // A cue from another pair, even with the same signs, is not companion evidence.
 const companionRules=Object.fromEntries(['warmth','adjustment'].map(lane=>{
  const main=selections[lane];
  const rest=main?temperature.cues[lane].filter(row=>row.axis===main.axis&&row.id!==main.id&&
   row.positions.some(({a,b})=>a===main.aPosition&&b===main.bPosition)): [];
  return [lane,rest.map(({id,label})=>({id,label})).sort((a,b)=>compare(a.id,b.id))];
 }));
 const possible=Object.entries(birthClocks).filter(([,clock])=>clock?.status!=='resolved').map(([key])=>key);
 const {known,total,withheld}=temperature.cueCoverage;
 return {profile:RELATIONSHIP_READING_PROFILE,connection,examples:selections,companionRules,context:reflection,
  scope:{known,total,withheld,unresolvedClocks:possible}};
}
