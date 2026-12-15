import assert from 'node:assert/strict';
import {test} from 'node:test';
import {analyzeTimingLayers} from './timing-analysis.mjs';
import {timingReadingQuestion} from './timing-reading-prompts.mjs';

test('The same role theme asks a different practical question at each available horizon',()=>{
 const birth={birthDate:'1998-03-18',birthTime:'10:10',zone:'Asia/Seoul'};
 const {outlook}=analyzeTimingLayers(birth,{date:'2026-06-12',time:'12:00'},{direction:'forward'});
 const prompts=Object.entries(outlook.at).map(([level,row])=>{
  assert.ok(row.emphases.some(theme=>theme.id==='output'));
  return timingReadingQuestion(level,'output');
 });
 assert.equal(new Set(prompts).size,4);
 assert.match(prompts[0],/body of work/);
 assert.match(prompts[1],/this year/);
 assert.match(prompts[2],/this month/);
 assert.match(prompts[3],/today/);
 for(const level of Object.keys(outlook.at)){
  for(const theme of ['shared-capacity','output','allocation','constraints','support']){
   assert.match(timingReadingQuestion(level,theme),/\?$/);
  }
 }
 assert.equal(timingReadingQuestion('forecast','output'),null);
 assert.equal(timingReadingQuestion('ilun','constructor'),null);
});
