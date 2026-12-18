import {describeChapter,matchesChapter,topicLabels,topicFromSearch,withChapterTopic} from './theory-search.mjs?v=4';

const form=document.querySelector('#theory-filter');
const query=document.querySelector('#chapter-query');
const topic=document.querySelector('#chapter-topic');
const count=document.querySelector('#chapter-result-count');
const empty=document.querySelector('#chapter-empty');
const tiles=[...document.querySelectorAll('#chapter-list .chapter-tile')].map(tile=>{
 const link=tile.querySelector('h3 a'), description=tile.querySelector('p:last-child');
 return {tile,link,description,chapter:describeChapter(link.getAttribute('href'),link.textContent,description?.textContent)};
});

for(const [key,label] of Object.entries(topicLabels)){
 const option=document.createElement('option');
 option.value=key;option.textContent=label;topic.append(option);
}
function update(){
 const criteria={topic:topic.value,query:query.value};
 let total=0;
 for(const {tile,link,description,chapter} of tiles){
  const display=describeChapter(link.getAttribute('href'),link.textContent,description?.textContent);
  const searchable={...chapter,searchText:chapter.searchText+' '+display.searchText};
  tile.hidden=!matchesChapter(searchable,criteria);
  if(!tile.hidden)total++;
 }
 const lang=document.documentElement.lang;
 count.textContent=lang==='ko'
  ? (total===tiles.length?'전체 '+total+'편':'전체 '+tiles.length+'편 중 '+total+'편')
  : lang==='ja'
   ? (total===tiles.length?'全'+total+'件':'全'+tiles.length+'件中'+total+'件')
   : (total===tiles.length?'All '+total+' chapters':total+' of '+tiles.length+' chapters');
 empty.hidden=total!==0;
}
form.addEventListener('submit',event=>{event.preventDefault();update();});
query.addEventListener('input',update);
document.addEventListener('jeong:site-language',update);
function storeTopic(){
 const href=withChapterTopic(location.href,topic.value);
 if(href!==location.href)history.replaceState(history.state,'',href);
}
topic.addEventListener('change',()=>{storeTopic();update();});
window.addEventListener('popstate',()=>{topic.value=topicFromSearch(location.search);update();});
document.querySelector('#chapter-reset').addEventListener('click',()=>{
 query.value='';topic.value='';storeTopic();update();query.focus();
});
topic.value=topicFromSearch(location.search);
update();
form.hidden=false;
