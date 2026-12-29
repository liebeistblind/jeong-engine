// Shared private P4 pattern/period condition evaluator. No actual outcome.
import {REGULAR_PATTERN_CATEGORIES} from './natal-pattern-evidence.mjs';
const levels=['daeun','seun','wolun','ilun'],slots=['visible','carryover','intermediate','principal'],axes=['thermal','moisture','structure','disease-remedy','mediation'],states=['supported','excluded','unresolved'],stems='Gap Eul Byeong Jeong Mu Gi Gyeong Sin Im Gye'.split(' ');
const meta={actualPattern:'not-established',actualUsefulGod:'not-established',actualPeriodEffect:'not-established',actualContactEffect:'not-established',countsAreProbabilities:false,selectedBirthSecond:null,ranking:null,profileAggregation:'none',referenceDecadeSelected:false};
const reject=reason=>({status:'withheld',reason,...meta});
const classify=xs=>xs.includes('excluded')?'excluded':xs.every(x=>x==='supported')?'supported':'unresolved';
const phase=s=>{const i=stems.indexOf(s);return i<0?null:Math.floor(i/2);};
const relation=(a,b)=>{const x=phase(a),y=phase(b);return x===null||y===null?null:['same-phase','generates','controls','controlled-by','generated-by'][(y-x+5)%5];};
function valid(q){
 return q&&Object.keys(q).every(k=>['from','to','mode','requireReserve','externalRoots','level','slot','match','relation','axes'].includes(k))&&REGULAR_PATTERN_CATEGORIES.includes(q.from)&&REGULAR_PATTERN_CATEGORIES.includes(q.to)&&q.from!==q.to&&
 ['all','direct'].includes(q.mode)&&['ignore','any-allocation','all-allocations'].includes(q.requireReserve)&&typeof q.externalRoots==='boolean'&&(!q.externalRoots||q.requireReserve!=='ignore')&&
 levels.includes(q.level)&&slots.includes(q.slot)&&['source','target'].includes(q.match)&&['same-phase','generates','controls','controlled-by','generated-by'].includes(q.relation)&&Array.isArray(q.axes)&&q.axes.length>0&&q.axes.length<=axes.length&&Array.from(q.axes).every(a=>axes.includes(a))&&new Set(q.axes).size===q.axes.length;
}

export {states,meta,reject,classify,valid};
export function patternPeriodCondition(raw,reserve,q,ev){
      const candidate=raw.candidates.find(x=>x.category===(q.match==='source'?q.from:q.to));
      const basis=reserve.observedGeneration?'supported':'excluded';
      const capacity=q.requireReserve==='ignore'?'supported':q.requireReserve==='any-allocation'?reserve.joint>0?'supported':'excluded':reserve.joint===reserve.allocationCount?'supported':'excluded';
      if(ev.some(e=>!e)||ev.some(e=>e.stem!==ev[0].stem||e.coverage!==ev[0].coverage||e.pillar!==ev[0].pillar))throw Error('inconsistent-exact-incoming-source');
      const p=ev[0],observedRelation=p.coverage==='checked'&&candidate?relation(p.stem,candidate.stem):null;
      const incoming=!candidate?'excluded':p.coverage==='withheld'?'unresolved':p.coverage!=='checked'?'excluded':observedRelation===q.relation?'supported':'excluded';
      const direction=ev.some(e=>['opposes','neutral','inactive','checked-absent'].includes(e.state))?'excluded':ev.every(e=>e.state==='supports')?'supported':'unresolved';
      const state=classify([basis,capacity,incoming,direction]);
      return {state,pattern:{from:q.from,to:q.to,selectedCandidate:candidate??null,observedGeneration:reserve.observedGeneration,state:basis,proposal:raw.proposal},reserve:{mode:q.mode,allocationCount:reserve.allocationCount,joint:reserve.joint,source:reserve.source,target:reserve.target,state:capacity,externalRoots:q.externalRoots,sourceOutsideExact:reserve.sourceOutsideExact,targetOutsideExact:reserve.targetOutsideExact,requirement:q.requireReserve},incoming:{level:q.level,slot:q.slot,stem:p.stem,pillar:p.pillar,coverage:p.coverage,observedRelation,requiredRelation:q.relation,state:incoming},direction:{state:direction,axes:ev.map(e=>({axis:e.axis,state:e.state,evidence:e.evidence}))}};
}
