import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {accumulateRelationshipRoleWindow as accumulate} from '../packages/pillars-core/relationship-shared-role-window.mjs';
const p=spawnSync(process.env.LEAN??'lean',['--run',fileURLToPath(new URL('./RelationshipSharedRoleBounds.lean',import.meta.url))],{encoding:'utf8'});assert.equal(p.status,0,p.stderr+p.stdout);
const vals=[false,null,true],triple=(v)=>({lo:0,hi:1,a:vals[v[0]],b:vals[v[1]]});
let parity=0;for(const line of p.stdout.trim().split('\n')){const [a,b,c]=line.split(' ').map(Number),v=accumulate([triple([a,b])]).joint;assert.equal(v.minMs,c===2?1:0);assert.equal(v.maxMs,c===0?0:1);parity++;}assert.equal(parity,9);
const metrics=xs=>{let total=0,longest=0,d=0;for(const x of xs){if(x){total++;d++;longest=Math.max(longest,d);}else d=0;}return [total,longest];};
let cases=0,completions=0;
for(let mask=0;mask<6561;mask++){
 let z=mask,t=0,s=[];for(let i=0;i<4;i++){const a=vals[z%3],b=vals[Math.floor(z/3)%3];z=Math.floor(z/9);const d=i%2+1;s.push({lo:t,hi:t+d,a,b});t+=d;}
 const v=accumulate(s),unknown=[];for(let i=0;i<s.length;i++)for(const k of ['a','b'])if(s[i][k]===null)unknown.push([i,k]);
 for(let choice=0;choice<2**unknown.length;choice++){const c=s.map(x=>({...x}));unknown.forEach(([i,k],j)=>c[i][k]=!!(choice&(1<<j)));const a=c.flatMap(x=>Array(x.hi-x.lo).fill(x.a)),b=c.flatMap(x=>Array(x.hi-x.lo).fill(x.b));for(const [k,bits] of [['a',a],['b',b],['joint',a.map((x,i)=>x&&b[i])]]){const [ms,longest]=metrics(bits),r=v[k];assert.ok(r.minMs<=ms&&ms<=r.maxMs);assert.ok(r.longestMinMs<=longest&&longest<=r.longestMaxMs);}completions++;}
 cases++;
}
console.log('Relationship shared role bounds: '+parity+' Lean parity, '+cases+' ternary domains, '+completions+' independent complete scenarios.');
