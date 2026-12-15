import {readFile,writeFile} from 'node:fs/promises';

// Dedicated forms must start blank even if the calculator's worked defaults change.
export function blankToolBirthInputs(html){
 for(const id of ['birth-date','birth-time']){
  const input=new RegExp('<input\\b(?=[^>]*\\sid="'+id+'")[^>]*>','g');
  let count=0;
  html=html.replace(input,tag=>{
   count++;
   const value=/\svalue="[^"]*"/g;
   if([...tag.matchAll(value)].length!==1)throw Error('Expected one input default for '+id);
   return tag.replace(value,' value=""');
  });
  if(count!==1)throw Error('Expected one date or clock input: '+id);
 }
 return html;
}

/** Build focused entry pages from the same calculator shell, not forked rule code. */
export async function buildToolPages(docs,{write=true}={}){
 const template=await readFile(new URL('calculator.html',docs),'utf8');
 const tools=[{name:'relationship',title:'Relationship comparison',heading:'Relationship comparison.',intro:'Enter two birth dates in this workspace. Start with Chart A, then compare it with Chart B to see shared patterns, differences and what remains unknown.',setup:'Chart A',action:'Calculate Chart A',setupPrompt:'Enter a birth date to calculate Chart A.'},
  {name:'date-selection',title:'Date selection',heading:'Date selection.',intro:'Compare your birth chart with candidate dates using traditional Saju rules. Use availability and time zones to filter your plan separately, or run a schedule-only comparison without birth details.',setup:'Birth chart for Saju',action:'Add birth chart',setupPrompt:'You can compare dates without entering a birth date.'},
  {name:'timing',title:'Timing interpretation',heading:'Timing interpretation.',intro:'Compare decade, annual, monthly and daily cycles against one birth chart. See what changes at each boundary and what cannot be read from the available signs.',setup:'Birth chart for timing',action:'Calculate timing chart',setupPrompt:'Enter a birth date to compare the timing layers.'}];
 const pages={};
 for(const tool of tools){
  const intro=/<h1>Four Pillars <em>Calculator\.<\/em><\/h1><p>[^<]+<\/p>/;
  if(!intro.test(template)||!template.includes('<body>'))throw Error('Tool shell markers changed');
  let html=template
   .replace('<body>','<body data-tool-view="'+tool.name+'">')
   .replace('<title>Pillars Calculator | Jeong Engine</title>','<title>'+tool.title+' | Jeong Engine</title>')
   .replace(/<meta name="description" content="[^"]+">/,'<meta name="description" content="'+tool.intro+'">')
   .replace(intro,'<h1>'+tool.heading+'</h1><p>'+tool.intro+'</p>')
   .replace('href="calculator.html" aria-current="page"','href="calculator.html"')
   .replace('href="'+tool.name+'.html">','href="'+tool.name+'.html" aria-current="page">')
   .replace('<button type="submit" disabled>Calculate pillars</button>','<button type="submit" disabled>'+tool.action+'</button>')
   .replace('If no chart appears, reload this page with JavaScript enabled.',tool.setupPrompt)
   .replace('<form id="chart-form" novalidate>','<form id="chart-form" novalidate><h2 class="tool-setup-heading">'+tool.setup+'</h2>');
  html=blankToolBirthInputs(html);
  if(tool.name==='timing'){
   const clock='<label>Observation time <input type="time" name="time"><small>Leave blank for local noon.</small></label>';
   if(!html.includes(clock))throw Error('Timing observation clock marker changed');
   html=html.replace(clock,clock+'<label>Observation time zone <select name="observationZone"><option value="">Use the birth time zone</option></select><small>This changes the observation clock, not the birth chart.</small></label>');
  }
  if(tool.name==='date-selection'){
   const help=/<p>Find dates with fewer scheduling obstacles[^<]+<a href="date-review-guide\.html">See worked examples<\/a>\.<\/p>/;
   if(!help.test(html))throw Error('Date-review help marker changed');
   const panel='<form id="date-review-form"';
   if(!html.includes(panel))throw Error('Date review form marker changed');
   html=html.replace(panel,'<p id="date-chart-mode" class="marker-lens" role="status">Schedule only. Add a birth chart to use Saju.</p>\n'+panel);
   html=html.replace('</button><p class="privacy">','</button><button type="button" id="clear-date-birth" disabled>Clear birth chart</button><p class="privacy">').replace(help,'<p>Add a birth chart above for a Saju comparison. Set a date range and local time below, then check which dates fit your schedule. Without a birth chart, only the schedule is compared. <a href="date-review-guide.html#natal-comparison">See how a birth chart changes the comparison</a>.</p>');
  }
  pages[tool.name]=html;
  if(write)await writeFile(new URL(tool.name+'.html',docs),html);
 }
 return pages;
}
