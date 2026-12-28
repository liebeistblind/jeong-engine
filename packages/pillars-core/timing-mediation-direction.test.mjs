import test from 'node:test';import assert from 'node:assert/strict';
import {prepareTimingMediationDirection as prepare} from './timing-mediation-direction.mjs';
import {prepareTimingDirectionMatrix as direction} from './timing-direction-matrix.mjs';
import {chart,natalClockCoverageFor,hiddenStemsFor} from './index.mjs';
const phases=['Wood','Fire','Earth','Metal','Water'],stems='Gap Eul Byeong Jeong Mu Gi Gyeong Sin Im Gye'.split(' '),phase=s=>phases[Math.floor(stems.indexOf(s)/2)],pos=['year','month','day','hour'],levels=['daeun','seun','wolun','ilun'],slots=['visible','carryover','intermediate','principal'],axes=['thermal','moisture','structure'],birth=(birthDate,birthTime='')=>({birthDate,birthTime,zone:'Asia/Seoul',dayRule:'late-rat'}),obs=(date)=>({date,time:'12:00',zone:'Asia/Seoul'}),opt={direction:'forward'},sig=c=>pos.map(k=>c[k].pillar).join('|');
function physical(c,scope){return pos.flatMap(p=>[{id:p+'/stem',p,scope:'visible',phase:phase(c[p].stem)},...hiddenStemsFor(c[p].branch).map(h=>({id:p+'/hidden/'+h.role,p,scope:'hidden',phase:phase(h.stem)}))]).filter(x=>scope==='all'||x.scope===scope);}
test('actual incoming mediator is a physical stem, and natal endpoint pairs/axes must share one cell',()=>{
 let cases=0,cells=0,positives=0,withheld=0,absent=0,different=0,noPair=0;
 for(const [b,o] of [[birth('1994-03-18'),obs('2025-07-06')],[birth('1980-01-18','10:10'),obs('2025-07-06')],[birth('2024-07-05','10:10'),obs('2024-07-06')]]){
  const m=prepare(b,o,opt),d=direction(b,o,opt),cs=b.birthTime?[chart(b).pillars]:natalClockCoverageFor(b).charts;assert.equal(m.status,'prepared-timing-mediation-direction');
  for(const [i,from] of phases.entries())for(const level of levels)for(const slot of slots)for(const axis of axes){
   const q={from,to:phases[(i+2)%5],level,slot,axis,natalScope:axis==='thermal'?'visible':'all',distinctNatalPillars:axis!=='moisture'},r=m.query([q]),source=d.query([{level,slot,axis}]);
   assert.equal(r.cellCount,source.cellCount);
   for(const [j,row] of r.rows.entries()){
    const x=source.rows[j],c=cs.find(c=>sig(c)===x.signature),w=physical(c,q.natalScope),pairs=w.filter(a=>a.phase===from).flatMap(a=>w.filter(b=>b.phase===q.to&&(!q.distinctNatalPillars||a.p!==b.p)).map(b=>[a.id,b.id])),e=x.evidence[0],bridge=row.conditions[0].bridge;
    assert.deepEqual(bridge.pairs,pairs);assert.equal(bridge.source.stem,e.stem);assert.equal(bridge.source.coverage,e.coverage);
    const middle=phases[(i+1)%5],state=!pairs.length?'no-natal-restraining-pair':e.coverage==='withheld'?'incoming-unresolved':['inactive','checked-absent'].includes(e.coverage)?'incoming-absent':phase(e.stem)!==middle?'different-incoming-phase':'incoming-bridge-witnessed';
    assert.equal(bridge.state,state);assert.deepEqual(bridge.triples,state==='incoming-bridge-witnessed'?pairs.map(([a,b])=>[a,level+'/'+slot,b]):[]);
    const expected=['no-natal-restraining-pair','incoming-absent','different-incoming-phase'].includes(state)||['opposes','neutral','inactive','checked-absent'].includes(e.state)?'excluded':state==='incoming-bridge-witnessed'&&e.state==='supports'?'supported':'unresolved';assert.equal(row.status,expected);
    if(expected==='supported')positives++;if(state==='incoming-unresolved')withheld++;if(state==='incoming-absent')absent++;if(state==='different-incoming-phase')different++;if(state==='no-natal-restraining-pair')noPair++;cells++;
   }cases++;
  }
 }
 console.log({cases,cells,positives,withheld,absent,different,noPair});assert.ok(cases&&positives&&withheld&&absent&&different&&noPair);
});
