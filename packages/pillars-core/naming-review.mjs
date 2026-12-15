export const NAMING_REVIEW_PROFILE='jeong-naming-onset-meaning-experiment@1';
const phases=['Wood','Fire','Earth','Metal','Water'];
const edges=['same-phase','forward-generation','forward-restraint','reverse-restraint','reverse-generation'];
const kinds=['given','additional','family'];
const roster=[
 ['velar stops','Wood',['k','ɡ','g']],
 ['selected tongue-tip consonants','Fire',['t','d','n','l']],
 ['bilabial consonants','Earth',['p','b','m']],
 ['selected sibilants','Metal',['s','z']],
 ['glottal onset','Water',['h']],
];
const byOnset=new Map(roster.flatMap(([family,phase,symbols])=>symbols.map(symbol=>[symbol,{family,phase}])));

/** Only classifies one caller-declared onset. It never guesses a sound from spelling. */
export function reviewDeclaredOnset(raw){
 if(raw==null)return {status:'unrecorded',phase:null};
 if(typeof raw!=='string')throw TypeError('Supply one IPA onset or leave it unrecorded.');
 if(raw==='')return {status:'no-consonant-onset',symbol:null,phase:null};
 const symbol=raw.normalize('NFC').trim();
 if(!symbol)return {status:'unrecorded',phase:null};
 const row=byOnset.get(symbol);
 return row?{status:'classified',symbol,...row}:{status:'outside-profile',symbol,phase:null};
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

/** Sound and chosen meaning are independent evidence. Input order is the declared spoken order. */
export function reviewNamingParts(parts){
 if(!Array.isArray(parts)||!parts.length||parts.length>12)throw RangeError('Review one to twelve parts in spoken order.');
 const sounds=[],meanings=[];
 parts.forEach((entry,i)=>{
  if(!entry||!kinds.includes(entry.kind))throw TypeError('Choose a supported name part.');
  const onsets=entry.onsets??[null];
  if(!Array.isArray(onsets)||!onsets.length||onsets.length>12)throw RangeError('Give one entry per observed syllable.');
  onsets.forEach((onset,j)=>sounds.push({part:i,kind:entry.kind,syllable:j,...reviewDeclaredOnset(onset)}));
  meanings.push({part:i,kind:entry.kind,...meaningNote(entry.meaning)});
 });
 return {profile:NAMING_REVIEW_PROFILE,experimental:true,
  sounds:{entries:sounds,adjacent:adjacent(sounds)},meanings:{entries:meanings,adjacent:adjacent(meanings)}};
}
