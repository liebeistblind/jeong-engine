import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {chart,natalRootExposureFor} from '../packages/pillars-core/index.mjs';
import {analyzeTimingLayers} from '../packages/pillars-core/timing-analysis.mjs';
import {periodRootExposure} from '../packages/pillars-core/timing-root-exposure.mjs';
const cwd=fileURLToPath(new URL('.',import.meta.url)),proof=spawnSync('lean',['--run','TimingRootExposure.lean'],{cwd,encoding:'utf8'});
if(proof.error)throw proof.error;assert.equal(proof.status,0,proof.stderr||proof.stdout);
const birth={birthDate:'1994-01-01',birthTime:'04:10',zone:'Asia/Seoul'},natal=natalRootExposureFor(chart(birth));
const context=analyzeTimingLayers(birth,{date:'2024-07-07',time:'12:00'}).balanceContext;
const rows=[];
for(let s=0;s<4;s++)for(const v of [false,true])for(const h of [false,true]){
 const c=structuredClone(context),n=structuredClone(natal);
 if(!v)n.roots.find(r=>r.position==='month').reference=null;
 if(!h)n.exposures.find(r=>r.position==='month').roster=null;
 if(s===1)c.at.ilun={...c.at.ilun,status:'anchor-withheld',witnesses:null,roles:null};
 if(s===2)c.at.ilun={status:'not-selected',pillar:null,witnesses:null,roles:null};
 if(s===3)c.at.ilun.witnesses['ilun/stem/visible'].phase='invalid';
 const groups=periodRootExposure(n,c).groups.filter(x=>x.position==='month'&&x.level==='ilun'),checked=d=>Number(groups.find(x=>x.direction===d).status==='checked');
 rows.push([s,Number(v),Number(h),checked('natal-to-period'),checked('period-to-natal')].join(','));
}
assert.deepEqual(proof.stdout.trim().split(/\r?\n/),rows);
console.log('Lean and Pillars Core agree on 16 physical period and natal-slot coverage states; unresolved Day roles do not erase confirmed physical evidence.');
