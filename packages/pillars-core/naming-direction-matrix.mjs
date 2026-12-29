// Name phonemes and meanings are symbolic phases, not actual natal stems.
// Preserve the exact occurrence and chart/profile. When a phase has no
// polarity, both hypothetical stems must be inspected, never silently chosen.
import {reviewNamingParts} from './naming-review.mjs';
import {prepareMultiAxisProfileSensitivity} from './multi-axis-profile-sensitivity.mjs';
const phaseStems={Wood:['Gap','Eul'],Fire:['Byeong','Jeong'],Earth:['Mu','Gi'],Metal:['Gyeong','Sin'],Water:['Im','Gye']};
const axes=['thermal','moisture','structure','disease-remedy','mediation'],channels=['sound','meaning'];
const meta={countsAreProbabilities:false,namePhasesArePhysicalStems:false,polaritySelected:false,actualNameEffect:'not-established',actualUsefulGod:'not-established',rankingAltered:false};
const reject=reason=>({status:'withheld',reason,...meta});
const combined=ss=>ss.some(s=>['opposes','neutral','checked-absent','excluded'].includes(s))?'excluded':ss.every(s=>s==='supports'||s==='supported')?'supported':'unresolved';
const across=xs=>xs.length&&xs.every(x=>x==='supported')?'supported':xs.length&&xs.every(x=>x==='excluded')?'excluded':'unresolved';
export function classifyNamingDirectionHypotheses(rows){
 const allowed=['supports','opposes','neutral','checked-absent','not-directional','withheld'];
 if(!Array.isArray(rows)||rows.some(x=>!Array.isArray(x)||!x.length||x.some(s=>!allowed.includes(s))))return null;
 return across(rows.map(combined));
}
const qkey=q=>[q.channel,q.occurrence,q.axis].join('/'),gkey=q=>q.channel+'/'+q.occurrence;
function occurrences(review){
 const alternate=new Map((review.sounds.conditional?.onsets??[]).map(x=>[x.index,x.phases]));
 return Object.fromEntries(channels.map(channel=>{
  const entries=channel==='sound'?review.sounds.entries:review.meanings.entries;
  return [channel,entries.map((e,index)=>{const h=channel==='sound'?alternate.get(index):null;
   const options=h??(e.phase?[e.phase]:[]);return {channel,index,part:e.part,symbol:channel==='sound'?e.symbol??null:null,status:h?'experimental-alternative':e.phase?'declared':e.status==='no-consonant-onset'?'neutral':'unresolved',options};})];
 }));
}
export function prepareNamingDirectionMatrix(birth,parts,{basis='standard'}={}){
 let review,model;try{review=reviewNamingParts(parts);model=prepareMultiAxisProfileSensitivity(birth,{basis});}catch{return reject('checked-name-and-birth-domain-required');}
 if(model.status!=='prepared-multi-axis-profile-matrix')return reject(model.reason??'checked-chart-domain-required');
 const roster=occurrences(review),d=model.overview();
 const valid=q=>q&&channels.includes(q.channel)&&Number.isSafeInteger(q.occurrence)&&q.occurrence>=0&&q.occurrence<roster[q.channel].length&&axes.includes(q.axis);
 return Object.freeze({status:'prepared-naming-direction-matrix',candidateCount:d.rows.length,profileCount:d.profiles.length,...meta,occurrences:()=>structuredClone(roster),query(qs){
  if(!Array.isArray(qs)||!qs.length||qs.length>6||qs.some(q=>!valid(q))||new Set(qs.map(qkey)).size!==qs.length)return reject('distinct-name-occurrence-axis-required');
  const groups=new Map();for(const q of qs){const a=groups.get(gkey(q))??[];a.push(q);groups.set(gkey(q),a);}
  const rows=[];
  for(const r of d.rows)for(const c of r.cells){
   const evidence=[...groups.values()].map(g=>{
    const o=roster[g[0].channel][g[0].occurrence];
    const options=o.options.flatMap(phase=>phaseStems[phase].map(stem=>{const st=c.stems.find(x=>x.stem===stem),directions=g.map(q=>({axis:q.axis,state:st?.axes[q.axis]?.state??'withheld',evidence:st?.axes[q.axis]??null}));return {phase,hypotheticalStem:stem,directions,status:combined(directions.map(x=>x.state))};}));
    const status=o.status==='neutral'?'excluded':classifyNamingDirectionHypotheses(options.map(x=>x.directions.map(d=>d.state)));
    // All selected axes for this occurrence share one phase/polarity
    // hypothesis, preventing incompatible possible voices from being joined.
    return {occurrence:o.index,channel:o.channel,part:o.part,status,sourceStatus:o.status,axes:g.map(q=>q.axis),options};
   });
   rows.push({signature:r.signature,profile:c.profile,status:combined(evidence.map(x=>x.status)),evidence});
  }
  const summary=Object.fromEntries(['supported','excluded','unresolved'].map(s=>[s,rows.filter(r=>r.status===s).length]));
  return structuredClone({status:'compared-naming-direction-matrix',candidateCount:d.rows.length,profileCount:d.profiles.length,cellCount:rows.length,conditions:qs,summary,rows,...meta});
 }});
}
