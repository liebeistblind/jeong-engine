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
  if(!c||typeof c!=='object'||Array.isArray(c))return null;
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

// Joint constraints are intersections of actual whole-candidate products. A
// reference Day Stem remains fixed across every condition for that person.
// For up to six conditions the subset table also identifies minimal conflicts.
const validMask=m=>Array.isArray(m)&&m.length===2&&Array.from(m).every(n=>Number.isInteger(n)&&n>=0&&n<=0xffffffff);
function validPreparedRoleIndex(index){
 return index?.status==='prepared-relationship-named-role-candidates'&&persons.every(p=>{
  const d=index.people?.[p];return d&&Array.isArray(d.charts)&&d.charts.length&&d.charts.length<=64&&validMask(d.allMask)&&nonempty(d.allMask)&&d.dayMasks&&d.witnessMasks&&Object.entries(d.dayMasks).every(([day,mask])=>!!(dayPillarReferenceFor(day,'Ja')??dayPillarReferenceFor(day,'Chuk'))&&validMask(mask))&&Object.values(d.witnessMasks).every(validMask);
 });
}
const productCount=m=>m.reduce((n,x)=>{let v=x>>>0;while(v){v=(v&(v-1))>>>0;n++;}return n;},0);
function addConditionToProducts(previous,condition,products){
 const reference=condition.reference,out=new Map();
 for(const a of previous)for(const b of products){
  if(a.referenceDays[reference]&&a.referenceDays[reference]!==b.referenceDay)continue;
  const am=intersectRolePairMasks(a.a,b.a),bm=intersectRolePairMasks(a.b,b.b);
  if(!nonempty(am)||!nonempty(bm))continue;
  const referenceDays={...a.referenceDays,[reference]:b.referenceDay};
  const key=JSON.stringify([referenceDays.a??null,referenceDays.b??null,am,bm]);
  if(!out.has(key))out.set(key,{referenceDays,a:am,b:bm});
 }
 return [...out.values()];
}
export function queryRelationshipNamedRoleConjunction(index,conditions){
 if(!validPreparedRoleIndex(index))return withheld('invalid-prepared-domain');
 if(!Array.isArray(conditions)||conditions.length<2||conditions.length>6)return withheld('invalid-condition-domain');
 const rows=Array.from(conditions,c=>factors(index,c));
 if(rows.some(x=>!x))return withheld('invalid-exact-role-query');
 const n=rows.length,all=(1<<n)-1,table=new Map([[0,[{referenceDays:{},a:index.people.a.allMask,b:index.people.b.allMask}]]]);
 for(let mask=1;mask<=all;mask++){
  const bit=mask&-mask,i=31-Math.clz32(bit);table.set(mask,addConditionToProducts(table.get(mask^bit),conditions[i],rows[i]));
 }
 const asIndices=mask=>conditions.flatMap((_,i)=>mask&(1<<i)?[i]:[]);
 const minimalConflicts=[];for(let mask=1;mask<=all;mask++){
  if(table.get(mask).length)continue;
  const members=asIndices(mask);if(members.every(i=>table.get(mask^(1<<i)).length))minimalConflicts.push(members);
 }
 const joint=table.get(all),individuallyObserved=rows.map(x=>x.length>0),pairs=[];
 for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)pairs.push({first:i,second:j,possible:table.get((1<<i)|(1<<j)).length>0});
 // Distinct reference-Day partitions are disjoint, so product counts here
 // count actual distinct sign pairs, never birth-time likelihoods.
 const distinctJointPairs=joint.reduce((sum,p)=>sum+productCount(p.a)*productCount(p.b),0);
 return {status:!individuallyObserved.every(Boolean)?'one-or-more-conditions-not-observed':joint.length?'jointly-observed-on-same-chart-pair':'separate-chart-pairs-only',
  conditionCount:n,individuallyObserved,pairs,allPairsPossible:pairs.every(x=>x.possible),minimalConflicts,jointProducts:joint,distinctJointPairs,
  unknownBirthTimeSelected:false,countsAreProbabilities:false,temperatureAltered:false};
}

// The advanced interface offers actual cross-chart source/target endpoints,
// not independent stems assembled into a fictitious whole chart.
export function relationshipNamedRoleConditionOptions(index,{reference,mechanism,from=null}={}){
 if(!validPreparedRoleIndex(index)||!persons.includes(reference))return withheld('invalid-prepared-domain');
 const spec=specs.find(s=>s[0]===mechanism);if(!spec)return withheld('invalid-exact-role-query');
 const source=from===null?null:endpoint(from);if(from!==null&&!source)return withheld('invalid-exact-role-query');
 const available=persons.flatMap(person=>Object.keys(index.people[person].witnessMasks).flatMap(key=>{
  let row;try{row=JSON.parse(key);}catch{return [];}
  if(!Array.isArray(row)||row.length!==3)return [];
  const [id,stem,branch]=row,q={id:person+'/'+id,stem,branch},e=endpoint(q);return e&&!(person===reference&&id==='day/stem')?[{q,e}]:[];
 }));
 const sources=new Map(),targets=new Map();
 const eligible=(day,row,roles)=>{const w=row.e;if(!roles.includes(tenGodFor(day,w.stem).id))return false;const m=index.people[w.person].witnessMasks[w.key];return nonempty(w.person===reference?intersectRolePairMasks(m,index.people[reference].dayMasks[day]):m);};
 for(const day of Object.keys(index.people[reference].dayMasks)){
  const left=available.filter(row=>eligible(day,row,spec[1])),right=available.filter(row=>eligible(day,row,spec[2]));
  for(const x of left){const others=right.filter(y=>x.e.person!==y.e.person);if(!others.length)continue;sources.set(JSON.stringify(x.q),x.q);
   if(source&&source.person===x.e.person&&source.key===x.e.key)for(const y of others)targets.set(JSON.stringify(y.q),y.q);}
 }
 return {status:'compared',reference,mechanism,sources:[...sources.values()],targets:[...targets.values()],countsAreProbabilities:false};
}
