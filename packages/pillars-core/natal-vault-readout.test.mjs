import test from 'node:test';import assert from 'node:assert/strict';
import {chart,natalClockCoverageFor} from './index.mjs';
import {prepareNatalVaultEvidence as prepare} from './natal-vault-candidate-domain.mjs';
const pos=['year','month','day','hour'],vault=new Set(['Jin','Sul','Chuk','Mi']),sig=p=>pos.map(k=>p[k].pillar).join('|');
const hidden={Ja:['Im',null,'Gye'],Chuk:['Gye','Sin','Gi'],In:['Mu','Byeong','Gap'],Myo:['Gap',null,'Eul'],Jin:['Eul','Gye','Mu'],Sa:['Mu','Gyeong','Byeong'],O:['Byeong','Gi','Jeong'],Mi:['Jeong','Eul','Gi'],Sin:['Mu','Im','Gyeong'],Yu:['Gyeong',null,'Sin'],Sul:['Sin','Jeong','Mu'],Hae:['Mu','Gap','Im']},roles=['carryover','intermediate','principal'];
test('default physical vault selection and readout IDs retain the actual stem evidence',()=>{
 let checks=0,stored=0,witnesses=0;
 for(const birthDate of ['1994-03-18','1994-04-05','1984-11-18','2000-01-01','1988-07-01','1980-01-18'])for(const birthTime of ['','10:10']){
  const birth={birthDate,birthTime,zone:'Asia/Seoul',dayRule:'late-rat'},p=prepare(birth);assert.equal(p.status,'prepared-vault-evidence');
  const roster=birthTime?[chart(birth).pillars]:natalClockCoverageFor(birth).charts,map=new Map(roster.map(x=>[sig(x),x]));
  for(const position of pos){const r=p.query([{position,kind:'vault-present'}]);for(const row of r.rows){checks++;const pillars=map.get(row.signature);assert.equal(row.joint,vault.has(pillars[position].branch));if(!row.joint)continue;stored++;const e=row.evidence[0];for(const [id,w] of Object.entries(e.rootWitnesses)){witnesses++;const [p,a,role]=id.split('/');assert.equal(w.position,p);assert.equal(w.axis,a);assert.equal(w.stem,a==='stem'?pillars[p].stem:hidden[pillars[p].branch][roles.indexOf(role)]);}
   for(const s of e.stored){assert.equal(e.rootWitnesses[s.id].stem,s.stem);}
   for(const s of e.visibility)for(const id of [...s.visibleExact,...s.visibleSamePhase])assert.ok(e.rootWitnesses[id]);
  }}
 }
 assert.ok(checks&&stored&&witnesses);console.log(JSON.stringify({checks,stored,witnesses}));
});
