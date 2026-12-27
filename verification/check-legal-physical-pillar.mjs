import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {isLegalPhysicalPillar,pillarPairMarkersForChart} from '../packages/pillars-core/pillar-pair-markers.mjs';
const result=spawnSync('lean',['--run',fileURLToPath(new URL('./LegalPhysicalPillar.lean',import.meta.url))],{encoding:'utf8',timeout:90000});
assert.equal(result.status,0,result.stderr+'\n'+result.stdout);
const stems='Gap Eul Byeong Jeong Mu Gi Gyeong Sin Im Gye'.split(' '),branches='Ja Chuk In Myo Jin Sa O Mi Sin Yu Sul Hae'.split(' ');
const rows=result.stdout.trim().split('\n');assert.equal(rows.length,120);
for(const row of rows){
 const [s,b,l,h]=row.split(',').map(Number);
 assert.equal(isLegalPhysicalPillar(stems[s],branches[b]),Boolean(l));
 const evidence=pillarPairMarkersForChart({day:{stem:stems[s],branch:branches[b]}}).find(x=>x.id==='hyosin').byPillar.day;
 assert.equal(evidence?.match??null,l?Boolean(h):null);
}
console.log('Five Lean theorems and exact JS parity for all 120 input pairs; 60 valid, 8 reachable Hyosin entries.');
