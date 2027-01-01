import {buildRelationshipEvidenceWorker} from './build-relationship-evidence-worker.mjs';
import {CHART_ZONE_GROUPS,DEFAULT_CHART_ZONE} from './chart-zones.mjs';
import {buildCalculator} from './build-calculator.mjs';
import {readFile,writeFile} from 'node:fs/promises';
import {BRANCH_LABELS,hiddenStemsFor,CORE_VERSION} from './index.mjs';
import {createHash} from 'node:crypto';
import {buildClashContext} from './build-clash-context.mjs';
// Pin both executable and styling assets to the contents of this snapshot.
const docs = new URL('../../docs/',import.meta.url);
const pkg = JSON.parse(await readFile(new URL('./package.json',import.meta.url),'utf8'));
if(pkg.version!==CORE_VERSION)throw Error('Package and engine versions disagree');
import {buildToolPages} from './build-tool-pages.mjs';
import {buildNamingPage} from './build-naming-page.mjs';
import {buildSiteNavigation} from './site-navigation.mjs';
import {buildSharedStyles} from './shared-style-assets.mjs';
const versionLabel = html => {
 const pattern=/<span id="core-version">[^<]+<\/span>/g;
 if(Array.from(html.matchAll(pattern)).length!==1)throw Error('Page is missing a unique core version label');
 return html.replace(pattern,'<span id="core-version">CORE '+CORE_VERSION+'</span>');
};
const fingerprint = text => createHash('sha256').update(text.replace(/\r\n/g,'\n')).digest('hex').slice(0,12);
const pin = (html, attr, filename, contents) => {
 const escaped=filename.replace(/\./g,'\\.');
 const pattern=new RegExp(attr+'="'+escaped+'\\?v=[a-z0-9]+"','g');
 if(Array.from(html.matchAll(pattern)).length!==1)throw Error('Expected one versioned asset link for '+filename);
 return html.replace(pattern,attr+'="'+filename+'?v='+fingerprint(contents)+'"');
};
const escapeLabel=text=>text.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const zoneMarkup=()=>CHART_ZONE_GROUPS.map(({label,locations})=>
 '<optgroup label="'+escapeLabel(label)+'">'+locations.map(({value,city})=>
  '<option value="'+escapeLabel(value)+'"'+(value===DEFAULT_CHART_ZONE?' selected':'')+'>'+escapeLabel(city)+'</option>'
 ).join('')+'</optgroup>').join('');
function pinChartZones(html){
 const marker=/(<select name="zone" id="birth-time-zone">)[\s\S]*?(<\/select>)/g;
 if(Array.from(html.matchAll(marker)).length!==1)throw Error('Chart page is missing a unique birth zone select');
 return html.replace(marker,(_whole,start,end)=>start+zoneMarkup()+end);
}

const relationshipWorkerProgram=await buildRelationshipEvidenceWorker();
await writeFile(new URL('relationship-evidence.worker.js',docs),relationshipWorkerProgram);
for(const [name,compile] of [['calculator',()=>buildCalculator(relationshipWorkerProgram)],['clash-context',buildClashContext]]){
 const program=await compile(), scriptFile=name+'.bundle.js', styleFile=name+'.css';
 const pageUrl=new URL(name+'.html',docs);
 const [html,style]=await Promise.all([readFile(pageUrl,'utf8'),readFile(new URL(styleFile,docs),'utf8')]);
 const source=name==='calculator'?pinChartZones(html):html;
 const pinned=pin(pin(source,'src',scriptFile,program),'href',styleFile,style);
 await writeFile(new URL(scriptFile,docs),program);
 await writeFile(pageUrl,versionLabel(pinned));
}

// Keep the public reference table synchronized with the same lookup as the calculator.
const page = new URL('../../docs/hidden-stems.html', import.meta.url);
const original = await readFile(page,'utf8');
const rows = Object.entries(BRANCH_LABELS).map(([branch,character]) => {
  const stems = hiddenStemsFor(branch);
  const cells = ['carryover','intermediate','principal'].map(role => {
    const stem = stems.find(s=>s.role===role);
    return stem ? '<td><a href="stems.html#stem-'+stem.stem.toLowerCase()+'">'+stem.stem+' <small lang="ko-Hani">'+stem.character+'</small></a></td>' : '<td><span aria-label="None">—</span></td>';
  }).join('');
  return '<tr id="hidden-'+branch.toLowerCase()+'"><th scope="row"><a href="branches.html#branch-'+branch.toLowerCase()+'">'+branch+' <small lang="ko-Hani">'+character+'</small></a></th>'+cells+'</tr>';
}).join('\n');
const markers=/<!-- roster:start -->[\s\S]*?<!-- roster:end -->/;
if(!markers.test(original)) throw Error('Missing hidden stems roster markers');
await writeFile(page,original.replace(markers,'<!-- roster:start -->\n<tbody>\n'+rows+'\n</tbody>\n<!-- roster:end -->'));

// Publish the complete directory as static HTML so exact row links work without JavaScript.
const dayDirectoryPage = new URL('day-pillar-directory.html', docs);
const {updateDayPillarDirectory} = await import('./build-day-pillar-directory.mjs');
await writeFile(dayDirectoryPage, updateDayPillarDirectory(await readFile(dayDirectoryPage,'utf8')));

await buildToolPages(docs);
await buildNamingPage(docs);
await buildSharedStyles(docs,await buildSiteNavigation(docs));
