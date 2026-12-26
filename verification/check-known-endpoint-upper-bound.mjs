import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {dayPillarReferenceFor,hiddenStemsFor} from '../packages/pillars-core/index.mjs';
import {matchesKnownRoleEndpoint as match} from '../packages/pillars-core/relationship-shared-role-window.mjs';
const p=spawnSync(process.env.LEAN??'lean',['--run',fileURLToPath(new URL('./KnownEndpointUpperBound.lean',import.meta.url))],{encoding:'utf8'});assert.equal(p.status,0,p.stderr+p.stdout);
const stems='Gap Eul Byeong Jeong Mu Gi Gyeong Sin Im Gye'.split(' '),branches='Ja Chuk In Myo Jin Sa O Mi Sin Yu Sul Hae'.split(' ');
let pairs=0,slots=0;const seen=new Set();
for(const line of p.stdout.trim().split(/\r?\n/)){
 const [s,b,es,eb,visible,want]=line.split(' ').map(Number);assert.ok([visible,want].every(x=>x===0||x===1));
 const checked=dayPillarReferenceFor(stems[s],branches[b]),expected=dayPillarReferenceFor(stems[es],branches[eb]);assert.ok(checked&&expected);
 const key=[s,b,es,eb,visible].join(':');assert.ok(!seen.has(key));seen.add(key);
 if(visible){assert.equal(match(checked.pillar,'stem',expected.stem,null),!!want);}
 else{
  for(const h of hiddenStemsFor(expected.branch)){
   const exact=hiddenStemsFor(checked.branch).some(g=>checked.branch===expected.branch&&g.role===h.role&&g.stem===h.stem);
   assert.equal(exact,!!want);assert.equal(match(checked.pillar,'branch',h.stem,expected.branch),exact);slots++;
  }
 }
 pairs++;
}
assert.equal(pairs,7200);
for(const [pillar,axis] of [[null,'stem'],['','branch'],['Gap','stem'],['Gap Ja extra','stem'],['Gap Ja','wrong']])assert.equal(match(pillar,axis,'Gap','Ja'),null);
console.log('Known-endpoint upper bounds: '+pairs+' Lean legal-pair/axis domains and '+slots+' physical hidden-slot comparisons.');
