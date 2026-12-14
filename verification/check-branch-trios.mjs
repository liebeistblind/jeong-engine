import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {natalInteractionRulesFor,NATAL_INTERACTION_PROFILE} from '../packages/pillars-core/index.mjs';

assert.equal(NATAL_INTERACTION_PROFILE,'kr-natal-interactions@3');
const cwd=fileURLToPath(new URL('.',import.meta.url));
const result=spawnSync('lean',['--run','BranchTrios.lean'],{cwd,encoding:'utf8',timeout:60000});
if(result.error)throw result.error;
assert.equal(result.status,0,result.stderr||result.stdout);

const branches='Ja Chuk In Myo Jin Sa O Mi Sin Yu Sul Hae'.split(' ');
const ids=['three-harmony','seasonal-meeting','punishment-trio'];
const tallies=Object.fromEntries(ids.map(id=>[id,0]));
const rows=result.stdout.trim().split(/\r?\n/).map(line=>line.split(','));
assert.equal(rows.length,12**3);
for(const [i,a] of branches.entries())for(const [j,b] of branches.entries())for(const [k,c] of branches.entries()){
 const hits=natalInteractionRulesFor('branch',a,b,c).map(rule=>rule.id);
 assert.ok(hits.length<=1&&hits.every(id=>ids.includes(id)), a+'/'+b+'/'+c);
 for(const id of hits)tallies[id]++;
 assert.deepEqual(rows[(i*12+j)*12+k],[String(i),String(j),String(k),...ids.map(id=>String(hits.includes(id)))],a+'/'+b+'/'+c);
}
assert.deepEqual(tallies,{'three-harmony':24,'seasonal-meeting':24,'punishment-trio':12});
console.log('Lean and Pillars Core agree for all 1,728 ordered branch triples.');
console.log('The pinned roster has 24 harmony, 24 seasonal meeting and 12 punishment ordered matches; repeated branches do not complete groups.');
