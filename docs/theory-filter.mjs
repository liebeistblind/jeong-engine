import {describeChapter,matchesChapter,topicLabels} from './theory-search.mjs';

const form=document.querySelector('#theory-filter');
const query=document.querySelector('#chapter-query');
const topic=document.querySelector('#chapter-topic');
const count=document.querySelector('#chapter-result-count');
const empty=document.querySelector('#chapter-empty');
const tiles=[...document.querySelectorAll('#chapter-list .chapter-tile')].map(tile=>{
 const link=tile.querySelector('h3 a');
 return {tile,chapter:describeChapter(link.getAttribute('href'),link.textContent,tile.querySelector('p:last-child')?.textContent)};
});

for(const [key,label] of Object.entries(topicLabels)){
 const option=document.createElement('option');
 option.value=key;option.textContent=label;topic.append(option);
}
function update(){
 const criteria={topic:topic.value,query:query.value};
 let total=0;
 for(const {tile,chapter} of tiles){
  tile.hidden=!matchesChapter(chapter,criteria);
  if(!tile.hidden)total++;
 }
 count.textContent=total===tiles.length?'All '+total+' chapters':total+' of '+tiles.length+' chapters';
 empty.hidden=total!==0;
}
form.addEventListener('submit',event=>{event.preventDefault();update();});
query.addEventListener('input',update);
topic.addEventListener('change',update);
document.querySelector('#chapter-reset').addEventListener('click',()=>{
 query.value='';topic.value='';update();query.focus();
});
update();
form.hidden=false;
