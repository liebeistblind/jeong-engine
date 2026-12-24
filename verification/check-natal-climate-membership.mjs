import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {climateSignMembership,NATAL_CLIMATE_PROFILE} from '../packages/pillars-core/index.mjs';
const cwd=fileURLToPath(new URL('.',import.meta.url));
const run=spawnSync('lean',['--run','NatalClimateMembership.lean'],{cwd,encoding:'utf8'});
if(run.error)throw run.error;assert.equal(run.status,0,run.stderr||run.stdout);
assert.equal(NATAL_CLIMATE_PROFILE,'kr-natal-thermal-moisture-membership@1');
const signs={stem:['Gap','Eul','Byeong','Jeong','Mu','Gi','Gyeong','Sin','Im','Gye'],branch:['Ja','Chuk','In','Myo','Jin','Sa','O','Mi','Sin','Yu','Sul','Hae']};
const expected=Object.entries(signs).flatMap(([axis,items])=>items.map((sign,i)=>{
 const m=climateSignMembership(axis,sign);return [axis,i,[null,'cold','warm'].indexOf(m.thermal),[null,'dry','moist'].indexOf(m.moisture)].join(',');
}));
assert.deepEqual(run.stdout.trim().split(/\r?\n/),expected);
console.log('Lean and Pillars Core agree on the two independent climate axes for all 22 signs.');
