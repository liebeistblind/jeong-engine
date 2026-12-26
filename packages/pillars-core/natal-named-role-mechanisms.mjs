// Named mechanisms require exact natal Ten Gods and physical positions.
// A symbolic name phase is never an additional natal stem or root.
import {dayPillarReferenceFor,hiddenStemsFor,tenGodFor} from './index.mjs';
const positions=['year','month','day','hour'];
const resource=['direct-resource','indirect-resource'],wealth=['direct-wealth','indirect-wealth'],authority=['direct-officer','seven-killings'];
const specs=[
 ['eating-god-controls-seven-killings',['eating-god'],['seven-killings'],resource],
 ['hurting-officer-controls-seven-killings',['hurting-officer'],['seven-killings'],resource],
 ['hurting-officer-resource',resource,['hurting-officer'],wealth],
 ['direct-officer-resource',['direct-officer'],resource,[]],
 ['seven-killings-resource',['seven-killings'],resource,[]],
 ['eating-god-generates-wealth',['eating-god'],wealth,[]],
 ['hurting-officer-generates-wealth',['hurting-officer'],wealth,[]],
 ['wealth-generates-authority',wealth,authority,[]]
];
const withheld=reason=>({status:'withheld',reason,witnesses:null,mechanisms:null});
const correspondingStem=w=>w&&(dayPillarReferenceFor(w.stem,'Ja')??dayPillarReferenceFor(w.stem,'Chuk'));
export function natalNamedRoleMechanisms(physical){
 const raw=physical?.witnesses;if(!raw||typeof raw!=='object'||Array.isArray(raw))return withheld('invalid-natal-basis');
 const slots={},missing=[],expected=new Set();
 for(const p of positions){
  const sid=p+'/stem',bid=p+'/branch',s=raw[sid],b=raw[bid],hidden=Object.keys(raw).filter(id=>id.startsWith(p+'/hidden/'));
  if(s){const c=correspondingStem(s);if(!c||s.position!==p||s.axis!=='stem'||s.element!==c.stemElement||s.polarity!==c.stemPolarity)return withheld('invalid-natal-basis');expected.add(sid);slots[sid]={id:sid,position:p,axis:'visible',slot:'visible',stem:s.stem,phase:s.element,polarity:s.polarity,branch:null};}else missing.push(p+'/visible');
  if(b){const c=dayPillarReferenceFor('Gap',b.branch)??dayPillarReferenceFor('Eul',b.branch);if(!c||b.position!==p||b.axis!=='branch'||b.element!==c.branchElement||s&&!dayPillarReferenceFor(s.stem,b.branch))return withheld('invalid-natal-basis');expected.add(bid);}
  if(hidden.length){if(!b)return withheld('invalid-natal-basis');const h=hiddenStemsFor(b.branch);if(hidden.length!==h.length)return withheld('invalid-natal-basis');
   for(const x of h){const id=p+'/hidden/'+x.role,w=raw[id];if(!w||w.position!==p||w.axis!=='hidden'||w.role!==x.role||w.stem!==x.stem||w.branch!==b.branch||w.element!==x.element||w.polarity!==x.polarity)return withheld('invalid-natal-basis');expected.add(id);slots[id]={id,position:p,axis:'hidden',slot:x.role,stem:x.stem,phase:x.element,polarity:x.polarity,branch:b.branch};}
  }else missing.push(p+'/hidden');
 }
 if(Object.keys(raw).length!==expected.size||Object.keys(raw).some(id=>!expected.has(id)))return withheld('invalid-natal-basis');
 const anchor=slots['day/stem'];if(!anchor)return withheld('day-stem-unconfirmed');delete slots['day/stem'];
 const witnesses=Object.fromEntries(Object.entries(slots).map(([id,x])=>[id,{...x,role:tenGodFor(anchor.stem,x.stem).id}]));
 const list=Object.values(witnesses),mechanisms=specs.map(([id,from,to,counter])=>{
  const a=list.filter(x=>from.includes(x.role)),b=list.filter(x=>to.includes(x.role)),opposing=list.filter(x=>counter.includes(x.role));
  const paths=a.flatMap(x=>b.map(y=>({id:x.id+'>'+y.id,from:x.id,to:y.id,fromRole:x.role,toRole:y.role,fromPhase:x.phase,toPhase:y.phase})));
  return {id,fromRoles:[...from],toRoles:[...to],counterRoles:[...counter],state:paths.length?'observed':missing.length?'withheld':'checked-absent',paths,
   counterWitnesses:opposing.map(x=>x.id),absenceCriterion:!counter.length?'not-specified':opposing.length?'counter-role-observed':missing.length?'withheld':'checked-absent',fullPattern:'not-determined',effectiveness:'not-determined'};
 });
 return {status:'checked-natal-named-role-paths',dayStem:anchor.stem,missing,witnesses,mechanisms,natalStrengthAltered:false};
}
