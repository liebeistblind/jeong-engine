import {dayPillarReferenceFor,hiddenStemsFor,seasonalPhaseFor} from './index.mjs';
import {rootExposureFromBasics} from './natal-root-exposure.mjs';
import {natalInteractionsForChart} from './natal-interactions.mjs';
import {structuralStrength,strengthBand} from './natal-structural-strength.mjs';
import {proposedClimateVector,classifyVector} from './natal-climate-vector.mjs';
import {climateSignMembership} from './natal-climate-observation.mjs';
import {timingStemAllocationFor,queryTimingStemAllocation} from './timing-stem-calendar-adapter.mjs';
const natal=['year','month','day','hour'],period=['daeun','seun','wolun','ilun'],removable=['year','month','hour'],axes=['thermal','moisture','strengthCenter'],models=['natal','cross','all'];
const authentic=view=>queryTimingStemAllocation(view,['__unobserved__'],{model:'cross'}).reason==='unobserved-contact';
const trusted=new WeakSet();
const freeze=x=>{if(x&&typeof x==='object'&&!Object.isFrozen(x)){for(const v of Object.values(x))freeze(v);Object.freeze(x);}return x;};
const maskOf=positions=>removable.reduce((m,p,i)=>m|(positions.includes(p)?1<<i:0),0);
function natalPillars(c){
 const parts=c.signature.split('|');if(parts.length!==4)throw Error('Invalid physical birth signature');
 return Object.fromEntries(natal.map((p,i)=>{const [s,b,...tail]=parts[i].split(' ');const row=dayPillarReferenceFor(s,b);if(tail.length||!row||row.pillar!==parts[i]||c.known[p]!==row.stem)throw Error('Physical birth chart mismatch');return [p,row];}));
}
/** Calculate only the non-Day visible exclusions requested by actual maximum
 * assignments. Baseline and branch/root/season evidence remain identical. */
export function prepareNatalExclusionBasis(c){
 const p=natalPillars(c),basics=natal.map(position=>({position,stem:{stem:p[position].stem,element:p[position].stemElement,polarity:p[position].stemPolarity},branch:{branch:p[position].branch,element:p[position].branchElement},hiddenStems:hiddenStemsFor(p[position].branch)}));
 const roots=rootExposureFromBasics(basics,{hiddenStemsFor}),reading={natalInteractions:natalInteractionsForChart(p)},season=seasonalPhaseFor(p.day.stem,p.month.branch);
 const climate=proposedClimateVector({slots:natal.flatMap(position=>['stem','branch'].map(axis=>({position,axis,sign:p[position][axis],status:'checked',...climateSignMembership(axis,p[position][axis])})))});
 const strength=structuralStrength(reading,roots,season);if(!climate.result||!strength.result)throw Error('Complete natal arithmetic unavailable');
 const byId=new Map(climate.contributions.map(x=>[x.id,x])),strengthById=new Map(strength.stems.map(x=>[x.witness,x])),options=new Map();
 if(removable.some(p=>{const x=strengthById.get(p+'/stem');return !x||!x.active||!Number.isInteger(x.contribution);}))throw Error('Incomplete non-Day stem arithmetic');
 const baseline={climate:climate.result,strength:strength.result};
 function forMask(mask){
  if(!Number.isInteger(mask)||mask<0||mask>7)throw RangeError('Unsupported physical exclusion mask');
  if(options.has(mask))return options.get(mask);
  const removed=removable.filter((_,i)=>mask&(1<<i)).map(p=>p+'/stem'),terms=removed.map(id=>byId.get(id));if(terms.some(x=>!x))throw Error('Missing physical contribution');
  const vector=classifyVector(baseline.climate.T-terms.reduce((a,x)=>a+x.vector.T,0),baseline.climate.M-terms.reduce((a,x)=>a+x.vector.M,0));
  // Branch and root evidence are intentionally unchanged. Removing a visible
  // contribution cannot alter any other existing component of this model.
  const numerator=baseline.strength.numerator-removed.reduce((n,id)=>n+strengthById.get(id).contribution,0);
  const s={numerator,denominator:baseline.strength.denominator,...strengthBand(numerator)};
  const row=freeze({mask,removed,climate:vector,strength:s,axisDelta:{thermal:Math.abs(vector.T)-Math.abs(baseline.climate.T),moisture:Math.abs(vector.M)-Math.abs(baseline.climate.M),strengthCenter:Math.abs(s.numerator)-Math.abs(baseline.strength.numerator)}});options.set(mask,row);return row;
 }
 return Object.freeze({baseline:freeze(baseline),forMask,computedCount:()=>options.size,profile:freeze({climate:climate.profile,strength:strength.profile})});
}
function apply(view,model,cache){
 if(!models.includes(model))throw Error('Invalid proposed allocation model');
 if(!authentic(view))return {status:'withheld',reason:'trusted-production-view-required',rows:[]};
 const rows=[];let matrices=0,computed=0,witnessCount=0;
 for(const c of view.candidates){
  if(!cache.has(c.signature)){cache.set(c.signature,prepareNatalExclusionBasis(c));matrices++;}
  const matrix=cache.get(c.signature),usedBefore=matrix.computedCount(),graph=c[model],catalog=new Map(graph.contacts.map(e=>[e.id,e])),groups=new Map();
  for(const ids of graph.maximum.assignments){
   const slots=ids.flatMap(id=>catalog.get(id)?.positions??[]);if(slots.length!==ids.length*2||new Set(slots).size!==slots.length)throw Error('Invalid independent physical capacity');
   const mask=maskOf(slots),arithmetic=matrix.forMask(mask);if(!groups.has(mask))groups.set(mask,{...arithmetic,witnesses:[]});
   groups.get(mask).witnesses.push({ids:[...ids],dayParticipates:slots.includes('day'),dayAnchorRetained:true,timingPositions:period.filter(p=>slots.includes(p)),noRemovableNatalStem:mask===0});witnessCount++;
  }
  computed+=matrix.computedCount()-usedBefore;rows.push({signature:c.signature,baseline:matrix.baseline,footprints:[...groups.values()]});
 }
 const output=freeze({profile:'jeong-timing-stem-exclusion-beta@1',status:'counterfactual-only',model,observationUtc:view.observationUtc,timeMode:view.timeMode,unavailable:[...view.unavailable],inactive:[...view.inactive],catalog:view.catalog[model].map(e=>e.id),rows,metrics:{matrices,computed,witnessCount},scope:'Only hypothetical non-Day natal stem exclusion. Branches, roots, season and Day anchor remain; no added period weight, no binding or actual transformation.'});trusted.add(output);return output;
}
export function timingStemEffectsFor(view,{model='cross'}={}){return apply(view,model,new Map());}
/** Cache bounded to the immutable birth request and at most 64 complete birth
 * candidates. Observations recalculate actual timing. Never choose a birth time. */
export function createTimingStemEffectsSession(birth,{direction='',model='cross'}={}){
 const input=freeze(structuredClone(birth)),cache=new Map(),sessionViews=new WeakMap();let domain=null;
 return {prepare(observation,{order=null}={}){
  const view=timingStemAllocationFor(input,observation,{direction,order});
  if(view.status!=='checked-model')return {status:'withheld',reason:view.reason,rows:[]};
  const keys=view.candidates.map(c=>c.signature);
  if(domain&&JSON.stringify(domain)!==JSON.stringify(keys))return {status:'withheld',reason:'birth-domain-changed',rows:[]};
  domain??=keys;
  const result=apply(view,model,cache);sessionViews.set(result,{zone:observation.zone||input.zone||'Asia/Seoul',dayRule:input.dayRule||'midnight'});return result;
 },compare(before,after,question={}){
  const a=sessionViews.get(before),b=sessionViews.get(after);
  if(!a||!b||a.zone!==b.zone||a.dayRule!==b.dayRule)return {status:'withheld',reason:'same-session-and-calendar-basis-required',rows:[]};
  return comparePrepared(before,after,question);
 }};
}
export function queryTimingStemEffects(view,{required=[],contacts=[]}={}){
 if(!trusted.has(view))return {status:'withheld',reason:'trusted-effect-view-required',rows:[]};
 if(!Array.isArray(required)||!Array.isArray(contacts)||contacts.length>4||(!required.length&&!contacts.length)||new Set(required).size!==required.length||new Set(contacts).size!==contacts.length||required.some(a=>!axes.includes(a)))throw Error('Use distinct known axes and contacts');
 if(contacts.some(id=>!view.catalog.includes(id)))return {status:'withheld',reason:'unobserved-contact',rows:[]};
 const allChecked=view.model==='natal'||!view.unavailable.length;
 const rows=view.rows.map(row=>{
  const match=(wanted,ids)=>row.footprints.flatMap(g=>wanted.every(a=>g.axisDelta[a]<0)?g.witnesses.filter(w=>ids.every(id=>w.ids.includes(id))).map(w=>({removed:g.removed,axisDelta:g.axisDelta,ids:w.ids})):[]);
  const joint=match(required,contacts),individual=required.map(a=>({axis:a,count:match([a],contacts).length})),contactIndividual=contacts.map(id=>({id,count:match(required,[id]).length}));
  return {signature:row.signature,joint,individual,contactIndividual,whole:allChecked?(joint.length?'possible':'excluded'):'withheld'};
 });
 return {status:'counterfactual-only',required:[...required],contacts:[...contacts],rows,checkedJointCandidates:rows.filter(r=>r.joint.length).length,whole:{possible:rows.filter(r=>r.whole==='possible').length,excluded:rows.filter(r=>r.whole==='excluded').length,withheld:rows.filter(r=>r.whole==='withheld').length}};
}

/** Compare the exact footprints of one immutable birth-session candidate domain.
 * No new physical contact is inferred solely because a maximum assignment changed.
 * A missing active period weakens absence labels; it cannot be a checked end. */
function comparePrepared(before,after,{required=[],contacts=[]}={}){
 if(before.model!==after.model||Date.parse(before.observationUtc)>=Date.parse(after.observationUtc)||JSON.stringify(before.rows.map(r=>r.signature))!==JSON.stringify(after.rows.map(r=>r.signature)))return {status:'withheld',reason:'incompatible-observations',rows:[]};
 if(!Array.isArray(required)||!Array.isArray(contacts)||contacts.length>4||new Set(required).size!==required.length||new Set(contacts).size!==contacts.length||required.some(a=>!axes.includes(a))||contacts.some(id=>typeof id!=='string'))throw Error('Invalid transition question');
 if(contacts.some(id=>!before.catalog.includes(id)&&!after.catalog.includes(id)))return {status:'withheld',reason:'contact-not-observed-at-either-endpoint',rows:[]};
 const fullA=before.model==='natal'||!before.unavailable.length,fullB=after.model==='natal'||!after.unavailable.length;
 const rows=[];
 const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 const witnesses=g=>g?.witnesses.map(w=>w.ids.slice().sort().join('|')).sort()??[];
 function matching(row){return row.footprints.flatMap(g=>required.every(a=>g.axisDelta[a]<0)?g.witnesses.filter(w=>contacts.every(id=>w.ids.includes(id))).map(w=>({mask:g.mask,removed:g.removed,axisDelta:g.axisDelta,ids:w.ids})):[]);}
 for(let i=0;i<before.rows.length;i++){
  const a=before.rows[i],b=after.rows[i];if(!same(a.baseline,b.baseline))throw Error('Same chart arithmetic changed');
  const am=new Map(a.footprints.map(f=>[f.mask,f])),bm=new Map(b.footprints.map(f=>[f.mask,f])),groups=[];
  for(const mask of new Set([...am.keys(),...bm.keys()])){
   const x=am.get(mask),y=bm.get(mask),old=witnesses(x),next=witnesses(y);if(x&&y&&!same(x.axisDelta,y.axisDelta))throw Error('Retained footprint arithmetic changed');
   const scope=fullA&&fullB?'all-active-periods-checked':'checked-subset-only';
   const footprintStatus=x&&y?'retained-footprint':x?(fullB?'no-longer-in-checked-optima':'later-optimum-unresolved'):(fullA?'new-in-checked-optima':'earlier-optimum-unresolved');
   groups.push({mask,removed:(x??y).removed,axisDelta:(x??y).axisDelta,footprintStatus,scope,retainedWitnesses:next.filter(v=>old.includes(v)),enteredObservedWitnesses:next.filter(v=>!old.includes(v)),endedObservedWitnesses:old.filter(v=>!next.includes(v))});
  }
  const old=matching(a),next=matching(b),at=(present,checked)=>checked?(present?'possible':'excluded'):'withheld';
  const status=old.length&&next.length?'observed-at-both':old.length?(fullB?'observed-only-earlier':'later-withheld'):next.length?(fullA?'observed-only-later':'earlier-withheld'):(fullA&&fullB?'excluded-at-both':'withheld');
  rows.push({signature:a.signature,groups,question:{status,earlier:{witnesses:old,whole:at(old.length,fullA)},later:{witnesses:next,whole:at(next.length,fullB)}}});
 }
 return {status:'counterfactual-only',model:before.model,fromUtc:before.observationUtc,toUtc:after.observationUtc,timeModes:[before.timeMode,after.timeMode],unavailableBefore:before.unavailable,unavailableAfter:after.unavailable,required,contacts,rows,limits:'Observed matching changes and proposed numerical footprints only. No actual life event, duration or unobserved birth time is inferred.'};
}
