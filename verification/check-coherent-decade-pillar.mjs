import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {hiddenStemsFor,dayPillarReferenceAt} from '../packages/pillars-core/index.mjs';
import {oneLegalDecadePillar as test} from '../packages/pillars-core/relationship-shared-role-window.mjs';
const stems='Gap Eul Byeong Jeong Mu Gi Gyeong Sin Im Gye'.split(' '),branches='Ja Chuk In Myo Jin Sa O Mi Sin Yu Sul Hae'.split(' ');
function e(i){if(i<10)return {axis:'stem',stem:stems[i]};const branch=branches[i-10],h=hiddenStemsFor(branch)[0];return {axis:'branch',branch,slot:h.role,stem:h.stem};}
const proof=spawnSync(process.env.LEAN??'lean',['--run',fileURLToPath(new URL('./CoherentDecadePillar.lean',import.meta.url))],{encoding:'utf8',maxBuffer:2*1024*1024});assert.equal(proof.status,0,proof.stderr+proof.stdout);
let n=0;for(const line of proof.stdout.trim().split('\n')){
 const [a,b,c,yes]=line.split(' ').map(Number);assert.equal(test([a,b,c].map(e)),!!yes);n++;
}
assert.equal(n,10648);

const keys=new Map(),rosters=[];
const id=e=>JSON.stringify(e);
for(let i=1;i<=60;i++){
 const p=dayPillarReferenceAt(i),rows=[{axis:'stem',stem:p.stem},...hiddenStemsFor(p.branch).map(h=>({axis:'branch',branch:p.branch,slot:h.role,stem:h.stem}))];
 const r=new Set(rows.map(id));rosters.push(r);for(const e of rows)keys.set(id(e),e);
}
const all=[...keys.values()];let pairs=0,triples=0,valid=0,invalid=0;
for(const a of all)for(const b of all){
 const expected=rosters.some(r=>r.has(id(a))&&r.has(id(b)));assert.equal(test([a,b]),expected);
 pairs++;if(expected)valid++;else invalid++;
 for(const c of all){assert.equal(test([a,b,c]),rosters.some(r=>r.has(id(a))&&r.has(id(b))&&r.has(id(c))));triples++;}
}

for(const bad of [null,[null],[{axis:'stem',stem:'invalid'}],[{axis:'branch',branch:'invalid',slot:'principal',stem:'Gap'}],[{axis:'branch',branch:'Ja',slot:'bogus',stem:'Gye'}]])assert.equal(test(bad),false);
console.log('Coherent same-person decade: '+n+' Lean legal triples, '+pairs+' physical witness pairs, '+triples+' physical witness triples across 60 legal pillars.');
