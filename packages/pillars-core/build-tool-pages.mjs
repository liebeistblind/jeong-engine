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
 const tools=[{name:'relationship',title:'Relationship comparison',heading:'Relationship comparison.',intro:'Enter both birth dates, then compare the two charts. Leave a birth time blank if you don’t know it.',setup:'Chart A',action:'Calculate Chart A',setupPrompt:'Enter a birth date to calculate Chart A.'},
  {name:'date-selection',title:'Date selection',heading:'Date selection.',intro:'Start with your own birth chart, then compare candidate dates against it. Scheduling constraints are checked separately.',setup:'Birth chart for date selection',action:'Apply chart',setupPrompt:''},
  {name:'timing',title:'Timing interpretation',heading:'Timing interpretation.',intro:'Read the same birth chart across ten-year, yearly, monthly and daily cycles. Pick a date to see which rules apply, what changes when a cycle turns over, and where the reading needs more birth information.',setup:'Birth details for timing',action:'Calculate timing chart',setupPrompt:'Enter a birth date to compare the timing layers.'}];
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
  if(tool.name==='relationship'){
   const compare='<button type="submit">Compare two charts</button>';
   if(!html.includes(compare))throw Error('Relationship compare control marker changed');
   html=html.replace(compare,'<div class="relationship-actions">'+compare.replace('Compare two charts','Compare relationship')+'<button type="button" id="relationship-swap" disabled>Swap charts A and B</button></div>');
   // Both birth forms are peers in the input area, before any results.
   const aForm=/<aside class="calc-panel">(<form id="chart-form"[^]*?<\/form>)<\/aside>/;
   const bForm=/<form id="relationship-form"[^]*?<\/form>/;
   const status=/<p id="calc-status"[^>]*>[^<]*<\/p>/;
   const aMarkup=html.match(aForm)?.[1],bMarkup=html.match(bForm)?.[0],statusMarkup=html.match(status)?.[0];
   if(!aMarkup||!bMarkup||!statusMarkup)throw Error('Relationship form layout markers changed');
   const chartA=aMarkup.replace('<h2 class="tool-setup-heading">Chart A</h2>','<header class="relationship-card-head"><h2 id="relationship-a-title">Chart A</h2></header>')
    .replace('<button type="submit" disabled>','<button type="submit" disabled hidden>')
    .replace('<p class="privacy">Calculated on this device. No birth data is sent or saved.</p>',statusMarkup.replace('Enter a birth date to calculate Chart A.',''));
   const firstField='<label>Chart B calendar';
   const context='<label class="analysis-context">';
   if(!bMarkup.includes(firstField)||!bMarkup.includes(context))throw Error('Relationship field layout markers changed');
   const bHeader='<section class="relationship-input-card" data-relationship-chart="b" aria-labelledby="relationship-b-title"><header class="relationship-card-head"><h2 id="relationship-b-title">Chart B</h2></header>';
   const secondaryAdv=/<details id="relationship-birth-longitude-options">.*?<\/details>/;
   const advanced=bMarkup.match(secondaryAdv)?.[0];
   if(!advanced)throw Error('Chart B settings marker changed');
   const chartB=bMarkup.replace('<form id="relationship-form"','<form novalidate id="relationship-form"').replace(advanced,'').replace(firstField,bHeader+'<div class="relationship-b-fields">'+firstField)
    .replace('Chart B birth date','Birth date').replace('Chart B birth time','Local time').replace('Chart B time zone','Birth city / time zone')
    .replace(context,advanced+'</div></section><div class="relationship-compare-controls">'+context).replace('>Context <select name="lens"','>Relationship or topic <select name="lens"')
    .replace('</form>','<p class="privacy">Calculated on this device. No birth data is sent or saved.</p></div></form>');
   html=html.replace(bForm,'').replace(status,'').replace(aForm,'<div class="relationship-inputs"><section class="calc-panel relationship-input-card" data-relationship-chart="a" aria-labelledby="relationship-a-title">'+chartA+'</section>'+chartB+'</div>');
   const summary='<p>'+tool.intro+'</p>';
   html=html.replace(summary,summary+'<p class="marker-lens"><a class="theory-link" href="relationship.html?example=relationship-two-cues#relationship-panel" target="_blank" rel="noopener">Try a sample comparison</a> (opens in a new tab). No birth details needed.</p>');
  }
  html=blankToolBirthInputs(html);
  if(tool.name!=='timing'){
   const daeunSex=/<label id="daeun-sex-field">.*?<\/label>/;
   if(!daeunSex.test(html))throw Error('Daeun sex field marker changed');
   if(tool.name!=='date-selection')html=html.replace(daeunSex,'');
   else{
    // Date Selection now checks an applied single Daeun direction. Do not
    // show the two-direction comparison, which belongs to Manseoryeok.
    const compare='<option value="compare">Compare both</option>';
    if(!html.includes(compare))throw Error('Daeun comparison option marker changed');
    html=html.replace(compare,'');
   }
   for(const id of tool.name==='date-selection'?['seun-options','wolun-options','ilun-options']:['daeun-options','seun-options','wolun-options','ilun-options']){
    const overlay='<details id="'+id+'">';
    if(!html.includes(overlay))throw Error('Calendar overlay marker changed: '+id);
    html=html.replace(overlay,'<details id="'+id+'" hidden>');
   }
  }
  if(tool.name==='timing'){
   const workbench='<div class="workbench">';
   if(!html.includes('</head>')||!html.includes(workbench))throw Error('Timing language entry markers changed');
   const headTail=html.match(/<style data-site-locale-critical>|<link [^>]* data-site-locale-style>/u)?.[0]??'</head>';
   html=html.replace(headTail,"<link rel=\"stylesheet\" href=\"timing-locale.css\"><script type=\"module\" src=\"timing-locale.mjs\"></script>"+headTail)
    .replace(workbench,"<div id=\"timing-locale-control\" class=\"timing-locale\"><label for=\"timing-locale\">Language / &#xC5B8;&#xC5B4;</label><select id=\"timing-locale\"><option value=\"en\" lang=\"en\">English</option><option value=\"ko\" lang=\"ko\">&#xD55C;&#xAD6D;&#xC5B4;</option><option value=\"ja\" lang=\"ja\">&#x65E5;&#x672C;&#x8A9E;</option></select><small id=\"timing-locale-note\" aria-live=\"polite\" hidden></small></div>"+workbench);
   const clock='<label>Observation time <input type="time" name="time"><small>Leave blank for local noon.</small></label>';
   const introLine='<p>'+tool.intro+'</p>';
   html=html.replace('<summary>Compare four timing layers</summary>','<summary>Date to read</summary>');
   html=html.replace("Start with the ten-year flow, then zoom in to the yearly theme, monthly pattern, and daily reading. Choose a direction to see the modeled active decade, then choose a reference number only if you want an additional comparison. The year, month, and day all use the same selected time.","Choose a date to read the four periods together. To include a ten-year period or compare a different one, open the observation settings.");
   html=html.replace(introLine,'<p data-editorial-copy="timing-page-introduction">'+tool.intro+'</p><p class="marker-lens" id="timing-practice-entry"><a class="theory-link" href="timing.html?example=timing-annual-roles#layered-timing-panel" target="_blank" rel="noopener">Open a practice reading</a> or <a class="theory-link" href="timing.html?example=timing-personal-march-18#layered-timing-panel" target="_blank" rel="noopener">compare two dates with a sample chart</a>. Both open in a new tab. No birth details needed.</p>');
   const compare='<button type="submit">Compare timing layers</button>';
   if(!html.includes(compare))throw Error('Timing compare control marker changed');
   html=html.replace(compare,'<div class="timing-form-actions"><button type="button" id="timing-use-today">Use today\'s date</button>'+compare+'</div>');
   if(!html.includes(clock))throw Error('Timing observation clock marker changed');
   html=html.replace(clock,clock+'<label>Observation time zone <select name="observationZone"><option value="">Use the birth time zone</option></select><small>This changes the observation clock, not the birth chart.</small></label>');
  }
  if(tool.name==='date-selection'){
   const help=/<p>Find dates with fewer scheduling obstacles[^<]+<a href="date-review-guide\.html">See worked examples<\/a>\.<\/p>/;
   if(!help.test(html))throw Error('Date-review help marker changed');
   const panel='<form id="date-review-form"';
   if(!html.includes(panel))throw Error('Date review form marker changed');
   html=html.replace(panel,'<p id="date-chart-mode" class="marker-lens" role="status">Calculate your birth chart to compare personal dates.</p>\n'+panel);
   html=html.replace('<summary>Taegil: choose dates that fit your plan</summary>','<summary>Taegil with your birth chart</summary>');
   const practice='<a href="date-selection.html?example=date-selection-natal-cues#date-review-panel" target="_blank" rel="noopener">Try a sample date review</a> (opens in a new tab).';
   html=html.replace('</button><p class="privacy">','</button><button type="button" id="clear-date-birth" disabled hidden>Clear birth chart</button><p class="privacy">').replace(help,'<p>'+practice+' <a href="date-review-guide.html#natal-comparison">Read the worked example</a>.</p>');
   // Put the primary birth input before the candidate dates on the dedicated page.
   const aside=/<aside class="calc-panel">(<form id="chart-form"[^]*?<\/form>)<\/aside>/;
   const status=/<p id="calc-status"[^>]*>[^<]*<\/p>/;
   const optional=html.match(aside)?.[1],message=html.match(status)?.[0],anchor='<p id="date-chart-mode"';
   if(!optional||!message||!html.includes(anchor))throw Error('Date review layout markers changed');
   const birth=optional.replace('<h2 class="tool-setup-heading">Birth chart for date selection</h2>','').replace('</form>',message+'</form>');
   html=html.replace(aside,'').replace(status,'').replace(anchor,
    '<details id="date-birth-options" class="date-form-options" open><summary>Birth chart for date selection</summary><div class="calc-panel">'+birth+'</div></details>'+anchor);
   html=html.replace('<button type="submit">Review candidate dates</button>',
    '<button type="submit" disabled>Compare dates with your birth chart</button><button type="button" id="date-schedule-only">Check schedule only</button>');

  }
  pages[tool.name]=html;
  if(write)await writeFile(new URL(tool.name+'.html',docs),html);
 }
 return pages;
}
