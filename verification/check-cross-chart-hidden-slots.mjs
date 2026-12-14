import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {hiddenCombinationEvidence,natalInteractionRulesFor} from '../packages/pillars-core/natal-interactions.mjs';

const result=spawnSync('lean',['--run','HiddenStemRoster.lean','--cross-chart-pairs'],{
 cwd:fileURLToPath(new URL('.',import.meta.url)),encoding:'utf8',timeout:60000,maxBuffer:1024*1024,
});
if(result.error)throw result.error;
assert.equal(result.status,0,result.stderr||result.stdout);
const branches='Ja Chuk In Myo Jin Sa O Mi Sin Yu Sul Hae'.split(' ');
const stems='Gap Eul Byeong Jeong Mu Gi Gyeong Sin Im Gye'.split(' ');
const slots=['carryover','intermediate','principal'];
const phases=['Earth','Metal','Water','Wood','Fire'];
const expected=[];
let catalogued=0,slotsOnly=0,checked=0,slotMatches=0;
for(const [i,a] of branches.entries())for(const [j,b] of branches.entries()){
 checked++;
 const named=natalInteractionRulesFor('branch',a,b).some(rule=>rule.id==='hidden-combination');
 const rows=hiddenCombinationEvidence([{position:'year',sign:a},{position:'day',sign:b}]);
 if(named)catalogued++;
 else if(rows.length)slotsOnly++;
 expected.push(['pair',i,j,named].join(','));
 for(const {participants:[left,right],associatedPhase} of rows){
  slotMatches++;
  const fields=[slots.indexOf(left.slot),slots.indexOf(right.slot),stems.indexOf(left.sign),stems.indexOf(right.sign),phases.indexOf(associatedPhase)];
  assert.ok(fields.every(field=>field>=0));
  expected.push(['slot',i,j,...fields].join(','));
 }
}
assert.equal(checked,144);
assert.equal(catalogued,10);
assert.ok(slotsOnly>0);
assert.deepEqual(result.stdout.trim().split(/\r?\n/),expected);
console.log('Lean and Pillars Core agree for '+checked+' ordered branch pairs and '+slotMatches+' matching slot pairs.');
console.log('The catalogue marks '+catalogued+' ordered pairs; '+slotsOnly+' others have matching slots without being catalogued. The check does not infer transformation.');
