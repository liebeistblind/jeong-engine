export const CAREER_BIRTH_CASE_PROFILE='jeong-career-birth-case-agreement@1';
const scopes=['background','nearTerm'];

// The background in this analysis is Seun + Wolun, not a possible or
// proxy Daeun. A checked lack of a factor requires both short levels.
function readingAt(view,id,scope){
 const factor=view.factors.find(x=>x.id===id);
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

/** Every observation pair uses one and the same complete feasible birth case.
 * Counts describe distinct chart scenarios, never likelihood of a birth time. */
export function summarizeCareerBirthCases(cases){
 const base={profile:CAREER_BIRTH_CASE_PROFILE,scope:{background:['seun','wolun'],nearTerm:['ilun'],daeun:'not-evaluated'}};
 if(!Array.isArray(cases)||!cases.length)return {...base,status:'unavailable',cases:0,factors:[]};
 const valid=cases.every(x=>x.before?.id==='career-transition'&&x.after?.id==='career-transition'&&
  x.before.natal.dayStem===x.after.natal.dayStem&&JSON.stringify(x.before.natal.roles)===JSON.stringify(x.after.natal.roles)&&
  JSON.stringify(x.before.natal.rootRoster)===JSON.stringify(x.after.natal.rootRoster));
 if(!valid)return {...base,status:'unavailable',cases:0,factors:[]};
 return {...base,status:'conditional',cases:cases.length,factors:cases[0].before.factors.map(({id,lane})=>({
  id,lane,...Object.fromEntries(scopes.map(scope=>[scope,directionAgreement(cases.map(c=>readingAt(c.before,id,scope)),cases.map(c=>readingAt(c.after,id,scope)))])),
 }))};
}
