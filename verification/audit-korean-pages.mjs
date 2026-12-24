// Opt-in audit of rendered Korean text, not a translation-completeness certificate.
// npm ci --prefix verification
// node verification/audit-korean-pages.mjs
// Use --strict in CI once the reviewed findings are cleared.
// Use JEONG_CHROMIUM_CHANNEL=msedge for installed Edge; Chromium by default.
// Use JEONG_PREVIEW_URL plus JEONG_EXPECTED_SHA against a specific live snapshot.
// Use --examples to visit every internally linked worked-example URL as well.
// Use --worked-locales to assert that all linked Korean and Japanese banners and return links are localized.
import assert from 'node:assert/strict';
import { readFile, readdir, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { dirname, extname, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const docs=resolve(dirname(fileURLToPath(import.meta.url)),'../docs');
const widths=[320,1280],states=['default','expanded'];
const strict=process.argv.includes('--strict'),workedLocales=process.argv.includes('--worked-locales');
const examples=workedLocales||process.argv.includes('--examples');
const filename=process.env.JEONG_KOREAN_AUDIT_REPORT;
const staticRoutes=(await readdir(docs)).filter(name=>name.endsWith('.html')).sort();
const variants=new Set();
if(examples)for(const route of staticRoutes){
 const source=await readFile(resolve(docs,route),'utf8');
 for(const [,href] of source.matchAll(/href=["']([^"' ]+\.html\?example=[^"' #<]+)(?:#[^"']*)?["']/gu)){
  const candidate=new URL(href.replace(/&amp;/gu,'&'),'https://localhost/');
  if(candidate.origin==='https://localhost'&&staticRoutes.includes(candidate.pathname.slice(1)))
   variants.add(candidate.pathname.slice(1)+candidate.search);
 }
}
const routes=[...staticRoutes,...[...variants].sort()];
const mime={'.html':'text/html','.css':'text/css','.js':'text/javascript','.mjs':'text/javascript','.json':'application/json','.svg':'image/svg+xml'};
const server=createServer(async(req,res)=>{
 try{
  const file=resolve(docs,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));
  assert.ok(!relative(docs,file).split(sep).includes('..'));
  const bytes=await readFile(file);
  res.setHeader('content-type',(mime[extname(file)]??'application/octet-stream')+'; charset=utf-8');
  res.end(bytes);
 }catch{res.statusCode=404;res.end();}
});
await new Promise(done=>server.listen(0,'127.0.0.1',done));
const base=(process.env.JEONG_PREVIEW_URL??'http://127.0.0.1:'+server.address().port).replace(/\/$/u,'');
const pinned=process.env.JEONG_EXPECTED_SHA;
async function verifyLiveSha(){
 if(!pinned)return;
 const response=await fetch(base+'/site-commit.txt?audit='+Date.now(),{cache:'no-store',signal:AbortSignal.timeout(10000)});
 assert.ok(response.ok,'Cannot verify published site commit');
 assert.equal((await response.text()).trim(),pinned,'Published site changed during the audit');
}
function inspectRenderedText(){
  const visible=el=>el.checkVisibility({checkVisibilityCSS:true});
  const normalize=value=>value.replace(/\s+/gu,' ').trim();
  const out=[],seen=new Set();
  function inspect(el,value,kind){
   const text=normalize(value);
   if(!/[A-Za-z]{2,}/u.test(text))return;
   let current=text;
   const allowances=[];
   function allow(pattern,reason){
    current=current.replace(pattern,()=>{if(!allowances.includes(reason))allowances.push(reason);return ' ';});
   }
   allow(/\bJeong Engine\b/giu,'project name');
   if(el.closest('#naming-flow-examples,#naming-example-for-chart'))allow(/\b(?:Sam Holt|Cole Banks|Cole Mason|Kate Hall|Alice White)\b/gu,'example personal name used as pronunciation input');
   if(el.closest('#result.study-grid'))allow(/\bjeong-clash-context-study@\d+\b/gu,'verbatim rule-pack identifier');
   allow(/\b(?:GitHub|Unicode|IANA|UTC|GMT|AI)\b/gu,'name of a standard, organization, or abbreviation');
   allow(/\b(?:Africa|America|Antarctica|Arctic|Asia|Atlantic|Australia|Europe|Indian|Pacific)\/[A-Za-z0-9_+\-/]+\b/gu,'IANA time-zone identifier');
   allow(/\b(?:YYYY-MM-DD|YYYYMMDD|YYYY-MM|HH:MM(?::SS)?|HHMM|YYYY)\b/gu,'date or clock format notation');
   if(/[가-힣]/u.test(text))allow(/\b(?:Ten Gods|Indirect Officer)\b/gu,'English glossary name explicitly discussed in Korean prose');
   if(el.closest('code,kbd,samp,pre')&&/^(?:node verification\/[\w-]+\.mjs|kr-seasonal-roster@1)$/u.test(text))
    allow(/.+/u,'verbatim code or identifier');
   if(el.closest('[data-site-locale-picker]'))allow(/\b(?:English|Korean|Japanese)\b/gu,'language switcher autonym or accessibility label');
   const loc=[el.parentElement,el].filter(Boolean).map(e=>e.tagName.toLowerCase()+(e.id?'#'+e.id:'')+Array.from(e.classList).slice(0,2).map(c=>'.'+c).join('')).join(' > ');
   const key=[kind,text,loc].join('|');if(seen.has(key))return;seen.add(key);
   const remaining=normalize(current);
   const phrase=/\b[A-Za-z]{2,}(?:[\t :–—&/-]+[A-Za-z]{2,}){1,}\b/u;
   const uiWord=/\b(?:Loading|Back|Forward|Review|Current|Today|Previous|Next|Open|Expand|Hide|Show|Settings|Options|Theory|Reference|Glossary|Index|Details|Overview|Unknown|Confirmed|Source|Pass|See|Apply|Cancel|Ready|Local|Morning|Noon|Evening|Guide|Chart|Question|Worked|Example|directly|Read|Default|Output|Inputs?|Help|Results?|Calendar|Summary|Notes?)\b/iu;
   const suspicious=phrase.test(remaining)||uiWord.test(remaining);
   if(suspicious||allowances.length)out.push({kind,text,loc,suspicious,allowances,htmlLang:el.closest('[lang]')?.lang??null});
  }
  const walk=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
  for(let n=walk.nextNode();n;n=walk.nextNode()){
   const e=n.parentElement;
   if(!e||e.closest('script,style,template,noscript,[hidden]'))continue;
   if(getComputedStyle(e).visibility!=='visible')continue;
   const r=new Range();r.selectNodeContents(n);
   if(r.getClientRects().length)inspect(e,n.data,'text');
  }
  for(const e of document.querySelectorAll('[aria-label],[aria-description],[title],img[alt],[placeholder],meta[name=description],optgroup[label]')){
   const isMeta=e.matches('meta');
   if(!isMeta&&!visible(e)&&!(e.matches('optgroup')&&visible(e.closest('select'))))continue;
   for(const key of ['aria-label','aria-description','title','alt','placeholder','content','label'])
    if(e.hasAttribute(key))inspect(e,e.getAttribute(key),'@'+key);
  }
  for(const e of document.querySelectorAll('select option'))if(!e.hidden&&visible(e.closest('select')))inspect(e,e.textContent,'option label');
  inspect(document.documentElement,document.title,'document title');
  return out;
}

async function testScanner(browser){
 const page=await browser.newPage();
 try{
  await page.setContent('<html lang="ko"><body><button id="leak">Use the oldest date from this list</button>'
   +'<input aria-label="Open advanced birth settings"><p>예시로 날짜를 directly 비교해 보거나</p>'
   +'<p>Jeong Engine</p><p>한국 시간대: Asia/Seoul</p><p>날짜 형식 YYYY-MM-DD</p></body></html>');
  const rows=await page.evaluate(inspectRenderedText);
  const flagged=new Set(rows.filter(row=>row.suspicious).map(row=>row.text));
  const reviewed=new Set(rows.filter(row=>!row.suspicious&&row.allowances.length).map(row=>row.text));
  const rejected=['Use the oldest date from this list','Open advanced birth settings','예시로 날짜를 directly 비교해 보거나'];
  const accepted=['Jeong Engine','한국 시간대: Asia/Seoul','날짜 형식 YYYY-MM-DD'];
  for(const message of rejected)assert.ok(flagged.has(message),'Scanner did not flag: '+message);
  for(const message of accepted)assert.ok(reviewed.has(message),'Scanner did not allow: '+message);
  return {rejected,accepted};
 }finally{await page.close();}
}


async function checkWorkedBanners(browser,routes){
 const issues=[],checks=[];
 for(const locale of ['ko','ja'])for(const width of widths){
  const context=await browser.newContext({viewport:{width,height:800}});
  try{
   await context.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),locale);
   let next=0;
   await Promise.all(Array.from({length:4},async()=>{
    const page=await context.newPage();
    try{
     while(next<routes.length){
      const route=routes[next++];
      const type={'calculator.html':'calendar','timing.html':'timing','relationship.html':'relationship','date-selection.html':'date','naming.html':'naming'}[route.split('?')[0]];
      if(!type)continue;
      try{
       const response=await page.goto(base+'/'+route,{timeout:30000});
       assert.ok(response?.ok(),'Worked-example route did not load');
       await page.waitForFunction(l=>document.documentElement.lang===l
        &&document.querySelector('#site-locale')?.value===l
        &&!document.documentElement.hasAttribute('data-site-locale-pending'),locale,{timeout:12000});
       const banner=page.locator('#worked-'+type+'-example');
       await banner.waitFor({state:'visible',timeout:10000});
       const values=[await banner.innerText(),await banner.locator('a.theory-link').innerText()];
       const native=locale==='ko'?/\p{Script=Hangul}/u:/[\p{Script=Hiragana}\p{Script=Katakana}]/u;
       for(const [i,text] of values.entries()){
        const content=text.replace(/\b(?:UTC|GMT)\b/gu,'');
        const location=i?'return link':'banner';
        if(!native.test(content)||/[A-Za-z]{3,}/u.test(content))issues.push({route,width,locale,location,text});
       }
       checks.push({route,width,locale,count:values.length});
      }catch(error){issues.push({route,width,locale,error:String(error)});}
     }
    }finally{await page.close();}
   }));
  }finally{await context.close();}
 }
 return {checks,issues};
}
const report={base,pinned:pinned??null,staticRoutes:staticRoutes.length,workedExampleVariants:variants.size,widths,states,captures:[],exceptions:[],findings:[],errors:[]};
let browser;
try{
 await verifyLiveSha();
 browser=await chromium.launch(process.env.JEONG_CHROMIUM_CHANNEL?{channel:process.env.JEONG_CHROMIUM_CHANNEL}:{});
 report.positiveControl=await testScanner(browser);
 for(const width of widths){
  const context=await browser.newContext({viewport:{width,height:800}});
  try{
   await context.addInitScript(()=>localStorage.setItem('jeong.site.locale','ko'));
   let next=0;
   await Promise.all(Array.from({length:4},async()=>{
    const page=await context.newPage();
    while(next<routes.length){
     const route=routes[next++];
     try{
      const response=await page.goto(base+'/'+route,{timeout:30000});
      assert.ok(response?.ok(),'Route navigation failed');
      await page.waitForFunction(()=>document.documentElement.lang==='ko'
       &&document.querySelector('#site-locale')?.value==='ko'
       &&!document.documentElement.hasAttribute('data-site-locale-pending'),null,{timeout:12000});
      for(const state of states){
       if(state==='expanded'){
        // Set native disclosures directly: don't activate forms, links, or dialogs.
        await page.locator('details').evaluateAll(nodes=>nodes.forEach(el=>{el.open=true;}));
       }
       const result=await page.evaluate(inspectRenderedText);
       report.captures.push({route,width,state,rows:result.length});
       for(const item of result)(item.suspicious?report.findings:report.exceptions).push({route,width,state,...item});
      }
     }catch(error){report.errors.push({route,width,error:String(error)});}
    }
    await page.close();
   }));
  }finally{await context.close();}
 }
 if(workedLocales)report.workedLocales=await checkWorkedBanners(browser,[...variants].sort());
 await verifyLiveSha();
 if(filename)await writeFile(filename,JSON.stringify(report,null,2)+'\n','utf8');
 console.log(JSON.stringify({
  staticRoutes:report.staticRoutes,workedExampleVariants:report.workedExampleVariants,widths,states,
  positiveControl:report.positiveControl,captures:report.captures.length,exceptionRows:report.exceptions.length,
  workedLocaleChecks:report.workedLocales?.checks.length??0,workedLocaleIssues:report.workedLocales?.issues??[],
  findings:report.findings,errors:report.errors,
 },null,2));
 assert.deepEqual(report.errors,[],'Audit could not cover every route');
 assert.equal(report.captures.length,routes.length*widths.length*states.length);
 if(workedLocales){
  assert.deepEqual(report.workedLocales.issues,[],'Worked examples contain mixed-language or missing controls');
  assert.equal(report.workedLocales.checks.length,variants.size*widths.length*2,'Worked-example coverage is incomplete');
 }
 if(strict)assert.equal(report.findings.length,0,'Rendered strings require language review');
}finally{
 await browser?.close();
 await new Promise(done=>server.close(done));
}
