// Compact four-horizon reading from the canonical Fortune envelope.
// Independent axis support is not the same as a compound rule or a prediction.
import {prepareFortuneReadingEnvelope} from './fortune-reading-envelope.mjs';
import {projectIssuedFortuneLifeLens} from './fortune-life-lens.mjs';
const LEVELS=['daeun','seun','wolun','ilun'],AXES=['thermal','moisture','structure','disease-remedy','mediation'],KINDS=['all','partial','excluded','withheld','mixed-no-confirmed'],SLOTS=['visible','carryover','intermediate','principal'];
const words={
 en:{levels:['Ten-year cycle','Year','Month','Day'],axes:['Temperature','Moisture','Structural strength','Remedy','Mediation'],kinds:['Applies throughout','Applies in part','Does not apply','Not yet established','Not established or excluded'],slots:['Visible stem','Residual hidden stem','Middle hidden stem','Principal hidden stem'],state:['Confirmed','No stem in this slot','Period not yet active','Period cannot be established'],unknown:'The available birth information does not establish this period.',inactive:'This period has not begun within the birth alternatives examined.',none:'No matching natal-to-period condition was found in this scope.',contrast:'An individual influence is supported, but all selected influences do not apply together.',example:'Illustrative condition',details:'View all conditions'},
 ko:{levels:['대운','세운','월운','일운'],axes:['한난','조습','강약','병약','통관'],kinds:['전체 성립','일부 성립','불성립','판단 보류','불성립·보류 혼재'],slots:['천간','여기','중기','본기'],state:['확인됨','해당 자리 없음','아직 시작되지 않음','운 확정 불가'],unknown:'현재 출생 정보만으로 이 운을 확정할 수 없습니다.',inactive:'확인한 출생 후보에서는 이 운이 아직 시작되지 않았습니다.',none:'이 범위에서 원국과 해당 운이 연결되는 조건을 확인하지 못했습니다.',contrast:'개별 작용은 확인되지만 지정한 작용이 모두 함께 성립하는 것은 아닙니다.',example:'대표 근거',details:'전체 조건 보기'},
 ja:{levels:['大運','年運','月運','日運'],axes:['寒暖','燥湿','強弱','病薬','通関'],kinds:['全候補で成立','一部で成立','不成立','判断保留','不成立・保留の混在'],slots:['天干','余気','中気','本気'],state:['確認済み','該当位置に天干なし','まだ開始していない','運を確定できない'],unknown:'現在の出生情報では、この運を確定できません。',inactive:'確認した出生候補では、この運はまだ始まっていません。',none:'この範囲で原局と該当する運が結び付く条件を確認できませんでした。',contrast:'個々の作用は確認できても、指定した作用がすべて同時に成立するとは限りません。',example:'代表的な根拠',details:'すべての条件を見る'}
};
const META={ranking:null,countsAreProbabilities:false,predictionAccuracy:'not-established',trainedModel:false},fail=reason=>({status:'withheld',reason,...META}),check=x=>{if(!x)throw Error('complete-issued-fortune-required');},kind=(v,n)=>v[0]===n?0:v[0]>0?1:v[1]===n?2:v[2]===n?3:4;
const plain=(x,keys)=>x&&Object.getPrototypeOf(x)===Object.prototype&&Object.keys(x).every(k=>keys.includes(k));
export function prepareFortuneEvidenceOverview(birth,observation,options={}){
 try{
  const p=prepareFortuneReadingEnvelope(birth,observation,options);if(p.status!=='prepared-fortune-reading-envelope')return fail(p.reason);
  // Keep one complete canonical envelope per prepared input. A different
  // budget cannot silently reuse a larger issued answer.
  let cached;
  return Object.freeze({status:'prepared-fortune-evidence-overview',...META,issue(request={}){
   try{check(plain(request,['maxConditions','locale']));const {maxConditions=256,locale='en'}=request;check(Object.hasOwn(words,locale));let i=cached?.maxConditions===maxConditions?cached.issued:p.issue({maxConditions});if(i.status!=='issued-fortune-reading-envelope')return i;
    if(cached?.issued!==i)cached={maxConditions,issued:i,lens:projectIssuedFortuneLifeLens(i)};
    const life=cached.lens;check(life.status==='issued-fortune-life-lens');const e=i.envelope(),w=words[locale],axes=e.dictionary.axisOrder,total=e.totalMeasure;check(e.levels.length===4&&e.levels.every((l,j)=>l.level===LEVELS[j]));
    const detail=id=>{const r=i.readCondition({conditionId:e.conditionIds[id],locale});check(r.status==='checked-fortune-envelope-condition');return r.condition;};
    const examples=(ids,cov)=>KINDS.flatMap((k,n)=>{const index=ids.find(id=>kind(cov(e.conditions[id]),total)===n);return index===undefined?[]:[{kind:k,label:w.kinds[n],conditionId:e.conditionIds[index]}];});
    const levels=e.levels.map((l,j)=>{
     const status=e.periodCoverage.filter(x=>x[0]===l.level).map(x=>({slot:x[1],title:w.slots[SLOTS.indexOf(x[1])],coverage:x.slice(2)}));
     const all=l.ids.map(id=>e.conditions[id]),contrast=all.filter(c=>c.coverage[0]===0&&c.axes.some(a=>a[0]>0)).map(c=>c.id),ex=examples(l.ids,c=>c.coverage);
     check(l.counts.reduce((a,b)=>a+b,0)===all.length);
     return {level:l.level,title:w.levels[j],conditionCount:all.length,counts:l.counts.map((count,n)=>({kind:KINDS[n],label:w.kinds[n],count})),periodCoverage:status,emptyNote:all.length===0?(status.some(x=>x.coverage[3]>0)?w.unknown:status.length>0&&status.every(x=>x.coverage[2]===total)?w.inactive:w.none):null,
      axisSummary:axes.map((axis,n)=>({axis,title:w.axes[AXES.indexOf(axis)],counts:l.axes[n].map((count,k)=>({kind:KINDS[k],label:w.kinds[k],count})),examples:examples(l.ids,c=>c.axes[n])})),compoundExamples:ex,contrastCount:contrast.length,contrast:contrast.length?{text:w.contrast,conditionId:e.conditionIds[contrast[0]]}:null,conditionIds:l.ids.map(id=>e.conditionIds[id]),details:w.details};
    });
    const byId=new Map(e.conditionIds.map((id,j)=>[id,j])),v={status:'checked-fortune-evidence-overview',...META,locale,profile:e.profile,observationUtc:e.observationUtc,domain:e.domain,unit:e.unit,totalMeasure:total,periodStateLabels:w.state,levels,representativeExamplesOnly:true,complete:true};
    return Object.freeze({status:'issued-fortune-evidence-overview',...META,overview(){return structuredClone(v);},
     readLifeQuestion(req){try{check(plain(req,['question']));return life.read({question:req.question});}catch{return fail('known-life-question-required');}},
     readLifeCondition(req){try{check(plain(req,['question','conditionId']));return life.readCondition({question:req.question,conditionId:req.conditionId,locale});}catch{return fail('known-issued-lens-condition-required');}},
     readCondition(req){try{check(plain(req,['conditionId'])&&byId.has(req.conditionId));return structuredClone({status:'checked-fortune-overview-condition',...META,condition:detail(byId.get(req.conditionId))});}catch{return fail('known-issued-condition-required');}}});
   }catch{return fail('complete-issued-fortune-required');}
  }});
 }catch{return fail('complete-issued-fortune-required');}
}
