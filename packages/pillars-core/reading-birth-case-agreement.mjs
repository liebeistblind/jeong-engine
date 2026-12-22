export const CAREER_BIRTH_CASE_PROFILE='jeong-career-birth-case-agreement@1';
export const QUESTION_BIRTH_CASE_PROFILE='jeong-question-birth-case-agreement@1';
const scopes=['background','nearTerm'];
const factorKey=({id,lane})=>id+'/'+lane;
const factorAt=(view,key)=>view.factors.find(x=>factorKey(x)===key);

// The background in this analysis is Seun + Wolun, not a possible or
// proxy Daeun. A checked lack of a factor requires both short levels.
function readingAt(view,key,scope){
 const factor=factorAt(view,key);
 const rows=factor?.[scope]??[];
 const levels=scope==='background'?['seun','wolun']:['ilun'];
 const checked=levels.every(level=>view.coverage.find(x=>x.level===level)?.status==='checked');
 const byRoot=new Set();
 for(const source of rows)for(const root of source.rootContext?.sources??[])
  byRoot.add(root.position);
 return {state:rows.length?'seen':checked?'not-seen':'unconfirmed',
  rootState:byRoot.size?'rooted':rows.some(source=>source.rootContext?.status==='root-unconfirmed')||!checked?'unconfirmed':'not-rooted',
  rootPositions:[...byRoot].sort()};
}

function movement(before,after){
 return before==='unconfirmed'||after==='unconfirmed'?'unconfirmed':
  before==='seen'?(after==='seen'?'continued':'ended'):
  after==='seen'?'appeared':'neither';
}

function directionAgreement(before,after){
 const result={continued:0,ended:0,appeared:0,neither:0,unconfirmed:0};
 const rootMovement={both:0,firstOnly:0,secondOnly:0,neither:0,unconfirmed:0};
 const trace=[];
 for(let i=0;i<before.length;i++){
  const a=before[i],b=after[i];
  const state=movement(a.state,b.state);
  result[state]++;
  const rooted=a.rootState==='unconfirmed'||b.rootState==='unconfirmed'?'unconfirmed':
   a.rootState==='rooted'?(b.rootState==='rooted'?'both':'firstOnly'):b.rootState==='rooted'?'secondOnly':'neither';
  rootMovement[rooted]++;
  trace.push({state,rooted,beforeRoots:a.rootPositions,afterRoots:b.rootPositions});
 }
 const distinct=Object.keys(result).filter(name=>result[name]);
 return {status:distinct.length===1?(distinct[0]==='unconfirmed'?'unconfirmed':'all-agree'):
  result.unconfirmed?'partly-unconfirmed':'depends-on-birth-case',
  commonMovement:distinct.length===1&&distinct[0]!=='unconfirmed'?distinct[0]:null,
  movements:result,rootMovement,trace};
}

function slotAt(view,key,scope,level,slot){
 const source=factorAt(view,key)?.[scope].find(x=>x.level===level&&x.slot===slot);
 if(source){
  const branch=source.branchContext;
  return {state:'seen',roleId:source.roleId,stem:source.stem,branch:branch?{
   position:branch.position,natal:branch.natal,observed:branch.observed,rules:branch.rules.map(x=>x.id).sort(),
  }:null};
 }
 return {state:view.coverage.find(x=>x.level===level)?.slotsChecked?.includes(slot)?'not-seen':'unconfirmed'};
}
function anchorContextState(before,after){
 if(before.state==='unconfirmed'||after.state==='unconfirmed')return 'unconfirmed';
 if(before.state!=='seen'||after.state!=='seen'||before.roleId!==after.roleId||before.stem!==after.stem)
  return 'role-not-retained';
 const a=before.branch,b=after.branch;
 if(!a?.observed||!b?.observed||!a.natal||a.natal!==b.natal||a.position!==b.position)
  return 'unconfirmed';
 if(a.rules.join('/')!==b.rules.join('/'))return 'rules-changed';
 if(a.rules.length&&a.observed!==b.observed)return 'witness-changed';
 return 'no-checked-change';
}

function slotAgreement(cases,factor,scope){
 const levels=scope==='background'?['seun','wolun']:['ilun'];
 return levels.flatMap(level=>['visible','principal'].flatMap(slot=>{
  const groups=new Map();
  for(const c of cases){
   const before=slotAt(c.before,factor,scope,level,slot),after=slotAt(c.after,factor,scope,level,slot);
   const key=JSON.stringify([before,after]);
   const group=groups.get(key)??{before,after,cases:0};
   group.cases++;groups.set(key,group);
  }
  const variants=[...groups.values()].sort((a,b)=>b.cases-a.cases);
  const counts={'rules-changed':0,'witness-changed':0,'no-checked-change':0,'role-not-retained':0,unconfirmed:0};
  for(const {before,after,cases:count} of variants)counts[anchorContextState(before,after)]+=count;
  const anchorContext=counts['rules-changed']||counts['witness-changed']?counts:null;
  return variants.some(g=>g.before.state==='seen'||g.after.state==='seen')?
   [{level,slot,variants,...(anchorContext?{anchorContext}:{})}]:[];
 }));
}

/** Every observation pair uses one and the same complete feasible birth case.
 * Counts describe distinct chart scenarios, never likelihood of a birth time. */
export function summarizeCareerBirthCases(cases){
 return summarizeQuestionBirthCases(cases,'career-transition');
}

export function summarizeQuestionBirthCases(cases,id){
 const base={profile:id==='career-transition'?CAREER_BIRTH_CASE_PROFILE:QUESTION_BIRTH_CASE_PROFILE,scope:{background:['seun','wolun'],nearTerm:['ilun'],daeun:'not-evaluated'}};
 if(!Array.isArray(cases)||!cases.length)return {...base,status:'unavailable',cases:0,factors:[]};
 const coverageSignature=reading=>JSON.stringify(reading?.natal?.coverage);
 const definitionSignature=reading=>Array.isArray(reading?.factors)?
  JSON.stringify(reading.factors.map(factorKey).sort()):null;
 const defined=definitionSignature(cases[0].before);
 const valid=defined&&cases.every(x=>x.before?.id===id&&x.after?.id===id&&
  definitionSignature(x.before)===defined&&definitionSignature(x.after)===defined&&
  coverageSignature(x.before)===coverageSignature(x.after)&&
  JSON.stringify(x.before.natal.questionAnchor)===JSON.stringify(x.after.natal.questionAnchor)&&
  x.before.natal.dayStem===x.after.natal.dayStem&&JSON.stringify(x.before.natal.roles)===JSON.stringify(x.after.natal.roles)&&
  JSON.stringify(x.before.natal.rootRoster)===JSON.stringify(x.after.natal.rootRoster));
 if(!valid)return {...base,status:'unavailable',cases:0,factors:[]};
 return {...base,status:'conditional',cases:cases.length,factors:cases[0].before.factors.map(({id,lane})=>({
  id,lane,...Object.fromEntries(scopes.map(scope=>[scope,{
   ...directionAgreement(cases.map(c=>readingAt(c.before,factorKey({id,lane}),scope)),cases.map(c=>readingAt(c.after,factorKey({id,lane}),scope))),
   slotAgreement:slotAgreement(cases,factorKey({id,lane}),scope),
  }])),
 }))};
}
