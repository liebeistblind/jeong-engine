import {natalInteractionsForChart} from './natal-interactions.mjs';

export const CLASH_CONTEXT_PROFILE='jeong-clash-context-study@4';
const positions=['year','month','day','hour'];
const allConnective=new Set(['six-harmony','three-harmony','half-combination','seasonal-meeting']);
const key=participants=>participants.map(x=>x.position).join(':');
const signKey=participants=>participants.map(x=>x.sign).sort().join(':');
const trace=e=>({ruleId:e.id,label:e.label,positions:e.participants.map(x=>x.position),
 signs:e.participants.map(x=>x.sign),adjacent:e.adjacent});
function localContext(focus,evidence){
 return focus.map(position=>{
  const through=rows=>rows.filter(row=>row.positions.includes(position));
  const repeats=through(evidence.samePatternRepeats);
  const connections=through(evidence.coexistingConnections);
  // Report support and counterevidence at an endpoint without assigning cancellation.
  return {position,repeats,connections,other:through(evidence.otherSharedStructure),
   status:repeats.length?(connections.length?'repeat-and-connection':'repeat-only'):
    connections.length?'connection-only':'no-neighboring-evidence'};
 });
}
const output=(focus,status,reason,evidence,question=null)=>({
 profile:CLASH_CONTEXT_PROFILE,scope:'one focus pair; branch structure only',focus,status,reason,evidence,question,
});

export function studyClashContext(pillars,first,second){
 if(!positions.includes(first)||!positions.includes(second)||first===second)throw TypeError('Choose two distinct pillar positions.');
 const pair=positions.filter(x=>x===first||x===second), pairKey=pair.join(':');
 const evidence={fixedClash:[],samePatternRepeats:[],coexistingConnections:[],otherSharedStructure:[],outsideFocus:[],unknownPositions:[],byEndpoint:[],monthContext:null};
 if(!pillars)return output(pair,'withheld','natal-chart-unresolved',evidence);
 const result=natalInteractionsForChart(pillars);
 evidence.unknownPositions=result.unknownPositions;
 evidence.monthContext=pillars.month?{branch:pillars.month.branch,participates:pair.includes('month'),strengthModel:'not-modeled'}:null;
 if(pair.some(p=>!pillars[p]))return output(pair,'withheld','focus-position-unknown',evidence);
 const structural=result.events.filter(e=>e.category==='structural-relation'&&e.kind==='branch'&&e.id!=='hidden-combination');
 const focus=structural.find(e=>e.id==='six-clash'&&key(e.participants)===pairKey);
 if(!focus)return output(pair,'not-applicable','no-clash-in-focus-pair',evidence);
 evidence.fixedClash.push(trace(focus));
 for(const e of structural){
  if(e===focus)continue;
  if(!e.participants.some(p=>pair.includes(p.position))){
   evidence.outsideFocus.push(trace(e));
   continue;
  }
  if(e.id==='six-clash'&&signKey(e.participants)===signKey(focus.participants)){
   evidence.samePatternRepeats.push(trace(e));
  }else if(allConnective.has(e.id)){
   evidence.coexistingConnections.push(trace(e));
  }else{
   evidence.otherSharedStructure.push(trace(e));
  }
 }
 evidence.byEndpoint=localContext(pair,evidence);
 if(evidence.unknownPositions.length)return output(pair,'withheld','unknown-position-can-change-context',evidence);
 if(evidence.samePatternRepeats.length){
  if(evidence.byEndpoint.some(x=>x.repeats.length&&x.connections.length)){
   return output(pair,'repeated','repeat-and-connection-share-an-endpoint',evidence,
    'At the same point where a disagreement repeats, what already allows cooperation to continue?');
  }
  if(evidence.coexistingConnections.length){
   return output(pair,'repeated','repeat-and-connection-sit-on-separate-endpoints',evidence,
    'Are you relying on cooperation in one setting to resolve a disagreement that keeps returning in another? What would need to change in the second setting?');
  }
  return output(pair,'repeated','same-branch-pair-repeats-without-a-detected-connection',evidence,
   'If tension seems to recur, which setting changes it: the people present, the timing, or who makes the decision?');
 }
 if(evidence.coexistingConnections.length)return output(pair,'mixed','clash-and-connection-coexist',evidence,
  'Where do disagreement and cooperation coexist, and what agreed practice makes cooperation possible?');
 return output(pair,'localized','no-repeat-or-connection-detected-in-this-profile',evidence,
  'What is specific to this setting, and what would show that the disagreement does not generalize?');
}


const hourBranches=Object.freeze('Ja Chuk In Myo Jin Sa O Mi Sin Yu Sul Hae'.split(' '));

/** Hypothetical structural hour-branch substitutions, never a reconstruction of a birth time. */
export function compareUnknownHourBranches(pillars,first,second){
 const known=studyClashContext(pillars,first,second);
 if(known.reason!=='unknown-position-can-change-context'||
    known.evidence.unknownPositions.length!==1||known.evidence.unknownPositions[0]!=='hour')return null;
 const byReason=new Map();
 for(const branch of hourBranches){
  const hypothetical={...pillars,hour:{branch}};
  const result=studyClashContext(hypothetical,first,second);
  if(!byReason.has(result.reason))byReason.set(result.reason,{reason:result.reason,branches:[]});
  byReason.get(result.reason).branches.push(branch);
 }
 return {status:'hypothetical-only',profile:CLASH_CONTEXT_PROFILE,knownStatus:known.status,groups:[...byReason.values()]};
}
