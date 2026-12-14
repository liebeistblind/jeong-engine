export const topicLabels=Object.freeze({
 '':'All subjects',
 foundations:'Foundations',
 relationships:'Chart relationships',
 markers:'Named markers',
 timing:'Timing',
 studies:'Studies and sources',
});

const routes=Object.freeze({
 foundations:['reading','yin-yang','polarity-phases','stems','branches','hidden-stems'],
 relationships:['ten-gods','twelve-spirits','twelve-stages','natal-interactions','void-branches'],
 timing:['daeun','seun','wolun','ilun','cheonbok'],
 studies:['gap','library','clash-context'],
 markers:[
  'cheoneul','munchang','hakdang','mungok','taeguk','geollok','geumyeo','hongyeom',
  'cheondeok','woldeok','yangin','baekho','gwaegang','hyeonchim','cheonui','cheonju',
  'amrok','hyeoprok','bin','gugin','dohwa','yeokma','hyosin','yangcha-eumchak','goran',
  'cheonmun','myeongye','bokseong','cheongwan','gwan-gwi-hakgwan','nakjeonggwan','gochosal',
 ],
});
const topicFor=new Map(Object.entries(routes).flatMap(([topic,slugs])=>slugs.map(slug=>[slug,topic])));
const aliases=Object.freeze({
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
const slugOf=href=>String(href).split(/[?#]/)[0].split('/').at(-1).replace(/\.html$/i,'');
const normalize=value=>String(value??'').normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase()
 .replace(/[^\p{L}\p{N}]+/gu,' ').trim();

export function describeChapter(href, title, description=''){
 const slug=slugOf(href);
 const topic=topicFor.get(slug)??'';
 return {slug,topic,searchText:normalize([slug,title,description,topicLabels[topic],aliases[slug]].join(' '))};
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
