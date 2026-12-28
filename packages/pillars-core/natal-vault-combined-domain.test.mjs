import test from 'node:test';import assert from 'node:assert/strict';
import {prepareNatalVaultEvidence as prepare} from './natal-vault-candidate-domain.mjs';
import {chart,natalClockCoverageFor} from './index.mjs';
import {natalVaultContactContrast as contrast} from './natal-vault-contact-contrast.mjs';
const pos=['year','month','day','hour'],sig=p=>pos.map(k=>p[k].pillar).join('|');
test('combined vault conditions keep individual target contrasts on the same chart, never add them together',()=>{
 const base={birthTime:'',zone:'Asia/Seoul',dayRule:'late-rat'};
 let cases=0,matched=0,withContrast=0,duplicate=0,nonJoint=0;
 for(const birthDate of ['1994-03-18','1994-04-05','1984-11-18','2000-01-01','1988-07-01']){
  const b={...base,birthDate},p=prepare(b),coverage=natalClockCoverageFor(b),map=new Map(coverage.charts.map(c=>[sig(c),contrast(c)]));
  const qs=pos.flatMap(position=>['any-contact','clash','punishment','full-group','exclusive-exact-root'].map(kind=>({position,kind})));
  for(let i=0;i<qs.length;i++)for(let j=i+1;j<qs.length;j++){
   const q=[qs[i],qs[j]],r=p.query(q);
   for(const row of r.rows){cases++;const possible=map.get(row.signature);if(!row.joint){nonJoint++;assert.deepEqual(row.jointSinglePositionContrasts,[]);continue;}
    const set=[...new Set(q.map(x=>x.position))],expected=set.flatMap(k=>{const c=possible.candidates.find(x=>x.position===k);return c?.structural?[{id:c.id,structural:c.structural,visibility:c.visibility,rootAlternatives:c.rootAlternatives}]:[];});
    assert.deepEqual(row.jointSinglePositionContrasts,expected);assert.equal(row.jointContrastScope,'individual-target-hypotheses-not-combined-effects');matched++;if(expected.length)withContrast++;if(set.length<q.length&&expected.length)duplicate++;
   }
  }
 }
 assert.ok(cases>10000&&matched&&withContrast&&duplicate&&nonJoint);console.log(JSON.stringify({cases,matched,withContrast,duplicate,nonJoint}));
});
