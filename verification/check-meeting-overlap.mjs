import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {seasonalMeetingObserved,harmonyPrerequisites} from '../packages/pillars-core/natal-group-context.mjs';
const cwd=fileURLToPath(new URL('.',import.meta.url)),p=spawnSync('lean',['--run','MeetingOverlap.lean'],{cwd,encoding:'utf8',maxBuffer:1024*1024});
if(p.error)throw p.error;assert.equal(p.status,0,p.stderr||p.stdout);
const signs=[null,'Ja','Chuk','In','Myo','Jin','Sa','O','Mi','Sin','Yu','Sul','Hae'],rows=[];
for(const year of signs)for(const month of signs)for(const day of signs)for(const hour of signs){
 const branches={year,month,day,hour};
 const h=harmonyPrerequisites({},branches).some(g=>g.full==='observed');
 const m=seasonalMeetingObserved(branches).some(g=>g.complete==='observed');
 rows.push((h?'1':'0')+(m?'1':'0'));
}
assert.equal(rows.length,28561);assert.deepEqual(p.stdout.trim().split(/\r?\n/),rows);
assert.ok(rows.every(s=>s!=='11'));
console.log('Lean and JavaScript agree on all 28,561 known/unknown four-position natal tuples; full three-harmony and full seasonal meeting cannot coexist in four natal slots.');
