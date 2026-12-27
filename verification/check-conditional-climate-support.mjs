import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {climateContactSensitivity,CLIMATE_SENSITIVITY_PROFILE} from '../packages/pillars-core/natal-climate-support.mjs';

const run=spawnSync('lean',['--run','ConditionalClimateSupport.lean'],{cwd:fileURLToPath(new URL('.',import.meta.url)),encoding:'utf8'});
if(run.error)throw run.error;assert.equal(run.status,0,run.stderr||run.stdout);
assert.equal(CLIMATE_SENSITIVITY_PROFILE,'jeong-climate-conditional-contact-sensitivity@1');
const pos=['year','month','day','hour'],roles=['carryover','intermediate','principal'],seen=new Set();
for(const row of run.stdout.trim().split(/\r?\n/)){
 const [h,a,b,expected]=row.split(',').map(Number);assert.ok(h>=0&&h<12&&a>=0&&a<4&&b>=0&&b<4);
 const key=h+'/'+a+'/'+b;assert.ok(!seen.has(key));seen.add(key);
 const w=pos[Math.floor(h/3)]+'/hidden/'+roles[h%3];
 const s={visibleStems:[{witness:'day/stem',stem:'Gap',direction:{T:1,M:0},rootSlots:[{witness:w,branchWitness:pos[Math.floor(h/3)]+'/branch',kind:'exact-stem-root'}],rootContacts:['e1','e2'],directContacts:[],withheldRootBranches:[]}],contacts:[{id:'e1',rule:'six-clash',positions:[pos[a]+'/branch']},{id:'e2',rule:'six-clash',positions:[pos[b]+'/branch']}]};
 const e=climateContactSensitivity({result:{T:0,M:0,distance:0},status:'modeled'},s).stems[0].exactRoots;assert.equal(e.contacted.length,expected);assert.equal(e.hypotheticalRetained.length,1-expected);
}
assert.equal(seen.size,192);console.log('Lean and Pillars Core agree on 192 physical root/contact scenarios; no duplicate root subtraction.');
