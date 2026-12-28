import test from 'node:test';import assert from 'node:assert/strict';
import {prepareNatalContactClimateStrength as prepare} from './natal-contact-climate-strength.mjs';
import {chart,hiddenStemsFor,natalClockCoverageFor,natalClimateVectorFor} from './index.mjs';
import {natalInteractionsForChart} from './natal-interactions.mjs';
import {climateSignMembership} from './natal-climate-observation.mjs';
const positions=['year','month','day','hour'],pairs=positions.flatMap((a,i)=>positions.slice(i+1).map(b=>[a,b])),rules={'stem-combination':'stem','stem-clash':'stem','six-clash':'branch'},phases=['Wood','Fire','Earth','Metal','Water'];
const models=[
 ['ordered-roots-base',{principal:3,intermediate:2,carryover:1},[210,140,35]],
 ['principal-emphasis',{principal:4,intermediate:2,carryover:1},[210,105,28]],
 ['compact-middle-and-early',{principal:3,intermediate:1,carryover:1},[210,168,42]]];
const sign=(a,b)=>a===b||phases[(phases.indexOf(b)+1)%5]===a?1:-1;
function oracle(p,axis,omitted,m){
 const [id,weights,v]=m,roster=positions.flatMap(k=>hiddenStemsFor(p[k].branch).map(h=>({...h,position:k}))),kept=roster.filter(h=>axis!=='branch'||!omitted.includes(h.position));let branch=0,visible=0;
 for(const k of positions){if(axis==='branch'&&omitted.includes(k))continue;const hs=roster.filter(x=>x.position===k),den=hs.reduce((n,h)=>n+weights[h.role],0);for(const h of hs)branch+=sign(p.day.stemElement,h.element)*weights[h.role]*420/den;}
 for(const k of ['year','month','hour']){if(axis==='stem'&&omitted.includes(k))continue;const x=p[k],tier=kept.some(h=>h.stem===x.stem)?0:kept.some(h=>h.element===x.stemElement)?1:2;visible+=sign(p.day.stemElement,x.stemElement)*v[tier];}
 return {id,branch,visible,n:branch+visible};
}
function vectorOracle(p,before,axis,omitted){let T=before.T,M=before.M;const s={warm:1,cold:-1,moist:1,dry:-1};for(const k of omitted){const m=climateSignMembership(axis,p[k][axis]);T-=s[m.thermal]??0;M-=s[m.moisture]??0;}return {T,M,distance:Math.abs(T)+Math.abs(M)};}
function contact(p,rule,participants){const axis=rules[rule];return natalInteractionsForChart(p).events.some(e=>e.id===rule&&e.kind===axis&&e.participants.length===2&&e.participants.every(x=>participants.includes(x.position)&&x.sign===p[x.position][axis]));}
test('each detected contact and the same physical omission has independent climate / three-weight structural oracle parity',()=>{
 let charts=0,queries=0,checked=0,absent=0,rootChanges=0,discordant=0,grades=0;
 const audit=(p,c,vector)=>{
  for(const [rule,axis] of Object.entries(rules))for(const participants of pairs)for(const omitted of [[participants[0]],[participants[1]],participants]){
   if(axis==='stem'&&omitted.includes('day'))continue;
   const row=c.query({rule,participants,omitted}).rows[0];queries++;
   if(!contact(p,rule,participants)){assert.equal(row.state,'not-detected');absent++;continue;}
   assert.equal(row.state,'checked-counterfactual');assert.deepEqual(row.participantIds,participants.map(k=>k+'/'+axis));assert.deepEqual(row.omittedIds,omitted.map(k=>k+'/'+axis));assert.equal(row.seasonRemainsFixed,true);assert.equal(row.dayStemRemainsFixed,true);assert.equal(row.actualContactEfficacy,'not-established');
   const v=vectorOracle(p,vector,axis,omitted);assert.deepEqual({T:row.climate.after.T,M:row.climate.after.M,distance:row.climate.after.distance},v);assert.equal(row.climate.delta.distance,v.distance-vector.distance);
   assert.equal(row.strength.profiles.length,3);for(const [i,x] of row.strength.profiles.entries()){const a=oracle(p,axis,[],models[i]),b=oracle(p,axis,omitted,models[i]);assert.equal(x.profile,a.id);assert.equal(x.before.numerator,a.n);assert.equal(x.after.numerator,b.n);assert.equal(x.deltaNumerator,b.n-a.n);assert.equal(x.after.branchNumerator,b.branch);assert.equal(x.after.visibleNumerator,b.visible);if(x.gradeChanged)grades++;if(x.rootChanges.length)rootChanges++;if((v.distance-vector.distance)*x.deltaNumerator<0)discordant++;}
   checked++;
  }
 };
 for(const y of [1988,1994,2003,2024])for(const m of [1,3,5,7,9,11])for(const birthTime of ['02:10','10:10','18:10']){
  const birthDate=y+'-'+String(m).padStart(2,'0')+'-18',inp={birthDate,birthTime,zone:'Asia/Seoul'},r=chart(inp),c=prepare(inp),v=natalClimateVectorFor(r);
  assert.equal(c.status,'prepared-natal-contact-climate-strength');assert.equal(c.candidateCount,1);assert.ok(v.result);audit(r.pillars,c,v.result);charts++;
 }
 const inp={birthDate:'1994-04-05',zone:'Asia/Seoul',dayRule:'late-rat'},unknown=prepare(inp),coverage=natalClockCoverageFor(inp,{hourWindows:true});
 assert.equal(unknown.candidateCount,coverage.charts.length);assert.ok(unknown.candidateCount>1);
 let unknownRows=0;
 for(const rule of Object.keys(rules))for(const participants of pairs){const omitted=[participants.find(x=>rules[rule]==='branch'||x!=='day')],q=unknown.query({rule,participants,omitted});assert.equal(q.rows.length,coverage.charts.length);assert.equal(Object.values(q.summary).reduce((a,b)=>a+b,0),q.rows.length);
  for(const [i,row] of q.rows.entries()){const p=coverage.charts[i];assert.equal(row.state,contact(p,rule,participants)?'checked-counterfactual':'not-detected');unknownRows++;if(row.state==='checked-counterfactual')for(const [j,z] of row.strength.profiles.entries())assert.equal(z.after.numerator,oracle(p,rules[rule],omitted,models[j]).n);}}
 assert.equal(unknown.query({rule:'stem-clash',participants:['day','hour'],omitted:['day']}).status,'withheld');assert.equal(unknown.query({rule:'six-clash',participants:['day','hour'],omitted:['year']}).status,'withheld');
 const boundary=prepare({...inp,birthTime:'09:31'});assert.equal(boundary.query({rule:'six-clash',participants:['day','hour'],omitted:['day']}).rows[0].state,'unresolved');
 assert.ok(charts===72&&checked>0&&absent>0&&rootChanges>0&&grades>0&&discordant>0&&unknownRows>0);
 console.log({charts,queries,checked,absent,rootChanges,gradeChanges:grades,oppositeModelDirections:discordant,unknownRows});
});
