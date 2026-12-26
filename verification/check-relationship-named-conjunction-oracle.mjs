import assert from 'node:assert/strict';
import {natalClockCoverageFor,hiddenStemsFor} from '../packages/pillars-core/index.mjs';
import {analyzeRelationship} from '../packages/pillars-core/relationship-analysis.mjs';
import {rootExposureFromBasics} from '../packages/pillars-core/natal-root-exposure.mjs';
import {prepareRelationshipNamedRoleCandidates,queryRelationshipNamedRoleConjunction} from '../packages/pillars-core/relationship-named-role-routes.mjs';
const positions=['year','month','day','hour'],people=['a','b'],stems=['Gap','Eul','Byeong','Jeong','Mu','Gi','Gyeong','Sin','Im','Gye'];
const specs=[['eating-god-controls-seven-killings',[2],[6]],['hurting-officer-controls-seven-killings',[3],[6]],['hurting-officer-resource',[8,9],[3]],['direct-officer-resource',[7],[8,9]],['seven-killings-resource',[6],[8,9]],['eating-god-generates-wealth',[2],[4,5]],['hurting-officer-generates-wealth',[3],[4,5]],['wealth-generates-authority',[4,5],[6,7]]];
const role=(d,s)=>2*((Math.floor(stems.indexOf(s)/2)-Math.floor(stems.indexOf(d)/2)+5)%5)+(stems.indexOf(s)%2!==stems.indexOf(d)%2?1:0);
const rootOf=c=>rootExposureFromBasics(positions.map(position=>{const p=c[position];return {position,stem:{stem:p.stem,element:p.stemElement,polarity:p.stemPolarity},branch:{branch:p.branch,element:p.branchElement},hiddenStems:hiddenStemsFor(p.branch)};}),{hiddenStemsFor}).witnesses;
const has=(m,i)=>!!(m[i<32?0:1]&(2**(i%32)>>>0));
const stats={domains:0,candidates:0,chartPairs:0,queries:0,subsets:0,pairMembershipChecks:0,allIndividualButNotJoint:0,pairwiseButNotAll:0,joint:0,examples:[]};let seed=0x5591;const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n;};
for(const [aDate,bDate,rule] of [['1994-01-01','1994-01-07','late-rat'],['1994-03-18','1994-03-24','midnight'],['2000-08-11','1997-07-07','late-rat'],['1988-07-01','1992-10-10','midnight'],['1990-02-04','1993-03-31','late-rat'],['1989-11-03','2004-12-11','midnight']]){
 const birth=birthDate=>({birthDate,birthTime:'',zone:'Asia/Seoul',dayRule:rule}),a=birth(aDate),b=birth(bDate),real={a:natalClockCoverageFor(a).charts,b:natalClockCoverageFor(b).charts},idx=prepareRelationshipNamedRoleCandidates(analyzeRelationship(a,b).rootExposure,real),roots={a:real.a.map(rootOf),b:real.b.map(rootOf)};
 assert.equal(idx.status,'prepared-relationship-named-role-candidates');const count=roots.a.length*roots.b.length;stats.domains++;stats.candidates+=roots.a.length+roots.b.length;stats.chartPairs+=count;
 const pool=new Map();for(let k=0;k<Math.max(roots.a.length,roots.b.length);k++){
  const pair={a:roots.a[k%roots.a.length],b:roots.b[(k*7+3)%roots.b.length]};
  for(const reference of people){const d=pair[reference]['day/stem'].stem,roster=people.flatMap(p=>Object.entries(pair[p]).filter(([id,w])=>w.stem&&!(p===reference&&id==='day/stem')).map(([id,w])=>({id:p+'/'+id,stem:w.stem,branch:w.branch??null,person:p,role:role(d,w.stem)})));
   for(const [mechanism,fr,to] of specs){const source=roster.filter(w=>fr.includes(w.role)),target=roster.filter(w=>to.includes(w.role));for(const p of source.flatMap(x=>target.filter(z=>z.person!==x.person).map(z=>[x,z])).slice(0,8)){const [x,z]=p,q={reference,mechanism,from:{id:x.id,stem:x.stem,branch:x.branch},to:{id:z.id,stem:z.stem,branch:z.branch}};pool.set(JSON.stringify(q),q);}}
  }
 }
 const direct=(i,j,q)=>{const pair={a:roots.a[i],b:roots.b[j]},d=pair[q.reference]['day/stem'].stem,s=specs.find(x=>x[0]===q.mechanism);const at=w=>{const [p,...parts]=w.id.split('/'),x=pair[p][parts.join('/')];return x&&x.stem===w.stem&&(x.branch??null)===w.branch?role(d,x.stem):null;};return s[1].includes(at(q.from))&&s[2].includes(at(q.to));};
 const distinct=new Map();for(const q of pool.values()){let mask=0n;for(let i=0;i<roots.a.length;i++)for(let j=0;j<roots.b.length;j++)if(direct(i,j,q))mask|=1n<<BigInt(i*roots.b.length+j);if(mask&&!distinct.has(mask))distinct.set(mask,{q,mask});}
 const rows=[...distinct.values()];assert.ok(rows.length>1);
 function check(selected){const n=selected.length,all=(1<<n)-1,table=[(1n<<BigInt(count))-1n];for(let m=1;m<=all;m++){const bit=m&-m,i=31-Math.clz32(bit);table[m]=table[m^bit]&selected[i].mask;stats.subsets++;}
  const expectedConflicts=[];for(let m=1;m<=all;m++)if(!table[m]){const members=selected.flatMap((_,i)=>m&(1<<i)?[i]:[]);if(members.every(i=>table[m^(1<<i)]!==0n))expectedConflicts.push(members);}
  const actual=queryRelationshipNamedRoleConjunction(idx,selected.map(x=>x.q));assert.deepEqual(actual.minimalConflicts,expectedConflicts);
  const expectedPairs=[];for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)expectedPairs.push({first:i,second:j,possible:table[(1<<i)|(1<<j)]!==0n});assert.deepEqual(actual.pairs,expectedPairs);
  let total=0;for(let i=0;i<roots.a.length;i++)for(let j=0;j<roots.b.length;j++){const expected=Boolean(table[all]&(1n<<BigInt(i*roots.b.length+j))),got=actual.jointProducts.some(p=>has(p.a,i)&&has(p.b,j));assert.equal(got,expected);total+=Number(expected);stats.pairMembershipChecks++;}assert.equal(actual.distinctJointPairs,total);stats.queries++;
  if(total)stats.joint++;else if(actual.individuallyObserved.every(Boolean)){stats.allIndividualButNotJoint++;if(actual.allPairsPossible){stats.pairwiseButNotAll++;if(stats.examples.length<3)stats.examples.push({aDate,bDate,rule,conditions:selected.map(x=>x.q),minimalConflicts:actual.minimalConflicts});}}
 }
 for(let k=0;k<200;k++){const n=2+rnd(5),selected=Array.from({length:n},()=>rows[rnd(rows.length)]);check(selected);}
 // Seek a genuinely pairwise compatible but jointly inconsistent triple; no
 // manufactured chart candidates. The search uses independently built masks.
 let found=false;for(let i=0;i<rows.length&&!found;i++)for(let j=i+1;j<rows.length&&!found;j++){const common=rows[i].mask&rows[j].mask;if(!common)continue;for(let k=j+1;k<rows.length;k++){if((rows[k].mask&rows[i].mask)&&(rows[k].mask&rows[j].mask)&&!(rows[k].mask&common)){check([rows[i],rows[j],rows[k]]);found=true;break;}}}
}
console.log(JSON.stringify(stats,null,2));
