// Connect the existing life-question lenses to actual generation paths. The
// lens selects relevant source roles; it never turns a traditional rule into
// probability, a prediction of events, or a score for career or relationships.
import {LIFE_QUESTIONS} from './timing-life-questions.mjs';
import {prepareFortuneReadingEnvelope,isIssuedFortuneReadingEnvelope} from './fortune-reading-envelope.mjs';
const ROLE_RELATION=Object.freeze({'eating-god':'day-generates-target','hurting-officer':'day-generates-target','indirect-wealth':'day-restrains-target','direct-wealth':'day-restrains-target','seven-killings':'target-restrains-day','direct-officer':'target-restrains-day','indirect-resource':'target-generates-day','direct-resource':'target-generates-day'});
const KINDS=['all','partial','excluded','withheld','mixed-no-confirmed'],META={predictionAccuracy:'not-established',probability:null,ranking:null,countsAreProbabilities:false,crossConditionJointNotInferred:true};
const fail=reason=>({status:'withheld',reason,...META}),plain=(x,ks)=>x&&Object.getPrototypeOf(x)===Object.prototype&&Object.keys(x).every(k=>ks.includes(k)),check=x=>{if(!x)throw Error('canonical-life-lens-required');},kind=(v,n)=>v[0]===n?'all':v[0]>0?'partial':v[1]===n?'excluded':v[2]===n?'withheld':'mixed-no-confirmed';
// Share one source-bound envelope across the general and selected-topic
// readings. The brand check occurs before invoking any caller-supplied method.
export function projectIssuedFortuneLifeLens(i){
 try{
  check(isIssuedFortuneReadingEnvelope(i));
  const env=i.envelope(),byId=new Map(env.conditionIds.map((id,j)=>[id,j]));
    const sourceRecords=env.conditionIds.map((id,j)=>{const [from,to,match,level,slot,relation]=id.split('/');check(ROLE_RELATION[from]&&ROLE_RELATION[to]&&['source','target'].includes(match));return {id,index:j,from,to,match,level,slot,relation};});
    function lens(id){
     check(Object.hasOwn(LIFE_QUESTIONS,id));const l=LIFE_QUESTIONS[id],levels=env.levels.map(level=>{
      const rows=level.ids.flatMap(j=>{const x=sourceRecords[j],c=env.conditions[j],factors=[];
       for(const [end,role] of [['source',x.from],['target',x.to]]){const rel=ROLE_RELATION[role];for(const [lane,map] of [['lead',l.leads],['check',l.checks]])if(Object.hasOwn(map,rel))factors.push({end,role,relationToDay:rel,lane,factor:map[rel],incomingAnchor:end===x.match});}
       if(!factors.length)return [];const state=kind(c.coverage,env.totalMeasure),axes=env.dictionary.axisOrder.map((axis,k)=>({axis,state:kind(c.axes[k],env.totalMeasure),coverage:[...c.axes[k]]}));return [{...x,factors,state,coverage:[...c.coverage],axes,independentOnly:c.coverage[0]===0&&c.axes.some(a=>a[0]>0)}];
      });
      const byKind=Object.fromEntries(KINDS.map(k=>[k,rows.filter(x=>x.state===k).length]));
      return {level:level.level,conditionCount:rows.length,checkedConditionCount:level.ids.length,unrelatedConditionCount:level.ids.length-rows.length,byKind,rows,leadIds:rows.filter(x=>x.factors.some(f=>f.lane==='lead')).map(x=>x.id),checkIds:rows.filter(x=>x.factors.some(f=>f.lane==='check')).map(x=>x.id),bothLanes:rows.filter(x=>x.factors.some(f=>f.lane==='lead')&&x.factors.some(f=>f.lane==='check')).map(x=>x.id)};
     });
     return {status:'checked-fortune-life-lens',...META,question:id,anchorPosition:l.anchor,profile:env.profile,domain:env.domain,totalMeasure:env.totalMeasure,conditionCount:levels.reduce((a,l)=>a+l.conditionCount,0),levels,complete:true,lifeLensOnly:true};
    }
    return Object.freeze({status:'issued-fortune-life-lens',...META,questions(){return Object.keys(LIFE_QUESTIONS);},read(req){try{check(plain(req,['question']));return structuredClone(lens(req.question));}catch{return fail('known-life-question-required');}},readCondition(req){try{check(plain(req,['question','conditionId','locale'])&&byId.has(req.conditionId));const a=lens(req.question),r=a.levels.flatMap(l=>l.rows).find(x=>x.id===req.conditionId);check(r);const d=i.readCondition({conditionId:req.conditionId,locale:req.locale??'en'});check(d.status==='checked-fortune-envelope-condition');return structuredClone({status:'checked-fortune-life-lens-condition',...META,question:req.question,relevance:r,condition:d.condition});}catch{return fail('known-issued-lens-condition-required');}}});
 }catch{return fail('complete-issued-fortune-required');}
}
export function prepareFortuneLifeLens(birth,observation,options={}){
 try{
  const p=prepareFortuneReadingEnvelope(birth,observation,options);if(p.status!=='prepared-fortune-reading-envelope')return fail(p.reason);
  return Object.freeze({status:'prepared-fortune-life-lens',...META,issue(request={}){
   try{check(plain(request,['maxConditions']));const i=p.issue({maxConditions:request.maxConditions??256});if(i.status!=='issued-fortune-reading-envelope')return i;return projectIssuedFortuneLifeLens(i);
   }catch{return fail('complete-issued-fortune-required');}
  }});
 }catch{return fail('canonical-life-lens-required');}
}
