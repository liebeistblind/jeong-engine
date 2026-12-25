// Physical duration projection over actual date-review occupied slices.
// No new calendar computation, no chosen alternative, no date ranking.
import {periodRootExposure,compactPeriodRootExposure} from './timing-root-exposure.mjs';
const levels=['daeun','seun','wolun','ilun'],kinds=['exact-stem-root','same-phase-root','resource-support'];
const ms=Date.parse;
export function accumulateRootDuration(total,state,elapsedMs){
 if(!['observed','checked-absent','withheld'].includes(state)||!Number.isSafeInteger(elapsedMs)||elapsedMs<=0)throw TypeError('Expected positive exact elapsed milliseconds and an evidence state');
 total[state]+=elapsedMs;
 return total;
}
const positions=['year','month','day','hour'];
const orderedEntries=obj=>Object.entries(obj).sort(([a],[b])=>a.localeCompare(b));
// Canonical chart witness basis includes the exact masked positions/rosters.
// The role dictionary deliberately withholds everything with an unknown Day
// Stem. It is insufficient by itself to distinguish two such birth charts.
export function physicalNatalBasis(natal){
 return {witnesses:orderedEntries(natal.witnesses),slots:positions.map(position=>{
  const root=natal.roots.find(r=>r.position===position),hidden=natal.exposures.find(r=>r.position===position);
  return [position,root?.reference??null,hidden?.roster??null];
 })};
}
export function bindOccupiedPhysicalBasis(natal,dict){
 if(!dict?.natalBasis||!Array.isArray(dict.periods))return null;
 return {...dict,natalPhysicalBasis:physicalNatalBasis(natal)};
}
export function occupiedRootExposure(natal,dict){
 const records=[],memo=new Map(),periodContexts=new Map();
 const basis=dict?.natalBasis,anchor=natal.witnesses['day/stem'];
 const physical=Boolean(dict?.natalPhysicalBasis)&&JSON.stringify(dict.natalPhysicalBasis)===JSON.stringify(physicalNatalBasis(natal));
 const compatible=physical&&Boolean(basis)&&((!anchor&&!basis.anchor)||(anchor?.stem===basis.anchor?.stem&&anchor?.element===basis.anchor?.phase))&&basis.slots.every(s=>{
  const roster=s.axis==='stem'?natal.roots.find(r=>r.position===s.position)?.reference?[s.position+'/stem']:null:natal.exposures.find(r=>r.position===s.position)?.roster??null;
  if(s.state!=='checked')return !basis.anchor||roster===null;
  if(!roster||!s.witnessIds||roster.length!==s.witnessIds.length)return false;
  return s.witnessIds.every(id=>{
   const w=basis.witnesses[id],key=s.axis==='stem'?s.position+'/stem':s.position+'/hidden/'+w?.slot,p=natal.witnesses[key];
   return roster.includes(key)&&p?.stem===w?.stem&&p?.element===w?.phase&&p?.polarity===w?.polarity&&(s.axis==='stem'||p?.branch===w?.branch);
  });
 });
 function project(refs){
  if(!Array.isArray(refs)||refs.length!==4||refs.some(i=>!Number.isSafeInteger(i)||!dict.periods[i]))return null;
  // Same exact period tuple can be shared across bookings; the duration remains
  // with its actual slice. No reuse from an independent natal chart.
  const key=refs.join('/');if(memo.has(key))return memo.get(key);
  const at=Object.fromEntries(levels.map((l,i)=>[l,dict.periods[refs[i]]]));
  const view=periodRootExposure(natal,{at});
  const record={periodRefs:[...refs],witnessRefs:Object.fromEntries(Object.entries(view.witnesses).filter(([id])=>levels.includes(id.split('/')[0]))),compact:compactPeriodRootExposure(view)};
  const index=records.length;
  records.push(record);memo.set(key,index);periodContexts.set(index,view);
  return index;
 }
 function window(w){
  if(!compatible)return {status:'incompatible-natal-basis',slices:[],durations:null};
  if(w?.status!=='compared')return {status:w?.status??'unconfirmed',slices:[],durations:null};
  if(!w.slices?.length||!(w.elapsedMs>0)||ms(w.endExclusiveUtc)-ms(w.startUtc)!==w.elapsedMs)return {status:'unconfirmed',slices:[],durations:null};
  let cursor=ms(w.startUtc);
  for(const s of w.slices){const a=ms(s.startUtc),b=ms(s.endExclusiveUtc);if(a!==cursor||!(b>a)||s.elapsedMs!==b-a)return {status:'unconfirmed',slices:[],durations:null};cursor=b;}
  if(cursor!==ms(w.endExclusiveUtc))return {status:'unconfirmed',slices:[],durations:null};
  const slices=[],totals=new Map();
  for(const s of w.slices){
   const ref=project(s.periodRefs);if(ref===null)return {status:'unconfirmed',slices:[],durations:null};
   const x=periodContexts.get(ref);
   for(const g of x.groups){
    const key=[g.level,g.position,g.direction].join('/');
    if(!totals.has(key))totals.set(key,{level:g.level,position:g.position,direction:g.direction,kinds:Object.fromEntries(kinds.map(k=>[k,{observed:0,'checked-absent':0,withheld:0}]))});
    const t=totals.get(key);
    for(const k of kinds){
     const state=g.pairIds===null?'withheld':g.pairIds.some(id=>x.pairs[id].rootKind===k)?'observed':'checked-absent';
     accumulateRootDuration(t.kinds[k],state,s.elapsedMs);
    }
   }
   slices.push({startUtc:s.startUtc,endExclusiveUtc:s.endExclusiveUtc,elapsedMs:s.elapsedMs,recordRef:ref,originalPeriodRefs:[...s.periodRefs]});
  }
  return {status:'compared',elapsedMs:w.elapsedMs,startUtc:w.startUtc,endExclusiveUtc:w.endExclusiveUtc,slices,durations:[...totals.values()]};
 }
 function row(w){
  if(w?.status==='conditional-clocks')return {status:'conditional-clocks',selected:null,alternatives:w.alternatives.map(a=>({id:a.id,status:a.status,elapsedMs:a.elapsedMs,window:a.status==='calendar-checked'&&a.window?window(a.window):null}))};
  return window(w);
 }
 return {row,evidence:()=>({natalWitnesses:natal.witnesses,records})};
}
