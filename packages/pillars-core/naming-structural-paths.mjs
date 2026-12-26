import {natalNamedRoleMechanisms} from './natal-named-role-mechanisms.mjs';
const phases=['Wood','Fire','Earth','Metal','Water'],bit=p=>1<<phases.indexOf(p);
const positions=['year','month','day','hour'];
const chartKey=c=>positions.every(p=>typeof c?.[p]==='string')?positions.map(p=>c[p]).join('|'):null;
const physicalMatches=(c,confirmed)=>positions.every(p=>{const w=c?.physical?.witnesses, stem=w?.[p+'/stem'],branch=w?.[p+'/branch'];const a=confirmed?.witnesses?.[p+'/stem'],b=confirmed?.witnesses?.[p+'/branch'];return stem&&branch&&c.chart?.[p]===stem.stem+' '+branch.branch&&(!a||a.stem===stem.stem)&&(!b||b.branch===branch.branch);});
const freeze=x=>{if(x&&typeof x==='object'&&!Object.isFrozen(x)){Object.values(x).forEach(freeze);Object.freeze(x);}return x;};
const checkedNamingBases=new WeakSet();
const rememberBasis=x=>{const v=freeze(x);checkedNamingBases.add(v);return v;};
export const isPreparedNamingStructuralBasis=x=>checkedNamingBases.has(x);
// One physical chart basis is reusable across every spelling/pronunciation.
export function prepareNamingStructuralPaths(grounding){
 const confirmed=natalNamedRoleMechanisms(grounding?.confirmed);
 if(grounding?.candidates==null)return rememberBasis({confirmed,candidates:null});
 if(!Array.isArray(grounding.candidates)||!grounding.candidates.length||grounding.candidates.length>64)return rememberBasis({confirmed,candidates:null,candidateStatus:'invalid-candidate-domain'});
 const cases=Array.from(grounding.candidates,c=>({chart:c?.chart?{...c.chart}:null,key:physicalMatches(c,grounding.confirmed)?chartKey(c?.chart):null,natal:natalNamedRoleMechanisms(c?.physical)}));
 if(cases.some(c=>!c.key||c.natal.status!=='checked-natal-named-role-paths'||c.natal.missing.length)||new Set(cases.map(c=>c.key)).size!==cases.length)return rememberBasis({confirmed,candidates:null,candidateStatus:'invalid-candidate-domain'});
 return rememberBasis({confirmed,candidates:cases,candidateStatus:'compared'});
}
export function namePhaseEvidence(review,channel){
 if(!['sound','meaning'].includes(channel))throw RangeError('Choose sound or meaning.');
 const entries=review?.[channel==='sound'?'sounds':'meanings']?.entries;if(!Array.isArray(entries)||!entries.length)return null;
 const hypotheses=new Map(channel==='sound'?(review.sounds.conditional?.onsets??[]).map(x=>[x.index,x.phases]):[]);
 const occurrences=Array.from(entries,(x,index)=>{
  if(!x)return {index,phaseOptions:[],status:'unresolved'};
  const choices=hypotheses.get(index),phaseOptions=choices??(phases.includes(x.phase)?[x.phase]:[]);
  if(!Array.isArray(phaseOptions)||Array.from(phaseOptions).some(p=>!phases.includes(p)))throw TypeError('Invalid phase hypotheses.');
  return {index,part:x.part,syllable:x.syllable??null,phaseOptions:[...new Set(phaseOptions)],status:choices?'conditional':phaseOptions.length?'declared':x.status==='no-consonant-onset'?'neutral':'unresolved'};
 });
 let masks=new Set([0]),declared=0;for(const o of occurrences){if(o.status==='declared')declared|=bit(o.phaseOptions[0]);if(!o.phaseOptions.length)continue;masks=new Set([...masks].flatMap(m=>o.phaseOptions.map(p=>m|bit(p))));}
 return {occurrences,declared,masks:[...masks].sort((a,b)=>a-b),unresolved:occurrences.some(o=>o.status==='unresolved')};
}
const state=(ev,mask)=>((ev.declared&mask)===mask)?'declared':ev.masks.every(m=>(m&mask)===mask)?'all-explicit-hypotheses':ev.masks.some(m=>(m&mask)===mask)?'some-explicit-hypotheses':ev.unresolved?'unconfirmed':'checked-absent';
// Exact Ten God identities and physical positions remain solely natal. A name
// can only refer symbolically to their element phases under one assignment.
export function namingStructuralPathAt(basis,review,index=null,channel='sound'){
 const actual=index===null?basis?.confirmed:basis?.candidates?.[index]?.natal;
 if(!actual||actual.status!=='checked-natal-named-role-paths')return {status:'withheld',reason:actual?.reason??'invalid-candidate-domain',mechanisms:null};
 const ev=namePhaseEvidence(review,channel);if(!ev)return {status:'withheld',reason:'invalid-name-channel',mechanisms:null};
 const mechanisms=actual.mechanisms.map(m=>({...m,paths:m.paths.map(p=>({...p,
  fromReference:state(ev,bit(p.fromPhase)),toReference:state(ev,bit(p.toPhase)),jointReference:state(ev,bit(p.fromPhase)|bit(p.toPhase)),
  fromOccurrences:ev.occurrences.filter(o=>o.phaseOptions.includes(p.fromPhase)).map(o=>o.index),toOccurrences:ev.occurrences.filter(o=>o.phaseOptions.includes(p.toPhase)).map(o=>o.index)}))}));
 return {status:'compared',channel,index,chart:index===null?null:basis.candidates[index].chart,dayStem:actual.dayStem,missing:actual.missing,witnesses:actual.witnesses,occurrences:ev.occurrences,mechanisms,scope:'symbolic-name-phase-reference-to-actual-natal-paths',natalStrengthAltered:false,preferredElement:null};
}
