import {readFile,writeFile} from 'node:fs/promises';

/** Build focused entry pages from the same calculator shell, not forked rule code. */
export async function buildToolPages(docs,{write=true}={}){
 const template=await readFile(new URL('calculator.html',docs),'utf8');
 const tools=[{name:'relationship',title:'Relationship comparison',heading:'Relationship comparison.',intro:'Enter two birth dates in this workspace. Start with Chart A, then compare it with Chart B to see shared patterns, differences and what remains unknown.'}];
 const pages={};
 for(const tool of tools){
  const intro=/<h1>Four Pillars <em>Calculator\.<\/em><\/h1><p>[^<]+<\/p>/;
  if(!intro.test(template)||!template.includes('<body>'))throw Error('Tool shell markers changed');
  const html=template
   .replace('<body>','<body data-tool-view="'+tool.name+'">')
   .replace('<title>Pillars Calculator | Jeong Engine</title>','<title>'+tool.title+' | Jeong Engine</title>')
   .replace(/<meta name="description" content="[^"]+">/,'<meta name="description" content="'+tool.intro+'">')
   .replace(intro,'<h1>'+tool.heading+'</h1><p>'+tool.intro+'</p>')
   .replace('href="calculator.html" aria-current="page"','href="calculator.html"')
   .replace('href="relationship.html">','href="relationship.html" aria-current="page">')
   .replace('<button type="submit" disabled>Calculate pillars</button>','<button type="submit" disabled>Calculate Chart A</button>')
   .replace('If no chart appears, reload this page with JavaScript enabled.','Enter a birth date to calculate Chart A.')
   .replace('<form id="chart-form" novalidate>','<form id="chart-form" novalidate><h2 class="tool-setup-heading">Chart A</h2>')
   .replace('required value="1994-03-18"','required value=""').replace('value="10:10" placeholder="HH:MM, optional"','value="" placeholder="HH:MM, optional"');
  pages[tool.name]=html;
  if(write)await writeFile(new URL(tool.name+'.html',docs),html);
 }
 return pages;
}
