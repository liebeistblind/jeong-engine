import {reviewKoreanOrthographicName} from './korean-name-onsets.mjs';
import {prepareKoreanNameNatalEvidence} from './korean-name-natal-contact.mjs';
const copy={
 en:{title:'Korean name spelling (beta)',intro:'Enter the Hangul spelling of a name. The five phases follow a symbolic initial-letter profile, not a prediction or a guess at pronunciation.',family:'Family name (optional)',given:'Given name',additional:'Additional name (optional)',order:'Family, given, additional',submit:'Compare Hangul initials',invalid:'Enter at least one given-name syllable.',syllable:'Syllable',initial:'Initial letter',phase:'Symbolic phase',basis:'Basis',link:'Flow to next syllable',historical:'Historical family',proposed:'Modern extension',unresolved:'Unresolved',silent:'No consonant onset in modern speech',practice:'Spelling only; no birth chart has been applied.',birth:'Compare with confirmed birth chart',unverified:'The birth-chart evidence is unresolved. The spelling result is unchanged.',chooseSyllable:'Name syllable',kind:'Physical evidence',position:'Birth position',any:'All positions',add:'Add condition',remove:'Remove',clear:'Clear conditions',dup:'Choose a distinct condition (up to four).',candidate:'Birth-chart candidate',all:'All candidates',matches:'Matches',joint:'All conditions together',conflict:'Incompatible conditions',noMatch:'No matching physical witness',note:'Candidate counts are not probabilities or a name-quality score. The name does not add a literal element to the birth chart.',types:{'visible-stem':'Visible stem','visible-branch':'Visible branch',hidden:'Hidden stem','exact-rooted-stem':'Visible stem with exact root','same-phase-rooted-stem':'Visible stem with same-phase root','exact-exposed-hidden':'Hidden stem with exact non-Day exposure','same-phase-exposed-hidden':'Hidden stem with same-phase non-Day exposure'},positions:{year:'Year',month:'Month',day:'Day',hour:'Hour'},phaseNames:{Wood:'Wood',Fire:'Fire',Earth:'Earth',Metal:'Metal',Water:'Water'},relations:{'same-phase':'Same phase','forward-generation':'Generation','forward-restraint':'Restraint','reverse-generation':'Reverse generation','reverse-restraint':'Reverse restraint',unresolved:'Unresolved'}},
 ko:{title:'한글 이름 분석 (베타)',intro:'이름을 한글로 입력하면 초성에 따른 상징적 오행을 살펴볼 수 있습니다. 실제 발음의 변화를 추정하거나 미래를 예측하지 않습니다.',family:'성 (선택)',given:'이름',additional:'추가 이름 (선택)',order:'성, 이름, 추가 이름 순서',submit:'초성 오행 분석',invalid:'이름을 한 글자 이상 입력하세요.',syllable:'글자',initial:'초성',phase:'오행',basis:'분류 기준',link:'다음 글자와의 관계',historical:'전통 분류',proposed:'현대 확장 가설',unresolved:'미확정',silent:'현대 발음에서는 초성 자음 없음',practice:'이름 자체만 분석했습니다. 아직 명식을 적용하지 않았습니다.',birth:'원국과 오행 관계 비교',unverified:'확인할 수 없는 출생 정보가 있어 원국 비교를 보류합니다. 이름 분석은 그대로 표시합니다.',chooseSyllable:'이름 글자',kind:'원국 근거',position:'원국 위치',any:'모든 위치',add:'조건 추가',remove:'삭제',clear:'모두 지우기',dup:'서로 다른 조건을 최대 네 개까지 추가할 수 있습니다.',candidate:'명식 후보',all:'모든 후보',matches:'개별 성립',joint:'모든 조건 동시 성립',conflict:'함께 성립할 수 없는 조건',noMatch:'이 명식에는 해당 근거가 없습니다.',note:'후보 개수는 확률이나 이름의 점수가 아닙니다. 이름이 실제로 원국의 오행을 늘린다는 뜻도 아닙니다.',types:{'visible-stem':'천간','visible-branch':'지지',hidden:'지장간','exact-rooted-stem':'천간과 동일 천간 통근','same-phase-rooted-stem':'천간과 같은 오행 통근','exact-exposed-hidden':'지장간의 동일 천간 투출 (일간 제외)','same-phase-exposed-hidden':'지장간의 같은 오행 투출 (일간 제외)'},positions:{year:'년주',month:'월주',day:'일주',hour:'시주'},phaseNames:{Wood:'목',Fire:'화',Earth:'토',Metal:'금',Water:'수'},relations:{'same-phase':'동일 오행','forward-generation':'상생','forward-restraint':'상극','reverse-generation':'역상생','reverse-restraint':'역상극',unresolved:'미확정'}},
 ja:{title:'ハングルの名前分析（ベータ版）',intro:'ハングル表記を入力すると、文字の初声に基づく象徴的な五行を確認できます。実際の発音の変化や未来を推定するものではありません。',family:'姓（任意）',given:'名前',additional:'追加の名前（任意）',order:'姓、名前、追加の名前の順',submit:'初声の五行を分析',invalid:'名前を一文字以上入力してください。',syllable:'文字',initial:'初声',phase:'五行',basis:'分類の根拠',link:'次の文字との関係',historical:'伝統的な分類',proposed:'現代的な拡張仮説',unresolved:'未確定',silent:'現代の発音では初声子音なし',practice:'名前の表記のみを分析しました。命式は適用していません。',birth:'命式との五行の関係',unverified:'出生情報が未確定のため、命式との比較を保留します。名前の分析は変わりません。',chooseSyllable:'名前の文字',kind:'命式の根拠',position:'命式内の位置',any:'すべての位置',add:'条件を追加',remove:'削除',clear:'すべて削除',dup:'異なる条件を四つまで追加できます。',candidate:'命式候補',all:'すべての候補',matches:'個別に成立',joint:'すべての条件が同時に成立',conflict:'両立しない条件',noMatch:'この命式に該当する根拠はありません。',note:'候補の数は確率や名前の点数ではありません。名前が実際に命式の五行を増やすという意味でもありません。',types:{'visible-stem':'天干','visible-branch':'地支',hidden:'蔵干','exact-rooted-stem':'天干と同じ干の通根','same-phase-rooted-stem':'天干と同じ五行の通根','exact-exposed-hidden':'蔵干と同じ干の透出（日干を除く）','same-phase-exposed-hidden':'蔵干と同じ五行の透出（日干を除く）'},positions:{year:'年柱',month:'月柱',day:'日柱',hour:'時柱'},phaseNames:{Wood:'木',Fire:'火',Earth:'土',Metal:'金',Water:'水'},relations:{'same-phase':'同じ五行','forward-generation':'相生','forward-restraint':'相剋','reverse-generation':'逆方向の相生','reverse-restraint':'逆方向の相剋',unresolved:'未確定'}}
};
const positions=['year','month','day','hour'];
const kinds=Object.keys(copy.en.types);
const locale=()=>copy[document.documentElement.lang]??copy.en;
const el=(tag,text)=>{const n=document.createElement(tag);if(text!=null)n.textContent=text;return n;};
const qkey=q=>[q.rowIndex,q.kind,q.position].join('/');
export function mountKoreanNamePanel(after){
 const pane=el('details');pane.className='hidden-card korean-name-panel';pane.dataset.koreanNamePanel='';pane.hidden=true;
 const texts=new WeakMap(),set=(node,fn)=>{texts.set(node,fn);node.textContent=fn(locale());return node;},txt=(tag,key)=>set(el(tag),l=>l[key]);
 const summary=txt('summary','title'),intro=txt('p','intro');intro.className='marker-lens';pane.append(summary,intro);
 const form=el('div');form.className='korean-name-fields';const fields={};
 for(const key of ['family','given','additional']){const label=el('label'),input=el('input');input.type='text';input.maxLength=40;input.autocomplete='off';input.dataset.koreanNameField=key;fields[key]=input;label.append(txt('span',key),input);form.append(label);}
 const order=txt('p','order');order.className='marker-lens';const submit=txt('button','submit');submit.type='button';submit.dataset.koreanNameCompare='';pane.append(form,order,submit);
 const output=el('div'),status=el('p'),natal=el('div');status.setAttribute('role','status');output.dataset.koreanNameResult='';natal.dataset.koreanNameNatal='';pane.append(status,output,natal);after.after(pane);
 let context=null,domainKey='',name=null,prepared=null,conditions=[];
 function relabel(){for(const n of pane.querySelectorAll('*')){const f=texts.get(n);if(f)n.textContent=f(locale());}}
 document.addEventListener('jeong:site-language',relabel);
 function wipe(){name=null;prepared=null;conditions=[];output.replaceChildren();natal.replaceChildren();status.replaceChildren();}
 function setContext({birth=null,practice=false,visible=false,inert=false}={}){
  const next=JSON.stringify({birth:practice?null:birth,practice});if(next!==domainKey){domainKey=next;context=practice?null:birth;wipe();}
  pane.hidden=!visible;pane.inert=inert;
 }
 function showSpelling(){
  const table=el('table');table.className='korean-name-table';const thead=el('thead'),r=el('tr');for(const k of ['syllable','initial','phase','basis','link'])r.append(txt('th',k));thead.append(r);table.append(thead);const tbody=el('tbody');
  for(const [i,v] of name.rows.entries()){const tr=el('tr');tr.dataset.koreanNameRow=String(i);const c=el('span',v.character);c.lang='ko';const onset=el('span',v.onset??'—');onset.lang='ko';const phase=set(el('span'),l=>v.phase?l.phaseNames[v.phase]:l.unresolved);phase.dataset.phase=v.phase??'';
   const basis=set(el('span'),l=>v.basis==='historical-family'?l.historical:v.basis==='proposed-modern-extension'?l.proposed:l.unresolved);
   if(v.phoneticInitial==='no-consonant-onset'){const note=txt('small','silent');basis.append(document.createElement('br'),note);}
   // The base label itself must not overwrite the child note on locale switch.
   if(v.phoneticInitial==='no-consonant-onset'){const span=set(el('span'),l=>v.basis==='historical-family'?l.historical:l.proposed);texts.delete(basis);basis.replaceChildren(span,document.createElement('br'),txt('small','silent'));}
   const next=name.links[i],flow=set(el('span'),l=>next?l.relations[next.relation]:'—');for(const [k,value] of [['syllable',c],['initial',onset],['phase',phase],['basis',basis],['link',flow]]){const td=el('td'),mobile=txt('small',k);mobile.className='korean-name-cell-label';mobile.setAttribute('aria-hidden','true');td.append(mobile,value);tr.append(td);}tbody.append(tr);}
  table.append(tbody);output.append(table);
 }
 function showNatal(){
  if(!context){natal.append(txt('p','practice'));return;}
  prepared=prepareKoreanNameNatalEvidence(context,name.parts.map(p=>({part:p.part,text:p.text})));
  if(prepared.status!=='prepared-korean-orthographic-natal-evidence'){natal.append(txt('p','unverified'));return;}
  const detail=el('details');detail.dataset.koreanNameNatalControls='';detail.className='korean-name-natal-details';detail.append(txt('summary','birth'));natal.append(detail);
  const controls=el('div');controls.className='korean-name-fields';const syllable=el('select'),kind=el('select'),position=el('select'),cand=el('select');
  for(const [n,k] of [[syllable,'chooseSyllable'],[kind,'kind'],[position,'position'],[cand,'candidate']]){const l=el('label');l.append(txt('span',k),n);controls.append(l);}
  const opt=(node,value,fn)=>{const o=set(el('option'),fn);o.value=value;node.append(o);};
  name.rows.forEach((r,i)=>{if(r.phase)opt(syllable,String(i),l=>r.character+' · '+(i+1)+' · '+l.phaseNames[r.phase]);});
  for(const k of kinds)opt(kind,k,l=>l.types[k]);for(const k of ['any',...positions])opt(position,k,l=>k==='any'?l.any:l.positions[k]);
  if(!syllable.options.length){detail.append(txt('p','unresolved'));return;}
  const get=()=>({rowIndex:Number(syllable.value),kind:kind.value,position:position.value});
  const first=prepared.query([get()]);if(first.status!=='korean-orthographic-natal-evidence-only'){detail.append(txt('p','unverified'));return;}
  if(first.rows.length>1)opt(cand,'',l=>l.all);
  for(const r of first.rows)opt(cand,r.signature,l=>r.signature.split('|').reverse().map(s=>{const [a,b]=s.split(' ');return l===copy.en?s:localChart(a,b,l===copy.ko);}).join(' · '));
  detail.append(controls);const actions=el('div');actions.className='haegong-multi-actions';const add=txt('button','add'),clear=txt('button','clear'),saved=el('ol'),answer=el('div');saved.className='haegong-multi-saved';add.type=clear.type='button';add.dataset.koreanNameAdd='';clear.dataset.koreanNameClear='';answer.dataset.koreanNameJoint='';answer.setAttribute('aria-live','polite');actions.append(add,clear);detail.append(actions,saved,answer,txt('p','note'));
  const canAdd=()=>conditions.length<4&&!conditions.some(q=>qkey(q)===qkey(get()));
  function paint(){
   add.disabled=!canAdd();clear.disabled=!conditions.length;saved.replaceChildren();
   conditions.forEach((q,i)=>{const li=el('li'),num=el('span',String(i+1));num.className='haegong-multi-index';const nameLabel=set(el('span'),l=>name.rows[q.rowIndex].character+' · '+l.types[q.kind]+' · '+(q.position==='any'?l.any:l.positions[q.position]));nameLabel.className='haegong-multi-label';const remove=txt('button','remove');remove.type='button';remove.addEventListener('click',()=>{conditions.splice(i,1);paint();add.focus();});li.append(num,nameLabel,remove);saved.append(li);});
   answer.replaceChildren();delete answer.dataset.joint;if(!conditions.length)return;
   const q=prepared.query(conditions);if(q.status!=='korean-orthographic-natal-evidence-only'){answer.append(txt('p','unverified'));return;}
   const rows=q.rows.filter(r=>!cand.value||r.signature===cand.value),count=rows.length,joint=rows.filter(r=>r.joint).length,dl=el('dl');dl.className='birth-date-pair';
   conditions.forEach((_,i)=>dl.append(set(el('dt'),l=>l.matches+' · '+(i+1)),el('dd',rows.filter(r=>r.individual[i]).length+' / '+count)));
   dl.append(txt('dt','joint'),el('dd',joint+' / '+count));answer.append(dl);answer.dataset.joint=joint+'/'+count;
   if(!cand.value&&q.minimalConflict)answer.append(set(el('p'),l=>l.conflict+': '+q.minimalConflict.join(', ')));
   if(rows.length===1)for(const [i,w] of rows[0].evidence.entries()){if(!w.length)continue;const li=el('ul');li.dataset.koreanNameWitness=String(i+1);for(const x of w)li.append(set(el('li'),l=>witnessLabel(x.id,l,rows[0].physicalWitnesses)+(x.links.length?' → '+x.links.map(id=>witnessLabel(id,l,rows[0].physicalWitnesses)).join(' · '):'')));answer.append(li);}
  }
  for(const control of [syllable,kind,position])control.addEventListener('change',()=>{add.disabled=!canAdd();});cand.addEventListener('change',paint);
  add.addEventListener('click',()=>{if(!canAdd())return;conditions.push(get());paint();saved.lastElementChild?.querySelector('button')?.focus();});clear.addEventListener('click',()=>{conditions=[];paint();add.focus();});paint();
 }
 const localChart=(a,b,ko)=>{const stem='Gap Eul Byeong Jeong Mu Gi Gyeong Sin Im Gye'.split(' '),branch='Ja Chuk In Myo Jin Sa O Mi Sin Yu Sul Hae'.split(' ');return (ko?'갑을병정무기경신임계':'甲乙丙丁戊己庚辛壬癸')[stem.indexOf(a)]+(ko?'자축인묘진사오미신유술해':'子丑寅卯辰巳午未申酉戌亥')[branch.indexOf(b)];};
 const witnessLabel=(id,l,physical)=>{const [p,axis,role]=id.split('/');const labels=l===copy.ko?{stem:'천간',branch:'지지',hidden:'지장간',carryover:'여기',intermediate:'중기',principal:'본기'}:l===copy.ja?{stem:'天干',branch:'地支',hidden:'蔵干',carryover:'余気',intermediate:'中気',principal:'本気'}:{stem:'stem',branch:'branch',hidden:'hidden stem',carryover:'initial',intermediate:'middle',principal:'principal'};const w=physical?.[id],sign=w?.stem??w?.branch;const source=w?.stem?'Gap Eul Byeong Jeong Mu Gi Gyeong Sin Im Gye'.split(' '):'Ja Chuk In Myo Jin Sa O Mi Sin Yu Sul Hae'.split(' ');const glyph=w?.stem?(l===copy.ko?'갑을병정무기경신임계':'甲乙丙丁戊己庚辛壬癸'):(l===copy.ko?'자축인묘진사오미신유술해':'子丑寅卯辰巳午未申酉戌亥');const display=sign?(l===copy.en?sign:glyph[source.indexOf(sign)]):null;return [l.positions[p],labels[axis],role?labels[role]:null,display].filter(Boolean).join(' · ');};
 for(const input of Object.values(fields))input.addEventListener('input',()=>{if(name)wipe();});
 submit.addEventListener('click',()=>{wipe();const parts=['family','given','additional'].filter(k=>fields[k].value.trim()).map(k=>({part:k,text:fields[k].value.trim()}));if(!fields.given.value.trim()){status.append(txt('span','invalid'));return;}
  name=reviewKoreanOrthographicName(parts);if(name.status==='withheld'){status.append(txt('span','invalid'));return;}showSpelling();showNatal();});
 return {setContext};
}
