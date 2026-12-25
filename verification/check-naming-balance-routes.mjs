import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {orderedRoleFlowStates,namingRoleFamily} from '../packages/pillars-core/naming-balance-routes.mjs';
const cwd=fileURLToPath(new URL('.',import.meta.url));
const oracle=spawnSync('lean',['--run','NamingBalanceRoutes.lean'],{cwd,encoding:'utf8'});if(oracle.error)throw oracle.error;assert.equal(oracle.status,0,oracle.stderr||oracle.stdout);
const phases=['Wood','Fire','Earth','Metal','Water'];
const options=[[],['Fire'],['Water'],['Metal'],['Fire','Metal']].map(xs=>xs.map(phase=>({phase,family:namingRoleFamily(phase,'Metal')})));
const rows=oracle.stdout.trim().split(/\r?\n/);assert.equal(rows.length,216);
const expected=new Set(rows),actual=new Set();
for(let a=0;a<5;a++)for(let b=0;b<5;b++)for(let c=0;c<5;c++){
 for(const s of orderedRoleFlowStates([a,b,c].map(i=>({options:options[i]}))).states)
  actual.add([a,b,c,s.last?phases.indexOf(s.last):5,s.mask,s.hasForward,s.hasOther].join(','));
}
assert.equal(expected.size,199);assert.deepEqual([...actual].sort(),[...expected].sort());
console.log('Lean and Pillars Core agree on 216 naming assignments in 125 patterns and 199 distinct joint role-flow states.');
