// Private preview appended to the existing structural evidence disclosure.
// One selected whole chart; no claimed transformation, actual Gyeokguk, or rank.
import {preparePatternContactReserve} from './pattern-contact-reserve.mjs';
const roles=['eating-god','hurting-officer','indirect-wealth','direct-wealth','seven-killings','direct-officer','indirect-resource','direct-resource'];
const positions=['year','month','day','hour'],slots=['carryover','intermediate','principal'];
const copy={
 en:{title:'Coexisting pattern candidates and stem contact (beta)',intro:'Compare retained monthly candidates and their exact exposed stems on the selected chart.',model:'Contact range',models:['All visible stems','Adjacent stems only'],from:'Generating candidate',to:'Receiving candidate',roots:'Require exact roots outside the Month Branch',compare:'Inspect allocation',noCandidate:'No exposed candidate pair with a generating relation.',proposal:'Preliminary structural order',primary:'Proposed primary',secondary:'Retained secondary',withheld:'No primary proposed; retain all candidates.',retained:'Retained candidates',relation:'Observed generating paths',countLabel:'Allocations that leave each candidate available',source:'Source',target:'Target',joint:'Both',allocation:'Maximum disjoint contact allocations',noMatch:'None',choose:'Select',detail:'Physical contact evidence',occupied:'Allocated positions',available:'Unallocated positions',exactRoots:'Exact roots outside month',sameRoot:'Same phase, different stem',roles:['Eating God','Hurting Officer','Indirect Wealth','Direct Wealth','Seven Killings','Direct Officer','Indirect Resource','Direct Resource'],places:['Year','Month','Day','Hour'],slots:['Carryover','Middle','Principal'],visible:'Visible stem',hidden:'Hidden stem',allocationLabel:n=>'Allocation '+n,scope:'The allocation is a test of structural capacity, not proof of combination, transformation or loss of a root. The proposed order does not determine the actual pattern or useful element.'},
 ko:{title:'격국 후보의 병존과 천간합 조건 (베타)',intro:'선택한 명식에서 월지의 투간 후보, 실제 자리 및 후보 사이의 생 관계를 확인합니다.',model:'천간합 검토 범위',models:['명식의 모든 천간','인접한 천간만'],from:'생하는 후보',to:'생을 받는 후보',roots:'월지 외 동일 천간의 통근 필요',compare:'합 배치 확인',noCandidate:'투간 후보 사이에 생 관계가 성립하지 않습니다.',proposal:'예비 격국 구조',primary:'주된 후보(가설)',secondary:'함께 남는 후보',withheld:'주된 후보를 정하지 않고 모든 후보를 남깁니다.',retained:'남아 있는 후보',relation:'확인된 생의 경로',countLabel:'후보 천간이 남는 합 배치 수',source:'생하는 쪽',target:'받는 쪽',joint:'양쪽 모두',allocation:'서로 겹치지 않는 최대 합 배치',noMatch:'없음',choose:'선택',detail:'실제 천간의 자리',occupied:'합에 배정된 자리',available:'합에 배정되지 않은 자리',exactRoots:'월지 외 동일 천간의 통근',sameRoot:'동일 오행·다른 천간',roles:['식신','상관','편재','정재','편관','정관','편인','정인'],places:['년주','월주','일주','시주'],slots:['여기','중기','본기'],visible:'천간',hidden:'지장간',allocationLabel:n=>'배치 '+n,scope:'합의 배치는 구조적으로 가능한 조합을 검토하는 가설입니다. 실제 합화나 통근의 소멸을 뜻하지 않으며, 이 순서가 격국·용신을 확정하지 않습니다.'},
 ja:{title:'格局候補の併存と天干の合（試験版）',intro:'選んだ命式について月支の透干候補と実際の位置、候補同士の生の関係を確認します。',model:'天干の合の範囲',models:['表に出た天干すべて','隣り合う天干のみ'],from:'生じる候補',to:'生じられる候補',roots:'月支以外に同じ干の通根が必要',compare:'合の配分を確認',noCandidate:'透干候補の間に生の関係はありません。',proposal:'格局の予備的な構造',primary:'主な候補（仮説）',secondary:'併存する候補',withheld:'主な候補を定めず、すべての候補を残します。',retained:'残る候補',relation:'確認された生の経路',countLabel:'候補の干が残る合の配分数',source:'生じる側',target:'受ける側',joint:'両方',allocation:'重複しない最大の合の配分',noMatch:'なし',choose:'選択',detail:'実際の干の位置',occupied:'合に割り当てた位置',available:'合に割り当てていない位置',exactRoots:'月支以外の同じ干の通根',sameRoot:'同じ五行・異なる干',roles:['食神','傷官','偏財','正財','偏官','正官','偏印','印綬'],places:['年柱','月柱','日柱','時柱'],slots:['余気','中気','本気'],visible:'天干',hidden:'蔵干',allocationLabel:n=>'配分 '+n,scope:'合の配分は構造上の可能性を調べる仮説です。実際の合化や通根の消滅を意味せず、この順序は格局・用神を確定しません。'}
};
const shortEn=['Eating','Hurting','Ind. W.','Dir. W.','7 Killings','Officer','Ind. R.','Dir. R.'];
const E=(tag,cls)=>{const e=document.createElement(tag);if(cls)e.className=cls;return e;};
export function renderPatternContactPanel(birth,{localText,stemLabel,isCurrent}){
 const panel=E('details','tg-trace pattern-contact-panel');panel.dataset.patternContact='';panel.hidden=true;
 const txt=(tag,fn,cls)=>localText(tag,l=>fn(copy[l],l),cls),t=(tag,k,cls)=>txt(tag,c=>c[k],cls),role=(c,v)=>c.roles[roles.indexOf(v)]??c.noMatch;
 const result=E('div','pattern-contact-result'),summary=E('div','pattern-contact-summary'),grid=E('div','date-sampled-fields');
 panel.append(t('summary','title'),t('p','intro','marker-lens'),summary,grid,result,t('p','scope','marker-lens'));
 const select=k=>{const e=E('select');e.dataset.patternContactField=k;return e;},fill=(e,items)=>e.replaceChildren(...items.map(([v,f])=>{const o=txt('option',f);o.value=v;return o;})),field=(k,e)=>{const l=E('label');l.append(t('span',k),e);return l;};
 const mode=select('mode'),pair=select('pair'),which=select('allocation'),roots=E('input');roots.type='checkbox';roots.dataset.patternContactField='roots';fill(mode,[['all',c=>c.models[0]],['direct',c=>c.models[1]]]);
 const rl=E('label','pattern-useful-check');rl.append(roots,t('span','roots'));grid.append(field('model',mode),field('relation',pair),rl);
 let model=null,data=null,signature=null,stale=false,selected=null;
 const labelId=(c,id)=>{const [p,channel,slot]=id.split('/');return c.places[positions.indexOf(p)]+' '+(channel==='stem'?c.visible:c.hidden+' · '+c.slots[slots.indexOf(slot)]);};
 const list=(c,ids)=>ids.length?ids.map(id=>labelId(c,id)).join(' / '):c.noMatch;
 function clear(){selected=null;result.replaceChildren();delete result.dataset.patternContactState;}
 function draw(){
  clear();summary.replaceChildren();delete summary.dataset.patternContactProposal;delete summary.dataset.patternContactRetained;if(stale||!panel.open||!signature||!isCurrent())return;
  if(!model){model=preparePatternContactReserve(birth);if(model.status!=='prepared-pattern-contact-reserve'){model=null;return;}data=model.overview();}
  const r=data.rows.find(x=>x.signature===signature);if(!r)return;
  const p=r.proposal;summary.dataset.patternContactProposal=p.state;summary.dataset.patternContactRetained=String(p.retained.length);summary.append(t('h5','proposal'),txt('p',c=>p.primary?c.primary+': '+role(c,p.primary)+' · '+c.secondary+': '+p.secondary.map(v=>role(c,v)).join(' / '):c.withheld,'marker-lens'));
  if(!p.primary)summary.append(txt('p',c=>c.retained+': '+(p.retained.length?p.retained.map(v=>role(c,v)).join(' / '):c.noMatch),'marker-lens'));
  const ps=r.pairs.filter(x=>x.relation==='generation'),previous=pair.value;
  fill(pair,[['',c=>c.choose],...ps.map(x=>[x.from+'/'+x.to,(c,l)=>l==='en'?shortEn[roles.indexOf(x.from)]+' → '+shortEn[roles.indexOf(x.to)]:role(c,x.from)+' → '+role(c,x.to)])]);if(ps.some(x=>x.from+'/'+x.to===previous))pair.value=previous;else if(ps.length===1)pair.value=ps[0].from+'/'+ps[0].to;
  pair.disabled=!ps.length;mode.disabled=!ps.length;roots.disabled=!ps.length;
  if(!ps.length){result.append(t('p','noCandidate','marker-lens'));return;}
  if(!pair.value)return;const [from,to]=pair.value.split('/'),qr=model.query({mode:mode.value,from,to,externalRoots:roots.checked});if(qr.status!=='checked-pattern-contact-reserve-query')return;
  const row=qr.rows.find(x=>x.signature===signature),observed=ps.find(x=>x.from===from&&x.to===to),allocs=r.models[mode.value].assignments;if(!row||!observed)return;
  result.dataset.patternContactState=row.state;
  const dl=E('dl','pattern-useful-counts');for(const [k,v] of [['source',row.source],['target',row.target],['joint',row.joint]])dl.append(t('dt',k),txt('dd',()=>v+' / '+row.allocationCount));result.append(t('h5','countLabel'),dl,txt('h5',c=>role(c,from)+' → '+role(c,to)),t('strong','relation'),...observed.evidence.map(x=>txt('p',c=>x.map(id=>labelId(c,id)).join(' → '))));
  const rootsBlock=E('div','pattern-contact-root-evidence');
  for(const cand of [r.candidates.find(x=>x.category===from),r.candidates.find(x=>x.category===to)]){const card=E('section','pattern-contact-root-card');card.append(txt('h5',(c,l)=>role(c,cand.category)+' · '+stemLabel(cand.stem,l)),txt('p',c=>c.exactRoots+': '+list(c,cand.outsideMonthExact)),txt('p',c=>c.sameRoot+': '+list(c,cand.outsideMonthSamePhase)));rootsBlock.append(card);}
  result.append(rootsBlock);
  fill(which,allocs.map((_,i)=>[String(i),c=>c.allocationLabel(i+1)]));const bounds=E('div','pattern-contact-allocation-layout'),holder=E('div','date-sampled-fields'),detail=E('div','pattern-contact-allocation');holder.append(field('allocation',which));bounds.append(holder,detail);result.append(bounds);
  selected={r,from,to,allocs,detail};readAllocation();
 }
 function readAllocation(){if(!selected)return;const {from,to,allocs,detail}=selected,a=allocs[Number(which.value)];detail.replaceChildren();if(!a)return;
  detail.dataset.patternContactAllocation=String(which.value);detail.append(txt('p',c=>c.occupied+': '+list(c,a.occupied)));
  for(const k of [from,to]){const roleRow=a.roles.find(x=>x.category===k);detail.append(txt('p',c=>role(c,k)+' · '+c.available+': '+list(c,roleRow.available)));}
 }
 pair.addEventListener('change',draw);mode.addEventListener('change',draw);roots.addEventListener('change',draw);which.addEventListener('change',readAllocation);panel.addEventListener('toggle',draw);
 return {panel,setChart(value){if(signature!==value){signature=value;selected=null;pair.value='';}panel.hidden=!signature;draw();},invalidate(){stale=true;signature=null;panel.hidden=true;selected=null;summary.replaceChildren();clear();}};
}
