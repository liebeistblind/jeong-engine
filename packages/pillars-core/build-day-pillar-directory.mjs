import {dayPillarReferenceAt} from './index.mjs';

function markup(ref){
 const row='<tr id="'+ref.id+'"><th scope="row"><small>'+ref.ordinal+'</small> '+ref.pillar+' <small lang="ko-Hani">'+ref.characters+'</small></th>';
 const links=[['stem',ref.stem],['branch',ref.branch]].map(([kind,name])=>'<td><a href="'+(kind==='stem'?'stems':'branches')+'.html#'+kind+'-'+name.toLowerCase()+'">'+name+'</a></td>').join('');
 return row+links+'</tr>';
}

export function dayPillarDirectoryMarkup(){
 return Array.from({length:6},(_,g)=>{
  const start=g*10+1,end=start+9;
  const entries=Array.from({length:10},(_,i)=>markup(dayPillarReferenceAt(start+i))).join('\n');
  return '<section id="cycle-'+start+'"><p class="kicker">DAY PILLAR DIRECTORY</p><h2>Pairs '+start+'–'+end+'</h2>\n'+
   '<table class="hidden-roster"><caption>Day Pillar positions '+start+' through '+end+'</caption><thead><tr><th scope="col">Pair</th><th scope="col">Stem</th><th scope="col">Branch</th></tr></thead><tbody>\n'+entries+'\n</tbody></table></section>';
 }).join('\n');
}

export function updateDayPillarDirectory(html){
 const marker=/<!-- day-directory:start -->[\s\S]*?<!-- day-directory:end -->/g;
 if(Array.from(html.matchAll(marker)).length!==1)throw Error('Missing or repeated Day Pillar directory markers');
 return html.replace(marker,'<!-- day-directory:start -->\n'+dayPillarDirectoryMarkup()+'\n<!-- day-directory:end -->');
}
