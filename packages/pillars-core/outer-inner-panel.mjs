import {prepareOuterInnerEvidence} from './outer-inner-evidence.mjs';
import {outerInnerReadout} from './outer-inner-readout.mjs';
const positions=['hour','day','month','year'],roles=['principal','intermediate','carryover'];
const copy={
 en:{title:'Visible and hidden stems β',intro:'Compare the visible and hidden stems in one pillar. Counts are not probabilities or personality diagnoses.',compactHint:'Each count is a chart count. Choose a chart for its positional evidence.',checkedChart:'Checked chart',position:'Pillar',role:'Hidden stem',chart:'Chart',all:'All possible charts',candidate:'Chart',allRoles:'All hidden stems',dayRef:'Day Stem (reference)',unknown:'A complete chart could not be checked.',stale:'Birth details changed. Calculate the chart again.',missing:'No hidden stem in this position',same:'Positions with the same stem',opposite:'Same element, opposite polarity',none:'None',count:'charts',expose:{year:'Year',month:'Month',day:'Day',hour:'Hour'},pos:{year:'Year Pillar',month:'Month Pillar',day:'Day Pillar',hour:'Hour Pillar'},roles:{principal:'Principal',intermediate:'Intermediate',carryover:'Carryover'},rel:{'same-stem':'Same stem','same-phase-opposite-polarity':'Same element, opposite polarity','visible-generates-hidden':'Visible generates hidden','visible-restrains-hidden':'Visible restrains hidden','hidden-restrains-visible':'Hidden restrains visible','hidden-generates-visible':'Hidden generates visible'},gods:{peer:'Peer',rival:'Rival','eating-god':'Eating God','hurting-officer':'Hurting Officer','indirect-wealth':'Indirect Wealth','direct-wealth':'Direct Wealth','seven-killings':'Seven Killings','direct-officer':'Direct Officer','indirect-resource':'Indirect Resource','direct-resource':'Direct Resource'},polarity:'Branch and principal stem use opposite polarities.'},
 ko:{title:'천간·지장간 표리 (베타)',intro:'기둥의 천간과 지장간을 비교합니다. 후보 수는 확률이 아니며 성격을 단정하지 않습니다.',compactHint:'숫자는 명식 후보 수입니다. 후보를 선택하면 세부 근거를 볼 수 있습니다.',checkedChart:'확정 명식',position:'기둥',role:'지장간',chart:'명식',all:'모든 명식 후보',candidate:'후보',allRoles:'지장간 전체',dayRef:'일간(기준)',unknown:'완전한 명식을 확인할 수 없습니다.',stale:'출생 정보가 바뀌었습니다. 명식을 다시 조회하세요.',missing:'이 자리에 해당 지장간 없음',same:'동일 천간이 있는 자리',opposite:'같은 오행·다른 음양',none:'없음',count:'개 명식',expose:{year:'년간',month:'월간',day:'일간',hour:'시간'},pos:{year:'년주',month:'월주',day:'일주',hour:'시주'},roles:{principal:'본기',intermediate:'중기',carryover:'여기'},rel:{'same-stem':'같은 천간','same-phase-opposite-polarity':'같은 오행·다른 음양','visible-generates-hidden':'천간이 지장간을 생함','visible-restrains-hidden':'천간이 지장간을 극함','hidden-restrains-visible':'지장간이 천간을 극함','hidden-generates-visible':'지장간이 천간을 생함'},gods:{peer:'비견',rival:'겁재','eating-god':'식신','hurting-officer':'상관','indirect-wealth':'편재','direct-wealth':'정재','seven-killings':'편관','direct-officer':'정관','indirect-resource':'편인','direct-resource':'정인'},polarity:'지지 자체와 본기의 음양이 서로 다릅니다.'},
 ja:{title:'天干・蔵干の表裏 β',intro:'同じ柱の天干と蔵干を比較します。候補数は確率ではなく、性格も断定しません。',compactHint:'数字は命式の候補数です。候補を選ぶと詳しい根拠を確認できます。',checkedChart:'確定した命式',position:'柱',role:'蔵干',chart:'命式',all:'すべての命式候補',candidate:'候補',allRoles:'すべての蔵干',dayRef:'日干（基準）',unknown:'完全な命式を確認できません。',stale:'出生情報が変わりました。命式を再計算してください。',missing:'該当する蔵干なし',same:'同じ天干の位置',opposite:'同じ五行・異なる陰陽',none:'なし',count:'件',expose:{year:'年干',month:'月干',day:'日干',hour:'時干'},pos:{year:'年柱',month:'月柱',day:'日柱',hour:'時柱'},roles:{principal:'本気',intermediate:'中気',carryover:'余気'},rel:{'same-stem':'同じ天干','same-phase-opposite-polarity':'同じ五行・異なる陰陽','visible-generates-hidden':'天干が蔵干を生じる','visible-restrains-hidden':'天干が蔵干を剋する','hidden-restrains-visible':'蔵干が天干を剋する','hidden-generates-visible':'蔵干が天干を生じる'},gods:{peer:'比肩',rival:'劫財','eating-god':'食神','hurting-officer':'傷官','indirect-wealth':'偏財','direct-wealth':'正財','seven-killings':'偏官','direct-officer':'正官','indirect-resource':'偏印','direct-resource':'印綬'},polarity:'地支自体と本気の陰陽が異なります。'}
};
const el=(tag,cls)=>{const x=document.createElement(tag);if(cls)x.className=cls;return x;};
export function renderOuterInnerPanel(birth,{localText,pillar,resultSign,isCurrent}){
 if(!birth)return null;
 const t=(tag,k,cls)=>localText(tag,l=>copy[l][k],cls),txt=(tag,f,cls)=>localText(tag,l=>f(copy[l],l),cls),p=el('details','calendar-trace outer-inner-panel');p.dataset.outerInnerPanel='';
 p.append(t('summary','title'),t('p','intro','marker-lens'));
 const controls=el('div','outer-inner-controls'),result=el('div','outer-inner-result');
 const select=(field,values,label)=>{const s=el('select');s.dataset.outerInnerField=field;for(const v of values){const o=txt('option',(c,l)=>label(v,c,l));o.value=v;s.append(o);}return s;};
 const label=(k,s)=>{const d=el('label');d.append(t('span',k),s);return d;};
 const position=select('position',positions,(v,c,l)=>l==='en'?c.expose[v]:c.pos[v]);position.value='day';
 const role=select('role',[...roles,'all'],(v,c,l)=>l==='en'?({principal:'Principal',intermediate:'Middle',carryover:'Carryover',all:'All stems'})[v]:v==='all'?(l==='ja'?'全蔵干':'전체'):c.roles[v]);role.value='principal';
 const candidate=select('candidate',['all'],(v,c)=>c.all);
 controls.append(label('position',position),label('role',role),label('chart',candidate));
 p.append(controls,result);result.setAttribute('aria-live','polite');result.dataset.outerInnerResult='';
 let model=null,initialized=false;
 const source=structuredClone(birth);
 const num=(c,l,a,n)=>l==='en'?a+'/'+n+' '+c.count:l==='ko'?n+'개 중 '+a+'개 명식':n+'件中'+a+'件';
 const sign=(stem,l)=>resultSign(stem,'stem',l),exposure=(xs,c)=>xs.length?[...xs].reverse().map(x=>c.expose[x]).join(' · '):c.none;
 function render(){
  result.replaceChildren();delete result.dataset.candidateCount;
  if(!isCurrent()){result.append(t('p','stale','marker-lens'));return;}
  if(!model||model.status!=='prepared-outer-inner-evidence'){result.append(t('p','unknown','marker-lens'));return;}
  const v=outerInnerReadout(model,{selectedSignature:candidate.value==='all'?null:candidate.value});
  if(v.status!=='checked-outer-inner-readout'){result.append(t('p','unknown','marker-lens'));return;}
  result.dataset.candidateCount=String(v.candidateCount);
  if(v.selectedSignature)result.append(txt('p',(c,l)=>v.selectedSignature.split('|').reverse().map(x=>pillar(x,l)).join(' · '),'marker-lens'));
  const row=v.positions.find(x=>x.position===position.value);
  for(const key of role.value==='all'?roles:[role.value]){
   const h=row.hidden.find(x=>x.role===key),compact=!v.selectedSignature&&h.alternatives.length>1,section=el('section','outer-inner-role');section.dataset.outerInnerRole=key;
   section.append(txt('h5',c=>c.roles[key]));
   if(compact)section.append(t('p','compactHint','outer-inner-compact-hint marker-lens'));
   const list=el('ul','outer-inner-variants'+(compact?' outer-inner-compact':''));
   for(const a of h.alternatives){
    const li=el('li');li.dataset.outerInnerWitnessCount=String(a.count);li.dataset.outerInnerWitnesses=a.witnesses.join(',');li.append(txt('span',(c,l)=>compact?a.count+'/'+v.candidateCount:num(c,l,a.count,v.candidateCount),'outer-inner-count'));
    const x=a.value;if(!x){li.dataset.outerInnerAbsent='';li.append(t('p','missing'));list.append(li);continue;}
    li.append(txt('p',(c,l)=>pillar(x.outerStem+' '+x.branch,l)+' ('+(x.dayReference?c.dayRef:c.gods[x.outerDayRole])+') / '+sign(x.hiddenStem,l)+' ('+c.gods[x.hiddenDayRole]+')','outer-inner-pair'),txt('p',c=>c.rel[x.relation],'outer-inner-relation'));
    if(!compact){const dl=el('dl','outer-inner-exposures');dl.append(t('dt','same'),txt('dd',c=>exposure(x.exactExposure,c)),t('dt','opposite'),txt('dd',c=>exposure(x.oppositeExposure,c)));li.append(dl);
     if(x.bodyUsePolarity==='opposite-polarity')li.append(t('p','polarity','marker-lens'));}
    list.append(li);
   }
   section.append(list);result.append(section);
  }
 }
 p.addEventListener('toggle',()=>{if(!p.open||initialized)return;initialized=true;model=prepareOuterInnerEvidence(source);if(model.status==='prepared-outer-inner-evidence'){if(source.birthTime&&model.candidateCount===1){const option=t('option','checkedChart');option.value='all';candidate.replaceChildren(option);candidate.disabled=true;}else for(const [i,r] of model.overview().rows.entries()){const o=txt('option',(c,l)=>c.candidate+' '+String(i+1)+' · '+pillar(r.signature.split('|')[3],l));o.value=r.signature;candidate.append(o);}}render();});
 for(const e of [position,role,candidate])e.addEventListener('change',render);
 return p;
}
