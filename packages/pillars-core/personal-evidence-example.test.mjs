import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {test} from 'node:test';

test('The synthetic evidence example runs offline through all three application modules',()=>{
 const child=spawnSync(process.execPath,[fileURLToPath(new URL('./examples/compare-personal-evidence.mjs',import.meta.url))],{encoding:'utf8'});
 assert.equal(child.status,0,child.stderr);
 const view=JSON.parse(child.stdout);
 assert.equal(view.profile,'jeong-example-comparison-evidence@1');
 assert.equal(view.timing.basisChange,'paired-basis-changed');
 assert.equal(view.timing.before.tenGod,'seven-killings');
 assert.equal(view.timing.after.tenGod,'direct-officer');
 assert.deepEqual(view.timing.after.rules,['six-clash']);
 assert.deepEqual(view.timing.addedSeasonalGroups,[{rule:'seasonal-meeting',signs:['Sa','O','Mi'],periodsThatSupplySigns:['daeun','wolun']}]);
 assert.deepEqual(view.timing.firstDecadeCoverage,{
  before:{state:'outside-modeled-period',reason:'before-first'},after:{state:'available',reason:null},
 });
 assert.equal(view.relationship.roleChange,'same-ten-god');
 assert.equal(view.relationship.roleBefore,view.relationship.roleAfter);
 assert.deepEqual(view.dateSeasonalEdge,{
  dates:['1901-02-04','1901-02-05'],coverage:'period-not-available',
  uncheckedReason:'solar-cycle-range',checkedLaterRules:['punishment-pair'],
 });
 assert.equal(view.relationship.signRuleBefore,'same-sign-and-rule');
 assert.equal(view.relationship.signRuleAfter,'no-supported-match');
 assert.equal(view.dateSelection[0].practicalFit,view.dateSelection[1].practicalFit);
 assert.deepEqual(view.dateSelection[0].monthlyEvidence,[]);
 assert.deepEqual(view.dateSelection[1].monthlyEvidence[0].rules,['six-break','punishment-pair']);
});
