export const RELATIONSHIP_READING_PROFILE='jeong-grounded-relationship-overview@5';

const cuePrompts=Object.freeze({
 'stem-combination':'Name one decision or task that would benefit from working together.',
 'six-harmony':'Identify one expectation you both share instead of assuming it is understood.',
 'half-combination':'Check what extra support would help a shared plan work in practice.',
 'stem-clash':'Compare how each of you would start the same task before choosing an approach.',
 'six-clash':'Agree on what to do when your plans or preferred pace differ.',
 'six-harm':'Ask about a need that could be easy to miss rather than guessing it.',
 'six-break':'Name a small expectation that could become a repeated misunderstanding.',
 'mutual-punishment':'Notice which repeated response keeps the disagreement going.',
 'self-punishment':'Ask what each of you can do differently if the same pattern keeps returning.',
 'punishment-pair':'Agree on a way to interrupt a recurring disagreement without blaming the other person.',
});
const pairedCueQuestions=Object.freeze({
 communication:'Think of one exchange that partly worked. What wording helped you understand each other, and which part would you ask about instead of interpreting it?',
 collaboration:'Pick a shared handoff. Which part works well enough to keep, and who makes the final call if the deadline or plan changes?',
 friends:'Name one routine you both enjoy. How could each person ask for a change without losing the part you want to keep?',
 family:'Which part of one family routine feels supportive, and how could someone ask to opt out of another part without having to justify themselves?',
 partners:'Think of one way you offer help. What feels welcome to both of you, and when would each of you rather be asked before the other steps in?',
 'partners-dating':'Choose something you both enjoyed. Would you each like to make the next plan in the same way?',
 'partners-commitment':'What part of the plan already works? Where would a separate agreement make expectations clearer?',
 'partners-repair':'What helped the last conversation go better? What would you like each other to do differently next time?',
 mentoring:'Name one kind of feedback that helps. Which part should stay available, and where could the learner try a different approach or say no?',
 care:'What kind of help is genuinely useful in one situation, and what limit would let both people keep offering or receiving it without pressure?',
});
const acrossAxesQuestions=Object.freeze({
 communication:'Pick one exchange. What did you agree on in words, and what practical expectation would you check separately?',
 collaboration:'Pick a shared task. What are you already aligned on, and what would you settle separately about availability, tools or responsibility?',
 friends:'Pick a plan you both liked. What made it appealing, and which practical detail would you confirm before making the next plan?',
 family:'Choose a family plan you both support. Which parts do you agree on, and what unspoken limit might change how you carry it out?',
 partners:'Name one decision you agree on. Would it help to discuss timing, privacy or support separately from the decision itself?',
 'partners-dating':'What did you like about the conversation, and what would you confirm separately about the next plan?',
 'partners-commitment':'Which goal do you both want, and what practical conditions need their own agreement?',
 'partners-repair':'What did you each hear, and what change in behavior would show that you understood each other?',
 mentoring:'Agree on one learning goal. What does each of you need to check separately about feedback, practice time or independence?',
 care:'Think of one kind of help you both welcome. What separate agreement about time or consent would make it easier in practice?',
});
const firstPositions=['day','month','hour','year'];
const compare=(a,b)=>a===b?0:a<b?-1:1;
const rank=row=>[row.aPosition,row.bPosition].filter(x=>x==='day').length*-1;
function chartKey(pairs,side){
 const signatures=new Map();
 const sidePosition=side==='left'?'aPosition':'bPosition';
 for(const pair of pairs){
  const position=pair[sidePosition];
  if(!signatures.has(position))signatures.set(position,[pair.stem?.[side]??null,pair.branch?.[side]??null]);
 }
 return JSON.stringify(firstPositions.map(position=>signatures.get(position)??null));
}

function orderFor(pairs){
 const aFirst=compare(chartKey(pairs,'left'),chartKey(pairs,'right'))<=0;
 const key=row=>{
  const a=firstPositions.indexOf(row.aPosition),b=firstPositions.indexOf(row.bPosition);
  return [Math.min(a,b),Math.max(a,b),row.axis??'',row.id??'',aFirst?a:b].join(':');
 };
 return (a,b)=>rank(a)-rank(b)||compare(key(a),key(b));
}
const cite=(aPosition,bPosition,axis,signs,rule)=>({aPosition,bPosition,axis,signs,id:rule.id,label:rule.label,prompt:cuePrompts[rule.id]});

/** Describe the visible Day Stem operation once, independently of who is listed first. */
export function visibleDayPhaseBridge(roles){
 const first=roles?.aFromB?.role,reverse=roles?.bFromA?.role;
 if(!first||!reverse)return null;
 const a={chart:'A',stem:first.day.stem,phase:first.day.element};
 const b={chart:'B',stem:reverse.day.stem,phase:reverse.day.element};
 if(first.relation==='same-phase')return {kind:'same-phase',a,b};
 switch(first.relation){
  case 'day-generates-target':return {kind:'generation',from:a,to:b};
  case 'target-generates-day':return {kind:'generation',from:b,to:a};
  case 'day-restrains-target':return {kind:'restraint',from:a,to:b};
  case 'target-restrains-day':return {kind:'restraint',from:b,to:a};
  default:return null;
 }
}

/** Preserve the reference direction and two target sources. */
export function relationshipPerspectiveRoles(roles){
 if(!roles)return [];
 return [['aFromB','A','B'],['bFromA','B','A']].map(([direction,reference,other])=>{
  const row=roles[direction],visible=row.role??null,hidden=row.principal?.role??null;
  return {direction,reference,other,anchor:row.anchor??null,visible,hidden,
   visibleStem:row.target??null,hiddenBranch:row.principal?.branch??null,hiddenStem:row.principal?.stem??null,
   comparison:visible&&hidden?(visible.id===hidden.id?'same-role':'different-role'):
    visible?'visible-only':hidden?'hidden-only':'withheld'};
 });
}

function selectedPair(pairs,a,b,axis){
 const row=pairs.find(row=>row.aPosition===a&&row.bPosition===b)?.[axis];
 return row?.left&&row?.right?[row.left,row.right]:null;
}

function natalContextFor(item,baseline,pairs){
 if(!item||!baseline)return null;
 const signs=selectedPair(pairs,item.aPosition,item.bPosition,item.axis);
 if(!signs)return null;
 const signature=signs=>JSON.stringify([...signs].sort());
 const selected=signature(signs);
 const side=(chart,position,sign)=>({
  position,sign,withheld:baseline[chart].withheld,
  rules:baseline[chart].checked.filter(row=>row.kind===item.axis&&
   row.participants.some(p=>p.position===position&&p.sign===sign)).map(row=>({
    id:row.id,label:row.label,participants:row.participants,
    relationToCue:row.id!==item.id?'other-rule':
     signature(row.participants.map(p=>p.sign))===selected?'same-rule-same-signs':'same-rule-different-signs',
   })),
 });
 return {a:side('a',item.aPosition,signs[0]),b:side('b',item.bPosition,signs[1])};
}

/** Pick traceable illustrations, never the strongest matches or predictions. */
export function relationshipReading({temperature,birthClocks,reflection,pairs=[],natalContext}){
 const order=orderFor(pairs);
 const selections={};
 for(const lane of ['warmth','adjustment']){
  const rows=temperature.cues[lane].flatMap(row=>row.positions.map(item=>
   cite(item.a,item.b,row.axis,selectedPair(pairs,item.a,item.b,row.axis)??row.signs,row)));
  selections[lane]=rows.sort(order)[0]??null;
 }
 const mixed=temperature.mixedLocations;
 const same=[...mixed.atSameAxis].sort(order)[0];
 const cross=[...mixed.acrossAxes].sort(order)[0];
 let connection='separate-or-single';
 if(same){
  for(const lane of ['warmth','adjustment']){
   selections[lane]=cite(same.aPosition,same.bPosition,same.axis,[same.signA,same.signB],same[lane][0]);
  }
  connection='same-axis';
 }else if(cross){
  for(const lane of ['warmth','adjustment']){
   const side=[cross.stem,cross.branch].find(row=>row[lane].length);
   if(side)selections[lane]=cite(cross.aPosition,cross.bPosition,side.axis,[side.signA,side.signB],side[lane][0]);
  }
  connection='same-position-pair';
 }
 // Keep all other cues of the same kind at the selected axis and position pair.
 // A cue from another pair, even with the same signs, is not companion evidence.
 const companionRules=Object.fromEntries(['warmth','adjustment'].map(lane=>{
  const main=selections[lane];
  const rest=main?temperature.cues[lane].filter(row=>row.axis===main.axis&&row.id!==main.id&&
   row.positions.some(({a,b})=>a===main.aPosition&&b===main.bPosition)): [];
  return [lane,rest.map(({id,label})=>({id,label})).sort((a,b)=>compare(a.id,b.id))];
 }));
 const possible=Object.entries(birthClocks).filter(([,clock])=>clock?.status!=='resolved').map(([key])=>key);
 const {known,total,withheld}=temperature.cueCoverage;
 // Shared positions can connect two distinct checks, not make them one sign rule.
 const contextPrompt=connection==='same-axis'&&Object.hasOwn(pairedCueQuestions,reflection.id)?
  {basis:'same-sign-pair',question:pairedCueQuestions[reflection.id]}:
  connection==='same-position-pair'&&Object.hasOwn(acrossAxesQuestions,reflection.id)?
   {basis:'same-positions-different-axes',question:acrossAxesQuestions[reflection.id]}:
   {basis:'chosen-context',question:reflection.prompt};
 const natalPrecedent=Object.fromEntries(Object.entries(selections).map(([lane,item])=>[lane,natalContextFor(item,natalContext,pairs)]));
 return {profile:RELATIONSHIP_READING_PROFILE,connection,examples:selections,companionRules,natalPrecedent,context:reflection,contextPrompt,
  scope:{known,total,withheld,unresolvedClocks:possible}};
}
