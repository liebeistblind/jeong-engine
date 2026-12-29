import test from 'node:test';import assert from 'node:assert/strict';
import {patternCoexistenceFromPillars as raw,preparePatternCoexistence as prepare} from './pattern-coexistence.mjs';
import {dayPillarReferenceFor as p} from './index.mjs';
import {preparePatternPaths} from './natal-pattern-path-evidence.mjs';
const stems='Gap Eul Byeong Jeong Mu Gi Gyeong Sin Im Gye'.split(' '),branches='Ja Chuk In Myo Jin Sa O Mi Sin Yu Sul Hae'.split(' '),slots=['carryover','intermediate','principal'];
const hidden=[[8,null,9],[9,7,5],[4,2,0],[0,null,1],[1,9,4],[4,6,2],[2,5,3],[3,1,5],[4,8,6],[6,null,7],[7,3,4],[4,0,8]];
const phase=i=>Math.floor(i/2),pp=(s,b)=>p(stems[s],branches[b]),positions=['year','month','hour'];
const getCandidate=(c,s)=>c.candidates.find(x=>x.stem===stems[s]);
test('finite independent exact exposure graph and narrow primary hypothesis preserve all observed candidates',()=>{
 let checked=0,pairs=0,primary=0,withheld=0,control=0,generation=0;
 for(let day=0;day<10;day++)for(let month=0;month<12;month++)for(let year=0;year<10;year++)for(let hour=0;hour<10;hour++){
  const chart={day:pp(day,day%2),month:pp((month+year*2)%10,month),year:pp(year,(month*2+year%2)%12),hour:pp(hour,(month*4+hour%2)%12)};
  const r=raw(chart);assert.equal(r.status,'checked-pattern-candidate-coexistence');assert.equal(r.actualPattern,'not-established');
  const cs=hidden[month].map((s,i)=>({s,i})).filter(({s,i})=>s!==null&&phase(s)!==phase(day)&&!(i===0&&s===4&&(month===2||month===8))&&positions.some(pos=>chart[pos].stem===stems[s]));
  assert.equal(r.candidates.length,cs.length);assert.equal(r.pairs.length,Math.max(0,cs.length*(cs.length-1)/2));assert.deepEqual(new Set(r.proposal.retained),new Set(r.candidates.map(c=>c.category)));
  for(let i=0;i<cs.length;i++)for(const b of cs.slice(i+1)){
   const a=cs[i],x=getCandidate(r,a.s),y=getCandidate(r,b.s),d=(phase(b.s)+5-phase(a.s))%5;
   const from=d>=3?y:x,to=d>=3?x:y,rule=d===0?'same-phase':d===1||d===4?'generation':'control',e=r.pairs.find(k=>k.from===from.category&&k.to===to.category);
   assert.equal(e.relation,rule);const expected=from.exactVisible.map(k=>[k+'/stem/visible',to.targetId]);
   if(rule==='same-phase')expected.push(...to.exactVisible.map(k=>[k+'/stem/visible',from.targetId]));
   assert.deepEqual(new Set(e.evidence.map(x=>x.join('|'))),new Set(expected.map(x=>x.join('|'))));
   control+=rule==='control';generation+=rule==='generation';pairs++;
  }
  const principal=cs.find(x=>x.i===2),others=cs.filter(x=>x!==principal),isPrimary=!!principal&&others.length>0&&others.every(x=>(phase(x.s)+5-phase(principal.s))%5===1)&&!r.pairs.some(x=>x.relation==='control');
  assert.equal(r.proposal.state==='proposed-primary-and-secondary',isPrimary);
  if(isPrimary){primary++;assert.equal(r.proposal.primary,getCandidate(r,principal.s).category);assert.equal(r.proposal.secondary.length,others.length);}
  else{assert.equal(r.proposal.primary,null);assert.equal(r.proposal.secondary.length,0);withheld+=cs.length>1;}
  checked++;
 }
 assert.equal(checked,12000);assert.ok(primary&&withheld&&control&&generation);console.log({checked,pairs,primary,withheld,control,generation});
});
test('specific added exposure retains officer and supports a narrowly scoped proposed primary, not a final rule',()=>{
 const old={year:p('Im','Ja'),month:p('Byeong','In'),day:p('Sin','Yu'),hour:p('Gi','Chuk')},next={...old,year:p('Gap','Ja')};
 const a=raw(old),b=raw(next);assert.deepEqual(a.proposal.retained,['direct-officer']);assert.equal(a.proposal.primary,null);assert.deepEqual(new Set(b.proposal.retained),new Set(['direct-officer','direct-wealth']));assert.equal(b.proposal.primary,'direct-wealth');assert.deepEqual(b.proposal.secondary,['direct-officer']);assert.equal(b.historicalSelectionVerified,false);assert.equal(b.actualUsefulGod,'not-established');
 const input={zone:'Asia/Seoul',dayRule:'midnight',birthDate:'1994-02-14',birthTime:'10:10'},model=prepare(input),ref=preparePatternPaths(input).overview();
 const view=model.overview();assert.equal(view.rows[0].signature,'Gap Sul|Byeong In|Sin Mi|Gye Sa');assert.equal(view.rows[0].proposal.primary,'direct-wealth');
 for(const profile of view.profiles){const r=model.atProfile(profile).rows[0];assert.deepEqual(r.proposal,view.rows[0].proposal);assert.deepEqual(r.roles.map(x=>x.axisStates),ref.rows[0].cells.find(x=>x.profile===profile).candidates.map(x=>x.axisStates));}
 console.log({actualSyntheticChart:view.rows[0].signature,proposal:view.rows[0].proposal,profiles:view.profiles.length});
});
test('retained birth candidates and explicit profiles preserve opposing axis evidence separately from relative structure',()=>{
 let inputs=0,charts=0,profiles=0,proposalRows=0,conflictRows=0,changedAxis=0;
 const base={zone:'Asia/Seoul',dayRule:'midnight'},births=[];
 for(let m=1;m<=12;m++)for(const birthTime of ['','00:10','08:10','16:10'])births.push({...base,birthDate:'1994-'+String(m).padStart(2,'0')+'-18',birthTime});
 births.push({...base,birthDate:'1994-02-14',birthTime:'10:10'},{...base,birthDate:'1994-04-05',birthTime:'09:31'});
 for(const b of births){const m=prepare(b),view=m.overview(),ref=preparePatternPaths(b).overview();inputs++;assert.equal(view.rows.length,ref.rows.length);
  for(const r of view.rows){charts++;const source=ref.rows.find(x=>x.signature===r.signature);assert.deepEqual(r.candidates.map(x=>x.category),source.candidates.map(x=>x.category));proposalRows+=r.proposal.state==='proposed-primary-and-secondary';
   const states=[];for(const profile of view.profiles){const out=m.atProfile(profile).rows.find(x=>x.signature===r.signature);assert.deepEqual(out.proposal,r.proposal);assert.deepEqual(out.roles.map(x=>x.axisStates),source.cells.find(x=>x.profile===profile).candidates.map(q=>q.axisStates));assert.equal(m.atProfile(profile).ranking,null);conflictRows+=out.roles.some(q=>q.supporting.length&&q.opposing.length);states.push(JSON.stringify(out.roles.map(q=>q.axisStates)));profiles++;}
   changedAxis+=new Set(states).size>1;
  }
 }
 assert.ok(proposalRows&&conflictRows&&changedAxis);console.log({inputs,charts,profiles,proposalRows,conflictRows,changedAxis});
});
