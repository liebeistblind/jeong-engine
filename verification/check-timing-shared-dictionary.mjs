import {spawnSync} from 'node:child_process';import {fileURLToPath} from 'node:url';import assert from 'node:assert/strict';
import {compactCandidatePathIndex,prepareCompactCandidateLookup} from '../packages/pillars-core/timing-compact-candidate-path-index.mjs';
let all=0,positive=0,unavailable=0;
const r=spawnSync(process.env.LEAN??'lean',['--run',fileURLToPath(new URL('./SharedPathDictionary.lean',import.meta.url))],{encoding:'utf8'});assert.equal(r.status,0,r.stderr+r.stdout);
for(const line of r.stdout.trim().split('\n')){
 const match=/^(\d+) (\d+) (\d+) \[(\d+), (\d+)\] \[(\d+), (\d+)\]$/.exec(line);assert.ok(match,line);
 const [a,b,c,l1,l2,r1,r2]=match.slice(1).map(Number);assert.deepEqual([l1,l2],[r1,r2]);assert.deepEqual([l1,l2],[a&b,0]);all++;
 const idx={status:'prepared-conditional-role-duration-index',elapsedMs:3,cases:[{basis:'A',dayStem:'Gap',durations:[1,1,1],masks:Object.fromEntries([['p0',a],['p2',b]].filter(x=>x[1]).map(([k,v])=>[k,v.toString(16)]))},{basis:'B',dayStem:'Eul',durations:[1,1,1],masks:Object.fromEntries([['p1',b],['p2',c]].filter(x=>x[1]).map(([k,v])=>[k,v.toString(16)]))}]};
 const compact=compactCandidatePathIndex(idx);
 if(!a||!(b||c)){assert.ok(compact.status==='withheld'||prepareCompactCandidateLookup(compact).query([{path:'p0',minimumMs:1},{path:'p2',minimumMs:1}],1).status==='withheld');unavailable++;continue}
 const query=prepareCompactCandidateLookup(compact).query([{path:'p0',minimumMs:1},{path:'p2',minimumMs:1}],1);
 const weight=n=>[0,1,2].filter(i=>n&(1<<i)).length;assert.deepEqual(query.rows.map(x=>x.overlapMs),[weight(l1),weight(l2)]);positive++;
}
assert.equal(all,512);console.log(JSON.stringify({leanRows:all,jsPositive:positive,jsUnavailable:unavailable,scope:'Injective renumbering preserves exact mask query chart by chart; sparse missing keys safely withheld if globally unavailable.'}));
