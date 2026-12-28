import test from 'node:test';import assert from 'node:assert/strict';
import {prepareMultiAxisDirection as prepare} from './multi-axis-direction.mjs';
import {chart,natalClockCoverageFor} from './index.mjs';
const stems='Gap Eul Byeong Jeong Mu Gi Gyeong Sin Im Gye'.split(' '),axes=['thermal','moisture','structure','disease-remedy','mediation'],keys=['year','month','day','hour'],roles=['carryover','intermediate','principal'],weights=[1,2,3];
const roster={Ja:['Im',null,'Gye'],Chuk:['Gye','Sin','Gi'],In:['Mu','Byeong','Gap'],Myo:['Gap',null,'Eul'],Jin:['Eul','Gye','Mu'],Sa:['Mu','Gyeong','Byeong'],O:['Byeong','Gi','Jeong'],Mi:['Jeong','Eul','Gi'],Sin:['Mu','Im','Gyeong'],Yu:['Gyeong',null,'Sin'],Sul:['Sin','Jeong','Mu'],Hae:['Mu','Gap','Im']};
const phase=s=>Math.floor(stems.indexOf(s)/2),parity=s=>stems.indexOf(s)%2,relation=(d,s)=>(phase(s)-phase(d)+5)%5,supports=(d,s)=>[0,4].includes(relation(d,s)),role=(d,s)=>[['peer','rival'],['eating-god','hurting-officer'],['indirect-wealth','direct-wealth'],['seven-killings','direct-officer'],['indirect-resource','direct-resource']][relation(d,s)][parity(d)===parity(s)?0:1];
const tStem={Gap:1,Eul:1,Byeong:1,Jeong:1,Mu:1,Gi:-1,Gyeong:-1,Sin:-1,Im:-1,Gye:-1},mStem={Byeong:-1,Jeong:-1,Mu:-1,Gi:1,Im:1,Gye:1},tBranch={Ja:-1,Chuk:-1,In:1,Myo:1,Sa:1,O:1,Mi:1,Sin:-1,Yu:-1,Hae:-1},mBranch={Ja:1,Chuk:1,Jin:1,Sa:-1,O:-1,Mi:-1,Sul:-1,Hae:1};
const sig=p=>keys.map(k=>p[k].pillar).join('|'),base={zone:'Asia/Seoul',dayRule:'late-rat'},birth=(birthDate,birthTime='')=>({...base,birthDate,birthTime});
function oracle(p){
 const d=p.day.stem,h=keys.flatMap(k=>roster[p[k].branch].flatMap((stem,i)=>stem?[{stem,weight:weights[i],id:k+'/hidden/'+roles[i],role:roles[i],branch:p[k].branch}]:[]));
 const T=keys.reduce((v,k)=>v+tStem[p[k].stem]+(tBranch[p[k].branch]??0),0)+2*(tBranch[p.month.branch]??0),M=keys.reduce((v,k)=>v+(mStem[p[k].stem]??0)+(mBranch[p[k].branch]??0),0)+2*(mBranch[p.month.branch]??0);
 const n=keys.reduce((v,k)=>{const rows=roster[p[k].branch].map((stem,i)=>({stem,weight:weights[i]})).filter(x=>x.stem),sum=rows.reduce((n,x)=>n+x.weight,0);return v+rows.reduce((n,x)=>n+(supports(d,x.stem)?1:-1)*60*x.weight/sum,0);},0)+keys.filter(k=>k!=='day').reduce((v,k)=>{const s=p[k].stem,w=h.some(x=>x.stem===s)?30:h.some(x=>phase(x.stem)===phase(s))?20:5;return v+(supports(d,s)?1:-1)*w;},0);
 const side=(a,delta)=>Math.abs(a+delta)<Math.abs(a)?'supports':Math.abs(a+delta)>Math.abs(a)?'opposes':'neutral';
 return {signature:sig(p),T,M,n,stems:stems.map(s=>({stem:s,states:[side(T,tStem[s]),side(M,mStem[s]??0),Math.abs(n)<66?'not-directional':(n<0)===supports(d,s)?'supports':'opposes','withheld','withheld'],role:role(d,s),hidden:h.filter(x=>x.stem===s).map(({id,role,branch})=>({id,role,branch})),visible:keys.filter(k=>p[k].stem===s).map(k=>({id:k+'/stem',dayReference:k==='day'}))}))};
}
const outcome=states=>states.includes('opposes')?'opposed':states.every(s=>s==='supports')?'joint-support':states.some(s=>['withheld','not-directional'].includes(s))?'unresolved':'not-joint';
test('climate and structural directional states share one actual natal candidate, never produce a useful-element rank',()=>{
 let checked=0,queries=0,conflicts=0,nonDirectional=0,separateNotJoint=0;
 for(const b of [birth('1994-03-18'),birth('1998-03-18'),birth('1980-01-18','10:10'),birth('2024-11-03',''),birth('1994-12-18','10:10')]){
  const charts=b.birthTime?[chart(b).pillars]:natalClockCoverageFor(b).charts,want=charts.map(oracle),m=prepare(b),got=m.overview();
  assert.equal(m.status,'prepared-multi-axis-direction');assert.equal(got.candidateCount,charts.length);assert.equal(got.scoreOrRank,null);assert.equal(got.actualUsefulGod,'not-established');
  for(const [i,expected] of want.entries()){
   const row=got.rows[i];assert.equal(row.signature,expected.signature);
   for(const e of expected.stems){
    const v=row.stems.find(x=>x.stem===e.stem);assert.deepEqual(axes.map(a=>v.axes[a].state),e.states);assert.equal(v.axes.thermal.before,expected.T);assert.equal(v.axes.moisture.before,expected.M);assert.equal(v.axes.structure.numerator,expected.n);assert.equal(v.axes.structure.dayRole,e.role);
    assert.deepEqual(v.hidden,e.hidden);assert.deepEqual(v.visible,e.visible);assert.equal(v.conflict,e.states.includes('supports')&&e.states.includes('opposes'));if(v.conflict)conflicts++;if(v.axes.structure.state==='not-directional')nonDirectional++;checked++;
   }
  }
  for(const stem of stems)for(let mask=1;mask<32;mask++){
   const requirements=axes.filter((_,i)=>mask>>i&1),idx=axes.map((_,i)=>i).filter(i=>mask>>i&1),res=m.query({stem,requirements});
   const rowStates=want.map(w=>idx.map(i=>w.stems.find(e=>e.stem===stem).states[i])),states=rowStates.map(outcome);
   assert.deepEqual(res.rows.map(r=>r.states),rowStates);assert.deepEqual(res.rows.map(r=>r.status),states);
   assert.equal(res.joint,states.filter(x=>x==='joint-support').length);assert.equal(res.opposed,states.filter(x=>x==='opposed').length);assert.equal(res.unresolved,states.filter(x=>x==='unresolved').length);assert.equal(res.notJoint,states.filter(x=>x==='not-joint').length);
   assert.equal(res.candidateCount,res.joint+res.opposed+res.unresolved+res.notJoint);
   if(requirements.length>1&&res.individual.every(x=>x.byState.supports>0)&&res.joint===0)separateNotJoint++;
   queries++;
  }
 }
 assert.ok(checked>300&&queries>1000&&conflicts&&nonDirectional&&separateNotJoint>0);console.log({checked,queries,conflicts,nonDirectional,separateNotJoint});
});
test('withhold an unresolved recorded minute or unsupported axis and keep all outputs detached',()=>{
 assert.equal(prepare(birth('1994-04-05','09:31')).status,'withheld');
 const m=prepare(birth('1994-03-18')),q={stem:'Gap',requirements:['thermal','structure']},old=m.query(q);assert.equal(m.query({stem:'Gap',requirements:['thermal','thermal']}).status,'withheld');assert.equal(m.query({stem:'Gap',requirements:['fabricated']}).status,'withheld');const a=m.overview();a.rows[0].stems[0].axes.thermal.state='forged';assert.deepEqual(m.query(q),old);
 const notKnown=m.query({stem:'Gap',requirements:['disease-remedy']});assert.equal(notKnown.unresolved,notKnown.candidateCount);assert.equal(notKnown.joint,0);assert.equal(notKnown.opposed,0);
});
