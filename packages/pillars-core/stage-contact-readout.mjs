// Evidence-only localized readout. No default interpretation, outcome claim
// or unchecked chart identifiers. All display data comes from canonical APIs.
import {readStageContactClaim,readStageContactSummary} from './stage-contact-joint.mjs';
const stageIds=['growth','exposure','assuming-a-role','establishment','peak','easing','strain','closure','storage','discontinuity','formation','nurture'];
const grades=['sin-yak','so-yak','so-gang','jung-gang','sin-wang'];
const seasons=['wang','sang','hyu','su','sa'];
const roots=['exact-root','same-phase-root','no-matched-root'];
const positions=['year','month','day','hour'];
const langs={
 en:{title:'Stage, strength and contact sensitivity',basis:'These are symbolic model conditions, not probabilities or a prediction.',missing:'Not established',state:['Matches','Does not match','Unresolved'],stage:['Growth','Exposure','Assuming a role','Establishment','Peak','Easing','Strain','Closure','Storage','Discontinuity','Formation','Nurture'],grade:['Very weak','Weak','Moderately strong','Strong','Very strong'],season:['Prosperous','Supported','Resting','Constrained','Dormant'],root:['Exact stem root','Same-element root','No matching root'],pos:['Year','Month','Day','Hour'],kind:{stage:'Twelve Stages',strength:'Structural strength',season:'Seasonal standing',root:'Root evidence','thermal-direction':'Thermal distance','moisture-direction':'Moisture distance','strength-direction':'Structural strength change','strength-grade':'Structural grade after omission'},distance:['Closer to neutral','Farther from neutral','Same distance'],strength:['Increase','Decrease','Unchanged'],contact:'Checked physical contact',hypothesis:'The omitted positions are a model comparison, not an assertion that a contact caused a change.',stageProfiles:['Fire–Earth convention','Water–Earth convention'],models:['Ordered hidden-stem weights','Principal-stem emphasis','Reduced middle and carryover weights'],summary:(n,m)=>n+' charts · '+m+' convention-and-weight cells',conflict:'These conditions cannot all hold on any one checked cell.'},
 ko:{title:'십이운성·강약·합충 작용',basis:'명리 규칙에 따른 모형 비교입니다. 후보 수는 확률이나 실제 사건의 예측값이 아닙니다.',missing:'확인하지 못함',state:['조건 성립','조건 불성립','판단 보류'],stage:['장생','목욕','관대','건록','제왕','쇠','병','사','묘','절','태','양'],grade:['신약','소약','소강','중강','신왕'],season:['왕','상','휴','수','사'],root:['동일 천간에 통근','같은 오행에 통근','근거 없음'],pos:['년주','월주','일주','시주'],kind:{stage:'십이운성',strength:'구조적 강약',season:'계절의 왕쇠',root:'통근','thermal-direction':'한난 변화','moisture-direction':'조습 변화','strength-direction':'강약 변화','strength-grade':'가정 후 강약 등급'},distance:['중립에 가까워짐','중립에서 멀어짐','중립과의 거리 유지'],strength:['증가','감소','유지'],contact:'실제 성립한 합충 조건',hypothesis:'표시한 자리를 제외했을 때의 비교값입니다. 실제 합충으로 기운이 사라진다는 뜻은 아닙니다.',stageProfiles:['화토 동법','수토 동법'],models:['지장간 순위별 가중치','본기 강조','중기·여기 가중치 축소'],summary:(n,m)=>'명식 '+n+'개 · 기준별 비교 '+m+'개',conflict:'어느 하나의 동일한 명식·기준에서도 이 조건들을 함께 만족할 수 없습니다.'},
 ja:{title:'十二運・強弱・合と冲の作用',basis:'命理の規則に基づくモデル比較です。候補数は確率でも、実際の出来事の予測値でもありません。',missing:'確認できない',state:['条件に合う','条件に合わない','判定保留'],stage:['長生','沐浴','冠帯','建禄','帝旺','衰','病','死','墓','絶','胎','養'],grade:['身弱','やや弱い','やや強い','強い','身旺'],season:['旺','相','休','囚','死'],root:['同じ天干に通根','同じ五行に通根','該当する根なし'],pos:['年柱','月柱','日柱','時柱'],kind:{stage:'十二運',strength:'構造的な強弱',season:'季節の旺衰',root:'通根','thermal-direction':'寒暖の変化','moisture-direction':'燥湿の変化','strength-direction':'強弱の変化','strength-grade':'仮定後の強弱区分'},distance:['中立に近づく','中立から遠ざかる','中立との距離は同じ'],strength:['増加','減少','変化なし'],contact:'成立を確認した合・冲',hypothesis:'指定した位置を除いた場合の比較値です。実際に合や冲で気が失われたという意味ではありません。',stageProfiles:['火土同法','水土同法'],models:['蔵干の順序別の重み','本気を重視','中気・余気の重みを縮小'],summary:(n,m)=>'命式 '+n+' 件・基準別の比較 '+m+' 件',conflict:'同じ命式と基準の組み合わせでは、これらの条件をすべて満たせません。'}
};
const states=['supported','excluded','unresolved'],dist=['toward-zero','away-from-zero','unchanged-distance'],directions=['increase','decrease','unchanged'];
function value(c,k,v){if(v===null||v===undefined)return c.missing;const map=k==='stage'?[stageIds,c.stage]:k==='strength'||k==='strength-grade'?[grades,c.grade]:k==='season'?[seasons,c.season]:k==='root'?[roots,c.root]:k==='strength-direction'?[directions,c.strength]:[dist,c.distance];const i=map[0].indexOf(v);return i<0?c.missing:map[1][i];}
const status=(c,s)=>c.state[states.indexOf(s)]??c.missing;
export function stageContactReadout(result,{lang='en',selection=null}={}){
 if(!Object.hasOwn(langs,lang))return {status:'withheld',reason:'supported-locale-required'};
 const c=langs[lang],s=readStageContactSummary(result);
 if(s.status!=='checked-stage-contact-summary')return {status:'withheld',reason:'canonical-summary-required'};
 const out={status:'checked-stage-contact-readout',lang,title:c.title,basis:c.basis,summary:c.summary(s.candidateCount,s.cellCount),counts:states.map(k=>({state:k,label:status(c,k),count:s.totals[k]})),conflict:s.minimalConflict?{ids:s.minimalConflict,text:c.conflict}:null,selection:null};
 if(selection!==null){
  const x=readStageContactClaim(result,selection);if(x.status!=='checked-stage-contact-claim')return {status:'withheld',reason:'canonical-cell-required'};
  const profileIds=['ordered-roots-base','principal-emphasis','compact-middle-and-early'],stageProfiles=['kr-stage-fire-earth@1','kr-stage-water-earth@1'];
  const row={state:status(c,x.state),evidence:x.evidence.map(e=>({kind:e.kind,label:(e.position?c.pos[positions.indexOf(e.position)]+' · ':'')+c.kind[e.kind],value:value(c,e.kind,e.value),state:status(c,e.state)})),contact:{label:c.contact,state:status(c,x.contactState),hypothesis:c.hypothesis},after:x.after.map(e=>({kind:e.kind,label:c.kind[e.kind],value:value(c,e.kind,e.value),state:status(c,e.state)})),values:null};
  // IDs remain machine identifiers, never shown as untranslated UI copy.
  row.stageProfile=x.stageProfile;row.strengthProfile=x.strengthProfile;row.stageProfileLabel=c.stageProfiles[stageProfiles.indexOf(x.stageProfile)]??c.missing;row.strengthProfileLabel=c.models[profileIds.indexOf(x.strengthProfile)]??c.missing;
  if(x.contactSource){const a=x.contactSource;row.values={thermal:[a.climate.before.T,a.climate.after.T],moisture:[a.climate.before.M,a.climate.after.M],strength:[a.profile.before.numerator,a.profile.after.numerator],denominator:a.profile.before.denominator,omissionCount:a.omittedIds.length};}
  out.selection=row;
 }
 return out;
}
