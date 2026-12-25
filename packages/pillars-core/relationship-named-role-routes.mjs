// independently interpret two physical natal rosters from each
// person's Day Stem. Counterpart roles never become the reference's own
// natal root, strength or completed traditional pattern.
import {hiddenStemsFor,tenGodFor,dayPillarReferenceFor} from './index.mjs';
import {rootExposureFromBasics} from './natal-root-exposure.mjs';
const positions=['year','month','day','hour'],persons=['a','b'];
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
const withheld=reason=>({status:'withheld',reason,directions:null});
const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const canonicalStem=w=>{
 const c=w&&(dayPillarReferenceFor(w.stem,'Ja')??dayPillarReferenceFor(w.stem,'Chuk'));
 return !!c&&c.stemElement===w.element&&c.stemPolarity===w.polarity;
};
function checkedRoster(w){
 if(!w||typeof w!=='object'||Array.isArray(w))return null;
 const keys=Object.keys(w),expected=new Set(),slots={},availability={};
 for(const pos of positions){
  const stem=w[pos+'/stem'],b=w[pos+'/branch'],roster=keys.filter(k=>k.startsWith(pos+'/hidden/'));
  if(stem){if(!canonicalStem(stem)||stem.position!==pos||stem.axis!=='stem')return null;
   expected.add(pos+'/stem');slots[pos+'/stem']={position:pos,axis:'visible',slot:'visible',stem:stem.stem,element:stem.element,polarity:stem.polarity,branch:null};}
  if(b){const canonical=dayPillarReferenceFor('Gap',b.branch)??dayPillarReferenceFor('Eul',b.branch);
   if(!canonical||b.position!==pos||b.axis!=='branch'||canonical.branchElement!==b.element)return null;
   if(stem&&!dayPillarReferenceFor(stem.stem,b.branch))return null;expected.add(pos+'/branch');}
  if(roster.length){
   if(!b)return null;const hidden=hiddenStemsFor(b.branch);
   if(roster.length!==hidden.length||hidden.some(h=>{const id=pos+'/hidden/'+h.role,x=w[id];return !x||x.position!==pos||x.axis!=='hidden'||x.role!==h.role||x.branch!==b.branch||x.stem!==h.stem||x.element!==h.element||x.polarity!==h.polarity;}))return null;
   for(const h of hidden){const id=pos+'/hidden/'+h.role;expected.add(id);slots[id]={position:pos,axis:'hidden',slot:h.role,stem:h.stem,element:h.element,polarity:h.polarity,branch:b.branch};}
  }
  availability[pos]={visible:!!stem,hidden:!!b&&roster.length>0};
 }
 if(expected.size!==keys.length||keys.some(k=>!expected.has(k)))return null;
 return {slots,availability,dayStem:slots['day/stem']?.stem??null};
}
const scope=(a,b,reference)=>a.person===reference?b.person===reference?'own-natal':'own-to-counterpart':b.person===reference?'counterpart-to-own':'counterpart-only';
const absenceState=(specified,ids,unknown)=>!specified?'not-specified':ids.length?'counter-role-observed':unknown.length?'withheld':'checked-absent';
function directed(basis,reference){
 const partner=reference==='a'?'b':'a',day=basis[reference].dayStem;
 if(!day)return {status:'withheld',reason:'reference-day-stem-unconfirmed',reference,partner,mechanisms:[]};
 const witnesses={};
 // Reference Day is the anchor, and partner's Day is a real counterpart stem.
 for(const p of [reference,partner])for(const [id,row] of Object.entries(basis[p].slots)){
  if(p===reference&&id==='day/stem')continue;
  witnesses[p+'/'+id]={id:p+'/'+id,person:p,...row,role:tenGodFor(day,row.stem).id};
 }
 const all=Object.values(witnesses),missing=p=>positions.flatMap(pos=>['visible','hidden'].filter(axis=>!(p===reference&&pos==='day'&&axis==='visible')&&!basis[p].availability[pos][axis]).map(axis=>p+'/'+pos+'/'+axis));
 const ownUnknown=missing(reference),otherUnknown=missing(partner);
 const mechanisms=specs.map(([id,from,to,counter])=>{
  const source=all.filter(x=>from.includes(x.role)),target=all.filter(x=>to.includes(x.role)),opposing=all.filter(x=>counter.includes(x.role));
  const pairs=source.flatMap(a=>target.map(b=>({key:a.id+'>'+b.id,from:a.id,to:b.id,scope:scope(a,b,reference),fromStem:a.stem,toStem:b.stem,fromBranch:a.branch,toBranch:b.branch,fromRole:a.role,toRole:b.role})));
  const ownCounter=opposing.filter(x=>x.person===reference).map(x=>x.id),otherCounter=opposing.filter(x=>x.person===partner).map(x=>x.id);
  return {id,fromRoles:from,toRoles:to,counterRoles:counter,pairs,
    scopes:Object.fromEntries(['own-natal','own-to-counterpart','counterpart-to-own','counterpart-only'].map(k=>[k,pairs.filter(p=>p.scope===k).length])),
    ownAbsenceCriterion:absenceState(counter.length>0,ownCounter,ownUnknown),counterpartCounterEvidence:absenceState(counter.length>0,otherCounter,otherUnknown),
    ownCounter,otherCounter,fullPattern:'not-determined',effectiveness:'not-determined'};
 });
 return {status:'observed-directional-named-role-paths',reference,partner,dayStem:day,ownUnknown,otherUnknown,witnesses,mechanisms,natalStrengthAltered:false,preferredElement:null};
}
export function relationshipNamedRoleRoutes(rootExposure){
 const basis=Object.fromEntries(persons.map(p=>[p,checkedRoster(rootExposure?.[p+'Witnesses'])]));
 if(persons.some(p=>!basis[p]))return withheld('invalid-physical-chart-basis');
 return {status:'relationship-named-role-routes',scope:'separate-reference-day-and-two-physical-rosters',directions:{a:directed(basis,'a'),b:directed(basis,'b')},temperatureAltered:false};
}

// Factorized query index for two prepared whole birth candidate domains.
// Every exact route depends only on the physically fixed endpoint witnesses
// and the reference Day Stem. A per-Day union of products of A and B masks
// therefore represents the exact set of candidate pairs, without creating a
// cross-product of all unrelated route possibilities. Up to 64 per person.
const maskBit=i=>i<32?[2**i>>>0,0]:[0,2**(i-32)>>>0],addMask=(a,b)=>[(a[0]|b[0])>>>0,(a[1]|b[1])>>>0];
export const intersectRolePairMasks=(a,b)=>[(a[0]&b[0])>>>0,(a[1]&b[1])>>>0];
const nonempty=x=>x[0]!==0||x[1]!==0;
const slotKey=(id,stem,branch)=>JSON.stringify([id,stem,branch]);
const basisKey=c=>positions.map(p=>c[p].stem+' '+c[p].branch).join('|');
const candidateRoot=c=>rootExposureFromBasics(positions.map(position=>{
 const p=c[position];return {position,stem:{stem:p.stem,element:p.stemElement,polarity:p.stemPolarity},branch:{branch:p.branch,element:p.branchElement},hiddenStems:hiddenStemsFor(p.branch)};
}),{hiddenStemsFor});
const canonicalPillar=p=>{const c=p&&dayPillarReferenceFor(p.stem,p.branch);return !!c&&c.stemElement===p.stemElement&&c.stemPolarity===p.stemPolarity&&c.branchElement===p.branchElement;};
function preparePerson(confirmed,candidates){
 if(!Array.isArray(candidates)||!candidates.length||candidates.length>64)return null;
 const unique=new Map();
 for(const c of candidates){
  if(!positions.every(p=>canonicalPillar(c[p])&&(!confirmed[p+'/stem']||confirmed[p+'/stem'].stem===c[p].stem)&&(!confirmed[p+'/branch']||confirmed[p+'/branch'].branch===c[p].branch)))return null;
  const r=candidateRoot(c),v=checkedRoster(r.witnesses);if(!v||positions.some(p=>!v.availability[p].visible||!v.availability[p].hidden))return null;
  unique.set(basisKey(c),v);
 }
 const charts=[],dayMasks=Object.create(null),witnessMasks=Object.create(null);let allMask=[0,0],i=0;
 for(const [basis,v] of unique){
  const bit=maskBit(i++);charts.push({basis,dayStem:v.dayStem});allMask=addMask(allMask,bit);
  dayMasks[v.dayStem]=addMask(dayMasks[v.dayStem]??[0,0],bit);
  for(const [id,w] of Object.entries(v.slots)){
   const key=slotKey(id,w.stem,w.branch);witnessMasks[key]=addMask(witnessMasks[key]??[0,0],bit);
  }
 }
 return {charts,dayMasks,witnessMasks,allMask};
}
export function prepareRelationshipNamedRoleCandidates(root,candidates,{recordedMinute=false}={}){
 if(recordedMinute)return withheld('recorded-minute-candidates-not-enumerated');
 const result={};
 for(const p of persons){const physical=root?.[p+'Witnesses'];if(!checkedRoster(physical))return withheld('invalid-physical-chart-basis');
  const v=preparePerson(physical,candidates?.[p]);if(!v)return withheld('inconsistent-or-unavailable-whole-candidate-domain');result[p]=v;}
 return {status:'prepared-relationship-named-role-candidates',scope:'distinct-prepared-whole-birth-candidates-per-person',people:result,unknownBirthTimeSelected:false,countsAreProbabilities:false};
}
const endpoint=q=>{
 if(!q||typeof q.id!=='string'||typeof q.stem!=='string'||!(q.branch===null||typeof q.branch==='string'))return null;
 const [person,...parts]=q.id.split('/'),id=parts.join('/');
 if(!persons.includes(person)||!positions.includes(parts[0])||!((parts.length===2&&parts[1]==='stem'&&q.branch===null)||(parts.length===3&&parts[1]==='hidden'&&['carryover','intermediate','principal'].includes(parts[2])&&typeof q.branch==='string')))return null;
 const valid=dayPillarReferenceFor(q.stem,'Ja')??dayPillarReferenceFor(q.stem,'Chuk');if(!valid)return null;
 if(parts[1]==='hidden'){
  const b=dayPillarReferenceFor('Gap',q.branch)??dayPillarReferenceFor('Eul',q.branch);
  if(!b||!hiddenStemsFor(q.branch).some(h=>h.stem===q.stem&&h.role===parts[2]))return null;
 }
 return {person,id,key:slotKey(id,q.stem,q.branch),stem:q.stem};
};
function factors(index,query){
 if(!query||!persons.includes(query.reference))return null;
 const definition=specs.find(s=>s[0]===query.mechanism),f=endpoint(query.from),t=endpoint(query.to),p=query.reference;
 if(!definition||!f||!t||f.person===t.person&&f.id===t.id||[f,t].some(w=>w.person===p&&w.id==='day/stem'))return null;
 const out=[];
 for(const [day,mask] of Object.entries(index.people[p].dayMasks)){
  if(!definition[1].includes(tenGodFor(day,f.stem).id)||!definition[2].includes(tenGodFor(day,t.stem).id))continue;
  const flags={a:index.people.a.allMask,b:index.people.b.allMask};flags[p]=intersectRolePairMasks(flags[p],mask);
  for(const w of [f,t])flags[w.person]=intersectRolePairMasks(flags[w.person],index.people[w.person].witnessMasks[w.key]??[0,0]);
  if(nonempty(flags.a)&&nonempty(flags.b))out.push({referenceDay:day,a:flags.a,b:flags.b});
 }
 return out;
}
export function queryRelationshipNamedRoleCandidates(index,{first,second}={}){
 if(index?.status!=='prepared-relationship-named-role-candidates')return withheld('invalid-prepared-domain');
 const a=factors(index,first),b=factors(index,second);if(!a||!b)return withheld('invalid-exact-role-query');
 const joint=[];
 for(const x of a)for(const y of b){const aa=intersectRolePairMasks(x.a,y.a),bb=intersectRolePairMasks(x.b,y.b);if(nonempty(aa)&&nonempty(bb))joint.push({firstReferenceDay:x.referenceDay,secondReferenceDay:y.referenceDay,a:aa,b:bb});}
 return {status:!a.length||!b.length?'one-or-both-conditions-not-observed':joint.length?'jointly-observed-on-same-chart-pair':'separate-chart-pairs-only',
  first,second,firstProducts:a,secondProducts:b,jointProducts:joint,unknownBirthTimeSelected:false,countsAreProbabilities:false,temperatureAltered:false};
}
