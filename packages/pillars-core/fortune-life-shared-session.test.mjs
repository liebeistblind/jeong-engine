import test from 'node:test';
import assert from 'node:assert/strict';
import {prepareFortuneEvidenceOverview} from './fortune-evidence-overview.mjs';
import {prepareFortuneReadingEnvelope,isIssuedFortuneReadingEnvelope} from './fortune-reading-envelope.mjs';
import {prepareFortuneLifeLens,projectIssuedFortuneLifeLens} from './fortune-life-lens.mjs';
import {LIFE_QUESTIONS} from './timing-life-questions.mjs';

const known={birthDate:'1991-10-13',birthTime:'00:10',zone:'Asia/Seoul',dayRule:'midnight'};
const observation={date:'2010-07-18',time:'04:00',zone:'Asia/Seoul'};
test('one issued overview shares exact question and evidence reads across languages and retains budget boundaries',()=>{
 let questions=0,checkedLevels=0,detailReads=0,unrelated=0;
 for(const birth of [known,{...known,birthTime:''}]){
  const opt={direction:'forward'},shared=prepareFortuneEvidenceOverview(birth,observation,opt),alone=prepareFortuneLifeLens(birth,observation,opt).issue({maxConditions:2048});
  const views=['en','ko','ja'].map(locale=>shared.issue({maxConditions:2048,locale}));
  assert.ok(views.every(v=>v.status==='issued-fortune-evidence-overview'));
  assert.equal(shared.issue({maxConditions:1}).status,'budget-required');
  for(const id of Object.keys(LIFE_QUESTIONS)){
   const expected=alone.read({question:id});questions++;
   for(const [j,view] of views.entries()){
    const locale=['en','ko','ja'][j],out=view.readLifeQuestion({question:id});
    assert.deepEqual(out,expected);
    checkedLevels+=out.levels.length;
    for(const level of out.levels){
     const row=level.rows[0];
     if(row){
      const d=view.readLifeCondition({question:id,conditionId:row.id});
      assert.deepEqual(d,alone.readCondition({question:id,conditionId:row.id,locale}));
      assert.deepEqual(d.condition,view.readCondition({conditionId:row.id}).condition);
      detailReads++;
     }
    }
    const foreign=view.overview().levels.flatMap(l=>l.conditionIds).find(x=>!out.levels.some(l=>l.rows.some(r=>r.id===x)));
    if(foreign){assert.equal(view.readLifeCondition({question:id,conditionId:foreign}).status,'withheld');unrelated++;}
   }
  }
  const first=views[0],before=first.readLifeQuestion({question:'career-transition'});
  before.levels[0].rows.length=0;
  assert.deepEqual(first.readLifeQuestion({question:'career-transition'}),alone.read({question:'career-transition'}));
  assert.equal(first.readLifeQuestion({question:'invented'}).status,'withheld');
 }
 assert.ok(detailReads>0&&unrelated>0);
 console.log(JSON.stringify({questions,checkedLevels,detailReads,unrelated}));
});
test('shared projection never trusts a caller-provided envelope or mutable life-question rule',()=>{
 let invoked=false;const forged={status:'issued-fortune-reading-envelope',get envelope(){invoked=true;throw Error('must not call');}};
 const actual=prepareFortuneReadingEnvelope(known,observation,{direction:'forward'}).issue({maxConditions:2048});
 assert.equal(isIssuedFortuneReadingEnvelope(actual),true);
 assert.equal(isIssuedFortuneReadingEnvelope(forged),false);
 assert.equal(isIssuedFortuneReadingEnvelope(actual.envelope()),false);
 assert.equal(projectIssuedFortuneLifeLens(forged).status,'withheld');
 assert.equal(invoked,false);
 assert.equal(projectIssuedFortuneLifeLens(actual).status,'issued-fortune-life-lens');
 for(const lens of Object.values(LIFE_QUESTIONS)){assert.ok(Object.isFrozen(lens)&&Object.isFrozen(lens.leads)&&Object.isFrozen(lens.checks));}
 assert.throws(()=>{LIFE_QUESTIONS['career-transition'].leads['day-generates-target']='forged';},TypeError);
});
