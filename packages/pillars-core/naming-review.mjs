export const NAMING_REVIEW_PROFILE='jeong-naming-onset-meaning-experiment@2';
const phases=['Wood','Fire','Earth','Metal','Water'];
const edges=['same-phase','forward-generation','forward-restraint','reverse-restraint','reverse-generation'];
const kinds=['given','additional','family'];
const roster=[
 ['velar stops','Wood',['k','ɡ','g']],
 ['selected tongue-tip consonants','Fire',['t','d','n','l']],
 // Experimental extension: preserve the labial articulation grouping.
 ['labial consonants','Earth',['p','b','m','f','v']],
 // Extend to the postalveolar sibilant fricatives, not affricates or clusters.
 ['selected sibilants','Metal',['s','z','ʃ','ʒ']],
 ['glottal onset','Water',['h']],
];
const byOnset=new Map(roster.flatMap(([family,phase,symbols])=>symbols.map(symbol=>[symbol,{family,phase}])));

/** A read-only guide to the deliberately limited input symbols, not a spelling dictionary. */
export function supportedNamingOnsets(){
 return roster.map(([family,phase,symbols])=>({family,phase,symbols:[...symbols]}));
}

/** Repeated separators are formatting, not syllables. Only explicit marks represent missing sounds. */
export function parseDeclaredOnsetList(value=''){
 if(typeof value!=='string')throw TypeError('Use text for a list of declared onsets.');
 const separator=/[\s,\uFF0C]/u;
 const tokens=[];
 for(let i=0;i<value.length;){
  if(separator.test(value[i])){i++;continue;}
  const start=i, opener=value[i++];
  // Only separators outside an IPA wrapper split declarations. An unfinished
  // wrapper consumes the rest of the field instead of leaking known sounds.
  if(opener==='/'){
   const end=value.indexOf('/',i);
   i=end<0?value.length:end+1;
  }else if(opener==='['){
   for(let depth=1;i<value.length&&depth;){
    const next=value[i++];
    if(next==='[')depth++;
    else if(next===']')depth--;
   }
  }
  // Keep attached junk in the same token, so malformed notation stays unknown.
  while(i<value.length&&!separator.test(value[i]))i++;
  const token=value.slice(start,i);
  tokens.push(token==='?'?null:token==='\u2205'?'':token);
 }
 return tokens;
}
/** Only classifies one caller-declared onset. It never guesses a sound from spelling. */
export function reviewDeclaredOnset(raw){
 if(raw==null)return {status:'unrecorded',phase:null};
 if(typeof raw!=='string')throw TypeError('Supply one IPA onset or leave it unrecorded.');
 if(raw==='')return {status:'no-consonant-onset',symbol:null,phase:null};
 const entered=raw.normalize('NFC').trim();
 if(!entered)return {status:'unrecorded',phase:null};
 // A single declared consonant may be written in ordinary IPA delimiters.
 // Do not parse a transcription, a consonant cluster, or a nested wrapper.
 const wrapped=/^\/([^/\[\]\s]+)\/$|^\[([^/\[\]\s]+)\]$/u.exec(entered);
 const symbol=wrapped?.[1]??wrapped?.[2]??entered;
 const row=byOnset.get(symbol);
 return row?{status:'classified',symbol,...row}:{status:'outside-profile',symbol:entered,phase:null};
}

export function namingPhaseRelation(from,to){
 const a=phases.indexOf(from),b=phases.indexOf(to);
 return a<0||b<0?'unresolved':edges[(b-a+5)%5];
}

function meaningNote(note){
 if(note==null)return {status:'unrecorded',phase:null};
 if(typeof note.label!=='string'||!note.label.trim()||!phases.includes(note.phase))
  throw TypeError('Describe the selected meaning and choose its symbolic phase.');
 return {status:'declared-symbolic-reading',label:note.label.trim(),phase:note.phase};
}
function adjacent(rows){
 return rows.slice(1).map((next,i)=>({from:i,to:i+1,acrossNameParts:rows[i].part!==next.part,
  relation:namingPhaseRelation(rows[i].phase,next.phase)}));
}

/** Count adjacent flow types without using repeated or unmapped checks as direction votes. */
export function summarizeNamingSequence(items){
 const counts={generation:0,restraint:0,same:0,unresolved:0};
 for(const edge of items){
  const value=typeof edge==='string'?edge:edge.relation;
  if(value==='forward-generation'||value==='reverse-generation')counts.generation++;
  else if(value==='forward-restraint'||value==='reverse-restraint')counts.restraint++;
  else if(value==='same-phase')counts.same++;
  else counts.unresolved++;
 }
 const {generation,restraint,same,unresolved}=counts;
 const type=generation?(restraint?'mixed':'generation'):restraint?'restraint':same?'phase':unresolved?'unresolved':'none';
 return {type,counts,partial:unresolved>0};
}

/** Describe direction in spoken order, separately from which type of relation matched. */
export function namingFlowDirections(items){
 const result={forward:{generation:0,restraint:0},reverse:{generation:0,restraint:0}};
 for(const edge of items){
  const value=typeof edge==='string'?edge:edge.relation;
  if(value==='forward-generation')result.forward.generation++;
  else if(value==='forward-restraint')result.forward.restraint++;
  else if(value==='reverse-generation')result.reverse.generation++;
  else if(value==='reverse-restraint')result.reverse.restraint++;
 }
 return result;
}

// A declared affricate is one onset, not two syllables. The two symbolic
// hypotheses below are deliberately NOT additions to the fixed onset map.
function conditionalAffricate(symbol){
 if(typeof symbol!=='string')return null;
 const wrapper=/^\/([^/\[\]\s]+)\/$|^\[([^/\[\]\s]+)\]$/u.exec(symbol);
 const entered=wrapper?.[1]??wrapper?.[2]??symbol;
 const match=/^(?:t[͜͡]?ʃ|d[͜͡]?ʒ)$/u.exec(entered);
 return match?{symbol:entered.replace(/[͜͡]/gu,''),phases:['Fire','Metal']}:null;
}

const conditionalFlowFamilies=['generation','restraint','same'];
const conditionalDirectionalFamilies=['forward-generation','reverse-generation','forward-restraint','reverse-restraint'];
const conditionalMetrics=[...conditionalFlowFamilies,...conditionalDirectionalFamilies];
const flowFamily=relation=>relation==='same-phase'?2:relation.endsWith('generation')?0:1;
const flowType=mask=>mask&1?(mask&2?'mixed':'generation'):mask&2?'restraint':'phase';

/** A contiguous run of confirmed or explicitly conditional sounds can be
 * read with one consistent phase at each occurrence. Adjacent pair options
 * share that occurrence, so independently possible edges may not coexist.
 * Track feasible flow families with eight masks, not an exponential list
 * of whole-name assignments. Marginal count bounds are not a joint score. */
function conditionalSoundSegments(entries,byIndex,options){
 const runs=[];
 for(let first=0;first<entries.length;){
  if(!options(first).length){first++;continue;}
  let end=first+1;
  while(end<entries.length&&options(end).length)end++;
  if(end-first>=3&&Array.from({length:end-first},(_,i)=>first+i).some(i=>byIndex.has(i))){
   const zero=()=>conditionalMetrics.map(()=>0);
   let states=options(first).map(phase=>({phase,mask:0,min:zero(),max:zero()}));
   const independent=zero();
   for(let i=first+1;i<end;i++){
    const possible=new Set(options(i-1).flatMap(left=>options(i).flatMap(right=>{
     const relation=namingPhaseRelation(left,right),family=flowFamily(relation),direction=conditionalDirectionalFamilies.indexOf(relation);
     return direction<0?[family]:[family,3+direction];
    })));
    for(const metric of possible)independent[metric]++;
    const next=new Map();
    for(const state of states)for(const phase of options(i)){
     const relation=namingPhaseRelation(state.phase,phase),family=flowFamily(relation),mask=state.mask|(1<<family);
     const direction=conditionalDirectionalFamilies.indexOf(relation);
     const key=phase+'/'+mask;
     const inc=j=>Number(j===family||(direction>=0&&j===3+direction));
     const min=state.min.map((n,j)=>n+inc(j)),max=state.max.map((n,j)=>n+inc(j));
     const old=next.get(key);
     next.set(key,{phase,mask,min:old?min.map((n,j)=>Math.min(n,old.min[j])):min,max:old?max.map((n,j)=>Math.max(n,old.max[j])):max});
    }
    states=[...next.values()];
   }
   const metric=i=>({min:Math.min(...states.map(x=>x.min[i])),max:Math.max(...states.map(x=>x.max[i])),pairwisePossible:independent[i]});
   const bounds=Object.fromEntries(conditionalFlowFamilies.map((family,i)=>[family,metric(i)]));
   const directionBounds=Object.fromEntries(conditionalDirectionalFamilies.map((family,i)=>[family,metric(i+3)]));
   runs.push({first,last:end-1,edges:end-first-1,conditional:entries.slice(first,end).flatMap((_,i)=>byIndex.has(first+i)?[first+i]:[]),
    possibleTypes:[...new Set(states.map(x=>flowType(x.mask)))].sort(),bounds,directionBounds});
  }
  first=end;
 }
 return runs;
}

// Fix a particular occurrence to one phase. Its left and right paths
// are then independent; their extrema can be combined without choosing a
// whole-name assignment. Masks retain all attainable broad flow types.
// Both reported count ranges remain separate marginal quantities.
function conditionalOccurrenceFlows(segments,options){
 const empty=()=>({masks:new Set([0]),min:[0,0],max:[0,0]});
 const extend=(states,current,reverse=false)=>{
  const result=new Map();
  for(const phase of current)for(const [other,state] of states){
   const relation=reverse?namingPhaseRelation(phase,other):namingPhaseRelation(other,phase);
   const family=flowFamily(relation),inc=[Number(family===0),Number(relation==='forward-generation')];
   const min=state.min.map((n,j)=>n+inc[j]),max=state.max.map((n,j)=>n+inc[j]);
   const masks=[...state.masks].map(mask=>mask|(1<<family));
   const old=result.get(phase);
   if(!old)result.set(phase,{masks:new Set(masks),min,max});
   else{
    for(const mask of masks)old.masks.add(mask);
    old.min=old.min.map((n,j)=>Math.min(n,min[j]));
    old.max=old.max.map((n,j)=>Math.max(n,max[j]));
   }
  }
  return result;
 };
 return segments.flatMap(({first,last,conditional})=>{
  const prefix=[],suffix=[];
  prefix[first]=new Map(options(first).map(p=>[p,empty()]));
  for(let i=first+1;i<=last;i++)prefix[i]=extend(prefix[i-1],options(i));
  suffix[last]=new Map(options(last).map(p=>[p,empty()]));
  for(let i=last-1;i>=first;i--)suffix[i]=extend(suffix[i+1],options(i),true);
  return conditional.map(index=>({index,first,last,options:options(index).map(phase=>{
   const left=prefix[index].get(phase),right=suffix[index].get(phase);
   const masks=[...left.masks].flatMap(a=>[...right.masks].map(b=>a|b));
   const range=i=>({min:left.min[i]+right.min[i],max:left.max[i]+right.max[i]});
   return {phase,possibleTypes:[...new Set(masks.map(flowType))].sort(),generation:range(0),forwardGeneration:range(1)};
  })}));
 });
}

/** Per-adjacent-pair hypotheses, not a whole-name assignment or a score.
 * Preserve the original unresolved result; never bridge an unknown neighbor. */
function conditionalNamingSoundContext(entries){
 const onsets=entries.flatMap((row,index)=>{
  const candidate=row.status==='outside-profile'?conditionalAffricate(row.symbol):null;
  return candidate?[{index,part:row.part,kind:row.kind,syllable:row.syllable,...candidate}]:[];
 });
 if(!onsets.length)return null;
 const byIndex=new Map(onsets.map(row=>[row.index,row]));
 const options=index=>byIndex.get(index)?.phases??(entries[index].phase?[entries[index].phase]:[]);
 const pairs=entries.slice(1).flatMap((_,from)=>{
  const to=from+1;
  if(!byIndex.has(from)&&!byIndex.has(to))return [];
  const assignments=options(from).flatMap(left=>options(to).map(right=>({fromPhase:left,toPhase:right,relation:namingPhaseRelation(left,right)})));
  const relations=[...new Set(assignments.map(x=>x.relation))];
  return [{from,to,status:!assignments.length?'unconfirmed-neighbor':relations.length===1?'same-relation':'different-relations',assignments,relations}];
 });
 const segments=conditionalSoundSegments(entries,byIndex,options);
 return {profile:'jeong-naming-affricate-hypotheses@1',onsets,pairs,...(segments.length?{segments,hypothesisFlow:conditionalOccurrenceFlows(segments,options)}:{})};
}

/** Sound and chosen meaning are independent evidence. Input order is the declared spoken order. */
export function reviewNamingParts(parts){
 if(!Array.isArray(parts)||!parts.length||parts.length>12)throw RangeError('Review one to twelve parts in spoken order.');
 const sounds=[],meanings=[];
 Array.from(parts).forEach((entry,i)=>{
  if(!entry||!kinds.includes(entry.kind))throw TypeError('Choose a supported name part.');
  const onsets=entry.onsets??[null];
  if(!Array.isArray(onsets)||!onsets.length||onsets.length>12)throw RangeError('Give one entry per observed syllable.');
  Array.from(onsets).forEach((onset,j)=>sounds.push({part:i,kind:entry.kind,syllable:j,...reviewDeclaredOnset(onset)}));
  meanings.push({part:i,kind:entry.kind,...meaningNote(entry.meaning)});
 });
 const conditional=conditionalNamingSoundContext(sounds);
 return {profile:NAMING_REVIEW_PROFILE,experimental:true,
  sounds:{entries:sounds,adjacent:adjacent(sounds),...(conditional?{conditional}:{})},meanings:{entries:meanings,adjacent:adjacent(meanings)}};
}

/** Compare independently declared pronunciations without selecting a canonical one. */
export function compareNamingPronunciations(parts,pronunciations){
 if(!Array.isArray(parts)||parts.some(part=>Object.hasOwn(part??{},'onsets')))
  throw TypeError('Declare the name parts and meanings separately from their pronunciations.');
 if(!Array.isArray(pronunciations)||pronunciations.length<2||pronunciations.length>8||
    Array.from(pronunciations).some(row=>!Array.isArray(row)||row.length!==parts.length||
     Array.from(row).some(onsets=>!Array.isArray(onsets))))
  throw RangeError('Give two to eight spoken alternatives, each with a syllable list for every part.');
 const meanings=reviewNamingParts(parts).meanings;
 const variants=pronunciations.map(row=>reviewNamingParts(parts.map((part,i)=>({kind:part.kind,onsets:row[i]}))).sounds);
 const witnesses=(left,right)=>[left,right].map(({phase,status})=>({phase,status}));
 const edgeEvidence=(left,right,relation)=>({relation,phases:relation==='unresolved'?null:[left.phase,right.phase],witnesses:witnesses(left,right)});
 const byBoundary=variants.map(({entries,adjacent})=>adjacent.filter(edge=>edge.acrossNameParts)
  .map(edge=>edgeEvidence(entries[edge.from],entries[edge.to],edge.relation)));
 const evaluate=checked=>{
  const relations=checked.map(row=>row.relation);
  const known=[...new Set(relations.filter(relation=>relation!=='unresolved'))];
  const phasePairs=checked.map(row=>row.phases);
  const uniquePairs=new Set(phasePairs.flatMap(pair=>pair?[JSON.stringify(pair)]:[])).size;
  const partial=phasePairs.includes(null);
  const status=known.length>1?'differs':partial?'unresolved':'stable';
  const pairStatus=known.length>1?'different-flow':partial?
   uniquePairs>1?'different-pairs-with-gap':'unresolved':uniquePairs>1?'same-flow-different-phases':'same-phase-pair';
  const partialWitnesses=partial&&checked.some(row=>row.witnesses.some(endpoint=>endpoint.phase))?
   checked.map(row=>row.witnesses):null;
  return {status,stableRelation:status==='stable'?known[0]:null,relations,phasePairs,pairStatus,
   ...(partialWitnesses?{partialWitnesses}:{})};
 };
 const boundaries=parts.slice(1).map((part,i)=>({fromPart:i,toPart:i+1,...evaluate(byBoundary.map(edges=>edges[i]))}));
 const withinParts=parts.flatMap((_,i)=>{
  const counts=pronunciations.map(row=>row[i].length);
  if(Math.max(...counts)<2)return [];
  if(counts.some(n=>n!==counts[0]))return [{part:i,status:'different-syllable-counts',counts,edges:[]}];
  const rows=variants.map(({entries})=>entries.filter(entry=>entry.part===i));
  const edges=rows[0].slice(1).flatMap((_,j)=>{
   const evidence=evaluate(rows.map(row=>{
    const phases=[row[j].phase,row[j+1].phase];
    const relation=namingPhaseRelation(...phases);
    return edgeEvidence(row[j],row[j+1],relation);
   }));
   // Do not repeat pairs already visible and unchanged in both pronunciations.
   if(evidence.pairStatus==='same-phase-pair'||(evidence.phasePairs.every(row=>row===null)&&!evidence.partialWitnesses))return [];
   return [{fromSyllable:j,toSyllable:j+1,...evidence}];
  });
  return edges.length?[{part:i,status:'aligned-syllables',counts,edges}]:[];
 });
 return {profile:NAMING_REVIEW_PROFILE,experimental:true,meanings,variants,boundaries,
  ...(withinParts.length?{withinParts}:{})};
}
