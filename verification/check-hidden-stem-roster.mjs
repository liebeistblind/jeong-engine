import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { hiddenStemsFor } from '../packages/pillars-core/index.mjs';
import { hiddenStemVisibility } from '../packages/pillars-core/hidden-stem-visibility.mjs';

const result=spawnSync('lean',['--run','HiddenStemRoster.lean'],{
 cwd:fileURLToPath(new URL('.',import.meta.url)),encoding:'utf8',timeout:60000,maxBuffer:1024*1024,
});
if(result.error)throw result.error;
assert.equal(result.status,0,result.stderr||result.stdout);
const branches='Ja Chuk In Myo Jin Sa O Mi Sin Yu Sul Hae'.split(' ');
const stems='Gap Eul Byeong Jeong Mu Gi Gyeong Sin Im Gye'.split(' ');
const roles=['carryover','intermediate','principal'];
const keys=['year','month','day','hour'];
const statusCode={'not-visible':0,visible:1,undetermined:2};
const expected=[];
for(const [bi,branch] of branches.entries()){
 const roster=hiddenStemsFor(branch);
 for(const [si,role] of roles.entries()){
  const record=roster.find(r=>r.role===role);
  const target=record?stems.indexOf(record.stem):-1;
  expected.push(['slot',bi,si,record?target:'-'].join(','));
  if(!record)continue;
  assert.ok(target>=0,'Unexpected hidden stem label');
  const hidden={branches:{month:branch},byPillar:{month:roster}};
  for(let pattern=0;pattern<81;pattern++){
   const visible=Object.fromEntries(keys.map((key,index)=>{
    const digit=Math.floor(pattern/3**index)%3;
    return [key,digit===2?{status:'unknown'}:{value:stems[(target+(digit===0?1:0))%10]}];
   }));
   const row=hiddenStemVisibility(hidden,visible).byPillar.month.rows.find(r=>r.role===role);
   const mask=row.visiblePositions.reduce((bits,key)=>bits|(1<<keys.indexOf(key)),0);
   expected.push(['case',bi,si,pattern,statusCode[row.status],mask].join(','));
  }
 }
}
assert.equal(expected.length,36+2673);
assert.deepEqual(result.stdout.trim().split(/\r?\n/),expected);
console.log('Lean and Pillars Core agree on 36 ordered roster slots, including blanks, and 2,673 visible-evidence cases.');
console.log('Checks compare exact labels, unresolved states and ordered locations, not traditional interpretation or outcomes.');
