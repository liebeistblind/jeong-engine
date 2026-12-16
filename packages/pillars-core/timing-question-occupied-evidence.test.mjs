import test from 'node:test';
import assert from 'node:assert/strict';
import {comparePersonalTimingObservations as compare} from './timing-analysis.mjs';
import {occupiedLifeQuestionEvidence as recheck} from './timing-question-occupied-evidence.mjs';
const zone='Asia/Seoul', birth={birthDate:'1994-03-09',birthTime:'10:10',zone};
const first={date:'2025-04-04',time:'01:00',zone},second={date:'2025-04-06',time:'18:00',zone};
const inspect=(opts={direction:'reverse'},end=second)=>compare(birth,first,end,opts);
const question=(view,id)=>view.occupiedLifeQuestions.find(x=>x.id===id);
const compact=rows=>Object.fromEntries(rows.map(x=>[x.id+'/'+x.role.id,x.elapsedMs]));

test('different life questions use the same elapsed clock but different interpretation of the same role',()=>{
 const v=inspect(),creative=question(v,'creative-project'),home=question(v,'moving-home');
 assert.equal(creative.status,'checked');
 assert.deepEqual(home.spans.map(x=>x.startUtc),creative.spans.map(x=>x.startUtc));
 const left=creative.factors.find(x=>x.role.id==='indirect-wealth'),right=home.factors.find(x=>x.role.id==='indirect-wealth');
 assert.deepEqual(left.role,right.role);
 assert.equal(left.elapsedMs,right.elapsedMs);
 assert.deepEqual([left.id,left.lane,right.id,right.lane],['project-resources','check','relocation-capacity','relevant']);
 assert.ok(!creative.spans[0].evidence.some(x=>x.id==='schedule-obligations'));
 assert.ok(creative.spans[1].evidence.some(x=>x.id==='schedule-obligations'));
});

test('identical overlapping role evidence is timed once, including when two horizons and both slots see it',()=>{
 const v=inspect(),r=question(v,'creative-project');
 const evidence=r.factors.find(x=>x.role.id==='direct-resource');
 assert.equal(evidence.elapsedMs,65*3600000);
 assert.deepEqual(evidence.origins,['daeun','ilun']);
 assert.ok(r.spans[0].evidence.find(x=>x.role.id==='direct-resource').origins.length>1);
 const copy=structuredClone(v.jointPersonalPath),part=copy.spans[0],split=Date.parse(part.startUtc)+3600000;
 const stamp=new Date(split).toISOString();
 copy.spans.splice(0,1,{...part,endExclusiveUtc:stamp,elapsedMs:3600000},
  {...part,startUtc:stamp,elapsedMs:part.elapsedMs-3600000});
 assert.deepEqual(compact(recheck(copy,'creative-project').factors),compact(r.factors));
 assert.deepEqual(question(inspect({direction:'reverse',order:2}),'creative-project'),r);
});

test('an absent clock stays withheld; an omitted decade cannot create a four-layer claim',()=>{
 const partial=inspect({}),fallback=question(partial,'creative-project');
 assert.equal(partial.jointPersonalPath,null);
 assert.equal(fallback.scope,'without-daeun');
 assert.equal(fallback.status,'partial');
 assert.ok(fallback.factors.length&&fallback.factors.every(f=>!f.origins.includes('daeun')));
 const withheld=question(inspect({direction:'reverse'},{...second,time:''}),'creative-project');
 assert.equal(withheld.status,'path-unavailable');
 assert.deepEqual(withheld.factors,[]);
 const terminal=inspect({direction:'reverse'},{date:'2025-04-05',time:'00:00',zone});
 const r=question(terminal,'creative-project');
 assert.equal(terminal.jointPersonalPath.events.at(-1).terminal,true);
 assert.equal(r.spans.reduce((total,row)=>total+row.elapsedMs,0),23*3600000);
});
