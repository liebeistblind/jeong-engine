import {HIDDEN_STEM_ROWS,HIDDEN_STEM_SLOTS,HIDDEN_STEM_PROFILE} from './hidden-stems.mjs';

export const NATAL_INTERACTION_PROFILE='kr-natal-interactions@3';

const RULES = [
 ["stem-combination","stem","Stem combination","天干五合",[["Gap Gi","Earth"],["Eul Gyeong","Metal"],["Byeong Sin","Water"],["Jeong Im","Wood"],["Mu Gye","Fire"]]],
 ["stem-clash","stem","Stem clash","天干四沖",["Gap Gyeong","Eul Sin","Byeong Im","Jeong Gye"]],
 ["six-harmony","branch","Six harmony","六合",["Ja Chuk","In Hae","Myo Sul","Jin Yu","Sa Sin","O Mi"]],
 ["six-clash","branch","Six clash","六沖",["Ja O","Chuk Mi","In Sin","Myo Yu","Jin Sul","Sa Hae"]],
 ["six-harm","branch","Six harm","六害",["Ja Mi","Chuk O","In Sa","Myo Jin","Sin Hae","Yu Sul"]],
 ["six-break","branch","Six break","六破",["Ja Yu","Chuk Jin","In Hae","Myo O","Sa Sin","Mi Sul"]],
 ["mutual-punishment","branch","Two-branch punishment","相刑",["Ja Myo"]],
 ["self-punishment","branch","Repeated-branch punishment","自刑",["Jin Jin","O O","Yu Yu","Hae Hae"]],
 ["punishment-pair","branch","Pair within a punishment trio","刑",["In Sa","Sa Sin","In Sin","Chuk Sul","Sul Mi","Chuk Mi"]],
 ["half-combination","branch","Half combination","半合",[["Sin Ja","Water"],["Ja Jin","Water"],["Hae Myo","Wood"],["Myo Mi","Wood"],["In O","Fire"],["O Sul","Fire"],["Sa Yu","Metal"],["Yu Chuk","Metal"]]],
 ["three-harmony","branch","Three harmony","三合",[["Sin Ja Jin","Water"],["Hae Myo Mi","Wood"],["In O Sul","Fire"],["Sa Yu Chuk","Metal"]]],
 ["seasonal-meeting","branch","Seasonal meeting","方合",[["In Myo Jin","Wood"],["Sa O Mi","Fire"],["Sin Yu Sul","Metal"],["Hae Ja Chuk","Water"]]],
 ["wonjin","branch","Wonjin","怨嗔",["Ja Mi","Chuk O","In Yu","Myo Sin","Jin Hae","Sa Sul"]],
 ["gwimun","branch","Gwimun","鬼門關殺",["Ja Yu","Chuk O","In Mi","Myo Sin","Jin Hae","Sa Sul"]],
 ["hidden-combination","branch","Hidden combination","暗合",["In Chuk","Ja Sul","O Hae","Myo Sin","In Mi"]],
 ["heavenly-net","branch","Heavenly Net","天羅",["Sul Hae"]],
 ["earthly-net","branch","Earthly Net","地網",["Jin Sa"]],
 ["three-wonders-heaven","stem","Three Wonders · Heaven","三奇貴人",["Gap Mu Gyeong"]],
 ["three-wonders-human","stem","Three Wonders · Human","三奇貴人",["Sin Im Gye"]],
 ["three-wonders-earth","stem","Three Wonders · Earth","三奇貴人",["Eul Byeong Jeong"]],
 ["punishment-trio","branch","Complete punishment trio","三刑",["In Sa Sin","Chuk Sul Mi"]]
];
const byKey=new Map();
const catalog=[];
for(const [id,kind,label,characters,patterns] of RULES)for(const raw of patterns){
 const [pattern,associatedPhase]=Array.isArray(raw)?raw:[raw,null];
 const signs=pattern.split(' ');
 const rule=Object.freeze({id,kind,label,characters,category:(['wonjin','gwimun','heavenly-net','earthly-net'].includes(id)||id.startsWith('three-wonders-'))?'symbolic-marker':'structural-relation',signs:Object.freeze(signs),associatedPhase});
 catalog.push(rule);
 const key=kind+':'+[...signs].sort().join(' ');
 byKey.set(key,[...(byKey.get(key)??[]),rule]);
}
export const NATAL_INTERACTION_RULES=Object.freeze(catalog);

/** A multiset lookup: repeated signs cannot fill two different group roles. */
export function natalInteractionRulesFor(kind,...signs){
 if(kind!=='stem'&&kind!=='branch')throw Error('Unknown sign layer: '+kind);
 if(signs.length!==2&&signs.length!==3)throw Error('Use a pair or trio.');
 return [...(byKey.get(kind+':'+[...signs].sort().join(' '))??[])];
}

export function hiddenCombinationEvidence(participants){
 const slots=p=>(HIDDEN_STEM_ROWS[p.sign]??[]).flatMap((sign,i)=>sign?[{position:p.position,sign,slot:HIDDEN_STEM_SLOTS[i]}]:[]);
 const [a,b]=participants.map(slots);
 return a.flatMap(one=>b.flatMap(two=>natalInteractionRulesFor('stem',one.sign,two.sign)
  .filter(r=>r.id==='stem-combination').map(r=>({participants:[one,two],associatedPhase:r.associatedPhase}))));
}

export function natalInteractionsForChart(pillars){
 const positions=['year','month','day','hour'];
 const known=positions.filter(p=>pillars[p]);
 const events=[];
 function collect(kind,keys){
  const participants=keys.map(position=>({position,sign:pillars[position][kind]}));
  for(const rule of natalInteractionRulesFor(kind,...participants.map(p=>p.sign))){
   const hidden=rule.id==='hidden-combination'?{hiddenProfile:HIDDEN_STEM_PROFILE,hiddenEvidence:hiddenCombinationEvidence(participants)}:{};
   events.push({...rule,...hidden,participants,status:'detected-only',adjacent:keys.every((k,i)=>!i||positions.indexOf(k)===positions.indexOf(keys[i-1])+1)});
  }
 }
 for(let i=0;i<known.length;i++)for(let j=i+1;j<known.length;j++){
  collect('stem',[known[i],known[j]]);
  collect('branch',[known[i],known[j]]);
  for(let k=j+1;k<known.length;k++){
   const keys=[known[i],known[j],known[k]];
   collect('branch',keys);
   collect('stem',keys);
  }
 }
 return {profile:NATAL_INTERACTION_PROFILE,unknownPositions:positions.filter(p=>!pillars[p]),events};
}
