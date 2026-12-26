import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {conjunctRoleActivity as conjunction,accumulateRelationshipRoleWindow as accumulate} from '../packages/pillars-core/relationship-shared-role-window.mjs';
const p=spawnSync(process.env.LEAN??'lean',['--run',fileURLToPath(new URL('./RelationshipCompoundRoleWindow.lean',import.meta.url))],{encoding:'utf8'});
assert.equal(p.status,0,p.stderr+p.stdout);
const vals=[false,null,true];let parity=0;
for(const line of p.stdout.trim().split('\n')){
 const a=line.split(' ').map(Number),l=conjunction(a.slice(0,3).map(i=>vals[i])),r=conjunction(a.slice(3,6).map(i=>vals[i])),v=accumulate([{lo:0,hi:1,a:l,b:r}]).joint;
 assert.equal(l,vals[a[6]]);assert.equal(r,vals[a[7]]);assert.equal(v.minMs,a[8]===2?1:0);assert.equal(v.maxMs,a[8]===0?0:1);parity++;
}
assert.equal(parity,729);
console.log('Relationship compound role conjunction: '+parity+' independent Lean parity checks.');
