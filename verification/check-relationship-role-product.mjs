import assert from 'node:assert/strict';import {spawnSync} from 'node:child_process';import {fileURLToPath} from 'node:url';import {intersectRolePairMasks} from '../packages/pillars-core/relationship-named-role-routes.mjs';
const r=spawnSync(process.env.LEAN??'lean',['--run',fileURLToPath(new URL('./RelationshipRoleProduct.lean',import.meta.url))],{encoding:'utf8'});assert.equal(r.status,0,r.stderr+r.stdout);
let cases=0;for(const line of r.stdout.trim().split('\n')){const [a,b,c,d,x,y]=line.split(' ').map(Number),left=intersectRolePairMasks([a,0],[c,0]),right=intersectRolePairMasks([b,0],[d,0]);assert.deepEqual([left[0],right[0]],[x,y]);for(const i of [0,1])for(const j of [0,1])assert.equal(!!((x&(1<<i))&&(y&(1<<j))),!!((a&(1<<i))&&(b&(1<<j))&&(c&(1<<i))&&(d&(1<<j))));cases++;}
assert.equal(cases,256);
console.log('Four Lean theorems and all 256 pair-product intersections match JavaScript.');
