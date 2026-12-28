// Private P4 research: name elements are symbolic, not physical incoming
// natal stems. One occurrence must retain one phase/polarity hypothesis.
import {prepareNamingDirectionMatrix} from './naming-direction-matrix.mjs';
import {prepareOuterInnerEvidence} from './outer-inner-evidence.mjs';
const phases=['Wood','Fire','Earth','Metal','Water'],stems='Gap Eul Byeong Jeong Mu Gi Gyeong Sin Im Gye'.split(' '),axes=['thermal','moisture','structure'],channels=['sound','meaning'];
const meta={countsAreProbabilities:false,namePhasesArePhysicalStems:false,polaritySelected:false,actualNameEffect:'not-established',actualMediationEffect:'not-established',actualUsefulGod:'not-established',rankingAltered:false};
const reject=reason=>({status:'withheld',reason,...meta}),phase=s=>phases[Math.floor(stems.indexOf(s)/2)];
const gkey=q=>q.channel+'/'+q.occurrence,dkey=q=>gkey(q)+'/'+q.axis,key=q=>JSON.stringify([q.channel,q.occurrence,q.from,q.to,q.axis,q.natalScope,q.distinctNatalPillars]);
const joint=ss=>ss.includes('excluded')?'excluded':ss.every(s=>s==='supported')?'supported':'unresolved';
const across=ss=>ss.length&&ss.every(s=>s==='supported')?'supported':ss.length&&ss.every(s=>s==='excluded')?'excluded':'unresolved';
const stats=ss=>Object.fromEntries(['supported','excluded','unresolved'].map(s=>[s,ss.filter(z=>z===s).length]));
const roster=r=>r.positions.flatMap(p=>[{id:p.visibleWitness,position:p.position,kind:'visible',phase:phase(p.visibleStem)},...p.hidden.map(h=>({id:h.witness,position:p.position,kind:'hidden',phase:phase(h.stem)}))]);
function pairsFor(ws,q){const a=ws.filter(w=>q.natalScope==='all'||w.kind===q.natalScope);return a.filter(x=>x.phase===q.from).flatMap(x=>a.filter(y=>y.phase===q.to&&(!q.distinctNatalPillars||x.position!==y.position)).map(y=>[x.id,y.id]));}
function clause(q,pairs,opt,sourceStatus){
 const middle=phases[(phases.indexOf(q.from)+1)%5],direction=opt?.directions.find(x=>x.axis===q.axis);
 const bridge=!pairs.length?'no-natal-restraining-pair':sourceStatus==='neutral'?'neutral-name-occurrence':!opt?'name-phase-unresolved':opt.phase!==middle?'different-symbolic-phase':'symbolic-bridge-hypothesis';
 const state=['no-natal-restraining-pair','neutral-name-occurrence','different-symbolic-phase'].includes(bridge)||['opposes','neutral','checked-absent'].includes(direction?.state)?'excluded':bridge==='symbolic-bridge-hypothesis'&&direction?.state==='supports'?'supported':'unresolved';
 const source=opt?{channel:q.channel,occurrence:q.occurrence,phase:opt.phase,hypotheticalStem:opt.hypotheticalStem,physical:false}:null;
 return {condition:q,bridge:{state:bridge,middle,pairs,source,triples:bridge==='symbolic-bridge-hypothesis'?pairs.map(([a,b])=>[a,'name/'+gkey(q)+'/'+opt.phase+'/'+opt.hypotheticalStem,b]):[]},directionState:direction?.state??'withheld',directionEvidence:direction?.evidence??null,state};
}
export function prepareNamingMediationDirection(birth,parts){
 let m,n;try{m=prepareNamingDirectionMatrix(birth,parts);n=prepareOuterInnerEvidence(birth);}catch{return reject('checked-name-and-birth-domain-required');}
 if(m.status!=='prepared-naming-direction-matrix'||n.status!=='prepared-outer-inner-evidence')return reject(m.reason??n.reason??'checked-domain-required');
 const bySig=new Map(n.overview().rows.map(r=>[r.signature,roster(r)])),names=m.occurrences();
 const valid=q=>q&&channels.includes(q.channel)&&Number.isSafeInteger(q.occurrence)&&q.occurrence>=0&&q.occurrence<names[q.channel].length&&phases.includes(q.from)&&phases[(phases.indexOf(q.from)+2)%5]===q.to&&axes.includes(q.axis)&&['all','visible','hidden'].includes(q.natalScope)&&typeof q.distinctNatalPillars==='boolean';
 if(bySig.size!==m.candidateCount)return reject('exact-chart-domain-disagrees');
 return Object.freeze({status:'prepared-naming-mediation-direction',candidateCount:m.candidateCount,profileCount:m.profileCount,occurrences:()=>structuredClone(names),...meta,query(qs){
  if(!Array.isArray(qs)||!qs.length||qs.length>5||qs.some(q=>!valid(q))||new Set(qs.map(key)).size!==qs.length)return reject('distinct-valid-symbolic-conditions-required');
  const ds=[...new Map(qs.map(q=>[dkey(q),{channel:q.channel,occurrence:q.occurrence,axis:q.axis}])).values()],r=m.query(ds);
  if(r.status!=='compared-naming-direction-matrix'||r.rows.some(x=>!bySig.has(x.signature)))return reject('exact-chart-domain-disagrees');
  const rows=r.rows.map(x=>{
   const ws=bySig.get(x.signature),groups=x.evidence.map(e=>{
    const requested=qs.map((q,i)=>({q,i})).filter(({q})=>q.channel===e.channel&&q.occurrence===e.occurrence),pairsets=requested.map(({q})=>pairsFor(ws,q));
    const options=e.options.map(o=>{const conditions=requested.map(({q},i)=>clause(q,pairsets[i],o,e.sourceStatus));return {phase:o.phase,hypotheticalStem:o.hypotheticalStem,conditions,state:joint(conditions.map(c=>c.state))};});
    const missing=options.length?[]:requested.map(({q},i)=>clause(q,pairsets[i],null,e.sourceStatus));
    const individual=requested.map(({i},j)=>({index:i,state:options.length?across(options.map(o=>o.conditions[j].state)):missing[j].state}));
    return {channel:e.channel,occurrence:e.occurrence,sourceStatus:e.sourceStatus,options,missing,individual,state:options.length?across(options.map(o=>o.state)):joint(missing.map(c=>c.state))};
   });
   const individual=qs.map((_,i)=>groups.flatMap(g=>g.individual).find(a=>a.index===i).state);
   return {signature:x.signature,profile:x.profile,groups,individual,status:joint(groups.map(g=>g.state))};
  });
  return structuredClone({status:'compared-naming-mediation-direction',candidateCount:r.candidateCount,profileCount:r.profileCount,cellCount:rows.length,conditions:qs,rows,summary:stats(rows.map(x=>x.status)),individual:qs.map((_,i)=>stats(rows.map(x=>x.individual[i]))),...meta});
 }});
}
