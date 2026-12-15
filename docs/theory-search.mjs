export const topicLabels=Object.freeze({
 '':'All subjects',
 foundations:'Foundations',
 relationships:'Chart relationships',
 markers:'Named markers',
 timing:'Timing',
 studies:'Studies and sources',
});

const routes=Object.freeze({
 foundations:['reading','yin-yang','polarity-phases','stems','branches','hidden-stems','day-pillar-directory'],
 relationships:['ten-gods','twelve-spirits','twelve-stages','natal-interactions','void-branches'],
 timing:['daeun','seun','wolun','ilun','cheonbok'],
 studies:['gap','library','clash-context','day-pillar-studies'],
 markers:[
  'cheoneul','munchang','hakdang','mungok','taeguk','geollok','geumyeo','hongyeom',
  'cheondeok','woldeok','yangin','baekho','gwaegang','hyeonchim','cheonui','cheonju',
  'amrok','hyeoprok','bin','gugin','dohwa','yeokma','hyosin','yangcha-eumchak','goran',
  'cheonmun','myeongye','bokseong','cheongwan','gwan-gwi-hakgwan','nakjeonggwan','gochosal',
 ],
});
const topicFor=new Map(Object.entries(routes).flatMap(([topic,slugs])=>slugs.map(slug=>[slug,topic])));
const aliases=Object.freeze({
 'day-pillar-directory':'ilju ganji sixty cycle 60 pairs 일주 간지 六十干支',
 'day-pillar-studies':'ilju gap in gapin same day season 일주 갑인 甲寅',
 'void-branches':'gongmang 공망 空亡',
 'hidden-stems':'jijanggan 지장간 地藏干',
 'twelve-stages':'12 stages 12운성 십이운성 sibiunseong 十二運星',
 'twelve-spirits':'12 branch markers 12신살 십이신살 sibisinsal 十二神煞',
 'ten-gods':'10 gods ten roles 십성 十星',
 'natal-interactions':'합 충 형 해 파 원진 귀문',
 daeun:'대운 大運 major periods',
 seun:'세운 歲運 annual',
 wolun:'월운 月運 monthly',
 ilun:'일운 日運 daily',
 hyosin:'효신살 효신 梟神',
 yeokma:'역마살 驛馬',
 dohwa:'도화살 桃花',
 cheonbok:'천복 天福',
});
const markerNames=Object.freeze({
 cheoneul:'천을귀인 天乙貴人', munchang:'문창귀인 文昌貴人', hakdang:'학당귀인 學堂貴人',
 mungok:'문곡귀인 文曲貴人', taeguk:'태극귀인 太極貴人', geollok:'건록 建祿',
 geumyeo:'금여 金輿', hongyeom:'홍염 紅艶', cheondeok:'천덕귀인 天德貴人',
 woldeok:'월덕귀인 月德貴人', yangin:'양인 羊刃', baekho:'백호 白虎',
 gwaegang:'괴강 魁罡', hyeonchim:'현침 懸針', cheonui:'천의 天醫',
 cheonju:'천주귀인 天廚貴人', amrok:'암록 暗祿', hyeoprok:'협록 夾祿',
 bin:'비인 飛刃', gugin:'국인귀인 國印貴人', dohwa:'도화 桃花', yeokma:'역마 驛馬',
 hyosin:'효신 梟神', 'yangcha-eumchak':'양차 음착 陽差 陰錯', goran:'고란 孤鸞',
 cheonmun:'천문성 天門星', myeongye:'명예살 名譽殺', bokseong:'복성귀인 福星貴人',
 cheongwan:'천관귀인 天官貴人', 'gwan-gwi-hakgwan':'관귀학관 官貴學館',
 nakjeonggwan:'낙정관 落井關', gochosal:'고초살 枯焦殺', cheonbok:'천복귀인 天福貴人',
});
const slugOf=href=>String(href).split(/[?#]/)[0].split('/').at(-1).replace(/\.html$/i,'');
const normalize=value=>String(value??'').normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase()
 .replace(/[^\p{L}\p{N}]+/gu,' ').trim();

export function describeChapter(href, title, description=''){
 const slug=slugOf(href);
 const topic=topicFor.get(slug)??'';
 return {slug,topic,searchText:normalize([slug,title,description,topicLabels[topic],aliases[slug],markerNames[slug]].join(' '))};
}

export function matchesChapter(chapter,{topic='',query=''}={}){
 const wanted=Object.hasOwn(topicLabels,topic)?topic:'';
 if(wanted&&chapter.topic!==wanted)return false;
 return normalize(query).split(' ').filter(Boolean).every(word=>chapter.searchText.includes(word));
}

export function topicFromSearch(search){
 const value=new URLSearchParams(search).get('topic')??'';
 return Object.hasOwn(topicLabels,value)?value:'';
}

/** Only the selected subject is written back; keyword input stays in the page. */
export function withChapterTopic(url,topic){
 const next=new URL(url);
 if(topic&&Object.hasOwn(topicLabels,topic))next.searchParams.set('topic',topic);
 else next.searchParams.delete('topic');
 return next.href;
}
