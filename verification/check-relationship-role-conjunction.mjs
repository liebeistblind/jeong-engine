import assert from 'node:assert/strict';import {spawnSync} from 'node:child_process';import {fileURLToPath} from 'node:url';
import {intersectRolePairMasks} from '../packages/pillars-core/relationship-named-role-routes.mjs';
const r=spawnSync(process.env.LEAN??'lean',['--run',fileURLToPath(new URL('./RelationshipRoleConjunction.lean',import.meta.url))],{encoding:'utf8'});assert.equal(r.status,0,r.stderr+r.stdout);
let n=0;for(const line of r.stdout.trim().split('\n')){const [a,b,c,d,e,f,u,v]=line.split(' ').map(Number);assert.deepEqual(intersectRolePairMasks(intersectRolePairMasks([a,0],[c,0]),[e,0]),[u,0]);assert.deepEqual(intersectRolePairMasks(intersectRolePairMasks([b,0],[d,0]),[f,0]),[v,0]);n++;}assert.equal(n,4096);
const h=[2147483649,2147483649];assert.deepEqual([h,[2147483648,4294967295],[4294967295,2147483648],h,[2147483648,2147483649],[4294967295,4294967295]].reduce(intersectRolePairMasks),[2147483648,2147483648]);
console.log('General Lean conjunction membership; all 4096 three-product parity cases and six-condition high-bit intersection pass.');
