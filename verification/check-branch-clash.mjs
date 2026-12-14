import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {natalInteractionRulesFor} from '../packages/pillars-core/index.mjs';

const here=fileURLToPath(new URL('.',import.meta.url));
const result=spawnSync('lean',['--run','BranchClash.lean'],{cwd:here,encoding:'utf8',timeout:60000});
if(result.error)throw result.error;
assert.equal(result.status,0,result.stderr||result.stdout);
const branches='Ja Chuk In Myo Jin Sa O Mi Sin Yu Sul Hae'.split(' ');
const rows=result.stdout.trim().split(/\r?\n/);
const expected=branches.flatMap((a,i)=>branches.map((b,j)=>{
 const hit=natalInteractionRulesFor('branch',a,b).filter(x=>x.id==='six-clash');
 assert.ok(hit.length<=1,'Duplicate Six Clash at '+a+'/'+b);
 return [i,j,hit.length===1].join(',');
}));
assert.deepEqual(rows,expected);
console.log('Lean and Pillars Core agree on all 144 ordered branch pairs for Six Clash (12 ordered hits; six unordered).');
console.log('This checks the branch relation only, not the clinical or empirical validity of a reading.');
