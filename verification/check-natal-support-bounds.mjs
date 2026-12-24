import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {surroundingSupportBounds,NATAL_SUPPORT_PROFILE} from '../packages/pillars-core/index.mjs';
const cwd=fileURLToPath(new URL('.',import.meta.url));
const run=spawnSync('lean',['--run','NatalSupportBounds.lean'],{cwd,encoding:'utf8'});
if(run.error)throw run.error;assert.equal(run.status,0,run.stderr||run.stdout);
assert.equal(NATAL_SUPPORT_PROFILE,'kr-visible-natal-support@1');
const codes=['u','n','s'],state={u:'withheld',n:'not-support',s:'supports'},category={none:0,one:1,multiple:2,unresolved:3};
const patterns=Array.from({length:243},(_,n)=>n.toString(3).padStart(5,'0').split('').map(x=>codes[Number(x)]).join(''));
const expected=patterns.map(pattern=>{
 const r=surroundingSupportBounds([...pattern].map(c=>state[c]));
 return [pattern,r.minimum,r.maximum,r.withheld,category[r.category]].join(',');
}).sort();
assert.deepEqual(run.stdout.trim().split(/\r?\n/).sort(),expected);
console.log('Lean and Pillars Core agree on all 243 five-slot support patterns and verified completion bounds.');
