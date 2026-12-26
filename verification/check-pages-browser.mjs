import assert from 'node:assert/strict';
import {readFile, readdir} from 'node:fs/promises';
import {createServer} from 'node:http';
import {dirname,extname,join,resolve,relative,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright';

const docs=resolve(dirname(fileURLToPath(import.meta.url)),'../docs');
const routes=(await readdir(docs)).filter(name=>name.endsWith('.html')).sort();
const mime={'.html':'text/html','.css':'text/css','.js':'text/javascript','.mjs':'text/javascript','.json':'application/json','.svg':'image/svg+xml'};
const server=createServer(async(q,r)=>{
 try{
  const disk=resolve(docs,'.'+decodeURIComponent(new URL(q.url,'http://localhost').pathname));
  assert.ok(!relative(docs,disk).split(sep).includes('..'));
  const data=await readFile(disk);
  r.setHeader('content-type',(mime[extname(disk)]??'application/octet-stream')+'; charset=utf-8');
  r.end(data);
 }catch{r.statusCode=404;r.end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const base=process.env.JEONG_PREVIEW_URL??'http://127.0.0.1:'+server.address().port;
let browser;
const localeCases={
 'daeun.html':{'#modeled-decade-edges':2},
 'date-review-guide.html':{'#occupied-rule-across-signs':1,'#possible-day-window-shares':1,'#one-unresolved-booking-window':1},
 'relationship-temperature.html':{'#different-decade-starts':2,'#short-relationship-question':1,'#different-decade-starts-short':1},
};
const assertLanguage=async(p,lang,route)=>{
 const result=await p.evaluate(({lang,cases})=>{
  const root=document.querySelector('main')??document.body;
  const visible=el=>el.checkVisibility({visibilityProperty:true});
  const candidates=Array.from(root.querySelectorAll(':is(main,section,aside,article,div,blockquote,p,h1,h2,h3,ol,ul,li,figure,figcaption,details,summary)[lang]'));
  const foreign=candidates.filter(el=>['en','ko','ja'].includes(el.lang)&&el.lang!==lang&&el.textContent.trim()&&visible(el))
   .map(el=>el.tagName+' '+el.lang+' '+el.textContent.trim().slice(0,78));
  const reads=[];
  for(const [selector,links] of Object.entries(cases??{})){
   const el=document.querySelector(selector);
   if(!el){reads.push({selector,error:'missing'});continue;}
   const text=el.innerText, kanas=/[\u3040-\u30ff]/u.test(text), hangul=/[\uac00-\ud7a3]/u.test(text);
   const examples=Array.from(el.querySelectorAll('a[href*="?example="]')).filter(visible);
   if(examples.length!==links||new Set(examples.map(a=>a.getAttribute('href'))).size!==links||
    (lang==='ko'&&(!hangul||kanas))||(lang==='ja'&&(!kanas||hangul))||(lang==='en'&&(kanas||hangul)))
    reads.push({selector,expectedLinks:links,actual:examples.length,kanas,hangul});
  }
  return {html:document.documentElement.lang,selected:document.querySelector('#site-locale')?.value,
   title:document.title,foreign,reads,overflow:document.documentElement.scrollWidth-innerWidth};
 },{lang,cases:localeCases[route]});
 assert.deepEqual([result.html,result.selected],[lang,lang],route);
 assert.ok(result.title.length>6,route+' missing title');
 if(route==='wolun.html'){
  const lesson=p.locator('#wolun-winter-three-boundaries');
  assert.match(await lesson.innerText(),{
   en:/December solstice.*Gyeong Ja.*Minor Cold.*Sin Chuk.*January 8/su,
   ko:/동지.*경자.*소한.*신축.*1월 8일/su,
   ja:/冬至.*庚子.*小寒.*辛丑.*1月8日/su,
  }[lang]);
  assert.deepEqual(await lesson.locator('a').evaluateAll(links=>links.map(a=>new URL(a.href).searchParams.get('search_year'))),['2026','2027']);
 }
 assert.deepEqual(result.foreign,[],route+' visible prose in a different language');
 assert.deepEqual(result.reads,[],route+' duplicate or mixed worked example');
 assert.ok(result.overflow<=1,route+' layout overflow '+result.overflow+' at '+(await p.evaluate(()=>innerWidth))+'px in '+lang);
};

async function revealKoreanAuditDetails(root){
 for(let depth=0;depth<3;depth++){
  await root.locator('details').evaluateAll(nodes=>nodes.filter(e=>e.checkVisibility({visibilityProperty:true})).forEach(e=>{e.open=true;}));
  await root.page().evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
 }
}
async function assertKoreanResultWords(root,rejected,expected){
 const text=await root.innerText();
 assert.doesNotMatch(text,rejected);
 assert.match(text,expected);
}
const settled=async(p,l)=>{
 await p.locator('#site-locale').waitFor({state:'visible'});
 await p.waitForFunction(l=>document.documentElement.lang===l&&!document.documentElement.hasAttribute('data-site-locale-pending'),l);
};
const variants=[
 ['calculator','calculator.html',async p=>{
  await p.locator('#birth-date').fill('1994-03-18');await p.locator('#birth-time').fill('10:10');
  await p.locator('#daeun-sex').selectOption('male');
  await p.locator('#chart-form button[type=submit]').click();
  await p.locator('#calendar-overview').waitFor();
  assert.deepEqual(await p.locator('.natal-basics-table thead th[data-position]').evaluateAll(els=>els.map(el=>el.dataset.position)),['hour','day','month','year']);
  for(const id of ['daeun','seun','wolun','ilun']){
   const m=p.locator('[data-fortune-panel='+id+']'),table=m.locator('[data-fortune-table='+id+']');
   assert.ok(await table.isVisible(),id);
   const button=table.locator('[aria-pressed=true]');
   assert.equal(await button.count(),1,id+' has no unique selection');
   const col=await button.getAttribute('data-fortune-choice');
   assert.ok(await table.locator('[data-fortune-row=hidden] [data-fortune-cell="'+col+'"] a').count()>0,id);
   const styles=await button.evaluate(e=>{
    const s=getComputedStyle(e),c=getComputedStyle(e.closest('th'));
    return [s.backgroundColor,c.backgroundColor,s.boxShadow];
   });
   assert.equal(styles[0],'rgba(0, 0, 0, 0)',id+' selected button must not use a solid bar');
   assert.equal(styles[1],'rgb(242, 244, 236)',id+' scoped active-column tint');
   assert.notEqual(styles[2],'none',id+' missing selection underline');
   await m.locator('#calendar-'+id+'-details > summary').click();
   assert.ok(await m.locator('#'+id+'-layer').isVisible(),id+' detail hidden after opening');
  }
  await p.locator('.calendar-month-view > summary').click();
  assert.ok(await p.locator('#daily-calendar-grid').isVisible());
 }],
 ['timing','timing.html',async p=>{
  await p.locator('#birth-date').fill('1994-03-18');await p.locator('#birth-time').fill('10:10');
  const settings=p.locator('#chart-settings');
  const date=settings.locator('[name=ilunDate]');
  const score=p.locator('#ilun-activation');
  const evidence=score.locator('[data-daily-evidence-examples] > li');
  const chooseDay=async day=>{
   await p.locator('.chart-settings-open').click();
   const group=settings.locator('#ilun-options');
   if(!await group.evaluate(el=>el.open))await group.locator(':scope > summary').click();
   await date.fill(day);await settings.locator('.chart-settings-apply').click();
   await settings.waitFor({state:'hidden'});
  };
  for(const [day,firstLinks] of [
   ['2024-02-01',['six-break','punishment-pair']],
   ['2024-02-04',['six-harmony']],
  ]){
   await chooseDay(day);
   assert.match(await score.innerText(), /3 \/ 8 checks active/u);
   assert.deepEqual(await evidence.first().locator('a').evaluateAll(els=>els.map(a=>a.hash.slice(1))),firstLinks);
  }
  await chooseDay('2027-02-07');
  assert.match(await score.innerText(), /1 \/ 8 checks active/u);
  assert.equal(await evidence.count(),1);
  assert.ok(await evidence.first().isVisible(),'daily evidence should not require an extra click');
  assert.match(await evidence.first().locator('a').getAttribute('href'),/^natal-interactions\.html#.+$/u);

  const f=p.locator('#layered-timing-form');
  await f.locator('[name=date]').fill('2027-02-07');await f.locator('[name=time]').fill('21:00');
  await f.locator('.timing-settings-open').click();
  await f.locator('[name=direction]').selectOption('skip');await f.locator('#timing-observation-settings .chart-settings-apply').click();
  await f.locator('button[type=submit]').click();
  await p.waitForFunction(()=>Boolean(document.querySelector('#layered-timing-results')?.innerText.trim())).catch(async e=>{throw Error('Timing result missing: '+await p.locator('#layered-timing-status').innerText(),{cause:e});});
 }],
 ['relationship','relationship.html?example=relationship-staggered-decade-short',async p=>{
  await p.locator('#relationship-form button[type=submit]').click();
  const t=p.locator('#relationship-timing-context');if(!await t.evaluate(x=>x.open))await t.locator(':scope > summary').click();
  await t.getByRole('button',{name:'Check this date'}).click();
  const d=t.locator('[data-relationship-observation-delta]');if(!await d.evaluate(x=>x.open))await d.locator(':scope > summary').click();
  await d.getByRole('button',{name:'Compare relationship dates'}).click();
  const relationshipEvidence=p.locator('#relationship-evidence-details');
  if(!await relationshipEvidence.evaluate(x=>x.open))await relationshipEvidence.locator(':scope > summary').click();
  assert.ok(await p.locator('#relationship-temperature-result').isVisible());
  assert.ok(await p.locator('#relationship-results').innerText());
  const reading=p.locator('#relationship-reading');
  assert.ok(await reading.locator(':scope > [data-relationship-first-look]:first-child').isVisible());
  assert.ok(await reading.locator(':scope > [data-relationship-overview-temperature]:nth-child(2)').isVisible());
  const first=t.locator(':scope > form');
  await first.locator('[name=zone]').selectOption('Asia/Tokyo');
  await first.locator('[name=date]').fill('2021-09-02');await first.locator('[name=time]').fill('12:00');
  await first.locator('button[type=submit]').click();
  if(!await d.evaluate(x=>x.open))await d.locator(':scope > summary').click();
  await d.locator('[name=laterRelationshipDate]').fill('2021-09-05');
  await d.locator('[name=laterRelationshipTime]').fill('12:00');
  await d.locator('form button[type=submit]').click();
  const joint=d.locator('[data-relationship-joint-periods]');
  await joint.waitFor({state:'attached'});
  if(!await joint.evaluate(x=>x.open))await joint.locator(':scope > summary').click();

 }],
 ['date-selection','date-selection.html?example=date-selection-day-window-shares',async p=>{
  await p.locator('#chart-form button[type=submit]').click();const f=p.locator('#date-review-form');
  await f.locator('[name=start]').fill('2024-03-08');await f.locator('[name=end]').fill('2024-03-10');
  await f.locator('[name=time]').fill('00:30');await f.locator('.date-review-settings-open').click();
  await f.locator('[name=windowEnd]').fill('02:30');await f.locator('[name=endDayOffset]').selectOption('0');
  await f.locator('#date-review-settings .chart-settings-apply').click();
  assert.ok(await p.locator('#date-review-results').innerText());
 }],
 ['date-selection-clock','date-selection.html?example=date-selection-day-window-shares',async p=>{
  await p.locator('#chart-form button[type=submit]').click();
  await p.locator('#date-review-form button[type=submit]').click();
  assert.match(await p.locator('#date-review-results').innerText(), /The clock labels look 420 minutes apart/u);
  assert.match(await p.locator('[data-date-review-first-look]').innerText(), /pass the scheduling checks/u);

 }],
 ['naming','naming.html',async p=>{
  const birth=p.locator('#naming-birth-form');await birth.locator('[name=date]').fill('1988-07-01');
  await birth.getByRole('button',{name:'Calculate birth chart'}).click();
  const f=p.locator('#naming-form');
  await f.getByText('Enter phonetics or compare pronunciations',{exact:true}).first().click();
  for(const [key,value] of [['given-name','Soma'],['given-sounds','s m'],['given-other','h m']])await f.locator('[name='+key+']').fill(value);
  await f.getByRole('button',{name:'Compare sound and meaning'}).click();
  assert.ok(await p.locator('#naming-result').innerText());
  assert.ok(await p.locator('#naming-result [data-naming-first-look]:first-child').isVisible());
  assert.match(await p.locator('#naming-result [data-naming-first-look] + p').innerText(),/2 first sounds and 0 chosen meanings/u);

 }],
];
async function renderedEnglish(p){
 return p.evaluate(()=>{
  const words=new Set(),walk=document.createTreeWalker(document.querySelector('main')??document.body,NodeFilter.SHOW_TEXT);
  for(let n=walk.nextNode();n;n=walk.nextNode()){
   const el=n.parentElement,word=n.data.trim().replace(/\s+/gu,' ');
   if(word&&/[A-Za-z].*[A-Za-z]/u.test(word)&&!el.closest('script,style,code,textarea,[translate=no],#timing-locale-control')
    &&el.checkVisibility({visibilityProperty:true}))words.add(word);
  }
  return [...words];
 });
}
function intentionalToolNotation(tool,text){
 if(['calculator','relationship'].includes(tool)&&/^(?:\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2} UTC|Asia\/Seoul|UTC\+09:00)$/u.test(text))return true;
 return tool==='naming'&&['k, ŋ, g','k, ŋ, ɡ','k, ɡ, g','p, b, m, f, v','s, z, ʃ, ʒ','t, d, n, l'].includes(text);
}
try{
 assert.ok(routes.length>60,'Full Pages inventory missing');
 browser=await chromium.launch(process.env.JEONG_CHROMIUM_CHANNEL?{channel:process.env.JEONG_CHROMIUM_CHANNEL}:{});
 for(const [lang,route] of [['ko','calculator.html'],['ja','relationship.html']]){
  const ctx=await browser.newContext({viewport:{width:390,height:840}});
  try{
   await ctx.addInitScript(lang=>localStorage.setItem('jeong.site.locale',lang),lang);
   const p=await ctx.newPage();
   let release;
   const network=new Promise(resolve=>{release=resolve;});
   const pattern='**/site-locale-data.json*';
   await p.route(pattern,async r=>{await network;await r.continue().catch(()=>{});});
   await p.goto(base+'/'+route,{waitUntil:'domcontentloaded'});
   await p.waitForTimeout(4400);
   assert.equal(await p.locator('main').isVisible(),false,lang+' displayed English while locale was downloading');
   release();
   await settled(p,lang);
   assert.ok(await p.locator('main').isVisible(),lang+' did not recover when the locale arrived');
   await p.unroute(pattern);
   await p.route(pattern,r=>r.abort());
   await p.reload({waitUntil:'domcontentloaded'});
   const retry=p.locator('[data-locale-retry]');
   await retry.waitFor({state:'visible'});
   assert.equal(await retry.getAttribute('lang'),lang);
   assert.equal(await p.locator('main').isVisible(),false,lang+' displayed English after locale fetch failed');
   await p.unroute(pattern);
   await retry.click();
   await settled(p,lang);
   assert.ok(await p.locator('main').isVisible(),lang+' retry did not restore translated page');
  }finally{await ctx.close();}
 }
 for(const width of [320,640,1024,1537])for(const lang of ['en','ko','ja']){
  const ctx=await browser.newContext({viewport:{width,height:900}});
  try{
   await ctx.addInitScript(locale=>localStorage.setItem('jeong.site.locale',locale),lang);
   const page=await ctx.newPage();await page.goto(base+'/calculator.html');await settled(page,lang);
   const controls=page.locator('.birth-core-fields :is(#birth-calendar,#birth-date,#birth-time,#birth-time-zone,#daeun-sex,select[name=dayRule])');
   assert.equal(await controls.count(),6);
   const dimensions=()=>controls.evaluateAll(rows=>rows.map(e=>{
    const r=e.getBoundingClientRect(),base=e.closest('.birth-core-fields').getBoundingClientRect();
    return [r.x-base.x,r.y-base.y,r.width,r.height];
   }));
   const original=await dimensions();
   const rowSizes=Object.values(Object.groupBy(original,box=>box[1])).map(row=>row.length);
   const expected={320:[1,1,1,1,1,1],640:[2,2,2],1024:[3,3],1537:[6]}[width];
   assert.deepEqual(rowSizes,expected,width+' '+lang+' birth inputs do not align '+JSON.stringify(original));
   await page.locator('#birth-calendar').selectOption('korean-lunar');
   await page.locator('#birth-lunar-leap').check();
   await page.locator('#birth-time-zone').selectOption('America/New_York');
   await page.locator('#daeun-sex').selectOption('female');
   await page.locator('#chart-form select[name=dayRule]').selectOption('midnight');
   await page.locator('#birth-time-unknown').check();
   const trigger=page.locator('.chart-settings-open'),settings=page.locator('#chart-settings');
   const originalLongitude=await settings.locator('[name=birthLongitude]').inputValue();
   await trigger.click();await settings.waitFor({state:'visible'});
   assert.equal(await settings.getAttribute('aria-labelledby'),'chart-settings-title');
   await settings.locator('#birth-longitude-options > summary').click();
   await settings.locator('[name=birthLongitude]').fill('-74');
   await settings.locator('#daeun-options > summary').click();
   await page.keyboard.press('Escape');await settings.waitFor({state:'hidden'});
   assert.equal(await settings.locator('[name=birthLongitude]').inputValue(),originalLongitude);
   assert.equal(await trigger.evaluate(e=>document.activeElement===e),true);
   await trigger.click();
   const field=settings.locator('[name=birthLongitude]');
   const beforeReading=await page.locator('#calendar-overview').innerText();
   await field.fill('181');
   await settings.locator('.chart-settings-apply').click();
   assert.ok(await settings.isVisible(),width+' '+lang+' invalid settings closed the dialog');
   assert.equal(await field.getAttribute('aria-invalid'),'true');
   assert.equal(await field.evaluate(e=>document.activeElement===e),true);
   assert.equal(await page.locator('#calendar-overview').innerText(),beforeReading);
   await field.fill('-74');
   await settings.locator('.chart-settings-apply').click();await settings.waitFor({state:'hidden'});
   assert.equal(await settings.locator('[name=birthLongitude]').inputValue(),'-74');
   await trigger.click();
   await settings.locator('[name=birthLongitude]').fill('-72');
   await settings.locator('.chart-settings-cancel').click();await settings.waitFor({state:'hidden'});
   assert.equal(await settings.locator('[name=birthLongitude]').inputValue(),'-74');
   assert.equal(await trigger.evaluate(e=>document.activeElement===e),true);
   assert.ok(await trigger.locator('.chart-settings-count').isVisible());
   assert.deepEqual(await dimensions(),original,width+' '+lang+' optional settings shifted the basic fields');
   const spill=await page.evaluate(()=>[...document.querySelectorAll('main *')].flatMap(e=>{
    const r=e.getBoundingClientRect();
    return e.checkVisibility()&&!e.closest('[data-fortune-table],.natal-table-wrap,.calendar-fortune-strip')&&r.right>innerWidth+1?
     [[e.tagName,e.id,String(e.className).slice(0,70),r.right,e.textContent.trim().slice(0,45)]]:[];
   }).slice(0,12));
   assert.deepEqual(spill,[],width+' '+lang+' open birth options extend beyond the viewport');
   await assertLanguage(page,lang,'calculator.html');
  }finally{await ctx.close();}
 }
 for(const lang of ['en','ko','ja']){
  const ctx=await browser.newContext({viewport:{width:390,height:860}});
  try{
   await ctx.addInitScript(locale=>localStorage.setItem('jeong.site.locale',locale),lang);
   const p=await ctx.newPage();await p.goto(base+'/calculator.html');await settled(p,lang);
   await p.locator('#calendar-overview').waitFor({state:'visible'});
   await p.locator('#birth-time-zone').selectOption('America/New_York');
   const prior=await p.locator('#calendar-overview').innerText();
   const dialog=p.locator('#chart-settings');await p.locator('.chart-settings-open').click();
   const field=name=>dialog.locator('[name='+name+']');
   const show=async id=>{
    const block=dialog.locator('#'+id);
    if(!await block.evaluate(e=>e.open))await block.locator(':scope > summary').click();
   };
   const apply=dialog.locator('.chart-settings-apply');
   const reject=async name=>{
    await apply.click();
    assert.ok(await dialog.isVisible(),lang+' invalid '+name+' closed the dialog');
    assert.equal(await field(name).getAttribute('aria-invalid'),'true');
    assert.equal(await field(name).evaluate(e=>document.activeElement===e),true);
    assert.equal(await dialog.locator('#chart-settings-error').getAttribute('lang'),lang);
    assert.equal(await p.locator('#calendar-overview').innerText(),prior,lang+' invalid draft rewrote the reading');
   };
   await show('seun-options');await field('seunYear').fill('2100');await reject('seunYear');await field('seunYear').fill('');
   await show('wolun-options');await field('wolunYear').fill('2024');await reject('wolunOrdinal');
   await field('wolunOrdinal').selectOption('2');await field('wolunYear').fill('');await reject('wolunYear');
   await field('wolunOrdinal').selectOption('');
   await show('ilun-options');await field('ilunTime').fill('10:10');await reject('ilunDate');
   await field('ilunDate').fill('2024-02-30');await reject('ilunDate');
   await field('ilunDate').fill('2024-02-29');await field('ilunTime').fill('24:00');await reject('ilunTime');
   await field('ilunDate').fill('2024-03-10');await field('ilunTime').fill('02:15');await reject('ilunTime');
   await field('ilunDate').fill('2024-11-03');await field('ilunTime').fill('01:30');await reject('ilunFold');
   await field('ilunFold').selectOption('later');
   await dialog.locator('.chart-settings-cancel').click();await dialog.waitFor({state:'hidden'});
   assert.equal(await field('ilunDate').inputValue(),'');
   assert.equal(await field('ilunTime').inputValue(),'');
   assert.equal(await p.locator('#calendar-overview').innerText(),prior);
  }finally{await ctx.close();}
 }
 console.log('Validated settings errors and Cancel in English, Korean and Japanese.');
 for(const lang of ['en','ko','ja']){
  const ctx=await browser.newContext({viewport:{width:390,height:900}});
  try{
   await ctx.addInitScript(locale=>localStorage.setItem('jeong.site.locale',locale),lang);
   const p=await ctx.newPage();await p.goto(base+'/calculator.html');await settled(p,lang);
   const panel=p.locator('#calendar-overview');await panel.waitFor();
   const prior=await panel.innerText();
   const birthTime=p.locator('#birth-time'),birthDate=p.locator('#birth-date'),submit=p.locator('#chart-form button[type=submit]');
   await p.locator('#birth-time-zone').selectOption('America/New_York');
   await birthDate.fill('2024-03-10');await birthTime.fill('02:15');await submit.click();
   const alert=p.locator('#recorded-birth-clock-error');
   assert.equal(await alert.getAttribute('lang'),lang);
   assert.equal(await birthTime.evaluate(e=>document.activeElement===e),true);
   assert.equal(await panel.innerText(),prior);
   await birthDate.fill('2024-11-03');await birthTime.fill('01:30');await submit.click();
   const dialog=p.locator('#chart-settings'),fold=dialog.locator('[name=fold]');
   await dialog.waitFor();
   assert.equal(await fold.getAttribute('aria-invalid'),'true');
   assert.equal(await fold.evaluate(e=>document.activeElement===e),true);
   assert.equal(await dialog.locator('#chart-settings-error').getAttribute('lang'),lang);
   assert.equal(await panel.innerText(),prior);
   assert.match(await dialog.locator('.repeated-clock-offsets').innerText(),/UTC−04:00.*UTC−05:00/u);
   await p.keyboard.press('Escape');await dialog.waitFor({state:'hidden'});
   assert.equal(await fold.inputValue(),'');assert.equal(await panel.innerText(),prior);
   await submit.click();await fold.selectOption('later');
   await dialog.locator('.chart-settings-apply').click();await dialog.waitFor({state:'hidden'});
   assert.notEqual(await panel.innerText(),prior);
   assert.match(await p.locator('#birth-clock-fields').textContent(),/(?:UTC|GMT)[−-]05:00/u);
   const trace=await p.locator('#birth-clock-fields').textContent();
   assert.ok(trace.includes({en:'Repeated local time',ko:'중복 출생 시각',ja:'重複した出生時刻'}[lang]));
   assert.ok(trace.includes({en:'00:00 (midnight)',ko:'00:00 (자정)',ja:'00:00（午前0時）'}[lang]));
   await birthDate.fill('2025-11-02');assert.equal(await fold.inputValue(),'');
   await submit.click();await dialog.waitFor();assert.equal(await fold.evaluate(e=>document.activeElement===e),true);
   await p.keyboard.press('Escape');await dialog.waitFor({state:'hidden'});
  }finally{await ctx.close();}
 }
 console.log('Calculator: verified skipped birth time and explicit second occurrence in three languages.');

 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const ctx=await browser.newContext({viewport:{width,height:900}});
  try{
   await ctx.addInitScript(locale=>localStorage.setItem('jeong.site.locale',locale),lang);
   const p=await ctx.newPage();await p.goto(base+'/calculator.html');await settled(p,lang);
   const form=p.locator('#chart-form'),sample=p.locator('#calendar-example-label'),entry=form.locator('#calendar-example-entry');
   const date=form.locator('#birth-date'),time=form.locator('#birth-time'),zone=form.locator('#birth-time-zone');
   const panel=p.locator('#calendar-overview');
   assert.equal(await sample.innerText(),{en:'Example birth chart',ko:'예시 명식',ja:'例の命式'}[lang]);
   assert.equal(await sample.getAttribute('lang'),lang);
   assert.equal(await date.inputValue(),'1994-03-18');
   assert.ok(await entry.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
   if(process.env.JEONG_MANSE_EXAMPLE_PROOF&&lang==='ko'){
    await entry.scrollIntoViewIfNeeded();await p.screenshot({path:process.env.JEONG_MANSE_EXAMPLE_PROOF+'-start-'+width+'.png'});
   }
   await zone.selectOption('Asia/Tokyo');
   await entry.locator('button').press('Enter');
   assert.equal(await date.inputValue(),'');assert.equal(await time.inputValue(),'');
   assert.equal(await zone.inputValue(),'Asia/Tokyo');
   assert.equal(await date.evaluate(e=>document.activeElement===e),true);
   assert.equal(await entry.isVisible(),false);assert.equal(await panel.isVisible(),false);
   await date.fill('1994-03-18');await time.fill('10:10');await form.locator('button[type=submit]').click();
   await panel.waitFor();assert.equal(await sample.isVisible(),false);
   await p.reload();await settled(p,lang);
   assert.ok(await sample.isVisible());
   await date.fill('1995-04-05');
   assert.equal(await entry.isVisible(),false);assert.ok(await sample.isVisible());
   await form.locator('button[type=submit]').click();assert.equal(await sample.isVisible(),false);
  }finally{await ctx.close();}
 }
 console.log('Manseoryeok: sample is labeled, own-details action preserves time zone, and an applied personal chart is not called a sample.');

 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const ctx=await browser.newContext({viewport:{width,height:880}});
  try{
   await ctx.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await ctx.newPage();p.setDefaultTimeout(10000);
   await p.goto(base+'/calculator.html');await settled(p,lang);
   await p.locator('#birth-date').fill('1994-03-18');
   await p.locator('#birth-time').fill('10:10');
   await p.locator('#daeun-sex').selectOption('male');
   await p.locator('#chart-form button[type=submit]').click();
   const lookup=p.locator('#calendar-period-details'),seun=p.locator('[data-fortune-table=seun]');
   const active=seun.locator('button[aria-pressed=true]');
   const read=()=>Promise.all(['daeun','seun','wolun','ilun'].map(k=>
    p.locator('[data-current-period='+k+']').evaluate(e=>[e.dataset.status,e.dataset.currentPillar??null])));
   const before=await read(),observation=await lookup.locator(':scope > span').innerText();
   const activeYear=await active.getAttribute('data-fortune-choice');
   const another=seun.locator('button[aria-pressed=false]').first();
   const selectedYear=await another.getAttribute('data-fortune-choice');
   await another.focus();await p.keyboard.press('Enter');
   assert.equal(await active.getAttribute('data-fortune-choice'),selectedYear);
   assert.equal(await active.evaluate(e=>e===document.activeElement),true);
   assert.notDeepEqual(await read(),before);
   const reset=lookup.locator('button');
   await reset.focus();await p.keyboard.press('Enter');
   assert.equal(await reset.count(),0);
   assert.equal(await lookup.locator(':scope > span').innerText(),observation);
   assert.deepEqual(await read(),before);
   assert.equal(await active.getAttribute('data-fortune-choice'),activeYear);
   assert.equal(await lookup.evaluate(e=>e===document.activeElement),true,'Focus stays at the updated lookup after the reset button disappears');
   await p.keyboard.press('Tab');
   assert.equal(await p.evaluate(()=>document.querySelector('#calendar-overview').contains(document.activeElement)),true,
    'The next Tab continues inside the reading instead of restarting at the header');
  }finally{await ctx.close();}
 }
 console.log('Manse keeps keyboard focus at the restored lookup in six locale and width contexts.');

 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
 const c=await browser.newContext({viewport:{width,height:900}});
 try{
  await c.addInitScript(l=>{
   localStorage.setItem('jeong.site.locale',l);
   window.__manseAuditNow=Date.UTC(2026,11,31,14,59,0);
   Date.now=()=>window.__manseAuditNow;
  },lang);
  const p=await c.newPage();p.setDefaultTimeout(12000);await p.goto(base+'/calculator.html');await settled(p,lang);
  await p.locator('#birth-date').fill('1994-03-18');
  await p.locator('#birth-time').fill('10:10');
  await p.locator('#birth-time-zone').selectOption('Asia/Seoul');
  await p.locator('#daeun-sex').selectOption('male');
  await p.locator('#chart-form button[type=submit]').click();
  const status=p.locator('#calendar-period-details'),clock=p.locator('[data-current-period=ilun] time');
  const first='2026-12-31T14:59:00.000Z';
  assert.equal(await clock.getAttribute('datetime'),first);
  await p.locator('[data-fortune-table=seun] button[aria-pressed=false]').first().click();
  assert.notEqual(await clock.getAttribute('datetime'),first);
  await p.evaluate(()=>{window.__manseAuditNow=Date.UTC(2026,11,31,15,1,0);});
  const restore=status.getByRole('button',{name:{en:'Return to lookup time',ko:'처음 조회한 시각으로',ja:'最初の照会時点に戻る'}[lang]});
  assert.equal(await restore.count(),1);
  await restore.press('Enter');
  assert.equal(await clock.getAttribute('datetime'),first);
  assert.equal(await status.evaluate(e=>e===document.activeElement),true);
  const today=p.locator('#daily-calendar-today');assert.equal(await today.count(),1);
  await today.click();
  assert.equal(await clock.getAttribute('datetime'),'2026-12-31T15:01:00.000Z');
  assert.equal(await p.locator('#daily-calendar-month').inputValue(),'2027-01');
 }finally{await c.close();}
 }
 console.log('Manse distinguishes the saved lookup from today across a year boundary in six locale and width contexts.');



 for(const lang of ['en','ko','ja']){
  const ctx=await browser.newContext({viewport:{width:390,height:900}});
  try{
   await ctx.addInitScript(locale=>localStorage.setItem('jeong.site.locale',locale),lang);
   const p=await ctx.newPage();await p.goto(base+'/calculator.html');await settled(p,lang);
   await p.locator('#calendar-overview').waitFor();
   const zone=p.locator('#birth-time-zone');await zone.selectOption('America/New_York');
   const trigger=p.locator('.chart-settings-open'),dialog=p.locator('#chart-settings'),apply=dialog.locator('.chart-settings-apply');
   const d=dialog.locator('[name=ilunDate]'),t=dialog.locator('[name=ilunTime]'),fold=dialog.locator('[name=ilunFold]');
   const section=dialog.locator('#ilun-options'),overview=p.locator('#calendar-overview');
   await trigger.click();if(!await section.evaluate(e=>e.open))await section.locator('summary').first().click();
   await d.fill('2024-11-03');await t.fill('01:30');await apply.click();
   assert.equal(await fold.evaluate(e=>document.activeElement===e),true);
   await fold.selectOption('later');await apply.click();await dialog.waitFor({state:'hidden'});
   const original=await overview.innerText();
   await trigger.click();assert.equal(await fold.inputValue(),'later');
   await d.fill('2025-11-02');assert.equal(await fold.inputValue(),'');
   await apply.click();assert.ok(await dialog.isVisible());
   assert.equal(await fold.evaluate(e=>document.activeElement===e),true);
   assert.equal(await overview.innerText(),original);
   await p.keyboard.press('Escape');await dialog.waitFor({state:'hidden'});
   assert.equal(await d.inputValue(),'2024-11-03');assert.equal(await fold.inputValue(),'later');
   assert.equal(await overview.innerText(),original);
   await trigger.click();await t.fill('01:35');assert.equal(await fold.inputValue(),'');
   await dialog.locator('.chart-settings-cancel').click();await dialog.waitFor({state:'hidden'});
   assert.equal(await t.inputValue(),'01:30');assert.equal(await fold.inputValue(),'later');
   await zone.selectOption('America/Toronto');assert.equal(await fold.inputValue(),'');
   await p.locator('#chart-form button[type=submit]').click();
   await dialog.waitFor();assert.equal(await fold.evaluate(e=>document.activeElement===e),true);
   assert.equal(await overview.innerText(),original);
   await fold.selectOption('earlier');await apply.click();await dialog.waitFor({state:'hidden'});
   assert.equal(await fold.inputValue(),'earlier');
  }finally{await ctx.close();}
 }
 console.log('Calculator: changing the daily date, time or zone clears only the prior clock occurrence; Cancel/Escape restores the applied draft.');

 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const ctx=await browser.newContext({viewport:{width,height:900}});
  try{
   await ctx.addInitScript(locale=>localStorage.setItem('jeong.site.locale',locale),lang);
   await ctx.addInitScript(()=>{Date.now=()=>Date.UTC(2027,0,1,1);});
   const p=await ctx.newPage();await p.goto(base+'/timing.html');await settled(p,lang);
   const chart=p.locator('#chart-form'),chartDialog=chart.locator('#chart-settings'),chartTrigger=chart.locator('.chart-settings-open');
   const f=p.locator('#layered-timing-form'),date=f.locator('[name=date]'),time=f.locator('[name=time]');
   await f.locator('[name=observationZone]').selectOption('America/New_York');
   assert.equal(await chart.locator('[name=dayRule]').isVisible(),false);
   await chartTrigger.click();
   const boundary=chartDialog.locator('[name=dayRule]');await boundary.selectOption('midnight');
   await p.keyboard.press('Escape');assert.equal(await boundary.inputValue(),'');
   await p.locator('#birth-date').fill('1994-03-18');await p.locator('#birth-time').fill('10:10');
   await chart.locator('button[type=submit]').click();
   assert.equal(await date.inputValue(),'2026-12-31');
   await date.fill('2024-05-20');
   await chart.locator('button[type=submit]').click();
   assert.equal(await date.inputValue(),'2024-05-20');
   const submit=f.locator('button[type=submit]'),trigger=f.locator('.timing-settings-open');
   const dialog=f.locator('#timing-observation-settings'),direction=dialog.locator('[name=direction]'),order=dialog.locator('[name=order]');
   const fold=dialog.locator('[name=fold]'),apply=dialog.locator('.chart-settings-apply');
   await date.fill('2024-05-20');await submit.click();
   const result=p.locator('#layered-timing-results'),prior=await result.innerText();
   assert.ok(prior);assert.equal(await direction.isVisible(),false);
   const year=await result.locator('[data-outlook-level=seun] .timing-outlook-pillar').innerText();
   assert.equal(year,{en:'Seun · Year · Gap Jin',ko:'세운 · 1년 · 갑진',ja:'年運・1年 · 甲辰'}[lang]);

   await trigger.click();assert.ok(await dialog.isVisible());
   const box=await dialog.boundingBox();assert.ok(box.x>=0&&box.x+box.width<=width);
   if(process.env.JEONG_TIMING_PROOF&&lang==='ko')await p.screenshot({path:process.env.JEONG_TIMING_PROOF+'-'+width+'.png'});
   await direction.selectOption('forward');await order.selectOption('2');assert.equal(await result.innerText(),prior);
   await p.keyboard.press('Escape');await dialog.waitFor({state:'hidden'});
   assert.equal(await direction.inputValue(),'');assert.equal(await order.inputValue(),'');assert.ok(await order.isDisabled());
   assert.equal(await result.innerText(),prior);assert.equal(await trigger.evaluate(e=>document.activeElement===e),true);
   await trigger.click();await direction.selectOption('forward');await order.selectOption('2');await apply.click();await dialog.waitFor({state:'hidden'});
   assert.equal(await order.inputValue(),'2');assert.notEqual(await result.innerText(),prior);
   const selected=await result.innerText();
   await f.locator('[name=observationZone]').selectOption('America/New_York');
   await date.fill('2024-03-10');await time.fill('02:15');await submit.click();
   assert.equal(await result.innerText(),selected);
   const status=p.locator('#layered-timing-status span');
   assert.equal(await status.getAttribute('lang'),lang);
   assert.equal(await time.evaluate(e=>document.activeElement===e),true);
   await date.fill('2024-11-03');await time.fill('01:30');await submit.click();
   await dialog.waitFor();assert.equal(await fold.evaluate(e=>document.activeElement===e),true);
   assert.equal(await result.innerText(),selected);
   assert.match(await dialog.locator('.repeated-clock-offsets').innerText(),/UTC−04:00.*UTC−05:00/u);
   await fold.selectOption('later');await apply.click();await dialog.waitFor({state:'hidden'});
   assert.notEqual(await result.innerText(),selected);
   await date.fill('2025-11-02');assert.equal(await fold.inputValue(),'');
   const lastValid=await result.innerText();
   await f.locator('#timing-use-today').click();assert.equal(await time.inputValue(),'01:30');
   assert.equal(await result.innerText(),lastValid);
   assert.deepEqual(await status.evaluateAll(nodes=>nodes.map(el=>el.lang)),[lang,lang]);
   await f.locator('[name=observationZone]').selectOption('Australia/Lord_Howe');
   await date.fill('2024-04-07');await time.fill('01:45');await submit.click();await dialog.waitFor();
   assert.match(await dialog.locator('.repeated-clock-offsets').innerText(),/UTC\+11:00.*UTC\+10:30/u);
   assert.equal(await dialog.locator('.repeated-clock-offsets').getAttribute('lang'),lang);
   assert.ok((await fold.getAttribute('aria-describedby')).split(/\s+/u).includes(await dialog.locator('.repeated-clock-offsets').getAttribute('id')));
   assert.equal(await fold.inputValue(),'');
   await p.keyboard.press('Escape');await dialog.waitFor({state:'hidden'});
  }finally{await ctx.close();}
 }
 console.log('Timing: verified observation settings, draft restore, skipped time and repeated time in three languages.');
 // Generated strings often have no lang attribute. Inspect the actual content
 // of disclosures, not just the locale picker and marked static sections.
 for(const width of [320,1280]){
  const ctx=await browser.newContext({viewport:{width,height:900}});
  try{
   await ctx.addInitScript(()=>localStorage.setItem('jeong.site.locale','ko'));
   const p=await ctx.newPage();await p.goto(base+'/timing.html');await settled(p,'ko');
   await p.locator('#birth-date').fill('1994-03-18');await p.locator('#birth-time').fill('10:10');
   await p.locator('#chart-form button[type=submit]').click();
   const f=p.locator('#layered-timing-form'),results=p.locator('#layered-timing-results');
   await f.locator('[name=date]').fill('2027-02-07');await f.locator('[name=time]').fill('21:00');await f.locator('button[type=submit]').click();
   const compare=results.locator('#personal-timing-comparison');
   await compare.locator(':scope > summary').click();
   await compare.locator('[name=comparisonDate]').fill('2027-02-08');await compare.locator('button[type=submit]').click();
   await revealKoreanAuditDetails(results);
   await assertKoreanResultWords(results,/Year branch|Month branch|No supported match|Rule evidence shown|No matching Ten God|Enter a time for both observations|Seun and Ilun|No such group with the checked period signs/u,/두 관측 시각을 모두 입력/u);
   const rel=await ctx.newPage();await rel.goto(base+'/relationship.html?example=relationship-short-question');await settled(rel,'ko');
   await rel.locator('#relationship-form button[type=submit]').click();
   const relationship=rel.locator('#relationship-results');
   await revealKoreanAuditDetails(relationship);
   const panel=rel.locator('#relationship-timing-context');
   if(!await panel.evaluate(e=>e.open))await panel.locator(':scope > summary').click();
   await panel.locator('form button[type=submit]').first().click();
   const later=panel.locator('[data-relationship-observation-delta]');
   if(!await later.evaluate(e=>e.open))await later.locator(':scope > summary').click();
   await later.locator('form button[type=submit]').click();
   await revealKoreanAuditDetails(panel);
   await assertKoreanResultWords(panel,/Exact sign and rule in|When did the exact pair recur|Both charts|No exact repeat in the checked periods|First observation: Different Five-Phase/u,/같은 글자와 같은 규칙/u);
   await assertKoreanResultWords(relationship,/Stems Gap|Branches O|Year Sul and Day O|Year Sul and Hour Sa/u,/갑 \/ 경: 천간충/u);
   await p.goto(base+'/timing.html?example=timing-conditional-day-branch');await settled(p,'ko');
   await p.locator('#layered-timing-form button[type=submit]').click();
   const two=p.locator('#personal-timing-comparison');
   if(!await two.evaluate(e=>e.open))await two.locator(':scope > summary').click();
   await two.locator('button[type=submit]').click();
   await revealKoreanAuditDetails(two);
   const elapsed=two.locator('[data-conditional-elapsed-level]');
   assert.ok(await elapsed.count());
   assert.doesNotMatch((await elapsed.allTextContents()).join(' '),/Seun|Wolun|Ilun|visible|principal hidden/u);
   await rel.goto(base+'/relationship.html?example=relationship-solar-layer-overlap');await settled(rel,'ko');
   await rel.locator('#relationship-form button[type=submit]').click();
   if(!await panel.evaluate(e=>e.open))await panel.locator(':scope > summary').click();
   await panel.locator('form button[type=submit]').first().click();
   if(!await later.evaluate(e=>e.open))await later.locator(':scope > summary').click();
   await later.locator('form button[type=submit]').click();await revealKoreanAuditDetails(panel);
   const solar=panel.locator('[data-relationship-solar-intervals]');
   assert.equal(await solar.count(),1);
   await assertKoreanResultWords(solar,/Chart A|Both charts|Different checked rule|Neither chart|elapsed evidence|Seun Jeong/u,/경과 시간/u);
   await rel.goto(base+'/relationship.html?example=relationship-decade-sequence');await settled(rel,'ko');
   await rel.locator('#relationship-form button[type=submit]').click();
   if(!await panel.evaluate(e=>e.open))await panel.locator(':scope > summary').click();
   await panel.locator('form button[type=submit]').first().click();
   if(!await later.evaluate(e=>e.open))await later.locator(':scope > summary').click();
   await later.locator('form button[type=submit]').click();await revealKoreanAuditDetails(panel);
   const decades=panel.locator('[data-relationship-daeun-boundaries]');
   assert.equal(await decades.count(),1);
   await assertKoreanResultWords(decades,/transitions verified|A different rule appears|checked structural rule matches|See how to read an unchanged interval/u,/대운이 바뀐 시점/u);
   await p.goto(base+'/timing.html?example=timing-annual-roles');await settled(p,'ko');
   await p.locator('#layered-timing-form button[type=submit]').click();await revealKoreanAuditDetails(results);
   const range=results.locator('[data-daeun-calendar-window]');
   assert.equal(await range.count(),1);
   assert.match(await range.innerText(),/다음 대운 시작 시각/u);
   assert.doesNotMatch(await range.innerText(),/Next boundary|calendar span|Shown in/u);
   const activePeriod=results.locator('[data-daeun-observation-period=active]').first();
   assert.match(await activePeriod.innerText(),/조회 시각에 해당하는 대운.*경오/u);
   const roles=results.locator('[data-observed-decade-role-contrast]');
   assert.equal(await roles.count(),1);
   assert.match(await roles.innerText(),/경 \(양금\)/u);
   assert.doesNotMatch(await roles.innerText(),/\b(?:Metal|Wood|Yin|Yang)\b/u);
   await assertKoreanResultWords(results.locator('[data-outlook-structure]').first(),/\b(?:Sul|Myo|Gyeong)\b/u,/지지/u);
   await p.goto(base+'/timing.html?example=timing-personal-unknown-late-rat');await settled(p,'ko');
   await p.locator('#layered-timing-form button[type=submit]').click();
   if(!await two.evaluate(e=>e.open))await two.locator(':scope > summary').click();
   await two.locator('button[type=submit]').click();await revealKoreanAuditDetails(results);
   const cutover=results.locator('[data-ilun-context-change=changes-reading]');
   assert.ok(await cutover.count());
   assert.match((await cutover.allTextContents()).join(' '),/전환 전: .*전환 후: /u);
   assert.doesNotMatch((await cutover.allTextContents()).join(' '),/Changes from|Year branch|longer coordination/u);
   await p.goto(base+'/timing.html?example=timing-personal-decade-path');await settled(p,'ko');
   await p.locator('#layered-timing-form button[type=submit]').click();
   if(!await two.evaluate(e=>e.open))await two.locator(':scope > summary').click();
   await two.locator('button[type=submit]').click();await revealKoreanAuditDetails(two);
   const decadeLessons=two.locator('[data-personal-daeun-path-theory]');
   assert.ok(await decadeLessons.count()>1);
   assert.match((await decadeLessons.allTextContents()).join(' '),/1번째 대운 2번째 대운/u);
   assert.doesNotMatch((await decadeLessons.allTextContents()).join(' '),/Decade \d/u);

   await rel.goto(base+'/relationship.html?example=relationship-natal-precedent-different-signs');await settled(rel,'ko');
   await rel.locator('#relationship-form button[type=submit]').click();await revealKoreanAuditDetails(relationship);
   const origins=relationship.locator('[data-group-origin=three-harmony]');
   assert.ok(await origins.count());
   assert.match((await origins.allTextContents()).join(' '),/세 지지가 모두 이 원국에 있습니다/u);
   assert.doesNotMatch((await origins.allTextContents()).join(' '),/All three branches|This complete chart|A as base/u);
   const pairHeadings=relationship.locator('[id^="relationship-pair-"] > h4');
   assert.ok(await pairHeadings.count()>2);
   assert.match((await pairHeadings.allTextContents()).join(' '),/천간: A [가-힣]+ · B [가-힣]+/u);
   assert.doesNotMatch((await pairHeadings.allTextContents()).join(' '),/Stem: A|Branch: A|\b(?:Gap|Gyeong|Myo)\b/u);
   await rel.goto(base+'/relationship.html?example=relationship-short-question-with-decades');await settled(rel,'ko');
   await rel.locator('#relationship-form button[type=submit]').click();
   if(!await panel.evaluate(e=>e.open))await panel.locator(':scope > summary').click();
   await panel.locator('form button[type=submit]').first().click();
   if(!await later.evaluate(e=>e.open))await later.locator(':scope > summary').click();
   await later.locator('form button[type=submit]').click();await revealKoreanAuditDetails(panel);
   const scale=panel.locator('[data-relationship-scale-evidence=disjoint]');
   assert.ok(await scale.count());
   assert.match((await scale.allTextContents()).join(' '),/두 명식에서 서로 다른 종류의 운에 규칙이 성립한 시간/u);
   assert.doesNotMatch((await scale.allTextContents()).join(' '),/Both charts|[0-9]+ day/u);
   const exactTimes=panel.locator('[data-relationship-exact-cue-bucket]');
   assert.equal(await exactTimes.count(),4);
   assert.match((await exactTimes.allTextContents()).join(' '),/1일/u);
   assert.doesNotMatch((await exactTimes.allTextContents()).join(' '),/\b(?:days?|hours?|minutes?)\b/u);




  }finally{await ctx.close();}
 }
 console.log('Korean result disclosures: verify Timing cutoffs and relationship repeats in the displayed language.');


 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const ctx=await browser.newContext({viewport:{width,height:900}});
  try{
   await ctx.addInitScript(locale=>localStorage.setItem('jeong.site.locale',locale),lang);
   const p=await ctx.newPage();await p.goto(base+'/timing.html');await settled(p,lang);
   const form=p.locator('#chart-form'),birth=form.locator('#birth-date'),clock=form.locator('#birth-time');
   const formSubmit=form.locator('button[type=submit]');
   const timing=p.locator('#layered-timing-form'),observe=timing.locator('[name=date]'),submit=timing.locator('button[type=submit]');
   const results=p.locator('#layered-timing-results'),draft=p.locator('#timing-birth-draft');
   await birth.fill('1994-03-18');await clock.fill('10:10');await formSubmit.click();
   await observe.fill('2024-07-01');await submit.click();
   const before=await results.innerText();
   assert.ok(before.length>100);
   await birth.fill('1994-04-');assert.equal(await submit.isEnabled(),false);
   assert.equal(await results.innerText(),before);
   assert.match(await draft.innerText(),{en:/previous chart/u,ko:/이전 사주/u,ja:/前回の命式/u}[lang]);
   await formSubmit.click();
   assert.equal(await p.locator('#calc-status [role=alert]').getAttribute('lang'),lang);
   assert.equal(await birth.evaluate(e=>e===document.activeElement),true);
   assert.equal(await results.innerText(),before);
   const compare=results.locator('#personal-timing-comparison');
   await compare.locator(':scope > summary').click();
   await compare.locator('[name=comparisonDate]').fill('2024-07-03');
   await compare.locator('button[type=submit]').click();
   assert.equal(await compare.locator('[data-timing-comparison-clock=applied]').count(),0);
   assert.match(await compare.getByRole('status').innerText(),{en:/Apply the new chart/u,ko:/변경한 사주/u,ja:/変更後の命式/u}[lang]);
   await draft.locator('button').click();
   assert.equal(await birth.inputValue(),'1994-03-18');assert.equal(await clock.inputValue(),'10:10');
   assert.equal(await observe.inputValue(),'2024-07-01');assert.equal(await submit.isEnabled(),true);
   assert.equal(await compare.locator('[name=comparisonDate]').inputValue(),'2024-07-03');
   assert.equal(await compare.locator('[data-timing-birth-draft-warning]').count(),0);
   await compare.locator('button[type=submit]').click();assert.equal(await compare.locator('[data-timing-comparison-clock=applied]').count(),1);
   await birth.fill('1994-03-19');await formSubmit.click();
   assert.equal(await observe.inputValue(),'2024-07-01');assert.equal(await results.innerText(),'');
   assert.equal(await draft.isVisible(),false);
  }finally{await ctx.close();}
 }
 console.log('Timing birth drafts: invalid edits retain the reading; discard preserves both dates; a valid chart replaces the previous basis.');
 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const c=await browser.newContext({viewport:{width,height:850}});
  try{
   await c.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await c.newPage();await p.goto(base+'/timing.html');await settled(p,lang);
   await p.locator('#birth-date').fill('1998-03-18');await p.locator('#birth-time').fill('');
   await p.locator('#chart-form .chart-settings-open').click();
   const birthSettings=p.locator('#chart-settings');
   await birthSettings.locator('select[name=dayRule]').selectOption('midnight');
   await birthSettings.locator('.chart-settings-apply').click();
   await p.locator('#chart-form button[type=submit]').click();
   const f=p.locator('#layered-timing-form');
   await f.locator('[name=date]').fill('2026-06-04');
   await f.locator('[name=time]').fill('12:00');
   await f.locator('button[type=submit]').click();
   const info=p.locator('#timing-observed-ilun-activation');
   assert.equal(await info.getAttribute('data-activation-status'),'partial');
   const ilunOutlook=p.locator('details[data-outlook-level="ilun"]');
   if(!await ilunOutlook.evaluate(e=>e.open))await ilunOutlook.locator(':scope > summary').click();
   const examples=info.locator('[data-daily-candidate-checks]');
   if(!await examples.evaluate(e=>e.open))await examples.locator(':scope > summary').click();
   const five=examples.locator('[data-daily-candidate-total="5"]');
   assert.equal(await five.locator('[data-daily-candidate-match=active]').count(),2);
   const alternative=five.locator('[data-daily-alternative-reason="same-locations-different-rules"]');
   assert.match(await alternative.locator(':scope > summary').innerText(),{en:/Same total and locations, different rules/u,ko:/같은 수와 위치, 다른 관계/u,ja:/件数と位置は同じ、成立する関係は別/u}[lang]);
   await alternative.locator(':scope > summary').click();
   assert.equal(await alternative.locator('[data-daily-alternative-match=active]').count(),2);
   assert.match(await five.locator('[data-daily-candidate-match=active]').last().innerText(),{en:/Six break/ui,ko:/육파/u,ja:/六破/u}[lang]);
   assert.match(await alternative.locator('[data-daily-alternative-match=active]').last().innerText(),{en:/Six harm/ui,ko:/육해/u,ja:/六害/u}[lang]);
  }finally{await c.close();}
 }
 console.log('Timing daily candidate: same total and matched locations can retain six-break versus six-harm evidence.');

 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const c=await browser.newContext({viewport:{width,height:850}});
  try{
   await c.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await c.newPage();await p.goto(base+'/timing.html');await settled(p,lang);
   const birth=p.locator('#chart-form'),observation=p.locator('#layered-timing-form');
   const compare=p.locator('#personal-timing-comparison'),progress=compare.locator('[data-life-question-progression]');
   const question=progress.locator(':scope > select');
   const compareBoth=async()=>{
    await observation.locator('[name=date]').fill('2024-07-01');await observation.locator('[name=time]').fill('12:00');
    await observation.locator('button[type=submit]').click();
    await compare.locator(':scope > summary').click();
    await compare.locator('[name=comparisonDate]').fill('2024-07-03');await compare.locator('[name=comparisonTime]').fill('12:00');
    await compare.locator('button[type=submit]').click();
   };
   await birth.locator('#birth-date').fill('1994-03-18');await birth.locator('#birth-time-unknown').check();
   await birth.locator('button[type=submit]').click();await compareBoth();
   const choices=[['creative-project',/Hour branch/iu,/시지/u,/時支/u],['career-transition',/Month branch/iu,/월지/u,/月支/u],
    ['shared-commitments',/Day branch/iu,/일지/u,/日支/u],['moving-home',/Year branch/iu,/연지/u,/年支/u]];
   for(const [id,en,ko,ja] of choices){
    await question.selectOption(id);
    const note=progress.locator('[data-life-question-progression-branch=unresolved]').first();
    assert.equal(await note.getAttribute('lang'),lang);
    assert.match(await note.innerText(),{en,ko,ja}[lang]);
    if(lang!=='en')assert.doesNotMatch(await progress.innerText(),/The selected birth branch|Visible stem|Principal hidden stem|not verified at both|no matching role|not verified \/|verified in every case|verified only in some cases|unresolved within these|Making and sharing the work/iu);
   }
   await question.selectOption('creative-project');
   assert.ok(await progress.locator('[data-life-question-progression-slot]').count());
   assert.ok(await progress.locator('[data-conditional-agreement-factor]').count());
   await birth.locator('#birth-time-unknown').uncheck();await birth.locator('#birth-time').fill('10:10');
   await birth.locator('button[type=submit]').click();await compareBoth();await question.selectOption('creative-project');
   const daily=progress.locator('[data-life-question-progression-level=ilun]');
   assert.ok(await daily.locator('[data-life-question-progression-branch]').count());
   assert.equal(await daily.locator('[data-life-question-progression-branch=unresolved]').count(),0);
   if(lang!=='en')assert.doesNotMatch(await daily.innerText(),/Hour branch|no checked structural match|a shared rule uses/iu);
  }finally{await c.close();}
 }
 console.log('Active question choices compare known branches and localize withheld branches and role evidence.');




 // Confirming an unchanged birth-settings dialog must not resubmit the chart.
 for(const width of [320,1280])for(const lang of ['en','ko','ja'])for(const view of ['timing','date-selection']){
  const ctx=await browser.newContext({viewport:{width,height:900}});
  try{
   await ctx.addInitScript(locale=>localStorage.setItem('jeong.site.locale',locale),lang);
   const p=await ctx.newPage();await p.goto(base+'/'+view+'.html');await settled(p,lang);
   const timing=view==='timing',birth=p.locator('#chart-form');
   const openBirthEdit=async()=>{
    if(timing)return;
    const wrap=p.locator('#date-birth-options');
    if(!await wrap.evaluate(e=>e.open))await wrap.locator(':scope > summary').click();
   };
   await birth.locator('#birth-date').fill('1994-03-18');await birth.locator('#birth-time').fill('10:10');
   await birth.locator('button[type=submit]').click();
   const form=p.locator(timing?'#layered-timing-form':'#date-review-form');
   const date=form.locator(timing?'[name=date]':'[name=start]');
   await date.fill('2024-07-01');
   if(!timing)await form.locator('[name=end]').fill('2024-07-03');
   await form.locator('button[type=submit]').click();
   const result=p.locator(timing?'#layered-timing-results':'#date-review-results');
   const compare=result.locator('#personal-timing-comparison');
   if(timing){
    await compare.locator(':scope > summary').click();
    await compare.locator('[name=comparisonDate]').fill('2024-07-03');
    await compare.locator('button[type=submit]').click();
    assert.equal(await compare.locator('[data-timing-comparison-clock=applied]').count(),1);
   }
   const before=await result.innerText();assert.ok(before.length>100);
   await openBirthEdit();
   const trigger=birth.locator('.chart-settings-open'),settings=birth.locator('#chart-settings'),apply=settings.locator('.chart-settings-apply');
   await trigger.click();await apply.click();await settings.waitFor({state:'hidden'});
   assert.equal(await result.innerText(),before,view+' lost its result when unchanged birth settings were confirmed');
   assert.equal(await trigger.evaluate(e=>document.activeElement===e),true);
   if(timing){
    assert.equal(await compare.locator('[name=comparisonDate]').inputValue(),'2024-07-03');
    assert.equal(await compare.locator('[data-timing-comparison-clock=applied]').count(),1);
   }else assert.equal(await p.locator('#date-chart-mode').getAttribute('data-date-basis'),'ready');
   assert.equal(await date.inputValue(),'2024-07-01');
   await trigger.click();
   const rule=settings.locator('[name=dayRule]');
   const chosen=(await rule.inputValue())==='late-rat'?'midnight':'late-rat';
   await rule.selectOption(chosen);await apply.click();await settings.waitFor({state:'hidden'});
   assert.equal(await rule.inputValue(),chosen);
   assert.equal(await result.innerText(),'');
   assert.equal(await date.inputValue(),'2024-07-01');
  }finally{await ctx.close();}
 }
 console.log('Birth settings: unchanged confirmation keeps both results and dates; real settings still apply.');

 // The same computed instant must be the old period's exclusive end and
 // the new period's inclusive start; never flatten it to the whole minute.
 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const ctx=await browser.newContext({viewport:{width,height:900}});
  try{
   await ctx.addInitScript(x=>localStorage.setItem('jeong.site.locale',x),lang);
   const p=await ctx.newPage();await p.goto(base+'/timing.html');await settled(p,lang);
   await p.locator('#birth-date').fill('1994-03-18');await p.locator('#birth-time').fill('10:10');
   await p.locator('#chart-form button[type=submit]').click();
   const f=p.locator('#layered-timing-form'),submit=f.locator('button[type=submit]'),t=f.locator('[name=time]');
   await f.locator('[name=date]').fill('2024-02-04');
   const edge='2024-02-04T08:26:49.630Z';
   for(const [time,position] of [['17:26',1],['17:27',0]]){
    await t.fill(time);await submit.click();
    for(const level of ['seun','wolun']){
     const row=p.locator('[data-outlook-level='+level+']');await row.locator(':scope > summary').click();
     const interval=row.locator('[data-timing-solar-interval]'),clock=interval.locator('time').nth(position);
     assert.equal(await clock.getAttribute('datetime'),edge);
     assert.equal(await clock.getAttribute('lang'),lang);
     assert.match(await clock.innerText(),{en:/17:26:49\.630 GMT\+9/u,ko:/17시 26분 49\.630초 GMT\+9/u,ja:/17時26分49\.630秒 GMT\+9/u}[lang]);
     assert.match(await interval.innerText(),{en:/but not including/u,ko:/직전까지/u,ja:/直前まで/u}[lang]);
     assert.ok(await interval.evaluate(e=>e.scrollWidth<=e.clientWidth+1),width+' '+lang+' '+level+' boundary text overflow');
     const heading=row.locator('.timing-outlook-pillar');
     const label=(level==='seun'?
      (position?{en:'Gye Myo',ko:'계묘',ja:'癸卯'}:{en:'Gap Jin',ko:'갑진',ja:'甲辰'}):
      (position?{en:'Eul Chuk',ko:'을축',ja:'乙丑'}:{en:'Byeong In',ko:'병인',ja:'丙寅'}))[lang];
     assert.ok((await heading.innerText()).endsWith(label));
    }
    const timeline=p.locator('#timing-boundary-timeline time[datetime="'+edge+'"]').first();
    assert.equal(await timeline.getAttribute('lang'),lang);
    if(position===1){
     const next=p.locator('#next-solar-transitions time[datetime="'+edge+'"]').first();
     assert.equal(await next.getAttribute('lang'),lang);
     const panel=p.locator('#personal-timing-comparison');await panel.locator(':scope > summary').click();
     await panel.locator('[name=comparisonDate]').fill('2024-02-04');await panel.locator('[name=comparisonTime]').fill('17:27');
     await panel.locator('button[type=submit]').click();
     for(const kind of ['[data-personal-timing-cutovers]','[data-personal-solar-path]']){
      const trace=panel.locator(kind);await trace.locator(':scope > summary').click();
      const local=trace.locator('time[datetime="'+edge+'"]').first();
      assert.equal(await local.getAttribute('lang'),lang);
      assert.equal(await local.textContent(),await timeline.textContent());
      assert.ok(await trace.evaluate(e=>e.scrollWidth<=e.clientWidth+1),width+' '+lang+' '+kind+' overflow');
      if(lang!=='en'){
       const row=trace.locator('[data-personal-cutover-level=seun],[data-solar-path-level=seun]').first();
       assert.doesNotMatch(await row.innerText(),/Gye Myo|Gap Jin|Visible stem|Principal hidden|solar year|observation/iu);
       assert.match(await row.innerText(),{ko:/세운.*계묘/u,ja:/年運.*癸卯/u}[lang]);
       if(kind==='[data-personal-timing-cutovers]')assert.match(await row.innerText(),{ko:/두 시각을 기준으로 확인한 같은 전환/u,ja:/両方の観測時刻から同じ切り替えを確認/u}[lang]);
      }
     }
    }
   }
  }finally{await ctx.close();}
 }
 console.log('Timing solar interval: exact shared Ipchun cutover, exclusive previous end and inclusive new start in all three locales.');

 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const ctx=await browser.newContext({viewport:{width,height:900}});
  try{
   await ctx.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await ctx.newPage();await p.goto(base+'/wolun.html#focus-check-change-spans');await settled(p,lang);
   const guide=p.locator('#focus-check-change-spans');
   assert.match(await guide.innerText(),{en:/April 4, 2025 at 21:48:34.186/u,ko:/2025년 4월 4일 21:48:34.186/u,ja:/2025年4月4日21:48:34.186/u}[lang]);
   await guide.locator('a').click();await settled(p,lang);
   assert.equal(await p.locator('#birth-date').inputValue(),'1994-03-09');
   assert.equal(await p.locator('#birth-time').inputValue(),'10:10');
   await p.locator('#chart-form button[type=submit]').click();
   const form=p.locator('#layered-timing-form');
   assert.equal(await form.locator('[name=date]').inputValue(),'2025-04-04');
   assert.equal(await form.locator('[name=time]').inputValue(),'01:00');
   await form.locator('button[type=submit]').click();
   const panel=p.locator('#personal-timing-comparison');await panel.locator(':scope > summary').click();
   assert.equal(await panel.locator('[name=comparisonDate]').inputValue(),'2025-04-06');
   assert.equal(await panel.locator('[name=comparisonTime]').inputValue(),'18:00');
   await panel.locator('button[type=submit]').click();
   await panel.locator('[data-life-question-progression] > select').selectOption('creative-project');
   const role=panel.locator('[data-occupied-question-evidence=creative-project]');
   await role.locator(':scope > summary').click();
   const pair=role.locator('[data-occupied-question-coexistence=creative-project]');
   await pair.locator(':scope > summary').click();
   assert.equal(await pair.locator('a.theory-link').getAttribute('href'),'wolun.html#focus-check-change-spans');
   const options=pair.locator('[data-occupied-coexistence-controls] select');
   await options.nth(0).selectOption('tools-and-learning');
   await options.nth(1).selectOption('schedule-obligations');
   const intervals=pair.locator('[data-question-factor-intervals]');
   const summary=intervals.locator(':scope > summary');
   await summary.click();
   const titles={en:'When the comparison changes',ko:'비교 결과가 달라지는 시각',ja:'比較結果が変わる時刻'};
   const edge='2025-04-04T12:48:34.186Z';
   const detailedRow=role.locator('[data-occupied-question-factor=tools-and-learning][data-elapsed-ms="234000000"]');
   const detailedOrigin=detailedRow.locator('[data-occupied-question-origins]');
   await detailedOrigin.locator(':scope > summary').click();
   const retained=role.locator('[data-question-retained-sources]');
   await retained.locator(':scope > summary').click();
   const source=retained.locator('[data-question-retained-source=tools-and-learning][data-role=direct-resource]');
   const recheck=async(locale)=>{
    assert.equal(await source.locator('time').getAttribute('datetime'),'2025-04-04T15:00:00.000Z');
    const kept=source.locator('[data-source-change=retained][data-origins="daeun:principal"]');
    const lost=source.locator('[data-source-change=lost][data-origins="ilun:visible"]');
    assert.match(await kept.innerText(),{en:/Still present: Daeun principal hidden stem/u,ko:/계속 확인된 자리: 대운 지장간 본기/u,ja:/引き続き確認できる位置：大運の蔵干の本気/u}[locale]);
    assert.match(await lost.innerText(),{en:/No longer present: Ilun visible stem/u,ko:/더 이상 나타나지 않는 자리: 일운 천간/u,ja:/現れなくなった位置：日運の天干/u}[locale]);
    assert.ok(await retained.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
    assert.equal(await summary.innerText(),titles[locale]);
    const resource=role.locator('[data-occupied-question-factor=project-resources][data-role=direct-wealth]');
    const bounds=resource.locator('[data-occupied-question-single-run]');
    assert.deepEqual(await bounds.locator('time').evaluateAll(rows=>rows.map(e=>e.dateTime)),
     ['2025-04-03T16:00:00.000Z','2025-04-04T12:48:34.186Z']);
    assert.match(await bounds.innerText(),{en:/Confirmed from .*to just before/u,ko:/성립이 확인된 구간: .*직전까지/u,ja:/成立を確認した時間帯：.*の直前まで/u}[locale]);
    assert.equal(await detailedRow.locator('[data-occupied-question-single-run]').count(),0,'full observation coverage does not repeat its bounds');
    assert.match(await detailedRow.locator(':scope > span').first().innerText(),{
     en:/Gye · 65 hr · Daeun, Ilun/u,ko:/계 · 65시간 · 대운, 일운/u,ja:/癸 · 65時間 · 大運、日運/u,
    }[locale]);
    assert.match(await detailedRow.locator(':scope > strong').innerText(),{
     en:/Relevant: Tools and learning/u,ko:/중점 요인: 도구와 학습/u,ja:/着目点：道具と学び/u,
    }[locale]);
    const trace=detailedOrigin.locator('[data-occupied-question-origin-list]');
    assert.equal(await trace.count(),3);
    assert.match(await trace.first().innerText(),{
     en:/Daeun principal hidden stem; Ilun visible stem/iu,ko:/대운 지장간 본기; 일운 천간/u,ja:/大運の蔵干の本気、日運の天干/u,
    }[locale]);
    assert.equal(await detailedOrigin.locator('time').first().getAttribute('datetime'),'2025-04-03T16:00:00.000Z');
    assert.equal(await detailedOrigin.locator('time').last().getAttribute('datetime'),'2025-04-06T09:00:00.000Z');
    for(const [status,ms,expectation] of [
     ['focus-only','74914186',{en:/Focus factor only: 20 hr 48 min/u,ko:/중점 요인만 확인: 20시간 48분/u,ja:/着目点のみ確認：20時間48分/u}],
     ['together','159085814',{en:/Both factors observed: 44 hr 11 min/u,ko:/두 요인 모두 확인: 44시간 11분/u,ja:/両方の要素を確認：44時間11分/u}],
    ]){
     const row=pair.locator('[data-coexisting-question-state='+status+']');
     assert.equal(await row.getAttribute('data-elapsed-ms'),ms);
     assert.match(await row.innerText(),expectation[locale]);
    }
    assert.equal(await intervals.getAttribute('data-question-factor-zone'),'Asia/Seoul');
    const firstInterval=await intervals.locator('li').first().innerText();
    assert.match(firstInterval,{
     en:/GMT\+9 to .*GMT\+9 \(end excluded\)$/u,
     ko:/GMT\+9부터 .*GMT\+9 직전까지$/u,
     ja:/GMT\+9から.*GMT\+9の直前まで$/u,
    }[locale]);
    const boundary=intervals.locator('time[datetime="'+edge+'"]').first();
    assert.equal(await boundary.getAttribute('lang'),locale);
    assert.match(await boundary.innerText(),{
     en:/21:48:34\.186 GMT\+9/u,ko:/21시 48분 34\.186초 GMT\+9/u,ja:/21時48分34\.186秒 GMT\+9/u,
    }[locale]);
   };
   await recheck(lang);
   const periodSource=pair.locator('[data-question-factor-period-sources]');
   await periodSource.locator(':scope > summary').click();
   const different=periodSource.locator('[data-question-factor-period-source=different-periods-only]');
   assert.equal(await different.getAttribute('data-elapsed-ms'),'159085814');
   assert.match(await different.innerText(),{en:/Only different periods/u,ko:/서로 다른 운에서만/u,ja:/異なる運でのみ/u}[lang]);
   assert.equal(await periodSource.locator('[data-question-factor-period-source=same-period]').count(),0);
   assert.deepEqual(await intervals.locator('li').evaluateAll(rows=>rows.map(row=>[row.dataset.questionFactorInterval,
    ...[...row.querySelectorAll('time')].map(t=>t.dateTime)])),[
     ['focus-only','2025-04-03T16:00:00.000Z','2025-04-04T12:48:34.186Z'],
     ['together','2025-04-04T12:48:34.186Z','2025-04-06T09:00:00.000Z'],
    ]);
   assert.ok(await intervals.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
   if(lang==='en')for(const locale of ['ko','ja','en']){
    await p.locator('#site-locale').selectOption(locale);await settled(p,locale);
    await recheck(locale);
    assert.ok(await intervals.evaluate(el=>el.open));
    assert.equal(await options.nth(0).inputValue(),'tools-and-learning');
    assert.equal(await options.nth(1).inputValue(),'schedule-obligations');
   }
   await options.nth(1).selectOption('project-resources');
   assert.equal(await intervals.count(),0);
   await options.nth(1).selectOption('schedule-obligations');
   assert.equal(await intervals.evaluate(el=>el.open),true);
   await summary.click();
   await options.nth(1).selectOption('project-resources');
   assert.equal(await intervals.count(),0);
   await options.nth(1).selectOption('schedule-obligations');
   assert.equal(await intervals.evaluate(el=>el.open),false);
   const selector=panel.locator('[data-life-question-progression] > select');
   await selector.selectOption('resource-commitment');
   const resource=panel.locator('[data-occupied-question-evidence=resource-commitment]');
   if(!await resource.evaluate(e=>e.open))await resource.locator(':scope > summary').click();
   const resourcePair=resource.locator('[data-occupied-question-coexistence=resource-commitment]');
   if(!await resourcePair.evaluate(e=>e.open))await resourcePair.locator(':scope > summary').click();
   const props=resourcePair.locator('[data-occupied-coexistence-controls] select');
   await props.nth(0).selectOption('resource-allocation');await props.nth(1).selectOption('competing-demands');
   const resourceSource=resourcePair.locator('[data-question-factor-period-sources]');
   await resourceSource.locator(':scope > summary').click();
   const same=resourceSource.locator('[data-question-factor-period-source=same-period]');
   assert.equal(await same.getAttribute('data-elapsed-ms'),'161314186');
   assert.match(await same.innerText(),{en:/At least one period/u,ko:/같은 운에서 두 요인/u,ja:/少なくとも一つの運/u}[lang]);
   assert.equal(await resourceSource.locator('[data-question-factor-period-source=different-periods-only]').getAttribute('data-elapsed-ms'),'72685814');
   const sourceRanges=resourceSource.locator('[data-question-factor-source-range]');
   assert.deepEqual(await sourceRanges.evaluateAll(rows=>rows.map(row=>[row.dataset.questionFactorSourceRange,
    ...[...row.querySelectorAll('time')].map(t=>t.dateTime)])),[
     ['same-period','2025-04-03T16:00:00.000Z','2025-04-04T12:48:34.186Z'],
     ['different-periods-only','2025-04-04T12:48:34.186Z','2025-04-04T15:00:00.000Z'],
     ['same-period','2025-04-04T15:00:00.000Z','2025-04-05T15:00:00.000Z'],
     ['different-periods-only','2025-04-05T15:00:00.000Z','2025-04-06T09:00:00.000Z'],
    ]);
   assert.match(await sourceRanges.nth(0).innerText(),{en:/Wolun/u,ko:/월운/u,ja:/月運/u}[lang]);
   assert.match(await sourceRanges.nth(2).innerText(),{en:/Ilun/u,ko:/일운/u,ja:/日運/u}[lang]);
   assert.ok(await resourceSource.evaluate(e=>e.scrollWidth<=e.clientWidth+1));

   await form.locator('.timing-settings-open').click();
   const timingSettings=form.locator('#timing-observation-settings');
   await timingSettings.locator('[name=direction]').selectOption('skip');
   await timingSettings.locator('.chart-settings-apply').click();
   await form.locator('button[type=submit]').click();
   if(!await panel.evaluate(e=>e.open))await panel.locator(':scope > summary').click();
   await panel.locator('[name=comparisonDate]').fill('2025-04-06');
   await panel.locator('[name=comparisonTime]').fill('18:00');
   await panel.locator('button[type=submit]').click();
   await panel.locator('[data-life-question-progression] > select').selectOption('creative-project');
   if(!await role.evaluate(e=>e.open))await role.locator(':scope > summary').click();
   if(!await pair.evaluate(e=>e.open))await pair.locator(':scope > summary').click();
   await options.nth(0).selectOption('tools-and-learning');await options.nth(1).selectOption('schedule-obligations');
   const lanes=pair.locator('[data-question-coverage-lane]');
   assert.deepEqual(await lanes.evaluateAll(rows=>rows.map(e=>[
    e.dataset.questionCoverageLane,e.dataset.observedMs,e.dataset.unresolvedMs,e.dataset.ruledOutMs,
   ])),[['focus','82800000','151200000','0'],['check','159085814','74914186','0'],['together','7885814','226114186','0']]);
   const ground=lanes.filter({hasText:{
    en:/Obligations that compete for time: 44 hr 11 min confirmed; 20 hr 48 min still unresolved/u,
    ko:/같은 시간을 써야 하는 다른 일: 44시간 11분 동안 해당; 20시간 48분 동안 확인하지 못함/u,
    ja:/時間が重なる義務：44時間11分で該当、20時間48分は未確認/u,
   }[lang]});
   assert.equal(await ground.count(),1);
   assert.equal(await periodSource.locator('[data-question-factor-period-source=period-unresolved]').getAttribute('data-elapsed-ms'),'7885814');

   {
   await p.goto(base+'/timing.html');await settled(p,lang);
   const birth=p.locator('#chart-form');
   await p.locator('#birth-date').fill('1994-03-09');await p.locator('#birth-time').fill('10:10');
   await birth.locator('.chart-settings-open').click();
   const settings=birth.locator('#chart-settings');
   await settings.locator('[name=dayRule]').selectOption('midnight');
   await settings.locator('.chart-settings-apply').click();
   await birth.locator('button[type=submit]').click();
   const form=p.locator('#layered-timing-form');
   await form.locator('[name=date]').fill('2027-02-03');await form.locator('[name=time]').fill('01:00');
   await form.locator('.timing-settings-open').click();
   await form.locator('[name=direction]').selectOption('reverse');
   await form.locator('#timing-observation-settings .chart-settings-apply').click();
   await form.locator('button[type=submit]').click();
   const panel=p.locator('#personal-timing-comparison');
   const open=async d=>{if(!await d.evaluate(e=>e.open))await d.locator(':scope > summary').click();};
   await open(panel);
   await panel.locator('[name=comparisonDate]').fill('2027-02-05');await panel.locator('[name=comparisonTime]').fill('18:00');
   await panel.locator('button[type=submit]').click();
   await panel.locator('[data-life-question-progression] > select').selectOption('career-transition');
   const question=panel.locator('[data-occupied-question-evidence=career-transition]');await open(question);
   const pair=question.locator('[data-occupied-question-coexistence=career-transition]');await open(pair);
   const selects=pair.locator('[data-occupied-coexistence-controls] select');
   await selects.nth(0).selectOption('transferable-output');await selects.nth(1).selectOption('resources-for-transition');
   const source=pair.locator('[data-question-factor-period-sources]');await open(source);
   const edge='2027-02-04T01:46:24.431Z';
   const old=source.locator('[data-question-factor-source-range=same-period]').filter({has:p.locator('time[datetime="'+edge+'"]')});
   assert.equal(await old.count(),1,'older source ranges already locate the change');
   const line=source.locator('[data-question-retained-pair-source-change=converged]').filter({has:p.locator('time[datetime="'+edge+'"]')});
   assert.equal(await line.count(),1);
   const labels={
    en:/same two Ten Gods now share Seun.*Hurting Officer.*Seun principal hidden stem → Seun visible stem.*Direct Wealth.*Wolun principal hidden stem → Seun principal hidden stem/iu,
    ko:/두 십성은 그대로이고, 이제 세운에 함께 나타납니다.*상관.*세운 지장간 본기 → 세운 천간.*정재.*월운 지장간 본기 → 세운 지장간 본기/u,
    ja:/同じ二つの通変星が、ここから年運にそろいます。.*傷官.*年運の蔵干の本気 → 年運の天干.*正財.*月運の蔵干の本気 → 年運の蔵干の本気/u,
   };
   const assertNote=async l=>{
    assert.equal(await line.getAttribute('data-shared-level'),'seun');
    assert.equal(await line.getAttribute('data-roles'),'hurting-officer,direct-wealth');
    assert.match(await line.innerText(),labels[l]);
    assert.ok(await source.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
   };
   await assertNote(lang);
   const next={en:'ko',ko:'ja',ja:'en'}[lang];
   await p.locator('#site-locale').selectOption(next);await settled(p,next);
   await open(source);await assertNote(next);
   }
  }finally{await ctx.close();}
 }
 console.log('Timing factor comparison shows exact bounds and common, separate or unresolved period sources in all three locales.');
 console.log('Timing explains that two exact roles persist as their sources converge into one period in all six contexts.');

 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const ctx=await browser.newContext({viewport:{width,height:850}});
  try{
   await ctx.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await ctx.newPage();p.setDefaultTimeout(12000);
   await p.goto(base+'/wolun.html#swapped-branch-route');await settled(p,lang);
   const lesson=p.locator('#swapped-branch-route'),link=lesson.locator('a');
   assert.match(await lesson.locator('h2').innerText(),{
    en:/The sources swap/u,ko:/성립 근거는 달라집니다/u,ja:/根拠は入れ替わる/u,
   }[lang]);
   assert.equal(await link.getAttribute('href'),'timing.html?example=timing-swapped-branch-route#layered-timing-panel');
   await link.click();await settled(p,lang);
   const birth=p.locator('#chart-form');
   assert.equal(await birth.locator('#birth-date').inputValue(),'1996-03-18');
   assert.equal(await birth.locator('#birth-time').inputValue(),'10:10');
   await birth.locator('button[type=submit]').click();
   const form=p.locator('#layered-timing-form');
   assert.equal(await form.locator('[name=date]').inputValue(),'2012-08-12');
   assert.equal(await form.locator('[name=time]').inputValue(),'12:00');
   assert.equal(await form.locator('[name=direction]').inputValue(),'skip');
   await form.locator('button[type=submit]').click();
   const compare=p.locator('#personal-timing-comparison');
   if(!await compare.evaluate(el=>el.open))await compare.locator(':scope > summary').click();
   assert.equal(await compare.locator('[name=comparisonDate]').inputValue(),'2016-04-10');
   assert.equal(await compare.locator('[name=comparisonTime]').inputValue(),'12:00');
   await compare.locator('button[type=submit]').click();
   await p.locator('[data-later-observation-utc="2016-04-10T03:00:00.000Z"]').waitFor({state:'attached'});
   const panel=compare.locator('[data-retained-timing-routes]');
   const group=panel.locator('[data-retained-timing-group="Sin/Ja/Jin"]');
   assert.equal(await group.getAttribute('data-timing-route-comparison'),'different-checked-assignments');
   if(!await panel.evaluate(el=>el.open))await panel.locator(':scope > summary').click();
   const expected={
    en:[/Both dates support this group.*none of the checked period assignments is the same/u,/Seun Jin.*Wolun Sin/u,/Seun Sin.*Wolun Jin/u],
    ko:[/두 시점에 모두 성립하지만.*운과 지지의 짝은 서로 다릅니다/u,/세운 진.*월운 신/u,/세운 신.*월운 진/u],
    ja:[/両方の時点で成立しますが.*運と地支の対応は異なります/u,/年運 辰.*月運 申/u,/年運 申.*月運 辰/u],
   }[lang];
   assert.match(await group.locator('[data-timing-route-no-shared]').innerText(),expected[0]);
   assert.match(await group.locator('[data-retained-timing-route=beforeOnly]').innerText(),expected[1]);
   assert.match(await group.locator('[data-retained-timing-route=afterOnly]').innerText(),expected[2]);
   assert.equal(await group.locator('[data-retained-timing-route=retained]').count(),0);
   assert.ok(await panel.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
   assert.equal(await panel.locator('a[href="wolun.html#swapped-branch-route"]').count(),1);
  }finally{await ctx.close();}
 }
 console.log('Timing compares the same supported branch group when the year and month swap sources.');

 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const ctx=await browser.newContext({viewport:{width,height:850}});
  try{
   await ctx.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await ctx.newPage();p.setDefaultTimeout(14000);
   await p.goto(base+'/timing.html?example=timing-swapped-branch-route#layered-timing-panel');await settled(p,lang);
   const birth=p.locator('#chart-form');
   await birth.locator('#birth-time').fill('');
   await birth.locator('.chart-settings-open').click();
   const settings=birth.locator('#chart-settings');
   await settings.locator('[name=dayRule]').selectOption('midnight');
   await settings.locator('.chart-settings-apply').click();
   await birth.locator('button[type=submit]').click();
   assert.equal(await birth.locator('#birth-time').inputValue(),'');
   const form=p.locator('#layered-timing-form');
   await form.locator('[name=date]').fill('2012-08-12');
   await form.locator('[name=time]').fill('12:00');
   assert.equal(await form.locator('[name=direction]').inputValue(),'skip');
   await form.locator('button[type=submit]').click();
   const compare=p.locator('#personal-timing-comparison');
   if(!await compare.evaluate(el=>el.open))await compare.locator(':scope > summary').click();
   await compare.locator('[name=comparisonDate]').fill('2016-08-14');
   await compare.locator('[name=comparisonTime]').fill('12:00');
   await compare.locator('button[type=submit]').click();
   await p.locator('[data-later-observation-utc="2016-08-14T03:00:00.000Z"]').waitFor({state:'attached'});
   const panel=compare.locator('[data-retained-timing-routes]');
   const group=panel.locator('[data-retained-timing-group="Sin/Ja/Jin"]');
   assert.equal(await group.count(),1);
   assert.equal(await group.getAttribute('data-timing-route-comparison'),'mixed-candidate-assignments');
   if(!await panel.evaluate(el=>el.open))await panel.locator(':scope > summary').click();
   const rows=group.locator('[data-mixed-timing-route-case]');
   assert.deepEqual(await rows.evaluateAll(es=>es.map(e=>[e.dataset.mixedTimingRouteCase,e.dataset.caseCount])),[['retained','1'],['different','11']]);
   const different=rows.filter({hasText:{en:/11 of 12 possible charts/u,ko:/명식 후보 12개 중 11개/u,ja:/命式候補12件中11件/u}[lang]});
   assert.equal(await different.count(),1);
   const witness=group.locator('[data-mixed-timing-route-witness]');
   const names={en:/Wolun Sin/u,ko:/월운 신/u,ja:/月運 申/u};
   assert.match(await witness.innerText(),names[lang]);
   const cohortExamples=group.locator('[data-mixed-timing-route-witness-charts]');
   await cohortExamples.locator(':scope > summary').click();
   const structures=()=>{
    return cohortExamples.locator('[data-mixed-timing-route-witness-chart]').evaluateAll(nodes=>nodes.map(section=>[
     section.dataset.mixedTimingRouteWitnessChart,
     [...section.querySelectorAll('[data-mixed-timing-route-witness-pillar]')].map(p=>p.dataset.pillar),
     [...section.querySelectorAll('[data-mixed-timing-route-witness-time]')].map(line=>line.dataset.route),
    ]));
   };
   const expected=[
    ['retained',['Byeong Ja','Sin Myo','Gap In','Mu Jin'],['wolun:Sin','wolun:Sin']],
    ['different',['Byeong Ja','Sin Myo','Gap In','Im Sin'],['seun:Jin','ilun:Jin']],
   ];
   assert.deepEqual(await structures(),expected);
   const afterChanged=cohortExamples.locator('[data-mixed-timing-route-witness-chart=different] [data-mixed-timing-route-witness-time=after]');
   const changedNames={en:/Ilun Jin/u,ko:/일운 진/u,ja:/日運 辰/u};assert.match(await afterChanged.innerText(),changedNames[lang]);

   const next={en:'ko',ko:'ja',ja:'en'}[lang];
   await p.locator('#site-locale').selectOption(next);await settled(p,next);
   assert.ok(await witness.isVisible());assert.match(await witness.innerText(),names[next]);
   assert.equal(await cohortExamples.evaluate(e=>e.open),true);
   assert.deepEqual(await structures(),expected);
   assert.match(await afterChanged.innerText(),changedNames[next]);
   assert.ok(await cohortExamples.evaluate(e=>e.scrollWidth<=e.clientWidth+1));

   assert.ok(await group.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
  }finally{await ctx.close();}
 }
 console.log('Timing distinguishes retained and changed branch routes among whole charts in six locale and width contexts.');
 console.log('Timing shows whole-chart witnesses for retained and changed period routes in six language and width contexts.');

 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const ctx=await browser.newContext({viewport:{width,height:850}});
  try{
   await ctx.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await ctx.newPage();p.setDefaultTimeout(14000);
   await p.goto(base+'/timing.html?example=timing-swapped-branch-route#layered-timing-panel');await settled(p,lang);
   const birth=p.locator('#chart-form');
   await birth.locator('#birth-time').fill('');
   await birth.locator('.chart-settings-open').click();
   const settings=birth.locator('#chart-settings');
   await settings.locator('[name=dayRule]').selectOption('midnight');
   await settings.locator('.chart-settings-apply').click();
   await birth.locator('button[type=submit]').click();
   assert.equal(await birth.locator('#birth-time').inputValue(),'');
   const form=p.locator('#layered-timing-form');
   await form.locator('[name=date]').fill('2012-08-11');
   await form.locator('[name=time]').fill('12:00');
   assert.equal(await form.locator('[name=direction]').inputValue(),'skip');
   await form.locator('button[type=submit]').click();
   const compare=p.locator('#personal-timing-comparison');
   if(!await compare.evaluate(el=>el.open))await compare.locator(':scope > summary').click();
   await compare.locator('[name=comparisonDate]').fill('2016-04-10');
   await compare.locator('[name=comparisonTime]').fill('12:00');
   await compare.locator('button[type=submit]').click();
   await p.locator('[data-later-observation-utc="2016-04-10T03:00:00.000Z"]').waitFor({state:'attached'});
   const panel=compare.locator('[data-retained-timing-routes]');
   const group=panel.locator('[data-retained-timing-group="Sin/Ja/Jin"]');
   assert.equal(await group.count(),1);
   assert.equal(await group.getAttribute('data-timing-route-comparison'),'all-candidates-changed');
   if(!await panel.evaluate(el=>el.open))await panel.locator(':scope > summary').click();
   assert.equal(await group.locator('[data-all-changed-timing-total]').getAttribute('data-all-changed-timing-total'),'12');
   const examples=group.locator('[data-all-changed-timing-examples]');
   await examples.locator(':scope > summary').click();
   const shapes=()=>examples.locator('[data-all-changed-timing-cohort]').evaluateAll(items=>items.map(item=>[item.dataset.allChangedTimingCohort,item.querySelector('[data-example-hour-pillar]').dataset.exampleHourPillar,[...item.querySelectorAll('[data-all-changed-timing-observation]')].map(line=>line.dataset.route)]));
   const expected=[['10','Byeong In',['seun:Jin/wolun:Sin','seun:Sin/wolun:Jin']],['1','Im Sin',['ilun:Jin','wolun:Jin']],['1','Mu Jin',['wolun:Sin','seun:Sin']]];
   assert.deepEqual(await shapes(),expected);
   const day=examples.locator('[data-all-changed-timing-observation=before][data-route="ilun:Jin"]');
   const local={en:/Ilun Jin/u,ko:/일운 진/u,ja:/日運 辰/u};
   assert.match(await day.innerText(),local[lang]);
   const next={en:'ko',ko:'ja',ja:'en'}[lang];
   await p.locator('#site-locale').selectOption(next);await settled(p,next);
   assert.equal(await examples.evaluate(el=>el.open),true);
   assert.deepEqual(await shapes(),expected);
   assert.match(await day.innerText(),local[next]);
   assert.ok(await examples.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
   await assertLanguage(p,next,'timing.html');
   assert.equal(await birth.locator('#birth-time').inputValue(),'');
 }finally{await ctx.close();}
 }
 console.log('Timing separates three all-changed route cohorts in six language and width contexts.');

 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const ctx=await browser.newContext({viewport:{width,height:850}});
  try{
   await ctx.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await ctx.newPage();p.setDefaultTimeout(14000);
   await p.goto(base+'/timing.html?example=timing-swapped-branch-route#layered-timing-panel');await settled(p,lang);
   const birth=p.locator('#chart-form');
   await birth.locator('#birth-time').fill('');
   await birth.locator('.chart-settings-open').click();
   const settings=birth.locator('#chart-settings');
   await settings.locator('[name=dayRule]').selectOption('midnight');
   await settings.locator('.chart-settings-apply').click();
   await birth.locator('button[type=submit]').click();
   assert.equal(await birth.locator('#birth-time').inputValue(),'');
   const form=p.locator('#layered-timing-form');
   await form.locator('[name=date]').fill('2012-08-12');
   await form.locator('[name=time]').fill('12:00');
   assert.equal(await form.locator('[name=direction]').inputValue(),'skip');
   await form.locator('button[type=submit]').click();
   const compare=p.locator('#personal-timing-comparison');
   if(!await compare.evaluate(el=>el.open))await compare.locator(':scope > summary').click();
   await compare.locator('[name=comparisonDate]').fill('2012-08-13');
   await compare.locator('[name=comparisonTime]').fill('12:00');
   await compare.locator('button[type=submit]').click();
   await p.locator('[data-later-observation-utc="2012-08-13T03:00:00.000Z"]').waitFor({state:'attached'});
   const panel=compare.locator('[data-retained-timing-routes]');
   const group=panel.locator('[data-retained-timing-group="Sin/Ja/Jin"]');
   assert.equal(await group.getAttribute('data-timing-route-comparison'),'each-candidate-retained');
   if(!await panel.evaluate(el=>el.open))await panel.locator(':scope > summary').click();
   assert.equal(await group.locator('[data-individually-retained-total]').getAttribute('data-individually-retained-total'),'12');
   const examples=group.locator('[data-individually-retained-examples]');
   await examples.locator(':scope > summary').click();
   const shapes=()=>examples.locator('[data-individually-retained-cohort]').evaluateAll(items=>items.map(item=>[item.dataset.individuallyRetainedCohort,item.querySelector('[data-example-hour-pillar]').dataset.exampleHourPillar,[...item.querySelectorAll('[data-individually-retained-route]')].map(line=>line.dataset.individuallyRetainedRoute)]));
   const expected=[['10','Byeong In',['seun:Jin/wolun:Sin']],['1','Im Sin',['seun:Jin']],['1','Mu Jin',['wolun:Sin']]];
   assert.deepEqual(await shapes(),expected);
   const examplesOfMonth=examples.locator('[data-individually-retained-route="wolun:Sin"]');
   const local={en:/Wolun Sin/u,ko:/월운 신/u,ja:/月運 申/u};
   assert.match(await examplesOfMonth.innerText(),local[lang]);
   const next={en:'ko',ko:'ja',ja:'en'}[lang];
   await p.locator('#site-locale').selectOption(next);await settled(p,next);
   assert.equal(await examples.evaluate(el=>el.open),true);
   assert.deepEqual(await shapes(),expected);
   assert.match(await examplesOfMonth.innerText(),local[next]);
   assert.ok(await examples.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
   await assertLanguage(p,next,'timing.html');
   assert.equal(await birth.locator('#birth-time').inputValue(),'');
 }finally{await ctx.close();}
 }
 console.log('Timing separates routes retained within every chart from a single route shared across all charts in six locale and width contexts.');

 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const ctx=await browser.newContext({viewport:{width,height:850}});
  try{
   await ctx.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await ctx.newPage();p.setDefaultTimeout(14000);
   await p.goto(base+'/wolun.html#retained-by-chart');await settled(p,lang);
   const lesson=p.locator('#retained-by-chart');
   const h=lesson.locator('h2');
   assert.match(await h.innerText(),{en:/not for the same reason/u,ko:/같은 근거인 것은 아닙니다/u,ja:/内訳は同じとは限りません/u}[lang]);
   assert.equal(await lesson.locator('a').getAttribute('href'),'timing.html?example=timing-retained-by-chart#layered-timing-panel');
   await lesson.locator('a').click();await settled(p,lang);
   const birth=p.locator('#chart-form');
   assert.equal(await birth.locator('#birth-date').inputValue(),'1996-03-18');
   assert.equal(await birth.locator('#birth-time').inputValue(),'');
   assert.equal(await birth.locator('#birth-time-unknown').isChecked(),true);
   assert.equal(await p.locator('#worked-timing-example a').getAttribute('href'),'wolun.html#retained-by-chart');
   const form=p.locator('#layered-timing-form');
   assert.equal(await form.locator('[name=date]').inputValue(),'2012-08-12');
   assert.equal(await form.locator('[name=time]').inputValue(),'12:00');
   assert.equal(await form.locator('[name=direction]').inputValue(),'skip');
   await birth.locator('button[type=submit]').click();
   await form.locator('button[type=submit]').click();
   const compare=p.locator('#personal-timing-comparison');
   if(!await compare.evaluate(el=>el.open))await compare.locator(':scope > summary').click();
   assert.equal(await compare.locator('[name=comparisonDate]').inputValue(),'2012-08-13');
   assert.equal(await compare.locator('[name=comparisonTime]').inputValue(),'12:00');
   await compare.locator('button[type=submit]').click();
   await p.locator('[data-later-observation-utc="2012-08-13T03:00:00.000Z"]').waitFor({state:'attached'});
   const panel=compare.locator('[data-retained-timing-routes]');
   const group=panel.locator('[data-retained-timing-group="Sin/Ja/Jin"]');
   assert.equal(await group.getAttribute('data-timing-route-comparison'),'each-candidate-retained');
   assert.equal(await group.locator('a[href="wolun.html#retained-by-chart"]').count(),1);
   if(!await panel.evaluate(el=>el.open))await panel.locator(':scope > summary').click();
   assert.equal(await group.locator('[data-individually-retained-total]').getAttribute('data-individually-retained-total'),'12');
   const examples=group.locator('[data-individually-retained-examples]');
   await examples.locator(':scope > summary').click();
   const shapes=()=>examples.locator('[data-individually-retained-cohort]').evaluateAll(items=>items.map(item=>[item.dataset.individuallyRetainedCohort,item.querySelector('[data-example-hour-pillar]').dataset.exampleHourPillar,[...item.querySelectorAll('[data-individually-retained-route]')].map(line=>line.dataset.individuallyRetainedRoute)]));
   const expected=[['10','Byeong In',['seun:Jin/wolun:Sin']],['1','Im Sin',['seun:Jin']],['1','Mu Jin',['wolun:Sin']]];
   assert.deepEqual(await shapes(),expected);
   const examplesOfMonth=examples.locator('[data-individually-retained-route="wolun:Sin"]');
   const local={en:/Wolun Sin/u,ko:/월운 신/u,ja:/月運 申/u};
   assert.match(await examplesOfMonth.innerText(),local[lang]);
   const next={en:'ko',ko:'ja',ja:'en'}[lang];
   await p.locator('#site-locale').selectOption(next);await settled(p,next);
   assert.equal(await examples.evaluate(el=>el.open),true);
   assert.deepEqual(await shapes(),expected);
   assert.match(await examplesOfMonth.innerText(),local[next]);
   assert.ok(await examples.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
   await assertLanguage(p,next,'timing.html');
   assert.equal(await birth.locator('#birth-time').inputValue(),'');
 }finally{await ctx.close();}
 }
 console.log('The worked Timing example opens both dates without choosing a birth hour in six locale and width contexts.');








 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const ctx=await browser.newContext({viewport:{width,height:900}});
  try{
   await ctx.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await ctx.newPage();p.setDefaultTimeout(12000);
   await p.goto(base+'/timing.html?example=timing-four-periods');await settled(p,lang);
   const birth=p.locator('#chart-form');
   await birth.locator('#birth-date').fill('1994-03-18');
   await birth.locator('#birth-time').fill('22:59');
   await birth.locator('.chart-settings-open').click();
   const birthSettings=birth.locator('#chart-settings');
   await birthSettings.locator('[name=dayRule]').selectOption('late-rat');
   await birthSettings.locator('.chart-settings-apply').click();
   await birth.locator('button[type=submit]').click();
   const form=p.locator('#layered-timing-form');
   await form.locator('[name=date]').fill('2027-02-01');
   await form.locator('[name=time]').fill('21:00');
   await form.locator('.timing-settings-open').click();
   const timingSettings=form.locator('#timing-observation-settings');
   await timingSettings.locator('[name=direction]').selectOption('skip');
   await timingSettings.locator('.chart-settings-apply').click();
   await form.locator('button[type=submit]').click();
   const compare=p.locator('#personal-timing-comparison');
   if(!await compare.evaluate(e=>e.open))await compare.locator(':scope > summary').click();
   await compare.locator('[name=comparisonDate]').fill('2027-02-02');
   await compare.locator('[name=comparisonTime]').fill('02:00');
   await compare.locator('button[type=submit]').click();
   await compare.locator('[data-life-question-progression] > select').selectOption('shared-commitments');
   const role=compare.locator('[data-occupied-question-evidence=shared-commitments]');
   if(!await role.evaluate(e=>e.open))await role.locator(':scope > summary').click();
   const branch=role.locator('details[data-question-branch-overlap]').first();
   await branch.locator(':scope > summary').click();
   const inputs=branch.locator('.analysis-controls select');
   await inputs.nth(0).selectOption('shared-pace');
   await inputs.nth(1).selectOption('ilun:Hae:half-combination');
   const together=branch.locator('[data-question-branch-overlap-total=same-horizon]');
   assert.equal(await together.getAttribute('data-elapsed-ms'),'7200000');
   const note=branch.locator('[data-question-branch-origin-unresolved="7200000"]');
   assert.match(await note.innerText(),{en:/Both matched.*2 hr of that overlap.*could not confirm/u,ko:/두 조건은 함께 확인.*2시간.*모두 확인하지 못했습니다/u,ja:/両方の成立は確認.*2時間.*すべては確認できていません/u}[lang]);
   const trace=branch.locator('details').first();await trace.locator(':scope > summary').click();
   assert.match(await trace.locator('[data-question-branch-origin-limit=other]').innerText(),
    {en:/Other periods were not fully checked/u,ko:/다른 운에서도.*확인하지 못했습니다/u,ja:/別の運にも.*未確認/u}[lang]);
   await branch.locator('[data-question-branch-overlap-scope]').selectOption('year-month-day');
   assert.equal(await together.getAttribute('data-elapsed-ms'),'7200000');
   assert.equal(await branch.locator('[data-question-branch-origin-unresolved]').count(),0);
   await compare.locator('[data-life-question-progression] > select').selectOption('career-transition');
   const career=compare.locator('[data-occupied-question-evidence=career-transition]');
   if(!await career.evaluate(e=>e.open))await career.locator(':scope > summary').click();
   const careerBranch=career.locator('details[data-question-branch-overlap]').first();
   if(!await careerBranch.evaluate(e=>e.open))await careerBranch.locator(':scope > summary').click();
   const parts=careerBranch.locator('.analysis-controls select');
   await parts.nth(0).selectOption('transferable-output');await parts.nth(1).selectOption('ilun:Hae:half-combination');
   await parts.nth(2).selectOption('all-periods');
   const decision=careerBranch.locator('[data-question-branch-overlap-coverage]');
   const ruledOut=decision.locator('[data-overlap-decision=ruledOutMs]');
   const unknown=decision.locator('[data-overlap-decision=unresolvedMs]');
   assert.equal(await ruledOut.getAttribute('data-elapsed-ms'),'10800000');
   assert.equal(await unknown.getAttribute('data-elapsed-ms'),'7200000');
   assert.match(await ruledOut.innerText(),{en:/Cannot occur together.*3 hr/u,ko:/동시에 성립하지 않음.*3시간/u,ja:/同時には成立しない.*3時間/u}[lang]);
   const detail=careerBranch.locator('details').first();
   if(!await detail.evaluate(e=>e.open))await detail.locator(':scope > summary').click();
   assert.equal(await detail.locator('[data-overlap-decision-reason=ruled-out]').count(),1);
   await parts.nth(2).selectOption('year-month-day');
   assert.equal(await decision.count(),0,'With the missing period excluded, the ordinary checked breakdown is sufficient');

  }finally{await ctx.close();}
 }
 console.log('Timing overlap keeps the verified two hours while marking an unchecked period source in three languages.');



 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const ctx=await browser.newContext({viewport:{width,height:900}});
  try{
   await ctx.addInitScript(x=>localStorage.setItem('jeong.site.locale',x),lang);
   const p=await ctx.newPage();await p.goto(base+'/calculator.html');await settled(p,lang);
   const submit=p.locator('#chart-form button[type=submit]'),clock=p.locator('#birth-time');
   const note=p.locator('[data-birth-solar-minute]'),year=p.locator('#natal-basic-summary tr[data-natal-display-field=stem] td').last();
   await p.locator('#birth-date').fill('2024-02-04');
   await clock.fill('17:26');await submit.click();
   await note.waitFor({state:'visible'});
   assert.equal(await note.locator('time').getAttribute('datetime'),'2024-02-04T08:26:49.630Z');
   assert.match(await note.innerText(),/17:26:00/u);
   assert.match(await note.innerText(),{en:/Year Gap Jin · Month Byeong In/u,ko:/년주 갑진 · 월주 병인/u,ja:/年柱 甲辰 · 月柱 丙寅/u}[lang]);
   assert.ok(await note.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
   assert.match(await year.innerText(),/癸/u);
   await clock.fill('17:27');await submit.click();
   assert.equal(await note.count(),0);
   assert.match(await year.innerText(),/甲/u);
  }finally{await ctx.close();}
 }
 console.log('Manseoryeok: recorded-minute boundary note appears only when seconds can change the displayed solar pillars.');

 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const ctx=await browser.newContext({viewport:{width,height:900}});
  try{
   await ctx.addInitScript(x=>localStorage.setItem('jeong.site.locale',x),lang);
   const p=await ctx.newPage();await p.goto(base+'/timing.html');await settled(p,lang);
   await p.locator('#birth-date').fill('1994-03-18');const clock=p.locator('#birth-time');await clock.fill('10:10');
   const birth=p.locator('#chart-form button[type=submit]'),f=p.locator('#layered-timing-form');
   for(const mode of ['same-positions-different-evidence','partial']){
    if(mode==='partial')await clock.fill('');
    await birth.click();await f.locator('[name=date]').fill('2024-02-01');await f.locator('button[type=submit]').click();
    const panel=p.locator('#personal-timing-comparison');await panel.locator(':scope > summary').click();
    await panel.locator('[name=comparisonDate]').fill('2024-02-10');await panel.locator('button[type=submit]').click();
    const card=panel.locator('[data-personal-timing-daily]');assert.equal(await card.getAttribute('data-daily-comparison'),mode);
    assert.equal(await card.locator('h4').getAttribute('lang'),lang);assert.ok(await card.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
    assert.ok(await panel.evaluate(e=>e.getBoundingClientRect().width>=e.parentElement.getBoundingClientRect().width-1));
    const structure=panel.locator('[data-personal-structural-delta]');
    await structure.locator(':scope > summary').click();
    const omitted=structure.locator('[data-structural-coverage=omitted]');
    assert.match(await omitted.innerText(),{en:/Not included: Daeun/u,ko:/비교에서 제외한 운: 대운/u,ja:/比較に含めなかった運: 大運/u}[lang]);
    assert.equal(await structure.locator('[data-structural-coverage=withheld]').count(),0);
    if(mode!=='partial'){
     const evidence=structure.locator('[data-personal-structural-rule=six-harmony][data-natal-position=year]');
     await evidence.locator(':scope > summary').click();
     const annual=evidence.locator('[data-structural-timing-level=seun]');assert.equal(await annual.getAttribute('lang'),lang);
     assert.match(await annual.innerText(),{en:/Match only at the first observation.*Sul–Myo/u,ko:/첫 시각에만 해당.*술–묘/u,ja:/最初の時刻のみ該当.*戌–卯/u}[lang]);
     assert.equal(await evidence.locator('[data-structural-timing-level=daeun]').count(),0);
     assert.equal(await evidence.locator('a').getAttribute('href'),'natal-interactions.html#six-harmony');
     if(process.env.JEONG_TIMING_STRUCTURE_PROOF&&lang==='ko'){await annual.scrollIntoViewIfNeeded();await p.screenshot({path:process.env.JEONG_TIMING_STRUCTURE_PROOF+'-'+width+'.png'});}
    }
    if(mode==='partial'){assert.doesNotMatch(await card.innerText(),/[0-8]\/8/u);continue;}
    assert.match(await card.innerText(),/3\/8.*3\/8/u);
    const example=card.locator('[data-daily-changed-example=month-branch]');await example.locator('summary').click();
    assert.deepEqual(await example.locator('a').evaluateAll(nodes=>nodes.map(e=>[e.hash,e.lang])),
     [['#half-combination',lang],['#six-harm',lang]]);
   }
  }finally{await ctx.close();}
 }
 console.log('Timing daily comparison: equal counts with changed month-branch evidence and withheld overall score for unknown birth time verified.');

 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const ctx=await browser.newContext({viewport:{width,height:900}});
  try{
   await ctx.addInitScript(x=>localStorage.setItem('jeong.site.locale',x),lang);
   const p=await ctx.newPage();await p.goto(base+'/timing.html');await settled(p,lang);
   await p.locator('#birth-date').fill('1994-03-18');await p.locator('#birth-time').fill('10:10');
   await p.locator('#chart-form button[type=submit]').click();
   const form=p.locator('#layered-timing-form');
   await form.locator('[name=date]').fill('2024-07-05');
   await form.locator('.timing-settings-open').click();
   const settings=form.locator('#timing-observation-settings');
   await settings.locator('[name=direction]').selectOption('skip');await settings.locator('.chart-settings-apply').click();
   await form.locator('button[type=submit]').click();
   const panel=p.locator('#personal-timing-comparison');await panel.locator(':scope > summary').click();
   await panel.locator('[name=comparisonDate]').fill('2024-07-07');await panel.locator('button[type=submit]').click();
   const gap=panel.locator('[data-solar-path-withheld=observation-time-not-entered] > span');
   assert.equal(await gap.getAttribute('lang'),lang);
   assert.match(await gap.innerText(),{en:/local noon/u,ko:/정오/u,ja:/正午/u}[lang]);
   const periods=panel.locator('[data-personal-timing-periods]');
   const decade=periods.locator('[data-personal-timing-horizon=daeun] dd');
   assert.equal(await decade.getAttribute('lang'),lang);
   assert.equal(await decade.innerText(),{en:'Not included',ko:'비교에서 제외',ja:'比較対象外'}[lang]);
   assert.ok(await periods.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
   const changed=periods.locator('[data-personal-timing-horizon=wolun] dd');
   assert.match(await changed.innerText(),{en:/Gyeong O → Sin Mi/u,ko:/경오 → 신미/u,ja:/庚午 → 辛未/u}[lang]);
   assert.equal(await periods.evaluate(e=>e.nextElementSibling?.hasAttribute('data-personal-timing-daily')),true);
   const scope=panel.locator('[data-timing-theme-scope]');
   assert.equal(await scope.getAttribute('data-timing-theme-scope'),'seun,wolun,ilun');
   assert.equal(await scope.getAttribute('lang'),lang);
   const shared=panel.locator('[data-personal-timing-theme=shared-capacity]');
   const allocation=panel.locator('[data-personal-timing-theme=allocation]');
   assert.equal(await shared.getAttribute('data-change'),'only-after-in-scope');
   assert.equal(await allocation.getAttribute('data-change'),'only-before-in-scope');
   await shared.locator('summary').click();
   assert.match(await shared.innerText(),{en:/only at the second observation/u,ko:/둘째 시각에만/u,ja:/二度目の観測時刻にだけ/u}[lang]);
   assert.ok(await shared.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
   assert.match(await shared.locator('a').first().getAttribute('href'),/^ten-gods\.html#/u);
  }finally{await ctx.close();}
 }
 console.log('Timing theme coverage: an omitted decade allows a scoped comparison without a four-period claim.');

 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const ctx=await browser.newContext({viewport:{width,height:900}});
  try{
   await ctx.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await ctx.newPage();p.setDefaultTimeout(12000);
   await p.goto(base+'/timing.html');await settled(p,lang);
   const birth=p.locator('#chart-form'),timing=p.locator('#layered-timing-form');
   const question=p.locator('[data-life-questions]');
   const section=question.locator('[data-integrated-career-reading]');
   const trace=section.locator('details').first();
   const role=trace.locator('[data-integrated-career-factor=new-requirements] [data-integrated-career-source=wolun][data-reading-evidence-slot=visible]');
   const words={en:/Same element, opposite polarity.*Sin.*carryover.*Direct Officer/u,
    ko:/같은 오행·다른 음양.*신.*여기.*정관/u,ja:/同じ五行・異なる陰陽.*辛.*余気.*正官/u};
   const summaryWords={en:/Wolun.*opposite polarity/u,ko:/월운.*음양이 다른/u,ja:/月運.*陰陽が異なる/u};
   const root=role.locator('[data-integrated-career-roots]');
   const counterpart=root.locator('[data-career-phase-counterpart=year]');
   const summary=section.locator('[data-integrated-career-thread=new-requirements][data-integrated-career-phase-summary]');
   async function apply(hour){
    await p.locator('#birth-date').fill('1994-03-09');
    await p.locator('#birth-time').fill(hour);
    await birth.locator('button[type=submit]').click();
    await timing.locator('[name=date]').fill('2025-04-05');await timing.locator('[name=time]').fill('12:00');
    await timing.locator('.timing-settings-open').click();
    const settings=timing.locator('#timing-observation-settings');
    await settings.locator('[name=direction]').selectOption('reverse');
    await settings.locator('.chart-settings-apply').click();
    await timing.locator('button[type=submit]').click();
    await question.locator('select').selectOption('career-transition');
    await trace.evaluate(e=>e.open=true);
   }
   async function verify(l,exact){
    assert.equal(await root.getAttribute('data-integrated-career-roots'),exact?'root-confirmed':'no-exact-root-in-checked-chart');
    assert.equal(await counterpart.count(),1);
    assert.match(await counterpart.innerText(),words[l]);
    assert.equal(await counterpart.locator('a').getAttribute('href'),'ten-gods.html#direct-officer');
    assert.equal(await root.locator('[data-career-root-position=hour]').count(),exact?1:0);
    assert.equal(await summary.count(),exact?0:1);
    if(!exact)assert.match(await summary.innerText(),summaryWords[l]);
    await assertLanguage(p,l,'timing.html');
   }
   await apply('03:10');await verify(lang,false);
   const next={en:'ko',ko:'ja',ja:'en'}[lang];await p.locator('#site-locale').selectOption(next);await settled(p,next);await verify(next,false);
   await apply('10:10');await verify(next,true);
  }finally{await ctx.close();}
 }
 console.log('Timing distinguishes different-polarity hidden evidence from exact roots in all six contexts.');
 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const ctx=await browser.newContext({viewport:{width,height:900}});
  try{
   await ctx.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await ctx.newPage();p.setDefaultTimeout(12000);
   await p.goto(base+'/timing.html');await settled(p,lang);
   const birth=p.locator('#chart-form'),timing=p.locator('#layered-timing-form');
   const question=p.locator('[data-life-questions]'),section=question.locator('[data-integrated-career-reading]');
   const trace=section.locator('details').first(),summary=section.locator('[data-secondary-natal-summary]');
   const prep=trace.locator('[data-secondary-natal-factor=preparation] [data-secondary-natal-position=hour]');
   const requirements=trace.locator('[data-integrated-career-factor=new-requirements]');
   const role=requirements.locator('[data-integrated-career-source=wolun][data-reading-evidence-slot=visible]');
   const exact=requirements.locator('[data-secondary-natal-role=intermediate][data-secondary-natal-position=hour]');
   const other=requirements.locator('[data-secondary-natal-role=carryover][data-secondary-natal-position=year]');
   const prepRole={en:/Gye.*carryover.*Direct Resource/u,ko:/계.*여기.*정인/u,ja:/癸.*余気.*印綬/u};
   const exactRole={en:/Gyeong.*middle.*Seven Killings/u,ko:/경.*중기.*편관/u,ja:/庚.*中気.*偏官/u};
   const otherRole={en:/Sin.*carryover.*Direct Officer/u,ko:/신.*여기.*정관/u,ja:/辛.*余気.*正官/u};
   const leadTitle={en:/Additional supporting themes/u,ko:/추가로 살펴볼 도움 요인/u,ja:/補足：後押しとなる要素/u};
   async function apply(hour){
    await p.locator('#birth-date').fill('1994-03-09');
    const unknown=p.locator('#birth-time-unknown');
    if(hour){await unknown.uncheck();await p.locator('#birth-time').fill(hour);}else await unknown.check();
    await birth.locator('button[type=submit]').click();
    await timing.locator('[name=date]').fill('2025-04-05');await timing.locator('[name=time]').fill('12:00');
    await timing.locator('.timing-settings-open').click();
    const settings=timing.locator('#timing-observation-settings');
    await settings.locator('[name=direction]').selectOption('reverse');
    await settings.locator('.chart-settings-apply').click();
    await timing.locator('button[type=submit]').click();
    await question.locator('select').selectOption('career-transition');
    if(hour)await trace.evaluate(e=>e.open=true);
   }
   const checkPrep=async l=>{
    assert.match(await prep.innerText(),prepRole[l]);
    assert.equal(await prep.locator('a').getAttribute('href'),'ten-gods.html#direct-resource');
    assert.match(await summary.locator('[data-secondary-natal-lane=lead]').innerText(),leadTitle[l]);
    assert.equal(await trace.locator('[data-integrated-career-factor=preparation] [data-integrated-career-source=daeun][data-reading-evidence-slot=visible]').getAttribute('data-secondary-natal-connection'),'exact');
    await assertLanguage(p,l,'timing.html');
   };
   await apply('02:10');await checkPrep(lang);
   const primary=section.locator('[data-integrated-career-basis=natal] > p').first();
   const initialText=await primary.innerText();
   await apply('04:10');
   assert.equal(await primary.innerText(),initialText);
   assert.equal(await prep.count(),0);assert.equal(await summary.locator('[data-secondary-natal-lane=lead]').count(),0);
   assert.equal(await role.getAttribute('data-secondary-natal-connection'),'different-role');
   assert.equal(await exact.count(),0);assert.match(await other.innerText(),otherRole[lang]);
   await apply('10:10');
   assert.equal(await role.getAttribute('data-secondary-natal-connection'),'exact-and-other');
   assert.match(await exact.innerText(),exactRole[lang]);assert.match(await other.innerText(),otherRole[lang]);
   const next={en:'ko',ko:'ja',ja:'en'}[lang];await p.locator('#site-locale').selectOption(next);await settled(p,next);
   assert.match(await exact.innerText(),exactRole[next]);assert.match(await other.innerText(),otherRole[next]);
   await assertLanguage(p,next,'timing.html');
   await apply('');
   assert.equal(await section.count(),1);
   assert.equal(await section.locator('[data-secondary-natal-position=hour]').count(),0);
   assert.equal(await section.locator('[data-secondary-natal-summary]').count(),0);
   const withheld=question.locator('[data-life-question-status=birth-day-stem-unresolved]').first();
   assert.match(await withheld.innerText(),{en:/Day Stem is not confirmed/u,ko:/일간이 확정되지 않아/u,ja:/日干が確定していない/u}[next]);
   if(next!=='en')assert.doesNotMatch(await question.innerText(),/Running period not verified|The birth Day Stem is not confirmed|No structural match\./u);
   await assertLanguage(p,next,'timing.html');
  }finally{await ctx.close();}
 }
 console.log('Timing adds question-specific secondary natal roles without changing primary counts or filling an unknown Hour in all six contexts.');

 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const ctx=await browser.newContext({viewport:{width,height:900}});
  try{
   await ctx.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await ctx.newPage();p.setDefaultTimeout(12000);await p.goto(base+'/timing.html');await settled(p,lang);
   const birth=p.locator('#chart-form'),timing=p.locator('#layered-timing-form'),question=p.locator('[data-life-questions]');
   const section=question.locator('[data-integrated-career-reading]'),detail=section.locator('[data-secondary-timing-context]');
   const day=detail.locator('[data-secondary-timing-level=ilun]'),row=day.locator('[data-secondary-timing-grade]');
   const open=async d=>{if(!await d.evaluate(e=>e.open))await d.locator(':scope > summary').click();};
   await p.locator('#birth-date').fill('1994-03-09');await p.locator('#birth-time').fill('10:10');
   await birth.locator('[name=zone]').selectOption('Asia/Seoul');
   await birth.locator('.chart-settings-open').click();
   const settings=birth.locator('#chart-settings');
   await settings.locator('[name=dayRule]').selectOption('midnight');await settings.locator('.chart-settings-apply').click();
   await birth.locator('button[type=submit]').click();
   await timing.locator('.timing-settings-open').click();
   await timing.locator('[name=direction]').selectOption('reverse');await timing.locator('#timing-observation-settings .chart-settings-apply').click();
   async function apply(date){
    await timing.locator('[name=date]').fill(date);await timing.locator('[name=time]').fill('12:00');
    await timing.locator('button[type=submit]').click();await question.locator('select').selectOption('career-transition');await open(detail);
   }
   const expectedFirst=[['intermediate','Gye','preparation','supplemental-factor','ten-gods.html#direct-resource']];
   const expectedLater=[['carryover','Sin','new-requirements','supplemental-factor','ten-gods.html#direct-officer'],['intermediate','Jeong','transferable-output','supplemental-factor','ten-gods.html#hurting-officer']];
   const firstWords={en:/Gye.*middle.*Direct Resource/u,ko:/계.*중기.*정인/u,ja:/癸.*中気.*印綬/u};
   const laterWords={en:/Sin.*carryover.*Direct Officer/u,ko:/신.*여기.*정관/u,ja:/辛.*余気.*正官/u};
   async function verify(l,first){
    assert.equal(await day.getAttribute('data-secondary-timing-status'),'checked');
    assert.equal(await detail.locator('[data-secondary-timing-level][data-secondary-timing-status=checked]').count(),4);
    assert.deepEqual(await row.evaluateAll(es=>es.map(e=>[e.dataset.secondaryTimingGrade,e.dataset.secondaryTimingStem,e.dataset.secondaryTimingFactor,e.dataset.secondaryTimingConnection,e.querySelector('a')?.getAttribute('href')])),first?expectedFirst:expectedLater);
    assert.match(await row.first().innerText(),first?firstWords[l]:laterWords[l]);
    assert.ok(await detail.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
    await assertLanguage(p,l,'timing.html');
   }
   await apply('2025-04-05');await verify(lang,true);
   const primary=section.locator('[data-integrated-career-basis=nearTerm]'),before=await primary.innerText();
   await apply('2025-05-05');await verify(lang,false);assert.equal(await primary.innerText(),before);
   const next={en:'ko',ko:'ja',ja:'en'}[lang];await p.locator('#site-locale').selectOption(next);await settled(p,next);await open(detail);await verify(next,false);
   await apply('2025-04-05');
   const panel=p.locator('#personal-timing-comparison');await open(panel);
   await panel.locator('[name=comparisonDate]').fill('2025-05-05');await panel.locator('[name=comparisonTime]').fill('12:00');await panel.locator('button[type=submit]').click();
   await panel.locator('[data-life-question-progression] > select').selectOption('career-transition');
   const compare=panel.locator('[data-integrated-career-reading] [data-secondary-timing-context]');await open(compare);
   const delta=compare.locator('[data-secondary-timing-comparison] [data-secondary-timing-compare-level=ilun]');
   assert.deepEqual(await delta.locator('[data-secondary-timing-compare-grade]').evaluateAll(es=>es.map(e=>[e.dataset.secondaryTimingCompareGrade,e.dataset.secondaryTimingChange])),[['carryover','changed-factor'],['intermediate','changed-factor']]);
   assert.ok(await compare.evaluate(e=>e.scrollWidth<=e.clientWidth+1));await assertLanguage(p,next,'timing.html');
   await p.locator('#birth-time-unknown').check();
   await birth.locator('.chart-settings-open').click();await settings.locator('[name=dayRule]').selectOption('late-rat');await settings.locator('.chart-settings-apply').click();
   await birth.locator('button[type=submit]').click();await apply('2025-04-05');
   assert.equal(await day.getAttribute('data-secondary-timing-status'),'day-stem-unconfirmed');assert.equal(await row.count(),0);
   await assertLanguage(p,next,'timing.html');
  }finally{await ctx.close();}
 }
 console.log('Timing distinguishes secondary period roles under identical primary readings, comparison dates and withheld birth anchors in all six contexts.');
 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const ctx=await browser.newContext({viewport:{width,height:900}});
  try{
   await ctx.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await ctx.newPage();p.setDefaultTimeout(15000);await p.goto(base+'/timing.html');await settled(p,lang);
   const birth=p.locator('#chart-form'),timing=p.locator('#layered-timing-form');
   const context=p.locator('[data-timing-climate-context]'),comparison=p.locator('#personal-timing-comparison');
   const open=async d=>{if(!await d.evaluate(e=>e.open))await d.locator(':scope > summary').click();};
   const labels={en:/Climate context of the active periods/u,ko:/현재 운의 조후 근거/u,ja:/現在の運の調候の根拠/u};
   const comparedLabels={en:/Climate evidence at both observations/u,ko:/두 시점의 조후 근거 비교/u,ja:/二つの観測時点の調候の比較/u};
   await p.locator('#birth-date').fill('2000-01-11');await p.locator('#birth-time').fill('10:10');
   await birth.locator('[name=zone]').selectOption('Asia/Seoul');
   await birth.locator('button[type=submit]').click();
   await timing.locator('.timing-settings-open').click();
   await timing.locator('[name=direction]').selectOption('forward');await timing.locator('#timing-observation-settings .chart-settings-apply').click();
   async function apply(date){
    await timing.locator('[name=date]').fill(date);await timing.locator('[name=time]').fill('12:00');
    await timing.locator('button[type=submit]').click();await context.waitFor({state:'visible'});await open(context);
   }
   const branch=context.locator('[data-timing-climate-period=ilun] [data-timing-climate-slot=branch]');
   const axis=(k)=>branch.locator('[data-timing-climate-axis='+k+']');
   await apply('2024-07-03');assert.match(await context.locator(':scope > summary').innerText(),labels[lang]);
   assert.equal(await axis('thermal').getAttribute('data-category'),'unassigned');assert.equal(await axis('moisture').getAttribute('data-category'),'moist');assert.equal(await axis('moisture').getAttribute('data-month-relation'),'same');
   assert.equal(await context.locator('[data-timing-climate-period=daeun]').getAttribute('data-status'),'at-observation');
   await open(comparison);await comparison.locator('[name=comparisonDate]').fill('2024-07-09');await comparison.locator('[name=comparisonTime]').fill('12:00');await comparison.locator('button[type=submit]').click();
   const changes=comparison.locator('[data-timing-climate-changes]');await changes.waitFor({state:'attached'});await open(changes);
   const b=changes.locator('[data-timing-climate-change-period=ilun] [data-timing-climate-change-slot=branch]');
   assert.equal(await b.locator('[data-timing-climate-change-axis=thermal]').getAttribute('data-change'),'both-unassigned');
   assert.equal(await b.locator('[data-timing-climate-change-axis=moisture]').getAttribute('data-change'),'changed-membership');
   assert.match(await changes.locator(':scope > summary').innerText(),comparedLabels[lang]);
   const next={en:'ko',ko:'ja',ja:'en'}[lang];await p.locator('#site-locale').selectOption(next);await settled(p,next);
   await open(context);await open(comparison);await open(changes);
   assert.match(await context.locator(':scope > summary').innerText(),labels[next]);assert.match(await changes.locator(':scope > summary').innerText(),comparedLabels[next]);
   assert.ok(await changes.evaluate(e=>e.scrollWidth<=e.clientWidth+1));await assertLanguage(p,next,'timing.html');
   await p.locator('#birth-time-unknown').check();await birth.locator('button[type=submit]').click();await apply('2024-07-03');
   assert.equal(await context.locator('[data-timing-climate-period=daeun] [data-timing-climate-slot]').count(),0);
   assert.equal(await axis('moisture').getAttribute('data-category'),'moist');
   assert.ok(await context.evaluate(e=>e.scrollWidth<=e.clientWidth+1));await assertLanguage(p,next,'timing.html');
   // Use a known chart whose natal wealth is checked absent; observed annual
   // hidden wealth completes the route with distinct monthly and daily witnesses.
   await p.locator('#birth-time-unknown').uncheck();await p.locator('#birth-date').fill('1999-05-06');await p.locator('#birth-time').fill('10:10');await birth.locator('button[type=submit]').click();
   await timing.locator('.timing-settings-open').click();await timing.locator('[name=direction]').selectOption('forward');await timing.locator('#timing-observation-settings .chart-settings-apply').click();
   await apply('2024-07-05');
   const balance=p.locator('[data-timing-balance-context]'),wealth=balance.locator('[data-timing-balance-route=wealth-resource]');
   await open(balance);await open(wealth);
   assert.equal(await wealth.getAttribute('data-natal-state'),'checked-absent');assert.equal(await wealth.getAttribute('data-activation'),'completes-checked-absence');
   assert.equal(await balance.locator('[data-timing-balance-route=resource-expression]').getAttribute('data-activation'),'additional-witnesses');
   const w=wealth.locator('[data-timing-balance-source="seun/natal"]');
   assert.equal(await w.getAttribute('data-scope'),'natal-period');assert.equal(await w.getAttribute('data-left'),'seun/branch/intermediate');
   assert.equal(await wealth.locator('[data-timing-balance-source="seun/ilun"]').getAttribute('data-scope'),'cross-period');
   const balanceTitle={en:/Conditional elemental mechanisms in the observed periods/u,ko:/현재 운의 오행 작용 경로/u,ja:/現在の運における五行の作用経路/u};
   const balanceWords={en:/Middle Gye.*Direct Wealth/u,ko:/중기 계.*정재/u,ja:/中気 癸.*正財/u};
   assert.match(await w.innerText(),balanceWords[next]);assert.match(await balance.locator(':scope > summary').innerText(),balanceTitle[next]);
   await open(comparison);await comparison.locator('[name=comparisonDate]').fill('2024-07-06');await comparison.locator('[name=comparisonTime]').fill('12:00');await comparison.locator('button[type=submit]').click();
   const changesBalance=comparison.locator('[data-timing-balance-changes]'),changeWealth=changesBalance.locator('[data-timing-balance-route-change=wealth-resource]');await open(changesBalance);await open(changeWealth);
   const daily=changeWealth.locator('[data-timing-balance-change-source="seun/ilun"]'),monthly=changeWealth.locator('[data-timing-balance-change-source="seun/wolun"]');
   assert.equal(await daily.getAttribute('data-change'),'retained-changed-witness');assert.equal(await monthly.getAttribute('data-change'),'retained-exact');
   const changeWords={en:/Same role families at both observations; different witnesses/u,ko:/두 시점의 십성 계열은 같고 세부 근거는 다름/u,ja:/両時点で通変星の系統は同じ・具体的な根拠は異なる/u};
   const exactWords={en:/Same witnesses at both observations/u,ko:/두 시점의 근거가 같음/u,ja:/両時点で根拠が同じ/u};
   const endpointCopy={en:/does not establish continuity between them/u,ko:/그 사이에 같은 관계가 계속 성립한다는 뜻은 아닙니다/u,ja:/その間ずっと同じ関係が続くことを示すものではありません/u};
   for(const locale of ['ko','ja','en']){
    await p.locator('#site-locale').selectOption(locale);await settled(p,locale);
    await open(balance);await open(wealth);await open(comparison);await open(changesBalance);await open(changeWealth);
    assert.match(await balance.locator(':scope > summary').innerText(),balanceTitle[locale]);assert.match(await w.innerText(),balanceWords[locale]);assert.match(await daily.innerText(),changeWords[locale]);assert.match(await monthly.innerText(),exactWords[locale]);assert.match(await changesBalance.innerText(),endpointCopy[locale]);
    assert.equal(await daily.getAttribute('data-change'),'retained-changed-witness');assert.equal(await monthly.getAttribute('data-change'),'retained-exact');
    assert.ok(await balance.evaluate(e=>e.scrollWidth<=e.clientWidth+1));assert.ok(await changesBalance.evaluate(e=>e.scrollWidth<=e.clientWidth+1));await assertLanguage(p,locale,'timing.html');
   }
   await p.locator('#birth-time-unknown').check();await birth.locator('.chart-settings-open').click();
   const balanceBirthSettings=birth.locator('#chart-settings');await balanceBirthSettings.locator('[name=dayRule]').selectOption('midnight');await balanceBirthSettings.locator('.chart-settings-apply').click();
   await birth.locator('button[type=submit]').click();await apply('2024-07-05');await open(balance);await open(wealth);
   assert.equal(await wealth.getAttribute('data-natal-state'),'withheld');assert.equal(await wealth.getAttribute('data-activation'),'observed-natal-unresolved');
   assert.equal(await wealth.locator('[data-timing-balance-source*="daeun"]').count(),0);
   assert.ok((await wealth.locator('[data-timing-balance-unchecked=wealth]').getAttribute('data-sources')).split(' ').includes('natal'));
   await assertLanguage(p,'en','timing.html');
  }finally{await ctx.close();}
 }
 console.log('Timing explicitly distinguishes matching endpoint witnesses from evidence of continuity in all six contexts.');
 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const ctx=await browser.newContext({viewport:{width,height:900}});
  try{
   await ctx.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await ctx.newPage();p.setDefaultTimeout(15000);await p.goto(base+'/timing.html');await settled(p,lang);
   const birth=p.locator('#chart-form'),timing=p.locator('#layered-timing-form'),context=p.locator('[data-timing-root-exposure]'),comparison=p.locator('#personal-timing-comparison');
   const open=async d=>{if(!await d.evaluate(e=>e.open))await d.locator(':scope > summary').click();};
   const changePanel=comparison.locator('[data-timing-root-exposure-changes]');
   const title={en:/Stem roots and exposure between birth chart/u,ko:/원국과 현재 운의 통근·투간/u,ja:/命式と現在の運の通根・透干/u};
   const exact={en:/Exact stem in the hidden roster/u,ko:/같은 천간에 통근/u,ja:/同じ天干に通根/u};
   const opposite={en:/Same phase, opposite polarity/u,ko:/같은 오행·다른 음양/u,ja:/同じ五行・異なる陰陽/u};
   const endpoint={en:/does not establish continuity between them/u,ko:/그 사이에 계속 유지되었다는 뜻은 아닙니다/u,ja:/その間ずっと同じ関係が続くことを示すものではありません/u};
   const noon={en:/local noon as its reference/u,ko:/현지 정오를 기준으로/u,ja:/現地の正午を基準/u};
   await p.locator('#birth-date').fill('1994-01-01');await p.locator('#birth-time').fill('04:10');await birth.locator('[name=zone]').selectOption('Asia/Seoul');
   await birth.locator('button[type=submit]').click();
   await timing.locator('.timing-settings-open').click();await timing.locator('[name=direction]').selectOption('forward');await timing.locator('#timing-observation-settings .chart-settings-apply').click();
   async function apply(date,time='12:00'){
    await timing.locator('[name=date]').fill(date);await timing.locator('[name=time]').fill(time);
    await timing.locator('button[type=submit]').click();await context.waitFor({state:'visible'});await open(context);
   }
   const daily=context.locator('[data-timing-root-level=ilun]'),pair=daily.locator('[data-physical-pair="ilun/stem/visible→month/hidden/carryover"]');
   await apply('2024-07-07');await open(daily);
   assert.equal(await pair.getAttribute('data-root-kind'),'exact-stem-root');
   assert.equal(await pair.getAttribute('data-exposure-kind'),'exact-stem-exposure');
   assert.match(await pair.innerText(),exact[lang]);
   await open(comparison);await comparison.locator('[name=comparisonDate]').fill('2024-07-08');await comparison.locator('[name=comparisonTime]').fill('');await comparison.locator('button[type=submit]').click();
   await changePanel.waitFor({state:'attached'});await open(changePanel);
   const changes=changePanel.locator('[data-timing-root-change-level=ilun]');await open(changes);
   const changed=changes.locator('[data-physical-pair-change="ilun/stem/visible→month/hidden/carryover"]');
   assert.equal(await changed.getAttribute('data-change'),'kind-changed');
   assert.equal(await changed.getAttribute('data-before-kind'),'exact-stem-root');assert.equal(await changed.getAttribute('data-after-kind'),'same-phase-root');
   const group=changes.locator('[data-timing-root-change-group="month/period-to-natal"]');
   assert.equal(await group.getAttribute('data-state'),'same-kinds-different-pairs');
   for(const locale of ['ko','ja','en']){
    await p.locator('#site-locale').selectOption(locale);await settled(p,locale);
    await open(context);await open(daily);await open(comparison);await open(changePanel);await open(changes);
    assert.match(await context.locator(':scope > summary').innerText(),title[locale]);assert.match(await pair.innerText(),exact[locale]);
    assert.match(await changed.innerText(),opposite[locale]);assert.match(await changePanel.innerText(),endpoint[locale]);assert.match(await changePanel.innerText(),noon[locale]);
    assert.equal(await changed.getAttribute('data-before-kind'),'exact-stem-root');assert.equal(await changed.getAttribute('data-after-kind'),'same-phase-root');
    assert.ok(await context.evaluate(e=>e.scrollWidth<=e.clientWidth+1));assert.ok(await changePanel.evaluate(e=>e.scrollWidth<=e.clientWidth+1));await assertLanguage(p,locale,'timing.html');
   }
   await p.locator('#birth-date').fill('1994-03-18');await p.locator('#birth-time-unknown').check();await birth.locator('.chart-settings-open').click();
   await birth.locator('#chart-settings [name=dayRule]').selectOption('late-rat');await birth.locator('#chart-settings .chart-settings-apply').click();
   await birth.locator('button[type=submit]').click();await apply('2024-07-07','');await open(daily);
   for(const position of ['year','month'])assert.equal(await daily.locator('[data-timing-root-group="'+position+'/period-to-natal"]').getAttribute('data-state'),'checked');
   for(const position of ['day','hour'])assert.equal(await daily.locator('[data-timing-root-group="'+position+'/period-to-natal"]').getAttribute('data-state'),'withheld');
   assert.match(await context.innerText(),noon.en);await assertLanguage(p,'en','timing.html');
  }finally{await ctx.close();}
 }
 console.log('Timing distinguishes physical stem roots across equal broader routes, preserves checked evidence with unresolved Day roles, and labels local-noon references in all six contexts.');

 console.log('Timing distinguishes routes completing a checked natal absence from additional or unresolved natal witnesses, exact daily changes and longer sources in all six contexts.');
 console.log('Timing distinguishes separate climate memberships, actual Daeun and two real Ilun dates with unassigned thermal evidence in all six contexts.');


 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const ctx=await browser.newContext({viewport:{width,height:900}});
  try{
   await ctx.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await ctx.newPage();p.setDefaultTimeout(12000);await p.goto(base+'/timing.html');await settled(p,lang);
   const birth=p.locator('#chart-form'),timing=p.locator('#layered-timing-form'),question=p.locator('[data-life-questions]');
   const section=question.locator('[data-integrated-career-reading]'),detail=section.locator('[data-secondary-timing-context]'),cross=detail.locator('[data-secondary-cross-level]');
   const open=async d=>{if(!await d.evaluate(e=>e.open))await d.locator(':scope > summary').click();};
   await p.locator('#birth-date').fill('1994-03-09');await p.locator('#birth-time').fill('10:10');
   await birth.locator('[name=zone]').selectOption('Asia/Seoul');await birth.locator('.chart-settings-open').click();
   const settings=birth.locator('#chart-settings');await settings.locator('[name=dayRule]').selectOption('midnight');await settings.locator('.chart-settings-apply').click();await birth.locator('button[type=submit]').click();
   await timing.locator('.timing-settings-open').click();await timing.locator('[name=direction]').selectOption('reverse');await timing.locator('#timing-observation-settings .chart-settings-apply').click();
   async function apply(date){await timing.locator('[name=date]').fill(date);await timing.locator('[name=time]').fill('12:00');await timing.locator('button[type=submit]').click();await question.locator('select').selectOption('career-transition');await open(detail);}
   const food=cross.locator('[data-secondary-cross-role=eating-god]'),wealth=cross.locator('[data-secondary-cross-role=indirect-wealth]');
   const trace=el=>el.locator('[data-secondary-cross-source]').evaluateAll(es=>es.map(e=>[e.dataset.secondaryCrossSource,e.dataset.secondaryCrossKind]));
   const headings={en:/Same exact role across observed periods/u,ko:/여러 운에서 반복되는 같은 십성/u,ja:/複数の運に現れる同じ通変星/u};
   await apply('2025-04-15');
   assert.match(await cross.innerText(),headings[lang]);
   assert.equal(await food.getAttribute('data-secondary-cross-levels'),'seun ilun');
   assert.deepEqual(await trace(food),[['seun/principal','primary'],['ilun/intermediate','secondary']]);
   assert.equal(await wealth.getAttribute('data-secondary-cross-levels'),'daeun seun wolun ilun');
   const primary=section.locator('[data-integrated-career-basis=nearTerm]'),before=await primary.innerText();
   await apply('2025-04-16');assert.equal(await food.count(),0);assert.equal(await wealth.getAttribute('data-secondary-cross-levels'),'daeun seun wolun');
   assert.equal(await primary.innerText(),before);
   const next={en:'ko',ko:'ja',ja:'en'}[lang];await p.locator('#site-locale').selectOption(next);await settled(p,next);await open(detail);
   assert.match(await cross.innerText(),headings[next]);assert.ok(await cross.evaluate(e=>e.scrollWidth<=e.clientWidth+1));await assertLanguage(p,next,'timing.html');
   // The same exact role can have two source grades but one physical contact.
   await apply('2025-02-08');
   const wRoots=wealth.locator('[data-secondary-cross-root-evidence]');await open(wRoots);
   const hour=wRoots.locator('[data-secondary-cross-root=hour]');
   const contacts=el=>el.locator('[data-secondary-cross-root-contact]').evaluateAll(es=>es.map(e=>[e.dataset.secondaryCrossRootContact,e.dataset.secondaryCrossContactLevels,e.querySelector('a')?.getAttribute('href')]));
   assert.deepEqual(await contacts(hour),[
    ['In/six-harm','wolun','natal-interactions.html#six-harm'],['In/punishment-pair','wolun','natal-interactions.html#punishment-pair'],
    ['Sin/six-harmony','ilun','natal-interactions.html#six-harmony'],['Sin/six-break','ilun','natal-interactions.html#six-break'],['Sin/punishment-pair','ilun','natal-interactions.html#punishment-pair']]);
   await apply('2025-02-14');
   const fRoots=food.locator('[data-secondary-cross-root-evidence]');await open(fRoots);
   assert.deepEqual(await contacts(fRoots.locator('[data-secondary-cross-root=day]')),[['In/half-combination','wolun ilun','natal-interactions.html#half-combination']]);
   const rootTitles={en:/Natal roots and distinct branch contacts/u,ko:/원국 통근 자리와 실제 지지 관계/u,ja:/命式の通根位置と実際の地支関係/u};
   assert.match(await fRoots.innerText(),rootTitles[next]);
   assert.ok(await cross.evaluate(e=>e.scrollWidth<=e.clientWidth+1));await assertLanguage(p,next,'timing.html');

   await apply('2025-04-15');
   const panel=p.locator('#personal-timing-comparison');await open(panel);
   await panel.locator('[name=comparisonDate]').fill('2025-04-16');await panel.locator('[name=comparisonTime]').fill('12:00');await panel.locator('button[type=submit]').click();
   await panel.locator('[data-life-question-progression] > select').selectOption('career-transition');
   const compare=panel.locator('[data-integrated-career-reading] [data-secondary-timing-context]');await open(compare);
   const eat=compare.locator('[data-secondary-cross-compare-role=eating-god]'),money=compare.locator('[data-secondary-cross-compare-role=indirect-wealth]');
   assert.equal(await eat.getAttribute('data-secondary-cross-compare-status'),'later-no-checked-cross-level');
   assert.equal(await money.getAttribute('data-secondary-cross-compare-status'),'retained-cross-level');
   assert.deepEqual(await eat.locator('[data-secondary-cross-change]').evaluateAll(es=>es.map(e=>[e.dataset.secondaryCrossSource,e.dataset.secondaryCrossChange])),[['ilun/intermediate','not-at-later-observation']]);
   assert.deepEqual(await money.locator('[data-secondary-cross-change]').evaluateAll(es=>es.map(e=>[e.dataset.secondaryCrossSource,e.dataset.secondaryCrossChange])),[['ilun/carryover','not-at-later-observation']]);
   const rootDelta=money.locator('[data-secondary-cross-root-changes]');await open(rootDelta);
   assert.deepEqual(await rootDelta.locator('[data-secondary-cross-root-change]').evaluateAll(es=>es.map(e=>[e.dataset.secondaryCrossRootChange,e.dataset.secondaryCrossRootOtherStatus])),[
    ['earlier/hour/ilun/In/six-harm','role-source-not-present'],['earlier/hour/ilun/In/punishment-pair','role-source-not-present']]);
   await p.locator('#birth-time-unknown').check();await birth.locator('button[type=submit]').click();await apply('2025-04-15');await open(wRoots);
   assert.equal(await wRoots.getAttribute('data-secondary-cross-root-evidence'),'partial');
   assert.equal(await wRoots.locator('[data-secondary-cross-root=hour]').count(),0);
   assert.deepEqual(await contacts(wRoots.locator('[data-secondary-cross-root=year]')),[['Jin/six-clash','wolun','natal-interactions.html#six-clash']]);

   await p.locator('#birth-time-unknown').check();await birth.locator('.chart-settings-open').click();await settings.locator('[name=dayRule]').selectOption('late-rat');await settings.locator('.chart-settings-apply').click();
   await birth.locator('button[type=submit]').click();await apply('2025-04-15');assert.equal(await cross.count(),0);
   await assertLanguage(p,next,'timing.html');
  }finally{await ctx.close();}
 }
 console.log('Timing distinguishes exact cross-period secondary echoes while primary interpretation is unchanged in all six contexts.');
 console.log('Timing groups exact natal root contacts across repeated secondary roles without merging distinct observed branches or guessing an unknown root in all six contexts.');

 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const ctx=await browser.newContext({viewport:{width,height:900}});
  try{
   await ctx.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await ctx.newPage();p.setDefaultTimeout(12000);await p.goto(base+'/timing.html');await settled(p,lang);
   const birth=p.locator('#chart-form'),timing=p.locator('#layered-timing-form'),question=p.locator('[data-life-questions]');
   const section=question.locator('[data-integrated-career-reading]'),detail=section.locator('[data-secondary-timing-context]');
   const open=async d=>{if(!await d.evaluate(e=>e.open))await d.locator(':scope > summary').click();};
   await p.locator('#birth-date').fill('1994-03-09');await birth.locator('[name=zone]').selectOption('Asia/Seoul');
   await birth.locator('.chart-settings-open').click();const settings=birth.locator('#chart-settings');await settings.locator('[name=dayRule]').selectOption('midnight');await settings.locator('.chart-settings-apply').click();
   async function applyBirth(time){
    const unknown=p.locator('#birth-time-unknown');
    if(time){await unknown.uncheck();await p.locator('#birth-time').fill(time);}
    else await unknown.check();
    await birth.locator('button[type=submit]').click();
   }
   await applyBirth('04:10');
   await timing.locator('.timing-settings-open').click();await timing.locator('[name=direction]').selectOption('reverse');await timing.locator('#timing-observation-settings .chart-settings-apply').click();
   async function applyDate(date){
    await timing.locator('[name=date]').fill(date);await timing.locator('[name=time]').fill('12:00');await timing.locator('button[type=submit]').click();
    await question.locator('select').selectOption('career-transition');await open(detail);
   }
   const annual=detail.locator('[data-secondary-timing-level=seun] [data-secondary-timing-stem=Gyeong]'),annualRoot=annual.locator('[data-secondary-timing-natal-root]'),other=annual.locator('[data-secondary-timing-phase-counterpart=year]');
   const daily=detail.locator('[data-secondary-timing-level=ilun] [data-secondary-timing-stem=Mu]'),hour=daily.locator('[data-secondary-timing-root-position=hour]');
   async function checkOther(){
    assert.equal(await other.getAttribute('data-secondary-timing-counterpart-stem'),'Sin');assert.equal(await other.locator('a').getAttribute('href'),'ten-gods.html#direct-officer');
   }
   await applyDate('2025-04-01');assert.equal(await annualRoot.getAttribute('data-secondary-timing-natal-root'),'no-exact-root-in-checked-chart');await checkOther();
   const primary=section.locator('[data-integrated-career-basis=background]'),before=await primary.innerText();
   await applyBirth('10:10');await applyDate('2025-04-01');
   assert.equal(await annualRoot.getAttribute('data-secondary-timing-natal-root'),'root-confirmed');await checkOther();assert.equal(await primary.innerText(),before);
   assert.equal(await annual.locator('[data-secondary-timing-root-position=hour]').getAttribute('data-secondary-timing-root-contact'),'checked-no-rule');
   await applyBirth('');await applyDate('2025-04-01');assert.equal(await annualRoot.getAttribute('data-secondary-timing-natal-root'),'root-unconfirmed');await checkOther();
   assert.equal(await annual.locator('[data-secondary-timing-root-position=hour]').count(),0);
   await applyBirth('10:10');await applyDate('2025-04-03');
   assert.equal(await hour.getAttribute('data-secondary-timing-root-observed'),'In');
   assert.deepEqual(await hour.locator('a').evaluateAll(es=>es.map(e=>e.getAttribute('href'))),['natal-interactions.html#six-harm','natal-interactions.html#punishment-pair']);
   await applyDate('2025-04-06');assert.equal(await hour.getAttribute('data-secondary-timing-root-contact'),'checked-no-rule');assert.equal(await hour.getAttribute('data-secondary-timing-root-observed'),'Sa');
   await applyDate('2025-04-03');
   const panel=p.locator('#personal-timing-comparison');await open(panel);
   await panel.locator('[name=comparisonDate]').fill('2025-04-06');await panel.locator('[name=comparisonTime]').fill('12:00');await panel.locator('button[type=submit]').click();
   await panel.locator('[data-life-question-progression] > select').selectOption('career-transition');
   const compared=panel.locator('[data-integrated-career-reading] [data-secondary-timing-context]');await open(compared);
   const change=compared.locator('[data-secondary-timing-compare-level=ilun] [data-secondary-timing-root-contact-change=hour][data-secondary-timing-root-contact-grade=carryover]');
   const previous=change.locator('[data-secondary-timing-root-endpoint=before]'),later=change.locator('[data-secondary-timing-root-endpoint=after]');
   const titles={en:/Retained natal root/u,ko:/유지된 원국 통근/u,ja:/維持された命式の通根/u};
   async function check(l){
    assert.match(await change.innerText(),titles[l]);assert.equal(await previous.getAttribute('data-secondary-timing-root-contact'),'matched');assert.equal(await later.getAttribute('data-secondary-timing-root-contact'),'checked-no-rule');
    assert.deepEqual(await previous.locator('a').evaluateAll(es=>es.map(e=>e.getAttribute('href'))),['natal-interactions.html#six-harm','natal-interactions.html#punishment-pair']);
    assert.equal(await later.locator('a').count(),0);assert.ok(await compared.evaluate(e=>e.scrollWidth<=e.clientWidth+1));await assertLanguage(p,l,'timing.html');
   }
   await check(lang);const next={en:'ko',ko:'ja',ja:'en'}[lang];await p.locator('#site-locale').selectOption(next);await settled(p,next);await open(compared);await check(next);
  }finally{await ctx.close();}
 }
 console.log('Timing distinguishes a secondary exact natal root from its opposite polarity and changes in observed contact in all six contexts.');





 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const ctx=await browser.newContext({viewport:{width,height:900}});
  try{
   await ctx.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await ctx.newPage();p.setDefaultTimeout(12000);
   await p.goto(base+'/timing.html');await settled(p,lang);
   await p.locator('#birth-date').fill('1994-03-09');
   await p.locator('#birth-time').fill('10:10');
   await p.locator('#chart-form button[type=submit]').click();
   const timing=p.locator('#layered-timing-form');
   const compare=p.locator('#personal-timing-comparison');
   const progress=compare.locator('[data-life-question-progression]');
   async function compareDates(a,b){
    await timing.locator('[name=date]').fill(a);
    await timing.locator('[name=time]').fill('12:00');
    await timing.locator('button[type=submit]').click();
    if(!await compare.evaluate(e=>e.open))await compare.locator(':scope > summary').click();
    await compare.locator('[name=comparisonDate]').fill(b);
    await compare.locator('[name=comparisonTime]').fill('12:00');
    await compare.locator('button[type=submit]').click();
    await progress.locator(':scope > select').selectOption('career-transition');
   }
   const stamps=e=>[e.dataset.endpointBasis,e.dataset.firstSlot,e.dataset.secondSlot];
   await compareDates('2025-04-03','2025-04-05');
   const month=progress.locator('[data-life-question-progression-level=wolun]');
   const changed=month.locator('[data-life-question-endpoint-factor=resources-for-transition]');
   assert.equal(await month.locator('[data-life-question-progression-slot=visible]').getAttribute('data-change'),'changed-factor');
   assert.equal(await month.locator('[data-life-question-progression-slot=principal]').getAttribute('data-change'),'appeared');
   assert.deepEqual(await changed.evaluate(stamps),['changed-role-basis','visible','principal']);
   const changedCopy={en:/appears at both observations.*Direct Wealth.*Indirect Wealth/us,ko:/항목은 두 시점 모두 확인됩니다.*정재.*편재/us,ja:/は両時点で確認できます.*正財.*偏財/us};
   assert.match(await changed.innerText(),changedCopy[lang]);
   await compareDates('2025-03-01','2025-03-08');
   const same=progress.locator('[data-life-question-progression-level=ilun] [data-life-question-endpoint-factor=transferable-output]');
   assert.deepEqual(await same.evaluate(stamps),['same-role-basis','principal','visible']);
   const sameCopy={en:/The same Eating God.*does not establish what held between the two dates/us,ko:/근거는 식신.*두 시점 사이에 계속 성립했다는 뜻은 아닙니다/us,ja:/同じ食神.*途中も続いていたことを示すものではありません/us};
   assert.match(await same.innerText(),sameCopy[lang]);
   const next={en:'ko',ko:'ja',ja:'en'}[lang];
   await p.locator('#site-locale').selectOption(next);await settled(p,next);
   assert.match(await same.innerText(),sameCopy[next]);
   assert.ok(await same.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
  }finally{await ctx.close();}
 }
 console.log("Timing distinguishes the same question factor at both dates from continuous evidence in six locale and width contexts.");

 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const ctx=await browser.newContext({viewport:{width,height:900}});
  try{
   await ctx.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await ctx.newPage();p.setDefaultTimeout(12000);
   await p.goto(base+'/timing.html');await settled(p,lang);
   await p.locator('#birth-date').fill('1994-03-09');
   await p.locator('#birth-time').fill('10:10');
   await p.locator('#chart-form button[type=submit]').click();
   const timing=p.locator('#layered-timing-form');
   const compare=p.locator('#personal-timing-comparison');
   const progress=compare.locator('[data-life-question-progression]');
   await timing.locator('[name=date]').fill('2025-03-22');
   await timing.locator('[name=time]').fill('12:00');
   await timing.locator('button[type=submit]').click();
   if(!await compare.evaluate(e=>e.open))await compare.locator(':scope > summary').click();
   async function apply(day,clock='12:00'){
    await compare.locator('[name=comparisonDate]').fill(day);
    await compare.locator('[name=comparisonTime]').fill(clock);
    await compare.locator('button[type=submit]').click();
    await progress.locator(':scope > select').selectOption('career-transition');
   }
   const daily=progress.locator('[data-life-question-progression-level=ilun] [data-life-question-progression-slot=visible]');
   const monthly=progress.locator('[data-life-question-progression-level=wolun] [data-life-question-progression-slot=visible]');
   const shift=progress.locator('[data-life-question-endpoint-period=new-requirements]');
   await apply('2025-04-05');
   await daily.waitFor({state:'visible'});await monthly.waitFor({state:'visible'});
   assert.equal(await shift.count(),1);
   assert.deepEqual(await shift.evaluate(e=>[e.dataset.scope,e.dataset.firstLevel,e.dataset.secondLevel]),['seun,wolun,ilun','ilun','wolun']);
   const copy={
    en:/Across Seun, Wolun, and Ilun.*visible stem of Ilun.*visible stem of Wolun.*Seven Killings.*does not establish what held/us,
    ko:/세운·월운·일운.*첫 시점에는 일운 천간.*둘째 시점에는 월운 천간.*편관.*계속 성립했다는 뜻은 아닙니다/us,
    ja:/年運・月運・日運.*偏官.*一つ目の時点では日運の天干.*二つ目の時点では月運の天干.*途中も続いていたことを示すものではありません/us,
   };
   assert.match(await shift.innerText(),copy[lang]);
   assert.ok(await shift.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
   const next={en:'ko',ko:'ja',ja:'en'}[lang];
   await p.locator('#site-locale').selectOption(next);await settled(p,next);
   assert.match(await shift.innerText(),copy[next]);
   await apply('2025-04-11');
   assert.equal(await shift.count(),0);
   await apply('2025-04-05','');
   assert.equal(await shift.count(),0);
  }finally{await ctx.close();}
 }
 console.log("Timing locates the same question factor across different periods at the two observations in six locale and width contexts.");

 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const ctx=await browser.newContext({viewport:{width,height:900}});
  try{
   await ctx.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await ctx.newPage();p.setDefaultTimeout(12000);
   await p.goto(base+'/wolun.html#work-role-basis');await settled(p,lang);
   const unit=p.locator('#work-role-basis');
   assert.match(await unit.locator('h2').innerText(),{en:/different periods/u,ko:/풀이의 근거가 달라집니다/u,ja:/根拠となる運は変わります/u}[lang]);
   await unit.locator('a').click();await settled(p,lang);
   assert.equal(await p.locator('#birth-date').inputValue(),'1994-03-09');
   assert.equal(await p.locator('#birth-time').inputValue(),'10:10');
   assert.match(await p.locator('#worked-timing-example a').getAttribute('href'),/wolun\.html#work-role-basis$/u);
   await p.locator('#chart-form button[type=submit]').click();
   const timing=p.locator('#layered-timing-form'),compare=p.locator('#personal-timing-comparison');
   const progress=compare.locator('[data-life-question-progression]');
   async function compareDates(a,b){
    await timing.locator('[name=date]').fill(a);await timing.locator('[name=time]').fill('12:00');
    await timing.locator('button[type=submit]').click();
    if(!await compare.evaluate(e=>e.open))await compare.locator(':scope > summary').click();
    await compare.locator('[name=comparisonDate]').fill(b);await compare.locator('[name=comparisonTime]').fill('12:00');
    await compare.locator('button[type=submit]').click();await progress.locator(':scope > select').selectOption('career-transition');
   }
   const altered=progress.locator('[data-life-question-endpoint-basis-change=new-requirements]');
   const same=progress.locator('[data-life-question-endpoint-period=new-requirements]');
   assert.equal(await timing.locator('[name=date]').inputValue(),'2025-03-23');
   assert.equal(await timing.locator('[name=time]').inputValue(),'12:00');
   await timing.locator('button[type=submit]').click();
   if(!await compare.evaluate(e=>e.open))await compare.locator(':scope > summary').click();
   assert.equal(await compare.locator('[name=comparisonDate]').inputValue(),'2025-04-05');
   assert.equal(await compare.locator('[name=comparisonTime]').inputValue(),'12:00');
   await compare.locator('button[type=submit]').click();
   await progress.locator(':scope > select').selectOption('career-transition');
   assert.equal(await same.count(),0);
   const shape=()=>altered.evaluate(e=>[e.dataset.scope,e.dataset.firstLevel,e.dataset.secondLevel,e.dataset.firstRole,e.dataset.secondRole]);
   assert.deepEqual(await shape(),['seun,wolun,ilun','ilun','wolun','direct-officer','seven-killings']);
   const copy={
    en:/at both observations with different evidence: Direct Officer Sin in the visible stem of Ilun.*Seven Killings Gyeong in the visible stem of Wolun.*does not establish what held/us,
    ko:/두 시점 모두 확인되지만 근거가 다릅니다.*일운 천간의 정관 신.*월운 천간의 편관 경.*계속 성립했다는 뜻은 아닙니다/us,
    ja:/両時点に見られますが、根拠は異なります.*日運の天干の正官 辛.*月運の天干の偏官 庚.*途中も続いていたことを示すものではありません/us,
   };
   assert.match(await altered.innerText(),copy[lang]);
   assert.ok(await altered.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
   const next={en:'ko',ko:'ja',ja:'en'}[lang];await p.locator('#site-locale').selectOption(next);await settled(p,next);
   assert.match(await altered.innerText(),copy[next]);
   await compareDates('2025-03-22','2025-04-05');
   assert.equal(await altered.count(),0);assert.equal(await same.count(),1);
  }finally{await ctx.close();}
 }
 console.log("The worked Timing lesson restores both scoped work observations and the changed role basis in six contexts.");
 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const ctx=await browser.newContext({viewport:{width,height:900}});
  try{
   await ctx.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await ctx.newPage();p.setDefaultTimeout(12000);
   await p.goto(base+'/timing.html');await settled(p,lang);
   await p.locator('#birth-date').fill('1994-03-09');await p.locator('#birth-time').fill('10:10');
   await p.locator('#chart-form button[type=submit]').click();
   const f=p.locator('#layered-timing-form'),later=p.locator('#personal-timing-comparison');
   await f.locator('[name=date]').fill('2025-03-05');await f.locator('[name=time]').fill('12:00');
   await f.locator('.timing-settings-open').click();
   await f.locator('#timing-observation-settings [name=direction]').selectOption('reverse');
   await f.locator('#timing-observation-settings .chart-settings-apply').click();
   await f.locator('button[type=submit]').click();
   if(!await later.evaluate(e=>e.open))await later.locator(':scope > summary').click();
   await later.locator('[name=comparisonDate]').fill('2025-03-15');
   await later.locator('[name=comparisonTime]').fill('12:00');
   await later.locator('button[type=submit]').click();
   await later.locator('[data-life-question-progression] > select').selectOption('career-transition');
   const movement=later.locator('[data-integrated-career-comparison]');
   await movement.locator(':scope > summary').click();
   const factor=movement.locator('[data-integrated-career-change=nearTerm][data-factor=preparation]');
   assert.equal(await factor.getAttribute('data-change'),'retained-source');
   const proof=factor.locator('[data-reading-anchor-context-change="adjustment:coordination"]');
   assert.equal(await proof.count(),1);
   const words={en:/Direct Resource.*Month Branch Myo.*Yu.*Six clash.*Mi.*Half combination/u,
    ko:/정인.*월지 묘.*유.*충.*미.*반합/u,ja:/印綬.*月支 卯.*酉.*冲.*未.*半会/u};
   const read=async l=>assert.match(await proof.innerText(),words[l]);
   await read(lang);
   const next={en:'ko',ko:'ja',ja:'en'}[lang];await p.locator('#site-locale').selectOption(next);await settled(p,next);await read(next);
  }finally{await ctx.close();}
 }
 console.log('Timing explains a different natal branch context for the same Ten God in all six contexts.');
 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const ctx=await browser.newContext({viewport:{width,height:900}});
  try{
   await ctx.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await ctx.newPage();p.setDefaultTimeout(12000);
   await p.goto(base+'/timing.html');await settled(p,lang);
   await p.locator('#birth-date').fill('1994-03-08');await p.locator('#birth-time').fill('16:10');
   await p.locator('#chart-form button[type=submit]').click();
   const f=p.locator('#layered-timing-form'),later=p.locator('#personal-timing-comparison');
   await f.locator('.timing-settings-open').click();
   await f.locator('#timing-observation-settings [name=direction]').selectOption('reverse');
   await f.locator('#timing-observation-settings .chart-settings-apply').click();
   async function inspect(a,b,question){
    await f.locator('[name=date]').fill(a);await f.locator('[name=time]').fill('12:00');
    await f.locator('button[type=submit]').click();
    if(!await later.evaluate(e=>e.open))await later.locator(':scope > summary').click();
    await later.locator('[name=comparisonDate]').fill(b);
    await later.locator('[name=comparisonTime]').fill('12:00');
    await later.locator('button[type=submit]').click();
    await later.locator('[data-life-question-progression] > select').selectOption(question);
    const movement=later.locator('[data-integrated-career-comparison]');
    if(!await movement.evaluate(e=>e.open))await movement.locator(':scope > summary').click();
    return movement;
   }
   const a=await inspect('2025-03-02','2025-03-12','career-transition');
   const row=a.locator('[data-integrated-career-change=nearTerm][data-factor=preparation]');
   assert.equal(await row.getAttribute('data-change'),'retained-source');
   const basis=row.locator('[data-reading-anchor-same-lane=rules-replaced]');
   const labels={en:/Six break.*Six harm/u,ko:/오.*파.*진.*해/u,ja:/午.*破.*辰.*害/u};
   assert.match(await basis.innerText(),labels[lang]);
   const b=await inspect('2025-03-07','2025-03-27','career-transition');
   const pair=b.locator('[data-integrated-career-change=nearTerm][data-factor=transferable-output] [data-reading-anchor-same-lane=witness-replaced]');
   const words={en:/Hae.*Half combination.*Mi.*Half combination/u,ko:/해.*반합.*미.*반합/u,ja:/亥.*半会.*未.*半会/u};
   assert.match(await pair.innerText(),words[lang]);
   const next={en:'ko',ko:'ja',ja:'en'}[lang];await p.locator('#site-locale').selectOption(next);await settled(p,next);
   assert.match(await pair.innerText(),words[next]);

   {
   await p.locator('#site-locale').selectOption(lang);await settled(p,lang);
   await p.goto(base+'/timing.html');await settled(p,lang);
   const birth=p.locator('#chart-form');
   await p.locator('#birth-date').fill('1994-03-09');await p.locator('#birth-time').fill('10:10');
   await birth.locator('.chart-settings-open').click();
   const settings=birth.locator('#chart-settings');
   await settings.locator('[name=dayRule]').selectOption('midnight');
   await settings.locator('.chart-settings-apply').click();
   await birth.locator('button[type=submit]').click();
   const form=p.locator('#layered-timing-form');
   await form.locator('[name=date]').fill('2025-04-20');await form.locator('[name=time]').fill('12:00');
   await form.locator('.timing-settings-open').click();
   await form.locator('[name=direction]').selectOption('skip');
   await form.locator('#timing-observation-settings .chart-settings-apply').click();
   await form.locator('button[type=submit]').click();
   const panel=p.locator('#personal-timing-comparison');
   const open=async d=>{if(!await d.evaluate(e=>e.open))await d.locator(':scope > summary').click();};
   await open(panel);
   await panel.locator('[name=comparisonDate]').fill('2027-02-09');await panel.locator('[name=comparisonTime]').fill('12:00');
   await panel.locator('button[type=submit]').click();
   await panel.locator('[data-life-question-progression] > select').selectOption('resource-commitment');
   const section=panel.locator('[data-integrated-question-reading=resource-commitment]');
   const changes=section.locator('[data-integrated-career-comparison]');await open(changes);
   const row=changes.locator('[data-integrated-career-change=nearTerm][data-factor=resource-allocation]');
   const changed=row.locator('[data-root-group-observation-change=route-basis-changed]');
   const group=changed.locator('xpath=self::*[@data-root-group-observation-rule="seasonal-meeting"]');
   const detail=group.locator('[data-root-group-retained-routes]').filter({has:p.locator('[data-root-group-route-change=retained][data-paths="ilun:Mi"]')});
   const labels={
    en:[/Confirmed at both observations: Ilun.*Mi/u,/Also confirmed at the later observation: Seun.*Mi/u],
    ko:[/두 관측 모두 확인: 일운.*미/u,/둘째 관측에서 추가로 확인: 세운.*미/u],
    ja:[/両方の観測で確認：日運.*未/u,/後の観測で追加で確認：年運.*未/u],
   };
   const groupedWords={en:/visible stem and principal hidden stem both give Gi Direct Wealth/u,
    ko:/천간과 지장간 본기 모두 기 정재.*같은 원국의 뿌리/u,ja:/天干と蔵干の本気はどちらも己の正財.*命式の同じ根/u};
   const check=async l=>{
    assert.equal(await group.count(),1);
    assert.equal(await group.getAttribute('data-root-group-shared-slots'),'visible,principal');
    assert.equal(await group.getAttribute('data-root-group-shared-witness'),'Gi:direct-wealth');
    assert.match(await group.locator('[data-root-group-observation-summary]').innerText(),groupedWords[l]);
    const independent=row.locator('[data-root-group-observation-rule=three-harmony][data-root-group-observation-change=appeared-in-checked-scope]');
    assert.deepEqual(await independent.evaluateAll(es=>es.map(e=>e.dataset.rootGroupObservationSlot)),['visible','principal']);

    assert.equal(await detail.count(),1,JSON.stringify(await changed.evaluateAll(es=>es.map(e=>({rule:e.dataset.rootGroupObservationRule,signs:e.dataset.rootGroupObservationSigns,slot:e.dataset.rootGroupObservationSlot,text:e.textContent.slice(0,240)})))));
    for(const [i,kind,code] of [[0,'retained','ilun:Mi'],[1,'gained','seun:Mi']]){
     const item=detail.locator('[data-root-group-route-change='+kind+']');
     assert.equal(await item.getAttribute('data-paths'),code);
     assert.match(await item.innerText(),labels[l][i]);
    }
    assert.equal(await detail.locator('[data-root-group-route-change=ended]').count(),0);
    assert.ok(await detail.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
   };
   await check(lang);
   const next={en:'ko',ko:'ja',ja:'en'}[lang];await p.locator('#site-locale').selectOption(next);await settled(p,next);
   await open(changes);await check(next);
   await panel.locator('[name=comparisonDate]').fill('2025-04-30');
   await panel.locator('button[type=submit]').click();
   await panel.locator('[data-life-question-progression] > select').selectOption('resource-commitment');
   await open(changes);
   assert.equal(await row.locator('[data-root-group-shared-slots]').count(),0);
   assert.ok(await row.locator('[data-root-group-observation-rule=seasonal-meeting][data-root-group-observation-change=ended-in-checked-scope]').count()>0);

   }
  }finally{await ctx.close();}
 }
 console.log('Timing distinguishes changed rules and changed signs within the same broad stance in all six contexts.');
 console.log('Timing distinguishes an existing branch-group route from a new alternative in all six contexts.');
 console.log('Timing synthesizes identical retained-route evidence while preserving both witnesses in all six contexts.');







 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const ctx=await browser.newContext({viewport:{width,height:900}});
  try{
   await ctx.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await ctx.newPage();p.setDefaultTimeout(12000);
   await p.goto(base+'/timing.html');await settled(p,lang);
   await p.locator('#birth-date').fill('1994-03-09');
   await p.locator('#birth-time').fill('10:10');
   await p.locator('#chart-form button[type=submit]').click();
   const timing=p.locator('#layered-timing-form');
   await timing.locator('[name=date]').fill('2025-04-03');
   await timing.locator('[name=time]').fill('12:00');
   await timing.locator('.timing-settings-open').click();
   const settings=timing.locator('#timing-observation-settings');
   await settings.locator('[name=direction]').selectOption('reverse');
   await settings.locator('.chart-settings-apply').click();
   await timing.locator('button[type=submit]').click();
   const question=p.locator('[data-life-questions]');
   await question.locator('select').selectOption('career-transition');
   const initial=question.locator('[data-integrated-career-reading]');
   assert.deepEqual(await initial.locator('[data-integrated-career-basis]').evaluateAll(xs=>xs.map(x=>x.dataset.integratedCareerBasis)),['natal','background','nearTerm']);
   assert.match(await initial.locator('h5').innerText(),{en:/A work transition/u,ko:/직업 변화/u,ja:/仕事の転機/u}[lang]);
   const natal=await initial.locator('[data-integrated-career-basis=natal]').textContent();
   const later=p.locator('#personal-timing-comparison');
   if(!await later.evaluate(e=>e.open))await later.locator(':scope > summary').click();
   await later.locator('[name=comparisonDate]').fill('2025-04-05');
   await later.locator('[name=comparisonTime]').fill('12:00');
   await later.locator('button[type=submit]').click();
   await later.locator('[data-life-question-progression] > select').selectOption('career-transition');
   const r=later.locator('[data-integrated-career-reading]');
   assert.equal(await r.locator('[data-integrated-career-basis=natal]').textContent(),natal);
   const details=r.locator('details').first();await details.locator(':scope > summary').click();
   const caution=details.locator('[data-integrated-career-factor=new-requirements] [data-integrated-career-source=wolun]');
   await caution.waitFor();
   assert.match(await caution.locator('a').first().getAttribute('href'),/^ten-gods\.html#/u);
   const root=caution.locator('[data-career-root-position=hour][data-hidden-role=intermediate]');
   assert.equal(await root.count(),1);
   const rootWords={en:/Hour branch Sa.*middle/u,ko:/시지 사.*중기/u,ja:/時支 巳.*中気/u};
   assert.match(await root.innerText(),rootWords[lang]);
   const movement=r.locator('[data-integrated-career-comparison]');await movement.locator(':scope > summary').click();
   const changed=movement.locator('[data-integrated-career-change=background][data-factor=new-requirements]');
   assert.match(await changed.getAttribute('data-change'),/^(?:changed-sources|newly-seen)$/u);
   const monthlySlot=changed.locator('[data-career-slot-change="wolun:visible:appeared"]');
   const slotWords={en:/Wolun visible stem.*not earlier/u,ko:/월운 천간.*첫 시점에는 없었고/u,ja:/月運の天干.*一つ目の時点にはなく/u};
   assert.match(await monthlySlot.innerText(),slotWords[lang]);
   const timeline=r.locator('[data-career-timeline=checked-evidence]');
   assert.equal(await timeline.count(),1);
   const lab={en:/signals pull in different directions/u,ko:/일운이 엇갈리는 때/u,ja:/日運が異なる方向/u};
   assert.match(await timeline.locator('h6').first().innerText(),lab[lang]);
   const observed=timeline.locator('[data-timeline-decision=observed]');
   assert.ok(await observed.count());
   for(const group of await timeline.locator('[data-career-timeline-direction]').all()){
    const times=await group.locator('[data-timeline-decision]').evaluateAll(items=>items.map(e=>Number(e.dataset.elapsedMs)));
    assert.equal(times.reduce((a,b)=>a+b,0),172800000);
   }
   const trace=timeline.locator('details').first();
   await trace.locator(':scope > summary').click();
   const time=trace.locator('time').first();
   assert.match(await time.getAttribute('datetime'),/^2025-04-03T03:00:00/u);
   assert.equal(await time.getAttribute('lang'),lang);
   const next={en:'ko',ko:'ja',ja:'en'}[lang];await p.locator('#site-locale').selectOption(next);await settled(p,next);
   assert.match(await changed.textContent(),{en:/period or role|later checked/u,ko:/운이나 십성이 달라짐|새로 확인됨/u,ja:/運や通変星が変化|新たに確認/u}[next]);
   assert.match(await timeline.locator('h6').first().innerText(),lab[next]);
   assert.match(await root.innerText(),rootWords[next]);
   assert.match(await monthlySlot.innerText(),slotWords[next]);
   assert.equal(await time.getAttribute('lang'),next);
   assert.ok(await r.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
   {
   await p.goto(base+'/timing.html');await settled(p,lang);
   const birth=p.locator('#chart-form');
   await p.locator('#birth-date').fill('1994-02-21');await p.locator('#birth-time').fill('10:10');
   await birth.locator('.chart-settings-open').click();
   const settings=birth.locator('#chart-settings');
   await settings.locator('[name=dayRule]').selectOption('midnight');
   await settings.locator('.chart-settings-apply').click();
   await birth.locator('button[type=submit]').click();
   const form=p.locator('#layered-timing-form');
   await form.locator('[name=date]').fill('2025-06-05');await form.locator('[name=time]').fill('12:00');
   await form.locator('.timing-settings-open').click();
   await form.locator('[name=direction]').selectOption('reverse');
   await form.locator('#timing-observation-settings .chart-settings-apply').click();
   await form.locator('button[type=submit]').click();
   const panel=p.locator('#personal-timing-comparison');
   const open=async d=>{if(!await d.evaluate(e=>e.open))await d.locator(':scope > summary').click();};
   await open(panel);
   await panel.locator('[name=comparisonDate]').fill('2025-06-07');await panel.locator('[name=comparisonTime]').fill('12:00');
   await panel.locator('button[type=submit]').click();
   await panel.locator('[data-life-question-progression] > select').selectOption('career-transition');
   const section=panel.locator('[data-integrated-question-reading=career-transition]');
   const timeline=section.locator('[data-career-timeline=checked-evidence]');
   const detail=timeline.locator('[data-reading-role-recurrence]');await open(detail);
   const factor=detail.locator('[data-role-recurrence-factor=preparation]');
   const cuts=factor.locator('[data-recurring-daily-root-cutover]');
   const acquisition=cuts.first().locator('[data-recurring-monthly-acquisition]');
   const earlier={en:/monthly period changed from Sin Sa to Im O/u,ko:/월운이 신사에서 임오로 바뀌면서/u,ja:/月運が辛巳から壬午に切り替わり/u};
   const words={
    en:[/supports the same group on both sides.*joins as an alternative/u,/supports the same group on both sides.*no longer an alternative/u],
    ko:[/시각 전후로 월운.*같은 조합.*다른 근거로 추가/u,/시각 전후로 월운.*같은 조합.*더 이상/u],
    ja:[/切り替わりの前後とも、月運.*同じ組.*成立経路として加わり/u,/切り替わりの前後とも、月運.*同じ組.*成立経路から外れ/u],
   };
   const check=async l=>{
    assert.deepEqual(await cuts.evaluateAll(es=>es.map(e=>[
     e.dataset.recurringDailyRootCutover,e.dataset.role,e.dataset.anchors,e.dataset.retained,e.querySelector('time').dateTime,
    ])),[
     ['daily-alternative-entered','indirect-resource','month:In,day:In','wolun:O','2025-06-05T15:00:00.000Z'],
     ['daily-alternative-ended','direct-resource','year:Sul','wolun:O','2025-06-06T15:00:00.000Z'],
    ]);
    for(const [i,w] of words[l].entries())assert.match(await cuts.nth(i).innerText(),w);
    assert.equal(await acquisition.getAttribute('data-before'),'Sin Sa');
    assert.equal(await acquisition.getAttribute('data-after'),'Im O');
    assert.equal(await acquisition.locator('time').getAttribute('datetime'),'2025-06-05T09:56:40.819Z');
    assert.equal(await cuts.last().locator('[data-recurring-monthly-acquisition]').count(),0);
    assert.match(await acquisition.innerText(),earlier[l]);
    assert.ok(await factor.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
   };
   await check(lang);
   const next={en:'ko',ko:'ja',ja:'en'}[lang];await p.locator('#site-locale').selectOption(next);await settled(p,next);
   await open(detail);await check(next);
   }

   await p.goto(base+'/timing.html');await settled(p,lang);
   await p.locator('#site-locale').selectOption(next);await settled(p,next);
   const controls=p.locator('#chart-form');
   await controls.locator('#birth-date').fill('1994-03-09');
   await controls.locator('#birth-time').fill('');
   await controls.locator('.chart-settings-open').click();
   const bSettings=controls.locator('#chart-settings');
   await bSettings.locator('[name=dayRule]').selectOption('late-rat');
   await bSettings.locator('.chart-settings-apply').click();
   await controls.locator('button[type=submit]').click();
   const untimed=p.locator('#layered-timing-form');
   await untimed.locator('[name=date]').fill('2025-04-03');
   await untimed.locator('[name=time]').fill('12:00');
   await untimed.locator('button[type=submit]').click();
   const pair=p.locator('#personal-timing-comparison');
   if(!await pair.evaluate(e=>e.open))await pair.locator(':scope > summary').click();
   await pair.locator('[name=comparisonDate]').fill('2025-04-05');
   await pair.locator('[name=comparisonTime]').fill('12:00');
   await pair.locator('button[type=submit]').click();
   await pair.locator('[data-life-question-progression] > select').selectOption('career-transition');
   const cases=pair.locator('[data-career-birth-cases=conditional]');
   await cases.locator(':scope > summary').click();
   const actualCases=Number(await cases.getAttribute('data-birth-case-count'));
   assert.ok(actualCases>1);
   const proofWords={en:/same birth chart on both dates.*not probabilities/u,
    ko:/두 날짜에 똑같이.*확률이 아닙니다/u,ja:/二つの日付に同じように.*確率ではありません/u};
   assert.match(await cases.innerText(),proofWords[next]);
   const roots=cases.locator('[data-career-case-factor=new-requirements][data-career-case-scope=background] [data-career-case-root-stage=secondOnly]');
   assert.equal(await roots.getAttribute('data-case-count'),'3');
   await p.locator('#site-locale').selectOption(lang);await settled(p,lang);
   assert.match(await cases.innerText(),proofWords[lang]);
   assert.equal(await cases.getAttribute('data-birth-case-count'),String(actualCases));

   await untimed.locator('[name=date]').fill('2025-01-04');
   await untimed.locator('button[type=submit]').click();
   const resourcePair=p.locator('#personal-timing-comparison');
   if(!await resourcePair.evaluate(e=>e.open))await resourcePair.locator(':scope > summary').click();
   await resourcePair.locator('[name=comparisonDate]').fill('2025-01-07');
   await resourcePair.locator('[name=comparisonTime]').fill('12:00');
   await resourcePair.locator('button[type=submit]').click();
   await resourcePair.locator('[data-life-question-progression] > select').selectOption('resource-commitment');
   const resourceCases=resourcePair.locator('[data-integrated-question-reading=resource-commitment] [data-career-birth-cases=conditional]');
   assert.equal(await resourceCases.getAttribute('data-birth-case-count'),'13');
   await resourceCases.locator(':scope > summary').click();
   const monthlyAlternatives=resourceCases.locator('[data-career-case-factor=resource-allocation][data-career-case-scope=background]');
   await monthlyAlternatives.locator('details > summary').click();
   const birthCaseMonthlySlot=monthlyAlternatives.locator('[data-birth-case-slot="wolun:principal"]');
   assert.equal(await birthCaseMonthlySlot.locator('[data-birth-case-variant-count="12"] a[href="natal-interactions.html#six-harm"]').count(),1);
   assert.equal(await birthCaseMonthlySlot.locator('[data-birth-case-variant-count="1"] a[href="natal-interactions.html#six-clash"]').count(),1);

   await controls.locator('#birth-date').fill('1994-03-08');
   await controls.locator('button[type=submit]').click();
   const openAnchor=async e=>{if(!await e.evaluate(e=>e.open))await e.locator(':scope > summary').click();};
   async function apply(a,b,factor){
    await untimed.locator('[name=date]').fill(a);await untimed.locator('[name=time]').fill('12:00');
    await untimed.locator('button[type=submit]').click();await openAnchor(pair);
    await pair.locator('[name=comparisonDate]').fill(b);await pair.locator('[name=comparisonTime]').fill('12:00');
    await pair.locator('button[type=submit]').click();
    await pair.locator('[data-life-question-progression] > select').selectOption('career-transition');
    const cases=pair.locator('[data-career-birth-cases=conditional]');
    assert.equal(await cases.getAttribute('data-birth-case-count'),'13');
    await openAnchor(cases);
    const group=cases.locator('[data-career-case-scope=nearTerm][data-career-case-factor='+factor+']');
    await openAnchor(group.locator('details'));
    return group.locator('[data-birth-case-slot="ilun:visible"]');
   }
   const anchorSlot=await apply('2025-03-02','2025-03-12','preparation');
   const counts=async (slot,change)=>{
    const line=slot.locator('[data-birth-case-anchor-context]');
    assert.equal(await line.locator('[data-anchor-case-state='+change+']').getAttribute('data-case-count'),'12');
    assert.equal(await line.locator('[data-anchor-case-state=role-not-retained]').getAttribute('data-case-count'),'1');
    assert.equal(await line.locator('[data-anchor-case-state=unconfirmed]').count(),0);
   };
   await counts(anchorSlot,'rules-changed');
   const labels={en:/Direct Resource/u,ko:/정인/u,ja:/印綬/u};
   const anchorRole=anchorSlot.locator('[data-birth-case-variant-count="12"] a[href="ten-gods.html#direct-resource"]').first();
   assert.match(await anchorRole.innerText(),labels[lang]);
   const laterAnchorSlot=await apply('2025-03-07','2025-03-27','transferable-output');
   await counts(laterAnchorSlot,'witness-changed');
   await p.locator('#site-locale').selectOption(next);await settled(p,next);
   await counts(laterAnchorSlot,'witness-changed');
   await p.locator('#site-locale').selectOption(lang);await settled(p,lang);


   await p.goto(base+'/timing.html');await settled(p,lang);
   await p.locator('#birth-date').fill('1994-03-09');await p.locator('#birth-time').fill('10:10');
   await p.locator('#chart-form button[type=submit]').click();
   const newObservation=p.locator('#layered-timing-form');
   await newObservation.locator('[name=date]').fill('2025-04-05');
   await newObservation.locator('[name=time]').fill('12:00');
   await newObservation.locator('button[type=submit]').click();
   const initialLenses=p.locator('[data-life-questions]');
   for(const [id,anchor,factor,branch] of [
    ['resource-commitment','day','fixed-obligations',null],
    ['family-boundaries','year','expectations','six-clash'],
   ]){
    await initialLenses.locator('select').selectOption(id);
    const lens=initialLenses.locator('[data-integrated-question-reading="'+id+'"]');
    assert.equal(await lens.locator('[data-reading-question-anchor="'+anchor+'"]').count(),1);
    const details=lens.locator('details').first();await details.locator(':scope > summary').click();
    const monthly=details.locator('[data-integrated-career-factor="'+factor+'"] [data-integrated-career-source=wolun]');
    assert.equal(await monthly.locator('a[href="ten-gods.html#seven-killings"]').count(),1);
    if(branch)assert.ok(await monthly.locator('a[href="natal-interactions.html#'+branch+'"]').count());
    else assert.equal(await monthly.locator('[data-reading-branch-evidence=checked-no-match]').count(),1);
   }
  }finally{await ctx.close();}
 }
 console.log('Integrated work reading retains the natal basis, traces a monthly caution change and switches languages.');
 console.log('Timing keeps a verified root route through daily-alternative cutovers in all six contexts.');
 console.log('Timing shows an observed monthly route acquisition before its daily alternative in all six contexts.');
 console.log('Timing separates conditional retained anchor changes from checked alternatives in all six contexts.');


 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const ctx=await browser.newContext({viewport:{width,height:900}});
  try{
   await ctx.addInitScript(x=>localStorage.setItem('jeong.site.locale',x),lang);
   const p=await ctx.newPage();await p.goto(base+'/timing.html');await settled(p,lang);
   await p.locator('#birth-date').fill('1994-03-18');await p.locator('#birth-time').fill('10:10');
   await p.locator('#chart-form button[type=submit]').click();
   const f=p.locator('#layered-timing-form');
   await f.locator('[name=date]').fill('2024-11-01');await f.locator('[name=observationZone]').selectOption('America/New_York');
   await f.locator('button[type=submit]').click();
   const panel=p.locator('#personal-timing-comparison');await panel.locator(':scope > summary').click();
   const d=panel.locator('[name=comparisonDate]'),t=panel.locator('[name=comparisonTime]'),
    fold=panel.locator('[name=comparisonFold]'),submit=panel.locator('button[type=submit]');
   assert.equal(await fold.isVisible(),false);
   assert.equal(await submit.innerText(),{en:'Compare dates',ko:'비교하기',ja:'比較する'}[lang]);
   assert.equal(await submit.getAttribute('lang'),lang);
   const hint=panel.locator('#timing-comparison-clock-hint');
   assert.equal(await t.getAttribute('aria-describedby'),await hint.getAttribute('id'));
   assert.equal(await hint.getAttribute('lang'),lang);
   const controlGeometry=()=>panel.locator('form').evaluate(form=>{
    const rect=key=>form.querySelector('[data-comparison-field='+key+']').getBoundingClientRect();
    const a=rect('date'),b=rect('time'),button=form.querySelector('button').getBoundingClientRect(),fold=rect('fold');
    return {overflow:form.scrollWidth-form.clientWidth,dateWidth:a.width,timeWidth:b.width,
     sameRow:a.top===b.top,buttonHeight:button.height,foldBeforeAction:fold.top<=button.top};
   });
   const initial=await controlGeometry();
   assert.ok(initial.overflow<=1);
   assert.equal(initial.sameRow,width>=520);
   assert.ok(initial.buttonHeight>=44&&initial.buttonHeight<=54);
   const anchor=panel.locator('[data-timing-comparison-clock=first]');
   assert.equal(await anchor.getAttribute('lang'),lang);
   assert.match(await anchor.innerText(),/2024-11-01 12:00 \(UTC-04:00\) · America\/New_York/u);
   await d.fill('2024-11-03');await t.fill('01:30');
   assert.ok(await fold.isVisible());
   const repeated=await controlGeometry();
   assert.deepEqual([repeated.dateWidth,repeated.timeWidth],[initial.dateWidth,initial.timeWidth]);
   assert.ok(repeated.overflow<=1&&repeated.foldBeforeAction);
   await fold.selectOption('later');await submit.click();
   const result=panel.locator('[data-later-observation-utc]');
   assert.equal(await result.getAttribute('data-later-observation-utc'),'2024-11-03T06:30:00.000Z');
   const receipt=result.locator('[data-timing-comparison-clock=applied]');
   assert.equal(await receipt.getAttribute('lang'),lang);
   assert.match(await receipt.innerText(),/2024-11-03 01:30 \(UTC-05:00\)/u);
   const first=await result.innerText();
   await d.fill('2024-11-01');await t.fill('11:59');await submit.click();
   assert.equal(await p.evaluate(()=>document.activeElement.name),'comparisonTime');
   assert.equal(await result.innerText(),first);
   await d.fill('2025-11-02');await t.fill('01:30');assert.equal(await fold.inputValue(),'');
   assert.equal(await result.innerText(),first);
   assert.match(await panel.getByRole('status').innerText(),{en:/previous comparison/u,ko:/이전 비교 결과/u,ja:/前回の比較結果/u}[lang]);
   await submit.click();assert.equal(await p.evaluate(()=>document.activeElement.name),'comparisonFold');
   const offsets=panel.locator('.repeated-clock-offsets');
   assert.equal(await offsets.getAttribute('lang'),lang);
   assert.match(await offsets.innerText(),/UTC−04:00.*UTC−05:00/u);
   assert.ok((await fold.getAttribute('aria-describedby')).includes(await offsets.getAttribute('id')));
   assert.equal(await result.getAttribute('data-later-observation-utc'),'2024-11-03T06:30:00.000Z');
   await fold.selectOption('earlier');await submit.click();
   assert.equal(await result.getAttribute('data-later-observation-utc'),'2025-11-02T05:30:00.000Z');
   assert.match(await receipt.innerText(),/2025-11-02 01:30 \(UTC-04:00\)/u);
   await t.fill('02:35');assert.equal(await fold.inputValue(),'');assert.equal(await fold.isVisible(),false);
  }finally{await ctx.close();}
 }
 console.log('Timing later date: repeated time must be chosen anew, offsets show, and prior result stays until valid comparison.');

 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const ctx=await browser.newContext({viewport:{width,height:900}});
  try{
   await ctx.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await ctx.newPage();p.setDefaultTimeout(12000);
   await p.goto(base+'/timing.html');await settled(p,lang);
   const birth=p.locator('#chart-form');
   await birth.locator('#birth-date').fill('1994-03-18');
   await birth.locator('#birth-time').fill('10:10');
   await birth.locator('.chart-settings-open').click();
   const birthSettings=birth.locator('#chart-settings');
   await birthSettings.locator('[name=dayRule]').selectOption('midnight');
   await birthSettings.locator('.chart-settings-apply').click();
   await birth.locator('button[type=submit]').click();
   const f=p.locator('#layered-timing-form'), firstSubmit=f.locator('button[type=submit]');
   await f.locator('[name=date]').fill('2010-11-07');
   await f.locator('[name=time]').fill('00:00');
   await f.locator('[name=observationZone]').selectOption('America/St_Johns');
   await firstSubmit.click();
   const settings=f.locator('#timing-observation-settings');await settings.waitFor({state:'visible'});
   await settings.locator('[name=fold]').selectOption('earlier');
   await settings.locator('.chart-settings-apply').click();
   const panel=p.locator('#personal-timing-comparison');await panel.locator(':scope > summary').click();
   const start=panel.locator('[data-timing-comparison-clock=first]');
   assert.match(await start.innerText(),/2010-11-07 00:00 \(UTC-02:30\)/u);
   const boundary=p.locator('#timing-boundary-timeline');
   await boundary.locator(':scope > summary').click();
   const nextDay=boundary.locator('[data-timing-boundary-side=next] [data-timeline-levels~=ilun]');
   assert.equal(await nextDay.locator('time').getAttribute('datetime'),'2010-11-07T02:31:00.000Z');
   await nextDay.locator(':scope > summary').click();
   const clockChange=nextDay.locator('[data-timing-clock-change=back]');
   const boundaryNames={en:/Clock moved back/u,ko:/시계를 뒤로 돌림/u,ja:/時計を戻した/u};
   assert.match(await clockChange.innerText(),boundaryNames[lang]);
   const date=panel.locator('[name=comparisonDate]'),time=panel.locator('[name=comparisonTime]'),
    fold=panel.locator('[name=comparisonFold]'),submit=panel.locator('button[type=submit]');
   await date.fill('2010-11-06');await time.fill('23:35');
   assert.ok(await date.evaluate(e=>e.validity.valid));
   await fold.selectOption('earlier');await submit.click();
   assert.equal(await p.evaluate(()=>document.activeElement.name),'comparisonFold');
   const result=panel.locator('[data-later-observation-utc]');
   assert.equal(await result.count(),0);
   await fold.selectOption('later');await submit.click();
   assert.equal(await result.getAttribute('data-later-observation-utc'),'2010-11-07T03:05:00.000Z');
   assert.match(await result.locator('[data-timing-comparison-clock=applied]').innerText(),/2010-11-06 23:35 \(UTC-03:30\)/u);
   const note=result.locator('[data-timing-rollback-order]');
   const labels={en:/earlier local date.*later in elapsed time/u,ko:/날짜 표기가 앞서지만 실제로는 더 나중/u,ja:/日付は前日.*実際の時刻は後/u};
   assert.match(await note.innerText(),labels[lang]);
   const ilun=result.locator('[data-ilun-between-status=checked]');
   if(!await ilun.evaluate(e=>e.open))await ilun.locator(':scope > summary').click();
   const change=ilun.locator('[data-ilun-between-cutover=clock-change]');
   assert.equal(await change.locator('time').getAttribute('datetime'),'2010-11-07T02:31:00.000Z');
   const names={en:/Local clock rolls back/u,ko:/시계를 뒤로 돌림/u,ja:/時計を戻した/u};
   assert.match(await change.innerText(),names[lang]);
   const next={en:'ko',ko:'ja',ja:'en'}[lang];
   await p.locator('#site-locale').selectOption(next);await settled(p,next);
   assert.match(await note.innerText(),labels[next]);
   assert.match(await change.innerText(),names[next]);
   assert.match(await clockChange.innerText(),boundaryNames[next]);
  }finally{await ctx.close();}
 }
 console.log('Timing permits a later UTC instant on the previous local date after clock rollback in six language and width contexts.');
 console.log('Timing shows the witnessed adjacent Ilun rollback in all six language and width contexts.');

 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const ctx=await browser.newContext({viewport:{width,height:900}});
  try{
   await ctx.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await ctx.newPage();p.setDefaultTimeout(12000);
   await p.goto(base+'/timing.html');await settled(p,lang);
   const birth=p.locator('#chart-form');
   await birth.locator('#birth-date').fill('1994-03-18');await birth.locator('#birth-time').fill('10:10');
   await birth.locator('.chart-settings-open').click();
   const settings=birth.locator('#chart-settings');
   await settings.locator('[name=dayRule]').selectOption('late-rat');
   await settings.locator('.chart-settings-apply').click();
   await birth.locator('button[type=submit]').click();
   const form=p.locator('#layered-timing-form');
   await form.locator('[name=date]').fill('2018-02-17');await form.locator('[name=time]').fill('12:00');
   await form.locator('[name=observationZone]').selectOption('America/Sao_Paulo');
   await form.locator('button[type=submit]').click();
   const receipt=p.locator('[data-ilun-repeated-cutoff]');
   await receipt.evaluate(e=>{for(let x=e;x;x=x.parentElement)if(x.tagName==='DETAILS')x.open=true;});
   assert.deepEqual(await receipt.locator('[data-ilun-repeated-cutoff-changed]').evaluateAll(rows=>rows.map(e=>[
    e.querySelector('time').dateTime,e.dataset.ilunRepeatedCutoffChanged,
   ])),[['2018-02-18T01:00:00.000Z','true'],['2018-02-18T02:00:00.000Z','false']]);
   const note={en:/appeared twice.*changed only once/u,ko:/두 번 나타났지만.*한 번만 바뀌었습니다/u,ja:/二度ありましたが.*一度だけ/u};
   assert.match(await receipt.innerText(),note[lang]);
   const timeline=p.locator('#timing-boundary-timeline [data-timing-boundary-side=next] [data-timeline-levels~=ilun]');
   assert.equal(await timeline.locator('time').getAttribute('datetime'),'2018-02-18T01:00:00.000Z');
   const next={en:'ko',ko:'ja',ja:'en'}[lang];await p.locator('#site-locale').selectOption(next);await settled(p,next);
   assert.match(await receipt.innerText(),note[next]);
   assert.ok(await receipt.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
  }finally{await ctx.close();}
 }
 console.log('Timing distinguishes a repeated cutoff whose day pillar changes only once in all six contexts.');

 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const ctx=await browser.newContext({viewport:{width,height:900}});
  try{
   await ctx.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await ctx.newPage();p.setDefaultTimeout(12000);
   await p.goto(base+'/calculator.html');await settled(p,lang);
   const birth=p.locator('#chart-form');
   await birth.locator('#birth-date').fill('2018-02-17');await birth.locator('#birth-time').fill('');
   await birth.locator('[name=zone]').selectOption('America/Sao_Paulo');
   await birth.locator('[name=dayRule]').selectOption('late-rat');
   await birth.locator('button[type=submit]').click();
   const trace=p.locator('[data-unknown-clock-trace]');
   await trace.evaluate(e=>{for(let x=e.parentElement;x;x=x.parentElement)if(x.tagName==='DETAILS')x.open=true;});
   await trace.locator(':scope > summary').click();
   const changes=trace.locator('[data-unknown-clock-transition=late-rat]');
   assert.deepEqual(await changes.locator('time').evaluateAll(rows=>rows.map(e=>e.dateTime)),['2018-02-18T01:00:00.000Z']);
   const words={en:/Day Pillar changes/u,ko:/일주가 바뀌는 시각/u,ja:/日柱が切り替わる時刻/u};
   assert.match(await changes.innerText(),words[lang]);
   assert.equal(await birth.locator('#birth-time').inputValue(),'');
   const next={en:'ko',ko:'ja',ja:'en'}[lang];await p.locator('#site-locale').selectOption(next);await settled(p,next);
   assert.match(await changes.innerText(),words[next]);
   assert.ok(await trace.evaluate(e=>e.open&&e.scrollWidth<=e.clientWidth+1));
  }finally{await ctx.close();}
 }
 console.log('Manseoryeok keeps an unknown birth hour and shows only the actual repeated-cutoff Day change in all six contexts.');

 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const c=await browser.newContext({viewport:{width,height:850}});
  try{
   await c.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await c.newPage();await p.goto(base+'/calculator.html');await settled(p,lang);
   const birth=p.locator('#chart-form');
   await birth.locator('#birth-date').fill('1945-09-11');await birth.locator('#birth-time').fill('');
   await birth.locator('[name=zone]').selectOption('Asia/Singapore');
   await birth.locator('[name=dayRule]').selectOption('late-rat');
   await birth.locator('button[type=submit]').click();
   const trace=p.locator('[data-unknown-clock-trace]');
   await trace.evaluate(e=>{for(let x=e.parentElement;x;x=x.parentElement)if(x.tagName==='DETAILS')x.open=true;});
   await trace.locator(':scope > summary').click();
   const rows=trace.locator('[data-unknown-clock-transition]');
   assert.deepEqual(await rows.evaluateAll(es=>es.map(e=>[e.dataset.unknownClockTransition,e.querySelector('time').dateTime])),[
    ['late-rat','1945-09-11T14:00:00.000Z'],['clock-change','1945-09-11T15:00:00.000Z'],['late-rat','1945-09-11T15:30:00.000Z'],
   ]);
   const middle=rows.nth(1),words={en:/Clock moved back.*Day Pillar changes/u,ko:/시계를 뒤로 돌림.*일주가 바뀌는 시각/u,ja:/時計を戻した.*日柱が切り替わる時刻/u};
   assert.match(await middle.innerText(),words[lang]);
   const shown=await rows.locator('time').allTextContents();
   assert.match(shown[0],/GMT\+9/u);
   assert.match(shown[1],/GMT\+7:30/u);
   assert.match(shown[2],/GMT\+7:30/u);
   assert.match(shown[1],lang==='ko'?/22시 30분/u:lang==='ja'?/22時30分/u:/22:30/u);
   assert.equal(await birth.locator('#birth-time').inputValue(),'');
   const next={en:'ko',ko:'ja',ja:'en'}[lang];await p.locator('#site-locale').selectOption(next);await settled(p,next);
   assert.match(await middle.innerText(),words[next]);assert.ok(await trace.evaluate(e=>e.open&&e.scrollWidth<=e.clientWidth+1));
   await birth.locator('[name=dayRule]').selectOption('midnight');await birth.locator('button[type=submit]').click();
   assert.equal(await trace.count(),0);assert.equal(await birth.locator('#birth-time').inputValue(),'');
   await assertLanguage(p,next,'calculator.html');
  }finally{await c.close();}
 }
 console.log('Manseoryeok shows the actual same-date rollback between two Late Rat transitions in all six contexts.');

 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const c=await browser.newContext({viewport:{width,height:850}});
  try{
   await c.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await c.newPage();await p.goto(base+'/calculator.html');await settled(p,lang);
   const birth=p.locator('#chart-form'),leap=birth.locator('#birth-lunar-leap');
   await birth.locator('[name=zone]').selectOption('Asia/Seoul');
   await birth.locator('[name=dayRule]').selectOption('midnight');
   await birth.locator('#birth-calendar').selectOption('korean-lunar');
   await birth.locator('#birth-time').fill('12:00');
   const dates=p.locator('.birth-date-pair dd');
   const stem=p.locator('.natal-basics-table td[data-field=stem][data-position=day] a');
   const branch=p.locator('.natal-basics-table td[data-field=branch][data-position=day] a').first();
   const lookup=async(date,leapOn,expected)=>{
    await birth.locator('#birth-date').fill(date);
    await leap.setChecked(leapOn);
    await birth.locator('button[type=submit]').click();
    assert.equal(await dates.first().innerText(),expected);
   };
   await lookup('2028-01-01',false,'2028-01-27');
   assert.equal(await stem.getAttribute('href'),'stems.html#stem-sin');
   assert.equal(await branch.getAttribute('href'),'branches.html#branch-hae');
   await lookup('2028-05-01',false,'2028-05-24');
   await lookup('2028-05-01',true,'2028-06-23');
   const next={en:'ko',ko:'ja',ja:'en'}[lang];await p.locator('#site-locale').selectOption(next);await settled(p,next);
   await lookup('2028-01-01',false,'2028-01-27');
   assert.equal(await stem.getAttribute('href'),'stems.html#stem-sin');
   assert.equal(await branch.getAttribute('href'),'branches.html#branch-hae');
   assert.equal(await leap.isChecked(),false);
   await assertLanguage(p,next,'calculator.html');
  }finally{await c.close();}
 }
 console.log('Manseoryeok preserves Korean lunar year and leap month conversions through repeated lookups in all six contexts.');
 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const c=await browser.newContext({viewport:{width,height:850}});
  try{
   await c.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await c.newPage();await p.goto(base+'/calculator.html');await settled(p,lang);
   const birth=p.locator('#chart-form'),leap=birth.locator('#birth-lunar-leap');
   await birth.locator('[name=zone]').selectOption('Asia/Seoul');
   await birth.locator('[name=dayRule]').selectOption('midnight');
   await birth.locator('#birth-calendar').selectOption('korean-lunar');
   await birth.locator('#birth-time').fill('12:00');
   const dates=p.locator('.birth-date-pair dd');
   const stem=p.locator('.natal-basics-table td[data-field=stem][data-position=day] a');
   const branch=p.locator('.natal-basics-table td[data-field=branch][data-position=day] a').first();
   const lookup=async(date,leapOn,expected)=>{
    await birth.locator('#birth-date').fill(date);
    await leap.setChecked(leapOn);
    await birth.locator('button[type=submit]').click();
    assert.equal(await dates.first().innerText(),expected);
   };
   await lookup('2017-02-01',false,'2017-02-26');
   assert.equal(await stem.getAttribute('href'),'stems.html#stem-gap');
   assert.equal(await branch.getAttribute('href'),'branches.html#branch-sin');
   const hour=p.locator('.natal-basics-table td[data-field=stem][data-position=hour] a');
   assert.equal(await hour.getAttribute('href'),'stems.html#stem-gyeong');
   await lookup('2017-02-29',false,'2017-03-26');
   await lookup('2017-02-30',false,'2017-03-27');
   await lookup('2017-03-01',false,'2017-03-28');
   await lookup('2017-01-29',false,'2017-02-25');
   await birth.locator('#birth-date').fill('2017-01-30');
   await birth.locator('button[type=submit]').click();
   const alert=p.locator('#calc-status [role=alert]');await alert.waitFor({state:'visible'});
   assert.equal(await alert.innerText(),{en:'That day does not exist in the selected lunar month. Check the date and leap-month setting.',ko:'선택한 음력 월에는 해당 날짜가 없습니다. 생년월일과 윤달 여부를 확인해 주세요.',ja:'選択した旧暦の月にその日はありません。生年月日と閏月の設定を確認してください。'}[lang]);
   await birth.locator('#birth-calendar').selectOption('gregorian');
   await birth.locator('#birth-date').fill('2017-02-26');
   await birth.locator('button[type=submit]').click();
   assert.equal(await dates.first().innerText(),'2017-02-26');
   assert.equal(await dates.nth(1).innerText(),'2017-02-01');
   assert.equal(await stem.getAttribute('href'),'stems.html#stem-gap');
   await assertLanguage(p,lang,'calculator.html');
  }finally{await c.close();}
 }
 console.log('Manseoryeok uses the Korean almanac for the complete 2017 lunar second month in all six contexts.');


 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const ctx=await browser.newContext({viewport:{width,height:900}});
  try{
   await ctx.addInitScript(locale=>localStorage.setItem('jeong.site.locale',locale),lang);
   const p=await ctx.newPage();await p.goto(base+'/date-selection.html?example=date-selection-day-window-shares');await settled(p,lang);
   await p.locator('#chart-form button[type=submit]').click();
   const f=p.locator('#date-review-form'),submit=f.locator('button[type=submit]');
   await submit.click();
   const result=p.locator('#date-review-results'),prior=await result.innerText();
   assert.ok(prior);
   const trigger=f.locator('.date-review-settings-open'),dialog=f.locator('#date-review-settings');
   const end=dialog.locator('[name=windowEnd]'),minimum=dialog.locator('[name=minimumMinutes]'),apply=dialog.locator('.chart-settings-apply');
   assert.equal(await minimum.isVisible(),false);
   const originalEnd=await end.inputValue(),originalMin=await minimum.inputValue();
   await trigger.click();
   const details=dialog.locator('#date-time-options');
   if(!await details.evaluate(e=>e.open))await details.locator('summary').first().click();
   const box=await dialog.boundingBox();assert.ok(box.x>=0&&box.x+box.width<=width);
   if(process.env.JEONG_DATE_SETTINGS_PROOF&&lang==='ko')await p.screenshot({path:process.env.JEONG_DATE_SETTINGS_PROOF+'-'+width+'.png'});
   await dialog.locator('[name=endDayOffset]').selectOption('0');
   await end.fill('');await minimum.fill('30');assert.equal(await result.innerText(),prior);
   await minimum.press('Enter');assert.ok(await dialog.isVisible());
   const error=dialog.locator('[role=alert]');assert.equal(await error.getAttribute('lang'),lang);
   assert.equal(await result.innerText(),prior);
   await p.keyboard.press('Escape');await dialog.waitFor({state:'hidden'});
   assert.equal(await end.inputValue(),originalEnd);assert.equal(await minimum.inputValue(),originalMin);
   assert.equal(await trigger.evaluate(e=>document.activeElement===e),true);
   assert.equal(await result.innerText(),prior);
   await trigger.click();await f.locator('[name=windowEnd]').fill('02:30');await minimum.fill('45');
   await minimum.press('Enter');await dialog.waitFor({state:'hidden'});assert.notEqual(await result.innerText(),prior);
  }finally{await ctx.close();}
 }
 console.log('Date selection: verified invalid duration, Escape draft restore and valid Enter-to-Apply in three languages.');

 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const ctx=await browser.newContext({viewport:{width,height:900}});
  try{
   await ctx.addInitScript(x=>localStorage.setItem('jeong.site.locale',x),lang);
   const p=await ctx.newPage();await p.goto(base+'/date-selection.html?example=date-selection-repeated-both');await settled(p,lang);
   const f=p.locator('#date-review-form'),t=f.locator('[name=time]'),submit=f.locator('button[type=submit]');
   const settings=f.locator('.date-review-settings-open'),dialog=f.locator('#date-review-settings');
   const fold=dialog.locator('[name=fold]'),endFold=dialog.locator('[name=endFold]');
   const apply=dialog.locator('.chart-settings-apply'),r=p.locator('#date-review-results'),resolve=r.locator('[data-date-resolve-repeated-clock]');
   await submit.click();await resolve.click();assert.equal(await fold.evaluate(e=>e===document.activeElement),true);
   await fold.selectOption('earlier');await apply.click();
   await resolve.click();assert.equal(await endFold.evaluate(e=>e===document.activeElement),true);
   await endFold.selectOption('later');await apply.click();assert.equal(await resolve.count(),0);
   const original=await r.innerText();
   await t.fill('01:35');assert.equal(await fold.inputValue(),'');assert.equal(await endFold.inputValue(),'later');
   assert.equal(await r.innerText(),original);
   await submit.click();assert.equal(await resolve.getAttribute('lang'),lang);
   await resolve.click();assert.equal(await fold.evaluate(e=>e===document.activeElement),true);
   await fold.selectOption('earlier');await apply.click();assert.equal(await resolve.count(),0);
   await settings.click();
   await dialog.locator('[name=windowEnd]').fill('01:50');assert.equal(await endFold.inputValue(),'');
   assert.equal(await fold.inputValue(),'earlier');
   await p.keyboard.press('Escape');assert.equal(await endFold.inputValue(),'later');
   assert.equal(await dialog.locator('[name=windowEnd]').inputValue(),'01:45');
   await f.locator('[name=zone]').selectOption('America/Toronto');
   assert.equal(await fold.inputValue(),'');assert.equal(await endFold.inputValue(),'');
   await submit.click();assert.ok(await resolve.isVisible());
   // On rollback day the first 01:50 to the second 01:10 is a real interval.
   await t.fill('01:50');await settings.click();
   await dialog.locator('[name=windowEnd]').fill('01:10');
   await fold.selectOption('earlier');await endFold.selectOption('later');await apply.click();
   await dialog.waitFor({state:'hidden'});
   const fallbackReading=await r.innerText();assert.ok(fallbackReading);
   await f.locator('[name=start]').fill('2024-11-04');await f.locator('[name=end]').fill('2024-11-04');
   await submit.click();
   const invalid=p.locator('[data-date-finish-order]');assert.equal(await invalid.getAttribute('lang'),lang);
   assert.match(await invalid.innerText(),{en:/previous comparison/u,ko:/이전에 조회한 결과/u,ja:/前回の比較結果/u}[lang]);
   assert.equal(await r.innerText(),fallbackReading);
   // Preserve choices when extending a range over the same repeated instants.
   await f.locator('[name=start]').fill('2024-11-03');await f.locator('[name=end]').fill('2024-11-03');
   await submit.click();await resolve.click();await fold.selectOption('earlier');await apply.click();
   await resolve.click();await endFold.selectOption('later');await apply.click();
   await f.locator('[name=end]').fill('2024-11-04');
   assert.equal(await fold.inputValue(),'earlier');assert.equal(await endFold.inputValue(),'later');
   const applied=await r.innerText();
   // A different rollback must not inherit either choice, even with the same wall-clock labels.
   await f.locator('[name=start]').fill('2025-11-02');await f.locator('[name=end]').fill('2025-11-02');
   assert.equal(await fold.inputValue(),'');assert.equal(await endFold.inputValue(),'');assert.equal(await r.innerText(),applied);
   await submit.click();
   const warning=r.locator('[data-date-plan-first-blocking-check="2025-11-02"]');
   assert.match(await warning.innerText(),{en:/Choose which occurrence/u,ko:/시작 시각이 두 번/u,ja:/開始時刻が二度/u}[lang]);
   await resolve.click();assert.equal(await fold.evaluate(e=>e===document.activeElement),true);
   const offsets=fold.locator('..').locator('.repeated-clock-offsets');
   assert.equal(await offsets.getAttribute('lang'),lang);
   assert.match(await offsets.innerText(),/UTC[-\u2212]04:00.*UTC[-\u2212]05:00/u);
   assert.ok((await fold.getAttribute('aria-describedby')).includes(await offsets.getAttribute('id')));
  }finally{await ctx.close();}
 }
 console.log('Date selection repeated clocks: fresh choices after edits, direct focus and Cancel restore verified in three locales.');

 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const ctx=await browser.newContext({viewport:{width,height:900}});
  try{
   await ctx.addInitScript(x=>localStorage.setItem('jeong.site.locale',x),lang);
   const p=await ctx.newPage();p.setDefaultTimeout(9000);
   await p.goto(base+'/date-selection.html');await settled(p,lang);
   const f=p.locator('#date-review-form'),a=p.locator('#chart-form'),birthOptions=p.locator('#date-birth-options');
   const zone=f.locator('[name=zone]'),birthZone=a.locator('[name=zone]'),applyBirth=a.locator('button[type=submit]');
   await a.locator('#birth-date').fill('1990-01-18');
   await a.locator('#birth-time').fill('12:30');
   await birthZone.selectOption('America/New_York');await applyBirth.click();
   assert.equal(await zone.inputValue(),'America/New_York');
   const option=(name)=>f.locator('[name='+name+']');
   await option('start').fill('2024-11-03');await option('end').fill('2024-11-03');
   await option('end').fill('');await option('time').fill('01:15');
   const settings=f.locator('.date-review-settings-open'),dialog=f.locator('#date-review-settings');
   await settings.click();
   for(const name of ['windowEnd','readyFrom','readyTime']){
    const e=option(name);
    await e.evaluate(input=>{for(let x=input.parentElement;x;x=x.parentElement)if(x.tagName==='DETAILS')x.open=true;});
    await e.fill({windowEnd:'01:45',readyFrom:'2024-11-03',readyTime:'01:10'}[name]);
   }
   await option('fold').selectOption('earlier');await option('endFold').selectOption('later');await option('readyFold').selectOption('earlier');
   await dialog.locator('.chart-settings-apply').click();await dialog.waitFor({state:'hidden'});
   await option('end').fill('2024-11-03');
   const occurrence=()=>Promise.all(['fold','endFold','readyFold'].map(name=>option(name).inputValue()));
   const walls=()=>Promise.all(['start','end','time','windowEnd','readyFrom','readyTime'].map(name=>option(name).inputValue()));
   const choices=['earlier','later','earlier'],times=['2024-11-03','2024-11-03','01:15','01:45','2024-11-03','01:10'];
   assert.deepEqual(await occurrence(),choices);
   if(!await birthZone.isVisible())await birthOptions.locator(':scope > summary').click();
   await applyBirth.click();
   assert.deepEqual(await occurrence(),choices,'Reapplying the same inherited zone preserves the choices');
   await birthZone.selectOption('America/Chicago');await applyBirth.click();
   assert.equal(await zone.inputValue(),'America/Chicago');
   assert.deepEqual(await occurrence(),['','',''],'Inherited venue-zone changes invalidate all independent repeated-clock choices');
   assert.deepEqual(await walls(),times,'Only the stale occurrence choices should change');
   await f.locator('button[type=submit]').click();
   const issue=dialog.locator('[data-ready-clock-error=repeat]');
   assert.equal(await issue.getAttribute('lang'),lang);
   const ready=option('readyFold');
   assert.equal(await ready.evaluate(e=>e===document.activeElement),true);
   assert.match(await ready.locator('..').locator('.repeated-clock-offsets').innerText(),/UTC[-−]05:00.*UTC[-−]06:00/u);
   await p.keyboard.press('Escape');await dialog.waitFor({state:'hidden'});
   await zone.selectOption('America/Toronto');
   await birthZone.selectOption('America/Los_Angeles');await applyBirth.click();
   assert.equal(await zone.inputValue(),'America/Toronto','An explicit venue choice stays independent of the birth chart');
   assert.deepEqual(await walls(),times);
  }finally{await ctx.close();}
 }
 console.log('Date Selection clears repeated-clock choices when the inherited venue changes in six locale and width contexts.');


 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const ctx=await browser.newContext({viewport:{width,height:900}});
  try{
   await ctx.addInitScript(x=>localStorage.setItem('jeong.site.locale',x),lang);
   const p=await ctx.newPage();await p.goto(base+'/date-selection.html?example=date-selection-repeated-both');await settled(p,lang);
   const f=p.locator('#date-review-form'),submit=f.locator('button[type=submit]'),r=p.locator('#date-review-results');
   await f.locator('[name=time]').fill('01:45');await submit.click();
   await r.locator('[data-date-resolve-repeated-clock]').click();
   const trigger=f.locator('.date-review-settings-open'),dialog=f.locator('#date-review-settings');
   const apply=dialog.locator('.chart-settings-apply');
   await dialog.locator('[name=fold]').selectOption('earlier');await dialog.locator('[name=windowEnd]').fill('');await apply.click();
   const before=await r.innerText();assert.ok(before);
   await trigger.click();const planning=dialog.locator('#date-planning-options');
   if(!await planning.evaluate(e=>e.open))await planning.locator(':scope > summary').click();
   const readyDate=planning.locator('[name=readyFrom]'),readyTime=planning.locator('[name=readyTime]'),ready=planning.locator('[name=readyFold]');
   const nested=planning.locator('details.date-ready-clock');
   if(!await nested.evaluate(e=>e.open))await nested.locator(':scope > summary').click();
   await readyDate.fill('2024-11-03');await readyTime.fill('01:30');await apply.click();
   const issue=dialog.locator('[data-ready-clock-error=repeat]');
   assert.equal(await issue.getAttribute('lang'),lang);assert.equal(await ready.getAttribute('aria-invalid'),'true');
   assert.equal(await ready.evaluate(e=>e===document.activeElement),true);
   const offsets=ready.locator('..').locator('.repeated-clock-offsets');
   assert.match(await offsets.innerText(),/UTC[-\u2212]04:00.*UTC[-\u2212]05:00/u);
   assert.ok((await ready.getAttribute('aria-describedby')).includes(await issue.getAttribute('id')));
   assert.equal(await r.innerText(),before);
   await p.keyboard.press('Escape');await dialog.waitFor({state:'hidden'});assert.equal(await readyTime.inputValue(),'');
   assert.equal(await r.innerText(),before);
   await trigger.click();await readyDate.fill('2024-11-03');await readyTime.fill('01:30');
   await ready.selectOption('earlier');await apply.click();
   assert.equal(await r.locator('[data-date-plan-blocking-reason=readiness-before-time]').count(),0);
   await trigger.click();await ready.selectOption('later');await apply.click();
   assert.equal(await r.locator('[data-date-plan-blocking-reason=readiness-before-time]').count(),1);
   const later=await r.innerText();
   await trigger.click();await readyDate.fill('2024-03-10');await readyTime.fill('02:15');await apply.click();
   assert.equal(await dialog.locator('[data-ready-clock-error=gap]').getAttribute('lang'),lang);
   assert.equal(await readyTime.evaluate(e=>e===document.activeElement),true);
   assert.equal(await offsets.count(),0);assert.equal(await r.innerText(),later);
   await p.keyboard.press('Escape');await dialog.waitFor({state:'hidden'});assert.equal(await ready.inputValue(),'later');
  }finally{await ctx.close();}
 }
 console.log('Date readiness: separate repeated and skipped clocks guide the right field without replacing the applied plan.');

 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const ctx=await browser.newContext({viewport:{width,height:900}});
  try{
   await ctx.addInitScript(x=>localStorage.setItem('jeong.site.locale',x),lang);
   const p=await ctx.newPage();await p.goto(base+'/date-selection.html');await settled(p,lang);
   const birthOptions=p.locator('#date-birth-options');assert.equal(await birthOptions.evaluate(e=>e.open),true);
   const form=p.locator('#date-review-form'),review=form.locator('button[type=submit]');
   const formOrder=await birthOptions.evaluate(e=>Boolean(e.compareDocumentPosition(document.querySelector('#date-review-form'))&Node.DOCUMENT_POSITION_FOLLOWING));
   assert.ok(formOrder);assert.equal(await review.isEnabled(),false);
   assert.equal(await p.locator('#date-chart-mode').getAttribute('data-date-basis'),'apply');
   assert.ok(await form.locator('#date-schedule-only').isVisible());
   await p.locator('#birth-date').fill('1994-03-18');await p.locator('#birth-time').fill('10:10');
   await p.locator('#chart-form button[type=submit]').click();
   assert.equal(await review.isEnabled(),true);
   assert.equal(await p.locator('#date-chart-mode').getAttribute('data-date-basis'),'ready');
   assert.equal(await form.locator('#date-schedule-only').isVisible(),false);
   assert.match(await p.locator('#date-chart-mode').innerText(),/1994-03-18/u);
   await form.locator('[name=start]').fill('2024-07-01');await form.locator('[name=end]').fill('2024-07-07');
   await form.locator('.date-review-settings-open').click();
   const dialog=form.locator('#date-review-settings');
   await dialog.locator('#date-position-options > summary').click();
   await dialog.locator('[name=position]').selectOption('hour');await dialog.locator('.chart-settings-apply').click();
   const reviewReceipt=p.locator('[data-date-review-receipt]');
   assert.equal(await reviewReceipt.getAttribute('lang'),lang);
   assert.match(await reviewReceipt.innerText(),{en:/local noon/u,ko:/정오/u,ja:/正午/u}[lang]);
   const jump=p.locator('.date-result-jump'),choice=jump.locator('select'),last=p.locator('#date-plan-2024-07-07'),first=p.locator('#date-plan-2024-07-01');
   const practical=p.locator('[data-date-result-schedule]'),pair=p.locator('#paired-date-rules');
   assert.equal(await choice.inputValue(),'2024-07-01');
   assert.equal(await choice.locator('option').count(),7);
   assert.equal(await choice.evaluate(e=>e.labels.length),1);
   assert.equal(await practical.evaluate(e=>e.open),false);
   assert.ok(await last.evaluate(e=>Boolean(e.compareDocumentPosition(document.querySelector('#paired-date-rules'))&Node.DOCUMENT_POSITION_FOLLOWING)));
   assert.ok(await pair.evaluate(e=>Boolean(e.compareDocumentPosition(document.querySelector('[data-date-result-schedule]'))&Node.DOCUMENT_POSITION_FOLLOWING)));
   assert.ok(await jump.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
   if(width===320)assert.ok(Math.abs((await choice.boundingBox()).y-(await jump.locator('button').boundingBox()).y)<=2);
   await choice.selectOption('2024-07-07');await jump.locator('button').focus();await p.keyboard.press('Enter');
   assert.equal(await last.evaluate(e=>e.open),true);assert.equal(await first.evaluate(e=>e.open),false);
   assert.equal(await last.locator(':scope > summary').evaluate(e=>document.activeElement===e),true);
   assert.ok(await last.locator('[data-date-saju-reading]').isVisible());
   await choice.selectOption('2024-07-01');await jump.locator('button').click();
   assert.equal(await first.evaluate(e=>e.open),true);
   assert.equal(await last.evaluate(e=>e.open),false);
   const panel=p.locator('#paired-date-rules');await panel.locator(':scope > summary').click();
   const a=panel.locator('[name=pairDateFirst]'),b=panel.locator('[name=pairDateSecond]'),submit=panel.locator('button[type=submit]');
   await a.selectOption('2024-07-01');await b.selectOption('2024-07-07');await submit.click();
   const applied=panel.locator('[data-date-pair-applied]');
   assert.equal(await applied.getAttribute('data-date-pair-applied'),'2024-07-01,2024-07-07');
   const card=panel.locator('[data-date-pair-different-signs]');
   assert.equal(await card.locator('h4').getAttribute('lang'),lang);
   const evidence=card.locator('[data-date-pair-witness=punishment-pair][data-date-pair-level=ilun]');
   assert.match(await evidence.innerText(),{en:/In → Sin/u,ko:/인 → 신/u,ja:/寅 → 申/u}[lang]);
   assert.equal(await evidence.locator('a').getAttribute('href'),'natal-interactions.html#punishment-pair');
   assert.ok(await card.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
   await b.selectOption('2024-07-01');await submit.click();
   assert.equal(await b.evaluate(e=>e===document.activeElement),true);
   assert.equal(await applied.getAttribute('data-date-pair-applied'),'2024-07-01,2024-07-07');
   await b.selectOption('2024-07-06');await submit.click();
   assert.equal(await applied.getAttribute('data-date-pair-applied'),'2024-07-01,2024-07-06');
   const prior=await p.locator('#date-review-results').innerText();
   const candidateZone=await form.locator('[name=zone]').inputValue();assert.equal(candidateZone,'Asia/Seoul');
   await birthOptions.locator(':scope > summary').click();
   const birth=p.locator('#chart-form'),birthDate=birth.locator('#birth-date');
   await birthDate.fill('1994-04-');
   assert.equal(await review.isEnabled(),false);
   assert.equal(await form.locator('#date-schedule-only').isVisible(),false);
   assert.equal(await p.locator('#date-chart-mode').getAttribute('data-date-basis'),'draft');
   assert.match(await p.locator('#date-chart-mode').innerText(),{en:/previous personal comparison/u,ko:/이전 사주/u,ja:/前回の命式/u}[lang]);
   assert.equal(await p.locator('#date-review-results').innerText(),prior);
   await birth.locator('button[type=submit]').click();
   assert.equal(await p.locator('#calc-status [role=alert]').getAttribute('lang'),lang);
   assert.equal(await birthDate.evaluate(e=>document.activeElement===e),true);
   assert.equal(await p.locator('#date-review-results').innerText(),prior);
   await p.locator('#date-birth-discard').click();
   assert.equal(await birthDate.inputValue(),'1994-03-18');
   assert.equal(await review.isEnabled(),true);
   assert.equal(await p.locator('#date-review-results').innerText(),prior);
   assert.equal(await p.locator('#date-birth-discard').isVisible(),false);
   await birthDate.fill('1994-03-19');await birth.locator('button[type=submit]').click();
   assert.equal(await p.locator('#date-review-results').innerText(),'');
   assert.match(await p.locator('#date-chart-mode').innerText(),/1994-03-19/u);
   assert.equal(await form.locator('[name=start]').inputValue(),'2024-07-01');
   await p.locator('#clear-date-birth').click();
   assert.equal(await review.isEnabled(),false);
   assert.equal(await p.locator('#date-chart-mode').getAttribute('data-date-basis'),'apply');
   assert.equal(await p.locator('#date-review-results').innerText(),'');
   assert.equal(await form.locator('[name=start]').inputValue(),'2024-07-01');
   assert.equal(await form.locator('[name=end]').inputValue(),'2024-07-07');
   assert.equal(await form.locator('[name=zone]').inputValue(),candidateZone);
   await form.locator('#date-schedule-only').click();
   assert.equal(await p.locator('#date-chart-mode').getAttribute('data-date-basis'),'schedule');
   assert.equal(await p.locator('[data-date-review-first-look]').count(),0);
   assert.ok(await p.locator('[data-date-review-receipt]').innerText());
  }finally{await ctx.close();}
 }
 console.log('Date-pair simulator: active results stay in place during edits and distinguish the same rule on different signs.');



 for (const width of [320,1280]) for(const lang of ['en','ko','ja']){
  const ctx=await browser.newContext({viewport:{width,height:880}});
  try{
   await ctx.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await ctx.newPage(),facts=[];
   for(const birthDate of ['1994-03-18','1994-03-19']){
    await p.goto(base+'/date-selection.html');await settled(p,lang);
    const selector=p.locator('#date-review-form'),birth=p.locator('#chart-form'),submit=selector.locator('button[type=submit]');
    assert.equal(await submit.isEnabled(),false);
    await birth.locator('#birth-date').fill(birthDate);await birth.locator('#birth-time').fill('10:10');await birth.locator('button[type=submit]').click();
    assert.equal(await p.locator('#date-chart-mode').getAttribute('data-date-basis'),'ready');
    await selector.locator('[name=start]').fill('2024-07-01');await selector.locator('[name=end]').fill('2024-07-03');await submit.click();
    const row=p.locator('[data-date-review="2024-07-01"]'),reading=row.locator('[data-date-saju-reading]');
    await reading.waitFor({state:'visible'});
    const basis=reading.locator('[data-date-saju-day-stem]');
    assert.equal(await basis.getAttribute('lang'),lang);
    const open=reading.locator('details:has(> [data-date-solar-context])');
    await open.locator(':scope > summary').click();
    assert.equal(await open.locator('[data-date-solar-context]').count(),2);
    const body=await reading.innerText();
    if(lang!=='en')assert.doesNotMatch(body,/Birth Day Stem|Visible stem|Principal hidden stem|Choices about time|Making and communicating|not a rating|These pillars set|Outside the supported|Solar month|Solar year|See the other|Not available/iu);
    assert.ok(body.length>100);
    facts.push({header:await row.locator(':scope > summary').innerText(),title:await reading.locator('h4').innerText(),anchor:await basis.innerText(),body});
   }
   assert.equal(facts[0].header,facts[1].header);
   assert.equal(facts[0].title,facts[1].title);
   assert.match(facts[0].anchor,{en:/Day Stem: Gye/u,ko:/일간은 계/u,ja:/日干は癸/u}[lang]);
   assert.match(facts[1].anchor,{en:/Day Stem: Gap/u,ko:/일간은 갑/u,ja:/日干は甲/u}[lang]);
   assert.notEqual(facts[0].body,facts[1].body);
   console.log(JSON.stringify({width,lang,anchors:facts.map(x=>x.anchor),sameCandidate:facts[0].title}));
  }finally{await ctx.close();}
 }

 console.log('Personal date results: same candidate dates reflect each birth chart in all three languages.');

 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const ctx=await browser.newContext({viewport:{width,height:900}});
  try{
   await ctx.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await ctx.newPage();p.setDefaultTimeout(12000);await p.goto(base+'/date-selection.html');await settled(p,lang);
   const birth=p.locator('#chart-form'),birthOptions=p.locator('#date-birth-options'),f=p.locator('#date-review-form');
   const submit=f.locator('button[type=submit]'),row=p.locator('[data-date-review="2015-04-06"]');
   const decade=row.locator('[data-date-personal-daeun]'),shortReading=row.locator('[data-date-saju-reading] > h4');
   const titles={en:/Personal Daeun at this observation/u,ko:/후보 시각의 개인 대운/u,ja:/候補時刻の個人の大運/u};
   async function openBirth(){if(!await birthOptions.evaluate(e=>e.open))await birthOptions.locator(':scope > summary').click();}
   await openBirth();
   await birth.locator('#birth-date').fill('1994-03-09');await birth.locator('#birth-time').fill('10:10');
   await birth.locator('[name=zone]').selectOption('Asia/Seoul');await birth.locator('#daeun-sex').selectOption('female');
   await birth.locator('button[type=submit]').click();
   await f.locator('[name=start]').fill('2015-04-06');await f.locator('[name=end]').fill('2015-04-06');
   const check=async(l,after)=>{
    assert.equal(await decade.getAttribute('data-date-personal-daeun'),'current');
    assert.equal(await decade.getAttribute('data-date-daeun-order'),after?'3':'2');
    assert.match(await decade.locator('h5').innerText(),titles[l]);
    assert.deepEqual(await decade.locator('[data-date-saju-roles] a').evaluateAll(es=>es.map(x=>x.getAttribute('href'))),after?
     ['ten-gods.html#peer','ten-gods.html#direct-resource']:['ten-gods.html#rival','ten-gods.html#direct-wealth']);
    const times=await decade.locator('time').evaluateAll(es=>es.map(x=>x.dateTime));
    assert.equal(times[after?0:1],'2015-04-06T05:54:41.317Z');
    assert.ok(await decade.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
    await assertLanguage(p,l,'date-selection.html');
   };
   await f.locator('[name=time]').fill('14:54');await submit.click();await check(lang,false);
   const day=await shortReading.innerText(),plan=await row.locator(':scope > summary').innerText();
   await f.locator('[name=time]').fill('14:55');await submit.click();await check(lang,true);
   assert.equal(await shortReading.innerText(),day);assert.equal(await row.locator(':scope > summary').innerText(),plan);
   const next={en:'ko',ko:'ja',ja:'en'}[lang];await p.locator('#site-locale').selectOption(next);await settled(p,next);await check(next,true);
   const tradition=row.locator('details:has(> .date-review-periods)');await tradition.evaluate(e=>e.open=true);
   assert.equal(await tradition.locator('[data-level=daeun]').count(),1);
   await openBirth();await birth.locator('#birth-time-unknown').check();await birth.locator('button[type=submit]').click();await submit.click();
   assert.equal(await decade.getAttribute('data-date-personal-daeun'),'birth-time-required');
   assert.equal(await decade.locator('[data-date-saju-roles]').count(),0);
   assert.equal(await row.locator('[data-level=daeun]').count(),0);
  }finally{await ctx.close();}
 }
 console.log('Date Selection evaluates personal Daeun at the exact candidate reference, preserving shorter timing and scheduling in all six contexts.');
 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const ctx=await browser.newContext({viewport:{width,height:900}});
  try{
   await ctx.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await ctx.newPage();p.setDefaultTimeout(12000);await p.goto(base+'/date-selection.html');await settled(p,lang);
   const birth=p.locator('#chart-form'),birthOptions=p.locator('#date-birth-options'),f=p.locator('#date-review-form');
   const submit=f.locator('button[type=submit]'),row=p.locator('[data-date-review="2015-04-06"]');
   const window=row.locator('[data-date-personal-daeun-window]'),spans=window.locator('[data-date-daeun-window-order]');
   const title={en:/Personal Daeun during the booking/u,ko:/예약 구간의 개인 대운/u,ja:/予定の時間内に適用される大運/u};
   const stable={en:/same modeled Daeun covers/u,ko:/예약 구간 내내 같은 대운/u,ja:/予定の全時間帯に同じ大運/u};
   const caveat=window.locator('[data-date-daeun-minute-sensitivity]');
   const caveatCopy={en:/Unrecorded birth seconds could change which Daeun covers this booking or the split/u,ko:/기록되지 않은 초 단위 차이로 예약에 적용되는 대운이나 경계 시각이 달라질 수 있습니다/u,ja:/記録されていない秒の違いにより、予定に適用される大運や切り替わりの時刻が変わる可能性/u};
   async function checkCaveat(locale){
    assert.equal(await caveat.getAttribute('data-date-daeun-minute-sensitivity'),'occupied');
    assert.match(await caveat.innerText(),caveatCopy[locale]);assert.ok(await caveat.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
    assert.equal(await p.locator('[data-date-natal-solar-minute]').count(),0);
   }
   const setupEnd=async(time,end)=>{
    await f.locator('[name=time]').fill(time);await f.locator('.date-review-settings-open').click();
    const d=f.locator('#date-review-settings'),timeOptions=d.locator('#date-time-options');
    if(!await timeOptions.evaluate(e=>e.open))await timeOptions.locator(':scope > summary').click();
    await d.locator('[name=windowEnd]').fill(end);await d.locator('[name=endDayOffset]').selectOption('0');
    await d.locator('.chart-settings-apply').click();await submit.click();
   };
   async function openBirth(){if(!await birthOptions.evaluate(e=>e.open))await birthOptions.locator(':scope > summary').click();}
   await openBirth();await birth.locator('#birth-date').fill('1994-03-09');await birth.locator('#birth-time').fill('10:10');
   await birth.locator('[name=zone]').selectOption('Asia/Seoul');await birth.locator('#daeun-sex').selectOption('female');
   await birth.locator('button[type=submit]').click();
   await f.locator('[name=start]').fill('2015-04-06');await f.locator('[name=end]').fill('2015-04-06');
   const check=async l=>{
    assert.equal(await window.getAttribute('data-date-personal-daeun-window'),'checked');
    assert.match(await window.locator('h5').innerText(),title[l]);
    assert.deepEqual(await spans.evaluateAll(es=>es.map(e=>[e.dataset.dateDaeunWindowOrder,e.dataset.dateDaeunWindowElapsed])),[['2','41317'],['3','18683']]);
    assert.deepEqual(await spans.nth(0).locator('[data-date-saju-roles] a').evaluateAll(es=>es.map(x=>x.getAttribute('href'))),['ten-gods.html#rival','ten-gods.html#direct-wealth']);
    assert.deepEqual(await spans.nth(1).locator('[data-date-saju-roles] a').evaluateAll(es=>es.map(x=>x.getAttribute('href'))),['ten-gods.html#peer','ten-gods.html#direct-resource']);
    assert.equal(await spans.nth(0).locator('time').last().getAttribute('datetime'),'2015-04-06T05:54:41.317Z');
    assert.equal(await spans.nth(1).locator('time').first().getAttribute('datetime'),'2015-04-06T05:54:41.317Z');
    assert.ok(await window.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
    await assertLanguage(p,l,'date-selection.html');
   };
   await setupEnd('14:54','14:55');await check(lang);await checkCaveat(lang);
   const shorter=row.locator('[data-date-saju-reading] > h4');
   const sameDay=await shorter.innerText();
   await setupEnd('14:55','14:56');assert.equal(await spans.count(),0);assert.match(await window.innerText(),stable[lang]);assert.equal(await shorter.innerText(),sameDay);await checkCaveat(lang);
   await setupEnd('18:00','18:01');assert.equal(await caveat.count(),0);assert.equal(await spans.count(),0);
   await setupEnd('14:54','14:55');
   const next={en:'ko',ko:'ja',ja:'en'}[lang];await p.locator('#site-locale').selectOption(next);await settled(p,next);await check(next);await checkCaveat(next);
   const translatedFit=await row.locator('.date-fit-trace').innerText();
   await openBirth();await birth.locator('#birth-time-unknown').check();await birth.locator('button[type=submit]').click();await submit.click();
   assert.equal(await window.getAttribute('data-date-personal-daeun-window'),'unconfirmed');
   assert.equal(await window.locator('[data-date-saju-roles]').count(),0);
   assert.equal(await caveat.count(),0);assert.equal(await row.locator('.date-fit-trace').innerText(),translatedFit);
  }finally{await ctx.close();}
 }
 console.log('Date Selection partitions a booking at the exact personal Daeun boundary without guessing unconfirmed time in all six contexts.');
 console.log('Date Selection labels same-term birth-minute sensitivity without changing the nominal occupied split or scheduling fit in all six contexts.');

 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const ctx=await browser.newContext({viewport:{width,height:900}});
  try{
   await ctx.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await ctx.newPage();p.setDefaultTimeout(12000);await p.goto(base+'/date-selection.html');await settled(p,lang);
   const birth=p.locator('#chart-form'),birthOptions=p.locator('#date-birth-options'),f=p.locator('#date-review-form'),submit=f.locator('button[type=submit]');
   const row=p.locator('[data-date-review="2025-11-02"]'),preview=row.locator('[data-date-repeated-pair-preview]');
   const open=async d=>{if(!await d.evaluate(e=>e.open))await d.locator(':scope > summary').click();};
   async function applyBirth(time){
    await open(birthOptions);await birth.locator('#birth-date').fill('1994-03-11');
    await birth.locator('[name=zone]').selectOption('Asia/Seoul');await birth.locator('#daeun-sex').selectOption('female');
    const unknown=birth.locator('#birth-time-unknown');
    if(time){await unknown.uncheck();await birth.locator('#birth-time').fill(time);}else await unknown.check();
    await birth.locator('button[type=submit]').click();
   }
   async function applyFolds(fold='',endFold=''){
    await f.locator('.date-review-settings-open').click();const dialog=f.locator('#date-review-settings'),timeOptions=dialog.locator('#date-time-options');await open(timeOptions);
    await dialog.locator('[name=windowEnd]').fill('01:40');await dialog.locator('[name=endDayOffset]').selectOption('0');await dialog.locator('[name=minimumMinutes]').fill('40');
    await dialog.locator('[name=fold]').selectOption(fold);await dialog.locator('[name=endFold]').selectOption(endFold);
    await dialog.locator('.chart-settings-apply').click();await dialog.waitFor({state:'hidden'});await submit.click();await open(row);
    if(await preview.count())await open(preview);
   }
   await applyBirth('03:20');
   await f.locator('[name=zone]').selectOption('America/New_York');await f.locator('[name=start]').fill('2025-11-02');await f.locator('[name=end]').fill('2025-11-02');await f.locator('[name=time]').fill('01:10');
   const early=preview.locator('[data-date-repeated-pair=earlier-earlier]'),long=preview.locator('[data-date-repeated-pair=earlier-later]'),invalid=preview.locator('[data-date-repeated-pair=later-earlier]'),late=preview.locator('[data-date-repeated-pair=later-later]');
   const conditional=x=>x.locator('[data-date-pair-personal-daeun]');
   const spans=x=>x.locator('[data-date-daeun-window-order]').evaluateAll(es=>es.map(e=>[e.dataset.dateDaeunWindowOrder,e.dataset.dateDaeunWindowElapsed]));
   const copy={en:/Conditional personal Daeun/u,ko:/이 시간대의 개인 대운\(조건부\)/u,ja:/この時間帯の大運（条件付き）/u};
   await applyFolds();
   assert.equal(await p.locator('[data-date-resolve-repeated-clock]').count(),1);
   assert.equal(await row.locator('[data-date-saju-reading]').count(),0);
   assert.equal(await conditional(invalid).count(),0);
   assert.match(await conditional(early).innerText(),copy[lang]);
   assert.deepEqual(await spans(conditional(early)),[['3','180817'],['4','1619183']]);
   assert.deepEqual(await spans(conditional(long)),[['3','180817'],['4','5219183']]);
   assert.deepEqual(await spans(conditional(late)),[['4','1800000']]);
   assert.equal(await conditional(early).locator('[data-date-daeun-minute-sensitivity=occupied]').count(),1);
   assert.equal(await conditional(late).locator('[data-date-daeun-minute-sensitivity=occupied]').count(),1);
   assert.equal(await early.locator('[data-date-pair-duration-check=below-minimum]').count(),1);
   assert.equal(await long.locator('[data-date-pair-duration-check=meets-minimum]').count(),1);
   const next={en:'ko',ko:'ja',ja:'en'}[lang];await p.locator('#site-locale').selectOption(next);await settled(p,next);await open(row);await open(preview);
   assert.match(await conditional(late).innerText(),copy[next]);assert.deepEqual(await spans(conditional(late)),[['4','1800000']]);
   assert.ok(await preview.evaluate(e=>e.scrollWidth<=e.clientWidth+1));await assertLanguage(p,next,'date-selection.html');
   await applyFolds('earlier','earlier');assert.equal(await preview.count(),0);
   const resolved=row.locator('[data-date-personal-daeun-window]');assert.deepEqual(await spans(resolved),[['3','180817'],['4','1619183']]);
   await applyFolds('earlier','');assert.equal(await preview.locator('[data-date-pair-personal-daeun]').count(),2);
   await applyBirth('03:00');await applyFolds();assert.deepEqual(await spans(conditional(early)),[['4','1800000']]);assert.equal(await conditional(early).locator('[data-date-daeun-minute-sensitivity]').count(),0);
   await applyBirth('');await applyFolds();assert.equal(await conditional(late).getAttribute('data-date-pair-personal-daeun'),'unconfirmed');assert.equal((await spans(conditional(late))).length,0);
   await assertLanguage(p,next,'date-selection.html');
  }finally{await ctx.close();}
 }
 console.log('Date Selection preserves the personal Daeun of each real unresolved repeated-clock booking without selecting it in all six contexts.');




 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const ctx=await browser.newContext({viewport:{width,height:880}});
  try{
   await ctx.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await ctx.newPage();await p.clock.setFixedTime(new Date('2026-12-31T16:00:00Z'));
   const route=base+'/date-selection.html',f=p.locator('#date-review-form'),a=f.locator('[name=start]'),z=f.locator('[name=end]'),zone=f.locator('[name=zone]');
   const current=async(first,last)=>{assert.equal(await a.inputValue(),first);assert.equal(await z.inputValue(),last);};
   await p.goto(route);await settled(p,lang);await current('2027-01-01','2027-01-03');
   await zone.selectOption('America/New_York');await current('2026-12-31','2026-12-31');
   await a.fill('2026-12-01');await z.fill('2026-12-04');
   await zone.selectOption('Asia/Seoul');await current('2026-12-01','2026-12-04');
   await p.locator('#birth-date').fill('1994-03-18');await p.locator('#birth-time').fill('10:10');
   await p.locator('#chart-form button[type=submit]').click();await current('2026-12-01','2026-12-04');
   await f.locator('#date-use-current-range').click();await current('2027-01-01','2027-01-03');
   await p.goto(route+'?example=date-selection-natal-cues');await settled(p,lang);
   await current('2027-01-01','2027-01-03');
   assert.equal(await p.locator('#date-chart-mode').getAttribute('data-date-basis'),'ready');
   await p.goto(route+'?example=date-selection-natal-cues&lesson=fixed');await settled(p,lang);
   await current('2027-02-01','2027-02-03');
   await p.goto(route+'?example=date-selection-repeated-both');await settled(p,lang);
   await current('2024-11-03','2024-11-03');
  }finally{await ctx.close();}
 }
 console.log('Candidate range defaults: local today in the current month, manual dates and fixed lessons preserved.');

 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const ctx=await browser.newContext({viewport:{width,height:850}});
  try{
   await ctx.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await ctx.newPage(),route=base+'/date-selection.html?example=date-selection-natal-cues';
   await p.goto(route);await settled(p,lang);
   const f=p.locator('#date-review-form'),a=f.locator('[name=start]'),z=f.locator('[name=end]'),submit=f.locator('button[type=submit]');
   const results=p.locator('#date-review-results');
   await a.fill('2024-07-01');await z.fill('2024-07-03');await submit.click();
   const before=await results.innerText();assert.ok(before.trim());
   const prior=z.getAttribute('aria-describedby');
   for(const [issue,end] of [['order','2024-06-30'],['limit','2024-08-01']]){
    await z.fill(end);await submit.click();
    const warn=p.locator('#date-review-range-error');
    assert.equal(await warn.getAttribute('data-date-range-issue'),issue);
    assert.equal(await warn.getAttribute('lang'),lang);
    assert.match(await warn.innerText(),{en:/previous comparison/u,ko:/이전 비교 결과/u,ja:/前回の比較結果/u}[lang]);
    assert.equal(await z.getAttribute('aria-invalid'),'true');
    assert.ok((await z.getAttribute('aria-describedby')).split(' ').includes('date-review-range-error'));
    assert.equal(await z.evaluate(e=>document.activeElement===e),true);
    assert.equal(await results.innerText(),before);
    await z.fill('2024-07-02');
    assert.equal(await z.getAttribute('aria-invalid'),null);
    assert.equal(await z.getAttribute('aria-describedby'),await prior);
    assert.equal(await warn.count(),0);
   }
   await submit.click();
   assert.equal(await p.locator('[data-date-review="2024-07-02"]').count(),1);
   assert.equal(await p.locator('[data-date-review="2024-07-03"]').count(),0);
  }finally{await ctx.close();}
 }
 console.log('Date range errors identify and focus the end date without replacing the previous result.');


 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const ctx=await browser.newContext({viewport:{width,height:880}});
  try{
   await ctx.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await ctx.newPage(),route=base+'/date-selection.html',f=p.locator('#date-review-form');
   await p.goto(route);await settled(p,lang);
   await p.locator('#birth-date').fill('1994-03-18');await p.locator('#birth-time').fill('10:10');
   await p.locator('#chart-form button[type=submit]').click();
   await f.locator('[name=start]').fill('2024-07-01');await f.locator('[name=end]').fill('2024-07-03');
   await f.locator('button[type=submit]').click();
   const first=p.locator('#date-plan-2024-07-01');
   await first.locator(':scope > details').evaluateAll(nodes=>{for(const e of nodes)e.open=true;});
   const axes=first.locator('.date-review-axis');
   const trace=await axes.first().innerText();
   assert.match(trace,{en:/Stem: birth Gye/u,ko:/천간: 원국 계/u,ja:/天干: 命式 癸/u}[lang]);
   if(lang!=='en')assert.doesNotMatch((await axes.allInnerTexts()).join(' '),/Stem: birth|Branch: birth|No supported match/u);
   await p.goto(route+'?example=date-selection-repeated-both');await settled(p,lang);
   await f.locator('button[type=submit]').click();
   const recent=p.locator('[data-date-repeated-pair-preview]');
   if(!await recent.evaluate(e=>e.open))await recent.locator(':scope > summary').click();
   const pairs=recent.locator('[data-date-repeated-pair]');
   assert.equal(await pairs.count(),4);
   const read=await recent.innerText();
   assert.match(read,{en:/Start: Earlier/u,ko:/시작: 이른 시각/u,ja:/開始：早い方/u}[lang]);
   if(lang!=='en')assert.doesNotMatch(read,/Start: Earlier|finish:|No window:|Elapsed:/u);
  }finally{await ctx.close();}
 }
 console.log('Expanded date results: birth and period signs, repeated clock choices and invalid combinations are localized.');

 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const ctx=await browser.newContext({viewport:{width,height:850}});
  try{
   await ctx.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await ctx.newPage();p.setDefaultTimeout(12000);
   await p.goto(base+'/date-selection.html?example=date-selection-repeated-start');await settled(p,lang);
   const f=p.locator('#date-review-form'),r=p.locator('#date-review-results');
   await f.locator('[name=time]').fill('01:15');
   await f.locator('.date-review-settings-open').click();
   const dialog=f.locator('#date-review-settings'),planning=dialog.locator('#date-planning-options');
   await dialog.locator('[name=windowEnd]').fill('02:00');
   if(!await planning.evaluate(e=>e.open))await planning.locator(':scope > summary').click();
   const nested=planning.locator('details.date-ready-clock');
   if(!await nested.evaluate(e=>e.open))await nested.locator(':scope > summary').click();
   await planning.locator('[name=readyFrom]').fill('2024-11-03');
   await planning.locator('[name=readyTime]').fill('01:00');
   await planning.locator('[name=readyFold]').selectOption('later');
   await dialog.locator('[name=minimumMinutes]').fill('60');
   await dialog.locator('.chart-settings-apply').click();
   await dialog.waitFor({state:'hidden'});
   await f.locator('button[type=submit]').click();
   assert.equal(await r.locator('[data-date-resolve-repeated-clock]').count(),1);
   const panel=r.locator('[data-date-repeated-pair-preview]');
   assert.equal(await panel.locator(':scope > summary').innerText(),
    {en:'Compare the two possible starts',ko:'두 가지 시작 시각 비교',ja:'二つの開始時刻を比べる'}[lang]);
   if(!await panel.evaluate(e=>e.open))await panel.locator(':scope > summary').click();
   assert.equal(await panel.locator('[data-date-repeated-pair]').count(),2);
   const text=await panel.locator('[data-date-repeated-pair-plan]').innerText();
   assert.match(text,{
    en:/Readiness and duration can each be met, but not by the same possible interval/u,
    ko:/준비.*시간|같은 시간대/u,ja:/準備.*時間|同じ時間帯/u,
   }[lang]);
   if(lang!=='en')assert.doesNotMatch(text,/Readiness|possible interval/u);
   for(const [id,minutes,ready,duration] of [
    ['earlier-fixed',105,'before-ready','meets-minimum'],['later-fixed',45,'at-or-after-ready','below-minimum'],
   ]){
    const row=panel.locator('[data-date-repeated-pair='+id+']');
    assert.match(await row.innerText(),new RegExp(minutes+' ?(?:minutes|분|分)','u'));
    assert.equal(await row.locator('[data-date-pair-ready-check]').getAttribute('data-date-pair-ready-check'),ready);
    assert.equal(await row.locator('[data-date-pair-duration-check]').getAttribute('data-date-pair-duration-check'),duration);
   }
   assert.ok(await panel.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
  }finally{await ctx.close();}
 }
 console.log('Date Selection checks readiness and elapsed time on each of two start options without selecting a time.');

 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const ctx=await browser.newContext({viewport:{width,height:850}});
  try{
   await ctx.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await ctx.newPage();p.setDefaultTimeout(12000);
   await p.goto(base+'/date-selection.html?example=date-selection-repeated-start');await settled(p,lang);
   const f=p.locator('#date-review-form'),r=p.locator('#date-review-results');
   await f.locator('[name=zone]').selectOption('America/St_Johns');
   for(const [key,value] of [['start','2010-11-07'],['end','2010-11-07'],['time','00:00']])
    await f.locator('[name='+key+']').fill(value);
   await f.locator('.date-review-settings-open').click();
   const settings=f.locator('#date-review-settings'),planning=settings.locator('#date-planning-options');
   await settings.locator('[name=windowEnd]').fill('00:30');
   if(!await planning.evaluate(e=>e.open))await planning.locator(':scope > summary').click();
   await planning.locator('[name=unavailableDateList]').fill('2010-11-06');
   await settings.locator('.chart-settings-apply').click();
   await settings.waitFor({state:'hidden'});
   await f.locator('button[type=submit]').click();
   const panel=r.locator('[data-date-repeated-pair-preview]');
   const blocker=panel.locator('[data-date-repeated-pair=earlier-fixed] [data-date-pair-occupied-dates=blocked]');
   await blocker.waitFor({state:'attached'});
   await blocker.evaluate(e=>{for(let x=e;x;x=x.parentElement)if(x.tagName==='DETAILS')x.open=true;});
   const clear=panel.locator('[data-date-repeated-pair=later-fixed] [data-date-pair-occupied-dates=clear]');
   assert.match(await blocker.innerText(),{
    en:/clock moves back into a date/u,ko:/앞 날짜로 돌아가면서/u,ja:/時計が前日に戻り/u,
   }[lang]);
   assert.match(await clear.innerText(),{
    en:/No extra date/u,ko:/다른 날짜도 일정 조건에 맞습니다/u,ja:/日付にも、予定の制約はありません/u,
   }[lang]);
   assert.equal(await r.locator('[data-date-resolve-repeated-clock]').count(),1);
   assert.ok(await panel.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
  }finally{await ctx.close();}
 }
 console.log('Date Selection marks a blocked rollback date for only the affected unresolved clock choice in all six contexts.');

 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const ctx=await browser.newContext({viewport:{width,height:850}});
  try{
   await ctx.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await ctx.newPage();p.setDefaultTimeout(12000);
   await p.goto(base+'/date-selection.html?example=date-selection-repeated-start');await settled(p,lang);
   const f=p.locator('#date-review-form'),r=p.locator('#date-review-results');
   await f.locator('[name=zone]').selectOption('America/St_Johns');
   for(const [key,value] of [['start','2010-11-07'],['end','2010-11-07'],['time','00:00']])
    await f.locator('[name='+key+']').fill(value);
   const settings=f.locator('#date-review-settings'),planning=settings.locator('#date-planning-options');
   for(const min of [60,30]){
    await f.locator('.date-review-settings-open').click();
    await settings.locator('[name=windowEnd]').fill('00:30');
    if(!await planning.evaluate(e=>e.open))await planning.locator(':scope > summary').click();
    await planning.locator('[name=unavailableDateList]').fill('2010-11-06');
    await settings.locator('[name=minimumMinutes]').fill(String(min));
    await settings.locator('.chart-settings-apply').click();
    await settings.waitFor({state:'hidden'});
    await f.locator('button[type=submit]').click();
    const panel=r.locator('[data-date-repeated-pair-preview]');
    const summary=panel.locator('[data-date-repeated-scheduling-fit='+ (min===60?'separate-only':'combined')+']');
    await summary.waitFor({state:'attached'});
    await summary.evaluate(e=>{for(let x=e;x;x=x.parentElement)if(x.tagName==='DETAILS')x.open=true;});
    assert.deepEqual(await summary.evaluate(e=>[e.dataset.usableCount,e.dataset.fitCount]),['2',min===60?'0':'1']);
    const phrases=min===60?{en:/no single interval meets them all/u,ko:/모든 일정 조건을 한꺼번에 충족하는 시간대는 없습니다/u,ja:/すべてを同時に満たす時間帯はありません/u}:
     {en:/All scheduling conditions are met by 1 of 2 possible intervals/u,ko:/2개 중 1개가 일정 조건을 모두 충족/u,ja:/2件のうち、1件がすべての予定条件を満たし/u};
    assert.match(await summary.innerText(),phrases[lang]);
    assert.equal(await r.locator('[data-date-resolve-repeated-clock]').count(),1);
    assert.ok(await panel.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
   }
  }finally{await ctx.close();}
 }
 console.log('Date Selection checks blackout and duration together on one unresolved clock interval in all six contexts.');

 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const ctx=await browser.newContext({viewport:{width,height:850}});
  try{
   await ctx.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await ctx.newPage();p.setDefaultTimeout(12000);
   await p.goto(base+'/date-selection.html?example=date-selection-repeated-start');await settled(p,lang);
   const f=p.locator('#date-review-form'),r=p.locator('#date-review-results');
   await f.locator('[name=zone]').selectOption('America/New_York');
   for(const [key,value] of [['start','2024-11-03'],['end','2024-11-03'],['time','01:10']])
    await f.locator('[name='+key+']').fill(value);
   const settings=f.locator('#date-review-settings'),viewer=settings.locator('#date-viewer-start-window');
   for(const min of [60,50]){
    await f.locator('.date-review-settings-open').click();
    await settings.locator('[name=windowEnd]').fill('02:00');
    await settings.locator('[name=viewerZone]').selectOption('UTC');
    if(!await viewer.evaluate(e=>e.open))await viewer.locator(':scope > summary').click();
    await viewer.locator('[name=viewerStartFrom]').fill('06:00');
    await viewer.locator('[name=viewerStartUntil]').fill('06:30');
    await settings.locator('[name=minimumMinutes]').fill(String(min));
    await settings.locator('.chart-settings-apply').click();
    await settings.waitFor({state:'hidden'});
    await f.locator('button[type=submit]').click();
    const panel=r.locator('[data-date-repeated-pair-preview]');
    const summary=panel.locator('[data-date-repeated-scheduling-fit='+ (min===60?'separate-only':'combined')+']');
    await summary.waitFor({state:'attached'});
    await summary.evaluate(e=>{for(let x=e;x;x=x.parentElement)if(x.tagName==='DETAILS')x.open=true;});
    assert.deepEqual(await summary.evaluate(e=>[e.dataset.usableCount,e.dataset.fitCount]),['2',min===60?'0':'1']);
    const phrases=min===60?{en:/no single interval meets them all/u,ko:/모든 일정 조건을 한꺼번에 충족하는 시간대는 없습니다/u,ja:/すべてを同時に満たす時間帯はありません/u}:
     {en:/All scheduling conditions are met by 1 of 2 possible intervals/u,ko:/2개 중 1개가 일정 조건을 모두 충족/u,ja:/2件のうち、1件がすべての予定条件を満たし/u};
    assert.match(await summary.innerText(),phrases[lang]);
    const late=panel.locator('[data-date-repeated-pair=later-fixed] [data-date-pair-duration-check]');
    assert.equal(await late.getAttribute('data-shortfall-ms'),min===60?'600000':null);
    assert.equal(await late.getAttribute('data-date-pair-duration-check'),min===60?'below-minimum':'meets-minimum');
    if(min===60)assert.match(await late.innerText(),{en:/10\s*min.*short/u,ko:/10분.*짧습니다/u,ja:/あと10分足りません/u}[lang]);
    assert.equal(await r.locator('[data-date-resolve-repeated-clock]').count(),1);
    assert.ok(await panel.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
   }
  }finally{await ctx.close();}
 }
 console.log('Date Selection checks second-zone start and duration on the same unresolved clock interval in all six contexts.');
 console.log('Date Selection shows the exact repeated-clock duration shortfall and checks equality in all six contexts.');



 {
  const ctx=await browser.newContext({viewport:{width:320,height:800}});
  try{
   await ctx.addInitScript(()=>localStorage.setItem('jeong.site.locale','ko'));
   const p=await ctx.newPage();
   const ids=['rule-across-signs','missing-window-finish','day-window-shares','hour-window-shares','uncertain-birth-day','evening-possible-day','natal-cues','repeated-start','repeated-both','seoul-minimum'];
   for(const id of ids){
    await p.goto(base+'/date-selection.html?example=date-selection-'+id);
    await settled(p,'ko');
    const f=p.locator('#date-review-form'),r=p.locator('#date-review-results'),submit=f.locator('button[type=submit]');
    assert.equal(await submit.isEnabled(),true,id);
    await submit.click();
    assert.ok((await r.innerText()).trim(),id);
    await r.locator('details').evaluateAll(nodes=>nodes.forEach(e=>{e.open=true;}));
    const pair=r.locator('#paired-date-rules');
    if(await pair.isVisible()){
     const options=await pair.locator('[name=pairDateFirst] option').evaluateAll(nodes=>nodes.map(e=>e.value).filter(Boolean));
     if(options.length>1){
      await pair.locator('[name=pairDateFirst]').selectOption(options[0]);await pair.locator('[name=pairDateSecond]').selectOption(options[1]);
      await pair.locator('button[type=submit]').click();
      await r.locator('details').evaluateAll(nodes=>nodes.forEach(e=>{e.open=true;}));
     }
    }
    const text=await r.innerText();
    assert.doesNotMatch(text,/Korean symbolic pair|No match at the selected birth position|First window|Second window|same birth hour support both dates|can match either date|can match only the (?:first|second) date|Try this Hour branch|Try two windows with an unknown birth hour|Solar year:|Same sign pair on both dates|Evidence on the (?:first|second) date|minutes (?:until|after) the selected|not before the selected finish|the minimum of [\d.]+ elapsed minutes|see how elapsed time changes a shortlist/iu,id);
   }
  }finally{await ctx.close();}
 }
 console.log('All ten Date Selection presets: Korean expanded results and available two-date comparisons rechecked.');

 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const c=await browser.newContext({viewport:{width,height:850}});
  try{
   await c.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await c.newPage();
   await p.goto(base+'/date-review-guide.html#exact-time-and-window-share');await settled(p,lang);
   const guide=p.locator('#exact-time-and-window-share');
   assert.match(await guide.innerText(),{en:/five elapsed hours.*four on March 10/u,ko:/첫날은 5시간.*둘째 날은 4시간/u,ja:/実時間で5時間.*4時間/u}[lang]);
   await guide.locator('a').click();await settled(p,lang);
   const banner=p.locator('#worked-date-example');
   await banner.filter({hasText:{en:/two New York windows are loaded/u,ko:/뉴욕의 두 일정을 불러왔습니다/u,ja:/ニューヨークの二つの予定を読み込みました/u}[lang]}).waitFor();
   assert.equal(await banner.locator('a').getAttribute('href'),'date-review-guide.html#exact-time-and-window-share');
   assert.equal(await p.locator('#birth-date').inputValue(),'1994-03-18');
   assert.equal(await p.locator('#birth-time').inputValue(),'10:10');
   assert.equal(await p.locator('#birth-time-zone').inputValue(),'Asia/Seoul');
   const form=p.locator('#date-review-form');
   for(const [name,value] of [['zone','America/New_York'],['start','2024-03-09'],['end','2024-03-10'],['time','00:30'],['windowEnd','05:30'],['endDayOffset','0']]){
    assert.equal(await form.locator('[name='+name+']').inputValue(),value);
   }
   await p.locator('#chart-form button[type=submit]').click();
   await form.locator('button[type=submit]').click();
   const comparison=p.locator('#paired-date-rules');
   await comparison.evaluate(e=>{for(let x=e;x;x=x.parentElement)if(x.tagName==='DETAILS')x.open=true;});
   await comparison.locator('[name=pairDateFirst]').selectOption('2024-03-09');
   await comparison.locator('[name=pairDateSecond]').selectOption('2024-03-10');
   await comparison.locator('button[type=submit]').click();
   const panel=comparison.locator('[data-occupied-date-rule-durations]');
   if(!await panel.evaluate(x=>x.open))await panel.locator(':scope > summary').click();
   const combo=panel.locator('[data-occupied-date-rule-picker] select');
   const id=await combo.locator('option[data-rule=stem-clash][data-natal=Gye][data-observed=Jeong]').getAttribute('value');
   await combo.selectOption(id);
   const duration=panel.locator('[data-occupied-date-rule-timing-comparison=first-longer]');
   assert.equal(await duration.getAttribute('data-occupied-date-duration-coverage'),'checked');
   assert.match(await duration.innerText(),{en:/matches for longer on 2024-03-09/u,ko:/2024-03-09 일정.*시간이 더 깁니다/u,ja:/2024-03-09の予定.*時間は長くなります/u}[lang]);
   assert.doesNotMatch(await duration.innerText(),/unchecked|확인하지 못한|未確認/u);
   const note=panel.locator('[data-date-duration-share-contrast=equal-share-different-time]');
   assert.equal(await note.getAttribute('data-date-elapsed-order'),'first');
   assert.equal(await note.getAttribute('data-date-share-order'),'equal');
   const aligned=panel.locator('[data-date-rule-aligned-prefix=first]');
   assert.deepEqual(await aligned.evaluate(e=>[e.dataset.prefixMs,e.dataset.commonMs,e.dataset.tailMs,e.dataset.tailMatchedMs]),
    ['14400000','14400000','3600000','3600000']);
   assert.match(await aligned.innerText(),{en:/only the 2024-03-09 booking continued/u,ko:/이후에는 2024-03-09 일정만 이어집니다/u,
    ja:/その後は2024-03-09の予定だけが続きます/u}[lang]);
   assert.ok(await aligned.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
   assert.match(await note.innerText(),{en:/matched time differs.*same share/u,ko:/시간은 서로 다르지만.*비율은 같습니다/u,ja:/時間の長さは異なりますが.*割合は同じ/u}[lang]);
   for(const [side,hours] of [['first',5],['second',4]]){
    const entry=panel.locator('[data-date-window-share-side='+side+']');
    assert.equal(await entry.getAttribute('data-window-ms'),String(hours*3600000));
    assert.equal(await entry.getAttribute('data-observed-ms'),String(hours*3600000));
   }
  }finally{await c.close();}
 }
 console.log('Date Selection distinguishes 5 and 4 hours of exact matching with the same full window share in three languages.');

 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const ctx=await browser.newContext({viewport:{width,height:850}});
  try{
   await ctx.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await ctx.newPage();p.setDefaultTimeout(14000);
   await p.goto(base+'/date-selection.html');await settled(p,lang);
   const birth=p.locator('#chart-form');
   await birth.locator('#birth-date').fill('1994-03-18');
   await birth.locator('[name=zone]').selectOption('Asia/Seoul');
   if(await birth.locator('#birth-time-unknown').isChecked())await birth.locator('#birth-time-unknown').uncheck();
   await birth.locator('#birth-time').fill('10:10');
   await birth.locator('.chart-settings-open').click();
   const natal=birth.locator('#chart-settings');
   await natal.locator('[name=dayRule]').selectOption('midnight');
   await natal.locator('.chart-settings-apply').click();
   if((await p.locator('#date-chart-mode').getAttribute('data-date-basis'))!=='ready')await birth.locator('button[type=submit]').click();
   const form=p.locator('#date-review-form');
   for(const [name,value] of [['start','2024-10-24'],['end','2024-11-02'],['time','23:00']]){
    await form.locator('[name='+name+']').fill(value);
   }
   await form.locator('[name=zone]').selectOption('America/New_York');
   await form.locator('.date-review-settings-open').click();
   const settings=form.locator('#date-review-settings');
   for(const key of ['date-time-options','date-position-options']){
    const section=settings.locator('#'+key);
    if(!await section.evaluate(e=>e.open))await section.locator(':scope > summary').click();
   }
   await settings.locator('[name=windowEnd]').fill('03:00');
   await settings.locator('[name=endDayOffset]').selectOption('1');
   await settings.locator('[name=position]').selectOption('day');
   await settings.locator('.chart-settings-apply').click();await settings.waitFor({state:'hidden'});
   await form.locator('button[type=submit]').click();
   const pair=p.locator('#paired-date-rules');
   await pair.evaluate(e=>{for(let x=e;x;x=x.parentElement)if(x.tagName==='DETAILS')x.open=true;});
   const first=pair.locator('[name=pairDateFirst]'),second=pair.locator('[name=pairDateSecond]');
   await first.selectOption('2024-10-24');await second.selectOption('2024-11-02');
   await pair.locator('button[type=submit]').click();
   const panel=pair.locator('[data-occupied-date-rule-durations]');
   if(!await panel.evaluate(e=>e.open))await panel.locator(':scope > summary').click();
   const picker=panel.locator('[data-occupied-date-rule-picker] select');
   const rule=await picker.locator('option[data-rule=six-clash][data-natal=Myo][data-observed=Yu]').getAttribute('value');
   await picker.selectOption(rule);
   const proof=panel.locator('[data-date-rule-aligned-prefix]');
   const check=async side=>{
    assert.deepEqual(await proof.evaluate(e=>[e.dataset.dateRuleAlignedPrefix,e.dataset.prefixMs,e.dataset.commonMs,e.dataset.tailMs,e.dataset.tailMatchedMs]),
     [side,'14400000','0','3600000','0']);
    assert.ok(await proof.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
   };
   const tail=proof.locator('[data-checked-no-tail-match]');
   const wording={en:/No match in that extra/u,ko:/그 구간에서는 성립하지 않았습니다/u,ja:/その時間帯には成立しませんでした/u};
   await check('second');
   assert.match(await tail.innerText(),wording[lang]);
   const next={en:'ko',ko:'ja',ja:'en'}[lang];
   await p.locator('#site-locale').selectOption(next);await settled(p,next);
   await check('second');
   assert.match(await tail.innerText(),wording[next]);
   await first.selectOption('2024-11-02');await second.selectOption('2024-10-24');
   await pair.locator('button[type=submit]').click();
   if(!await panel.evaluate(e=>e.open))await panel.locator(':scope > summary').click();
   await picker.selectOption(rule);
   await check('first');
   assert.match(await tail.innerText(),wording[next]);
   await assertLanguage(p,next,'date-selection.html');
  }finally{await ctx.close();}
 }
 console.log('Date Selection separates a checked common prefix from a longer extra hour with no match in six locale and width contexts.');

 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const ctx=await browser.newContext({viewport:{width,height:850}});
  try{
   await ctx.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await ctx.newPage();p.setDefaultTimeout(14000);
   await p.goto(base+'/date-selection.html');await settled(p,lang);
   const birth=p.locator('#chart-form');
   await birth.locator('#birth-date').fill('1994-03-18');
   await birth.locator('[name=zone]').selectOption('Asia/Seoul');
   if(await birth.locator('#birth-time-unknown').isChecked())await birth.locator('#birth-time-unknown').uncheck();
   await birth.locator('#birth-time').fill('10:10');
   await birth.locator('.chart-settings-open').click();
   const natal=birth.locator('#chart-settings');
   await natal.locator('[name=dayRule]').selectOption('midnight');
   await natal.locator('.chart-settings-apply').click();
   if((await p.locator('#date-chart-mode').getAttribute('data-date-basis'))!=='ready')await birth.locator('button[type=submit]').click();
   const form=p.locator('#date-review-form');
   for(const [name,value] of [['start','2024-10-24'],['end','2024-11-02'],['time','23:00']]){
    await form.locator('[name='+name+']').fill(value);
   }
   await form.locator('[name=zone]').selectOption('America/New_York');
   await form.locator('.date-review-settings-open').click();
   const settings=form.locator('#date-review-settings');
   for(const key of ['date-time-options','date-position-options']){
    const section=settings.locator('#'+key);
    if(!await section.evaluate(e=>e.open))await section.locator(':scope > summary').click();
   }
   await settings.locator('[name=windowEnd]').fill('03:00');
   await settings.locator('[name=endDayOffset]').selectOption('1');
   await settings.locator('[name=position]').selectOption('day');
   await settings.locator('.chart-settings-apply').click();await settings.waitFor({state:'hidden'});
   await form.locator('button[type=submit]').click();
   const pair=p.locator('#paired-date-rules');
   await pair.evaluate(e=>{for(let x=e;x;x=x.parentElement)if(x.tagName==='DETAILS')x.open=true;});
   const first=pair.locator('[name=pairDateFirst]'),second=pair.locator('[name=pairDateSecond]');
   await first.selectOption('2024-10-24');await second.selectOption('2024-11-02');
   await pair.locator('button[type=submit]').click();
   const panel=pair.locator('[data-occupied-date-rule-durations]');
   if(!await panel.evaluate(e=>e.open))await panel.locator(':scope > summary').click();
   const picker=panel.locator('[data-occupied-date-rule-picker] select');
   const rule=await picker.locator('option[data-rule=six-clash][data-natal=Myo][data-observed=Yu]').getAttribute('value');
   await picker.selectOption(rule);
   const source=panel.locator('[data-occupied-date-rule-sources=first]');
   await source.locator(':scope > summary').click();
   assert.equal(await source.evaluate(e=>e.open),true);
   await first.selectOption('2024-11-02');await second.selectOption('2024-10-24');
   await pair.locator('button[type=submit]').click();
   await pair.locator('[data-date-pair-applied="2024-11-02,2024-10-24"]').waitFor();
   assert.equal(await panel.evaluate(e=>e.open),true);
   let selected=picker.locator('option:checked');
   assert.deepEqual(await selected.evaluate(e=>[e.dataset.axis,e.dataset.rule,e.dataset.natal,e.dataset.observed]),['branch','six-clash','Myo','Yu']);
   const trace=panel.locator('[data-occupied-date-rule-sources=second]');
   assert.equal(await trace.evaluate(e=>e.open),true);
   assert.equal(await panel.locator('[data-occupied-date-rule-side=second]').getAttribute('data-elapsed-ms'),'3600000');
   assert.equal(await panel.locator('[data-occupied-date-rule-side=first]').getAttribute('data-elapsed-ms'),'0');
   const next={en:'ko',ko:'ja',ja:'en'}[lang];
   await p.locator('#site-locale').selectOption(next);await settled(p,next);
   assert.equal(await trace.evaluate(e=>e.open),true);
   assert.equal(await selected.getAttribute('data-rule'),'six-clash');
   await first.selectOption('2024-10-25');
   await pair.locator('button[type=submit]').click();
   await pair.locator('[data-date-pair-applied="2024-10-25,2024-10-24"]').waitFor();
   assert.equal(await panel.evaluate(e=>e.open),false);
   assert.equal(await picker.inputValue(),'');
   await assertLanguage(p,next,'date-selection.html');
  }finally{await ctx.close();}
 }
 console.log('Date Selection keeps the exact rule and the same underlying date trace when reversing dates in six locale and width contexts.');



 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const c=await browser.newContext({viewport:{width,height:850}});
  try{
   await c.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await c.newPage();await p.goto(base+'/date-review-guide.html#exact-time-and-window-share');await settled(p,lang);
   await p.locator('#exact-time-and-window-share a').click();await settled(p,lang);
   await p.locator('#worked-date-example').waitFor();
   await p.locator('#chart-form button[type=submit]').click();
   const form=p.locator('#date-review-form'),pair=p.locator('#paired-date-rules');
   const cases=[
    {time:'02:15',end:'03:15',issue:'clock-gap',text:{en:/start time did not occur/u,ko:/시작 시각이 없었습니다/u,ja:/開始時刻が存在しません/u}},
    {time:'01:30',end:'02:15',issue:'end-clock-gap',text:{en:/finish time did not occur/u,ko:/종료 시각이 없었습니다/u,ja:/終了時刻が存在しません/u}},
   ];
   for(const entry of cases){
    await form.locator('[name=time]').fill(entry.time);
    await form.locator('.date-review-settings-open').click();
    const dialog=form.locator('#date-review-settings'),times=dialog.locator('#date-time-options');
    if(!await times.evaluate(e=>e.open))await times.locator(':scope > summary').click();
    await dialog.locator('[name=windowEnd]').fill(entry.end);
    await dialog.locator('.chart-settings-apply').click();await dialog.waitFor({state:'hidden'});
    await form.locator('button[type=submit]').click();
    await pair.locator('[name=pairDateFirst]').evaluate(e=>{for(let x=e;x;x=x.parentElement)if(x.tagName==='DETAILS')x.open=true;});
    await pair.locator('[name=pairDateFirst]').selectOption('2024-03-09');
    await pair.locator('[name=pairDateSecond]').selectOption('2024-03-10');
    await pair.locator('button[type=submit]').click();
    const panel=pair.locator('[data-paired-occupied-days]');
    await panel.locator(':scope > summary').click();
    const missing=panel.locator('[data-paired-occupied-unchecked-side=second]');
    assert.equal(await missing.getAttribute('data-reason'),entry.issue);
    assert.match(await missing.innerText(),entry.text[lang]);
    assert.ok(await panel.locator('[data-paired-occupied-sequence=first]').isVisible());
    assert.equal(await panel.locator('[data-paired-occupied-elapsed=second][data-elapsed-ms]').count(),0);
    assert.ok(await panel.locator('[data-paired-occupied-status=second-window-unchecked]').count());
   }
   const birthOptions=p.locator('#date-birth-options');
   if(!await birthOptions.evaluate(e=>e.open))await birthOptions.locator(':scope > summary').click();
   if(!await p.locator('#birth-time-unknown').isChecked())await p.locator('#birth-time-unknown').check();
   assert.equal(await p.locator('#birth-time').inputValue(),'');
   await p.locator('#chart-form button[type=submit]').click();
   await form.locator('[name=time]').fill('00:30');
   await form.locator('.date-review-settings-open').click();
   const dialog=form.locator('#date-review-settings');
   const opts=dialog.locator('#date-position-options');
   if(!await opts.evaluate(e=>e.open))await opts.locator(':scope > summary').click();
   await dialog.locator('[name=position]').selectOption('hour');
   await dialog.locator('.chart-settings-apply').click();await dialog.waitFor({state:'hidden'});
   await form.locator('button[type=submit]').click();
   await pair.locator('[name=pairDateFirst]').evaluate(e=>{for(let x=e;x;x=x.parentElement)if(x.tagName==='DETAILS')x.open=true;});
   await pair.locator('[name=pairDateFirst]').selectOption('2024-03-09');
   await pair.locator('[name=pairDateSecond]').selectOption('2024-03-10');
   await pair.locator('button[type=submit]').click();
   const branches=pair.locator('[data-conditional-date-dual-contacts=hour]');
   await branches.locator(':scope > summary').click();
   assert.equal(await branches.getAttribute('data-conditional-dual-checked-side'),'first');
   assert.deepEqual(await branches.locator('[data-conditional-dual-group]').evaluateAll(rows=>rows.map(e=>[
    e.dataset.conditionalDualGroup,e.dataset.count,
   ])),[['seen','5'],['notSeen','7']]);
   assert.match(await branches.innerText(),{en:/not treated as a non-match/u,ko:/해당 없음으로 세지 않습니다/u,ja:/該当なしとは数えません/u}[lang]);
   await branches.locator('[data-conditional-dual-branch]').selectOption('Sa');
   assert.ok(await branches.locator('[data-date-dual-side=first] [data-elapsed-ms]').count());
   assert.equal(await branches.locator('[data-date-dual-side=second] [data-elapsed-ms]').count(),0);
  }finally{await c.close();}
 }
 console.log('Date Selection distinguishes both clock failures and preserves conditional evidence on the checked window in all locales.');

 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const c=await browser.newContext({viewport:{width,height:850}});
  try{
   await c.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await c.newPage();p.setDefaultTimeout(12000);
   await p.goto(base+'/date-selection.html');await settled(p,lang);
   const birth=p.locator('#chart-form'),f=p.locator('#date-review-form'),pair=p.locator('#paired-date-rules');
   await birth.locator('#birth-date').fill('1998-03-18');
   await birth.locator('[name=zone]').selectOption('Asia/Seoul');
   const ensureOpen=async el=>{if(!await el.evaluate(e=>e.open))await el.locator(':scope > summary').click();};
   await ensureOpen(p.locator('#date-birth-options'));
   const unknown=birth.locator('#birth-time-unknown');
   if(await unknown.isChecked())await unknown.uncheck();
   await birth.locator('#birth-time').fill('10:10');
   await birth.locator('.chart-settings-open').click();
   const bs=p.locator('#chart-settings');
   await bs.locator('[name=dayRule]').selectOption('midnight');
   await bs.locator('.chart-settings-apply').click();
   if((await p.locator('#date-chart-mode').getAttribute('data-date-basis'))!=='ready')await birth.locator('button[type=submit]').click();
   const a='2026-01-22',b='2026-02-04';
   await f.locator('[name=zone]').selectOption('Asia/Seoul');
   await f.locator('[name=start]').fill(a);await f.locator('[name=end]').fill(b);
   await f.locator('[name=time]').fill('23:00');
   await f.locator('.date-review-settings-open').click();
   const settings=f.locator('#date-review-settings'),time=settings.locator('#date-time-options');
   await ensureOpen(time);
   const anchor=settings.locator('#date-position-options');await ensureOpen(anchor);
   await anchor.locator('[name=position]').selectOption('hour');
   await settings.locator('[name=windowEnd]').fill('01:00');
   await settings.locator('[name=endDayOffset]').selectOption('1');
   await settings.locator('.chart-settings-apply').click();
   await settings.waitFor({state:'hidden'});
   await f.locator('button[type=submit]').click();
   async function compare(first,second){
    await pair.locator('[name=pairDateFirst]').evaluate(e=>{for(let x=e;x;x=x.parentElement)if(x.tagName==='DETAILS')x.open=true;});
    await pair.locator('[name=pairDateFirst]').selectOption(first);
    await pair.locator('[name=pairDateSecond]').selectOption(second);
    await pair.locator('button[type=submit]').click();
   }
   const out=pair.locator('[data-date-dual-contacts]');
   const summary=out.locator("[data-equal-coexistence-contrast=branch]");
   const breakdown=()=>summary.locator('[data-equal-coexistence-side]').evaluateAll(rows=>rows.map(r=>[r.dataset.equalCoexistenceSide,r.dataset.sameMs,r.dataset.separateMs]));
   const known=[['first','3600000','0'],['second','0','3600000']];
   await compare(a,b);await ensureOpen(out);
   const crossed=out.locator('[data-date-crossed-contacts=branch]');
   const crossedWords={en:/same elapsed offsets.*same sign pair.*different pairs/u,ko:/시작점을 맞춰.*같은 글자 쌍.*서로 다른 글자 쌍/us,ja:/同じ経過|開始から同じ位置.*同じ組み合わせ.*別々の組み合わせ/us};
   const crossRows=()=>crossed.locator('[data-date-crossed-offset]').evaluateAll(rows=>rows.map(v=>[v.dataset.dateCrossedOffset,v.dataset.firstContact,v.dataset.secondContact]));
   const expectedCross=[['0:3600000','same-contact','different-contacts']];
   assert.equal(await crossed.getAttribute('data-elapsed-ms'),'3600000');
   assert.deepEqual(await crossRows(),expectedCross);
   assert.match(await crossed.innerText(),crossedWords[lang]);
   assert.deepEqual(await breakdown(),known);
   assert.equal(await summary.getAttribute('data-elapsed-ms'),'3600000');
   const localized={en:/Both windows contain.*how long both come from the same sign pair/u,ko:/두 시간대 모두 두 관계가.*시간은 다릅니다/u,ja:/二つの関係が重なる長さは.*長さは異なります/us};
   assert.match(await summary.innerText(),localized[lang]);
   const next={en:'ko',ko:'ja',ja:'en'}[lang];await p.locator('#site-locale').selectOption(next);await settled(p,next);
   assert.match(await summary.innerText(),localized[next]);
   assert.match(await crossed.innerText(),crossedWords[next]);
   assert.ok(await summary.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
   await compare(b,a);await ensureOpen(out);
   assert.deepEqual(await breakdown(),[['first','0','3600000'],['second','3600000','0']]);
   assert.deepEqual(await crossRows(),[['0:3600000','different-contacts','same-contact']]);
   await ensureOpen(p.locator('#date-birth-options'));await unknown.check();
   await birth.locator('button[type=submit]').click();await f.locator('button[type=submit]').click();
   await compare(a,b);
   const conditional=pair.locator('[data-conditional-date-dual-contacts=hour]');await ensureOpen(conditional);
   assert.equal(await summary.count(),0);
   assert.equal(await crossed.count(),0);
   await conditional.locator('[data-conditional-dual-branch]').selectOption('Sa');
   assert.deepEqual(await breakdown(),known);
   assert.equal(await birth.locator('#birth-time').inputValue(),'');
   assert.deepEqual(await crossRows(),expectedCross);
   {
   await p.goto(base+'/date-selection.html');await settled(p,lang);
   const birth=p.locator('#chart-form'),f=p.locator('#date-review-form'),pair=p.locator('#paired-date-rules');
   await birth.locator('#birth-date').fill('1994-11-18');
   await birth.locator('[name=zone]').selectOption('Asia/Seoul');
   const ensureOpen=async el=>{if(!await el.evaluate(e=>e.open))await el.locator(':scope > summary').click();};
   await ensureOpen(p.locator('#date-birth-options'));
   const unknown=birth.locator('#birth-time-unknown');
   if(await unknown.isChecked())await unknown.uncheck();
   await birth.locator('#birth-time').fill('10:10');
   await birth.locator('.chart-settings-open').click();
   const bs=p.locator('#chart-settings');
   await bs.locator('[name=dayRule]').selectOption('midnight');
   await bs.locator('.chart-settings-apply').click();
   if((await p.locator('#date-chart-mode').getAttribute('data-date-basis'))!=='ready')await birth.locator('button[type=submit]').click();
   const a='2026-03-04',b='2026-03-07';
   await f.locator('[name=zone]').selectOption('America/New_York');
   await f.locator('[name=start]').fill(a);await f.locator('[name=end]').fill(b);
   await f.locator('[name=time]').fill('23:00');
   await f.locator('.date-review-settings-open').click();
   const settings=f.locator('#date-review-settings'),time=settings.locator('#date-time-options');
   await ensureOpen(time);
   const anchor=settings.locator('#date-position-options');await ensureOpen(anchor);
   await anchor.locator('[name=position]').selectOption('month');
   await settings.locator('[name=windowEnd]').fill('04:00');
   await settings.locator('[name=endDayOffset]').selectOption('1');
   await settings.locator('.chart-settings-apply').click();
   await settings.waitFor({state:'hidden'});
   await f.locator('button[type=submit]').click();
   async function compare(first,second){
    await pair.locator('[name=pairDateFirst]').evaluate(e=>{for(let x=e;x;x=x.parentElement)if(x.tagName==='DETAILS')x.open=true;});
    await pair.locator('[name=pairDateFirst]').selectOption(first);
    await pair.locator('[name=pairDateSecond]').selectOption(second);
    await pair.locator('button[type=submit]').click();
   }
   const out=pair.locator('[data-date-dual-contacts]');
   await compare(a,b);await ensureOpen(out);
   const crossed=out.locator('[data-date-crossed-contacts=branch]');
   const words={en:/first 4 (?:hr|hours).*extra time has no counterpart/us,
    ko:/시작 후 4시간까지만.*남은 시간은 비교에서 제외/us,
    ja:/開始から4時間まで.*比較に含めていません/us};
   const crossRows=()=>crossed.locator('[data-date-crossed-offset]').evaluateAll(rows=>rows.map(v=>[v.dataset.dateCrossedOffset,v.dataset.firstContact,v.dataset.secondContact]));
   assert.equal(await crossed.getAttribute('data-shared-prefix-ms'),'14400000');
   assert.equal(await crossed.getAttribute('data-elapsed-ms'),'10800000');
   assert.deepEqual(await crossRows(),[['3600000:14400000','same-contact','different-contacts']]);
   assert.match(await crossed.innerText(),words[lang]);
   const next={en:'ko',ko:'ja',ja:'en'}[lang];await p.locator('#site-locale').selectOption(next);await settled(p,next);
   assert.match(await crossed.innerText(),words[next]);
   assert.ok(await crossed.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
   await compare(b,a);await ensureOpen(out);
   assert.deepEqual(await crossRows(),[['3600000:14400000','different-contacts','same-contact']]);
   assert.equal(await crossed.getAttribute('data-shared-prefix-ms'),'14400000');
   {
   await p.goto(base+'/date-selection.html');await settled(p,lang);
   const birth=p.locator('#chart-form'),f=p.locator('#date-review-form'),pair=p.locator('#paired-date-rules');
   await birth.locator('#birth-date').fill('1994-11-18');
   await birth.locator('[name=zone]').selectOption('Asia/Seoul');
   const ensureOpen=async el=>{if(!await el.evaluate(e=>e.open))await el.locator(':scope > summary').click();};
   await ensureOpen(p.locator('#date-birth-options'));
   const unknown=birth.locator('#birth-time-unknown');
   if(await unknown.isChecked())await unknown.uncheck();
   await birth.locator('#birth-time').fill('10:10');
   await birth.locator('.chart-settings-open').click();
   const bs=p.locator('#chart-settings');
   await bs.locator('[name=dayRule]').selectOption('midnight');
   await bs.locator('.chart-settings-apply').click();
   if((await p.locator('#date-chart-mode').getAttribute('data-date-basis'))!=='ready')await birth.locator('button[type=submit]').click();
   const a='2026-09-30',b='2026-10-03';
   await f.locator('[name=zone]').selectOption('Australia/Lord_Howe');
   await f.locator('[name=start]').fill(a);await f.locator('[name=end]').fill(b);
   await f.locator('[name=time]').fill('23:00');
   await f.locator('.date-review-settings-open').click();
   const settings=f.locator('#date-review-settings'),time=settings.locator('#date-time-options');
   await ensureOpen(time);
   const anchor=settings.locator('#date-position-options');await ensureOpen(anchor);
   await anchor.locator('[name=position]').selectOption('hour');
   await settings.locator('[name=windowEnd]').fill('04:00');
   await settings.locator('[name=endDayOffset]').selectOption('1');
   await settings.locator('.chart-settings-apply').click();
   await settings.waitFor({state:'hidden'});
   await f.locator('button[type=submit]').click();
   async function compare(first,second){
    await pair.locator('[name=pairDateFirst]').evaluate(e=>{for(let x=e;x;x=x.parentElement)if(x.tagName==='DETAILS')x.open=true;});
    await pair.locator('[name=pairDateFirst]').selectOption(first);
    await pair.locator('[name=pairDateSecond]').selectOption(second);
    await pair.locator('button[type=submit]').click();
   }
   const out=pair.locator('[data-date-dual-contacts]');
   await compare(a,b);await ensureOpen(out);
   const crossed=out.locator('[data-date-crossed-contacts=branch]');
   assert.equal(await crossed.getAttribute('data-shared-prefix-ms'),'16200000');
   assert.equal(await crossed.getAttribute('data-elapsed-ms'),'12600000');
   const prefix=out.locator('[data-date-dual-comparable-prefix=branch]');
   assert.equal(await prefix.getAttribute('data-tail-matched-ms'),'1800000');
   const tail=prefix.locator('[data-date-dual-tail-witnesses=branch]');
   const words={en:/Evidence in the longer booking only/u,ko:/긴 일정의 남은 구간에서 확인한 근거/u,ja:/長い方の予定だけにある時間の根拠/u};
   const check=async (l,side)=>{
    assert.equal(await tail.getAttribute('data-side'),side);
    const span=tail.locator('[data-date-dual-tail-span=same-contact]');
    assert.equal(await span.count(),1);
    assert.equal(await span.getAttribute('data-offset'),'16200000:18000000');
    assert.equal(await span.getAttribute('data-elapsed-ms'),'1800000');
    assert.deepEqual(await span.locator('time').evaluateAll(es=>es.map(e=>e.dateTime)),['2026-09-30T17:00:00.000Z','2026-09-30T17:30:00.000Z']);
    const witness=span.locator('[data-date-dual-tail-signs="Sa:Sin"]');
    assert.equal(await witness.count(),1);
    assert.deepEqual(await witness.locator('a').evaluateAll(es=>es.map(e=>new URL(e.href).hash)),
     ['#six-harmony','#six-break','#punishment-pair']);
    assert.match(await tail.innerText(),words[l]);
    assert.ok(await tail.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
   };
   await check(lang,'first');
   const next={en:'ko',ko:'ja',ja:'en'}[lang];await p.locator('#site-locale').selectOption(next);await settled(p,next);
   await check(next,'first');
   await compare(b,a);await ensureOpen(out);await check(next,'second');
   }
   }

   {
   await p.locator('#site-locale').selectOption(lang);await settled(p,lang);
   await p.goto(base+'/date-selection.html');await settled(p,lang);
   const birth=p.locator('#chart-form'),f=p.locator('#date-review-form'),pair=p.locator('#paired-date-rules');
   await birth.locator('#birth-date').fill('1998-03-18');
   await birth.locator('[name=zone]').selectOption('Asia/Seoul');
   const ensureOpen=async el=>{if(!await el.evaluate(e=>e.open))await el.locator(':scope > summary').click();};
   await ensureOpen(p.locator('#date-birth-options'));
   const unknown=birth.locator('#birth-time-unknown');
   if(await unknown.isChecked())await unknown.uncheck();
   await birth.locator('#birth-time').fill('10:10');
   await birth.locator('.chart-settings-open').click();
   const bs=p.locator('#chart-settings');
   await bs.locator('[name=dayRule]').selectOption('midnight');
   await bs.locator('.chart-settings-apply').click();
   if((await p.locator('#date-chart-mode').getAttribute('data-date-basis'))!=='ready')await birth.locator('button[type=submit]').click();
   const a='2026-01-26',b='2026-02-04';
   await f.locator('[name=zone]').selectOption('Asia/Seoul');
   await f.locator('[name=start]').fill(a);await f.locator('[name=end]').fill(b);
   await f.locator('[name=time]').fill('23:00');
   await f.locator('.date-review-settings-open').click();
   const settings=f.locator('#date-review-settings'),time=settings.locator('#date-time-options');
   await ensureOpen(time);
   const anchor=settings.locator('#date-position-options');await ensureOpen(anchor);
   await anchor.locator('[name=position]').selectOption('day');
   await settings.locator('[name=windowEnd]').fill('01:00');
   await settings.locator('[name=endDayOffset]').selectOption('1');
   await settings.locator('.chart-settings-apply').click();
   await settings.waitFor({state:'hidden'});
   await f.locator('button[type=submit]').click();
   async function compare(first,second){
    await pair.locator('[name=pairDateFirst]').evaluate(e=>{for(let x=e;x;x=x.parentElement)if(x.tagName==='DETAILS')x.open=true;});
    await pair.locator('[name=pairDateFirst]').selectOption(first);
    await pair.locator('[name=pairDateSecond]').selectOption(second);
    await pair.locator('button[type=submit]').click();
   }
   const out=pair.locator('[data-date-dual-contacts]');
   await compare(a,b);await ensureOpen(out);
   const detail=out.locator('[data-date-swapped-dual-periods=stem]');
   const note={en:/the two sign pairs and their rules stay the same, but they trade source periods/u,
    ko:/두 글자 쌍과 관계는 그대로지만 그 관계가 나타나는 운이 서로 바뀝니다/u,
    ja:/二つの組み合わせと規則は同じですが、根拠となる運が入れ替わります/u};
   const results=()=>detail.locator('[data-date-swapped-dual-rule]').evaluateAll(rows=>rows.map(e=>
    [e.dataset.dateSwappedDualRule,e.dataset.firstPeriod,e.dataset.secondPeriod]));
   const exact=[['stem-combination','wolun','ilun'],['stem-clash','ilun','wolun']];
   const check=async(l,expected)=>{
    assert.equal(await detail.getAttribute('data-elapsed-ms'),'3600000');
    assert.equal(await detail.locator('[data-date-swapped-dual-offset]').getAttribute('data-date-swapped-dual-offset'),'0:3600000');
    assert.deepEqual(await results(),expected);
    assert.match(await detail.innerText(),note[l]);
    assert.equal(await detail.locator('a[href*="#"]').count(),2);
    assert.ok(await detail.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
   };
   await check(lang,exact);
   const next={en:'ko',ko:'ja',ja:'en'}[lang];
   await p.locator('#site-locale').selectOption(next);await settled(p,next);
   await ensureOpen(out);await check(next,exact);
   await compare(b,a);await ensureOpen(out);
   await check(next,exact.map(([rule,first,second])=>[rule,second,first]));
   }

   {
   await p.locator('#site-locale').selectOption(lang);await settled(p,lang);
   await p.goto(base+'/date-selection.html');await settled(p,lang);
   const birth=p.locator('#chart-form'),f=p.locator('#date-review-form'),pair=p.locator('#paired-date-rules');
   await birth.locator('#birth-date').fill('1998-03-18');
   await birth.locator('[name=zone]').selectOption('Asia/Seoul');
   const ensureOpen=async el=>{if(!await el.evaluate(e=>e.open))await el.locator(':scope > summary').click();};
   await ensureOpen(p.locator('#date-birth-options'));
   const unknown=birth.locator('#birth-time-unknown');
   if(!await unknown.isChecked())await unknown.check();
   await birth.locator('.chart-settings-open').click();
   const bs=p.locator('#chart-settings');
   await bs.locator('[name=dayRule]').selectOption('late-rat');
   await bs.locator('.chart-settings-apply').click();
   if((await p.locator('#date-chart-mode').getAttribute('data-date-basis'))!=='ready')await birth.locator('button[type=submit]').click();
   const a='2026-01-26',b='2026-02-04';
   await f.locator('[name=zone]').selectOption('Asia/Seoul');
   await f.locator('[name=start]').fill(a);await f.locator('[name=end]').fill(b);
   await f.locator('[name=time]').fill('08:00');
   await f.locator('.date-review-settings-open').click();
   const settings=f.locator('#date-review-settings'),time=settings.locator('#date-time-options');
   await ensureOpen(time);
   const anchor=settings.locator('#date-position-options');await ensureOpen(anchor);
   await anchor.locator('[name=position]').selectOption('day');
   await settings.locator('[name=windowEnd]').fill('12:00');
   await settings.locator('[name=endDayOffset]').selectOption('0');
   await settings.locator('.chart-settings-apply').click();
   await settings.waitFor({state:'hidden'});
   await f.locator('button[type=submit]').click();
   async function compare(first,second){
    await pair.locator('[name=pairDateFirst]').evaluate(e=>{for(let x=e;x;x=x.parentElement)if(x.tagName==='DETAILS')x.open=true;});
    await pair.locator('[name=pairDateFirst]').selectOption(first);
    await pair.locator('[name=pairDateSecond]').selectOption(second);
    await pair.locator('button[type=submit]').click();
   }
   await compare(a,b);
   const panel=pair.locator('[data-conditional-date-stem-swaps]');
   const aggregate=pair.locator('[data-date-swapped-dual-periods=stem]');
   assert.equal(await aggregate.count(),0);
   const title={en:/exchange depends on the possible Day Stem/u,ko:/일간 후보에 따라 달라지는 비교/u,ja:/日干候補によって異なる比較結果/u};
   const notSeen={en:/no such exchange under this Day Stem/u,ko:/같은 교환이 확인되지 않습니다/u,ja:/同じ入れ替わりは確認できません/u};
   const assertBoth=async l=>{
    assert.match(await panel.innerText(),title[l]);
    assert.equal(await panel.getAttribute('data-total-cases'),'13');
    const yes=panel.locator('[data-conditional-date-stem-swap=Gap]'),no=panel.locator('[data-conditional-date-stem-swap=Eul]');
    assert.deepEqual(await panel.locator('[data-conditional-date-stem-swap]').evaluateAll(rows=>rows.map(e=>
     [e.dataset.conditionalDateStemSwap,e.dataset.caseCount,e.dataset.exchangeStatus])),[['Gap','12','verified'],['Eul','1','not-observed']]);
    assert.equal(await yes.getAttribute('data-elapsed-ms'),'14400000');
    assert.equal(await yes.locator('[data-conditional-date-stem-offset]').getAttribute('data-conditional-date-stem-offset'),'0:14400000');
    assert.match(await no.innerText(),notSeen[l]);
    assert.equal(await no.locator('a').count(),0);
    assert.equal(await aggregate.count(),0);
    assert.equal(await birth.locator('#birth-time').inputValue(),'');
    assert.ok(await panel.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
   };
   await assertBoth(lang);
   const next={en:'ko',ko:'ja',ja:'en'}[lang];await p.locator('#site-locale').selectOption(next);await settled(p,next);
   await assertBoth(next);
   await ensureOpen(p.locator('#date-birth-options'));
   await birth.locator('.chart-settings-open').click();
   await bs.locator('[name=dayRule]').selectOption('midnight');
   await bs.locator('.chart-settings-apply').click();
   await birth.locator('button[type=submit]').click();
   await f.locator('button[type=submit]').click();
   await compare(a,b);
   assert.equal(await panel.count(),0);
   assert.equal(await aggregate.getAttribute('data-elapsed-ms'),'14400000');
   assert.equal(await birth.locator('#birth-time').inputValue(),'');
   }
   {
   await p.goto(base+'/date-selection.html');await settled(p,lang);
   const birth=p.locator('#chart-form'),f=p.locator('#date-review-form'),pair=p.locator('#paired-date-rules');
   await birth.locator('#birth-date').fill('1994-03-09');
   await birth.locator('[name=zone]').selectOption('Asia/Seoul');
   const ensureOpen=async el=>{if(!await el.evaluate(e=>e.open))await el.locator(':scope > summary').click();};
   await ensureOpen(p.locator('#date-birth-options'));
   const unknown=birth.locator('#birth-time-unknown');
   if(await unknown.isChecked())await unknown.uncheck();
   await birth.locator('#birth-time').fill('10:10');
   await birth.locator('.chart-settings-open').click();
   const bs=p.locator('#chart-settings');
   await bs.locator('[name=dayRule]').selectOption('midnight');
   await bs.locator('.chart-settings-apply').click();
   if((await p.locator('#date-chart-mode').getAttribute('data-date-basis'))!=='ready')await birth.locator('button[type=submit]').click();
   const a='2024-10-23',b='2024-10-25';
   await f.locator('[name=zone]').selectOption('Asia/Seoul');
   await f.locator('[name=start]').fill(a);await f.locator('[name=end]').fill(b);
   await f.locator('[name=time]').fill('23:00');
   await f.locator('.date-review-settings-open').click();
   const settings=f.locator('#date-review-settings'),time=settings.locator('#date-time-options');
   await ensureOpen(time);
   const anchor=settings.locator('#date-position-options');await ensureOpen(anchor);
   await anchor.locator('[name=position]').selectOption('month');
   await settings.locator('[name=windowEnd]').fill('01:00');
   await settings.locator('[name=endDayOffset]').selectOption('1');
   await settings.locator('.chart-settings-apply').click();
   await settings.waitFor({state:'hidden'});
   await f.locator('button[type=submit]').click();
   async function compare(first,second){
    await pair.locator('[name=pairDateFirst]').evaluate(e=>{for(let x=e;x;x=x.parentElement)if(x.tagName==='DETAILS')x.open=true;});
    await pair.locator('[name=pairDateFirst]').selectOption(first);
    await pair.locator('[name=pairDateSecond]').selectOption(second);
    await pair.locator('button[type=submit]').click();
   }
   const out=pair.locator('[data-date-dual-contacts]');
   await compare(a,b);await ensureOpen(out);
   const note=out.locator('[data-date-daily-shared-base=branch]');
   const words={en:'Same underlying pairs, different daily evidence',ko:'공통 근거는 같고 일운만 다를 때',ja:'共通の根拠は同じで、日運だけが異なるとき'};
   const slot=x=>note.locator('[data-date-daily-offset="'+x+'"]');
   const witness=(row,selector)=>row.locator(selector+' [data-date-daily-witness]').evaluateAll(es=>
    es.map(e=>[e.dataset.dateDailyWitness,e.dataset.observed,e.dataset.level,e.dataset.repeatsBase??null]));
   const check=async(l,first,second)=>{
    await ensureOpen(note);assert.equal(await note.locator(':scope > summary').innerText(),words[l]);
    assert.equal(await note.getAttribute('data-elapsed-ms'),'7200000');
    const a=slot('0:3600000'),b=slot('3600000:7200000');
    for(const row of [a,b])assert.deepEqual(await witness(row,'[data-date-daily-base]'),[
     ['six-harm','Jin','seun',null],['six-harmony','Sul','wolun',null]]);
    assert.deepEqual(await witness(a,'[data-date-daily-side='+first+']'),[]);
    assert.deepEqual(await witness(a,'[data-date-daily-side='+second+']'),[['six-harmony','Sul','ilun','true']]);
    assert.deepEqual(await witness(b,'[data-date-daily-side='+first+']'),[['six-clash','Yu','ilun','false']]);
    assert.deepEqual(await witness(b,'[data-date-daily-side='+second+']'),[['half-combination','Hae','ilun','false']]);
    assert.ok(await note.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
   };
   await check(lang,'first','second');
   const next={en:'ko',ko:'ja',ja:'en'}[lang];await p.locator('#site-locale').selectOption(next);await settled(p,next);
   await check(next,'first','second');
   await compare(b,a);await ensureOpen(out);await check(next,'second','first');
   await assertLanguage(p,next,'date-selection.html');
   }
  }finally{await c.close();}
 }
 console.log("Date Selection compares equal duration with different sign-pair evidence in six locale and width contexts.");
 console.log("Date Selection compares crossed sign-pair evidence at the same elapsed offsets in all six contexts.");
 console.log('Date Selection keeps the exact contact contrast inside the common part of unequal bookings in all six contexts.');
 console.log('Date Selection explains the longer booking’s own verified tail in all six contexts.');
 console.log('Date Selection shows the exact rule pair exchanging periods without adding time in all six contexts.');
 console.log('Date Selection separates a checked invariant Day Stem from conditional exchanges in all six contexts.');
 console.log('Date Selection isolates different daily evidence on the same natal rule base in all six contexts.');

 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const ctx=await browser.newContext({viewport:{width,height:900}});
  try{
   await ctx.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await ctx.newPage();p.setDefaultTimeout(12000);
   await p.goto(base+'/date-selection.html');await settled(p,lang);
   const birth=p.locator('#chart-form'),f=p.locator('#date-review-form'),pair=p.locator('#paired-date-rules');
   const ensureOpen=async el=>{if(!await el.evaluate(e=>e.open))await el.locator(':scope > summary').click();};
   await birth.locator('#birth-date').fill('1998-03-18');await birth.locator('[name=zone]').selectOption('Asia/Seoul');
   await ensureOpen(p.locator('#date-birth-options'));
   const unknown=birth.locator('#birth-time-unknown');
   if(await unknown.isChecked())await unknown.uncheck();
   await birth.locator('#birth-time').fill('10:10');await birth.locator('.chart-settings-open').click();
   const bs=p.locator('#chart-settings');
   await bs.locator('[name=dayRule]').selectOption('midnight');await bs.locator('.chart-settings-apply').click();
   if((await p.locator('#date-chart-mode').getAttribute('data-date-basis'))!=='ready')await birth.locator('button[type=submit]').click();
   const a='2026-02-02',b='2026-02-03';
   await f.locator('[name=zone]').selectOption('Asia/Seoul');await f.locator('[name=start]').fill(a);await f.locator('[name=end]').fill(b);
   await f.locator('[name=time]').fill('23:00');await f.locator('.date-review-settings-open').click();
   const settings=f.locator('#date-review-settings');
   await ensureOpen(settings.locator('#date-time-options'));const anchor=settings.locator('#date-position-options');await ensureOpen(anchor);
   await anchor.locator('[name=position]').selectOption('hour');
   await settings.locator('[name=windowEnd]').fill('01:00');await settings.locator('[name=endDayOffset]').selectOption('1');
   await settings.locator('.chart-settings-apply').click();await settings.waitFor({state:'hidden'});await f.locator('button[type=submit]').click();
   async function compare(first,second){
    await pair.locator('[name=pairDateFirst]').evaluate(e=>{for(let x=e;x;x=x.parentElement)if(x.tagName==='DETAILS')x.open=true;});
    await pair.locator('[name=pairDateFirst]').selectOption(first);await pair.locator('[name=pairDateSecond]').selectOption(second);
    await pair.locator('button[type=submit]').click();
   }
   const out=pair.locator('[data-date-dual-contacts]'), summary=out.locator('[data-date-dual-elapsed-offsets=branch]');
   const ranges=()=>summary.locator('[data-date-dual-elapsed-offsets-side]').evaluateAll(rows=>rows.map(r=>[r.dataset.dateDualElapsedOffsetsSide,r.dataset.offsets]));
   const expect=[['first','3600000:7200000'],['second','0:3600000']];
   await compare(a,b);await ensureOpen(out);
   assert.equal(await out.locator('[data-date-dual-state=same-contact] [data-date-dual-signs="Sa:Sin"]').count(),2);
   assert.deepEqual(await ranges(),expect);
   assert.equal(await summary.getAttribute('data-common-ms'),'0');
   assert.equal(await summary.getAttribute('data-each-only-ms'),'3600000');
   const localized={
    en:/different points after each booking starts.*None of the overlap falls at the same elapsed offsets/us,
    ko:/각 일정이 시작된 뒤 어느 구간에서 겹치는지는 다릅니다.*겹치는 구간이 하나도 없습니다/us,
    ja:/各予定の開始から数えると、重なる時間帯が異なります.*同じ経過時間帯に当たる重なりはありません/us,
   };
   assert.match(await summary.innerText(),localized[lang]);
   const next={en:'ko',ko:'ja',ja:'en'}[lang];await p.locator('#site-locale').selectOption(next);await settled(p,next);
   assert.match(await summary.innerText(),localized[next]);
   assert.ok(await summary.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
   await compare(b,a);await ensureOpen(out);assert.deepEqual(await ranges(),[['first','0:3600000'],['second','3600000:7200000']]);
   await ensureOpen(p.locator('#date-birth-options'));await unknown.check();
   await birth.locator('button[type=submit]').click();await f.locator('button[type=submit]').click();await compare(a,b);
   const conditional=pair.locator('[data-conditional-date-dual-contacts=hour]');await ensureOpen(conditional);
   assert.equal(await summary.count(),0);
   await conditional.locator('[data-conditional-dual-branch]').selectOption('Sa');
   assert.deepEqual(await ranges(),expect);
   assert.equal(await birth.locator('#birth-time').inputValue(),'');
  }finally{await ctx.close();}
 }
 console.log("Date Selection locates equal dual evidence at different booking offsets in six locale and width contexts.");


 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const ctx=await browser.newContext({viewport:{width,height:850}});
  try{
   await ctx.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await ctx.newPage();p.setDefaultTimeout(12000);
   await p.goto(base+'/date-selection.html');await settled(p,lang);
   const birth=p.locator('#chart-form'),f=p.locator('#date-review-form'),pair=p.locator('#paired-date-rules');
   await birth.locator('#birth-date').fill('1994-03-09');
   await birth.locator('[name=zone]').selectOption('Asia/Seoul');
   const open=async e=>{if(!await e.evaluate(el=>el.open))await e.locator(':scope > summary').click();};
   await open(p.locator('#date-birth-options'));
   const unknown=birth.locator('#birth-time-unknown');
   if(await unknown.isChecked())await unknown.uncheck();
   await birth.locator('#birth-time').fill('10:10');
   await birth.locator('.chart-settings-open').click();
   const bs=p.locator('#chart-settings');
   await bs.locator('[name=dayRule]').selectOption('midnight');
   await bs.locator('.chart-settings-apply').click();
   if((await p.locator('#date-chart-mode').getAttribute('data-date-basis'))!=='ready')await birth.locator('button[type=submit]').click();
   const a='2024-10-21',b='2024-11-02';
   await f.locator('[name=zone]').selectOption('America/New_York');
   await f.locator('[name=start]').fill(a);await f.locator('[name=end]').fill(b);
   await f.locator('[name=time]').fill('23:00');
   await f.locator('.date-review-settings-open').click();
   const settings=f.locator('#date-review-settings');
   await open(settings.locator('#date-time-options'));
   const anchor=settings.locator('#date-position-options');await open(anchor);
   await anchor.locator('[name=position]').selectOption('day');
   await settings.locator('[name=windowEnd]').fill('04:00');
   await settings.locator('[name=endDayOffset]').selectOption('1');
   await settings.locator('.chart-settings-apply').click();
   await settings.waitFor({state:'hidden'});
   await f.locator('button[type=submit]').click();
   async function compare(first,second){
    await pair.locator('[name=pairDateFirst]').evaluate(e=>{for(let x=e;x;x=x.parentElement)if(x.tagName==='DETAILS')x.open=true;});
    await pair.locator('[name=pairDateFirst]').selectOption(first);
    await pair.locator('[name=pairDateSecond]').selectOption(second);
    await pair.locator('button[type=submit]').click();
   }
   const out=pair.locator('[data-date-dual-contacts]');
   const share=out.locator('[data-date-dual-overlap-share=branch]');
   const windows=()=>share.locator('[data-date-dual-overlap-share-side]').evaluateAll(rows=>rows.map(r=>[r.dataset.dateDualOverlapShareSide,r.dataset.windowMs]));
   await compare(a,b);await open(out);
   assert.deepEqual(await out.locator('[data-date-dual-state=different-contacts]').evaluateAll(rows=>rows.map(r=>r.dataset.elapsedMs)),['3600000','3600000']);
   assert.equal(await share.getAttribute('data-elapsed-ms'),'3600000');
   assert.equal(await share.getAttribute('data-larger-share'),'first');
   assert.deepEqual(await windows(),[['first','18000000'],['second','21600000']]);
   assert.match(await share.innerText(),/20%.*16\.67%/s);
   const localized={en:/bookings have different lengths/u,ko:/일정 전체의 길이가 달라/u,ja:/予定全体の長さが異なる/u};
   assert.match(await share.innerText(),localized[lang]);
   const next={en:'ko',ko:'ja',ja:'en'}[lang];
   await p.locator('#site-locale').selectOption(next);await settled(p,next);
   assert.match(await share.innerText(),localized[next]);
   assert.ok(await share.evaluate(r=>r.scrollWidth<=r.clientWidth+1));
   await compare(b,a);await open(out);
   assert.equal(await share.getAttribute('data-larger-share'),'second');
   assert.deepEqual(await windows(),[['first','21600000'],['second','18000000']]);
  }finally{await ctx.close();}
 }
 console.log("Date Selection separates equal combined evidence time from different booking shares in six locale and width contexts.");

 for(const width of [320])for(const lang of ['en']){
  const ctx=await browser.newContext({viewport:{width,height:850}});
  try{
   await ctx.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await ctx.newPage();p.setDefaultTimeout(12000);
   await p.goto(base+'/date-selection.html');await settled(p,lang);
   const birth=p.locator('#chart-form'),f=p.locator('#date-review-form'),pair=p.locator('#paired-date-rules');
   await birth.locator('#birth-date').fill('1994-03-03');
   await birth.locator('[name=zone]').selectOption('Asia/Seoul');
   const open=async e=>{if(!await e.evaluate(el=>el.open))await e.locator(':scope > summary').click();};
   await open(p.locator('#date-birth-options'));
   const unknown=birth.locator('#birth-time-unknown');
   if(await unknown.isChecked())await unknown.uncheck();
   await birth.locator('#birth-time').fill('10:10');
   await birth.locator('.chart-settings-open').click();
   const bs=p.locator('#chart-settings');
   await bs.locator('[name=dayRule]').selectOption('midnight');
   await bs.locator('.chart-settings-apply').click();
   if((await p.locator('#date-chart-mode').getAttribute('data-date-basis'))!=='ready')await birth.locator('button[type=submit]').click();
   const a='2024-10-20',b='2024-11-02';
   await f.locator('[name=zone]').selectOption('America/New_York');
   await f.locator('[name=start]').fill(a);await f.locator('[name=end]').fill(b);
   await f.locator('[name=time]').fill('22:00');
   await f.locator('.date-review-settings-open').click();
   const settings=f.locator('#date-review-settings');
   await open(settings.locator('#date-time-options'));
   const anchor=settings.locator('#date-position-options');await open(anchor);
   await anchor.locator('[name=position]').selectOption('day');
   await settings.locator('[name=windowEnd]').fill('05:00');
   await settings.locator('[name=endDayOffset]').selectOption('1');
   await settings.locator('.chart-settings-apply').click();
   await settings.waitFor({state:'hidden'});
   await f.locator('button[type=submit]').click();
   async function compare(first,second){
    await pair.locator('[name=pairDateFirst]').evaluate(e=>{for(let x=e;x;x=x.parentElement)if(x.tagName==='DETAILS')x.open=true;});
    await pair.locator('[name=pairDateFirst]').selectOption(first);
    await pair.locator('[name=pairDateSecond]').selectOption(second);
    await pair.locator('button[type=submit]').click();
   }
   const out=pair.locator('[data-date-dual-contacts]');
   await compare(a,b);await open(out);
   const tail=out.locator('[data-date-dual-comparable-prefix=branch]');
   const evidence=()=>tail.evaluate(el=>['longer','prefixMs','commonMs','firstOnlyMs','secondOnlyMs','tailMs','tailMatchedMs'].map(k=>el.dataset[k]));
   assert.deepEqual(await evidence(),['second','25200000','18000000','0','7200000','3600000','3600000']);
   const tailText={en:/Only the 2024-11-02 booking continued.*final 1 hr/su,ko:/2024-11-02 일정만 이어집니다.*남은 1시간 중 1시간 동안/su,ja:/2024-11-02の予定だけが続きます.*残り1時間のうち1時間/su};
   assert.match(await tail.innerText(),tailText[lang]);
   const next={en:'ko',ko:'ja',ja:'en'}[lang];
   await p.locator('#site-locale').selectOption(next);await settled(p,next);
   assert.match(await tail.innerText(),tailText[next]);
   assert.ok(await tail.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
   await compare(b,a);await open(out);
   assert.deepEqual(await evidence(),['first','25200000','18000000','7200000','0','3600000','3600000']);
   assert.match(await tail.innerText(),tailText[next]);
  }finally{await ctx.close();}
 }
 console.log("Date Selection manually entered booking still distinguishes the checked extra hour.");

 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const ctx=await browser.newContext({viewport:{width,height:850}});
  try{
   await ctx.addInitScript(l=>{if(!localStorage.getItem('jeong.site.locale'))localStorage.setItem('jeong.site.locale',l);},lang);
   const p=await ctx.newPage();p.setDefaultTimeout(12000);
   await p.goto(base+'/date-review-guide.html#dual-evidence-extra-hour');await settled(p,lang);
   const lesson=p.locator('#dual-evidence-extra-hour');
   const heading={en:/Separate the extra hour/u,ko:/한 일정에만 있는 한 시간/u,ja:/片方だけの一時間/u};
   assert.match(await lesson.locator('h2').innerText(),heading[lang]);
   await lesson.locator('a[href*="example=date-selection-dual-evidence-tail"]').click();await settled(p,lang);
   const birth=p.locator('#chart-form'),f=p.locator('#date-review-form'),pair=p.locator('#paired-date-rules');
   const open=async e=>{if(!await e.evaluate(el=>el.open))await e.locator(':scope > summary').click();};
   assert.deepEqual(await Promise.all([birth.locator('#birth-date').inputValue(),birth.locator('#birth-time').inputValue(),birth.locator('[name=zone]').inputValue()]),
    ['1994-03-03','10:10','Asia/Seoul']);
   assert.deepEqual(await Promise.all(['start','end','time','windowEnd','endDayOffset','zone','position'].map(k=>f.locator('[name='+k+']').inputValue())),
    ['2024-10-20','2024-11-02','22:00','05:00','1','America/New_York','day']);
   if((await p.locator('#date-chart-mode').getAttribute('data-date-basis'))!=='ready')await birth.locator('button[type=submit]').click();
   await f.locator('button[type=submit]').click();
   const a='2024-10-20',b='2024-11-02';
   async function compare(first,second){
    await pair.locator('[name=pairDateFirst]').evaluate(e=>{for(let x=e;x;x=x.parentElement)if(x.tagName==='DETAILS')x.open=true;});
    await pair.locator('[name=pairDateFirst]').selectOption(first);
    await pair.locator('[name=pairDateSecond]').selectOption(second);
    await pair.locator('button[type=submit]').click();
   }
   const out=pair.locator('[data-date-dual-contacts]');
   await compare(a,b);await open(out);
   const tail=out.locator('[data-date-dual-comparable-prefix=branch]');
   const evidence=()=>tail.evaluate(el=>['longer','prefixMs','commonMs','firstOnlyMs','secondOnlyMs','tailMs','tailMatchedMs'].map(k=>el.dataset[k]));
   assert.deepEqual(await evidence(),['second','25200000','18000000','0','7200000','3600000','3600000']);
   const tailText={en:/Only the 2024-11-02 booking continued.*final 1 hr/su,ko:/2024-11-02 일정만 이어집니다.*남은 1시간 중 1시간 동안/su,ja:/2024-11-02の予定だけが続きます.*残り1時間のうち1時間/su};
   assert.match(await tail.innerText(),tailText[lang]);
   const next={en:'ko',ko:'ja',ja:'en'}[lang];
   await p.locator('#site-locale').selectOption(next);await settled(p,next);
   assert.match(await tail.innerText(),tailText[next]);
   assert.ok(await tail.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
   await compare(b,a);await open(out);
   assert.deepEqual(await evidence(),['first','25200000','18000000','7200000','0','3600000','3600000']);
   assert.match(await tail.innerText(),tailText[next]);
   await tail.locator('a[href="date-review-guide.html#dual-evidence-extra-hour"]').click();await settled(p,next);
   assert.match(await lesson.locator('h2').innerText(),heading[next]);
  }finally{await ctx.close();}
 }
 console.log("The Date Selection extra-hour lesson restores both bookings and their verified tail in six contexts.");

 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const ctx=await browser.newContext({viewport:{width,height:850}});
  try{
   await ctx.addInitScript(l=>{if(!localStorage.getItem('jeong.site.locale'))localStorage.setItem('jeong.site.locale',l);},lang);
   const p=await ctx.newPage();p.setDefaultTimeout(12000);
   await p.goto(base+'/date-review-guide.html#dual-evidence-extra-hour');await settled(p,lang);
   const lesson=p.locator('#dual-evidence-extra-hour');
   const heading={en:/Separate the extra hour/u,ko:/한 일정에만 있는 한 시간/u,ja:/片方だけの一時間/u};
   assert.match(await lesson.locator('h2').innerText(),heading[lang]);
   await Promise.all([
    p.waitForURL(url=>url.pathname.endsWith('/date-selection.html')&&url.searchParams.get('example')==='date-selection-dual-evidence-tail'),
    lesson.locator('a[href*="example=date-selection-dual-evidence-tail"]').click(),
   ]);
   await settled(p,lang);
   await p.locator('#worked-date-example').waitFor();
   const birth=p.locator('#chart-form'),f=p.locator('#date-review-form'),pair=p.locator('#paired-date-rules');
   const open=async e=>{if(!await e.evaluate(el=>el.open))await e.locator(':scope > summary').click();};
   assert.deepEqual(await Promise.all([birth.locator('#birth-date').inputValue(),birth.locator('#birth-time').inputValue(),birth.locator('[name=zone]').inputValue()]),
    ['1994-03-03','10:10','Asia/Seoul']);
   assert.deepEqual(await Promise.all(['start','end','time','windowEnd','endDayOffset','zone','position'].map(k=>f.locator('[name='+k+']').inputValue())),
    ['2024-10-20','2024-11-02','22:00','05:00','1','America/New_York','day']);
   if((await p.locator('#date-chart-mode').getAttribute('data-date-basis'))!=='ready')await birth.locator('button[type=submit]').click();
   const a='2024-10-25',b='2024-11-02';
   await f.locator('[name=start]').fill(a);
   await f.locator('button[type=submit]').click();
   async function compare(first,second){
    await pair.locator('[name=pairDateFirst]').evaluate(e=>{for(let x=e;x;x=x.parentElement)if(x.tagName==='DETAILS')x.open=true;});
    await pair.locator('[name=pairDateFirst]').selectOption(first);
    await pair.locator('[name=pairDateSecond]').selectOption(second);
    await pair.locator('button[type=submit]').click();
   }
   const out=pair.locator('[data-date-dual-contacts]');
   await compare(a,b);await open(out);
   const tail=out.locator('[data-date-dual-comparable-prefix=branch]');
   const evidence=()=>tail.evaluate(el=>['longer','prefixMs','commonMs','firstOnlyMs','secondOnlyMs','tailMs','tailMatchedMs'].map(k=>el.dataset[k]));
   assert.deepEqual(await evidence(),['second','25200000','0','0','25200000','3600000','3600000']);
   const tailText={en:/Only the 2024-11-02 booking continued.*final 1 hr/su,ko:/2024-11-02 일정만 이어집니다.*남은 1시간 중 1시간 동안/su,ja:/2024-11-02の予定だけが続きます.*残り1時間のうち1時間/su};
   const checkedZero={en:/no offset.*only in the 2024-11-02 booking/su,ko:/서로 겹치지는 않습니다.*2024-11-02 일정에서만/su,ja:/共通していません.*2024-11-02の予定だけ/su};
   assert.match(await tail.innerText(),tailText[lang]);
   assert.match(await tail.innerText(),checkedZero[lang]);
   const next={en:'ko',ko:'ja',ja:'en'}[lang];
   await p.locator('#site-locale').selectOption(next);await settled(p,next);
   assert.match(await tail.innerText(),tailText[next]);
   assert.match(await tail.innerText(),checkedZero[next]);
   assert.ok(await tail.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
   await compare(b,a);await open(out);
   assert.deepEqual(await evidence(),['first','25200000','0','25200000','0','3600000','3600000']);
   assert.match(await tail.innerText(),tailText[next]);
   assert.match(await tail.innerText(),checkedZero[next]);
   await tail.locator('a[href="date-review-guide.html#dual-evidence-extra-hour"]').click();await settled(p,next);
   assert.match(await lesson.locator('h2').innerText(),heading[next]);
   await assertLanguage(p,next,'date-review-guide.html');
  }finally{await ctx.close();}
 }
 console.log('Date Selection distinguishes the checked zero from the longer booking and its extra hour in all six contexts.');


for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const ctx=await browser.newContext({viewport:{width,height:850}});
  try{
   await ctx.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await ctx.newPage();p.setDefaultTimeout(12000);
   await p.goto(base+'/date-review-guide.html#same-overlap-different-share');await settled(p,lang);
   const lesson=p.locator('#same-overlap-different-share');
   const h={en:/The same hour can take up a different share/u,ko:/같은 한 시간도 일정에서 차지하는 비율은 다릅니다/u,ja:/同じ一時間でも、予定に占める割合は違います/u};
   assert.match(await lesson.locator('h2').innerText(),h[lang]);
   const link=lesson.locator('a[href*="date-selection-dual-evidence-share"]');
   await link.click();await settled(p,lang);
   const birth=p.locator('#chart-form'),f=p.locator('#date-review-form'),pair=p.locator('#paired-date-rules');
   const cue=p.locator('#worked-date-example');
   assert.match(await cue.innerText(),{en:/fictional birth.*overnight New York/u,ko:/가상 명식과 뉴욕의 두 밤샘 일정/u,ja:/架空の命式とニューヨークの翌日までの予定/u}[lang]);
   assert.deepEqual(await Promise.all([birth.locator('#birth-date').inputValue(),birth.locator('#birth-time').inputValue(),birth.locator('[name=zone]').inputValue()]),
    ['1994-03-09','10:10','Asia/Seoul']);
   assert.deepEqual(await Promise.all(['start','end','time','windowEnd','endDayOffset','zone','position'].map(key=>f.locator('[name='+key+']').inputValue())),
    ['2024-10-21','2024-11-02','23:00','04:00','1','America/New_York','day']);
   if((await p.locator('#date-chart-mode').getAttribute('data-date-basis'))!=='ready')await birth.locator('button[type=submit]').click();
   await f.locator('button[type=submit]').click();
   await pair.locator('[name=pairDateFirst]').evaluate(e=>{for(let x=e;x;x=x.parentElement)if(x.tagName==='DETAILS')x.open=true;});
   await pair.locator('[name=pairDateFirst]').selectOption('2024-10-21');
   await pair.locator('[name=pairDateSecond]').selectOption('2024-11-02');
   await pair.locator('button[type=submit]').click();
   const details=pair.locator('[data-date-dual-contacts]');
   if(!await details.evaluate(e=>e.open))await details.locator(':scope > summary').click();
   const share=details.locator('[data-date-dual-overlap-share=branch]');
   assert.match(await share.innerText(),/20%.*16\.67%/s);
   assert.deepEqual(await share.locator('[data-date-dual-overlap-share-side]').evaluateAll(rows=>rows.map(el=>el.dataset.windowMs)),['18000000','21600000']);
   const resultGuide=share.locator('a[href="date-review-guide.html#same-overlap-different-share"]');
   await resultGuide.click();await settled(p,lang);
   assert.match(await lesson.locator('h2').innerText(),h[lang]);
   assert.ok(await lesson.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
  }finally{await ctx.close();}
 }
 console.log('The Date Selection rollback lesson reproduces equal overlap and different shares in six locale and width contexts.');

 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const ctx=await browser.newContext({viewport:{width,height:900}});
  try{
   await ctx.addInitScript(l=>{if(!localStorage.getItem('jeong.site.locale'))localStorage.setItem('jeong.site.locale',l);},lang);
   const p=await ctx.newPage();p.setDefaultTimeout(12000);
   await p.goto(base+'/date-review-guide.html#same-overlap-different-offsets');await settled(p,lang);
   const lesson=p.locator('#same-overlap-different-offsets');
   const heading={en:/The same hour can fall at opposite ends/u,ko:/같은 한 시간도 일정의 앞뒤가 다를 수 있습니다/u,ja:/同じ一時間でも、予定の前半と後半では違います/u};
   assert.match(await lesson.locator('h2').innerText(),heading[lang]);
   assert.equal(await lesson.locator('a[href*="date-selection-dual-evidence-offsets"]').count(),1);
   await lesson.locator('a[href*="date-selection-dual-evidence-offsets"]').click();await settled(p,lang);
   const birth=p.locator('#chart-form'),f=p.locator('#date-review-form'),pair=p.locator('#paired-date-rules');
   const cue=p.locator('#worked-date-example');
   assert.match(await cue.innerText(),{en:/fictional chart and both Seoul bookings/u,ko:/가상 명식과 서울의 두 일정/u,ja:/架空の命式とソウルの二つの予定/u}[lang]);
   assert.deepEqual(await Promise.all([birth.locator('#birth-date').inputValue(),birth.locator('#birth-time').inputValue(),birth.locator('[name=zone]').inputValue()]),['1998-03-18','10:10','Asia/Seoul']);
   assert.deepEqual(await Promise.all(['start','end','time','windowEnd','endDayOffset','zone','position'].map(key=>f.locator('[name='+key+']').inputValue())),
    ['2026-02-02','2026-02-03','23:00','01:00','1','Asia/Seoul','hour']);
   if((await p.locator('#date-chart-mode').getAttribute('data-date-basis'))!=='ready')await birth.locator('button[type=submit]').click();
   await f.locator('button[type=submit]').click();
   await pair.locator('[name=pairDateFirst]').evaluate(e=>{for(let x=e;x;x=x.parentElement)if(x.tagName==='DETAILS')x.open=true;});
   await pair.locator('[name=pairDateFirst]').selectOption('2026-02-02');
   await pair.locator('[name=pairDateSecond]').selectOption('2026-02-03');
   await pair.locator('button[type=submit]').click();
   const trace=pair.locator('[data-date-dual-contacts]');
   if(!await trace.evaluate(e=>e.open))await trace.locator(':scope > summary').click();
   const offsets=trace.locator('[data-date-dual-elapsed-offsets=branch]');
   assert.equal(await offsets.getAttribute('data-common-ms'),'0');
   assert.deepEqual(await offsets.locator('[data-date-dual-elapsed-offsets-side]').evaluateAll(rows=>rows.map(el=>el.dataset.offsets)),['3600000:7200000','0:3600000']);
   const next={en:'ko',ko:'ja',ja:'en'}[lang];await p.locator('#site-locale').selectOption(next);await settled(p,next);
   await offsets.locator('a[href="date-review-guide.html#same-overlap-different-offsets"]').click();await settled(p,next);
   assert.match(await lesson.locator('h2').innerText(),heading[next]);
   assert.ok(await lesson.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
  }finally{await ctx.close();}
 }
 console.log("The Date Selection Seoul example reproduces opposite booking offsets in six locale and width contexts.");






 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const c=await browser.newContext({viewport:{width,height:850}});
  try{
   await c.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await c.newPage();await p.goto(base+'/date-review-guide.html#equal-length-hour-window-shares');await settled(p,lang);
   const guide=p.locator('#equal-length-hour-window-shares');
   assert.match(await guide.innerText(),{en:/one matched tie and eleven/u,ko:/후보 11개에서는 두 날짜 모두 성립하지 않습니다/u,ja:/ほかの11候補では、どちらの時間枠でも成立しません/u}[lang]);
   await guide.locator('a').click();await settled(p,lang);
   assert.ok(await p.locator('#birth-time-unknown').isChecked());
   assert.equal(await p.locator('#worked-date-example a').getAttribute('href'),'date-review-guide.html#equal-length-hour-window-shares');
   await p.locator('#chart-form button[type=submit]').click();
   const form=p.locator('#date-review-form');
   for(const [name,value] of [['start','2024-03-09'],['end','2024-03-21'],['time','09:00'],['windowEnd','13:00'],['endDayOffset','0'],['position','hour']])
    assert.equal(await form.locator('[name='+name+']').inputValue(),value);
   await form.locator('button[type=submit]').click();
   const pair=p.locator('#paired-date-rules');
   if(!await pair.evaluate(e=>e.open))await pair.locator(':scope > summary').click();
   await pair.locator('[name=pairDateFirst]').selectOption('2024-03-09');
   await pair.locator('[name=pairDateSecond]').selectOption('2024-03-21');
   await pair.locator('button[type=submit]').click();
   const share=pair.locator('[data-paired-date-shares][data-paired-date-windows=equal-length]');
   await share.evaluate(e=>{for(let x=e.parentElement;x;x=x.parentElement)if(x.tagName==='DETAILS')x.open=true;});
   await share.locator(':scope > summary').click();
   assert.match(await share.innerText(),{en:/Equal-length windows can still/u,ko:/두 일정의 길이가 같아도/u,ja:/時間枠の長さが同じでも/u}[lang]);
   await share.locator('[data-paired-date-share-rule]').selectOption('six-clash');
   await share.locator('[data-paired-date-share-branch]').selectOption('In');
   const counts=share.locator('[data-paired-date-branch-summary]');
   await counts.locator(':scope > summary').click();
   for(const [key,count] of Object.entries({first:0,equalMatched:1,second:0,neither:11})){
    assert.equal(await counts.locator('[data-paired-date-branch-count='+key+']').getAttribute('data-count'),String(count));
   }
   for(const side of ['first','second']){
    const detail=share.locator('[data-paired-date-share-side='+side+']');
    assert.equal(await detail.getAttribute('data-window-ms'),'14400000');
    assert.equal(await detail.getAttribute('data-matched-ms'),'14400000');
    assert.equal(await detail.locator('time').getAttribute('datetime'),side==='first'?'2024-03-09':'2024-03-21');
    assert.match(await detail.innerText(),{en:/4 hr of 4 hr.*100%/u,ko:/총 4시간 중 4시간 동안 성립.*100%/u,ja:/計4時間のうち4時間が該当.*100%/u}[lang]);
   }
   const durationSummary=pair.locator('[data-possible-hour-window-comparison] [data-paired-rule=six-clash] > span');
   assert.match(await durationSummary.textContent(),{en:/Neither booking has more matched time/u,ko:/한쪽의 성립 시간이 더 길지 않습니다/u,ja:/片方だけ成立時間が長くなることはありません/u}[lang]);
   await share.locator('[data-paired-date-share-branch]').selectOption('Ja');
   assert.match(await share.locator('[data-paired-date-share-order=equal]').innerText(),
    {en:/matches neither window/u,ko:/두 일정 모두 이 규칙이 성립하지 않/u,ja:/どちらの時間枠も規則に一致しません/u}[lang]);
   assert.match(await share.locator('[data-paired-date-share-side=first]').innerText(),
    {en:/No match in 4 hr.*0%/u,ko:/총 4시간 동안 성립하지 않음.*0%/u,ja:/計4時間、該当なし.*0%/u}[lang]);
   assert.equal(await share.locator('a.theory-link').getAttribute('href'),'date-review-guide.html#equal-length-hour-window-shares');
   assert.ok(await share.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
  }finally{await c.close();}
 }
 console.log('Date Selection keeps a genuine matched tie separate from no match even in equal-length bookings.');


 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const c=await browser.newContext({viewport:{width,height:850}});
  try{
   await c.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await c.newPage();
   await p.goto(base+'/date-review-guide.html#possible-hour-window-shares');await settled(p,lang);
   const guide=p.locator('#possible-hour-window-shares');
   assert.match(await guide.innerText(),{en:/six elapsed hours.*8\.33% and 7\.14%/u,ko:/6시간.*8\.33%와 7\.14%/u,ja:/6時間.*8\.33%と7\.14%/u}[lang]);
   await guide.locator('a').click();await settled(p,lang);
   const banner=p.locator('#worked-date-example');
   await banner.waitFor({state:'attached'});
   assert.equal(await banner.locator('a').getAttribute('href'),'date-review-guide.html#possible-hour-window-shares');
   assert.equal(await p.locator('#birth-time').inputValue(),'');
   assert.ok(await p.locator('#birth-time-unknown').isChecked());
   const ready=p.locator('#date-review-form');
   for(const [name,value] of [['start','2024-03-09'],['end','2024-03-21'],['time','22:30'],['windowEnd','05:30'],['zone','America/New_York'],['position','hour']]){
    assert.equal(await ready.locator('[name='+name+']').inputValue(),value);
   }
   await p.locator('#chart-form button[type=submit]').click();
   await p.locator('#date-review-form button[type=submit]').click();
   const compare=p.locator('#paired-date-rules');
   await compare.evaluate(e=>{for(let x=e;x;x=x.parentElement)if(x.tagName==='DETAILS')x.open=true;});
   const first=compare.locator('[name=pairDateFirst]'),second=compare.locator('[name=pairDateSecond]');
   for(const [from,to,larger,firstLength] of [
    ['2024-03-09','2024-03-21','first','21600000'],
    ['2024-03-21','2024-03-09','second','25200000'],
   ]){
    await first.selectOption(from);await second.selectOption(to);await compare.locator('button[type=submit]').click();
    const panel=compare.locator('[data-paired-date-shares]');
    await panel.evaluate(e=>{for(let x=e.parentElement;x;x=x.parentElement)if(x.tagName==='DETAILS')x.open=true;});
    if(!await panel.evaluate(x=>x.open))await panel.locator(':scope > summary').click();
    assert.equal(await panel.getAttribute('lang'),lang);
    await panel.locator('[data-paired-date-share-rule]').selectOption('six-clash');
    const branch=panel.locator('[data-paired-date-share-branch]');await branch.selectOption('In');
    const ruleMenu=panel.locator('[data-paired-date-share-rule]');
    assert.equal(await ruleMenu.locator('option[value=six-clash]').innerText(),{en:'Six clash',ko:'충',ja:'六冲'}[lang]);
    assert.equal(await branch.locator('option[value=In]').innerText(),{en:'In',ko:'인',ja:'寅'}[lang]);
    if(lang==='en'&&larger==='first'){
     const override=panel.locator('[data-paired-date-share-language]');
     await override.selectOption('ko');
     assert.equal(await panel.getAttribute('lang'),'ko');
     assert.equal(await ruleMenu.locator('option[value=six-clash]').innerText(),'충');
     assert.equal(await branch.locator('option[value=In]').innerText(),'인');
     assert.equal(await ruleMenu.inputValue(),'six-clash');
     assert.equal(await branch.inputValue(),'In');
     await override.selectOption('en');
    }
    const counts=panel.locator('[data-paired-date-branch-summary]');
    await counts.locator(':scope > summary').click();
    assert.match(await counts.innerText(),{en:/do not say how likely.*birth branch/u,ko:/실제 원국에 해당할 확률은 아닙니다/u,ja:/実際に該当する確率ではありません/u}[lang]);
    for(const [category,count] of Object.entries({first:1,equalMatched:0,second:1,neither:10})){
     assert.equal(await counts.locator('[data-paired-date-branch-count='+category+']').getAttribute('data-count'),String(count));
    }
    const contrast=panel.locator('[data-paired-date-duration-share-contrast=equal-time-different-share]');
    assert.equal(await contrast.getAttribute('data-paired-date-elapsed-order'),'equal');
    assert.equal(await contrast.getAttribute('data-paired-date-share-contrast-order'),larger);
    assert.match(await contrast.innerText(),{en:/matched time is the same.*larger share/u,ko:/시간은 같지만.*비율이 더 높습니다/u,ja:/成立した時間の長さは同じ.*割合が大きく/u}[lang]);
    assert.equal(await panel.locator('[data-paired-date-share-side=first]').getAttribute('data-window-ms'),firstLength);
    for(const side of ['first','second']){
     const booking=panel.locator('[data-paired-date-share-side='+side+']');
     const early=side===larger;
     assert.equal(await booking.getAttribute('data-matched-ms'),'1800000');
     assert.equal(await booking.locator('time').getAttribute('datetime'),early?'2024-03-09':'2024-03-21');
     assert.match(await booking.innerText(),early?/8\.33%/u:/7\.14%/u);
    }
    await branch.selectOption('Ja');
    assert.equal(await contrast.count(),0);
    assert.equal(await counts.evaluate(el=>el.open),true);
    assert.equal(await counts.locator('[data-paired-date-branch-count=neither]').getAttribute('data-count'),'10');
   }
  }finally{await c.close();}
 }
 console.log('Date Selection fixed-hour candidate shows equal match duration and unequal share, without mixing branches.');

 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const ctx=await browser.newContext({viewport:{width,height:850}});
  try{
   await ctx.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await ctx.newPage();p.setDefaultTimeout(12000);
   await p.goto(base+'/date-selection.html');await settled(p,lang);
   const birth=p.locator('#chart-form');
   await birth.locator('#birth-date').fill('1994-03-18');
   await birth.locator('#birth-time-unknown').check();
   await birth.locator('.chart-settings-open').click();
   const chartSettings=birth.locator('#chart-settings');
   await chartSettings.locator('[name=dayRule]').selectOption('late-rat');
   await chartSettings.locator('.chart-settings-apply').click();
   if((await p.locator('#date-chart-mode').getAttribute('data-date-basis'))!=='ready')await birth.locator('button[type=submit]').click();
   const form=p.locator('#date-review-form');
   for(const [name,value] of [['start','2024-01-31'],['end','2024-02-01'],['time','22:00']])
    await form.locator('[name='+name+']').fill(value);
   await form.locator('.date-review-settings-open').click();
   const settings=form.locator('#date-review-settings');
   for(const key of ['date-time-options','date-position-options']){
    const section=settings.locator('#'+key);
    if(!await section.evaluate(e=>e.open))await section.locator(':scope > summary').click();
   }
   await settings.locator('[name=windowEnd]').fill('00:00');
   await settings.locator('[name=endDayOffset]').selectOption('1');
   await settings.locator('[name=position]').selectOption('hour');
   await settings.locator('.chart-settings-apply').click();await settings.waitFor({state:'hidden'});
   await form.locator('button[type=submit]').click();
   const compare=p.locator('#paired-date-rules');
   if(!await compare.evaluate(e=>e.open))await compare.locator(':scope > summary').click();
   const first=compare.locator('[name=pairDateFirst]'),second=compare.locator('[name=pairDateSecond]');
   const lines=[['first','3600000','7200000'],['second','0','3600000']];
   const show=async(a,b,expected)=>{
    await first.selectOption(a);await second.selectOption(b);await compare.locator('button[type=submit]').click();
    const panel=compare.locator('[data-paired-date-shares]');
    await panel.evaluate(e=>{for(let x=e.parentElement;x;x=x.parentElement)if(x.tagName==='DETAILS')x.open=true;});
    if(!await panel.evaluate(e=>e.open))await panel.locator(':scope > summary').click();
    await panel.locator('[data-paired-date-share-rule]').selectOption('half-combination');
    const select=panel.locator('[data-paired-date-share-branch]');await select.selectOption('Myo');
    const detail=panel.locator('[data-paired-date-offset-contrast=disjoint]');
    assert.equal(await detail.count(),1);
    assert.equal(await detail.getAttribute('data-common-ms'),'0');
    const data=()=>detail.locator('[data-paired-date-match-offset-side]').evaluateAll(es=>es.map(e=>[e.dataset.pairedDateMatchOffsetSide,e.dataset.startOffsetMs,e.dataset.endOffsetMs]));
    assert.deepEqual(await data(),expected);
    assert.deepEqual(await panel.locator('[data-paired-date-share-side]').evaluateAll(es=>es.map(e=>e.dataset.matchedMs)),['3600000','3600000']);
    return {panel,select,detail,data};
   };
   const {detail,select,data}=await show('2024-01-31','2024-02-01',lines);
   const labels={en:/different elapsed offsets/u,ko:/성립하는 구간은 다릅니다/u,ja:/成立区間は異なります/u};
   const endBoundary={en:/to just before/u,ko:/직전까지/u,ja:/直前まで/u};
   const checkExclusive=async language=>{
    const rows=await detail.locator('[data-paired-date-match-offset-side]').allInnerTexts();
    assert.equal(rows.length,2);
    for(const row of rows)assert.match(row,endBoundary[language]);
   };
   await checkExclusive(lang);
   assert.match(await detail.innerText(),labels[lang]);
   const next={en:'ko',ko:'ja',ja:'en'}[lang];
   await p.locator('#site-locale').selectOption(next);await settled(p,next);
   assert.match(await detail.innerText(),labels[next]);
   await checkExclusive(next);
   assert.equal(await select.inputValue(),'Myo');
   assert.deepEqual(await data(),lines);
   assert.ok(await detail.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
   await select.selectOption('Chuk');assert.equal(await detail.count(),0);
   await select.selectOption('Ja');assert.equal(await detail.count(),0);
   await show('2024-02-01','2024-01-31',[['first','0','3600000'],['second','3600000','7200000']]);
  }finally{await ctx.close();}
 }
 console.log('Date Selection locates equal matched time for one unconfirmed natal branch in six locale and width contexts.');

 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const ctx=await browser.newContext({viewport:{width,height:850}});
  try{
   await ctx.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await ctx.newPage();p.setDefaultTimeout(12000);
   await p.goto(base+'/date-selection.html');await settled(p,lang);
   const birth=p.locator('#chart-form');
   await birth.locator('#birth-date').fill('1994-03-18');
   await birth.locator('[name=zone]').selectOption('Asia/Seoul');
   await birth.locator('#birth-time-unknown').check();
   await birth.locator('.chart-settings-open').click();
   const natal=birth.locator('#chart-settings');
   await natal.locator('[name=dayRule]').selectOption('midnight');
   await natal.locator('.chart-settings-apply').click();
   if((await p.locator('#date-chart-mode').getAttribute('data-date-basis'))!=='ready')await birth.locator('button[type=submit]').click();
   const form=p.locator('#date-review-form');
   for(const [name,value] of [['start','2024-10-22'],['end','2024-11-03'],['time','00:00']]){
    await form.locator('[name='+name+']').fill(value);
   }
   await form.locator('[name=zone]').selectOption('America/New_York');
   await form.locator('.date-review-settings-open').click();
   const settings=form.locator('#date-review-settings');
   for(const key of ['date-time-options','date-position-options']){
    const section=settings.locator('#'+key);
    if(!await section.evaluate(e=>e.open))await section.locator(':scope > summary').click();
   }
   await settings.locator('[name=windowEnd]').fill('00:01');
   await settings.locator('[name=endDayOffset]').selectOption('1');
   await settings.locator('[name=position]').selectOption('hour');
   await settings.locator('.chart-settings-apply').click();await settings.waitFor({state:'hidden'});
   await form.locator('button[type=submit]').click();
   const compare=p.locator('#paired-date-rules');
   if(!await compare.evaluate(e=>e.open))await compare.locator(':scope > summary').click();
   const first=compare.locator('[name=pairDateFirst]'),second=compare.locator('[name=pairDateSecond]');
   const share=compare.locator('[data-paired-date-shares]');
   const details=share.locator('[data-paired-date-tail-contrast="Myo"]');
   const branch=share.locator('[data-paired-date-share-branch]');
   const show=async(a,b,longer)=>{
    await first.selectOption(a);await second.selectOption(b);
    await compare.locator('button[type=submit]').click();
    await share.evaluate(e=>{for(let x=e;x;x=x.parentElement)if(x.tagName==='DETAILS')x.open=true;});
    await share.locator('[data-paired-date-share-rule]').selectOption('half-combination');
    await branch.selectOption('Myo');
    assert.deepEqual(await details.evaluate(e=>[e.dataset.dateRuleAlignedPrefix,e.dataset.prefixMs,e.dataset.commonMs,e.dataset.tailMs,e.dataset.tailMatchedMs]),
     [longer,'86460000','86400000','3600000','3540000']);
    assert.ok(await details.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
   };
   const phrase={en:/only the 2024-11-03 booking continued/u,ko:/이후에는 2024-11-03 일정만 이어집니다/u,ja:/その後は2024-11-03の予定だけが続きます/u};
   await show('2024-10-22','2024-11-03','second');
   assert.match(await details.innerText(),phrase[lang]);
   const next={en:'ko',ko:'ja',ja:'en'}[lang];
   await p.locator('#site-locale').selectOption(next);await settled(p,next);
   assert.equal(await branch.inputValue(),'Myo');
   assert.match(await details.innerText(),phrase[next]);
   await branch.selectOption('Chuk');assert.equal(await details.count(),0);
   await show('2024-11-03','2024-10-22','first');
   assert.match(await details.innerText(),phrase[next]);
  }finally{await ctx.close();}
 }
 console.log('Date Selection separates the checked DST tail for one possible natal branch in six locale and width contexts.');


 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const c=await browser.newContext({viewport:{width,height:850}});
  try{
   await c.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await c.newPage();p.setDefaultTimeout(12000);
   await p.goto(base+'/date-selection.html?example=date-selection-hour-window-shares');await settled(p,lang);
   const birth=p.locator('#chart-form');
   await birth.locator('#birth-date').fill('1990-01-04');
   await birth.locator('.chart-settings-open').click();
   const birthSettings=birth.locator('#chart-settings');
   await birthSettings.locator('[name=dayRule]').selectOption('midnight');
   await birthSettings.locator('.chart-settings-apply').click();
   if((await p.locator('#date-chart-mode').getAttribute('data-date-basis'))!=='ready')await birth.locator('button[type=submit]').click();
   const form=p.locator('#date-review-form');
   for(const [name,value] of [['start','2024-10-22'],['end','2024-11-03'],['time','00:00']])
    await form.locator('[name='+name+']').fill(value);
   await form.locator('.date-review-settings-open').click();
   const dialog=form.locator('#date-review-settings'),time=dialog.locator('#date-time-options');
   if(!await time.evaluate(e=>e.open))await time.locator(':scope > summary').click();
   await dialog.locator('[name=windowEnd]').fill('00:01');
   await dialog.locator('[name=endDayOffset]').selectOption('1');
   await dialog.locator('.chart-settings-apply').click();
   assert.equal(await form.locator('[name=zone]').inputValue(),'America/New_York');
   await form.locator('button[type=submit]').click();
   const pair=p.locator('#paired-date-rules');
   await pair.evaluate(e=>{for(let x=e;x;x=x.parentElement)if(x.tagName==='DETAILS')x.open=true;});
   const first=pair.locator('[name=pairDateFirst]'),second=pair.locator('[name=pairDateSecond]');
   await first.selectOption('2024-10-22');await second.selectOption('2024-11-03');
   await pair.locator('button[type=submit]').click();
   const share=pair.locator('[data-paired-date-shares]');
   await share.evaluate(e=>{for(let x=e;x;x=x.parentElement)if(x.tagName==='DETAILS')x.open=true;});
   await share.locator('[data-paired-date-share-rule]').selectOption('six-clash');
   await share.locator('[data-paired-date-share-branch]').selectOption('Chuk');
   const higher=share.locator('[data-paired-date-share-order=second]');
   assert.ok(await higher.isVisible());
   const lines=await share.locator('[data-paired-date-share-side]').evaluateAll(rows=>rows.map(e=>({
    date:e.querySelector('time').dateTime,matched:e.dataset.matchedMs,window:e.dataset.windowMs,text:e.innerText,
   })));
   assert.deepEqual(lines.map(({matched,window})=>[matched,window]),[['86400000','86460000'],['90000000','90060000']]);
   assert.match(lines[0].text,/99\.931%/u);
   assert.match(lines[1].text,/99\.933%/u);
   assert.equal(await share.locator('[data-paired-date-share-precision]').getAttribute('data-paired-date-share-precision'),'3');
   assert.equal(await share.locator('[data-paired-date-same-display]').count(),0);
   assert.ok(await share.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
  }finally{await c.close();}
 }

 console.log('Date Selection only extends displayed precision when the exact booking ratios would otherwise look equal.');
 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const c=await browser.newContext({viewport:{width,height:850}});
  try{
   await c.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await c.newPage();p.setDefaultTimeout(12000);
   await p.goto(base+'/date-selection.html?example=date-selection-hour-window-shares');await settled(p,lang);
   const birth=p.locator('#chart-form');
   await birth.locator('#birth-date').fill('1990-01-04');
   await birth.locator('#birth-time-unknown').uncheck();
   await birth.locator('#birth-time').fill('02:00');
   await birth.locator('.chart-settings-open').click();
   const birthSettings=birth.locator('#chart-settings');
   await birthSettings.locator('[name=dayRule]').selectOption('midnight');
   await birthSettings.locator('.chart-settings-apply').click();
   if((await p.locator('#date-chart-mode').getAttribute('data-date-basis'))!=='ready')await birth.locator('button[type=submit]').click();
   const form=p.locator('#date-review-form');
   for(const [name,value] of [['start','2024-10-22'],['end','2024-11-03'],['time','00:00']])
    await form.locator('[name='+name+']').fill(value);
   await form.locator('.date-review-settings-open').click();
   const dialog=form.locator('#date-review-settings'),time=dialog.locator('#date-time-options');
   if(!await time.evaluate(e=>e.open))await time.locator(':scope > summary').click();
   await dialog.locator('[name=windowEnd]').fill('00:01');
   await dialog.locator('[name=endDayOffset]').selectOption('1');
   await dialog.locator('.chart-settings-apply').click();
   assert.equal(await form.locator('[name=zone]').inputValue(),'America/New_York');
   await form.locator('button[type=submit]').click();
   const pair=p.locator('#paired-date-rules');
   await pair.evaluate(e=>{for(let x=e;x;x=x.parentElement)if(x.tagName==='DETAILS')x.open=true;});
   const first=pair.locator('[name=pairDateFirst]'),second=pair.locator('[name=pairDateSecond]');
   await first.selectOption('2024-10-22');await second.selectOption('2024-11-03');
   await pair.locator('button[type=submit]').click();
   const family=pair.locator('[data-date-window-rule-family="punishment-pair"][data-natal-sign="Chuk"]');
   await family.evaluate(e=>{for(let x=e;x;x=x.parentElement)if(x.tagName==='DETAILS')x.open=true;});
   const familyAligned=family.locator('[data-date-rule-aligned-prefix=second]');
   assert.deepEqual(await familyAligned.evaluate(e=>[e.dataset.prefixMs,e.dataset.commonMs,e.dataset.tailMatchedMs]),
    ['86460000','86460000','3600000']);
   assert.match(await familyAligned.innerText(),{en:/only the 2024-11-03 booking continued/u,ko:/이후에는 2024-11-03 일정만 이어집니다/u,
    ja:/その後は2024-11-03の予定だけが続きます/u}[lang]);
   assert.ok(await familyAligned.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
   const detail=pair.locator('[data-occupied-date-rule-durations]');
   await detail.evaluate(e=>{for(let x=e;x;x=x.parentElement)if(x.tagName==='DETAILS')x.open=true;});
   const rule=detail.locator('[data-occupied-date-rule-picker] select');
   await rule.selectOption(await rule.locator('option[data-rule=six-clash][data-natal=Chuk][data-observed=Mi]').getAttribute('value'));
   const share=detail.locator('[data-date-window-share=second-larger-share]');
   await share.locator(':scope > summary').click();
   const higher=share.locator('p').last();
   assert.ok(await higher.isVisible());
   const lines=await share.locator('[data-date-window-share-side]').evaluateAll(rows=>rows.map(e=>({
    side:e.dataset.dateWindowShareSide,matched:e.dataset.observedMs,window:e.dataset.windowMs,text:e.innerText,
   })));
   assert.deepEqual(lines.map(({matched,window})=>[matched,window]),[['86400000','86460000'],['90000000','90060000']]);
   assert.match(lines[0].text,/99\.931%/u);
   assert.match(lines[1].text,/99\.933%/u);
   assert.equal(await share.locator('[data-date-window-same-display]').count(),0);
   assert.match(await higher.innerText(),{en:/larger share of the second window/u,ko:/두 번째 일정에서.*더 높습니다/u,ja:/二つ目の時間帯のほうが大きく/u}[lang]);
   assert.ok(await share.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
  }finally{await c.close();}
 }

 console.log('Date Selection confirms precise differences for known birth-hour rule durations in three languages.');

 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const c=await browser.newContext({viewport:{width,height:850}});
  try{
   await c.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await c.newPage();p.setDefaultTimeout(12000);
   await p.goto(base+'/date-selection.html?example=date-selection-rule-across-signs');await settled(p,lang);
   await p.locator('#birth-date').fill('1994-03-18');
   await p.locator('#chart-form button[type=submit]').click();
   const f=p.locator('#date-review-form'),pair=p.locator('#paired-date-rules');
   for(const [key,value] of [['start','2024-01-31'],['end','2024-02-01'],['time','22:00']])
    await f.locator('[name='+key+']').fill(value);
   await f.locator('.date-review-settings-open').click();
   const settings=f.locator('#date-review-settings'),time=settings.locator('#date-time-options');
   if(!await time.evaluate(e=>e.open))await time.locator(':scope > summary').click();
   await settings.locator('[name=windowEnd]').fill('00:00');
   await settings.locator('[name=endDayOffset]').selectOption('1');
   await settings.locator('.chart-settings-apply').click();
   await f.locator('button[type=submit]').click();
   await pair.evaluate(e=>e.open=true);
   async function read(a,b,expected){
    await pair.locator('[name=pairDateFirst]').selectOption(a);
    await pair.locator('[name=pairDateSecond]').selectOption(b);
    await pair.locator('button[type=submit]').click();
    const detail=pair.locator('[data-occupied-date-rule-durations]');
    await detail.evaluate(e=>e.open=true);
    const sel=detail.locator('[data-occupied-date-rule-picker] select');
    await sel.selectOption(await sel.locator('option[data-rule=half-combination][data-natal=Myo][data-observed=Mi]').getAttribute('value'));
    const where=detail.locator('[data-date-rule-window-placement]');
    assert.deepEqual(await where.locator('[data-date-rule-placement-side]').evaluateAll(es=>es.map(e=>e.dataset.placement)),expected);
    assert.match(await where.locator('[data-placement=finish]').innerText(),{en:/At the end only/u,ko:/종료 쪽에서만 성립/u,ja:/予定の終わりだけ/u}[lang]);
    assert.match(await where.locator('[data-placement=start]').innerText(),{en:/At the start only/u,ko:/시작 쪽에서만 성립/u,ja:/予定の初めだけ/u}[lang]);
    assert.ok(await where.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
    assert.equal(await detail.locator('[data-date-rule-continuity]').count(),0,'ordinary fully checked single runs stay compact');
    const aligned=detail.locator('[data-date-rule-aligned-placement=disjoint]');
    assert.equal(await aligned.getAttribute('data-common-ms'),'0');
    assert.match(await aligned.locator('p').innerText(),{en:/No shared match at the same elapsed time/u,ko:/같은 시점에 성립한 구간이 없습니다/u,ja:/同じ経過時間帯で成立する区間はありません/u}[lang]);
    assert.ok(await aligned.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
   }
   await read('2024-01-31','2024-02-01',['finish','start']);
   await read('2024-02-01','2024-01-31',['start','finish']);
  }finally{await c.close();}
 }
 console.log('Date Selection locates the same rule at opposite booking edges in all three languages.');

 // Equal booking lengths with unequal rule totals: a contained match and a disjoint one.
 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const c=await browser.newContext({viewport:{width,height:850}});
  try{
   await c.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await c.newPage();p.setDefaultTimeout(12000);
   await p.goto(base+'/date-selection.html?example=date-selection-rule-across-signs');await settled(p,lang);
   await p.locator('#birth-date').fill('1994-03-18');
   await p.locator('#birth-time').fill('10:10');
   await p.locator('#chart-form .chart-settings-open').click();
   const birthSettings=p.locator('#chart-settings');
   await birthSettings.locator('[name=dayRule]').selectOption('midnight');
   await birthSettings.locator('.chart-settings-apply').click();
   if((await p.locator('#date-chart-mode').getAttribute('data-date-basis'))!=='ready')await p.locator('#chart-form button[type=submit]').click();
   const f=p.locator('#date-review-form'),pair=p.locator('#paired-date-rules');
   await f.locator('[name=zone]').selectOption('Asia/Seoul');
   await f.locator('[name=time]').fill('22:00');
   await f.locator('.date-review-settings-open').click();
   const settings=f.locator('#date-review-settings'),time=settings.locator('#date-time-options');
   if(!await time.evaluate(e=>e.open))await time.locator(':scope > summary').click();
   const anchor=settings.locator('#date-position-options');
   if(!await anchor.evaluate(e=>e.open))await anchor.locator(':scope > summary').click();
   await anchor.locator('[name=position]').selectOption('day');
   await settings.locator('[name=windowEnd]').fill('01:00');
   await settings.locator('[name=endDayOffset]').selectOption('1');
   await settings.locator('.chart-settings-apply').click();
   async function review(start,end){
    await f.locator('[name=start]').fill(start);await f.locator('[name=end]').fill(end);
    await f.locator('button[type=submit]').click();await pair.evaluate(e=>e.open=true);
   }
   async function rule(a,b,kind,expected,message){
    await pair.locator('[name=pairDateFirst]').selectOption(a);await pair.locator('[name=pairDateSecond]').selectOption(b);
    await pair.locator('button[type=submit]').click();
    const detail=pair.locator('[data-occupied-date-rule-durations]');
    await detail.evaluate(e=>e.open=true);
    const sel=detail.locator('[data-occupied-date-rule-picker] select');
    await sel.selectOption(await sel.locator('option[data-rule=stem-clash][data-natal=Gye][data-observed=Jeong]').getAttribute('value'));
    const result=detail.locator('[data-date-rule-aligned-unequal-match='+kind+']');
    assert.deepEqual(await result.evaluate(e=>[e.dataset.commonMs,e.dataset.firstOnlyMs,e.dataset.secondOnlyMs]),expected);
    assert.match(await result.innerText(),message[lang]);
    assert.ok(await result.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
   }
   await review('2024-03-04','2024-03-05');
   const contain={en:/Every match in the 2024-03-04 booking.*2024-03-05/u,ko:/2024-03-04 일정.*모두 2024-03-05/u,ja:/2024-03-04の予定.*2024-03-05の予定/u};
   await rule('2024-03-04','2024-03-05','first-contained',['7200000','0','3600000'],contain);
   await rule('2024-03-05','2024-03-04','second-contained',['7200000','3600000','0'],contain);
   await review('2024-01-03','2024-01-04');
   await rule('2024-01-03','2024-01-04','both-exclusive',['0','3600000','7200000'],
    {en:/Each booking has matched time at offsets where the other does not/u,ko:/두 일정 모두 상대 일정에서는 성립하지 않는 구간/u,ja:/もう一方では成立しない時間帯/u});
  }finally{await c.close();}
 }
 console.log('Date Selection distinguishes contained and exclusive offsets with unequal match totals in all three languages.');

 // A historical clock fold splits one match into 1 and 29 minutes; the
 // other date has an unbroken 30 minutes. Both are synthetic bookings.
 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const c=await browser.newContext({viewport:{width,height:850}});
  try{
   await c.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await c.newPage();p.setDefaultTimeout(12000);
   await p.goto(base+'/date-selection.html?example=date-selection-rule-across-signs');await settled(p,lang);
   await p.locator('#birth-date').fill('1994-03-18');
   await p.locator('#birth-time').fill('10:10');
   await p.locator('#chart-form .chart-settings-open').click();
   const birthSettings=p.locator('#chart-settings');
   await birthSettings.locator('[name=dayRule]').selectOption('midnight');
   await birthSettings.locator('.chart-settings-apply').click();
   if((await p.locator('#date-chart-mode').getAttribute('data-date-basis'))!=='ready')await p.locator('#chart-form button[type=submit]').click();
   const f=p.locator('#date-review-form'),pair=p.locator('#paired-date-rules');
   await f.locator('[name=zone]').selectOption('America/St_Johns');
   for(const [key,value] of [['start','2010-11-06'],['end','2010-11-07'],['time','23:30']])
    await f.locator('[name='+key+']').fill(value);
   await f.locator('.date-review-settings-open').click();
   const settings=f.locator('#date-review-settings'),time=settings.locator('#date-time-options');
   if(!await time.evaluate(e=>e.open))await time.locator(':scope > summary').click();
   const anchor=settings.locator('#date-position-options');
   if(!await anchor.evaluate(e=>e.open))await anchor.locator(':scope > summary').click();
   await anchor.locator('[name=position]').selectOption('day');
   await settings.locator('[name=windowEnd]').fill('00:29');
   await settings.locator('[name=endDayOffset]').selectOption('1');
   await settings.locator('[name=fold]').selectOption('earlier');
   await settings.locator('[name=endFold]').selectOption('later');
   await settings.locator('.chart-settings-apply').click();
   await f.locator('button[type=submit]').click();
   await pair.evaluate(e=>e.open=true);
   for(const flip of [false,true]){
    await pair.locator('[name=pairDateFirst]').selectOption(flip?'2010-11-07':'2010-11-06');
    await pair.locator('[name=pairDateSecond]').selectOption(flip?'2010-11-06':'2010-11-07');
    await pair.locator('button[type=submit]').click();
    const detail=pair.locator('[data-occupied-date-rule-durations]');
    await detail.evaluate(e=>e.open=true);
    const sel=detail.locator('[data-occupied-date-rule-picker] select');
    await sel.selectOption(await sel.locator('option[data-rule=six-clash][data-natal=Myo][data-observed=Yu]').getAttribute('value'));
    assert.equal(await detail.locator('[data-occupied-date-rule-timing-comparison=equal-checked]').count(),1);
    const contiguous=detail.locator('[data-date-rule-continuity]');
    assert.equal(await contiguous.getAttribute('data-date-rule-continuity'),flip?'first-longer':'second-longer');
    assert.deepEqual(await contiguous.locator('[data-date-rule-continuity-side]').evaluateAll(es=>es.map(e=>[e.dataset.observedMs,e.dataset.upperMs])),
     flip?[['1800000','1800000'],['1740000','1740000']]:[['1740000','1740000'],['1800000','1800000']]);
    assert.match(await contiguous.locator('[data-date-continuity-equal-total]').innerText(),
     {en:/totals are equal.*uninterrupted/u,ko:/더하면 같지만.*이어지는/u,ja:/合計は同じ.*途切れず/u}[lang]);
    assert.ok(await contiguous.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
   }
  }finally{await c.close();}
 }
 console.log('Date Selection same total but different continuous runs: all six locale/width checks');

 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const c=await browser.newContext({viewport:{width,height:850}});
  try{
   await c.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await c.newPage();p.setDefaultTimeout(12000);
   await p.goto(base+'/date-selection.html?example=date-selection-rule-across-signs');await settled(p,lang);
   await p.locator('#birth-date').fill('1994-03-18');await p.locator('#birth-time').fill('10:10');
   await p.locator('#chart-form .chart-settings-open').click();
   const birthSettings=p.locator('#chart-settings');
   await birthSettings.locator('[name=dayRule]').selectOption('midnight');
   await birthSettings.locator('.chart-settings-apply').click();
   if((await p.locator('#date-chart-mode').getAttribute('data-date-basis'))!=='ready')await p.locator('#chart-form button[type=submit]').click();
   const f=p.locator('#date-review-form'),settings=f.locator('#date-review-settings');
   await f.locator('[name=zone]').selectOption('America/St_Johns');
   for(const [key,value] of [['start','2004-10-30'],['end','2004-10-30'],['time','23:59']])
    await f.locator('[name='+key+']').fill(value);
   const proof=p.locator('#date-review-results [data-date-occupied-day-spans]');
   const summary=proof.locator('[data-date-day-visit-totals]');
   const title={en:/longest uninterrupted span/u,ko:/가장 길게 이어진 시간/u,ja:/最長の連続時間/u};
   for(const end of ['00:01','00:00']){
    await f.locator('.date-review-settings-open').click();
    const time=settings.locator('#date-time-options');
    if(!await time.evaluate(e=>e.open))await time.locator(':scope > summary').click();
    await settings.locator('[name=windowEnd]').fill(end);
    await settings.locator('[name=endDayOffset]').selectOption('1');
    await settings.locator('[name=fold]').selectOption('earlier');
    await settings.locator('[name=endFold]').selectOption('later');
    await settings.locator('.chart-settings-apply').click();
    await f.locator('button[type=submit]').click();
    await proof.evaluate(e=>{for(let x=e;x;x=x.parentElement)if(x.tagName==='DETAILS')x.open=true;});
    assert.deepEqual(await summary.locator('[data-date-day-visit-pillar]').evaluateAll(rows=>rows.map(e=>
     [e.dataset.dateDayVisitPillar,e.dataset.elapsedMs,e.dataset.visits,e.dataset.longestMs])),
     [['Im O','3600000','2','3540000'],['Gye Mi',end==='00:01'?'120000':'60000',end==='00:01'?'2':'1','60000']]);
    assert.equal(await proof.locator('[data-date-day-span]').count(),end==='00:01'?4:3);
    assert.match(await summary.innerText(),title[lang]);
   }
   const next={en:'ko',ko:'ja',ja:'en'}[lang];
   await p.locator('#site-locale').selectOption(next);await settled(p,next);
   assert.match(await summary.innerText(),title[next]);
   assert.ok(await summary.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
  }finally{await c.close();}
 }
 console.log('Date Selection shows total and longest occupied visits with an excluded finish in all six contexts.');
 // At the edge of the supported solar table, each booking has one
 // checked run. Only the earlier booking may continue beyond that run.
 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const c=await browser.newContext({viewport:{width,height:850}});
  try{
   await c.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await c.newPage();p.setDefaultTimeout(12000);
   await p.goto(base+'/date-selection.html?example=date-selection-rule-across-signs');await settled(p,lang);
   await p.locator('#birth-date').fill('1994-03-18');
   await p.locator('#birth-time').fill('10:10');
   await p.locator('#chart-form .chart-settings-open').click();
   const birthSettings=p.locator('#chart-settings');
   await birthSettings.locator('[name=dayRule]').selectOption('midnight');
   await birthSettings.locator('.chart-settings-apply').click();
   if((await p.locator('#date-chart-mode').getAttribute('data-date-basis'))!=='ready')await p.locator('#chart-form button[type=submit]').click();
   const f=p.locator('#date-review-form'),pair=p.locator('#paired-date-rules');
   await f.locator('[name=zone]').selectOption('UTC');
   for(const [key,value] of [['start','1901-02-03'],['end','1901-02-15'],['time','23:45']])
    await f.locator('[name='+key+']').fill(value);
   await f.locator('.date-review-settings-open').click();
   const settings=f.locator('#date-review-settings'),time=settings.locator('#date-time-options');
   if(!await time.evaluate(e=>e.open))await time.locator(':scope > summary').click();
   const anchor=settings.locator('#date-position-options');
   if(!await anchor.evaluate(e=>e.open))await anchor.locator(':scope > summary').click();
   await anchor.locator('[name=position]').selectOption('day');
   await settings.locator('[name=windowEnd]').fill('00:30');
   await settings.locator('[name=endDayOffset]').selectOption('1');
   await settings.locator('[name=fold]').selectOption('earlier');
   await settings.locator('[name=endFold]').selectOption('later');
   await settings.locator('.chart-settings-apply').click();
   await f.locator('button[type=submit]').click();
   await pair.evaluate(e=>e.open=true);
   for(const flip of [false,true]){
    await pair.locator('[name=pairDateFirst]').selectOption(flip?'1901-02-15':'1901-02-03');
    await pair.locator('[name=pairDateSecond]').selectOption(flip?'1901-02-03':'1901-02-15');
    await pair.locator('button[type=submit]').click();
    const detail=pair.locator('[data-occupied-date-rule-durations]');
    await detail.evaluate(e=>e.open=true);
    const sel=detail.locator('[data-occupied-date-rule-picker] select');
    await sel.selectOption(await sel.locator('option[data-rule=mutual-punishment][data-natal=Myo][data-observed=Ja]').getAttribute('value'));
    const delta=detail.locator('[data-occupied-date-rule-timing-comparison=ordering-unresolved]');
    assert.equal(await delta.count(),1);
    assert.equal(await delta.getAttribute('data-date-duration-cannot-be-longer'),flip?'first':'second');
    assert.match(await delta.innerText(),{
     en:/1901-02-15 cannot have more matching time than 1901-02-03.*tie cannot be ruled out/u,
     ko:/1901-02-15의 성립 시간이 1901-02-03보다 길어질 수는 없습니다.*같을 가능성/u,
     ja:/1901-02-15の成立時間は1901-02-03より長くなりません.*同じになる可能性/u,
    }[lang]);
    assert.deepEqual(await detail.locator('[data-occupied-date-rule-side]').evaluateAll(es=>es.map(
     el=>[el.dataset.elapsedMs,el.dataset.unresolvedMs])),flip?[['900000','0'],['900000','1800000']]:[['900000','1800000'],['900000','0']]);
    const continuity=detail.locator('[data-date-rule-continuity=ordering-unresolved]');
    assert.deepEqual(await continuity.locator('[data-date-rule-continuity-side]').evaluateAll(es=>es.map(
     e=>[e.dataset.observedMs,e.dataset.upperMs])),flip?[['900000','900000'],['900000','2700000']]:[['900000','2700000'],['900000','900000']]);
    const partial=continuity.locator('[data-upper-ms="2700000"]');
    assert.match(await partial.innerText(),{en:/15\s*min confirmed.*at most 45\s*min/u,ko:/연속 시간 15분.*최대 45분/u,ja:/連続時間は15分.*最大45分/u}[lang]);
    assert.match(await continuity.locator('[data-date-continuity-unresolved]').innerText(),
     {en:/unchecked time could change.*longer uninterrupted/u,ko:/미확인 구간.*더 오래 이어지는/u,ja:/未確認の時間帯.*長く続く/u}[lang]);
    assert.ok(await continuity.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
    const aligned=detail.locator('[data-date-rule-aligned-bounds=fixed]');
    assert.deepEqual([await aligned.getAttribute('data-observed-ms'),await aligned.getAttribute('data-upper-ms')],['900000','900000']);
    assert.match(await aligned.locator('p').innerText(),{en:/15 min matched.*Unchecked time cannot extend/u,ko:/15분 동안 성립.*늘릴 수는 없습니다/u,ja:/15分成立.*増えません/u}[lang]);
    assert.ok(await aligned.evaluate(e=>e.scrollWidth<=e.clientWidth+1));

   }
  }finally{await c.close();}
 }
 console.log('Date Selection partial continuity bounds: all six locale/width checks');
 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const c=await browser.newContext({viewport:{width,height:850}});
  try{
   await c.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await c.newPage();p.setDefaultTimeout(12000);
   await p.goto(base+'/date-selection.html?example=date-selection-rule-across-signs');await settled(p,lang);
   await p.locator('#birth-date').fill('1990-01-18');
   await p.locator('#birth-time').fill('10:10');
   await p.locator('#chart-form .chart-settings-open').click();
   const birthSettings=p.locator('#chart-settings');
   await birthSettings.locator('[name=dayRule]').selectOption('midnight');
   await birthSettings.locator('.chart-settings-apply').click();
   if((await p.locator('#date-chart-mode').getAttribute('data-date-basis'))!=='ready')await p.locator('#chart-form button[type=submit]').click();
   const f=p.locator('#date-review-form'),pair=p.locator('#paired-date-rules');
   await f.locator('[name=zone]').selectOption('UTC');
   for(const [key,value] of [['start','1901-02-03'],['end','1901-02-12'],['time','23:45']])
    await f.locator('[name='+key+']').fill(value);
   await f.locator('.date-review-settings-open').click();
   const settings=f.locator('#date-review-settings'),time=settings.locator('#date-time-options');
   if(!await time.evaluate(e=>e.open))await time.locator(':scope > summary').click();
   const anchor=settings.locator('#date-position-options');
   if(!await anchor.evaluate(e=>e.open))await anchor.locator(':scope > summary').click();
   await anchor.locator('[name=position]').selectOption('day');
   await settings.locator('[name=windowEnd]').fill('00:30');
   await settings.locator('[name=endDayOffset]').selectOption('1');
   await settings.locator('[name=fold]').selectOption('earlier');
   await settings.locator('[name=endFold]').selectOption('later');
   await settings.locator('.chart-settings-apply').click();
   await f.locator('button[type=submit]').click();
   await pair.evaluate(e=>e.open=true);
   for(const flip of [false,true]){
    await pair.locator('[name=pairDateFirst]').selectOption(flip?'1901-02-12':'1901-02-03');
    await pair.locator('[name=pairDateSecond]').selectOption(flip?'1901-02-03':'1901-02-12');
    await pair.locator('button[type=submit]').click();
    const families=pair.locator('[data-date-window-rule-families]');
    await families.evaluate(e=>e.open=true);
    const family=families.locator('[data-date-window-rule-family=punishment-pair][data-natal-sign=Mi]');
    const uninterrupted=family.locator('[data-date-rule-continuity=ordering-unresolved]');
    const bounds=await uninterrupted.locator('[data-date-rule-continuity-side]').evaluateAll(es=>es.map(e=>[e.dataset.observedMs,e.dataset.upperMs]));
    assert.deepEqual(bounds,flip?[['2700000','2700000'],['1800000','2700000']]:[['1800000','2700000'],['2700000','2700000']]);
    assert.equal(await uninterrupted.locator('[data-date-continuity-cannot-exceed]').getAttribute('data-date-continuity-cannot-exceed'),flip?'second':'first');
    assert.match(await uninterrupted.locator('[data-date-continuity-cannot-exceed]').innerText(),{en:/1901-02-03.*cannot have a longer.*1901-02-12/u,ko:/1901-02-03.*1901-02-12.*더 길게 이어지지는 않습니다/u,ja:/1901-02-03.*1901-02-12.*長くなりません/u}[lang]);
    const sources=family.locator('[data-date-rule-family-trace='+ (flip?'first':'second')+']');
    assert.deepEqual(await sources.locator('[data-date-rule-family-span]').evaluateAll(es=>es.map(e=>e.dataset.dateRuleFamilySpan)),['Chuk','Chuk,Sul']);
    assert.ok(await uninterrupted.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
   }
  }finally{await c.close();}
 }
 console.log('Date Selection continuous family limit across changing signs: all six locale/width checks');







 for(const width of [501,560,561,768])for(const lang of ['en','ko','ja']){
  const ctx=await browser.newContext({viewport:{width,height:640}});
  try{
   await ctx.addInitScript(locale=>localStorage.setItem('jeong.site.locale',locale),lang);
   const p=await ctx.newPage();await p.goto(base+'/date-selection.html?example=date-selection-day-window-shares');await settled(p,lang);
   await p.locator('.date-review-settings-open').click();
   const body=p.locator('#date-review-settings .chart-settings-body');
   const zone=body.locator('select[name=viewerZone]');
   await zone.selectOption('Asia/Tokyo');
   const sizes=await body.evaluate(e=>{
    const grid=e.querySelector('select[name=viewerZone]').closest('.date-field-grid');
    const right=e.getBoundingClientRect().left+e.clientWidth;
    return {columns:getComputedStyle(grid).gridTemplateColumns.split(' ').length, bodyOverflow:e.scrollWidth-e.clientWidth,
     rightOverflow:Math.max(...[...grid.querySelectorAll('input,select,small')].filter(x=>x.checkVisibility()).map(x=>x.getBoundingClientRect().right-right))};
   });
   assert.equal(sizes.columns,width<=560?1:2,lang+' '+width);
   assert.ok(sizes.bodyOverflow<=1&&sizes.rightOverflow<=1,lang+' '+width+' clipped settings: '+JSON.stringify(sizes));
   if(process.env.JEONG_DATE_SETTINGS_PROOF&&lang==='ja'&&width===501)await p.screenshot({path:process.env.JEONG_DATE_SETTINGS_PROOF});
   await p.keyboard.press('Escape');
   await p.locator('#date-review-settings').waitFor({state:'hidden'});
  }finally{await ctx.close();}
 }
 console.log('Date settings: no horizontal clipping at 501, 560, 561 and 768 px in three languages.');



 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const ctx=await browser.newContext({viewport:{width,height:900}});
  try{
   await ctx.addInitScript(locale=>localStorage.setItem('jeong.site.locale',locale),lang);
   const p=await ctx.newPage();await p.goto(base+'/relationship.html?example=relationship-staggered-decade-short');await settled(p,lang);
   const a=p.locator('#chart-form'),b=p.locator('#relationship-form'),submit=b.locator('button[type=submit]');
   await submit.click();
   const result=p.locator('#relationship-results');assert.ok(await result.innerText());
   const prior=await result.innerText(),trigger=b.locator('.comparison-settings-open'),dialog=b.locator('#comparison-birth-settings');
   const longitude=dialog.locator('[name=birthLongitude]'),apply=dialog.locator('.chart-settings-apply');
   assert.equal(await longitude.isVisible(),false);
   await trigger.click();assert.ok(await dialog.isVisible());
   const box=await dialog.boundingBox();assert.ok(box.x>=0&&box.x+box.width<=width);
   if(process.env.JEONG_RELATIONSHIP_PROOF && lang==='ko')await p.screenshot({path:process.env.JEONG_RELATIONSHIP_PROOF+'-'+width+'.png'});
   await longitude.fill('181');await longitude.press('Enter');
   assert.equal(await longitude.getAttribute('aria-invalid'),'true');
   assert.equal(await longitude.evaluate(e=>document.activeElement===e),true);
   assert.equal(await dialog.locator('[role=alert]').getAttribute('lang'),lang);
   assert.equal(await result.innerText(),prior);
   await p.keyboard.press('Escape');await dialog.waitFor({state:'hidden'});assert.equal(await longitude.inputValue(),'');
   assert.equal(await result.innerText(),prior);assert.equal(await trigger.evaluate(e=>document.activeElement===e),true);
   await trigger.click();await longitude.fill('126.98');await longitude.press('Enter');await dialog.waitFor({state:'hidden'});
   assert.equal(await longitude.inputValue(),'126.98');assert.ok(await result.innerText());
   const calendar=dialog.locator('[name=calendar]'),leap=dialog.locator('[name=leap]');
   const date=b.locator('[name=date]'),calendarHint=b.locator('.comparison-calendar-hint');
   assert.equal(await calendar.isVisible(),false);
   await date.fill('2024-05-20');await submit.click();
   const gregorian=await result.innerText(),birthReceipt=p.locator('#relationship-status');
   assert.match(await birthReceipt.innerText(),/2024-05-20/u);
   await trigger.click();
   assert.equal(await leap.isVisible(),false);
   await calendar.selectOption('korean-lunar');await leap.check();
   await apply.click();assert.equal(await leap.getAttribute('aria-invalid'),'true');
   assert.equal(await result.innerText(),gregorian);
   await p.keyboard.press('Escape');await dialog.waitFor({state:'hidden'});
   assert.equal(await calendar.inputValue(),'gregorian');assert.equal(await leap.isChecked(),false);
   assert.equal(await calendarHint.isVisible(),false);
   await trigger.click();await calendar.selectOption('korean-lunar');await apply.click();
   await dialog.waitFor({state:'hidden'});await calendarHint.waitFor();
   assert.equal(await calendarHint.getAttribute('lang'),lang);
   assert.match(await birthReceipt.innerText(),/2024-06-25/u);
   const overview=result.locator('#relationship-reading');
   for(const key of ['reason','warmth','adjustment','question','scope']){
    const copy=overview.locator('[data-relationship-overview-copy='+key+']');
    assert.equal(await copy.getAttribute('lang'),lang);
    assert.match(await copy.innerText(),lang==='ko'?/[가-힣]/u:lang==='ja'?/[ぁ-んァ-ン]/u:/[A-Za-z]/u);
   }
   const reason=overview.locator('[data-relationship-overview-copy=reason]');
   if(lang==='ko')assert.match(await reason.innerText(),/같은 천간 또는 지지/u);
   if(lang==='ja')assert.match(await reason.innerText(),/同じ天干または地支/u);
   if(lang==='en')assert.match(await reason.innerText(),/same pair of branches or stems/u);
   const q=overview.locator('[data-relationship-overview-copy=question]');
   if(lang==='ko')assert.match(await q.innerText(),/돕기 전에 먼저/u);
   if(lang==='ja')assert.match(await q.innerText(),/先に一声/u);
   const evidenceLinks=await overview.locator('[data-relationship-reading-lane] a.theory-link').evaluateAll(links=>links.map(a=>a.hash));
   assert.ok(evidenceLinks.includes('#punishment-pair'));
   const own=overview.locator('[data-relationship-natal-precedent]');
   await own.locator(':scope > summary').click();
   const branch=own.locator('h4').first(),example=own.locator('[data-relationship-natal-chart=b] h5').first();
   assert.equal(await branch.getAttribute('lang'),lang);
   assert.match(await branch.innerText(),lang==='ko'?/지지의 원국 관계/u:lang==='ja'?/地支と本人の命式/u:/Branch context/u);
   assert.match(await example.innerText(),lang==='ko'?/일지 신/u:lang==='ja'?/日支 申/u:/Day Sin/u);
   const related=own.locator('[data-relationship-natal-relation=same-signs]');
   assert.ok(await related.count()>0);assert.ok(await related.locator('a[href$="#six-harmony"]').count()>0);
   if(lang!=='en')assert.doesNotMatch(await own.innerText(),/Day Sin|Hour Sa|Branch context for both cues/u);
   if(process.env.JEONG_RELATIONSHIP_PROOF&&lang==='ko'){await branch.scrollIntoViewIfNeeded();await p.screenshot({path:process.env.JEONG_RELATIONSHIP_PROOF+'-natal-'+width+'.png'});}
   await own.locator(':scope > summary').click();


   if(process.env.JEONG_RELATIONSHIP_PROOF&&lang==='ko'){await calendarHint.scrollIntoViewIfNeeded();await p.screenshot({path:process.env.JEONG_RELATIONSHIP_PROOF+'-lunar-'+width+'.png'});}
   const lunarResult=await result.innerText(),time=b.locator('[name=time]'),boundary=dialog.locator('[name=dayRule]');
   await time.fill('25:25');await trigger.click();
   await boundary.selectOption((await boundary.inputValue())==='late-rat'?'midnight':'late-rat');await apply.click();
   await dialog.waitFor({state:'hidden'});
   assert.equal(await leap.getAttribute('aria-invalid'),null);
   assert.equal(await time.getAttribute('aria-invalid'),'true');
   assert.equal(await time.evaluate(e=>document.activeElement===e),true);
   const invalidClock=b.locator('#relationship-main-birth-error');
   assert.equal(await invalidClock.getAttribute('lang'),lang);
   assert.match(await invalidClock.innerText(),/00:00.*23:59/u);
   assert.ok(await time.evaluate(e=>e.closest('label').contains(document.getElementById('relationship-main-birth-error'))));
   assert.equal(await result.innerText(),lunarResult);
   if(process.env.JEONG_RELATIONSHIP_PROOF&&lang==='ko'){await time.scrollIntoViewIfNeeded();await p.screenshot({path:process.env.JEONG_RELATIONSHIP_PROOF+'-bad-clock-'+width+'.png'});}
   await time.fill('1010');assert.equal(await time.getAttribute('aria-invalid'),null);
   await submit.click();assert.match(await birthReceipt.innerText(),/2024-06-25/u);
   await date.fill('2024-13-20');await submit.click();
   assert.equal(await date.getAttribute('aria-invalid'),'true');
   assert.equal(await date.evaluate(e=>document.activeElement===e),true);
   await date.fill('2024-05-20');await submit.click();
   await trigger.click();await calendar.selectOption('gregorian');await apply.click();
   await dialog.waitFor({state:'hidden'});assert.equal(await calendarHint.isVisible(),false);
   const afterSettings=await result.innerText();
   const initialDate=await b.locator('[name=date]').inputValue(),initialLens=await b.locator('[name=lens]').inputValue();
   const otherLens=initialLens==='friends'?'family':'friends';
   await b.locator('[name=lens]').selectOption(otherLens);
   const draft=b.locator('[data-relationship-draft]');await draft.waitFor();
   assert.equal(await draft.locator('[role=status]').getAttribute('lang'),lang);
   assert.equal(await result.innerText(),afterSettings);
   assert.equal(await b.locator('#relationship-swap').isDisabled(),true);
   await b.locator('[name=date]').fill('2024-11-02');
   if(process.env.JEONG_RELATIONSHIP_PROOF&&lang==='ko'){await draft.scrollIntoViewIfNeeded();await p.screenshot({path:process.env.JEONG_RELATIONSHIP_PROOF+'-draft-'+width+'.png'});}
   await draft.locator('button').click();
   await draft.waitFor({state:'hidden'});
   assert.equal(await b.locator('[name=lens]').inputValue(),initialLens);
   assert.equal(await b.locator('[name=date]').inputValue(),initialDate);
   assert.equal(await b.locator('#relationship-swap').isDisabled(),false);
   assert.equal(await result.innerText(),afterSettings);
   await b.locator('[name=zone]').selectOption('America/New_York');await b.locator('[name=date]').fill('2024-11-03');
   await b.locator('[name=time]').fill('01:30');await submit.click();
   assert.equal(await result.innerText(),afterSettings);
   const fold=dialog.locator('[name=fold]');await dialog.waitFor();
   assert.equal(await fold.evaluate(e=>document.activeElement===e),true);
   assert.match(await dialog.locator('.repeated-clock-offsets').innerText(),/UTC−04:00.*UTC−05:00/u);
   await fold.selectOption('later');await apply.click();await dialog.waitFor({state:'hidden'});
   assert.notEqual(await result.innerText(),afterSettings);assert.equal(await fold.inputValue(),'later');
   assert.equal(await draft.isVisible(),false);
   const primary=p.locator('#chart-form'),aDialog=primary.locator('#chart-settings');
   await primary.locator('#birth-time-zone').selectOption('America/New_York');
   await primary.locator('#birth-date').fill('2024-11-03');
   await primary.locator('#birth-time').fill('01:30');
   await submit.click();await aDialog.waitFor();
   const aFold=aDialog.locator('[name=fold]');
   await aFold.selectOption('earlier');
   await aDialog.locator('.chart-settings-apply').click();await aDialog.waitFor({state:'hidden'});
   assert.equal(await aFold.inputValue(),'earlier');assert.equal(await fold.inputValue(),'later');
   await draft.waitFor({state:'hidden'});
   const applied=await result.innerText();
   await primary.locator('#birth-time').fill('02:30');await b.locator('[name=time]').fill('02:30');
   assert.equal(await aFold.inputValue(),'');assert.equal(await fold.inputValue(),'');
   await draft.locator('button').click();
   assert.equal(await primary.locator('#birth-time').inputValue(),'01:30');
   assert.equal(await b.locator('[name=time]').inputValue(),'01:30');
   assert.equal(await aFold.inputValue(),'earlier','Discard must restore Chart A’s verified earlier occurrence');
   assert.equal(await fold.inputValue(),'later','Each chart keeps its own verified occurrence');
   await draft.waitFor({state:'hidden'});assert.equal(await result.innerText(),applied);
   await submit.click();
   assert.equal(await aDialog.isVisible(),false);assert.equal(await dialog.isVisible(),false);
   assert.equal(await result.innerText(),applied);

  }finally{await ctx.close();}
 }
 console.log('Relationship: verified Chart B Enter-to-Apply, longitude error and repeated birth time in three languages.');

 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const c=await browser.newContext({viewport:{width,height:850}});
  try{
   await c.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await c.newPage();await p.goto(base+'/relationship.html');await settled(p,lang);
   const a=p.locator('#chart-form'),b=p.locator('#relationship-form');
   const out=p.locator('#relationship-results'),notes=out.locator('[data-relationship-solar-minute]');
   await a.locator('#birth-date').fill('1994-03-09');
   await a.locator('#birth-time').fill('10:10');
   await a.locator('#birth-time-zone').selectOption('Asia/Seoul');
   await b.locator('[name=date]').fill('2024-02-04');
   await b.locator('[name=time]').fill('17:26');
   await b.locator('[name=zone]').selectOption('Asia/Seoul');
   const submit=b.locator('button[type=submit]');await submit.click();
   const only=async(side,utc,scope)=>{
    const n=notes.filter({has:p.locator('time[datetime="'+utc+'"]')});
    assert.equal(await n.count(),1);
    assert.equal(await n.getAttribute('data-relationship-solar-minute'),side);
    assert.equal(await n.getAttribute('data-pillar-scope'),scope);
    assert.ok(await n.isVisible());
    assert.ok(await n.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
    return n;
   };
   const label={en:/Chart B.*year and month pillars/u,ko:/사주 B.*연주와 월주/u,ja:/命式 B.*年柱と月柱/u};
   const observed=await only('b','2024-02-04T08:26:49.630Z','year-month');
   assert.equal(await notes.count(),1);assert.match(await observed.innerText(),label[lang]);
   const next={en:'ko',ko:'ja',ja:'en'}[lang];
   await p.locator('#site-locale').selectOption(next);await settled(p,next);
   assert.match(await observed.innerText(),label[next]);
   await p.locator('#site-locale').selectOption(lang);await settled(p,lang);
   await b.locator('#relationship-swap').click();
   await only('a','2024-02-04T08:26:49.630Z','year-month');assert.equal(await notes.count(),1);
   await a.locator('#birth-time').fill('17:27');
   assert.equal(await notes.count(),1,'An unsubmitted edit must not change applied clock evidence');
   await submit.click();assert.equal(await notes.count(),0);
   await a.locator('#birth-time').fill('17:26');
   await b.locator('[name=date]').fill('2024-03-05');await b.locator('[name=time]').fill('11:22');
   await submit.click();assert.equal(await notes.count(),2);
   await only('a','2024-02-04T08:26:49.630Z','year-month');
   const month=await only('b','2024-03-05T02:22:28.877Z','month');
   assert.doesNotMatch(await month.innerText(),label[lang]);
   await assertLanguage(p,lang,'relationship.html');
  }finally{await c.close();}
 }
 console.log('Relationship keeps each recorded-minute solar boundary attached to the applied chart in all six contexts.');

 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const ctx=await browser.newContext({viewport:{width,height:900}});
  try{
   await ctx.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await ctx.newPage();p.setDefaultTimeout(12000);await p.goto(base+'/relationship.html');await settled(p,lang);
   const a=p.locator('#chart-form'),b=p.locator('#relationship-form'),submit=b.locator('button[type=submit]');
   await a.locator('#birth-date').fill('1994-03-09');await a.locator('#birth-time').fill('10:10');await a.locator('#birth-time-zone').selectOption('Asia/Seoul');
   await b.locator('[name=zone]').selectOption('Asia/Seoul');await b.locator('[name=time]').fill('10:10');
   const trace=p.locator('#relationship-position-roles');
   const year=trace.locator('[data-role-position-direction=aFromB] [data-role-target-position=year]');
   const hidden=year.locator('[data-position-hidden-slot]');
   const names={en:[/Carryover hidden stem/u,/Intermediate hidden stem/u],ko:[/지장간 여기/u,/지장간 중기/u],ja:[/蔵干の余気/u,/蔵干の中気/u]};
   async function open(){await trace.evaluate(e=>{for(let x=e;x;x=x.parentElement)if(x.tagName==='DETAILS')x.open=true;});}
   async function check(l,old){
    await open();
    const pairs=await hidden.evaluateAll(es=>es.map(e=>[e.dataset.positionHiddenSlot,e.dataset.positionHiddenStem,e.querySelector('a')?.dataset.positionHiddenRole]));
    assert.deepEqual(pairs,old?[['carryover','Jeong','hurting-officer'],['intermediate','Eul','rival']]:
     [['carryover','Gye','direct-resource'],['intermediate','Sin','direct-officer']]);
    for(let i=0;i<2;i++){
     assert.match(await hidden.nth(i).innerText(),names[l][i]);
     assert.equal(await hidden.nth(i).locator('a').getAttribute('href'),'ten-gods.html#'+pairs[i][2]);
    }
    assert.equal(await year.locator('[data-position-role-slot=visible] a').getAttribute('href'),'ten-gods.html#hurting-officer');
    assert.equal(await year.locator('[data-position-role-slot=principal] a').getAttribute('href'),'ten-gods.html#direct-wealth');
    const geometry=await trace.locator(':scope > .hidden-pillars').evaluate(e=>[e.clientWidth,getComputedStyle(e).gridTemplateColumns.split(' ').filter(track=>parseFloat(track)>1).length]);
    assert.equal(geometry[1],geometry[0]>=586?2:1);
    assert.ok(await trace.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
    await assertLanguage(p,l,'relationship.html');
   }
   await b.locator('[name=date]').fill('1997-06-01');await submit.click();await check(lang,false);
   const next={en:'ko',ko:'ja',ja:'en'}[lang];await p.locator('#site-locale').selectOption(next);await settled(p,next);await check(next,false);
   await b.locator('[name=date]').fill('1967-06-01');await submit.click();await check(next,true);
   await b.locator('[name=time]').fill('');await submit.click();await check(next,true);
   assert.equal(await trace.locator('[data-role-position-direction=aFromB] [data-role-target-position=hour] [data-position-hidden-slot]').count(),0);
  }finally{await ctx.close();}
 }
 console.log('Relationship compares all real directional hidden-stem roles without filling an unknown Hour in all six contexts.');
 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const ctx=await browser.newContext({viewport:{width,height:900}});
  try{
   await ctx.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await ctx.newPage();p.setDefaultTimeout(12000);await p.goto(base+'/relationship.html');await settled(p,lang);
   const a=p.locator('#chart-form'),b=p.locator('#relationship-form'),submit=b.locator('button[type=submit]');
   await a.locator('#birth-date').fill('1994-03-09');await a.locator('#birth-time').fill('10:10');await a.locator('#birth-time-zone').selectOption('Asia/Seoul');
   await b.locator('[name=zone]').selectOption('Asia/Seoul');await b.locator('[name=time]').fill('10:10');
   await b.locator('[name=lens]').selectOption('family');
   const row=p.locator('[data-relationship-question=family] [data-relationship-question-block=family-background] [data-question-role-reference=A]');
   const slots=row.locator('[data-question-role-slot]');
   const caption={en:/A Day Stem Gap → B Year branch/u,ko:/A 일간 갑 → B 년지/u,ja:/Aの日干 甲 → Bの年支/u};
   const roleWords={en:['Direct Resource','Direct Officer','Direct Wealth'],ko:['정인','정관','정재'],ja:['印綬','正官','正財']};
   async function verify(l,old){
    const expected=old?[['carryover','Jeong','hurting-officer'],['intermediate','Eul','rival'],['principal','Gi','direct-wealth']]:
     [['carryover','Gye','direct-resource'],['intermediate','Sin','direct-officer'],['principal','Gi','direct-wealth']];
    assert.equal(await row.getAttribute('data-question-role-status'),'derived');
    assert.deepEqual(await slots.evaluateAll(es=>es.map(e=>[e.dataset.questionRoleSlot,e.dataset.questionRoleStem,e.querySelector('a')?.dataset.questionRoleId])),expected);
    assert.match(await row.innerText(),caption[l]);
    for(let i=0;i<3;i++){
     assert.equal(await slots.nth(i).locator('a').getAttribute('href'),'ten-gods.html#'+expected[i][2]);
     if(!old)assert.equal(await slots.nth(i).locator('a').innerText(),roleWords[l][i]);
    }
    assert.ok(await row.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
    await assertLanguage(p,l,'relationship.html');
   }
   await b.locator('[name=date]').fill('1997-06-01');await submit.click();await verify(lang,false);
   const next={en:'ko',ko:'ja',ja:'en'}[lang];await p.locator('#site-locale').selectOption(next);await settled(p,next);await verify(next,false);
   await b.locator('[name=date]').fill('1967-06-01');await submit.click();await verify(next,true);
   await b.locator('[name=lens]').selectOption('collaboration');await submit.click();
   const work=p.locator('[data-relationship-question=collaboration] [data-relationship-question-block=working-roles] [data-question-role-reference=A]');
   assert.equal(await work.getAttribute('data-question-role-axis'),'stem');
   assert.deepEqual(await work.locator('[data-question-role-slot]').evaluateAll(es=>es.map(e=>e.dataset.questionRoleSlot)),['visible']);
   await b.locator('[name=lens]').selectOption('partners');await b.locator('[name=time]').fill('');await b.locator('[name=zone]').selectOption('UTC');await submit.click();
   const uncertain=p.locator('[data-relationship-question=partners] [data-relationship-question-pair=day-hour-branch]');
   const uA=uncertain.locator('[data-question-role-reference=A]'),uB=uncertain.locator('[data-question-role-reference=B]');
   assert.equal(await uA.getAttribute('data-question-role-status'),'target-unconfirmed');
   assert.equal(await uA.locator('[data-question-role-slot]').count(),0);
   assert.equal(await uB.getAttribute('data-question-role-status'),'derived');
   assert.ok(await uB.locator('[data-question-role-slot]').count()>0);
   await b.locator('[name=zone]').selectOption('Asia/Seoul');await submit.click();
   assert.equal(await uA.getAttribute('data-question-role-status'),'target-unconfirmed');
   assert.equal(await uB.getAttribute('data-question-role-status'),'anchor-unconfirmed');
   assert.equal(await uB.locator('[data-question-role-slot]').count(),0);
   await assertLanguage(p,next,'relationship.html');
  }finally{await ctx.close();}
 }
 console.log('Relationship questions compare each target’s directional roles independently from structural evidence in all six contexts.');

 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const ctx=await browser.newContext({viewport:{width,height:900}});
  try{
   await ctx.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await ctx.newPage();p.setDefaultTimeout(12000);await p.goto(base+'/relationship.html');await settled(p,lang);
   const a=p.locator('#chart-form'),b=p.locator('#relationship-form'),submit=b.locator('button[type=submit]');
   await a.locator('#birth-date').fill('1994-03-09');await a.locator('#birth-time-zone').selectOption('Asia/Seoul');
   await b.locator('[name=zone]').selectOption('Asia/Seoul');await b.locator('[name=time]').fill('10:10');
   await b.locator('[name=lens]').selectOption('family');await b.locator('[name=date]').fill('1997-06-01');
   const question=p.locator('[data-relationship-question=family] [data-relationship-question-block=family-background]');
   const direction=question.locator('[data-question-role-reference=A]'),detail=question.locator('[data-question-role-natal-echo-reference=A]');
   const gye=detail.locator('[data-question-natal-echo-stem=Gye]'),sin=detail.locator('[data-question-natal-echo-stem=Sin]');
   const open=async d=>{if(!await d.evaluate(e=>e.open))await d.locator(':scope > summary').click();};
   const apply=async(time)=>{await a.locator('#birth-time').fill(time);await submit.click();};
   const roles=()=>direction.locator('[data-question-role-slot]').evaluateAll(es=>es.map(e=>[e.dataset.questionRoleSlot,e.dataset.questionRoleStem,e.querySelector('a')?.dataset.questionRoleId]));
   const exactCopy={en:/Exact stem also occurs/u,ko:/자신의 원국에 같은 글자가 있습니다/u,ja:/基準となる命式に同じ干があり/u};
   const absentCopy={en:/No exact stem or phase counterpart/u,ko:/같은 글자나 같은 오행의 다른 음양이 없습니다/u,ja:/同じ干も同じ五行で陰陽の異なる干もありません/u};
   await apply('02:10');await open(detail);
   assert.equal(await gye.getAttribute('data-question-natal-echo-status'),'exact');
   assert.match(await gye.innerText(),exactCopy[lang]);
   const source=gye.locator('[data-question-natal-echo-witness=exact]');
   assert.deepEqual(await source.evaluateAll(es=>es.map(e=>[e.dataset.questionNatalEchoPosition,e.dataset.questionNatalEchoGrade,e.dataset.questionNatalEchoWitnessStem,e.querySelector('a')?.getAttribute('href')])),[['hour','carryover','Gye','ten-gods.html#direct-resource']]);
   const old=await roles();
   await apply('04:10');await open(detail);
   assert.deepEqual(await roles(),old);assert.equal(await gye.getAttribute('data-question-natal-echo-status'),'not-in-checked-natal');assert.equal(await source.count(),0);
   assert.match(await gye.innerText(),absentCopy[lang]);
   const next={en:'ko',ko:'ja',ja:'en'}[lang];await p.locator('#site-locale').selectOption(next);await settled(p,next);await open(detail);
   assert.match(await gye.innerText(),absentCopy[next]);assert.ok(await detail.evaluate(e=>e.scrollWidth<=e.clientWidth+1));await assertLanguage(p,next,'relationship.html');
   await a.locator('#birth-time-zone').selectOption('UTC');await apply('');await open(detail);
   assert.equal(await gye.getAttribute('data-question-natal-echo-status'),'reference-unconfirmed');assert.equal(await source.count(),0);
   assert.equal(await sin.getAttribute('data-question-natal-echo-status'),'exact');
   assert.equal(await detail.locator('[data-question-natal-echo-position=hour]').count(),0);
   await a.locator('#birth-time-zone').selectOption('Asia/Seoul');await apply('04:10');
   await b.locator('[name=date]').fill('1967-06-01');await submit.click();
   const other=question.locator('[data-question-role-natal-echo-reference=B]');await open(other);
   const samePhase=other.locator('[data-question-natal-echo-stem=Sin]');
   assert.equal(await samePhase.getAttribute('data-question-natal-echo-status'),'phase-counterpart');
   assert.equal(await samePhase.locator('[data-question-natal-echo-witness=exact]').count(),0);
   assert.deepEqual(await samePhase.locator('[data-question-natal-echo-witness=other]').evaluateAll(es=>es.map(e=>[e.dataset.questionNatalEchoPosition,e.dataset.questionNatalEchoGrade,e.dataset.questionNatalEchoWitnessStem,e.querySelector('a')?.getAttribute('href')])),[['month','intermediate','Gyeong','ten-gods.html#indirect-wealth'],['day','principal','Gyeong','ten-gods.html#indirect-wealth'],['hour','intermediate','Gyeong','ten-gods.html#indirect-wealth']]);
   await b.locator('.comparison-settings-open').click();const settings=b.locator('#comparison-birth-settings');await settings.locator('[name=dayRule]').selectOption('midnight');await settings.locator('.chart-settings-apply').click();await settings.waitFor({state:'hidden'});await b.locator('[name=time]').fill('');await submit.click();await open(other);
   assert.equal(await samePhase.getAttribute('data-question-natal-echo-status'),'phase-counterpart-reference-unconfirmed');
   assert.equal(await samePhase.locator('[data-question-natal-echo-witness=exact]').count(),0);
   assert.equal(await samePhase.locator('[data-question-natal-echo-witness=other]').count(),2);
   assert.match(await samePhase.innerText(),{en:/an exact stem in unresolved positions is still possible/u,ko:/같은 천간이 있을 가능성은 남아 있습니다/u,ja:/同じ干がある可能性が残ります/u}[next]);
   await b.locator('[name=time]').fill('02:10');await submit.click();await open(other);
   assert.equal(await samePhase.getAttribute('data-question-natal-echo-status'),'exact-and-counterpart');
   assert.deepEqual(await samePhase.locator('[data-question-natal-echo-witness=exact]').evaluateAll(es=>es.map(e=>[e.dataset.questionNatalEchoPosition,e.dataset.questionNatalEchoGrade,e.dataset.questionNatalEchoWitnessStem])),[['hour','intermediate','Sin']]);
   await assertLanguage(p,next,'relationship.html');
  }finally{await ctx.close();}
 }
 console.log('Relationship traces incoming question roles to each reference chart without confusing same-phase counterparts or unknown positions in all six contexts.');

 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const ctx=await browser.newContext({viewport:{width,height:900}});
  try{
   await ctx.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await ctx.newPage();p.setDefaultTimeout(12000);await p.goto(base+'/relationship.html');await settled(p,lang);
   const a=p.locator('#chart-form'),b=p.locator('#relationship-form'),submit=b.locator('button[type=submit]');
   await a.locator('#birth-date').fill('1994-03-09');await a.locator('#birth-time-zone').selectOption('Asia/Seoul');await a.locator('#birth-time').fill('02:10');
   await a.locator('.chart-settings-open').click();const as=a.locator('#chart-settings');await as.locator('[name=dayRule]').selectOption('midnight');await as.locator('.chart-settings-apply').click();await as.waitFor({state:'hidden'});
   await b.locator('[name=zone]').selectOption('Asia/Seoul');await b.locator('[name=time]').fill('10:10');await b.locator('[name=date]').fill('1997-06-01');await b.locator('[name=lens]').selectOption('partners');
   await b.locator('.comparison-settings-open').click();const bs=b.locator('#comparison-birth-settings');await bs.locator('[name=dayRule]').selectOption('midnight');await bs.locator('.chart-settings-apply').click();await bs.waitFor({state:'hidden'});
   const detail=p.locator('[data-relationship-directional-summary]'),left=detail.locator('[data-directional-summary-reference=A]'),right=detail.locator('[data-directional-summary-reference=B]');
   const sin=left.locator('[data-directional-summary-role=direct-officer]'),mu=left.locator('[data-directional-summary-role=indirect-wealth]');
   const open=async()=>{if(!await detail.evaluate(e=>e.open))await detail.locator(':scope > summary').click();};
   const counts=async el=>[await el.getAttribute('data-directional-summary-type'),await el.getAttribute('data-directional-summary-witness-count'),await el.getAttribute('data-directional-summary-route-count')];
   const sources=el=>el.locator('[data-directional-summary-witness]').evaluateAll(es=>es.map(e=>[e.dataset.directionalSummaryWitness,e.dataset.directionalSummaryWitnessRoutes]));
   const snapshot=el=>el.locator('[data-directional-summary-role]').evaluateAll(es=>es.map(e=>[e.dataset.directionalSummaryRole,e.dataset.directionalSummaryType,e.dataset.directionalSummaryWitnessCount,e.dataset.directionalSummaryRouteCount,Array.from(e.querySelectorAll('[data-directional-summary-witness]')).map(w=>w.dataset.directionalSummaryWitness)]));
   const copy={en:/One actual source reused across questions/u,ko:/같은 위치의 근거를 여러 질문에서 사용/u,ja:/同じ位置の根拠を複数の問いで参照/u};
   await submit.click();await open();
   assert.equal(await left.getAttribute('data-directional-summary-status'),'checked');
   assert.deepEqual(await counts(sin),['same-witness-reused','1','2']);assert.match(await sin.innerText(),copy[lang]);
   assert.deepEqual(await sources(sin),[['day/branch/carryover','2']]);
   assert.deepEqual(await counts(mu),['multiple-positions','2','3']);
   assert.deepEqual(await sources(mu),[['day/branch/principal','2'],['hour/branch/carryover','1']]);
   const before=await snapshot(right);
   await b.locator('[name=time]').fill('');await submit.click();await open();
   assert.equal(await left.getAttribute('data-directional-summary-status'),'partial');
   assert.deepEqual(await counts(mu),['same-witness-reused','1','2']);
   assert.deepEqual(await sources(mu),[['day/branch/principal','2']]);assert.deepEqual(await snapshot(right),before);
   const next={en:'ko',ko:'ja',ja:'en'}[lang];await p.locator('#site-locale').selectOption(next);await settled(p,next);await open();
   assert.match(await mu.innerText(),copy[next]);assert.match(await left.innerText(),{en:/Unconfirmed target positions/u,ko:/미확인 위치/u,ja:/未確認の位置/u}[next]);
   assert.ok(await detail.evaluate(e=>e.scrollWidth<=e.clientWidth+1));await assertLanguage(p,next,'relationship.html');
   await b.locator('[name=time]').fill('10:10');await b.locator('[name=lens]').selectOption('family');await submit.click();await open();
   assert.deepEqual(await counts(sin),['multiple-positions','2','3']);
   assert.deepEqual((await sources(sin)).map(x=>x[0].split('/')[0]),['year','day']);
   await assertLanguage(p,next,'relationship.html');
  }finally{await ctx.close();}
 }
 console.log('Relationship separates reused question routes from distinct directional chart witnesses in all six contexts.');

 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const ctx=await browser.newContext({viewport:{width,height:900}});
  try{
   await ctx.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await ctx.newPage();p.setDefaultTimeout(12000);await p.goto(base+'/relationship.html');await settled(p,lang);
   const a=p.locator('#chart-form'),b=p.locator('#relationship-form'),submit=b.locator('button[type=submit]');
   await a.locator('#birth-date').fill('1994-03-09');await a.locator('#birth-time-zone').selectOption('Asia/Seoul');await a.locator('#birth-time').fill('02:10');
   await a.locator('.chart-settings-open').click();const as=a.locator('#chart-settings');await as.locator('[name=dayRule]').selectOption('midnight');await as.locator('.chart-settings-apply').click();await as.waitFor({state:'hidden'});
   await b.locator('[name=zone]').selectOption('Asia/Seoul');await b.locator('[name=time]').fill('10:10');await b.locator('[name=date]').fill('1997-06-01');await b.locator('[name=lens]').selectOption('family');
   await b.locator('.comparison-settings-open').click();const bs=b.locator('#comparison-birth-settings');await bs.locator('[name=dayRule]').selectOption('midnight');await bs.locator('.chart-settings-apply').click();await bs.waitFor({state:'hidden'});
   const detail=p.locator('[data-relationship-directional-summary]'),left=detail.locator('[data-relationship-reference-summary=A]'),right=detail.locator('[data-relationship-reference-summary=B]');
   const mu=left.locator('[data-reference-summary-witness="year/principal/Mu"]'),yearSin=left.locator('[data-reference-summary-witness="year/carryover/Sin"]'),hourSin=left.locator('[data-reference-summary-witness="hour/intermediate/Sin"]');
   const open=async()=>{if(!await detail.evaluate(e=>e.open))await detail.locator(':scope > summary').click();};
   const counts=el=>el.locator('[data-reference-summary-witness-count]').evaluate(e=>[e.dataset.referenceSummaryWitnessCount,e.dataset.referenceSummaryLinkCount,e.dataset.referenceSummaryRouteCount]);
   const witnessCounts=el=>el.evaluate(e=>[e.dataset.referenceWitnessLinks,e.dataset.referenceWitnessRoutes]);
   const links=el=>el.locator('[data-reference-witness-link]').evaluateAll(es=>es.map(e=>[e.dataset.referenceWitnessLink,e.dataset.referenceWitnessLinkKind,e.dataset.referenceWitnessLinkRoutes]));
   const heading={en:/Repeated references to your own chart/u,ko:/자신의 원국에서 반복 참조한 근거/u,ja:/自身の命式で繰り返し参照される根拠/u};
   await submit.click();await open();
   assert.equal(await left.getAttribute('data-reference-summary-status'),'checked');assert.deepEqual(await counts(left),['10','15','21']);assert.match(await left.innerText(),heading[lang]);
   assert.deepEqual(await witnessCounts(mu),['2','3']);
   assert.deepEqual(await links(mu),[['year/branch/principal/Gi','counterpart','2'],['day/branch/principal/Mu','exact','1']]);
   for(const x of [yearSin,hourSin])assert.deepEqual(await witnessCounts(x),['2','3']);
   const before=await counts(right);
   await a.locator('#birth-time').fill('');await submit.click();await open();
   assert.equal(await left.getAttribute('data-reference-summary-status'),'partial');assert.equal(await hourSin.count(),0);
   assert.deepEqual(await links(mu),[['year/branch/principal/Gi','counterpart','2'],['day/branch/principal/Mu','exact','1']]);assert.deepEqual(await counts(right),before);
   const next={en:'ko',ko:'ja',ja:'en'}[lang];await p.locator('#site-locale').selectOption(next);await settled(p,next);await open();
   assert.match(await left.innerText(),heading[next]);assert.ok(await detail.evaluate(e=>e.scrollWidth<=e.clientWidth+1));await assertLanguage(p,next,'relationship.html');
   await a.locator('#birth-time').fill('04:10');await b.locator('[name=date]').fill('1967-06-01');await submit.click();await open();
   const visible=right.locator('[data-reference-summary-witness="year/visible/Jeong"]'),hidden=right.locator('[data-reference-summary-witness="year/carryover/Jeong"]');
   assert.equal(await visible.count(),1);assert.equal(await hidden.count(),1);assert.deepEqual(await links(visible),await links(hidden));
   await assertLanguage(p,next,'relationship.html');
   await a.locator('#birth-time').fill('02:10');await b.locator('[name=date]').fill('1997-06-01');await submit.click();
   const box=p.locator('[data-relationship-question=family] [data-relationship-question-block=family-background] [data-relationship-pair-role-correspondence]');
   const openBox=async()=>{if(!await box.evaluate(e=>e.open))await box.locator(':scope > summary').click();};
   const pairLinks=()=>box.locator('[data-relationship-pair-role-link]').evaluateAll(es=>es.map(e=>[
    e.dataset.relationshipPairRoleLink,e.dataset.relationshipPairRoleAlignment,e.dataset.relationshipPairRoleSlots,
    ...Array.from(e.querySelectorAll('[data-relationship-pair-role-source]')).map(row=>[row.dataset.relationshipPairRoleSource,row.dataset.relationshipPairRoleStem,row.dataset.relationshipPairRoleObserver,row.querySelector('a')?.getAttribute('href')])]));
   await openBox();assert.deepEqual(await pairLinks(),[
    ['same-stem','same-role','carryover/intermediate',['A','Sin','B','ten-gods.html#direct-officer'],['B','Sin','A','ten-gods.html#direct-officer']],
    ['opposite-polarity','different-role','principal/principal',['A','Mu','B','ten-gods.html#indirect-wealth'],['B','Gi','A','ten-gods.html#direct-wealth']]]);
   const pairTitle={en:/Compare the stems in these two pillars/u,ko:/두 기둥의 천간·지장간 직접 비교/u,ja:/二つの柱の干・蔵干を直接比較/u};
   assert.match(await box.innerText(),pairTitle[next]);assert.ok(await box.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
   await b.locator('[name=date]').fill('1997-06-02');await submit.click();await openBox();
   assert.deepEqual(await pairLinks(),[
    ['same-stem','different-role','carryover/intermediate',['A','Sin','B','ten-gods.html#seven-killings'],['B','Sin','A','ten-gods.html#direct-officer']],
    ['opposite-polarity','same-role','principal/principal',['A','Mu','B','ten-gods.html#direct-wealth'],['B','Gi','A','ten-gods.html#direct-wealth']]]);
   await b.locator('[name=lens]').selectOption('partners');await b.locator('[name=time]').fill('');await submit.click();
   const unknown=p.locator('[data-relationship-question=partners] [data-relationship-question-pair=day-hour-branch] [data-relationship-pair-role-correspondence]');
   assert.equal(await unknown.getAttribute('data-relationship-pair-role-correspondence'),'partial');assert.equal(await unknown.locator('[data-relationship-pair-role-link]').count(),0);
   await assertLanguage(p,next,'relationship.html');

  }finally{await ctx.close();}
 }
 console.log('Relationship preserves physical reference slots while separating exact and counterpart target links in all six contexts.');
 console.log('Relationship distinguishes the same actual stem from opposite polarity at the selected pair and reads both Day Stem perspectives independently in all six contexts.');






 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const ctx=await browser.newContext({viewport:{width,height:900}});
  try{
   await ctx.addInitScript(x=>localStorage.setItem('jeong.site.locale',x),lang);
   const p=await ctx.newPage();await p.goto(base+'/relationship.html');await settled(p,lang);
   const a=p.locator('#chart-form'),b=p.locator('#relationship-form'),submit=b.locator('button[type=submit]');
   const firstDate=a.locator('#birth-date'),secondDate=b.locator('[name=date]');
   const firstCard=p.locator('[data-relationship-chart=a]'),secondCard=p.locator('[data-relationship-chart=b]');
   const [ab,bb]=await Promise.all([firstCard.boundingBox(),secondCard.boundingBox()]);
   assert.ok(width<680?bb.y>=ab.y+ab.height:Math.abs(ab.y-bb.y)<1);
   assert.deepEqual(await p.locator('.relationship-card-head h2').allTextContents(),
    {en:['Chart A','Chart B'],ko:['사주 A','사주 B'],ja:['命式 A','命式 B']}[lang]);
   const names={en:['Chart A settings','Chart B settings'],ko:['사주 A 설정','사주 B 설정'],ja:['命式 A の設定','命式 B の設定']}[lang];
   assert.deepEqual(await p.locator('.relationship-card-head button').allTextContents(),names);
   const aTrigger=firstCard.getByRole('button',{name:names[0],exact:true});
   const aDialog=firstCard.locator('#chart-settings');
   await aTrigger.click();
   const calendar=aDialog.locator('#birth-calendar');await calendar.selectOption('korean-lunar');
   await p.keyboard.press('Escape');assert.equal(await calendar.inputValue(),'gregorian');
   assert.equal(await aTrigger.evaluate(e=>e===document.activeElement),true);
   await submit.click();assert.equal(await firstDate.evaluate(e=>e===document.activeElement),true);
   await firstDate.fill('1994-03-18');await a.locator('#birth-time').fill('10:10');
   await submit.click();assert.equal(await secondDate.evaluate(e=>e===document.activeElement),true);
   await secondDate.fill('1994-03-19');await b.locator('[name=time]').fill('10:10');
   await submit.click();
   const panel=p.locator('#relationship-reading [data-relationship-perspective-summary]');
   const read=async()=>{
    await panel.locator(':scope > summary').click();
    assert.equal(await panel.locator(':scope > summary').getAttribute('lang'),lang);
    assert.ok(await panel.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
    return panel.locator('[data-relationship-perspective]').evaluateAll(rows=>rows.map(row=>Array.from(row.querySelectorAll('a'),link=>[link.hash,link.lang])));
   };
   const original=[[['#hurting-officer',lang],['#direct-officer',lang]],[['#direct-resource',lang],['#rival',lang]]];
   assert.deepEqual(await read(),original);
   const sources=()=>panel.locator('[data-perspective-stem]').evaluateAll(rows=>rows.map(e=>[e.dataset.perspectiveStem,e.dataset.perspectiveBranch??null,e.textContent.trim(),e.lang]));
   const expected={
    en:[['Gap',null,'Gap'],['Mu','Jin','Mu in Jin'],['Gye',null,'Gye'],['Eul','Myo','Eul in Myo']],
    ko:[['Gap',null,'갑'],['Mu','Jin','진의 무'],['Gye',null,'계'],['Eul','Myo','묘의 을']],
    ja:[['Gap',null,'甲'],['Mu','Jin','辰の戊'],['Gye',null,'癸'],['Eul','Myo','卯の乙']],
   }[lang].map(row=>[...row,lang]);
   assert.deepEqual(await sources(),expected);
   assert.ok(await panel.locator("[data-relationship-perspective-role]").evaluateAll(links=>links.every(link=>getComputedStyle(link).whiteSpace==="nowrap")));
   const tone=p.locator('[data-relationship-overview-temperature]');
   const before=await tone.getAttribute('data-relationship-overview-temperature');
   const result=p.locator('#relationship-results');const content=await result.innerText();
   const draft=b.locator('[data-relationship-draft]');
   await firstDate.fill('1994-13-18');await submit.click();
   assert.equal(await result.innerText(),content);assert.ok(await draft.isVisible());
   assert.equal(await firstDate.evaluate(e=>e===document.activeElement),true);
   await draft.locator('button').click();assert.equal(await firstDate.inputValue(),'1994-03-18');
   assert.equal(await draft.isVisible(),false);assert.equal(await result.innerText(),content);
   await b.locator('#relationship-swap').click();
   assert.deepEqual(await read(),[...original].reverse());
   assert.deepEqual(await sources(),[...expected.slice(2),...expected.slice(0,2)]);
   assert.equal(await tone.getAttribute('data-relationship-overview-temperature'),before);
  }finally{await ctx.close();}
 }
 console.log('Relationship perspective: both Day-role sources and chart swap preserve evidence while reversing the reference.');
 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const ctx=await browser.newContext({viewport:{width,height:900}});
  try{
   await ctx.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await ctx.newPage();p.setDefaultTimeout(15000);await p.goto(base+'/relationship.html');await settled(p,lang);
   const a=p.locator('#chart-form'),b=p.locator('#relationship-form'),submit=b.locator('button[type=submit]');
   const panel=p.locator('[data-relationship-climate-context]');
   const pair=panel.locator('[data-relationship-climate-month-pair]');
   const heading={en:/Climate context of both birth charts/u,ko:/두 명식의 조후 근거/u,ja:/二つの命式の調候の根拠/u};
   const open=async()=>{if(!await panel.evaluate(e=>e.open))await panel.locator(':scope > summary').click();};
   const slot=(direction,location)=>panel.locator('[data-relationship-climate-direction='+direction+'] [data-relationship-climate-slot="'+location+'"]');
   const axis=(direction,k)=>slot(direction,'month/branch').locator('[data-relationship-climate-axis='+k+']');
   const read=async()=>[await pair.getAttribute('data-thermal'),await pair.getAttribute('data-moisture')];
   const witnesses=async direction=>(await axis(direction,'thermal').getAttribute('data-same-positions')).split(' ');
   await a.locator('#birth-date').fill('2000-01-11');await a.locator('#birth-time-zone').selectOption('Asia/Seoul');await a.locator('#birth-time').fill('10:10');
   await b.locator('[name=zone]').selectOption('Asia/Seoul');await b.locator('[name=time]').fill('10:10');await b.locator('[name=date]').fill('1994-03-18');await b.locator('[name=lens]').selectOption('family');
   await submit.click();await open();
   assert.match(await panel.locator(':scope > summary').innerText(),heading[lang]);assert.deepEqual(await read(),['opposite','unassigned']);
   const first=await witnesses('aFromB'),second=await witnesses('bFromA');
   assert.ok(first.includes('day/stem'));assert.equal(first.length,5);assert.deepEqual(second,['day/stem']);
   const tone=p.locator('[data-relationship-overview-temperature]'),before=await tone.getAttribute('data-relationship-overview-temperature');
   await b.locator('#relationship-swap').click();await open();assert.deepEqual(await witnesses('aFromB'),second);assert.deepEqual(await witnesses('bFromA'),first);
   assert.equal(await tone.getAttribute('data-relationship-overview-temperature'),before);
   await b.locator('#relationship-swap').click();await open();
   await a.locator('#birth-date').fill('2000-01-12');await submit.click();await open();
   const newWitness=await witnesses('aFromB');assert.ok(newWitness.includes('day/branch'));assert.ok(!newWitness.includes('day/stem'));assert.deepEqual(await read(),['opposite','unassigned']);
   const next={en:'ko',ko:'ja',ja:'en'}[lang];await p.locator('#site-locale').selectOption(next);await settled(p,next);await open();
   assert.match(await panel.locator(':scope > summary').innerText(),heading[next]);assert.deepEqual(await witnesses('aFromB'),newWitness);
   await b.locator('[name=time]').fill('');await b.locator('.comparison-settings-open').click();
   const bs=b.locator('#comparison-birth-settings');await bs.locator('[name=dayRule]').selectOption('late-rat');await bs.locator('.chart-settings-apply').click();await bs.waitFor({state:'hidden'});
   await submit.click();await open();assert.equal(await slot('aFromB','hour/stem').getAttribute('data-status'),'withheld');
   assert.equal(await slot('aFromB','hour/stem').locator('[data-relationship-climate-axis]').count(),0);
   assert.equal(await axis('bFromA','thermal').getAttribute('data-month-relation'),'opposite');
   assert.ok(await panel.evaluate(e=>e.scrollWidth<=e.clientWidth+1));await assertLanguage(p,next,'relationship.html');
   await b.locator('[name=date]').fill('1994-04-05');await b.locator('[name=time]').fill('09:31');await submit.click();await open();
   assert.deepEqual(await read(),['withheld','withheld']);assert.equal(await slot('aFromB','month/branch').getAttribute('data-status'),'withheld');
   assert.equal(await axis('bFromA','thermal').getAttribute('data-month-relation'),'withheld');await assertLanguage(p,next,'relationship.html');
   // The same two charts yield different reference-conditioned elemental paths.
   await a.locator('#birth-date').fill('1999-05-06');await a.locator('#birth-time').fill('10:10');
   await b.locator('[name=date]').fill('2000-08-20');await b.locator('[name=time]').fill('10:10');await submit.click();
   const balance=p.locator('[data-relationship-balance-context]'),dir=d=>balance.locator('[data-relationship-balance-direction='+d+']');
   const wealth=d=>dir(d).locator('[data-relationship-balance-route=wealth-resource]');
   const openBalance=async d=>{if(!await d.evaluate(e=>e.open))await d.locator(':scope > summary').click();};
   await openBalance(balance);await openBalance(wealth('aFromB'));await openBalance(wealth('bFromA'));
   assert.equal(await wealth('aFromB').getAttribute('data-reference-state'),'checked-absent');
   assert.equal(await wealth('aFromB').getAttribute('data-activation'),'completes-checked-absence');
   assert.equal(await wealth('bFromA').getAttribute('data-reference-state'),'confirmed');
   assert.equal(await wealth('bFromA').getAttribute('data-activation'),'additional-witnesses');
   const routeWitness=wealth('aFromB').locator('[data-relationship-balance-source="incoming/reference"]');
   assert.equal(await routeWitness.getAttribute('data-scope'),'mixed');
   assert.equal(await routeWitness.getAttribute('data-left'),'incoming/year/branch/intermediate incoming/month/branch/intermediate');
   const words={en:/Middle Gye.*Direct Wealth/u,ko:/중기 계.*정재/u,ja:/中気 癸.*正財/u};
   const title={en:/Directional elemental mechanisms between birth charts/u,ko:/두 명식 사이의 오행 작용 경로/u,ja:/二つの命式の間の五行の作用経路/u};
   assert.match(await routeWitness.innerText(),words[next]);assert.match(await balance.locator(':scope > summary').innerText(),title[next]);
   const score=await tone.getAttribute('data-relationship-overview-temperature');
   for(const locale of ['ko','ja','en']){
    await p.locator('#site-locale').selectOption(locale);await settled(p,locale);await openBalance(balance);await openBalance(wealth('aFromB'));
    assert.match(await balance.locator(':scope > summary').innerText(),title[locale]);assert.match(await routeWitness.innerText(),words[locale]);
    assert.equal(await wealth('aFromB').getAttribute('data-activation'),'completes-checked-absence');
    assert.ok(await balance.evaluate(e=>e.scrollWidth<=e.clientWidth+1));await assertLanguage(p,locale,'relationship.html');
   }
   await b.locator('#relationship-swap').click();await openBalance(balance);
   assert.equal(await wealth('aFromB').getAttribute('data-activation'),'additional-witnesses');
   assert.equal(await wealth('bFromA').getAttribute('data-activation'),'completes-checked-absence');
   assert.equal(await tone.getAttribute('data-relationship-overview-temperature'),score);
   await b.locator('#relationship-swap').click();await openBalance(balance);
   // Partner's own Day Stem is unknown, but A can still classify confirmed partner positions.
   await b.locator('[name=date]').fill('1994-03-18');await b.locator('[name=time]').fill('');
   await b.locator('.comparison-settings-open').click();await bs.locator('[name=dayRule]').selectOption('late-rat');await bs.locator('.chart-settings-apply').click();await bs.waitFor({state:'hidden'});
   await submit.click();await openBalance(balance);
   assert.equal(await dir('bFromA').getAttribute('data-anchor'),'withheld');
   assert.equal(await dir('bFromA').locator('[data-relationship-balance-source]').count(),0);
   assert.ok(await dir('aFromB').locator('[data-relationship-balance-source]').count()>0);
   assert.ok((await dir('aFromB').getAttribute('data-incoming-withheld')).split(' ').includes('day/stem'));
   await b.locator('[name=date]').fill('1994-04-05');await b.locator('[name=time]').fill('09:31');await submit.click();await openBalance(balance);
   assert.ok((await dir('aFromB').getAttribute('data-incoming-withheld')).split(' ').includes('month/branch'));
   assert.ok(await dir('aFromB').locator('[data-relationship-balance-source]').evaluateAll(es=>es.every(e=>!((e.dataset.left??'')+' '+(e.dataset.right??'')).includes('incoming/month/'))));
   await assertLanguage(p,'en','relationship.html');
  }finally{await ctx.close();}
 }
 console.log('Relationship distinguishes one-direction route completion from additional counterpart witnesses, unknown anchor and term boundary in all six contexts.');
 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const ctx=await browser.newContext({viewport:{width,height:900}});
  try{
   await ctx.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await ctx.newPage();p.setDefaultTimeout(15000);await p.goto(base+'/relationship.html');await settled(p,lang);
   const a=p.locator('#chart-form'),b=p.locator('#relationship-form'),submit=b.locator('button[type=submit]'),panel=p.locator('[data-relationship-root-exposure]');
   const open=async d=>{if(!await d.evaluate(e=>e.open))await d.locator(':scope > summary').click();};
   const heading={en:/Own stem roots and counterpart correspondence/u,ko:/자신의 통근과 상대 명식의 대응 관계/u,ja:/自身の通根と相手の命式の対応/u};
   const only={en:/Other chart only/u,ko:/상대 명식에만 확인/u,ja:/相手の命式のみに確認/u};
   const group=(dir,pos)=>panel.locator('[data-relationship-root-direction='+dir+'] [data-relationship-root-stem='+pos+']'),row=(dir,pos,kind)=>group(dir,pos).locator('[data-relationship-root-kind='+kind+']');
   async function apply(){
    await submit.click();await panel.waitFor({state:'visible'});await open(panel);await open(panel.locator('[data-relationship-root-direction=aFromB]'));await open(group('aFromB','day'));
   }
   await a.locator('#birth-date').fill('1994-01-01');await a.locator('#birth-time-zone').selectOption('Asia/Seoul');await a.locator('#birth-time').fill('04:10');
   await b.locator('[name=date]').fill('1994-01-02');await b.locator('[name=time]').fill('10:10');await b.locator('[name=zone]').selectOption('Asia/Seoul');await b.locator('[name=lens]').selectOption('partners');
   const exact=row('aFromB','day','exact-stem-root'),same=row('aFromB','day','same-phase-root');
   await apply();
   assert.equal(await exact.getAttribute('data-own'),'checked-absent');assert.equal(await exact.getAttribute('data-counterpart'),'checked-absent');
   assert.ok(await same.locator('[data-relationship-root-source=other] [data-relationship-root-witness="hour/hidden/principal"]').count());
   await b.locator('[name=time]').fill('12:10');await apply();
   assert.equal(await exact.getAttribute('data-own'),'checked-absent');assert.equal(await exact.getAttribute('data-counterpart'),'observed');assert.equal(await exact.getAttribute('data-correspondence'),'counterpart-only');
   assert.equal(await exact.locator('[data-relationship-root-source=other] [data-relationship-root-witness="hour/hidden/principal"]').count(),1);
   assert.equal(await exact.locator('[data-relationship-root-source=own] [data-relationship-root-witness]').count(),0);
   const score=p.locator('[data-relationship-overview-temperature]'),before=await score.getAttribute('data-relationship-overview-temperature');
   for(const locale of ['ko','ja','en']){
    await p.locator('#site-locale').selectOption(locale);await settled(p,locale);
    await open(panel);await open(panel.locator('[data-relationship-root-direction=aFromB]'));await open(group('aFromB','day'));
    assert.match(await panel.locator(':scope > summary').innerText(),heading[locale]);assert.match(await exact.innerText(),only[locale]);
    assert.equal(await exact.getAttribute('data-correspondence'),'counterpart-only');assert.ok(await panel.evaluate(e=>e.scrollWidth<=e.clientWidth+1));await assertLanguage(p,locale,'relationship.html');
   }
   await b.locator('#relationship-swap').click();await open(panel);await open(panel.locator('[data-relationship-root-direction=bFromA]'));await open(group('bFromA','day'));
   assert.equal(await row('bFromA','day','exact-stem-root').getAttribute('data-correspondence'),'counterpart-only');
   assert.equal(await score.getAttribute('data-relationship-overview-temperature'),before);
   await b.locator('#relationship-swap').click();await open(panel);
   await b.locator('[name=time]').fill('');await apply();assert.equal(await exact.getAttribute('data-counterpart'),'withheld');assert.equal(await exact.getAttribute('data-correspondence'),'counterpart-withheld');
   assert.equal(await exact.locator('[data-relationship-root-source=other] [data-relationship-root-withheld=hour]').count(),1);
   // Missing B reference is different from an actually missing B roster.
   await b.locator('[name=date]').fill('1994-03-18');
   await b.locator('.comparison-settings-open').click();const bSettings=b.locator('#comparison-birth-settings');
   await bSettings.locator('[name=dayRule]').selectOption('late-rat');await bSettings.locator('.chart-settings-apply').click();await bSettings.waitFor({state:'hidden'});
   await apply();await open(panel.locator('[data-relationship-root-direction=bFromA]'));await open(group('bFromA','day'));
   const missing=group('bFromA','day'),note=missing.locator('[data-relationship-root-reference-withheld]');
   assert.equal(await missing.getAttribute('data-reference'),'withheld');await note.waitFor({state:'visible'});assert.equal(await note.count(),1);
   assert.equal(await missing.locator('[data-relationship-root-kind],[data-relationship-root-withheld]').count(),0);
   const bYear=group('bFromA','year');assert.notEqual(await bYear.getAttribute('data-reference'),'withheld');await open(bYear);
   await bYear.locator('[data-relationship-root-kind]').first().waitFor({state:'visible'});assert.equal(await bYear.locator('[data-relationship-root-kind]').count(),3);
   const missingCopy={en:/The reference stem is unconfirmed, so this position was not compared/u,ko:/기준 천간이 확정되지 않아 두 명식의 대응을 비교하지 않았습니다/u,ja:/基準となる天干が未確定のため、対応関係は比較していません/u};
   for(const locale of ['ko','ja','en']){
    await p.locator('#site-locale').selectOption(locale);await settled(p,locale);
    await open(panel);await open(panel.locator('[data-relationship-root-direction=bFromA]'));await open(missing);
    assert.match(await note.innerText(),missingCopy[locale]);assert.equal(await missing.locator('[data-relationship-root-kind],[data-relationship-root-withheld]').count(),0);
    assert.notEqual(await bYear.getAttribute('data-reference'),'withheld');await assertLanguage(p,locale,'relationship.html');
   }
   await assertLanguage(p,'en','relationship.html');
  }finally{await ctx.close();}
 }
 console.log('Relationship keeps own natal root and counterpart physical correspondence separate through polarity changes, unknown birth times, chart swap and all six contexts.');

 console.log('Relationship distinguishes directional climate witnesses on the same month, reverses them on swap, and preserves withheld birth positions in all six contexts.');


 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const ctx=await browser.newContext({viewport:{width,height:900}});
  try{
   await ctx.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await ctx.newPage();p.setDefaultTimeout(12000);await p.goto(base+'/relationship.html');await settled(p,lang);
   const a=p.locator('#chart-form'),b=p.locator('#relationship-form');
   await a.locator('#birth-date').fill('1994-03-09');await a.locator('#birth-time').fill('10:10');
   await a.locator('[name=zone]').selectOption('Asia/Seoul');
   await b.locator('[name=date]').fill('1994-03-25');await b.locator('[name=time]').fill('10:10');
   await b.locator('[name=zone]').selectOption('Asia/Seoul');await b.locator('button[type=submit]').click();
   const panel=p.locator('#relationship-timing-context');
   const open=async node=>{if(!await node.evaluate(e=>e.open))await node.locator(':scope > summary').click();};
   await open(panel);
   const f=panel.locator(':scope > form'),cue=f.locator('[name=cue]');
   await cue.selectOption(await cue.locator('[data-relationship-cue="branch:year:month:six-harmony"]').getAttribute('value'));
   const da=f.locator('[name=observationDaeunA]'),db=f.locator('[name=observationDaeunB]');
   await da.locator('xpath=ancestor::details[1]/summary').click();
   await da.selectOption('forward');
   await f.locator('[name=observationDayRule]').selectOption('midnight');
   const later=panel.locator('[data-relationship-observation-delta]');
   const result=later.locator('[data-relationship-delta-period=daeun] [data-joint-relationship-role-change]');
   const summary=result.locator('[data-relationship-role-evidence-by-chart]');
   const shape=()=>summary.locator('[data-relationship-role-evidence-chart]').evaluateAll(rows=>rows.map(x=>x.dataset.evidenceState));
   async function compare(first,second,direction){
    await db.selectOption(direction);await f.locator('[name=date]').fill(first);await f.locator('[name=time]').fill('12:00');
    await f.locator(':scope > button[type=submit]').click();
    await open(later);await later.locator('[name=laterRelationshipDate]').fill(second);await later.locator('[name=laterRelationshipTime]').fill('12:00');
    await later.locator(':scope > form button[type=submit]').click();await open(result);
   }
   await compare('2023-03-05','2023-03-06','reverse');
   assert.equal(await result.getAttribute('data-joint-relationship-role-change'),'pair-relation-changed');
   assert.deepEqual(await shape(),['changed','unchanged']);
   const unchanged=summary.locator('[data-relationship-role-evidence-chart=b]');
   const copy={en:/same at both observations/u,ko:/근거 글자와 십성이 같습니다/u,ja:/根拠の文字と通変星が同じ/u};
   assert.match(await unchanged.innerText(),copy[lang]);
   const next={en:'ko',ko:'ja',ja:'en'}[lang];
   await p.locator('#site-locale').selectOption(next);await settled(p,next);
   assert.match(await unchanged.innerText(),copy[next]);
   assert.ok(await summary.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
   await compare('2023-03-05','2023-03-06','');
   assert.equal(await result.getAttribute('data-joint-relationship-role-change'),'withheld');
   assert.deepEqual(await shape(),['changed','unconfirmed']);
   await compare('2020-08-21','2020-08-22','reverse');
   assert.deepEqual(await shape(),['unchanged','changed']);
   await compare('2024-03-18','2026-03-18','reverse');
   assert.equal(await result.getAttribute('data-joint-relationship-role-change'),'same-pair-relation-and-evidence');
   assert.equal(await summary.count(),0);
  }finally{await ctx.close();}
 }
 console.log('Relationship separates a changed role, unchanged role and unchecked role by chart in six locale and width contexts.');

 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const ctx=await browser.newContext({viewport:{width,height:900}});
  try{
   await ctx.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await ctx.newPage();p.setDefaultTimeout(12000);await p.goto(base+'/relationship.html');await settled(p,lang);
   const a=p.locator('#chart-form'),b=p.locator('#relationship-form');
   await a.locator('#birth-date').fill('1994-03-09');await a.locator('#birth-time').fill('10:10');
   await a.locator('[name=zone]').selectOption('Asia/Seoul');
   await b.locator('[name=date]').fill('1994-03-10');await b.locator('[name=time]').fill('10:10');
   await b.locator('[name=zone]').selectOption('Asia/Seoul');
   await b.locator('[name=lens]').selectOption('partners');
   await b.locator('button[type=submit]').click();
   const panel=p.locator('#relationship-timing-context');
   const open=async e=>{if(!await e.evaluate(x=>x.open))await e.locator(':scope > summary').click();};
   await open(panel);
   const f=panel.locator(':scope > form'),cue=f.locator('[name=cue]');
   await cue.selectOption(await cue.locator('[data-relationship-cue="branch:day:day:six-harmony"]').getAttribute('value'));
   await f.locator('[name=observationDayRule]').selectOption('midnight');
   await f.locator('[name=date]').fill('2024-03-07');await f.locator('[name=time]').fill('12:00');
   await f.locator(':scope > button[type=submit]').click();
   const later=panel.locator('[data-relationship-observation-delta]');
   const progress=later.locator('[data-relationship-question-progression=partners]');
   const note=progress.locator('[data-relationship-question-timing-block=shared-commitments] [data-relationship-exact-endpoint-shift=ilun][data-first-side=b][data-second-side=a]').first();
   async function compare(second,time='12:00'){
    await open(later);await later.locator('[name=laterRelationshipDate]').fill(second);await later.locator('[name=laterRelationshipTime]').fill(time);
    await later.locator(':scope > form button[type=submit]').click();await open(progress);
    await note.waitFor();
   }
   await compare('2024-03-08');
   assert.equal(await note.getAttribute('data-relationship-checked-ilun-handoff-utc'),'2024-03-07T15:00:00.000Z');
   const copy={en:/Chart B to Chart A.*00:00.*not an event/us,ko:/00:00.*B 명식에서 A 명식.*뜻하지는 않습니다/us,ja:/00:00.*BからA.*意味|00:00.*BからA.*示すものではありません/us};
   assert.match(await note.innerText(),copy[lang]);
   const next={en:'ko',ko:'ja',ja:'en'}[lang];
   await p.locator('#site-locale').selectOption(next);await settled(p,next);
   assert.equal(await progress.evaluate(e=>e.open),true);
   assert.match(await note.innerText(),copy[next]);
   assert.ok(await note.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
   await compare('2024-03-08','00:00');
   assert.equal(await note.getAttribute('data-relationship-checked-ilun-handoff-utc'),null);
   const finalCopy={en:/final observation.*Chart A.*adds no elapsed time/su,ko:/마지막 관측 시각.*A 명식.*성립 시간에 포함하지 않습니다/su,ja:/最後の時点.*Aの命式.*経過時間には加えません/su};
   assert.equal(await note.getAttribute('data-relationship-checked-ilun-final-utc'),'2024-03-07T15:00:00.000Z');
   assert.match(await note.innerText(),finalCopy[next]);
   await p.locator('#site-locale').selectOption(lang);await settled(p,lang);
   assert.match(await note.innerText(),finalCopy[lang]);
   await compare('2024-03-08','00:01');
   assert.equal(await note.getAttribute('data-relationship-checked-ilun-final-utc'),null);
   assert.equal(await note.getAttribute('data-relationship-checked-ilun-handoff-utc'),'2024-03-07T15:00:00.000Z');
   await compare('2024-03-20');
   assert.equal(await note.getAttribute('data-relationship-checked-ilun-final-utc'),null);
   assert.equal(await note.getAttribute('data-relationship-checked-ilun-handoff-utc'),null);
   await a.locator('#birth-date').fill('1994-03-17');await b.locator('[name=date]').fill('1994-03-20');
   await b.locator('button[type=submit]').click();await open(panel);
   await cue.selectOption(await cue.locator('[data-relationship-cue="branch:day:day:six-harm"]').getAttribute('value'));
   await f.locator('[name=observationDayRule]').selectOption('midnight');
   await f.locator('[name=date]').fill('2024-03-03');await f.locator('[name=time]').fill('12:00');
   await f.locator(':scope > button[type=submit]').click();
   await compare('2024-03-06');
   const gapCopy={en:/Chart B stops matching.*Neither chart matches until.*Chart A/su,
    ko:/B 명식에서 이 일운 관계가 끝납니다.*두 명식 모두에서 성립하지 않다가.*A 명식에서 성립합니다/su,
    ja:/Bの命式でこの日運の組み合わせが途切れます.*どちらの命式にも当てはまらず.*Aの命式で該当します/su};
   assert.equal(await note.getAttribute('data-relationship-ilun-gap-start'),'2024-03-03T15:00:00.000Z');
   assert.equal(await note.getAttribute('data-relationship-ilun-gap-end'),'2024-03-05T15:00:00.000Z');
   assert.equal(await note.getAttribute('data-relationship-ilun-gap-ms'),'172800000');
   assert.match(await note.innerText(),gapCopy[lang]);
   await p.locator('#site-locale').selectOption(next);await settled(p,next);
   assert.match(await note.innerText(),gapCopy[next]);
   assert.ok(await note.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
   await compare('2024-03-06','00:00');
   assert.equal(await note.getAttribute('data-relationship-ilun-gap-ms'),'172800000');
   assert.match(await note.innerText(),{en:/adds no elapsed time for Chart A/su,ko:/A의 성립 시간에는 포함하지 않습니다/su,ja:/Aの経過時間には加えません/su}[next]);
   await p.locator('#site-locale').selectOption(lang);await settled(p,lang);
   await assertLanguage(p,lang,'relationship.html');
  }finally{await ctx.close();}
 }
 console.log('Relationship shows a fully checked gap between exact Ilun matches in all six contexts.');
 console.log('Relationship locates the checked Ilun handoff without claiming a life event in all six contexts.');
 console.log('Relationship distinguishes a verified final Ilun observation without adding elapsed time in all six contexts.');

 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const ctx=await browser.newContext({viewport:{width,height:900}});
  try{
   await ctx.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await ctx.newPage();p.setDefaultTimeout(12000);await p.goto(base+'/relationship.html');await settled(p,lang);
   const a=p.locator('#chart-form'),b=p.locator('#relationship-form');
   await a.locator('#birth-date').fill('1994-03-09');await a.locator('#birth-time').fill('10:10');
   await a.locator('[name=zone]').selectOption('Asia/Seoul');
   await b.locator('[name=date]').fill('1994-03-10');await b.locator('[name=time]').fill('10:10');
   await b.locator('[name=zone]').selectOption('Asia/Seoul');
   await b.locator('[name=lens]').selectOption('partners');
   await b.locator('button[type=submit]').click();
   const panel=p.locator('#relationship-timing-context');
   const open=async e=>{if(!await e.evaluate(x=>x.open))await e.locator(':scope > summary').click();};
   await open(panel);
   const f=panel.locator(':scope > form'),cue=f.locator('[name=cue]');
   await cue.selectOption(await cue.locator('[data-relationship-cue="branch:day:day:six-harmony"]').getAttribute('value'));
   await f.locator('[name=zone]').selectOption('America/St_Johns');
   await f.locator('[name=observationDayRule]').selectOption('midnight');
   await f.locator('[name=date]').fill('2004-10-30');await f.locator('[name=time]').fill('23:59');
   await f.locator('[name=fold]').selectOption('earlier');
   await f.locator(':scope > button[type=submit]').click();
   const later=panel.locator('[data-relationship-observation-delta]');
   const progress=later.locator('[data-relationship-question-progression=partners]');
   const note=progress.locator('[data-relationship-question-timing-block=shared-commitments] [data-relationship-exact-endpoint-shift=ilun][data-first-side=b][data-second-side=a]').first();
   await open(later);
   await later.locator('[name=laterRelationshipDate]').fill('2004-10-31');
   await later.locator('[name=laterRelationshipTime]').fill('00:01');
   await later.locator(':scope > form button[type=submit]').click();
   await open(progress);
   const list=progress.locator('[data-relationship-question-timing-block=shared-commitments] [data-relationship-ilun-switches="3"]');
   await list.waitFor();
   assert.deepEqual(await list.locator('li').evaluateAll(rows=>rows.map(e=>[e.dataset.firstSide,e.dataset.secondSide,e.dataset.relationshipIlunSwitchUtc])),[
    ['b','a','2004-10-31T02:30:00.000Z'],['a','b','2004-10-31T02:31:00.000Z'],['b','a','2004-10-31T03:30:00.000Z']]);
   const copy={en:/matches 3 times.*not events/u,ko:/3번 바뀝니다.*뜻하지는 않습니다/u,ja:/3回変わります.*示すものではありません/u};
   assert.match(await note.innerText(),copy[lang]);
   const next={en:'ko',ko:'ja',ja:'en'}[lang];
   await p.locator('#site-locale').selectOption(next);await settled(p,next);
   assert.match(await note.innerText(),copy[next]);
   assert.ok(await list.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
  }finally{await ctx.close();}
 }
 console.log('Relationship replays three exact Ilun switches across a checked clock rollback in all six contexts.');

 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const ctx=await browser.newContext({viewport:{width,height:900}});
  try{
   await ctx.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await ctx.newPage();p.setDefaultTimeout(12000);await p.goto(base+'/calculator.html');await settled(p,lang);
   const birth=p.locator('#chart-form'),candidate=p.locator('#birth-hour-possibilities');
   const rule=birth.locator('select[name=dayRule]');
   const pairBox=candidate.locator('[data-feasible-month-day-pairs]');
   const localized={en:/Gyeong Ja.*Eul Yu/us,ko:/경자.*을유/us,ja:/庚子.*乙酉/us};
   await birth.locator('#birth-date').fill('2027-01-05');
   await birth.locator('#birth-time-zone').selectOption('Asia/Seoul');
   await birth.locator('#birth-time-unknown').check();
   async function run(value){
    await rule.selectOption(value);
    await birth.locator('button[type=submit]').click();
    const supplements=p.locator('#calendar-natal-details');
    if(!await supplements.evaluate(e=>e.open))await supplements.locator(':scope > summary').click();
    if(!await candidate.evaluate(e=>e.open))await candidate.locator(':scope > summary').click();
    await candidate.locator('[data-hour-candidate]').first().waitFor();
   }
   await run('late-rat');
   const expect=['Gyeong Ja|Gap Sin','Gyeong Ja|Eul Yu','Sin Chuk|Eul Yu'];
   const pairs=()=>pairBox.locator('[data-feasible-month-day-pair]').evaluateAll(rows=>rows.map(x=>x.dataset.feasibleMonthDayPair));
   assert.deepEqual(await pairs(),expect);
   const middle=pairBox.locator('[data-feasible-month-day-pair="Gyeong Ja|Eul Yu"]');
   assert.match(await middle.innerText(),localized[lang]);
   const next={en:'ko',ko:'ja',ja:'en'}[lang];
   await p.locator('#site-locale').selectOption(next);await settled(p,next);
   assert.equal(await candidate.evaluate(e=>e.open),true);
   assert.deepEqual(await pairs(),expect);
   assert.match(await middle.innerText(),localized[next]);
   assert.ok(await pairBox.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
   await run('midnight');
   assert.equal(await pairBox.count(),0);
   assert.equal(await birth.locator('#birth-time').inputValue(),'');
   await assertLanguage(p,next,'calculator.html');
  }finally{await ctx.close();}
 }
 console.log('Manseoryeok shows only reachable joint month and day pillars in all six contexts.');


 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const ctx=await browser.newContext({viewport:{width,height:900}});
  try{
   await ctx.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await ctx.newPage();await p.goto(base+'/relationship.html');await settled(p,lang);
   const a=p.locator('#chart-form'),b=p.locator('#relationship-form');
   await a.locator('#birth-date').fill('1994-03-09');await a.locator('#birth-time').fill('10:10');
   await a.locator('[name=zone]').selectOption('Asia/Seoul');
   await b.locator('[name=date]').fill('1994-03-25');await b.locator('[name=time]').fill('10:10');
   await b.locator('[name=zone]').selectOption('Asia/Seoul');await b.locator('button[type=submit]').click();
   const panel=p.locator('#relationship-timing-context');
   await panel.locator(':scope > summary').click();
   const f=panel.locator(':scope > form'),cue=f.locator('[name=cue]');
   const original='branch:day:year:half-combination',reflected='branch:year:day:half-combination';
   const choice=k=>cue.locator('[data-relationship-cue="'+k+'"]').getAttribute('value');
   await cue.selectOption(await choice(original));
   await f.locator('[name=date]').fill('2024-07-05');await f.locator('[name=time]').fill('09:20');
   await f.locator('[name=zone]').selectOption('America/New_York');
   await f.locator('[name=observationDayRule]').selectOption('late-rat');
   const da=f.locator('[name=observationDaeunA]'),db=f.locator('[name=observationDaeunB]');
   await da.locator('xpath=ancestor::details[1]/summary').click();
   await da.selectOption('forward');await db.selectOption('birth-rule');
   const sexA=f.locator('[name=observationDaeunSexA]'),sexB=f.locator('[name=observationDaeunSexB]');
   await sexB.selectOption('female');await f.locator(':scope > button[type=submit]').click();
   const stamp=panel.locator('[data-relationship-observation-utc]');
   const later=panel.locator('[data-relationship-observation-delta]');
   assert.equal(await stamp.getAttribute('data-relationship-observation-utc'),'2024-07-05T13:20:00.000Z');
   await later.locator(':scope > summary').click();
   await later.locator('[name=laterRelationshipDate]').fill('2024-07-09');await later.locator('[name=laterRelationshipTime]').fill('09:40');
   await later.locator(':scope > form button[type=submit]').click();
   const end=later.locator('[data-relationship-later-utc]');
   assert.equal(await end.getAttribute('data-relationship-later-utc'),'2024-07-09T13:40:00.000Z');
   const read=d=>d.locator('[data-relationship-delta-period=ilun] [data-relationship-delta-side]').evaluateAll(rows=>rows.map(row=>[row.dataset.relationshipDeltaSide,row.dataset.change]));
   const before=await read(later);
   assert.equal(before.length,2);
   await b.locator('#relationship-swap').click();
   assert.equal(await a.locator('#birth-date').inputValue(),'1994-03-25');
   assert.equal(await b.locator('[name=date]').inputValue(),'1994-03-09');
   assert.equal(await cue.locator('option:checked').getAttribute('data-relationship-cue'),reflected);
   assert.equal(await stamp.getAttribute('data-relationship-observation-utc'),'2024-07-05T13:20:00.000Z');
   assert.equal(await end.getAttribute('data-relationship-later-utc'),'2024-07-09T13:40:00.000Z');
   assert.deepEqual(await read(later),[['a',before[1][1]],['b',before[0][1]]]);
   assert.equal(await f.locator('[name=zone]').inputValue(),'America/New_York');
   assert.equal(await f.locator('[name=observationDayRule]').inputValue(),'late-rat');
   assert.equal(await da.inputValue(),'birth-rule');assert.equal(await sexA.inputValue(),'female');
   assert.equal(await db.inputValue(),'forward');assert.equal(await sexB.isDisabled(),true);
   assert.equal(await panel.evaluate(e=>e.open),true);assert.equal(await later.evaluate(e=>e.open),true);
   await assertLanguage(p,lang,'relationship.html');
   await f.locator('[name=date]').fill('2024-07-06');
   await b.locator('#relationship-swap').click();
   assert.equal(await cue.locator('option:checked').getAttribute('data-relationship-cue'),original);
   assert.equal(await f.locator('[name=date]').inputValue(),'2024-07-06');
   assert.equal(await stamp.count(),0);assert.equal(await later.count(),0);
  }finally{await ctx.close();}
 }
 console.log('Relationship swaps keep both checked observation instants, reverse exact positions and Daeun choices, and do not apply a date draft in six locale and width contexts.');


 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const ctx=await browser.newContext({viewport:{width,height:900}});
  try{
   await ctx.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await ctx.newPage();p.setDefaultTimeout(12000);
   await p.goto(base+'/relationship.html');await settled(p,lang);
   await p.locator('#birth-date').fill('1994-03-18');
   await p.locator('#birth-time').fill('10:10');
   const b=p.locator('#relationship-form');
   await b.locator('[name=date]').fill('1994-05-10');
   await b.locator('[name=time]').fill('10:10');
   await b.locator('[name=lens]').selectOption('partners');
   await b.locator('button[type=submit]').click();
   const root=p.locator('#relationship-timing-context');
   if(!await root.evaluate(e=>e.open))await root.locator(':scope > summary').click();
   const first=root.locator(':scope > form');
   const cue=first.locator('[data-relationship-cue="branch:hour:day:six-harmony"]');
   await first.locator('[name=cue]').selectOption(await cue.getAttribute('value'));
   await first.locator('[name=date]').fill('2025-04-07');await first.locator('[name=time]').fill('12:00');
   await first.locator('button[type=submit]').click();
   const later=root.locator('[data-relationship-observation-delta]');
   await later.locator(':scope > summary').click();
   await later.locator('[name=laterRelationshipDate]').fill('2025-04-09');
   await later.locator('[name=laterRelationshipTime]').fill('12:00');
   await later.locator(':scope > form button[type=submit]').click();
   const view=later.locator('[data-relationship-reading-balance]');
   assert.equal(await view.locator('[data-relationship-balance-state=same-pair]').getAttribute('data-elapsed-ms'),'172800000');
   assert.equal(await view.locator('[data-relationship-balance-person=a]').getAttribute('data-elapsed-ms'),'43200000');
   assert.equal(await view.locator('[data-relationship-balance-person=b]').getAttribute('data-elapsed-ms'),'172800000');

   const aligned=view.locator('[data-relationship-exact-pair-alignment]');
   assert.equal(await aligned.locator('[data-relationship-pair-alignment-state=both-same-pair]').getAttribute('data-elapsed-ms'),'43200000');
   assert.equal(await aligned.locator('[data-relationship-pair-alignment-state=b-only]').getAttribute('data-elapsed-ms'),'129600000');
   const trace=view.locator('[data-relationship-balance-trace]');await trace.locator(':scope > summary').click();
   assert.equal(await trace.locator('[data-relationship-balance-interval=same-pair]').count(),2);
   const firstSpan=trace.locator('[data-relationship-balance-interval]').first();
   assert.equal(await firstSpan.locator('[data-relationship-balance-witness=a]').count(),0);
   assert.ok(await firstSpan.locator('[data-relationship-balance-witness=b] a[href$="#six-break"]').count());
   const next={en:'ko',ko:'ja',ja:'en'}[lang];await p.locator('#site-locale').selectOption(next);await settled(p,next);
   assert.match(await view.locator('h4').innerText(),{en:/working together and adjustment/u,ko:/협력과 조율/u,ja:/協力とすり合わせ/u}[next]);
   assert.ok(await view.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
  }finally{await ctx.close();}
 }

 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const ctx=await browser.newContext({viewport:{width,height:900}});
  try{
   await ctx.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await ctx.newPage();p.setDefaultTimeout(12000);
   await p.goto(base+'/relationship.html');await settled(p,lang);
   await p.locator('#birth-date').fill('1994-02-12');
   await p.locator('#birth-time').fill('');
   await p.locator('.chart-settings-open').click();
   const settings=p.locator('#chart-settings');
   await settings.locator('[name=dayRule]').selectOption('midnight');
   await settings.locator('.chart-settings-apply').click();
   const b=p.locator('#relationship-form');
   await b.locator('[name=date]').fill('1994-11-18');
   await b.locator('[name=time]').fill('10:10');
   await b.locator('[name=lens]').selectOption('partners-commitment');
   await b.locator('button[type=submit]').click();
   const root=p.locator('#relationship-timing-context');
   if(!await root.evaluate(e=>e.open))await root.locator(':scope > summary').click();
   const first=root.locator(':scope > form');
   const cue=first.locator('[data-relationship-cue="branch:day:day:six-harmony"]');
   await first.locator('[name=cue]').selectOption(await cue.getAttribute('value'));
   await first.locator('[name=date]').fill('2028-02-13');await first.locator('[name=time]').fill('12:00');
   await first.locator('button[type=submit]').click();
   const later=root.locator('[data-relationship-observation-delta]');
   await later.locator(':scope > summary').click();
   await later.locator('[name=laterRelationshipDate]').fill('2028-02-15');
   await later.locator('[name=laterRelationshipTime]').fill('12:00');
   await later.locator(':scope > form button[type=submit]').click();
   const view=later.locator('[data-relationship-reading-balance]');
   const aligned=view.locator('[data-relationship-exact-pair-alignment]');
   const partial=aligned.locator('[data-relationship-pair-alignment-state=both-confirmed-pair-unresolved]');
   assert.equal(await partial.getAttribute('data-elapsed-ms'),'86400000');
   assert.match(await partial.innerText(),{en:/Both people have their own confirmed evidence.*unverified/u,ko:/두 사람 모두 근거가 확인.*미확정/u,ja:/二人それぞれに確認済み.*未確認/u}[lang]);
   assert.equal(await aligned.locator('[data-relationship-pair-alignment-state=both-same-pair]').getAttribute('data-elapsed-ms'),'86400000');
   assert.equal(await aligned.locator('[data-relationship-pair-alignment-state=unresolved]').count(),0);
   assert.equal(await aligned.locator('[data-relationship-pair-alignment-state=both-different-pairs]').count(),0);
   const trace=view.locator('[data-relationship-balance-trace]');await trace.locator(':scope > summary').click();
   assert.equal(await trace.locator('[data-relationship-pair-alignment-span=unresolved]').count(),2);
   const next={en:'ko',ko:'ja',ja:'en'}[lang];
   await p.locator('#site-locale').selectOption(next);await settled(p,next);
   assert.match(await partial.innerText(),{en:/Both people have their own confirmed evidence.*unverified/u,ko:/두 사람 모두 근거가 확인.*미확정/u,ja:/二人それぞれに確認済み.*未確認/u}[next]);
   assert.equal(await aligned.locator('[data-relationship-retained-pair-transition]').count(),0);
   {
   await p.locator('#site-locale').selectOption(lang);await settled(p,lang);
   await p.goto(base+'/relationship.html');await settled(p,lang);
   await p.locator('#birth-date').fill('1994-02-12');
   await p.locator('#birth-time').fill('10:10');
   await p.locator('.chart-settings-open').click();
   const settings=p.locator('#chart-settings');
   await settings.locator('[name=dayRule]').selectOption('midnight');
   await settings.locator('.chart-settings-apply').click();
   const b=p.locator('#relationship-form');
   await b.locator('[name=date]').fill('1994-11-18');
   await b.locator('[name=time]').fill('10:10');
   await b.locator('[name=lens]').selectOption('partners-commitment');
   await b.locator('button[type=submit]').click();
   const root=p.locator('#relationship-timing-context');
   if(!await root.evaluate(e=>e.open))await root.locator(':scope > summary').click();
   const first=root.locator(':scope > form');
   const cue=first.locator('[data-relationship-cue="branch:day:day:six-harmony"]');
   await first.locator('[name=cue]').selectOption(await cue.getAttribute('value'));
   await first.locator('[name=date]').fill('2028-02-13');await first.locator('[name=time]').fill('12:00');
   await first.locator('button[type=submit]').click();
   const later=root.locator('[data-relationship-observation-delta]');
   await later.locator(':scope > summary').click();
   await later.locator('[name=laterRelationshipDate]').fill('2028-02-15');
   await later.locator('[name=laterRelationshipTime]').fill('12:00');
   await later.locator(':scope > form button[type=submit]').click();
   const view=later.locator('[data-relationship-reading-balance]');
   const aligned=view.locator('[data-relationship-exact-pair-alignment]');

   assert.equal(await aligned.locator('[data-relationship-pair-alignment-state=both-same-pair]').getAttribute('data-elapsed-ms'),'86400000');
   assert.equal(await aligned.locator('[data-relationship-pair-alignment-state=both-different-pairs]').getAttribute('data-elapsed-ms'),'86400000');
   const changes=aligned.locator('[data-relationship-retained-pair-transition]');
   const reading=aligned.locator('[data-relationship-shared-role-reading-run]');
   const labels={en:/A keeps the same pairs.*B adds 2 shared pairs/u,ko:/A의 글자 쌍은 그대로.*B는.*공통 쌍 2개/u,ja:/Aの組み合わせは変わらず.*Bは.*共通の組み合わせが2つ/u};
   assert.match(await changes.first().innerText(),labels[lang]);
   assert.deepEqual(await changes.evaluateAll(items=>items.map(el=>[
    el.dataset.relationshipRetainedPairTransition,el.dataset.unchangedPerson,el.dataset.changingPerson,el.dataset.sharedPairCount,el.querySelector('time').dateTime,
   ])),[
    ['added-shared','a','b','2','2028-02-13T15:00:00.000Z'],['removed-shared','a','b','2','2028-02-14T15:00:00.000Z'],
   ]);
   assert.equal(await reading.count(),1);
   assert.deepEqual(await reading.evaluate(e=>[e.dataset.elapsedMs,e.dataset.placements,e.dataset.aOrigin,e.dataset.bOrigin]),['86400000','2','seun','ilun']);
   const readingLabels={en:/A’s Seun and B’s Ilun.*same visible Ten God.*different principal hidden/u,ko:/A의 세운과 B의 일운.*천간의 십성은 같지만 지장간 본기의 십성은 다릅니다/u,ja:/Aの年運とBの日運.*天干の通変星は同じ.*蔵干の本気の通変星は異なります/u};
   assert.match(await reading.innerText(),readingLabels[lang]);
   const next={en:'ko',ko:'ja',ja:'en'}[lang];
   await p.locator('#site-locale').selectOption(next);await settled(p,next);
   assert.match(await changes.first().innerText(),labels[next]);
   assert.match(await reading.innerText(),readingLabels[next]);
   {
   await p.goto(base+'/relationship.html');await settled(p,lang);
   await p.locator('#birth-date').fill('1994-02-12');
   await p.locator('#birth-time').fill('10:10');
   await p.locator('.chart-settings-open').click();
   const settings=p.locator('#chart-settings');
   await settings.locator('[name=dayRule]').selectOption('midnight');
   await settings.locator('.chart-settings-apply').click();
   const b=p.locator('#relationship-form');
   await b.locator('[name=date]').fill('1994-11-18');
   await b.locator('[name=time]').fill('10:10');
   await b.locator('[name=lens]').selectOption('partners-commitment');
   await b.locator('button[type=submit]').click();
   const root=p.locator('#relationship-timing-context');
   if(!await root.evaluate(e=>e.open))await root.locator(':scope > summary').click();
   const first=root.locator(':scope > form');
   const cue=first.locator('[data-relationship-cue="branch:day:day:six-harmony"]');
   await first.locator('[name=cue]').selectOption(await cue.getAttribute('value'));
   const direction=first.locator('[name=observationDaeunA]');
   if(!await direction.isVisible())await direction.locator('xpath=ancestor::details[1]/summary').click();
   await direction.selectOption('reverse');await first.locator('[name=observationDaeunB]').selectOption('forward');
   await first.locator('[name=date]').fill('2025-04-08');await first.locator('[name=time]').fill('12:00');
   await first.locator('button[type=submit]').click();
   const later=root.locator('[data-relationship-observation-delta]');
   await later.locator(':scope > summary').click();
   await later.locator('[name=laterRelationshipDate]').fill('2025-04-10');
   await later.locator('[name=laterRelationshipTime]').fill('12:00');
   await later.locator(':scope > form button[type=submit]').click();
   const view=later.locator('[data-relationship-reading-balance]');
   const aligned=view.locator('[data-relationship-exact-pair-alignment]');

   assert.equal(await aligned.locator('[data-relationship-pair-alignment-state=both-same-pair]').getAttribute('data-elapsed-ms'),'172800000');
   assert.equal(await aligned.locator('[data-relationship-pair-alignment-state=both-different-pairs]').count(),0);
   const changes=aligned.locator('[data-relationship-retained-pair-transition]');
   const labels={en:/B keeps the same pairs.*A adds 2 shared pairs/u,ko:/B의 글자 쌍은 그대로.*A는.*공통 쌍 2개/u,ja:/Bの組み合わせは変わらず.*Aは.*共通の組み合わせが2つ/u};
   assert.match(await changes.first().innerText(),labels[lang]);
   assert.deepEqual(await changes.evaluateAll(items=>items.map(el=>[
    el.dataset.relationshipRetainedPairTransition,el.dataset.unchangedPerson,el.dataset.changingPerson,el.dataset.sharedPairCount,el.dataset.retainedSharedCount,el.querySelector('time').dateTime,
   ])),[
    ['added-shared','b','a','2','1','2025-04-08T15:00:00.000Z'],['removed-shared','b','a','2','1','2025-04-09T15:00:00.000Z'],
   ]);
   const next={en:'ko',ko:'ja',ja:'en'}[lang];
   await p.locator('#site-locale').selectOption(next);await settled(p,next);
   assert.match(await changes.first().innerText(),labels[next]);
   const retained=changes.first().locator('[data-relationship-retained-pair-basis-row=retained]');
   assert.equal(await retained.getAttribute('data-pair-positions'),'month/month');
   assert.match(await retained.innerText(),{en:/Still shared.*Month Branch/u,ko:/계속 확인되는 조합.*월지/u,ja:/引き続き共通する組み合わせ.*月支/u}[next]);
   for(const [i,k] of ['added-shared','removed-shared'].entries()){
    assert.deepEqual(await changes.nth(i).locator('[data-relationship-retained-pair-basis-row='+k+']').evaluateAll(rows=>rows.map(e=>e.dataset.pairPositions)),['day/day','hour/day']);
   }
   assert.ok(await aligned.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
   }
   {
    // This context seeds its entry language on every navigation.
    await p.goto(base+'/relationship.html');await settled(p,lang);
    await p.locator('#birth-date').fill('1994-02-12');
    await p.locator('#birth-time').fill('12:10');
    await p.locator('.chart-settings-open').click();
    const settings=p.locator('#chart-settings');
    await settings.locator('[name=dayRule]').selectOption('midnight');
    await settings.locator('.chart-settings-apply').click();
    const b=p.locator('#relationship-form');
    await b.locator('[name=date]').fill('1994-11-18');
    await b.locator('[name=time]').fill('10:10');
    await b.locator('[name=lens]').selectOption('partners-commitment');
    await b.locator('button[type=submit]').click();
    const root=p.locator('#relationship-timing-context');
    if(!await root.evaluate(e=>e.open))await root.locator(':scope > summary').click();
    const first=root.locator(':scope > form');
    const cue=first.locator('[data-relationship-cue="branch:day:day:six-harmony"]');
    await first.locator('[name=cue]').selectOption(await cue.getAttribute('value'));
    await first.locator('[name=date]').fill('2028-02-13');await first.locator('[name=time]').fill('12:00');
    await first.locator('button[type=submit]').click();
    const later=root.locator('[data-relationship-observation-delta]');
    await later.locator(':scope > summary').click();
    await later.locator('[name=laterRelationshipDate]').fill('2028-02-15');
    await later.locator('[name=laterRelationshipTime]').fill('12:00');
    await later.locator(':scope > form button[type=submit]').click();
    const view=later.locator('[data-relationship-reading-balance]');
    const aligned=view.locator('[data-relationship-exact-pair-alignment]');
    assert.equal(await aligned.locator('[data-relationship-pair-alignment-state=both-same-pair]').getAttribute('data-elapsed-ms'),'86400000');
   const single=aligned.locator('[data-relationship-shared-role-reading-run]');
   const singleLabels={en:/both charts support.*A’s Seun and B’s Ilun.*same visible Ten God.*different principal hidden/u,
    ko:/두 명식에서.*조합이 확인됩니다.*A의 세운과 B의 일운.*천간의 십성은 같지만 지장간 본기의 십성은 다릅니다/u,
    ja:/二人の命式で.*組み合わせが確認できます.*Aの年運とBの日運.*天干の通変星は同じ.*蔵干の本気の通変星は異なります/u};
   const check=async l=>{
    assert.equal(await single.count(),1);
    assert.deepEqual(await single.evaluate(e=>[e.dataset.placements,e.dataset.elapsedMs,e.dataset.aOrigin,e.dataset.bOrigin]),['1','86400000','seun','ilun']);
    assert.match(await single.innerText(),singleLabels[l]);
    assert.ok(await single.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
   };
   await check(lang);
   await p.locator('#site-locale').selectOption(next);await settled(p,next);await check(next);
   {
   await p.goto(base+'/relationship.html');await settled(p,lang);
   await p.locator('#birth-date').fill('1994-03-25');
   await p.locator('#birth-time').fill('10:10');
   await p.locator('.chart-settings-open').click();
   const settings=p.locator('#chart-settings');
   await settings.locator('[name=dayRule]').selectOption('midnight');
   await settings.locator('.chart-settings-apply').click();
   const b=p.locator('#relationship-form');
   await b.locator('[name=date]').fill('1994-05-10');
   await b.locator('[name=time]').fill('10:10');
   await b.locator('[name=lens]').selectOption('partners-commitment');
   await b.locator('button[type=submit]').click();
   const root=p.locator('#relationship-timing-context');
   if(!await root.evaluate(e=>e.open))await root.locator(':scope > summary').click();
   const first=root.locator(':scope > form');
   const cue=first.locator('[data-relationship-cue="branch:hour:day:six-harmony"]');
   await first.locator('[name=cue]').selectOption(await cue.getAttribute('value'));
   await first.locator('[name=date]').fill('2028-02-13');await first.locator('[name=time]').fill('12:00');
   await first.locator('button[type=submit]').click();
   const later=root.locator('[data-relationship-observation-delta]');
   await later.locator(':scope > summary').click();
   await later.locator('[name=laterRelationshipDate]').fill('2028-02-15');
   await later.locator('[name=laterRelationshipTime]').fill('12:00');
   await later.locator(':scope > form button[type=submit]').click();
   const view=later.locator('[data-relationship-reading-balance]');
   const aligned=view.locator('[data-relationship-exact-pair-alignment]');

   assert.equal(await aligned.locator('[data-relationship-pair-alignment-state=both-same-pair]').getAttribute('data-elapsed-ms'),'86400000');
   const witness=aligned.locator('[data-relationship-shared-role-slot=principal]');
   const edges=aligned.locator('[data-relationship-retained-daily-edge]');
   const words={
    en:[/keeps the same Seun evidence.*gains daily evidence/us,/keeps the same Seun evidence.*no longer has daily evidence/us],
    ko:[/세운 근거는 그대로.*일운에서도 같은 쌍이 나타납니다/us,/세운 근거는 그대로.*일운에서는 이 쌍이 더 이상 나타나지 않습니다/us],
    ja:[/年運の根拠は変わりません.*日運にも同じ組み合わせが現れます/us,/年運の根拠は変わりません.*日運にこの組み合わせが見られなくなります/us],
   };
   const checkEdges=async l=>{
    assert.deepEqual(await edges.evaluateAll(es=>es.map(e=>[
     e.dataset.relationshipRetainedDailyEdge,e.dataset.steady,e.dataset.other,e.dataset.positions,
     e.dataset.steadyPeriods,e.querySelector('time').dateTime,
    ])),[
     ['joins','a','b','branch:hour:day','seun','2028-02-13T15:00:00.000Z'],
     ['ends','a','b','branch:hour:day','seun','2028-02-14T15:00:00.000Z'],
    ]);
    for(const [i,w] of words[l].entries())assert.match(await edges.nth(i).innerText(),w);
   };
   const labels={
    en:/A Hour Branch.*B Day Branch.*principal hidden role Peer.*Indirect Resource and Hurting Officer/us,
    ko:/A 시지.*B 일지.*지장간 본기의 십성이 비견.*편인·상관/us,
    ja:/A 時支.*B 日支.*蔵干の本気が同じ比肩.*偏印と傷官/us,
   };
   const check=async l=>{
    assert.equal(await witness.count(),1);
    assert.deepEqual(await witness.evaluate(e=>[e.dataset.elapsedMs,e.dataset.placements,e.dataset.aOrigin,e.dataset.bOrigin,e.dataset.sharedRole,e.dataset.visibleRoles]),
     ['86400000','1','seun','ilun','peer','indirect-resource,hurting-officer']);
    assert.match(await witness.innerText(),labels[l]);
    await checkEdges(l);
    assert.ok(await aligned.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
   };
   await check(lang);
   const next={en:'ko',ko:'ja',ja:'en'}[lang];
   await p.locator('#site-locale').selectOption(next);await settled(p,next);
   await check(next);
   }
   }
   }
  }finally{await ctx.close();}
 }
 console.log('Relationship distinguishes independently confirmed evidence from an unverified shared pair in all three languages.');
 console.log('Relationship locates a change in shared pairs while one person retains their own evidence in all six contexts.');
 console.log('Relationship distinguishes retained and added or ended shared pairs in all six contexts.');
 console.log('Relationship summarizes shared visible roles without merging individual hidden evidence in all six contexts.');

 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const c=await browser.newContext({viewport:{width,height:850}});
  try{
   await c.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await c.newPage();p.setDefaultTimeout(12000);
   await p.goto(base+'/relationship.html');await settled(p,lang);
   await p.locator('#birth-date').fill('1997-01-15');await p.locator('#birth-time').fill('10:10');
   const b=p.locator('#relationship-form');
   await b.locator('[name=date]').fill('1997-01-06');await b.locator('[name=time]').fill('10:10');
   await b.locator('[name=lens]').selectOption('partners-commitment');
   await b.locator('button[type=submit]').click();
   const root=p.locator('#relationship-timing-context');
   if(!await root.evaluate(e=>e.open))await root.locator(':scope > summary').click();
   const first=root.locator(':scope > form');
   await first.locator('[name=observationDayRule]').selectOption('late-rat');
   const cue=first.locator('[data-relationship-cue="branch:day:day:six-harmony"]');
   await first.locator('[name=cue]').selectOption(await cue.getAttribute('value'));
   await first.locator('[name=date]').fill('2025-08-15');await first.locator('[name=time]').fill('12:00');
   await first.locator('button[type=submit]').click();
   const later=root.locator('[data-relationship-observation-delta]');
   await later.locator(':scope > summary').click();
   await later.locator('[name=laterRelationshipDate]').fill('2025-08-17');await later.locator('[name=laterRelationshipTime]').fill('12:00');
   await later.locator(':scope > form button[type=submit]').click();
   const section=later.locator('[data-relationship-daily-visible-agreement]');
   await section.evaluate(e=>{for(let x=e.parentElement;x;x=x.parentElement)if(x.tagName==='DETAILS')x.open=true;});
   assert.deepEqual(await section.locator('[data-daily-visible-agreement-edge]').evaluateAll(es=>es.map(e=>[
    e.dataset.dailyVisibleAgreementEdge,e.querySelector('time').dateTime,e.dataset.steady,e.dataset.other,e.dataset.role,e.dataset.principalRoles,
   ])),[['joins','2025-08-15T14:00:00.000Z','a','b','direct-resource','direct-wealth,indirect-resource'],
        ['ends','2025-08-16T14:00:00.000Z','a','b','direct-resource','direct-wealth,indirect-resource']]);
   assert.equal(await section.locator('a[href="ten-gods.html#direct-resource"]').count(),2);
   const copy={en:/adds a matching visible Ten God.*principal hidden roles remain different/u,
    ko:/일운에서만 두 사람의 천간 십성이 같아집니다.*본기의 십성은 계속 다릅니다/u,
    ja:/日運で同じ天干の通変星が加わります.*本気の通変星は異なるまま/u};
   assert.match(await section.innerText(),copy[lang]);
   const next={en:'ko',ko:'ja',ja:'en'}[lang];await p.locator('#site-locale').selectOption(next);await settled(p,next);
   assert.match(await section.innerText(),copy[next]);
   assert.ok(await section.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
  }finally{await c.close();}
 }
 console.log('Relationship separates daily visible agreement from an unchanged hidden contrast in all six contexts.');

 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const c=await browser.newContext({viewport:{width,height:850}});
  try{
   await c.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await c.newPage();p.setDefaultTimeout(12000);
   await p.goto(base+'/relationship.html');await settled(p,lang);
   await p.locator('#birth-date').fill('1997-01-15');await p.locator('#birth-time').fill('10:10');
   const b=p.locator('#relationship-form');
   await b.locator('[name=date]').fill('1997-02-23');await b.locator('[name=time]').fill('10:10');
   await b.locator('[name=lens]').selectOption('partners-commitment');
   await b.locator('button[type=submit]').click();
   const root=p.locator('#relationship-timing-context');
   if(!await root.evaluate(e=>e.open))await root.locator(':scope > summary').click();
   const first=root.locator(':scope > form');
   await first.locator('[name=observationDayRule]').selectOption('late-rat');
   const cue=first.locator('[data-relationship-cue="branch:day:day:six-harmony"]');
   await first.locator('[name=cue]').selectOption(await cue.getAttribute('value'));
   await first.locator('[name=date]').fill('2025-08-15');await first.locator('[name=time]').fill('12:00');
   await first.locator('button[type=submit]').click();
   const later=root.locator('[data-relationship-observation-delta]');
   await later.locator(':scope > summary').click();
   await later.locator('[name=laterRelationshipDate]').fill('2025-08-17');await later.locator('[name=laterRelationshipTime]').fill('12:00');
   await later.locator(':scope > form button[type=submit]').click();
   const section=later.locator('[data-relationship-daily-visible-contrast]');
   await section.evaluate(e=>{for(let x=e.parentElement;x;x=x.parentElement)if(x.tagName==='DETAILS')x.open=true;});
   assert.deepEqual(await section.locator('[data-daily-visible-contrast-edge]').evaluateAll(es=>es.map(e=>[
    e.dataset.dailyVisibleContrastEdge,e.querySelector('time').dateTime,e.dataset.steady,e.dataset.other,e.dataset.sharedRole,e.dataset.dailyRole,e.dataset.principalRoles,
   ])),[['joins','2025-08-15T14:00:00.000Z','a','b','direct-resource','rival','direct-wealth,peer'],
        ['ends','2025-08-16T14:00:00.000Z','a','b','direct-resource','rival','direct-wealth,peer']]);
   assert.equal(await section.locator('a[href="ten-gods.html#direct-resource"]').count(),2);
   assert.equal(await section.locator('a[href="ten-gods.html#rival"]').count(),2);
   assert.equal(await later.locator('[data-relationship-daily-visible-agreement]').count(),0);
   const copy={en:/still share the same visible Ten God.*adds a different visible Ten God.*principal hidden roles remain distinct/u,
    ko:/같은 천간 십성이 계속 확인됩니다.*다른 천간 십성이 함께 나타납니다.*본기의 십성은 계속 다릅니다/u,
    ja:/同じ天干の通変星が続きます.*別の天干の通変星が加わります.*本気の通変星は異なるまま/u};
   assert.match(await section.innerText(),copy[lang]);
   const next={en:'ko',ko:'ja',ja:'en'}[lang];await p.locator('#site-locale').selectOption(next);await settled(p,next);
   assert.match(await section.innerText(),copy[next]);
   assert.ok(await section.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
  }finally{await c.close();}
 }
 console.log('Relationship distinguishes an additional daily role from a retained visible agreement in all six contexts.');
 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const c=await browser.newContext({viewport:{width,height:850}});
  try{
   await c.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await c.newPage();p.setDefaultTimeout(12000);
   await p.goto(base+'/relationship.html');await settled(p,lang);
   await p.locator('#birth-date').fill('1994-02-21');await p.locator('#birth-time').fill('10:10');
   const b=p.locator('#relationship-form');
   await b.locator('[name=date]').fill('1994-05-25');await b.locator('[name=time]').fill('10:10');
   await b.locator('[name=lens]').selectOption('partners-commitment');
   await b.locator('button[type=submit]').click();
   const root=p.locator('#relationship-timing-context');
   if(!await root.evaluate(e=>e.open))await root.locator(':scope > summary').click();
   const first=root.locator(':scope > form');
   await first.locator('[name=observationDayRule]').selectOption('midnight');
   const cue=first.locator('[data-relationship-cue="branch:day:day:six-harmony"]');
   await first.locator('[name=cue]').selectOption(await cue.getAttribute('value'));
   await first.locator('[name=date]').fill('2031-02-07');await first.locator('[name=time]').fill('12:00');
   await first.locator('button[type=submit]').click();
   const later=root.locator('[data-relationship-observation-delta]');
   await later.locator(':scope > summary').click();
   await later.locator('[name=laterRelationshipDate]').fill('2031-02-08');await later.locator('[name=laterRelationshipTime]').fill('12:00');
   await later.locator(':scope > form button[type=submit]').click();
   const section=later.locator('[data-relationship-daily-independent-roles]');
   await section.evaluate(e=>{for(let x=e.parentElement;x;x=x.parentElement)if(x.tagName==='DETAILS')x.open=true;});
   assert.deepEqual(await section.locator('[data-daily-independent-role-edge]').evaluateAll(es=>es.map(e=>[
    e.dataset.dailyIndependentRoleEdge,e.querySelector('time').dateTime,e.dataset.steady,e.dataset.other,e.dataset.visibleRoles,e.dataset.principalRoles,e.dataset.pillars,
   ])),[['ends','2031-02-07T15:00:00.000Z','a','b','hurting-officer,rival,direct-resource','indirect-wealth,direct-wealth','Sin Hae,Gyeong In,Mu In']]);
   assert.equal(await section.locator('a[href="ten-gods.html#direct-resource"]').count(),1);
   assert.equal(await section.locator('a[href="ten-gods.html#rival"]').count(),1);
   assert.equal(await later.locator('[data-relationship-daily-visible-agreement],[data-relationship-daily-visible-contrast],[data-relationship-daily-principal-agreement]').count(),0);
   const copy={en:/neither the visible nor principal hidden Ten Gods match.*no longer supplies an additional visible role.*does not remove the underlying pair/u,
    ko:/천간 십성과 지장간 정기 십성은 서로 다릅니다.*별도의 천간 십성이 사라져도.*기존 지지 조합은 유지됩니다/u,
    ja:/天干の通変星も蔵干本気の通変星も異なります.*追加の天干の通変星が外れても.*元の組み合わせは続きます/u};
   assert.match(await section.innerText(),copy[lang]);
   const next={en:'ko',ko:'ja',ja:'en'}[lang];await p.locator('#site-locale').selectOption(next);await settled(p,next);
   assert.match(await section.innerText(),copy[next]);
   assert.ok(await section.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
  }finally{await c.close();}
 }
 console.log('Relationship distinguishes an independent daily role from retained but nonmatching calendar roles in all six contexts.');
 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const c=await browser.newContext({viewport:{width,height:850}});
  try{
   await c.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await c.newPage();p.setDefaultTimeout(12000);
   await p.goto(base+'/relationship.html');await settled(p,lang);
   await p.locator('#birth-date').fill('1997-01-02');await p.locator('#birth-time').fill('10:10');
   const b=p.locator('#relationship-form');
   await b.locator('[name=date]').fill('1997-01-18');await b.locator('[name=time]').fill('10:10');
   await b.locator('[name=lens]').selectOption('partners-commitment');
   await b.locator('button[type=submit]').click();
   const root=p.locator('#relationship-timing-context');
   if(!await root.evaluate(e=>e.open))await root.locator(':scope > summary').click();
   const first=root.locator(':scope > form');
   await first.locator('[name=observationDayRule]').selectOption('late-rat');
   const cue=first.locator('[data-relationship-cue="branch:hour:day:six-harmony"]');
   await first.locator('[name=cue]').selectOption(await cue.getAttribute('value'));
   await first.locator('[name=date]').fill('2025-08-15');await first.locator('[name=time]').fill('12:00');
   await first.locator('button[type=submit]').click();
   const later=root.locator('[data-relationship-observation-delta]');
   await later.locator(':scope > summary').click();
   await later.locator('[name=laterRelationshipDate]').fill('2025-08-17');await later.locator('[name=laterRelationshipTime]').fill('12:00');
   await later.locator(':scope > form button[type=submit]').click();
   const section=later.locator('[data-relationship-daily-principal-agreement]');
   await section.evaluate(e=>{for(let x=e.parentElement;x;x=x.parentElement)if(x.tagName==='DETAILS')x.open=true;});
   assert.deepEqual(await section.locator('[data-daily-principal-agreement-edge]').evaluateAll(es=>es.map(e=>[
    e.dataset.dailyPrincipalAgreementEdge,e.querySelector('time').dateTime,e.dataset.steady,e.dataset.other,e.dataset.sharedRole,e.dataset.visibleRoles,
   ])),[['joins','2025-08-15T14:00:00.000Z','a','b','seven-killings','peer,direct-wealth,direct-officer'],
        ['ends','2025-08-16T14:00:00.000Z','a','b','seven-killings','peer,direct-wealth,direct-officer']]);
   assert.equal(await section.locator('a[href="ten-gods.html#seven-killings"]').count(),2);
   assert.equal(await section.locator('a[href="ten-gods.html#direct-officer"]').count(),2);
   assert.equal(await later.locator('[data-relationship-daily-visible-agreement]').count(),0);
   const copy={en:/share a principal hidden Ten God.*adds another distinct visible role.*without changing this hidden agreement/u,
    ko:/같은 지장간 본기 십성이 유지됩니다.*또 다른 천간 십성이 더해져도.*본기의 공통점은 달라지지 않습니다/u,
    ja:/本気の通変星が共通しています.*別の天干の通変星が加わっても.*本気の共通点は変わりません/u};
   assert.match(await section.innerText(),copy[lang]);
   const next={en:'ko',ko:'ja',ja:'en'}[lang];await p.locator('#site-locale').selectOption(next);await settled(p,next);
   assert.match(await section.innerText(),copy[next]);
   assert.ok(await section.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
  }finally{await c.close();}
 }
 console.log('Relationship retains shared principal roles while different daily visible roles enter and leave in all six contexts.');
 console.log('Relationship explains the same role contrast with one fully checked position in all six contexts.');
 console.log('Relationship distinguishes an agreed principal role from differing visible roles in all six contexts.');
 console.log('Relationship keeps one person’s exact pair when the other’s daily overlap begins or ends in all six contexts.');

 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const c=await browser.newContext({viewport:{width,height:850}});
  try{
   await c.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await c.newPage();p.setDefaultTimeout(14000);
   await p.goto(base+'/relationship.html');await settled(p,lang);
   await p.locator('#birth-date').fill('1994-02-21');await p.locator('#birth-time').fill('10:10');
   const b=p.locator('#relationship-form');
   await b.locator('[name=date]').fill('1994-05-25');await b.locator('[name=time]').fill('10:10');
   await b.locator('[name=lens]').selectOption('partners-commitment');
   await b.locator('button[type=submit]').click();
   const root=p.locator('#relationship-timing-context');if(!await root.evaluate(e=>e.open))await root.locator(':scope > summary').click();
   const first=root.locator(':scope > form');
   const a=first.locator('[name=observationDaeunA]'),bd=first.locator('[name=observationDaeunB]');
   if(!await a.isVisible())await a.locator('xpath=ancestor::details[1]/summary').click();
   await a.selectOption('reverse');await bd.selectOption('reverse');
   await first.locator('[name=date]').fill('2028-02-14');await first.locator('[name=time]').fill('12:00');
   await first.locator('button[type=submit]').click();
   const later=root.locator('[data-relationship-observation-delta]');
   if(!await later.evaluate(e=>e.open))await later.locator(':scope > summary').click();
   await later.locator('[name=laterRelationshipDate]').fill('2028-02-15');await later.locator('[name=laterRelationshipTime]').fill('12:00');
   await later.locator(':scope > form button[type=submit]').click();
   const sources=later.locator('[data-shared-pair-sources]');
   await sources.locator(':scope > summary').click();
   const scope=sources.locator('[data-relationship-daeun-scope-comparison]');
   assert.deepEqual(await scope.locator('[data-relationship-daeun-scope]').evaluateAll(es=>es.map(e=>[
    e.dataset.relationshipDaeunScope,e.dataset.confirmedMs,e.dataset.notObservedMs,e.dataset.unresolvedMs])),[
     ['calendar','0','86400000','0'],['a-only','86400000','0','0'],['b-only','0','86400000','0'],['both','86400000','0','0'],
    ]);
   assert.match(await scope.locator('[data-relationship-daeun-scope=a-only]').innerText(),{en:/A’s Daeun.*confirmed/u,ko:/A의 대운.*공통 근거 확인/u,ja:/Aの大運.*共通の根拠あり/u}[lang]);
   const labels=scope.locator('[data-relationship-daeun-scope-windows]');
   await labels.locator(':scope > summary').click();
   const window=labels.locator('[data-relationship-daeun-scope-window=a-only]');
   assert.equal(await window.getAttribute('data-elapsed-ms'),'86400000');
   assert.deepEqual(await window.locator('time').evaluateAll(es=>es.map(e=>e.dateTime)),[
    '2028-02-14T03:00:00.000Z','2028-02-15T03:00:00.000Z']);
   assert.match(await window.innerText(),{en:/A’s Daeun was needed.*B’s alone was not enough/u,ko:/A의 대운이 필요.*B의 대운만으로는 성립하지 않음/u,
    ja:/Aの大運が必要.*Bの大運だけでは成立しない/u}[lang]);
   assert.ok(await scope.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
  }finally{await c.close();}
 }
 console.log('Relationship scope comparison isolates A’s Daeun without removing the checked calendar evidence.');
 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const c=await browser.newContext({viewport:{width,height:850}});
  try{
   await c.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await c.newPage();p.setDefaultTimeout(14000);
   await p.goto(base+'/relationship.html');await settled(p,lang);
   await p.locator('#birth-date').fill('1994-02-12');await p.locator('#birth-time').fill('10:10');
   const b=p.locator('#relationship-form');
   await b.locator('[name=date]').fill('1994-11-18');await b.locator('[name=time]').fill('10:10');
   await b.locator('[name=lens]').selectOption('partners-commitment');
   await b.locator('button[type=submit]').click();
   const root=p.locator('#relationship-timing-context');if(!await root.evaluate(e=>e.open))await root.locator(':scope > summary').click();
   const first=root.locator(':scope > form');
   const a=first.locator('[name=observationDaeunA]'),bd=first.locator('[name=observationDaeunB]');
   if(!await a.isVisible())await a.locator('xpath=ancestor::details[1]/summary').click();
   await a.selectOption('reverse');await bd.selectOption('forward');
   await first.locator('[name=date]').fill('2025-03-03');await first.locator('[name=time]').fill('12:00');
   await first.locator('button[type=submit]').click();
   const later=root.locator('[data-relationship-observation-delta]');
   if(!await later.evaluate(e=>e.open))await later.locator(':scope > summary').click();
   await later.locator('[name=laterRelationshipDate]').fill('2025-03-06');await later.locator('[name=laterRelationshipTime]').fill('12:00');
   await later.locator(':scope > form button[type=submit]').click();
   const sources=later.locator('[data-shared-pair-sources]');
   await sources.locator(':scope > summary').click();
   const proof=sources.locator('[data-relationship-decade-role-edge=ends][data-pair-key="branch:month:month:In:Hae"]');
   assert.equal(await proof.getAttribute('data-before-dependency'),'a');
   assert.equal(await proof.getAttribute('data-after-dependency'),'a-b');
   assert.equal(await proof.getAttribute('data-side'),'b');
   assert.equal(await proof.getAttribute('data-level'),'wolun');
   assert.equal(await proof.getAttribute('data-pillar'),'Mu In');
   assert.equal(await proof.locator('time').getAttribute('datetime'),'2025-03-05T08:07:17.119Z');
   assert.deepEqual(await proof.locator('a').evaluateAll(es=>es.map(e=>e.hash)),['#peer','#seven-killings']);
   const words={en:/B’s Daeun stays the same.*Wolun no longer supplies.*Requires A’s Daeun.*Requires both Daeun/u,
    ko:/B의 대운 간지와 십성은 유지.*월운에서는 같은 간지·십성이 더 이상.*A의 대운이 있어야.*두 사람의 대운이 모두/u,
    ja:/Bの大運の干支と通変星は変わりません.*月運に同じ干支と通変星が見られなく.*Aの大運が必要.*二人の大運が必要/u};
   assert.match(await proof.innerText(),words[lang]);
   const next={en:'ko',ko:'ja',ja:'en'}[lang];await p.locator('#site-locale').selectOption(next);await settled(p,next);
   assert.match(await proof.innerText(),words[next]);
   assert.ok(await proof.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
  }finally{await c.close();}
 }
 console.log('Relationship links a changed Daeun requirement to an identical monthly role that ends in all six contexts.');
 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const c=await browser.newContext({viewport:{width,height:850}});
  try{
   await c.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await c.newPage();p.setDefaultTimeout(14000);
   await p.goto(base+'/relationship.html');await settled(p,lang);
   await p.locator('#birth-date').fill('1994-02-12');await p.locator('#birth-time').fill('10:10');
   const b=p.locator('#relationship-form');
   await b.locator('[name=date]').fill('1994-11-18');await b.locator('[name=time]').fill('10:10');
   await b.locator('[name=lens]').selectOption('partners-commitment');
   await b.locator('button[type=submit]').click();
   const root=p.locator('#relationship-timing-context');if(!await root.evaluate(e=>e.open))await root.locator(':scope > summary').click();
   const first=root.locator(':scope > form');
   const a=first.locator('[name=observationDaeunA]'),bd=first.locator('[name=observationDaeunB]');
   if(!await a.isVisible())await a.locator('xpath=ancestor::details[1]/summary').click();
   await a.selectOption('reverse');await bd.selectOption('forward');
   await first.locator('[name=date]').fill('2024-03-03');await first.locator('[name=time]').fill('12:00');
   await first.locator('button[type=submit]').click();
   const later=root.locator('[data-relationship-observation-delta]');
   if(!await later.evaluate(e=>e.open))await later.locator(':scope > summary').click();
   await later.locator('[name=laterRelationshipDate]').fill('2024-03-06');await later.locator('[name=laterRelationshipTime]').fill('12:00');
   await later.locator(':scope > form button[type=submit]').click();
   const sources=later.locator('[data-shared-pair-sources]');
   await sources.locator(':scope > summary').click();
   const proof=sources.locator('[data-relationship-decade-role-edge=ends][data-pair-key="branch:month:month:In:Hae"]');
   assert.equal(await proof.getAttribute('data-before-dependency'),'a');
   assert.equal(await proof.getAttribute('data-after-dependency'),'a-b');
   assert.equal(await proof.getAttribute('data-side'),'b');
   assert.equal(await proof.getAttribute('data-level'),'wolun');
   assert.equal(await proof.getAttribute('data-pillar'),'Mu In');
   assert.equal(await proof.getAttribute('data-calendar-pillar'),'Byeong In');
   assert.equal(await proof.getAttribute('data-calendar-visible'),'indirect-resource');
   assert.equal(await proof.locator('time').getAttribute('datetime'),'2024-03-05T02:22:28.877Z');
   assert.deepEqual(await proof.locator('a').evaluateAll(es=>es.map(e=>e.hash)),['#peer','#seven-killings','#indirect-resource','#seven-killings']);
   const words={en:/B’s Daeun stays the same.*Wolun stops supplying.*Requires A’s Daeun.*Requires both Daeun/u,
    ko:/B의 대운은 그대로.*월운에서 지지는 같지만 천간 십성이 달랐던.*A의 대운이 있어야.*두 사람의 대운이 모두/u,
    ja:/Bの大運は変わりません.*月運から同じ地支で天干の通変星が異なる.*Aの大運が必要.*二人の大運が必要/u};
   assert.match(await proof.innerText(),words[lang]);
   const next={en:'ko',ko:'ja',ja:'en'}[lang];await p.locator('#site-locale').selectOption(next);await settled(p,next);
   assert.match(await proof.innerText(),words[next]);
   assert.ok(await proof.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
  }finally{await c.close();}
 }
 console.log('Relationship separates a distinct monthly visible role from continuing personal decade evidence in all six contexts.');
 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const c=await browser.newContext({viewport:{width,height:850}});
  try{
   await c.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await c.newPage();p.setDefaultTimeout(14000);
   await p.goto(base+'/relationship.html');await settled(p,lang);
   await p.locator('#birth-date').fill('1994-02-12');await p.locator('#birth-time').fill('10:10');
   const b=p.locator('#relationship-form');
   await b.locator('[name=date]').fill('1994-11-18');await b.locator('[name=time]').fill('10:10');
   await b.locator('[name=lens]').selectOption('partners-commitment');
   await b.locator('button[type=submit]').click();
   const root=p.locator('#relationship-timing-context');if(!await root.evaluate(e=>e.open))await root.locator(':scope > summary').click();
   const first=root.locator(':scope > form');
   const a=first.locator('[name=observationDaeunA]'),bd=first.locator('[name=observationDaeunB]');
   if(!await a.isVisible())await a.locator('xpath=ancestor::details[1]/summary').click();
   await a.selectOption('reverse');await bd.selectOption('forward');
   await first.locator('[name=date]').fill('2023-03-03');await first.locator('[name=time]').fill('12:00');
   await first.locator('button[type=submit]').click();
   const later=root.locator('[data-relationship-observation-delta]');
   if(!await later.evaluate(e=>e.open))await later.locator(':scope > summary').click();
   await later.locator('[name=laterRelationshipDate]').fill('2023-03-06');await later.locator('[name=laterRelationshipTime]').fill('12:00');
   await later.locator(':scope > form button[type=submit]').click();
   const sources=later.locator('[data-shared-pair-sources]');
   await sources.locator(':scope > summary').click();
   const proof=sources.locator('[data-relationship-decade-role-edge=ends][data-pair-key="branch:month:month:In:Hae"]');
   assert.equal(await proof.getAttribute('data-before-dependency'),'neither');
   assert.equal(await proof.getAttribute('data-after-dependency'),'b');
   assert.equal(await proof.getAttribute('data-side'),'b');
   assert.equal(await proof.getAttribute('data-level'),'wolun');
   assert.equal(await proof.getAttribute('data-pillar'),'Mu In');
   assert.equal(await proof.getAttribute('data-calendar-pillar'),'Gap In');
   assert.equal(await proof.getAttribute('data-calendar-visible'),'seven-killings');
   assert.equal(await proof.locator('time').getAttribute('datetime'),'2023-03-05T20:36:20.289Z');
   assert.deepEqual(await proof.locator('a').evaluateAll(es=>es.map(e=>e.hash)),['#peer','#seven-killings','#seven-killings','#seven-killings']);
   const words={en:/B’s Daeun stays the same.*Wolun stops supplying.*Calendar evidence suffices for both.*Requires B’s Daeun/u,
    ko:/B의 대운은 그대로.*월운에서 지지는 같지만 천간 십성이 달랐던.*두 사람 모두 세운·월운·일운 근거만으로.*B의 대운이 있어야/u,
    ja:/Bの大運は変わりません.*月運から同じ地支で天干の通変星が異なる.*二人とも年運・月運・日運の根拠だけで成立.*Bの大運が必要/u};
   const retained=proof.locator('[data-relationship-decade-other-calendar]');
   assert.equal(await retained.getAttribute('data-relationship-decade-other-calendar'),'ilun');
   const joined=sources.locator('[data-relationship-decade-role-edge=joins][data-pair-key="branch:month:month:In:Hae"]');
   assert.equal(await joined.getAttribute('data-before-dependency'),'a');assert.equal(await joined.getAttribute('data-after-dependency'),'neither');
   assert.equal(await joined.locator('[data-relationship-decade-other-calendar]').getAttribute('data-relationship-decade-other-calendar'),'wolun');
   assert.equal(await joined.locator('time').getAttribute('datetime'),'2023-03-05T15:00:00.000Z');
   assert.match(await proof.innerText(),words[lang]);
   const next={en:'ko',ko:'ja',ja:'en'}[lang];await p.locator('#site-locale').selectOption(next);await settled(p,next);
   assert.match(await proof.innerText(),words[next]);
   assert.ok(await proof.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
  }finally{await c.close();}
 }
 console.log('Relationship distinguishes calendar-only support from one necessary personal decade while the other calendar route remains in all six contexts.');
 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const c=await browser.newContext({viewport:{width,height:850}});
  try{
   await c.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await c.newPage();p.setDefaultTimeout(14000);
   await p.goto(base+'/relationship.html');await settled(p,lang);
   await p.locator('#birth-date').fill('1994-02-24');await p.locator('#birth-time').fill('10:10');
   const b=p.locator('#relationship-form');
   await b.locator('[name=date]').fill('1994-11-18');await b.locator('[name=time]').fill('10:10');
   await b.locator('[name=lens]').selectOption('partners-commitment');
   await b.locator('button[type=submit]').click();
   const root=p.locator('#relationship-timing-context');if(!await root.evaluate(e=>e.open))await root.locator(':scope > summary').click();
   const first=root.locator(':scope > form');
   const a=first.locator('[name=observationDaeunA]'),bd=first.locator('[name=observationDaeunB]');
   if(!await a.isVisible())await a.locator('xpath=ancestor::details[1]/summary').click();
   await a.selectOption('reverse');await bd.selectOption('reverse');
   await first.locator('[name=date]').fill('2028-02-14');await first.locator('[name=time]').fill('00:00');
   await first.locator('button[type=submit]').click();
   const later=root.locator('[data-relationship-observation-delta]');
   if(!await later.evaluate(e=>e.open))await later.locator(':scope > summary').click();
   await later.locator('[name=laterRelationshipDate]').fill('2028-02-15');await later.locator('[name=laterRelationshipTime]').fill('00:00');
   await later.locator(':scope > form button[type=submit]').click();
   const sources=later.locator('[data-shared-pair-sources]');
   await sources.locator(':scope > summary').click();
   const scope=sources.locator('[data-relationship-daeun-scope-comparison]');
   assert.deepEqual(await scope.locator('[data-relationship-daeun-scope]').evaluateAll(es=>es.map(e=>e.dataset.confirmedMs)),Array(4).fill('86400000'));
   const proof=scope.locator('[data-relationship-scope-narrowing]');
   await proof.locator(':scope > summary').click();
   assert.deepEqual(await proof.locator('[data-relationship-scope-narrowed]').evaluateAll(es=>es.map(e=>e.dataset.relationshipScopeNarrowed)),['calendar','b-only']);
   const row=proof.locator('[data-relationship-scope-narrowed=calendar] [data-relationship-scope-narrowed-run]');
   assert.deepEqual(await row.locator('time').evaluateAll(es=>es.map(e=>e.dateTime)),['2028-02-13T15:00:00.000Z','2028-02-14T15:00:00.000Z']);
   const omitted=row.locator('[data-relationship-scope-narrowed-lane=omitted]');
   assert.equal(await omitted.getAttribute('data-pair-keys'),'branch:month:month:In:Hae');
   assert.equal(await row.locator('[data-relationship-scope-narrowed-lane=kept]').getAttribute('data-pair-keys'),'branch:day:day:Sa:Sin,branch:hour:day:Sa:Sin');
   assert.match(await omitted.innerText(),{en:/Not supported in this scope/u,ko:/이 범위에서는 성립하지 않음/u,ja:/この範囲では成立しない/u}[lang]);
   assert.ok(await proof.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
  }finally{await c.close();}
 }
 console.log('Relationship equal time and reduced exact pairs: all six locale/width checks');
 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const c=await browser.newContext({viewport:{width,height:850}});
  try{
   await c.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await c.newPage();p.setDefaultTimeout(12000);
   await p.goto(base+'/relationship.html?example=relationship-short-question-one-decade');await settled(p,lang);
   await p.locator('#relationship-form button[type=submit]').click();
   const panel=p.locator('#relationship-timing-context');
   if(!await panel.evaluate(e=>e.open))await panel.locator(':scope > summary').click();
   const f=panel.locator(':scope > form');
   assert.equal(await f.locator('[name=observationDaeunA]').inputValue(),'');
   assert.equal(await f.locator('[name=observationDaeunB]').inputValue(),'forward');
   await f.locator('button[type=submit]').click();
   const delta=panel.locator('[data-relationship-observation-delta]');
   if(!await delta.evaluate(e=>e.open))await delta.locator(':scope > summary').click();
   await delta.locator(':scope > form button[type=submit]').click();
   const source=delta.locator('[data-relationship-context-one-decade=b] [data-context-one-decade-rule=half-combination][data-a-position=day][data-b-position=day]');
   await source.evaluate(e=>{for(let x=e;x;x=x.parentElement)if(x.tagName==='DETAILS')x.open=true;});
   const split=source.locator('[data-context-one-decade-source-split]');
   assert.deepEqual(await split.locator('[data-context-one-decade-confirmed-basis]').evaluateAll(es=>es.map(
    e=>[e.dataset.contextOneDecadeConfirmedBasis,e.dataset.elapsedMs])),
    [['calendar','0'],['a','0'],['b','86400000'],['a-b','0']]);
   const actual=split.locator('[data-context-one-decade-confirmed-basis=b]');
   assert.match(await actual.innerText(),{en:/B’s checked Daeun is needed/u,ko:/B의 확인된 대운이 필요/u,ja:/Bの確認済みの大運が必要/u}[lang]);
   await source.locator(':scope > details > summary').click();
   const spans=source.locator('[data-context-one-decade-span-basis=b]');
   assert.equal(await spans.count(),2);
   assert.deepEqual(await spans.locator('time').evaluateAll(times=>times.map(x=>x.dateTime)),[
    '2027-11-03T03:00:00.000Z','2027-11-03T15:00:00.000Z','2027-11-03T15:00:00.000Z','2027-11-04T03:00:00.000Z',
   ]);
   assert.ok(await split.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
  }finally{await c.close();}
 }
 console.log('Relationship partial Daeun source dependence: all six locale/width checks');
 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const c=await browser.newContext({viewport:{width,height:850}});
  try{
   await c.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await c.newPage();p.setDefaultTimeout(12000);
   await p.goto(base+'/relationship.html?example=relationship-short-question-one-decade');await settled(p,lang);
   await p.locator('#relationship-form button[type=submit]').click();
   const panel=p.locator('#relationship-timing-context');
   if(!await panel.evaluate(e=>e.open))await panel.locator(':scope > summary').click();
   const f=panel.locator(':scope > form');
   assert.equal(await f.locator('[name=observationDaeunA]').inputValue(),'');
   assert.equal(await f.locator('[name=observationDaeunB]').inputValue(),'forward');
   await f.locator('[name=date]').fill('2027-11-20');
   await f.locator('button[type=submit]').click();
   const delta=panel.locator('[data-relationship-observation-delta]');
   if(!await delta.evaluate(e=>e.open))await delta.locator(':scope > summary').click();
   await delta.locator('[name=laterRelationshipDate]').fill('2027-11-21');
   await delta.locator('[name=laterRelationshipTime]').fill('12:00');
   await delta.locator(':scope > form button[type=submit]').click();
   const source=delta.locator('[data-relationship-context-one-decade=b] [data-context-one-decade-rule=half-combination][data-a-position=day][data-b-position=day]');
   await source.evaluate(e=>{for(let x=e;x;x=x.parentElement)if(x.tagName==='DETAILS')x.open=true;});
   const split=source.locator('[data-context-one-decade-unresolved-split]');
   assert.deepEqual(await split.locator('[data-context-one-decade-unresolved-basis]').evaluateAll(es=>es.map(e=>[e.dataset.contextOneDecadeUnresolvedBasis,e.dataset.elapsedMs])),[['a','17002101']]);
   assert.match(await split.locator('[data-context-one-decade-unresolved-basis=a]').innerText(),{en:/A only/u,ko:/A만 확인 필요/u,ja:/Aのみ未確認/u}[lang]);
   assert.equal(await source.locator('[data-context-one-decade-state=ruledOut]').getAttribute('data-elapsed-ms'),'69397899');
   await source.locator(':scope > details > summary').click();
   const span=source.locator('[data-context-one-decade-span-unresolved=a]');
   assert.deepEqual(await span.locator('time').evaluateAll(times=>times.map(x=>x.dateTime)),['2027-11-20T03:00:00.000Z','2027-11-20T07:43:22.101Z']);
   assert.equal(await source.locator('[data-context-one-decade-span=ruledOut][data-context-one-decade-span-unresolved]').count(),0);
   const next={en:'ko',ko:'ja',ja:'en'}[lang];
   await p.locator('#site-locale').selectOption(next);await settled(p,next);
   assert.match(await split.locator('[data-context-one-decade-unresolved-basis=a]').innerText(),{en:/A only/u,ko:/A만 확인 필요/u,ja:/Aのみ未確認/u}[next]);
   assert.ok(await split.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
  }finally{await c.close();}
 }
 console.log('Relationship identifies whose unchecked Daeun matters: all six locale/width checks');




 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const c=await browser.newContext({viewport:{width,height:850}});
  try{
   await c.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await c.newPage();p.setDefaultTimeout(14000);
   await p.goto(base+'/relationship.html');await settled(p,lang);
   await p.locator('#birth-date').fill('1994-02-12');await p.locator('#birth-time').fill('');
   const b=p.locator('#relationship-form');
   await b.locator('[name=date]').fill('1994-11-18');await b.locator('[name=time]').fill('');
   await b.locator('[name=lens]').selectOption('partners-commitment');
   await b.locator('button[type=submit]').click();
   const root=p.locator('#relationship-timing-context');
   if(!await root.evaluate(e=>e.open))await root.locator(':scope > summary').click();
   const first=root.locator(':scope > form');
   await first.locator('[name=observationDayRule]').selectOption('late-rat');
   await first.locator('[name=date]').fill('2028-02-13');await first.locator('[name=time]').fill('12:00');
   await first.locator('button[type=submit]').click();
   const later=root.locator('[data-relationship-observation-delta]');
   await later.locator(':scope > summary').click();
   await later.locator('[name=laterRelationshipDate]').fill('2028-02-15');
   await later.locator('[name=laterRelationshipTime]').fill('12:00');
   await later.locator(':scope > form button[type=submit]').click();
   const conditional=later.locator('[data-conditional-relationship-timing]');
   await conditional.locator(':scope > button').click();
   const timeline=conditional.locator('[data-conditional-pair-timeline]');
   await timeline.locator(':scope > summary').click();
   assert.equal(await conditional.locator('[data-relationship-conditional-pairings]').getAttribute('data-relationship-conditional-pairings'),'169');
   const examples=conditional.locator('[data-relationship-conditional-pattern="144"] [data-conditional-shared-examples="4"]');
   await examples.locator(':scope > summary').click();
   const choices=examples.locator('[data-conditional-shared-example]');
   assert.deepEqual(await choices.evaluateAll(es=>es.map(e=>({
    pairs:[...e.querySelectorAll('[data-conditional-example-pair]')].map(x=>x.dataset.conditionalExamplePair),
    date:[...e.querySelectorAll('time')].map(t=>t.dateTime),
   }))),[
    {pairs:['branch:day:day'],date:['2028-02-13T14:00:00.000Z','2028-02-14T14:00:00.000Z']},
    {pairs:['branch:day:day','branch:day:hour'],date:['2028-02-13T14:00:00.000Z','2028-02-14T14:00:00.000Z']},
   ]);
   assert.equal(await conditional.locator('[data-relationship-conditional-pattern="25"] [data-conditional-shared-examples]').count(),0);
   const exampleCopy={en:/Showing 2 of 4 distinct traces/u,ko:/4가지 흐름 중 2가지/u,ja:/4通りのうち2例/u};
   assert.match(await examples.innerText(),exampleCopy[lang]);
   const started=timeline.locator('[data-conditional-shared-change=gained]');
   const ended=timeline.locator('[data-conditional-shared-change=ended]');
   assert.equal(await started.getAttribute('data-case-count'),'144');
   assert.equal(await ended.getAttribute('data-case-count'),'144');
   assert.deepEqual(await timeline.locator('[data-conditional-shared-change=neither]').evaluateAll(es=>es.map(e=>e.dataset.caseCount)),['25','25']);
   assert.match(await started.innerText(),{en:/Shared evidence began/u,ko:/공통 근거가 새로 확인/u,ja:/新たに共通の根拠を確認/u}[lang]);
   const counts=timeline.locator('[data-conditional-pair-multiplicity]');
   assert.equal(await counts.count(),1);
   const one=counts.locator('[data-conditional-pair-multiplicity-kind=one]');
   const multi=counts.locator('[data-conditional-pair-multiplicity-kind=multiple]');
   assert.deepEqual([await one.getAttribute('data-case-count'),await multi.getAttribute('data-case-count')],['121','23']);
   assert.match(await multi.innerText(),{en:/same charts/u,ko:/같은 명식 조합에서 공통 글자 쌍이 두 개 이상/u,ja:/同じ命式の組み合わせに共通の干・支の組が二つ以上/u}[lang]);
   assert.ok(await counts.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
    const anchor=timeline.locator('[data-conditional-shared-daily-anchor=B]');
    assert.equal(await timeline.locator('[data-conditional-shared-daily-anchor]').count(),1);
    assert.deepEqual([await anchor.getAttribute('data-shared-cases'),await anchor.getAttribute('data-multiple-routes')],['144','23']);
    const anchorText={en:/Every checked route.*B’s Ilun.*23 of 144/u,ko:/모두 B의 일운이 있어야.*144가지 중.*23가지/u,ja:/どの組にも B の日運が必要.*144 組のうち.*23 組/u};
    assert.match(await anchor.innerText(),anchorText[lang]);
    assert.ok(await anchor.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
 
   const changes=timeline.locator('[data-conditional-exact-pair-changes]');
   assert.equal(await changes.count(),2);
   for(const group of await changes.all())await group.locator(':scope > summary').click();
   const precise=changes.locator('[data-changed-exact-pair="branch:hour:day"]');
   assert.deepEqual(await precise.evaluateAll(es=>es.map(e=>[e.dataset.caseRetained,e.dataset.caseGained,e.dataset.caseEnded])),
    [['0','12','0'],['0','0','12']]);
   assert.match(await precise.last().innerText(),{en:/Ended: 12 of 169/u,ko:/더는 성립하지 않음: 명식 조합 169가지 중 12가지/u,
    ja:/成立しなくなった：169 組中 12 組/u}[lang]);
   assert.ok(await changes.last().evaluate(e=>e.scrollWidth<=e.clientWidth+1));
   const pair=timeline.locator('[data-conditional-exact-pair="branch:day:day"][data-case-count="144"]');
   const basis=pair.locator('[data-conditional-exact-pair-day-basis]');
   await basis.locator(':scope > summary').click();
   const bDay=basis.locator('[data-conditional-day-basis-kind=bNeedsDay]');
   assert.equal(await bDay.getAttribute('data-case-count'),'144');
   const dayCopy={en:/B’s Ilun is needed: 144 of 144/u,ko:/B의 일운이 필요함: 명식 조합 144가지 중 144가지/u,ja:/Bの日運が必要：144 組中 144 組/u};
   assert.match(await bDay.innerText(),dayCopy[lang]);
   assert.ok(await basis.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
   // Keep a draft edit separate from the applied result. A language change
   // must not rebuild the task, remove an open disclosure or apply the draft.
   const label=pair.locator(':scope > [data-native-date-window-text]').first();
   const marker=await label.evaluateHandle(e=>{
    const button=document.createElement('button');button.type='button';button.dataset.testOwnedControl='';
    button.dataset.clickCount='0';button.addEventListener('click',()=>button.dataset.clickCount=String(Number(button.dataset.clickCount)+1));
    e.append(button);return button;
   });
   const savedTimes=await timeline.locator('time').evaluateAll(nodes=>nodes.map(e=>e.dateTime));
   const dateDraft=later.locator('[name=laterRelationshipDate]');
   await dateDraft.fill('2028-02-16');
   for(const next of [{en:'ko',ko:'ja',ja:'en'}[lang],lang]){
    await p.locator('#site-locale').selectOption(next);await settled(p,next);
    assert.equal(await dateDraft.inputValue(),'2028-02-16');
    assert.equal(await conditional.locator(':scope > button').count(),0);
    assert.equal(await basis.evaluate(e=>e.open),true);
    assert.deepEqual(await timeline.locator('time').evaluateAll(nodes=>nodes.map(e=>e.dateTime)),savedTimes);
    assert.match(await bDay.innerText(),dayCopy[next]);
    assert.match(await anchor.innerText(),anchorText[next]);
    assert.match(await examples.innerText(),exampleCopy[next]);
    assert.equal(await examples.evaluate(e=>e.open&&e.scrollWidth<=e.clientWidth+1),true);
    assert.equal(await label.evaluate((e,m)=>e.lastChild===m&&e.lang===document.documentElement.lang,marker),true);
    await marker.evaluate(m=>m.click());
   }
   assert.equal(await marker.evaluate(m=>m.dataset.clickCount),'2');
   await marker.evaluate(m=>m.remove());
   await marker.dispose();
  }finally{await c.close();}
 }
 console.log('Relationship conditional timeline tracks gained and ended shared evidence on the same pairings.');
 console.log('Relationship identifies one chart-side Ilun required across multiple exact pairs in six locale and width checks.');
 console.log('Relationship shows two distinct exact witness paths at the same totals in all six contexts.');

 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const c=await browser.newContext({viewport:{width,height:850}});
  try{
   await c.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await c.newPage();p.setDefaultTimeout(14000);
   await p.goto(base+'/relationship.html');await settled(p,lang);
   await p.locator('#birth-date').fill('1994-08-11');await p.locator('#birth-time').fill('');
   const b=p.locator('#relationship-form');
   await b.locator('[name=date]').fill('1994-05-10');await b.locator('[name=time]').fill('');
   await b.locator('[name=lens]').selectOption('partners-commitment');
   await b.locator('button[type=submit]').click();
   const root=p.locator('#relationship-timing-context');
   if(!await root.evaluate(e=>e.open))await root.locator(':scope > summary').click();
   const first=root.locator(':scope > form');
   await first.locator('[name=observationDayRule]').selectOption('late-rat');
   await first.locator('[name=date]').fill('2028-02-13');await first.locator('[name=time]').fill('12:00');
   await first.locator('button[type=submit]').click();
   const later=root.locator('[data-relationship-observation-delta]');
   if(!await later.evaluate(e=>e.open))await later.locator(':scope > summary').click();
   await later.locator('[name=laterRelationshipDate]').fill('2028-02-15');
   await later.locator('[name=laterRelationshipTime]').fill('12:00');
   await later.locator(':scope > form button[type=submit]').click();
   const conditional=later.locator('[data-conditional-relationship-timing]');
   await conditional.locator(':scope > button').click();
   const timeline=conditional.locator('[data-conditional-pair-timeline]');
   await timeline.locator(':scope > summary').click();
   const alternatives=timeline.locator('[data-conditional-shared-daily-alternatives]');
   assert.equal(await alternatives.count(),1);
   const summaries=alternatives.locator('[data-conditional-shared-daily-kind]');
   assert.deepEqual(await summaries.evaluateAll(els=>els.map(el=>[el.dataset.conditionalSharedDailyKind,el.dataset.caseCount])),
    [['either','144'],['aOnly','25']]);
   const interval=alternatives.locator('xpath=..');
   assert.deepEqual(await interval.locator(':scope > p time').evaluateAll(els=>els.map(el=>el.dateTime)),
    ['2028-02-13T14:00:00.000Z','2028-02-14T14:00:00.000Z']);
   const pair=interval.locator('[data-conditional-exact-pair="branch:month:month"]');
   await pair.locator('details > summary').click();
   assert.equal(await pair.locator('[data-conditional-day-basis-kind=aNeedsDay]').getAttribute('data-case-count'),'169');
   const either=alternatives.locator('[data-conditional-shared-daily-kind=either]');
   const labels={en:/Either person’s Ilun is enough: 144 of 169/u,ko:/어느 쪽 일운을 반영해도 성립: 명식 조합 169가지 중 144가지/u,ja:/どちらの日運だけでも成立：169 組中 144 組/u};
   assert.match(await either.innerText(),labels[lang]);
   const next={en:'ko',ko:'ja',ja:'en'}[lang];
   await p.locator('#site-locale').selectOption(next);await settled(p,next);
   assert.equal(await either.getAttribute('lang'),next);
   assert.match(await either.innerText(),labels[next]);
   assert.ok(await pair.locator('details').evaluate(e=>e.open));
   assert.ok(await alternatives.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
  }finally{await c.close();}
 }
 console.log('Relationship keeps either person’s Ilun alternatives within the same chart pair in six locale and width contexts.');

 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const c=await browser.newContext({viewport:{width,height:850}});
  try{
   await c.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await c.newPage();p.setDefaultTimeout(14000);
   await p.goto(base+'/relationship.html');await settled(p,lang);
   await p.locator('#birth-date').fill('1997-08-06');await p.locator('#birth-time').fill('');
   const b=p.locator('#relationship-form');
   await b.locator('[name=date]').fill('1992-08-20');await b.locator('[name=time]').fill('10:10');
   await b.locator('[name=lens]').selectOption('communication');
   for(const formId of ['#chart-form','#relationship-form']){
    await p.locator(formId+' select[name=zone]').selectOption('Asia/Seoul');
    await p.locator(formId+' select[name=dayRule]').evaluate(e=>{
     e.value='late-rat';e.dispatchEvent(new Event('change',{bubbles:true}));
    });
   }
   await b.locator('button[type=submit]').click();
   const root=p.locator('#relationship-timing-context');
   if(!await root.evaluate(e=>e.open))await root.locator(':scope > summary').click();
   const first=root.locator(':scope > form');
   await first.locator('[name=observationDayRule]').selectOption('late-rat');
   await first.locator('[name=date]').fill('2025-08-06');await first.locator('[name=time]').fill('12:00');
   await first.locator('button[type=submit]').click();
   const later=root.locator('[data-relationship-observation-delta]');
   if(!await later.evaluate(e=>e.open))await later.locator(':scope > summary').click();
   await later.locator('[name=laterRelationshipDate]').fill('2025-08-08');
   await later.locator('[name=laterRelationshipTime]').fill('12:00');
   await later.locator(':scope > form button[type=submit]').click();
   const conditional=later.locator('[data-conditional-relationship-timing]');
   await conditional.locator(':scope > button').click();
   const timeline=conditional.locator('[data-conditional-pair-timeline]');
   await timeline.locator(':scope > summary').click();
   const section=timeline.locator('[data-conditional-daily-requirement-changes]');
   const item=section.locator('[data-conditional-daily-requirement="aOnly-withoutDay"]');
   await item.waitFor({state:'visible'});
   const interval=section.locator('xpath=..');
   assert.equal(await section.count(),1);
   assert.deepEqual(await section.evaluate(e=>[e.dataset.checkedCases,e.dataset.continuingCases]),['1','1']);
   assert.equal(await item.getAttribute('data-case-count'),'1');
   assert.equal(await interval.locator(':scope > p time').first().getAttribute('datetime'),'2025-08-07T05:51:16.773Z');
   const patterns={en:/A’s Ilun is needed.*Neither person’s Ilun is needed/u,ko:/A의 일운만 필요.*두 사람 모두 일운 없이 성립/u,ja:/A の日運だけが必要.*どちらの日運も不要/u};
   assert.match(await item.innerText(),patterns[lang]);
   const next={en:'ko',ko:'ja',ja:'en'}[lang];
   await p.locator('#site-locale').selectOption(next);await settled(p,next);
   assert.match(await item.innerText(),patterns[next]);
   assert.ok(await section.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
  }finally{await c.close();}
 }
 console.log('Relationship traces a confirmed drop in Ilun dependence for the same still-sharing chart pairing in all six contexts.');



 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const c=await browser.newContext({viewport:{width,height:850}});
  try{
   await c.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await c.newPage();p.setDefaultTimeout(16000);
   await p.goto(base+'/relationship.html');await settled(p,lang);
   await p.locator('#birth-date').fill('1997-01-15');await p.locator('#birth-time').fill('');
   const b=p.locator('#relationship-form');
   await b.locator('[name=date]').fill('1997-01-06');await b.locator('[name=time]').fill('');
   await b.locator('[name=lens]').selectOption('partners-commitment');
   await b.locator('button[type=submit]').click();
   const root=p.locator('#relationship-timing-context');
   if(!await root.evaluate(e=>e.open))await root.locator(':scope > summary').click();
   const first=root.locator(':scope > form');
   await first.locator('[name=observationDayRule]').selectOption('late-rat');
   await first.locator('[name=date]').fill('2025-08-15');await first.locator('[name=time]').fill('12:00');
   await first.locator('button[type=submit]').click();
   const later=root.locator('[data-relationship-observation-delta]');
   if(!await later.evaluate(e=>e.open))await later.locator(':scope > summary').click();
   await later.locator('[name=laterRelationshipDate]').fill('2025-08-17');
   await later.locator('[name=laterRelationshipTime]').fill('12:00');
   await later.locator(':scope > form button[type=submit]').click();
   const conditional=later.locator('[data-conditional-relationship-timing]');
   await conditional.locator(':scope > button').click();
   const timeline=conditional.locator('[data-conditional-pair-timeline]');
   await timeline.locator(':scope > summary').click();
   const sources=timeline.locator('[data-conditional-shared-source-pair="branch:day:day"]');
   assert.deepEqual(await sources.evaluateAll(es=>es.map(e=>[e.dataset.sourceBefore,e.dataset.sourceAfter,e.dataset.caseCount])),[
    ['wolun/seun','wolun/seun,ilun','144'],['wolun/seun,ilun','wolun/seun','144']]);
   assert.match(await sources.first().innerText(),{en:/Wolun.*Seun → Seun, Ilun/su,ko:/월운.*세운 → 세운, 일운/su,ja:/月運.*年運 → 年運・日運/su}[lang]);
   assert.equal(await timeline.locator('time[datetime="2025-08-15T14:00:00.000Z"]').count(),2);
   assert.equal(await timeline.locator('[data-conditional-shared-transition]').count(),0);
   assert.ok(await timeline.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
  }finally{await c.close();}
 }
 console.log('Relationship shows a confirmed source change within the same exact chart pair across six locale and width checks.');



 console.log('Relationship reading balances exact cooperation and adjustment by person and time across three languages.');

 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const ctx=await browser.newContext({viewport:{width,height:900}});
  try{
   await ctx.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await ctx.newPage();p.setDefaultTimeout(12000);
   await p.goto(base+'/relationship.html');await settled(p,lang);
   await p.locator('#birth-date').fill('1994-03-18');
   await p.locator('#birth-time').fill('10:10');
   const b=p.locator('#relationship-form');
   await b.locator('[name=date]').fill('1994-03-24');
   await b.locator('[name=time]').fill('10:10');
   await b.locator('[name=lens]').selectOption('partners');
   await b.locator('button[type=submit]').click();
   const root=p.locator('#relationship-timing-context');
   const open=async d=>{if(!await d.evaluate(e=>e.open))await d.locator(':scope > summary').click();};
   await open(root);
   const first=root.locator(':scope > form');
   const cue=first.locator('[data-relationship-cue="branch:day:day:six-clash"]');
   await first.locator('[name=cue]').selectOption(await cue.getAttribute('value'));
   await first.locator('[name=observationDayRule]').selectOption('midnight');
   await first.locator('[name=date]').fill('2024-03-04');
   await first.locator('[name=time]').fill('12:00');
   await first.locator('button[type=submit]').click();
   const later=root.locator('[data-relationship-observation-delta]');await open(later);
   await later.locator('[name=laterRelationshipDate]').fill('2024-03-10');
   await later.locator('[name=laterRelationshipTime]').fill('12:00');
   await later.locator(':scope > form button[type=submit]').click();
   const progress=later.locator('[data-relationship-question-progression]');await open(progress);
   const question=progress.locator('[data-relationship-question-timing-block=shared-commitments]');
   const shift=question.locator('[data-relationship-exact-endpoint-shift=ilun]');
   assert.equal(await shift.count(),1);
   const read=()=>shift.evaluate(e=>[e.dataset.firstSide,e.dataset.secondSide]);
   assert.deepEqual(await read(),['b','a']);
   const words={en:/only Chart B at the first.*only Chart A at the later.*does not establish when/su,
    ko:/첫 시점에는 B 명식에서만, 둘째 시점에는 A 명식에서만.*언제 달라졌는지는 알 수 없습니다/su,
    ja:/時点ではBの命式、二つ目の時点ではAの命式だけ.*いつ変わったかは分かりません/su};
   assert.match(await shift.innerText(),words[lang]);
   const next={en:'ko',ko:'ja',ja:'en'}[lang];await p.locator('#site-locale').selectOption(next);await settled(p,next);
   assert.match(await shift.innerText(),words[next]);assert.deepEqual(await read(),['b','a']);
   assert.ok(await shift.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
  }finally{await ctx.close();}
 }
 console.log("Relationship distinguishes which chart matches at the two observations in six locale and width contexts.");

 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const ctx=await browser.newContext({viewport:{width,height:900}});
  try{
   await ctx.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await ctx.newPage();p.setDefaultTimeout(12000);
   await p.goto(base+'/relationship.html');await settled(p,lang);
   await p.locator('#birth-date').fill('1994-03-18');await p.locator('#birth-time').fill('10:10');
   const b=p.locator('#relationship-form');await b.locator('[name=date]').fill('1994-03-24');await b.locator('[name=time]').fill('10:10');
   await b.locator('[name=lens]').selectOption('partners');await b.locator('button[type=submit]').click();
   const root=p.locator('#relationship-timing-context');
   const open=async d=>{if(!await d.evaluate(e=>e.open))await d.locator(':scope > summary').click();};await open(root);
   const first=root.locator(':scope > form');
   const cue=first.locator('[data-relationship-cue="branch:hour:day:half-combination"]');
   await first.locator('[name=cue]').selectOption(await cue.getAttribute('value'));
   await first.locator('[name=observationDayRule]').selectOption('midnight');
   const later=root.locator('[data-relationship-observation-delta]'),progress=later.locator('[data-relationship-question-progression]');
   const question=progress.locator('[data-relationship-question-timing-block=personal-space]');
   async function compare(a,b){
    await first.locator('[name=date]').fill(a);await first.locator('[name=time]').fill('12:00');await first.locator('button[type=submit]').click();
    await open(later);await later.locator('[name=laterRelationshipDate]').fill(b);await later.locator('[name=laterRelationshipTime]').fill('12:00');
    await later.locator(':scope > form button[type=submit]').click();await open(progress);
   }
   const day=question.locator('[data-relationship-question-timing-level=ilun] [data-relationship-question-timing-side=b]');
   const newExact=day.locator('[data-alternate-transition=alternate-to-exact]'),newAlternate=day.locator('[data-alternate-transition=exact-to-alternate]');
   await compare('2024-03-02','2024-03-06');
   assert.equal(await newExact.count(),1);
   assert.equal(await day.locator('[data-alternate-transition=ended]').count(),0);
   const words={
    en:/same rule matched a different sign \(Chuk\).*matched the exact sign \(Sa\)/us,
    ko:/다른 글자 축에 같은 규칙.*비교한 글자 사까지 일치/us,
    ja:/別の干支（丑）に同じ規則.*比較した干支（巳）まで一致/us,
   };
   assert.match(await newExact.innerText(),words[lang]);
   const next={en:'ko',ko:'ja',ja:'en'}[lang];
   await p.locator('#site-locale').selectOption(next);await settled(p,next);
   assert.match(await newExact.innerText(),words[next]);
   assert.ok(await newExact.evaluate(e=>e.closest('li').scrollWidth<=e.closest('li').clientWidth+1));
   await compare('2024-03-06','2024-03-14');
   assert.equal(await newAlternate.count(),1);
   const reversed={en:/exact sign matched \(Sa\).*different sign \(Chuk\)/us,
    ko:/비교한 글자 사까지 일치.*다른 글자 축에 같은 규칙/us,
    ja:/比較した干支（巳）まで一致.*別の干支（丑）に同じ規則/us};
   assert.match(await newAlternate.innerText(),reversed[next]);
   await compare('2024-03-02','2024-03-04');
   const changed=day.locator('[data-checked-change=different-rule][data-checked-endpoint=second]').filter({has:p.locator('[href="natal-interactions.html#six-clash"]')});
   assert.equal(await changed.count(),1);
   assert.match(await changed.innerText(),{en:/later check.*six clash/ius,ko:/이후 시점.*충/us,ja:/後の時点.*冲/us}[next]);
   assert.equal(await day.locator('[data-alternate-transition=ended]').count(),1);
   await compare('2024-03-02','2024-03-03');
   const empty=day.locator('[data-checked-change=no-supported-match][data-checked-endpoint=second]');
   assert.equal(await empty.count(),1);
   assert.equal(await empty.locator('a').count(),0);
   assert.ok(await empty.evaluate(e=>e.closest('li').scrollWidth<=e.closest('li').clientWidth+1));
   await compare('2024-03-02','2024-03-14');
   assert.equal(await day.locator('[data-checked-change]').count(),0);
  }finally{await ctx.close();}
 }
 console.log("Relationship distinguishes replacement between alternate and exact rule evidence and checks an alternate-only endpoint in six locale and width contexts.");




 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const ctx=await browser.newContext({viewport:{width,height:900}});
  try{
   await ctx.addInitScript(x=>localStorage.setItem('jeong.site.locale',x),lang);
   const p=await ctx.newPage();await p.goto(base+'/relationship.html?example=relationship-staggered-decade-short');await settled(p,lang);
   await p.locator('#relationship-form button[type=submit]').click();
   const panel=p.locator('#relationship-timing-context');
   if(!await panel.evaluate(e=>e.open))await panel.locator(':scope > summary').click();
   const f=panel.locator(':scope > form'),d=f.locator('[name=date]'),t=f.locator('[name=time]'),
    fold=f.locator('[name=fold]'),zone=f.locator('[name=zone]'),submit=f.locator('button[type=submit]');
   await zone.selectOption('America/New_York');
   assert.equal(await fold.isVisible(),false);
   await d.fill('2024-11-03');await t.fill('01:30');await fold.selectOption('later');await submit.click();
   const result=panel.locator('[data-relationship-observation-utc]'),layers=result.locator('[data-relationship-observation-layer]');
   assert.equal(await layers.count(),4);
   assert.equal(await result.getAttribute('data-relationship-observation-utc'),'2024-11-03T06:30:00.000Z');
   const previous=await result.innerText();
   await d.fill('2025-11-02');assert.equal(await fold.inputValue(),'');assert.equal(await result.innerText(),previous);
   await submit.click();assert.equal(await fold.evaluate(e=>e===document.activeElement),true);
   assert.equal(await result.innerText(),previous);
   const note=f.locator('.repeated-clock-offsets');
   assert.equal(await note.getAttribute('lang'),lang);assert.match(await note.innerText(),/UTC−04:00.*UTC−05:00/u);
   await fold.selectOption('earlier');await submit.click();
   assert.equal(await result.getAttribute('data-relationship-observation-utc'),'2025-11-02T05:30:00.000Z');
   await zone.selectOption('America/Toronto');assert.equal(await fold.inputValue(),'');assert.equal(await layers.count(),4);
   await t.fill('02:35');assert.equal(await fold.isVisible(),false);
  }finally{await ctx.close();}
 }
 console.log('Relationship observation: repeated-time edits keep prior results and require a new clock choice.');

 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const ctx=await browser.newContext({viewport:{width,height:900}});
  try{
   await ctx.addInitScript(x=>localStorage.setItem('jeong.site.locale',x),lang);
   const p=await ctx.newPage();await p.goto(base+'/relationship.html?example=relationship-short-question');await settled(p,lang);
   await p.locator('#relationship-form button[type=submit]').click();
   const panel=p.locator('#relationship-timing-context');
   if(!await panel.evaluate(e=>e.open))await panel.locator(':scope > summary').click();
   const f=panel.locator(':scope > form'),submit=f.locator('button[type=submit]');
   const da=f.locator('[name=observationDaeunA]'),db=f.locator('[name=observationDaeunB]');
   if(!await da.isVisible())await da.locator('xpath=ancestor::details[1]/summary').click();
   await f.locator('[name=date]').fill('2024-07-01');await da.selectOption('reverse');await db.selectOption('forward');await submit.click();
   const section=panel.locator('[data-relationship-observation-summary]'),a=section.locator('[data-relationship-observation-person=a]'),b=section.locator('[data-relationship-observation-person=b]');
   const brief=row=>row.locator('[data-relationship-observation-match]').evaluateAll(matches=>matches.map(x=>[x.dataset.relationshipObservationMatch,x.dataset.observed,x.dataset.periods,x.lang]));
   assert.ok(await section.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
   assert.equal(await section.locator('h4').getAttribute('lang'),lang);
   assert.ok(await section.evaluate(e=>e.getBoundingClientRect().width>=e.parentElement.getBoundingClientRect().width-1));
   assert.deepEqual(await brief(a),[['alternate','In','ilun',lang]]);
   assert.deepEqual(await brief(b),[['exact','O','daeun wolun',lang]]);
   const sameRole=panel.locator('[data-relationship-role-comparison=a]').filter({has:p.locator('a[href$="#indirect-wealth"]')}).first();
   assert.match(await sameRole.innerText(),lang==='ko'?/십성은 같습니다/u:lang==='ja'?/通変星は同じです/u:/same Ten God/u);
   assert.equal(await sameRole.locator('a').getAttribute('lang'),lang);
   const roles=panel.locator('[data-roles-between-people]');await roles.locator(':scope > summary').click();
   assert.ok(await roles.evaluate(e=>e.getBoundingClientRect().width>=e.parentElement.getBoundingClientRect().width-1));
   assert.ok(await roles.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
   if(width<=520){
    const firstLayer=panel.locator('[data-relationship-observation-layer]').first();
    assert.ok(await firstLayer.evaluate(e=>e.getBoundingClientRect().width>=e.parentElement.getBoundingClientRect().width-1));
   }
   const aRole=roles.locator('[data-observed-role-between-side=a]').first();
   assert.match(await aRole.innerText(),lang==='ko'?/갑 일간에서 무의 십성은 편재/u:lang==='ja'?/甲の日干から見た戊の通変星は偏財/u:/Gap reads Mu as Indirect Wealth/u);
   assert.match(await aRole.locator('a').getAttribute('href'),/#indirect-wealth$/u);
   if(process.env.JEONG_OBSERVED_ROLES_PROOF&&lang==='ja'){await aRole.scrollIntoViewIfNeeded();await p.screenshot({path:process.env.JEONG_OBSERVED_ROLES_PROOF+'-'+width+'.png'});}
   await da.selectOption('');await submit.click();
   assert.deepEqual(await brief(a),[['alternate','In','ilun',lang]]);
   const omission=a.locator('[data-relationship-observation-coverage=notRequested i]');
   assert.equal(await omission.count(),1);
   assert.equal(await omission.getAttribute('lang'),lang);
   assert.match(await omission.innerText(),{en:/Not selected: Daeun/u,ko:/미선택: 대운/u,ja:/未選択: 大運/u}[lang]);
   assert.equal(await a.locator('[data-relationship-observation-coverage=withheld]').count(),0);
   assert.deepEqual(await brief(b),[['exact','O','daeun wolun',lang]]);
   await f.locator('[name=date]').fill('2024-07-09');await submit.click();
   assert.deepEqual(await brief(a),[['exact','Sul','ilun',lang]]);
   assert.deepEqual(await brief(b),[['exact','O','daeun',lang]]);
  }finally{await ctx.close();}
 }
 console.log('Relationship observation summary: distinguishes an exact sign, a different sign under the same rule, and an unavailable period.');

 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const ctx=await browser.newContext({viewport:{width,height:900}});
  try{
   await ctx.addInitScript(x=>localStorage.setItem('jeong.site.locale',x),lang);
   const p=await ctx.newPage();await p.goto(base+'/relationship.html?example=relationship-staggered-decade-short');await settled(p,lang);
   await p.locator('#relationship-form button[type=submit]').click();
   const panel=p.locator('#relationship-timing-context');if(!await panel.evaluate(e=>e.open))await panel.locator(':scope > summary').click();
   const first=panel.locator(':scope > form');
   await first.locator('[name=zone]').selectOption('America/New_York');await first.locator('[name=date]').fill('2024-11-01');
   await first.locator('button[type=submit]').click();
   const later=panel.locator('[data-relationship-observation-delta]');await later.locator(':scope > summary').click();
   const f=later.locator(':scope > form'),d=f.locator('[name=laterRelationshipDate]'),t=f.locator('[name=laterRelationshipTime]'),fold=f.locator('[name=laterRelationshipFold]'),submit=f.locator('button[type=submit]');
   assert.equal(await fold.isVisible(),false);
   await d.fill('2024-11-03');await t.fill('01:30');await fold.selectOption('later');await submit.click();
   const result=later.locator('[data-relationship-later-utc]');
   assert.equal(await result.getAttribute('data-relationship-later-utc'),'2024-11-03T06:30:00.000Z');
   const appliedClocks=result.locator('[data-relationship-applied-clocks]');
   const firstClock=appliedClocks.locator('[data-relationship-applied-clock=first] time');
   const secondClock=appliedClocks.locator('[data-relationship-applied-clock=second] time');
   assert.equal(await firstClock.getAttribute('data-applied-date'),'2024-11-01');
   assert.match(await firstClock.innerText(),/\(UTC-04:00\)$/u);
   const localZone=appliedClocks.locator('[data-relationship-applied-zone="America/New_York"]');
   const zoneWords={en:/^Time zone: Eastern Time/u,ko:/^시간대:.*동부/u,ja:/^時間帯：.*東部/u};
   assert.match(await localZone.innerText(),zoneWords[lang]);
   const checkApplied=async (date,offset,l)=>{
    assert.equal(await secondClock.getAttribute('data-applied-date'),date);
    assert.equal(await secondClock.getAttribute('data-applied-time'),'01:30:00');
    assert.equal(await secondClock.getAttribute('data-applied-offset'),offset);
    const utc=await secondClock.getAttribute('datetime');
    const locale={en:'en-GB',ko:'ko-KR',ja:'ja-JP'}[l];
    const local=new Intl.DateTimeFormat(locale,{timeZone:'America/New_York',dateStyle:'medium',timeStyle:'short',hourCycle:'h23'}).format(new Date(utc));
    assert.equal((await secondClock.innerText()).replace(/\s+/gu,' '),(local+' ('+offset+')').replace(/\s+/gu,' '));
   };
   const firstInstant=await firstClock.getAttribute('datetime');
   await checkApplied('2024-11-03','UTC-05:00',lang);
   await fold.selectOption('earlier');await submit.click();
   await checkApplied('2024-11-03','UTC-04:00',lang);
   assert.equal(await secondClock.getAttribute('datetime'),'2024-11-03T05:30:00.000Z');
   assert.equal(await firstClock.getAttribute('datetime'),firstInstant);
   await fold.selectOption('later');await submit.click();
   await checkApplied('2024-11-03','UTC-05:00',lang);

   const prior=await result.innerText();
   await d.fill('2025-11-02');assert.equal(await fold.inputValue(),'');assert.equal(await result.innerText(),prior);
   await submit.click();assert.equal(await fold.evaluate(e=>e===document.activeElement),true);
   assert.equal(await result.innerText(),prior);
   const note=f.locator('.repeated-clock-offsets');assert.equal(await note.getAttribute('lang'),lang);
   assert.match(await note.innerText(),/UTC−04:00.*UTC−05:00/u);
   await fold.selectOption('earlier');await submit.click();
   assert.equal(await result.getAttribute('data-relationship-later-utc'),'2025-11-02T05:30:00.000Z');
   await d.fill('2025-03-09');await t.fill('02:15');assert.equal(await fold.isVisible(),false);
   await submit.click();assert.equal(await t.evaluate(e=>e===document.activeElement),true);
   assert.equal(await result.getAttribute('data-relationship-later-utc'),'2025-11-02T05:30:00.000Z');
   await checkApplied('2025-11-02','UTC-04:00',lang);
   assert.equal(await secondClock.getAttribute('datetime'),'2025-11-02T05:30:00.000Z');
   assert.equal(await firstClock.getAttribute('datetime'),firstInstant);
   assert.equal(await d.inputValue(),'2025-03-09');
   const next={en:'ko',ko:'ja',ja:'en'}[lang];
   await p.locator('#site-locale').selectOption(next);await settled(p,next);
   assert.match(await appliedClocks.locator('h4').innerText(),{
    en:/Observation times used/u,ko:/비교에 사용한 시각/u,ja:/比較に使った日時/u,
   }[next]);
   await checkApplied('2025-11-02','UTC-04:00',next);
   assert.match(await localZone.innerText(),zoneWords[next]);
   assert.equal(await d.inputValue(),'2025-03-09');
   assert.ok(await appliedClocks.evaluate(e=>e.scrollWidth<=e.clientWidth+1&&
    e.getBoundingClientRect().width>=e.parentElement.getBoundingClientRect().width-1));

  }finally{await ctx.close();}
 }
 console.log('Relationship second observation: preserves prior result through repeated and skipped local times.');
 console.log('Relationship labels both applied instants and offsets through repeated-clock changes, rejected drafts, and locale switching.');



 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const ctx=await browser.newContext({viewport:{width,height:900}});
  try{
   await ctx.addInitScript(locale=>localStorage.setItem('jeong.site.locale',locale),lang);
   const p=await ctx.newPage();await p.goto(base+'/naming.html');await settled(p,lang);
   const practice=p.locator('#naming-practice-mode'),chartMode=p.locator('#naming-chart-mode');
   assert.equal(await chartMode.getAttribute('aria-pressed'),'true');
   assert.equal(await practice.getAttribute('aria-pressed'),'false');
   assert.equal(await chartMode.innerText(),{en:'Compare with a birth chart',ko:'사주와 비교',ja:'命式と比べる'}[lang]);
   const startsFirst=await p.locator('.naming-mode-controls').evaluate(e=>Boolean(e.compareDocumentPosition(document.querySelector('#naming-birth-form'))&Node.DOCUMENT_POSITION_FOLLOWING));
   assert.ok(startsFirst);
   const birth=p.locator('#naming-birth-form'),edit=p.locator('#naming-birth-step > summary');
   const dateField=birth.locator('[name=date]');
   await dateField.fill('2024-05-20');
   await practice.press('Enter');
   assert.equal(await practice.getAttribute('aria-pressed'),'true');
   assert.equal(await chartMode.getAttribute('aria-pressed'),'false');
   assert.equal(await birth.isVisible(),false);
   assert.equal(await p.locator('#naming-form').isVisible(),true);
   assert.equal(await p.locator('#naming-entry-title').evaluate(e=>e===document.activeElement),true);
   await p.locator('#naming-try-example').click();
   assert.equal(await p.locator('[name=given-name]').inputValue(),'Mina');
   await chartMode.press('Enter');
   assert.equal(await chartMode.getAttribute('aria-pressed'),'true');
   assert.equal(await practice.getAttribute('aria-pressed'),'false');
   assert.equal(await dateField.inputValue(),'2024-05-20');
   assert.equal(await dateField.evaluate(e=>e===document.activeElement),true);
   assert.equal(await p.locator('#naming-form').isVisible(),false);
   const dialog=p.locator('#naming-settings'),trigger=birth.locator('.chart-settings-open');
   const calendar=dialog.locator('[name=calendar]'),leap=dialog.locator('[name=leap]');
   const choose=lang==='ko'?'설정':lang==='ja'?'設定':'Settings';
   assert.equal(await trigger.innerText(),choose);
   assert.equal(await calendar.isVisible(),false);
   if(width>780){
    const fields=await birth.locator(':scope > label').evaluateAll(nodes=>nodes.slice(0,3).map(e=>({top:e.offsetTop,right:e.getBoundingClientRect().right})));
    assert.equal(fields.length,3);
    assert.ok(fields.every(e=>e.top===fields[0].top));
    const area=await birth.boundingBox();assert.ok(Math.abs(area.x+area.width-fields[2].right)<2);
   }
   await birth.locator('[name=date]').fill('2024-05-20');
   await birth.locator('button[type=submit]').click();
   const chart=p.locator('#naming-chart-result');await chart.waitFor();
   const prior=await chart.innerText();
   const form=p.locator('#naming-form'),sounds=form.locator('[name=given-sounds]');
   await form.locator('details').filter({has:p.locator('[name=given-sounds]')}).last().locator(':scope > summary').click();
   await form.locator('[name=given-name]').fill('Mina');await sounds.fill('m n');
   await form.locator('button[type=submit]').click();
   const name=p.locator('#naming-result');await name.locator('[data-naming-first-look]').waitFor();
   const previousName=await name.innerText();
   await edit.click();await trigger.click();
   assert.ok(await dialog.isVisible());
   const box=await dialog.boundingBox();assert.ok(box.x>=0&&box.x+box.width<=width);
   if(process.env.JEONG_NAMING_PROOF && lang==='ko')await p.screenshot({path:process.env.JEONG_NAMING_PROOF+'-'+width+'.png'});
   await calendar.selectOption('korean-lunar');await leap.check();
   assert.equal(await chart.innerText(),prior);
   await dialog.locator('.chart-settings-apply').click();
   assert.ok(await dialog.isVisible());
   assert.notEqual(await dialog.locator('[role=alert]').innerText(),'');
   assert.equal(await chart.innerText(),prior);
   await p.keyboard.press('Escape');await dialog.waitFor({state:'hidden'});
   assert.equal(await calendar.inputValue(),'gregorian');
   assert.equal(await leap.isChecked(),false);
   assert.equal(await trigger.evaluate(e=>document.activeElement===e),true);
   assert.equal(await chart.innerText(),prior);
   assert.equal(await name.innerText(),previousName);
   await trigger.click();await dialog.locator('.chart-settings-apply').click();
   assert.equal(await name.innerText(),previousName);
   await birth.locator('[name=date]').fill('2024-05-21');
   const draft=birth.locator('.naming-birth-draft');await draft.waitFor();
   assert.match(await draft.innerText(),lang==='ko'?/이전 명식/u:lang==='ja'?/変更前の命式/u:/previous chart/u);
   assert.equal(await chart.innerText(),prior);
   assert.equal(await name.innerText(),previousName);
   assert.equal(await form.evaluate(e=>e.inert),true);
   const draftBox=await draft.boundingBox();assert.ok(draftBox.x>=0&&draftBox.x+draftBox.width<=width);
   if(process.env.JEONG_NAMING_PROOF && lang==='ko'){await draft.scrollIntoViewIfNeeded();await p.screenshot({path:process.env.JEONG_NAMING_PROOF+'-draft-'+width+'.png'});}
   await trigger.click();await calendar.selectOption('korean-lunar');
   await dialog.locator('.chart-settings-apply').click();await dialog.waitFor({state:'hidden'});
   assert.equal(await name.innerText(),previousName);
   assert.equal(await calendar.inputValue(),'korean-lunar');
   await draft.locator('button').click();
   assert.equal(await birth.locator('[name=date]').inputValue(),'2024-05-20');
   assert.equal(await calendar.inputValue(),'gregorian');
   assert.equal(await form.evaluate(e=>e.inert),false);
   assert.equal(await name.innerText(),previousName);
   await edit.click();
   await trigger.click();await calendar.selectOption('korean-lunar');
   await dialog.locator('.chart-settings-apply').click();await dialog.waitFor({state:'hidden'});
   assert.notEqual(await chart.innerText(),prior);
   assert.equal(await calendar.inputValue(),'korean-lunar');
   await edit.click();
   await birth.locator('[name=zone]').selectOption('America/New_York');
   await birth.locator('[name=date]').fill('2024-11-03');
   await birth.locator('[name=time]').fill('01:30');
   await trigger.click();await calendar.selectOption('gregorian');
   await dialog.locator('.chart-settings-apply').click();
   await birth.locator('button[type=submit]').click();
   const fold=dialog.locator('[name=fold]');
   assert.ok(await dialog.isVisible());
   assert.equal(await fold.getAttribute('aria-invalid'),'true');
   assert.equal(await fold.evaluate(e=>document.activeElement===e),true);
   assert.match(await fold.locator('[value=earlier]').textContent(),/UTC-04:00/u);
   assert.match(await fold.locator('[value=later]').textContent(),/UTC-05:00/u);
   await fold.selectOption('earlier');
   await p.keyboard.press('Escape');await dialog.waitFor({state:'hidden'});
   assert.equal(await fold.inputValue(),'');
   await birth.locator('button[type=submit]').click();await dialog.waitFor();
   await fold.selectOption('later');
   await dialog.locator('.chart-settings-apply').click();
   await dialog.waitFor({state:'hidden'});await chart.waitFor();
   assert.equal(await fold.inputValue(),'later');
   const confirmedClock=p.locator('#naming-birth-record p').nth(1);
   assert.match(await confirmedClock.textContent(),/01:30 UTC-05:00/u);
   await edit.click();
   await dateField.fill('2024-03-10');await birth.locator('[name=time]').fill('02:30');
   assert.equal(await fold.inputValue(),'');
   await birth.locator('button[type=submit]').click();
   const clockError=p.locator('#naming-birth-status');
   assert.match(await clockError.innerText(),{en:/did not occur/u,ko:/존재하지 않았습니다/u,ja:/存在しませんでした/u}[lang]);
   assert.equal(await birth.locator('[name=time]').evaluate(e=>document.activeElement===e),true);
   assert.match(await confirmedClock.textContent(),/01:30 UTC-05:00/u);
   await birth.locator('.naming-discard-draft').click();
   assert.equal(await dateField.inputValue(),'2024-11-03');
   assert.equal(await birth.locator('[name=time]').inputValue(),'01:30');
   assert.equal(await fold.inputValue(),'later');
   assert.match(await fold.locator('[value=later]').textContent(),/UTC-05:00/u);
   const next={en:'ko',ko:'ja',ja:'en'}[lang];
   await p.locator('#site-locale').selectOption(next);await settled(p,next);
   assert.match(await confirmedClock.textContent(),{en:/Birth clock: 01:30 UTC-05:00/u,ko:/기록한 출생 시각: 01:30 UTC-05:00/u,ja:/記録上の出生時刻：01:30 UTC-05:00/u}[next]);

  }finally{await ctx.close();}
 }
 console.log('Naming: verified birth edits, invalid leap month, repeated and missing local times, and draft restoration across three locales and two widths.');

 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const ctx=await browser.newContext({viewport:{width,height:850}});
  try{
   await ctx.addInitScript(locale=>localStorage.setItem('jeong.site.locale',locale),lang);
   const p=await ctx.newPage();await p.goto(base+'/calculator.html');await settled(p,lang);
   await p.locator('#birth-date').fill('1994-03-18');await p.locator('#birth-time').fill('10:10');
   await p.locator('#daeun-sex').selectOption('male');await p.locator('#chart-form button[type=submit]').click();
   const cycle=p.locator('#natal-basic-summary .day-cycle-link');
   assert.match(await cycle.getAttribute('aria-label'),{en:/Gye Myo, pair 40 of 60/u,ko:/계묘, 육십갑자 40번째/u,ja:/癸卯、六十干支の第40項目/u}[lang]);
   const expandDaeun=p.locator('#calendar-daeun-details > summary');
   if(!await expandDaeun.evaluate(e=>e.parentElement.open))await expandDaeun.click();
   const study=p.locator('.daeun-directions-study');
   if(!await study.evaluate(e=>e.open))await study.locator(':scope > summary').click();
   const natal=study.locator('.daeun-natal-direction-study');
   await natal.locator(':scope > summary').click();
   const directions={en:['Forward','Reverse'],ko:['순행','역행'],ja:['順行','逆行']}[lang];
   assert.match(await natal.locator('.daeun-natal-forward h4').innerText(),new RegExp('^'+directions[0]+' · ','u'));
   assert.match(await natal.locator('.daeun-natal-reverse h4').innerText(),new RegExp('^'+directions[1]+' · ','u'));
   if(lang!=='en'){
    assert.doesNotMatch(await natal.locator('.daeun-natal-forward h4').innerText(),/[A-Za-z]/u);
    assert.doesNotMatch(await natal.locator('.daeun-natal-reverse h4').innerText(),/[A-Za-z]/u);
   }
   const age=study.locator('.daeun-age-study');
   await age.locator(':scope > summary').click();await age.locator('button').click();
   assert.match(await age.getByRole('status').innerText(),{en:/nonnegative/u,ko:/0 이상의 나이/u,ja:/0歳以上/u}[lang]);
   await age.locator('input').fill('15');await age.locator('button').click();
   assert.equal(await age.locator('.daeun-age-forward h4').innerText(),directions[0]);
   assert.equal(await age.locator('.daeun-age-reverse h4').innerText(),directions[1]);

   await p.goto(base+'/calculator.html?example=month-root-clock-midnight');await settled(p,lang);
   const confirmed=p.locator('#pillars > p.pillar-refs > span');
   assert.equal(await confirmed.textContent(),{en:'Confirmed Day Pillar: Mu Jin.',ko:'확정된 일주: 무진',ja:'確定した日柱：戊辰'}[lang]);
   assert.ok(await confirmed.locator('..').locator('.day-cycle-link').count());
   const withheld=p.locator('#seun-periods article.month > p[data-native-date-window-text]').first();
   assert.equal(await withheld.getAttribute('lang'),lang);
   assert.equal(await withheld.textContent(),{en:'Candidates disagree. Comparison withheld.',ko:'명식 후보에 따라 달라 비교를 보류했습니다.',ja:'命式の候補によって異なるため比較を保留しました。'}[lang]);

   await p.goto(base+'/naming.html');await settled(p,lang);
   await p.locator('#naming-practice-mode').click();await p.locator('#naming-try-example').click();
   const second=p.locator('#naming-parts [data-naming-syllable="2"]');
   const firstSound={en:'First sound of syllable 2',ko:'2번째 음절의 첫소리',ja:'第2音節の最初の音'}[lang];
   assert.equal(await second.locator('span').innerText(),firstSound);
   assert.equal(await second.locator('select').getAttribute('aria-label'),firstSound);
   await p.locator('#naming-additional-part > summary').click();
   assert.equal(await p.locator('[name=additional-name]').getAttribute('placeholder'),
    {en:'Name as written',ko:'이름 표기 입력',ja:'表記どおりに入力'}[lang]);
   assert.equal(await p.locator('[name=additional-meaning]').getAttribute('placeholder'),
    {en:'e.g. growing, sheltering',ko:'예: 성장, 보금자리',ja:'例：成長、安らげる場所'}[lang]);
   const contrast=p.locator('#naming-chart-contrast');
   await contrast.locator(':scope > summary').click();
   const months={en:['March in Seoul','May in Seoul'],ko:['서울에서 3월에 출생','서울에서 5월에 출생'],ja:['ソウルで3月に出生','ソウルで5月に出生']}[lang];
   const buttons=contrast.locator('button');
   assert.match(await buttons.nth(0).innerText(),new RegExp(months[0],'u'));
   await buttons.nth(1).click();
   assert.match(await contrast.locator('[data-naming-contrast-chart] h4').innerText(),new RegExp(months[1],'u'));
  }finally{await ctx.close();}
 }
 console.log('Manse and Naming: Daeun direction and age comparison, directory descriptions, phonetic controls and fictional comparison charts stay in the selected language.');

 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const c=await browser.newContext({viewport:{width,height:850}});
  try{
   await c.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await c.newPage();
   await p.goto(base+'/hidden-stems.html#naming-phase-positions');await settled(p,lang);
   const lesson=p.locator('#naming-phase-positions');
   assert.match(await lesson.innerText(),{en:/Hour Stem Gap.*Hour Branch In/u,ko:/시주 천간인 갑.*시주 지지인 인/u,ja:/時干の甲.*時支の寅/u}[lang]);
   assert.match(await lesson.innerText(),{en:/Eul Chuk.*Hour Stem Eul rather than Gap/u,ko:/을축도 가능한 시주.*그 글자는 갑이 아니라 을/u,ja:/乙丑も候補.*甲ではなく乙/u}[lang]);
   await lesson.locator('a').click();await settled(p,lang);
   const birth=p.locator('#naming-birth-form'),form=p.locator('#naming-form');
   assert.equal(await birth.locator('[name=date]').inputValue(),'1990-01-04');
   assert.equal(await birth.locator('[name=time]').inputValue(),'');
   assert.equal(await p.locator('#worked-naming-example a').getAttribute('href'),'hidden-stems.html#naming-phase-positions');
   assert.equal(await p.locator('#naming-chart-result').isVisible(),false);
   await birth.locator('button[type=submit]').click();
   assert.equal(await form.locator('[name=given-name]').inputValue(),'Cato');
   await form.locator('button[type=submit]').click();
   const joint=p.locator('#naming-result [data-naming-joint-phases]');
   await joint.locator(':scope > summary').click();
   const row=joint.locator('[data-naming-joint-channel=sound] [data-naming-joint-pattern="Wood:visible,Fire:visible"]');
   const first=row.locator('details[data-naming-joint-witness]:not([data-naming-alternate-placement],[data-naming-alternate-signs])');
   const other=row.locator('details[data-naming-alternate-placement]');
   const heading={en:'Same phase evidence, different chart positions',ko:'오행은 같지만 나타나는 자리가 다른 후보',ja:'五行は同じで、現れる位置が異なる候補'}[lang];
   assert.equal(await other.locator(':scope > summary').innerText(),heading);
   await first.locator(':scope > summary').click();
   await other.locator(':scope > summary').click();
   await first.locator('[data-naming-joint-witness-phase=Wood] [data-naming-joint-witness-slot=stem][data-position=hour][data-sign=Gap]').waitFor();
   await other.locator('[data-naming-joint-witness-phase=Wood] [data-naming-joint-witness-slot=branch][data-position=hour][data-sign=In]').waitFor();
   assert.equal(await other.locator('[data-naming-joint-witness-phase=Wood] [data-naming-joint-witness-slot=stem]').count(),0);
   const samePosition=row.locator('details[data-naming-alternate-signs]');
   const signHeading={en:'Same positions, different supporting signs',ko:'같은 자리에서 근거 글자가 달라지는 후보',ja:'同じ位置で根拠となる干支が異なる候補'}[lang];
   assert.equal(await samePosition.locator(':scope > summary').innerText(),signHeading);
   await samePosition.locator(':scope > summary').click();
   await samePosition.locator('[data-naming-joint-witness-phase=Wood] [data-naming-joint-witness-slot=stem][data-position=hour][data-sign=Eul]').waitFor();
   assert.equal(await samePosition.locator('[data-naming-joint-witness-phase=Wood] [data-naming-joint-witness-slot=branch]').count(),0);
   const fire=x=>x.locator('[data-naming-joint-witness-phase=Fire] [data-naming-joint-witness-slot]').evaluateAll(nodes=>nodes.map(n=>[n.dataset.position,n.dataset.namingJointWitnessSlot,n.dataset.sign]));
   assert.deepEqual(await fire(samePosition),await fire(first));
   await p.goto(base+'/hidden-stems.html#naming-constant-phase-positions');await settled(p,lang);
   const mina=p.locator('#naming-constant-phase-positions');
   assert.match(await mina.innerText(),{en:/Earth and Fire remain visible.*Hour Branch Chuk/u,ko:/모든 명식에서 토와 화가 드러납니다.*시지 축/u,ja:/すべての候補で土と火が表に現れ.*時支の丑/u}[lang]);
   await mina.locator('a').click();await settled(p,lang);
   const practice=p.locator('#worked-naming-example');
   await practice.waitFor();
   assert.equal(await practice.locator('a').getAttribute('href'),'hidden-stems.html#naming-constant-phase-positions');
   assert.equal(await birth.locator('[name=date]').inputValue(),'1990-01-04');
   assert.equal(await birth.locator('[name=time]').inputValue(),'');
   assert.equal(await form.locator('[name=given-name]').inputValue(),'Mina');
   await birth.locator('button[type=submit]').click();
   await form.locator('button[type=submit]').click();
   const constant=p.locator('#naming-result [data-naming-joint-phases]');
   if(!await constant.evaluate(e=>e.open))await constant.locator(':scope > summary').click();
   const channel=constant.locator('[data-naming-joint-channel=sound]');
   const meaning=channel.locator('[data-naming-constant-placement-contrast]');
   assert.match(await meaning.innerText(),{en:/same in every checked chart.*differ/u,ko:/모두에서 오행의 양상은 같습니다.*달라지는/u,ja:/すべての命式で五行の現れ方は同じ.*異なる/u}[lang]);
   assert.equal(await channel.locator('[data-naming-joint-constant=Earth]').getAttribute('data-presence'),'visible');
   assert.equal(await channel.locator('[data-naming-joint-constant=Fire]').getAttribute('data-presence'),'visible');
   const chart=channel.locator('[data-naming-joint-pattern="Fire:visible,Earth:visible"] [data-naming-alternate-placement]');
   await chart.locator(':scope > summary').click();
   await chart.locator('[data-naming-joint-witness-phase=Earth] [data-naming-joint-witness-slot=branch][data-position=hour][data-sign=Chuk]').waitFor();
  }finally{await c.close();}
 }
 console.log('Naming distinguishes the Hour Stem and Hour Branch as different evidence for an unchanged possible phase pattern.');

 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const ctx=await browser.newContext({viewport:{width,height:850}});
  try{
   await ctx.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await ctx.newPage();p.setDefaultTimeout(12000);await p.goto(base+'/naming.html');await settled(p,lang);
   const guide=p.locator('#naming-sound-guide');await guide.evaluate(e=>e.open=true);
   const note=guide.locator('[data-naming-articulation-extension]');
   const local={en:/experimental map.*Earth.*Metal/u,ko:/순치음.*토.*금/u,ja:/唇歯音.*土.*金/u};
   assert.match(await note.innerText(),local[lang]);
   assert.match(await guide.locator('[data-naming-onset-phase=Earth]').innerText(),/f, v/u);
   assert.match(await guide.locator('[data-naming-onset-phase=Metal]').innerText(),/ʃ, ʒ/u);
   const birth=p.locator('#naming-birth-form'),form=p.locator('#naming-form');
   await birth.locator('[name=date]').fill('1994-03-18');await birth.locator('[name=time]').fill('10:10');await birth.locator('button[type=submit]').click();
   const part=form.locator('fieldset:has([name=given-name])');
   await form.locator('[name=given-name]').fill('Fasha');
   const pick=part.locator('[data-naming-syllable="1"] select');
   assert.equal(await pick.locator('option[value=f]').evaluate(e=>e.parentElement.dataset.namingSoundGroup),'0');
   assert.equal(await pick.locator('option[value=ʃ]').evaluate(e=>e.parentElement.dataset.namingSoundGroup),'0');
   assert.equal(await pick.locator('option[value=θ]').evaluate(e=>e.parentElement.dataset.namingSoundGroup),'1');
   await pick.selectOption('f');await part.locator('.naming-sound-actions button').first().click();
   await part.locator('[data-naming-syllable="2"] select').selectOption('ʃ');
   await form.locator('button[type=submit]').click();
   const result=p.locator('#naming-result');
   const summary=result.locator('[data-naming-sequence-summary="Declared sounds"]');
   const words={en:/1 generate, 0 restrain.*0 remain unclassified/u,ko:/상생 1쌍, 상극 0쌍.*미분류 0쌍/u,ja:/相生が1組、相剋が0組.*分類できないものが0組/u};
   const check=async(l)=>{
    const rows=await result.locator('[data-naming-declared-symbol]').evaluateAll(es=>es.map(e=>[e.dataset.namingDeclaredSymbol,e.dataset.namingDeclaredPhase]));
    assert.deepEqual(rows,[['f','Earth'],['ʃ','Metal']]);
    assert.match(await summary.innerText(),words[l]);
    await assertLanguage(p,l,'naming.html');
   };
   await check(lang);
   const next={en:'ko',ko:'ja',ja:'en'}[lang];await p.locator('#site-locale').selectOption(next);await settled(p,next);
   assert.match(await note.innerText(),local[next]);await check(next);
   await part.locator('[data-naming-syllable="2"] select').selectOption('θ');await form.locator('button[type=submit]').click();
   assert.deepEqual(await result.locator('[data-naming-declared-symbol]').evaluateAll(es=>es.map(e=>[e.dataset.namingDeclaredSymbol,e.dataset.namingDeclaredPhase])),[['f','Earth'],['θ','']]);
  }finally{await ctx.close();}
 }
 console.log('Naming extends declared articulation examples without guessing unresolved sounds in all six contexts.');
 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const ctx=await browser.newContext({viewport:{width,height:850}});
  try{
   await ctx.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await ctx.newPage();p.setDefaultTimeout(12000);await p.goto(base+'/naming.html');await settled(p,lang);
   const birth=p.locator('#naming-birth-form'),form=p.locator('#naming-form');
   await birth.locator('[name=date]').fill('1994-02-17');await birth.locator('[name=time]').fill('10:10');
   await birth.locator('button[type=submit]').click();
   const part=form.locator('fieldset:has([name=given-name])');
   await form.locator('[name=given-name]').fill('Chaha');
   const first=part.locator('[data-naming-syllable="1"] select');
   await first.selectOption('tʃ');await part.locator('.naming-sound-actions button').first().click();
   const second=part.locator('[data-naming-syllable="2"] select');
   await second.selectOption('h');const submit=form.locator('button[type=submit]');await submit.click();
   const result=p.locator('#naming-result'),panel=result.locator('[data-naming-affricate-hypotheses="0"]');
   const titles={en:/Affricate phase hypotheses/u,ko:/파찰음의 오행 가정 비교/u,ja:/破擦音の五行を仮定して比較/u};
   async function check(l){
    assert.match(await panel.locator('h4').innerText(),titles[l]);
    const assumed={en:['Assuming Fire','Assuming Metal'],ko:['화로 가정','금으로 가정'],ja:['火と仮定','金と仮定']};
    assert.deepEqual(await panel.locator('[data-naming-affricate-phase] > span').evaluateAll(es=>es.map(e=>e.textContent)),assumed[l]);
    assert.deepEqual(await panel.locator('[data-naming-affricate-phase]').evaluateAll(es=>es.map(e=>[e.dataset.namingAffricatePhase,e.dataset.namingAffricateNatalPresence])),[['Fire','visible'],['Metal','hidden-only']]);
    assert.deepEqual(await panel.locator('[data-naming-affricate-assignment]').evaluateAll(es=>es.map(e=>[e.dataset.namingAffricateAssignment,e.dataset.namingAffricateRelation])),[['Fire-Water','reverse-restraint'],['Metal-Water','forward-generation']]);
    assert.equal(await result.locator('[data-naming-declared-symbol="tʃ"]').getAttribute('data-naming-declared-phase'),'');
    assert.ok(await panel.evaluate(e=>e.scrollWidth<=e.clientWidth+1));await assertLanguage(p,l,'naming.html');
   }
   await check(lang);
   const next={en:'ko',ko:'ja',ja:'en'}[lang];await p.locator('#site-locale').selectOption(next);await settled(p,next);await check(next);
   await second.selectOption('w');await submit.click();
   assert.equal(await panel.locator('[data-naming-affricate-pair]').getAttribute('data-naming-affricate-pair-status'),'unconfirmed-neighbor');
   assert.equal(await panel.locator('[data-naming-affricate-assignment]').count(),0);
   await first.selectOption('θ');await submit.click();assert.equal(await panel.count(),0);await assertLanguage(p,next,'naming.html');
   const guide=p.locator('#naming-sound-guide');if(!await guide.evaluate(e=>e.open))await guide.locator(':scope > summary').click();
   const example=guide.locator('[data-naming-affricate-worked-example]');
   const sampleCopy={en:/Charlie Bell.*Fire generating Earth/u,ko:/찰리 벨.*화생토/u,ja:/チャーリー・ベル.*火生土/u};
   assert.match(await example.innerText(),sampleCopy[next]);
   await form.locator('[name=given-name]').fill('Charlie');await first.selectOption('tʃ');await second.selectOption('l');
   const family=form.locator('#naming-family-part');if(!await family.evaluate(e=>e.open))await family.locator(':scope > summary').click();
   await family.locator('[name=family-name]').fill('Bell');await family.locator('[data-naming-syllable="1"] select').selectOption('b');await submit.click();
   assert.deepEqual(await panel.locator('[data-naming-affricate-assignment]').evaluateAll(es=>es.map(e=>[e.dataset.namingAffricateAssignment,e.dataset.namingAffricateRelation])),[['Fire-Fire','same-phase'],['Metal-Fire','reverse-restraint']]);
   assert.deepEqual(await result.locator('[data-naming-declared-symbol]').evaluateAll(es=>es.map(e=>[e.dataset.namingDeclaredSymbol,e.dataset.namingDeclaredPhase])),[['tʃ',''],['l','Fire'],['b','Earth']]);
   const boundary=result.locator('[data-naming-sequence="Declared sounds"] li').nth(1);
   const boundaryCopy={en:/Fire generates Earth in this order/u,ko:/화가 토를 생합니다/u,ja:/火が土を生じます/u};
   assert.match(await boundary.innerText(),boundaryCopy[next]);
   await assertLanguage(p,next,'naming.html');

  }finally{await ctx.close();}
 }
 console.log('Naming compares conditional affricate hypotheses without classifying the primary sound or connecting a missing neighbor in all six contexts.');

 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const ctx=await browser.newContext({viewport:{width,height:850}});
  try{
   await ctx.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await ctx.newPage();p.setDefaultTimeout(15000);await p.goto(base+'/naming.html');await settled(p,lang);
   const birth=p.locator('#naming-birth-form'),form=p.locator('#naming-form'),result=p.locator('#naming-result');
   const open=async d=>{if(!await d.evaluate(e=>e.open))await d.locator(':scope > summary').click();};
   async function applyBirth(date,time,dayRule){
    await open(p.locator('#naming-birth-step'));
    await birth.locator('[name=date]').fill(date);await birth.locator('[name=time]').fill(time);await birth.locator('[name=zone]').selectOption('Asia/Seoul');
    await birth.locator('.chart-settings-open').click();const settings=birth.locator('#naming-settings');
    await settings.locator('[name=dayRule]').selectOption(dayRule);await settings.locator('[name=recordedBirthClock]').check();
    await settings.locator('.chart-settings-apply').click();await settings.waitFor({state:'hidden'});await birth.locator('button[type=submit]').click();
   }
   await applyBirth('2000-08-11','00:10','midnight');
   const given=form.locator('fieldset:has([name=given-name])');
   await form.locator('[name=given-name]').fill('Charles Hugh');
   await given.locator('[data-naming-syllable="1"] select').selectOption('tʃ');
   await given.locator('.naming-sound-actions button').first().click();
   await given.locator('[data-naming-syllable="2"] select').selectOption('h');
   const family=form.locator('#naming-family-part');await open(family);
   await family.locator('[name=family-name]').fill('Stone');await family.locator('[data-naming-syllable="1"] select').selectOption('s');
   const submit=form.locator('button[type=submit]');await submit.click();
   const panel=result.locator('[data-naming-balance-context=primary]');await open(panel);
   const confirmed=panel.locator('[data-naming-balance-anchor]').first();assert.equal(await confirmed.getAttribute('data-naming-balance-anchor'),'Sin');
   const sound=confirmed.locator('[data-naming-balance-channel=sound]'),authority=sound.locator('[data-naming-balance-route=authority-peer]');await open(authority);
   const forward=authority.locator('[data-naming-balance-flow=forward]');
   assert.equal(await authority.locator('[data-naming-balance-source=withinName]').getAttribute('data-state'),'some-declared-hypotheses');
   assert.equal(await forward.getAttribute('data-status'),'separate-only');
   assert.ok(await authority.locator('[data-naming-balance-natal-witness]').count()>0);
   const labels={en:/Each is possible, but not together/u,ko:/각각 가능하지만 함께 성립하지 않음/u,ja:/それぞれ可能だが同時には成立しない/u};
   const heading={en:/Elemental mechanisms of the name and birth chart/u,ko:/이름과 원국의 오행 작용/u,ja:/名前と命式の五行の作用経路/u};
   for(const locale of ['ko','ja','en']){
    await p.locator('#site-locale').selectOption(locale);await settled(p,locale);
    assert.match(await panel.locator(':scope > summary').innerText(),heading[locale]);assert.match(await forward.innerText(),labels[locale]);
    assert.equal(await authority.getAttribute('open'),'');assert.ok(await panel.evaluate(e=>e.scrollWidth<=e.clientWidth+1));await assertLanguage(p,locale,'naming.html');
   }
   await given.locator('[data-naming-syllable="2"] select').selectOption('b');await form.locator('[name=given-name]').fill('Charles Ben');await submit.click();await open(panel);await open(authority);
   assert.equal(await authority.locator('[data-naming-balance-flow=all]').getAttribute('data-status'),'coexists');
   await applyBirth('1994-03-18','','late-rat');
   // A new birth chart may reset the naming fields; preserve the same declared input for this comparison.
   await form.locator('[name=given-name]').fill('Charles Ben');
   await given.locator('[data-naming-syllable="1"] select').selectOption('tʃ');
   if(!await given.locator('[data-naming-syllable="2"] select').count())await given.locator('.naming-sound-actions button').first().click();
   await given.locator('[data-naming-syllable="2"] select').selectOption('b');
   await open(family);await family.locator('[name=family-name]').fill('Stone');await family.locator('[data-naming-syllable="1"] select').selectOption('s');
   await submit.click();await open(panel);
   assert.equal(await panel.locator('[data-naming-balance-anchor]').first().getAttribute('data-naming-balance-anchor'),'withheld');
   const choices=panel.locator('[data-naming-balance-candidates]');await open(choices);assert.equal(await choices.getAttribute('data-naming-balance-candidates'),'13');
   const picker=choices.locator('[data-naming-balance-candidate-select]');
   assert.equal(await picker.locator('option:checked').getAttribute('value'),'');assert.equal(await picker.locator('option').count(),14);
   await picker.selectOption('3');const picked=choices.locator('[data-naming-balance-candidate-result]'),selected=picked.locator('[data-naming-balance-anchor]');
   assert.notEqual(await selected.getAttribute('data-naming-balance-anchor'),'withheld');
   const selectedRoute=selected.locator('[data-naming-balance-channel=sound] [data-naming-balance-route=authority-peer]');await open(selectedRoute);
   const witness=await selectedRoute.locator('[data-naming-balance-natal-witness]').evaluateAll(es=>es.map(e=>e.dataset.namingBalanceNatalWitness));
   for(const locale of ['ja','ko','en']){
    await p.locator('#site-locale').selectOption(locale);await settled(p,locale);
    assert.equal(await picker.locator('option:checked').getAttribute('value'),'3');
    assert.ok(await picker.evaluate(e=>e.getBoundingClientRect().width<=e.closest('details').clientWidth+1));
    assert.ok(await picked.locator(':scope > p').first().isVisible());
    assert.deepEqual(await selectedRoute.locator('[data-naming-balance-natal-witness]').evaluateAll(es=>es.map(e=>e.dataset.namingBalanceNatalWitness)),witness);
    assert.equal(await selectedRoute.getAttribute('open'),'');assert.ok(await panel.evaluate(e=>e.scrollWidth<=e.clientWidth+1));await assertLanguage(p,locale,'naming.html');
   }
  }finally{await ctx.close();}
 }
 console.log('Naming verifies joint role and pronunciation hypotheses on the same chart, preserves distinct unknown-clock candidates and relocalizes exact witnesses in all six contexts.');

 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const ctx=await browser.newContext({viewport:{width,height:850}});
  try{
   await ctx.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await ctx.newPage();p.setDefaultTimeout(15000);await p.goto(base+'/naming.html');await settled(p,lang);
   const birth=p.locator('#naming-birth-form'),form=p.locator('#naming-form'),result=p.locator('#naming-result');
   const open=async d=>{if(!await d.evaluate(e=>e.open))await d.locator(':scope > summary').click();};
   async function applyBirth(date,time,dayRule){
    await open(p.locator('#naming-birth-step'));
    await birth.locator('[name=date]').fill(date);await birth.locator('[name=time]').fill(time);await birth.locator('[name=zone]').selectOption('Asia/Seoul');
    await birth.locator('.chart-settings-open').click();const settings=birth.locator('#naming-settings');
    await settings.locator('[name=dayRule]').selectOption(dayRule);await settings.locator('[name=recordedBirthClock]').check();
    await settings.locator('.chart-settings-apply').click();await settings.waitFor({state:'hidden'});await birth.locator('button[type=submit]').click();
   }
   const given=form.locator('fieldset:has([name=given-name])'),family=form.locator('#naming-family-part');
   async function applyName(){
    await form.locator('[name=given-name]').fill('Ben Charles');
    await given.locator('[data-naming-syllable="1"] select').selectOption('b');
    if(!await given.locator('[data-naming-syllable="2"] select').count())await given.locator('.naming-sound-actions button').first().click();
    await given.locator('[data-naming-syllable="2"] select').selectOption('tʃ');
    await open(family);await family.locator('[name=family-name]').fill('Hill');await family.locator('[data-naming-syllable="1"] select').selectOption('h');
    await form.locator('button[type=submit]').click();
   }
   const panel=result.locator('[data-naming-balance-context=primary]');
   const confirmed=panel.locator('[data-naming-balance-anchor]').first();
   const route=confirmed.locator('[data-naming-balance-channel=sound] [data-naming-balance-route=resource-expression]');
   const box=route.locator('[data-naming-physical-roots]');
   const target=box.locator('[data-naming-physical-witness="month/branch/carryover"] [data-naming-physical-target="hour/stem"]');
   async function reveal(){await open(panel);await open(route);await open(box);await target.waitFor({state:'visible'});}
   await applyBirth('1994-01-04','12:10','midnight');await applyName();await reveal();
   assert.equal(await target.getAttribute('data-kind'),'exact-stem-exposure');
   await applyBirth('1994-01-04','14:10','midnight');await applyName();await reveal();
   assert.equal(await target.getAttribute('data-kind'),'same-phase-exposure');
   const word={en:/Same phase, opposite polarity/u,ko:/같은 오행·다른 음양/u,ja:/同じ五行・異なる陰陽/u};
   const title={en:/Physical roots and exposure of these birth-chart witnesses/u,ko:/관련 원국 근거의 통근·투간/u,ja:/関連する命式の根拠の通根・透干/u};
   for(const locale of ['ko','ja','en']){
    await p.locator('#site-locale').selectOption(locale);await settled(p,locale);
    assert.match(await target.innerText(),word[locale]);assert.match(await box.locator(':scope > summary').innerText(),title[locale]);
    assert.equal(await box.getAttribute('open'),'');assert.ok(await panel.evaluate(e=>e.scrollWidth<=e.clientWidth+1));await assertLanguage(p,locale,'naming.html');
   }
   await applyBirth('1994-03-18','','late-rat');await applyName();await open(panel);
   assert.equal(await confirmed.getAttribute('data-naming-balance-anchor'),'withheld');
   const choices=panel.locator('[data-naming-balance-candidates]');await open(choices);assert.equal(await choices.getAttribute('data-naming-balance-candidates'),'13');
   const picker=choices.locator('[data-naming-balance-candidate-select]');assert.equal(await picker.locator('option:checked').getAttribute('value'),'');
   await picker.selectOption('3');const picked=choices.locator('[data-naming-balance-candidate-result]');
   const pickedRoute=picked.locator('[data-naming-balance-channel=sound] [data-naming-balance-route=resource-expression]');await open(pickedRoute);
   const pickedBox=pickedRoute.locator('[data-naming-physical-roots]');await open(pickedBox);
   const rows=pickedBox.locator('[data-naming-physical-witness]');await rows.first().waitFor({state:'visible'});
   const ids=await rows.evaluateAll(es=>es.map(e=>e.dataset.namingPhysicalWitness));assert.ok(ids.length>0);
   await p.locator('#site-locale').selectOption('ja');await settled(p,'ja');
   assert.deepEqual(await rows.evaluateAll(es=>es.map(e=>e.dataset.namingPhysicalWitness)),ids);
   assert.equal(await picker.locator('option:checked').getAttribute('value'),'3');assert.equal(await pickedBox.getAttribute('open'),'');await assertLanguage(p,'ja','naming.html');
  }finally{await ctx.close();}
 }
 console.log('Naming distinguishes physical natal exposure from symbolic name phases, preserves independent clock candidates, and relocalizes their exact witnesses in all six contexts.');



 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const ctx=await browser.newContext({viewport:{width,height:850}});
  try{
   await ctx.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await ctx.newPage();p.setDefaultTimeout(12000);await p.goto(base+'/naming.html');await settled(p,lang);
   const birth=p.locator('#naming-birth-form'),form=p.locator('#naming-form');
   await birth.locator('[name=date]').fill('1994-02-17');await birth.locator('[name=time]').fill('10:10');await birth.locator('button[type=submit]').click();
   const given=form.locator('fieldset:has([name=given-name])'),additional=form.locator('#naming-additional-part'),family=form.locator('#naming-family-part');
   const open=async d=>{if(!await d.evaluate(e=>e.open))await d.locator(':scope > summary').click();};
   const guide=p.locator('#naming-sound-guide');await open(guide);
   const example=guide.locator('[data-naming-joint-affricate-worked-example]');
   const guideCopy={en:/Ben Charles Bell.*Ben Charles Hill.*Earth → Metal → Water/u,ko:/벤 찰스 벨.*벤 찰스 힐.*토생금·금생수/u,ja:/ベン・チャールズ・ベル.*ベン・チャールズ・ヒル.*土生金・金生水/u};
   assert.match(await example.innerText(),guideCopy[lang]);
   await open(additional);await open(family);
   await form.locator('[name=given-name]').fill('Kai');await given.locator('[data-naming-syllable="1"] select').selectOption('k');
   await additional.locator('[name=additional-name]').fill('Chad');await additional.locator('[data-naming-syllable="1"] select').selectOption('tʃ');
   await family.locator('[name=family-name]').fill('Hall');await family.locator('[data-naming-syllable="1"] select').selectOption('h');
   const submit=form.locator('button[type=submit]');await submit.click();
   const result=p.locator('#naming-result'),panel=result.locator('[data-naming-affricate-hypotheses="0"]'),segment=panel.locator('[data-naming-conditional-segment="0-2"]');
   const copies={en:/2 pairs can show this separately, but only 1 at most in a single consistent assignment/u,ko:/개별 비교에서는 2쌍이 가능하지만, 하나의 일관된 오행 조합에서는 최대 1쌍/u,ja:/各組を個別に見ると2組が可能ですが、一つの整合した割り当てでは最大1組/u};
   async function check(l){
    assert.equal(await segment.locator('[data-naming-conditional-types]').getAttribute('data-naming-conditional-types'),'mixed');
    assert.deepEqual(await segment.locator('[data-naming-conditional-family]').evaluateAll(es=>es.map(e=>[e.dataset.namingConditionalFamily,e.dataset.namingConditionalMin,e.dataset.namingConditionalMax,e.dataset.namingConditionalPairwise])),[['generation','1','1','2'],['restraint','1','1','2'],['same','0','0','0']]);
    assert.match(await segment.locator('[data-naming-conditional-family=generation]').innerText(),copies[l]);
    assert.equal(await result.locator('[data-naming-declared-symbol="tʃ"]').getAttribute('data-naming-declared-phase'),'');
    assert.deepEqual(await panel.locator('[data-naming-affricate-relation=forward-generation]').count(),2);
    assert.ok(await segment.evaluate(e=>e.scrollWidth<=e.clientWidth+1));await assertLanguage(p,l,'naming.html');
   }
   await check(lang);
   const next={en:'ko',ko:'ja',ja:'en'}[lang];await p.locator('#site-locale').selectOption(next);await settled(p,next);await check(next);await open(guide);assert.match(await example.innerText(),guideCopy[next]);
   await family.locator('[data-naming-syllable="1"] select').selectOption('w');await submit.click();
   assert.equal(await segment.count(),0);
   assert.equal(await panel.locator('[data-naming-affricate-pair="1-2"]').getAttribute('data-naming-affricate-pair-status'),'unconfirmed-neighbor');
   await family.locator('[data-naming-syllable="1"] select').selectOption('h');await submit.click();await check(next);
   await form.locator('[name=given-name]').fill('Ben');await given.locator('[data-naming-syllable="1"] select').selectOption('b');
   await additional.locator('[name=additional-name]').fill('Charles');
   await family.locator('[name=family-name]').fill('Bell');await family.locator('[data-naming-syllable="1"] select').selectOption('b');await submit.click();
   const generation=segment.locator('[data-naming-conditional-family=generation]'),forward=segment.locator('[data-naming-conditional-direction=forward-generation]');
   const counts=async el=>el.evaluate(e=>[e.dataset.namingConditionalMin,e.dataset.namingConditionalMax,e.dataset.namingConditionalPairwise]);
   assert.deepEqual(await counts(generation),['2','2','2']);assert.deepEqual(await counts(forward),['1','1','2']);
   assert.match(await forward.innerText(),copies[next]);assert.equal(await segment.locator('[data-naming-conditional-types]').getAttribute('data-naming-conditional-types'),'generation');
   await family.locator('[name=family-name]').fill('Hill');await family.locator('[data-naming-syllable="1"] select').selectOption('h');await submit.click();
   assert.deepEqual(await counts(generation),['1','2','2']);assert.deepEqual(await counts(forward),['0','2','2']);
   assert.equal(await segment.locator('[data-naming-conditional-types]').getAttribute('data-naming-conditional-types'),'generation mixed');
   await family.locator('[data-naming-syllable="1"] select').selectOption('w');await submit.click();
   assert.equal(await segment.count(),0);assert.equal(await panel.locator('[data-naming-affricate-pair="1-2"]').getAttribute('data-naming-affricate-pair-status'),'unconfirmed-neighbor');
   await assertLanguage(p,next,'naming.html');

  }finally{await ctx.close();}
 }
 console.log('Naming combines adjacent affricate hypotheses consistently without joining unresolved sounds in all six contexts.');
 console.log('Naming distinguishes all generation from generation in spoken order under one consistent affricate assignment in all six contexts.');

 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const ctx=await browser.newContext({viewport:{width,height:850}});
  try{
   await ctx.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await ctx.newPage();p.setDefaultTimeout(12000);await p.goto(base+'/naming.html');await settled(p,lang);
   const birth=p.locator('#naming-birth-form'),form=p.locator('#naming-form'),submit=form.locator('button[type=submit]'),birthStep=p.locator('#naming-birth-step');
   const open=async d=>{if(!await d.evaluate(e=>e.open))await d.locator(':scope > summary').click();};
   await birth.locator('[name=date]').fill('2000-09-02');await birth.locator('[name=time]').fill('01:10');await birth.locator('[name=zone]').selectOption('Asia/Seoul');
   await birth.locator('.chart-settings-open').click();const settings=p.locator('#naming-settings');await settings.locator('[name=dayRule]').selectOption('midnight');await settings.locator('.chart-settings-apply').click();
   await birth.locator('button[type=submit]').click();
   const given=form.locator('fieldset:has([name=given-name])'),additional=form.locator('#naming-additional-part'),family=form.locator('#naming-family-part');
   await open(additional);await open(family);
   await form.locator('[name=given-name]').fill('Ben');await given.locator('[data-naming-syllable="1"] select').selectOption('b');
   await additional.locator('[name=additional-name]').fill('Charles');await additional.locator('[data-naming-syllable="1"] select').selectOption('tʃ');
   await family.locator('[name=family-name]').fill('Hill');await family.locator('[data-naming-syllable="1"] select').selectOption('h');await submit.click();
   const result=p.locator('#naming-result'),panel=result.locator('[data-naming-affricate-hypotheses="0"]'),onset=panel.locator('[data-naming-affricate-onset="1"]');
   const fire=onset.locator('[data-naming-affricate-phase=Fire]'),metal=onset.locator('[data-naming-affricate-phase=Metal]');
   const trace=(r,phase)=>r.locator('[data-naming-hypothesis-flow='+phase+']');
   const bounds=async el=>el.evaluate(e=>[e.dataset.namingHypothesisTypes,e.dataset.namingHypothesisGenerationMin,e.dataset.namingHypothesisGenerationMax,e.dataset.namingHypothesisForwardMin,e.dataset.namingHypothesisForwardMax]);
   const text={en:/With this phase fixed/u,ko:/이 오행을 고정했을 때/u,ja:/この五行に固定した場合/u};
   async function check(l,presence){
    assert.equal(await fire.getAttribute('data-naming-affricate-natal-presence'),presence);
    assert.equal(await metal.getAttribute('data-naming-affricate-natal-presence'),'visible');
    assert.deepEqual(await bounds(trace(fire,'Fire')),['mixed','1','1','0','0']);
    assert.deepEqual(await bounds(trace(metal,'Metal')),['generation','2','2','2','2']);
    assert.equal(await trace(fire,'Fire').getAttribute('data-naming-hypothesis-run'),'0-2');
    assert.match(await trace(fire,'Fire').innerText(),text[l]);assert.match(await trace(metal,'Metal').innerText(),text[l]);
    assert.equal(await result.locator('[data-naming-declared-symbol="tʃ"]').getAttribute('data-naming-declared-phase'),'');
    assert.ok(await panel.evaluate(e=>e.scrollWidth<=e.clientWidth+1));await assertLanguage(p,l,'naming.html');
   }
   await check(lang,'not-found');
   assert.equal(await panel.locator('[data-naming-conditional-natal-charts]').count(),0);
   const next={en:'ko',ko:'ja',ja:'en'}[lang];await p.locator('#site-locale').selectOption(next);await settled(p,next);await check(next,'not-found');
   await open(birthStep);await birth.locator('[name=time]').fill('');await birth.locator('button[type=submit]').click();await submit.click();
   await check(next,'unconfirmed');
   const natalCases=panel.locator('[data-naming-conditional-natal-charts]');
   assert.equal(await natalCases.getAttribute('data-naming-conditional-natal-charts'),'12');
   assert.equal(await natalCases.getAttribute('data-naming-conditional-natal-occurrences'),'1');
   await open(natalCases);
   assert.match(await natalCases.locator(':scope > summary').innerText(),{en:/Both phase hypotheses/u,ko:/같은 명식에서 화·금/u,ja:/同じ命式における火・金/u}[next]);
   const groups=natalCases.locator('[data-naming-conditional-natal-pattern]');
   assert.deepEqual(await groups.evaluateAll(es=>es.map(e=>[e.dataset.namingConditionalNatalPattern,e.dataset.cases])),[['not-found/visible','6'],['hidden-only/visible','3'],['visible/visible','3']]);
   const witness=groups.first().locator('[data-naming-joint-witness]');await open(witness);
   assert.equal(await witness.locator('[data-witness-position=hour]').count(),1);
   assert.equal(await witness.locator('[data-naming-joint-witness-phase=Fire] [data-naming-joint-witness-slot]').count(),0);
   assert.ok(await witness.locator('[data-naming-joint-witness-phase=Metal] [data-naming-joint-witness-slot]').count()>0);
   // Switch the locale only AFTER generating and expanding the unknown-hour result.
   // The exact cohorts and open witness must survive a language change without stale translated text.
   const chartHead={en:/Both phase hypotheses/u,ko:/같은 명식에서 화·금/u,ja:/同じ命式における火・金/u};
   const chartRow={en:/Fire: not found.*Metal: visible/u,ko:/화: 확인되지 않음.*금: 겉에 나타남/u,ja:/火：見つからない.*金：表に現れる/u};
   const hourLabel={en:/^Hour /u,ko:/^시주 /u,ja:/^時柱 /u};
   const verifyLocale=async l=>{
    assert.equal(await natalCases.getAttribute('lang'),l);
    assert.ok(await natalCases.evaluate(e=>e.open));assert.ok(await witness.evaluate(e=>e.open));
    assert.match(await natalCases.locator(':scope > summary').innerText(),chartHead[l]);
    assert.deepEqual(await groups.evaluateAll(es=>es.map(e=>[e.dataset.namingConditionalNatalPattern,e.dataset.cases])),[['not-found/visible','6'],['hidden-only/visible','3'],['visible/visible','3']]);
    assert.match(await groups.first().evaluate(e=>e.firstChild.textContent),chartRow[l]);
    assert.match(await witness.locator('[data-witness-position=hour]').innerText(),hourLabel[l]);
    assert.equal(await witness.locator('[data-naming-joint-witness-phase=Fire] [data-naming-joint-witness-slot]').count(),0);
    assert.ok(await witness.locator('[data-naming-joint-witness-phase=Metal] [data-naming-joint-witness-slot]').count()>0);
    await assertLanguage(p,l,'naming.html');
   };
   await verifyLocale(next);
   for(const l of [lang,({en:'ja',ko:'en',ja:'ko'})[lang],next]){
    await p.locator('#site-locale').selectOption(l);await settled(p,l);await verifyLocale(l);
   }
   assert.ok(await panel.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
   await family.locator('[data-naming-syllable="1"] select').selectOption('w');await submit.click();
   assert.equal(await panel.locator('[data-naming-hypothesis-flow]').count(),0);
   assert.equal(await panel.locator('[data-naming-affricate-pair="1-2"]').getAttribute('data-naming-affricate-pair-status'),'unconfirmed-neighbor');
   await form.locator('[name=given-name]').fill('Chase');await given.locator('[data-naming-syllable="1"] select').selectOption('tʃ');
   await family.locator('[name=family-name]').fill('Bell');await family.locator('[data-naming-syllable="1"] select').selectOption('b');await submit.click();
   const repeated=panel.locator('[data-naming-repeated-affricate-scope]');
   assert.match(await repeated.innerText(),{en:/same sound occurs at another position/u,ko:/같은 발음이 다른 위치에 반복/u,ja:/同じ発音が別の位置に現れる/u}[next]);
   assert.equal(await panel.locator('[data-naming-hypothesis-flow]').count(),4);
   assert.equal(await natalCases.getAttribute('data-naming-conditional-natal-charts'),'12');
   assert.equal(await natalCases.getAttribute('data-naming-conditional-natal-occurrences'),'0 1');

   await assertLanguage(p,next,'naming.html');
  }finally{await ctx.close();}
 }
 console.log('Naming links each fixed affricate phase to its own feasible spoken flow and natal evidence in all six contexts.');
 console.log('Naming compares both affricate hypotheses on the same whole natal chart and counts distinct candidates without selecting a phase in all six contexts.');
 console.log('Naming relocalizes expanded affricate chart cohorts and exact witness positions without changing counts in all six contexts.');




 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const c=await browser.newContext({viewport:{width,height:850}});
  try{
   await c.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await c.newPage();await p.goto(base+'/hidden-stems.html#naming-phase-positions');await settled(p,lang);
   await p.locator('#naming-phase-positions a').click();await settled(p,lang);
   const birth=p.locator('#naming-birth-form'),form=p.locator('#naming-form');
   await birth.locator('button[type=submit]').click();
   for(let i=0;i<4;i++)await form.evaluate(e=>{
    for(const d of e.querySelectorAll('details:not([open])'))if(d.getClientRects().length)d.open=true;
   });
   await form.locator('[name=given-name]').fill('Kasa');
   await form.locator('[name=given-sounds]').fill('k s');
   await form.locator('[name=given-meaning]').fill('hearth');
   await form.locator('[name=given-phase]').selectOption('Fire');
   await form.locator('button[type=submit]').click();
   const parent=p.locator('#naming-result [data-naming-part-sound-meaning]');
   await parent.evaluate(e=>{for(let x=e;x;x=x.parentElement)if(x.tagName==='DETAILS')x.open=true;});
   const part=parent.locator('[data-naming-whole-part-clock]');
   await part.locator(':scope > summary').click();
   assert.match(await part.locator(':scope > summary').innerText(),
    {en:/full pronunciation and meaning/u,ko:/발음 전체와 뜻/u,ja:/発音全体と意味/u}[lang]);
   const expected=[['visible','0'],['hidden-included','8'],['missing','4']];
   const tally=()=>part.locator('[data-naming-whole-part-state]').evaluateAll(es=>es.map(e=>[e.dataset.namingWholePartState,e.dataset.caseCount]));
   assert.deepEqual(await tally(),expected);
   const disclosure=part.locator('[data-naming-whole-part-state=hidden-included] details');
   await disclosure.locator(':scope > summary').click();
   assert.ok(await disclosure.locator('p').isVisible());
   const next={en:'ko',ko:'ja',ja:'en'}[lang];
   await p.locator('#site-locale').selectOption(next);await settled(p,next);
   assert.deepEqual(await tally(),expected);
   assert.equal(await disclosure.count(),1);
   assert.ok(await part.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
  }finally{await c.close();}
 }
 console.log('Naming whole-part sound and meaning: all six locale/width checks');

 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const c=await browser.newContext({viewport:{width,height:850}});
  try{
   await c.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await c.newPage();await p.goto(base+'/naming.html');await settled(p,lang);
   const birth=p.locator('#naming-birth-form'),form=p.locator('#naming-form');
   await birth.locator('[name=date]').fill('1990-01-18');
   await birth.locator('[name=time]').fill('');
   await birth.locator('button[type=submit]').click();
   for(let i=0;i<4;i++)await form.evaluate(e=>{
    for(const d of e.querySelectorAll('details:not([open])'))if(d.getClientRects().length)d.open=true;
   });
   await form.locator('[name=given-name]').fill('Tasa');
   await form.locator('[name=given-sounds]').fill('k t');
   await form.locator('[name=given-other]').fill('t s');
   await form.locator('[name=given-meaning]').fill('hearth');
   await form.locator('[name=given-phase]').selectOption('Fire');
   await form.locator('button[type=submit]').click();
   const parent=p.locator('#naming-result [data-naming-part-sound-meaning]');
   await parent.evaluate(e=>{for(let x=e;x;x=x.parentElement)if(x.tagName==='DETAILS')x.open=true;});
   const panel=parent.locator('[data-naming-whole-part-pronunciation-pairs]');
   await panel.locator(':scope > summary').click();
   const compare=panel.locator('[data-naming-whole-part-pair-part]');
   assert.equal(await compare.getAttribute('data-equal-totals'),'true');
   assert.deepEqual(await compare.locator('[data-naming-whole-part-pair]').evaluateAll(es=>Object.fromEntries(es.map(e=>[e.dataset.namingWholePartPair,e.dataset.caseCount]))),
    {'hidden-included/hidden-included':'8','visible/hidden-included':'2','hidden-included/visible':'2','visible/visible':'1'});
   assert.match(await compare.locator(':scope > p').innerText(),{en:/totals match/u,ko:/전체 개수는 같지만/u,ja:/合計は同じでも/u}[lang]);
   const witness=compare.locator('[data-naming-whole-part-pair="visible/hidden-included"] details');
   await witness.locator('summary').click();
   assert.ok(await witness.locator('p').isVisible());
   const metal=witness.locator('[data-naming-example-pronunciation="1"] [data-naming-example-phase="Metal"]');
   const metalCopy={en:/Metal: in hidden stems only/u,ko:/금: 지장간에만 있음/u,ja:/金：蔵干のみにある/u};
   assert.equal(await metal.getAttribute('data-naming-example-status'),'hidden-only');
   assert.match(await metal.innerText(),metalCopy[lang]);
   assert.equal(await witness.locator('[data-naming-example-pronunciation="0"] [data-naming-example-phase="Metal"]').count(),0);
   const next={en:'ko',ko:'ja',ja:'en'}[lang];
   await p.locator('#site-locale').selectOption(next);await settled(p,next);
   assert.match(await compare.locator(':scope > p').innerText(),{en:/totals match/u,ko:/전체 개수는 같지만/u,ja:/合計は同じでも/u}[next]);
   assert.match(await metal.innerText(),metalCopy[next]);
   assert.ok(await panel.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
  }finally{await c.close();}
 }
 console.log('Naming two sound-and-meaning paths on the same chart: all six locale/width checks');

 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const c=await browser.newContext({viewport:{width,height:850}});
  try{
   await c.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await c.newPage();await p.goto(base+'/naming.html');await settled(p,lang);
   const birth=p.locator('#naming-birth-form'),form=p.locator('#naming-form');
   await birth.locator('[name=date]').fill('1990-01-18');
   await birth.locator('[name=time]').fill('');
   await birth.locator('.chart-settings-open').click();
   await p.locator('#naming-settings [name=dayRule]').selectOption('midnight');
   await p.locator('#naming-settings .chart-settings-apply').click();
   await birth.locator('button[type=submit]').click();
   for(let i=0;i<4;i++)await form.evaluate(e=>{
    for(const d of e.querySelectorAll('details:not([open])'))if(d.getClientRects().length)d.open=true;
   });
   for(const [name,value] of [
    ['given-name','Kaya'],['given-sounds','k'],['given-other','m'],['given-meaning','hearth'],
    ['family-name','Mason'],['family-sounds','m'],['family-other','s'],['family-meaning','warmth'],
   ])await form.locator('[name='+name+']').fill(value);
   for(const name of ['given-phase','family-phase'])await form.locator('[name='+name+']').selectOption('Fire');
   await form.locator('button[type=submit]').click();
   const parent=p.locator('#naming-result [data-naming-part-sound-meaning]');
   await parent.evaluate(e=>{for(let x=e;x;x=x.parentElement)if(x.tagName==='DETAILS')x.open=true;});
   const panel=parent.locator('[data-naming-whole-name-pronunciation-pairs]');
   await panel.locator(':scope > summary').click();
   assert.equal(await panel.getAttribute('data-equal-totals'),'true');
   assert.equal(await panel.getAttribute('data-case-total'),'12');
   const groups=()=>panel.locator('[data-naming-whole-name-pair]').evaluateAll(rows=>rows.map(row=>[row.dataset.namingWholeNamePair,row.dataset.caseCount]));
   const expected=[['hidden-included/hidden-included','8'],['visible/hidden-included','2'],['hidden-included/visible','2']];
   assert.deepEqual(await groups(),expected);
   const sample=panel.locator('[data-naming-whole-name-pair="visible/hidden-included"] details');
   await sample.locator(':scope > summary').click();
   assert.equal(await sample.getAttribute('data-whole-name-example-hour'),'Gap In');
   const metal=sample.locator('[data-whole-name-pronunciation="1"] [data-whole-name-phase="Metal"]');
   assert.equal(await metal.getAttribute('data-status'),'hidden-only');
   assert.equal(await sample.locator('[data-whole-name-pronunciation="0"] [data-whole-name-phase="Metal"]').count(),0);
   const local={en:/Metal: in hidden stems only/u,ko:/금: 지장간에만 있음/u,ja:/金：蔵干のみにある/u};
   assert.match(await metal.innerText(),local[lang]);
   const next={en:'ko',ko:'ja',ja:'en'}[lang];
   await p.locator('#site-locale').selectOption(next);await settled(p,next);
   assert.equal(await sample.evaluate(e=>e.open),true);
   assert.deepEqual(await groups(),expected);
   assert.match(await metal.innerText(),local[next]);
   assert.ok(await panel.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
   assert.equal(await panel.locator('[data-naming-whole-name-hidden-patterns]').count(),0);
   await form.locator('[name=given-other]').fill('k');
   await form.locator('button[type=submit]').click();
   await parent.evaluate(e=>{for(let x=e;x;x=x.parentElement)if(x.tagName==='DETAILS')x.open=true;});
   if(!await panel.evaluate(e=>e.open))await panel.locator(':scope > summary').click();
   const hidden=panel.locator('[data-naming-whole-name-pair="hidden-included/hidden-included"] [data-naming-whole-name-hidden-patterns]');
   await hidden.locator(':scope > summary').click();
   assert.deepEqual(await hidden.locator('[data-naming-hidden-pattern]').evaluateAll(rows=>rows.map(row=>[row.dataset.namingHiddenPattern,row.dataset.caseCount])),
    [['Wood/Wood+Metal','8'],['Wood/Wood','2']]);
   const labels={en:/Wood, Metal/u,ko:/목, 금/u,ja:/木・金/u};
   const multiple=hidden.locator('[data-naming-hidden-pattern="Wood/Wood+Metal"]');
   assert.match(await multiple.innerText(),labels[next]);
   await p.locator('#site-locale').selectOption(lang);await settled(p,lang);
   assert.equal(await hidden.evaluate(e=>e.open),true);
   assert.match(await multiple.innerText(),labels[lang]);
   assert.ok(await panel.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
   await assertLanguage(p,lang,'naming.html');
  }finally{await c.close();}
 }
 console.log('Naming checks both complete pronunciations and splits different hidden-only phase patterns in six locale and width contexts.');

 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const c=await browser.newContext({viewport:{width,height:850}});
  try{
   await c.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await c.newPage();await p.goto(base+'/naming.html');await settled(p,lang);
   const birth=p.locator('#naming-birth-form'),form=p.locator('#naming-form');
   await birth.locator('[name=date]').fill('1973-02-03');
   await birth.locator('[name=time]').fill('');
   await birth.locator('.chart-settings-open').click();
   await p.locator('#naming-settings [name=dayRule]').selectOption('late-rat');
   await p.locator('#naming-settings .chart-settings-apply').click();
   await birth.locator('button[type=submit]').click();
   for(let i=0;i<4;i++)await form.evaluate(e=>{
    for(const d of e.querySelectorAll('details:not([open])'))if(d.getClientRects().length)d.open=true;
   });
   for(const [name,value] of [
    ['given-name','Kaya'],['given-sounds','k'],['given-other','k'],['given-meaning','hearth'],
    ['family-name','Mason'],['family-sounds','k'],['family-other','n'],['family-meaning','warmth'],
   ])await form.locator('[name='+name+']').fill(value);
   for(const name of ['given-phase','family-phase'])await form.locator('[name='+name+']').selectOption('Wood');
   await form.locator('button[type=submit]').click();
   const parent=p.locator('#naming-result [data-naming-part-sound-meaning]');
   await parent.evaluate(e=>{for(let x=e;x;x=x.parentElement)if(x.tagName==='DETAILS')x.open=true;});
   const panel=parent.locator('[data-naming-whole-name-pronunciation-pairs]');
   await panel.locator(':scope > summary').click();
   assert.equal(await panel.getAttribute('data-case-total'),'13');
   const summary=panel.locator('[data-naming-hidden-contrast-same-summaries]');
   const copy={en:/Every chart gives both pronunciations the same summary/u,ko:/모든 명식 후보에서 두 발음의 요약은 같습니다/u,ja:/どの命式候補でも二つの発音の判定は同じ/u};
   assert.match(await summary.innerText(),copy[lang]);
   const groups=panel.locator('[data-naming-whole-name-hidden-patterns]');
   await groups.locator(':scope > summary').click();
   const pattern=()=>groups.locator('[data-naming-hidden-pattern]').evaluateAll(rs=>rs.map(r=>[r.dataset.namingHiddenPattern,r.dataset.caseCount]));
   assert.deepEqual(await pattern(),[['Wood/Wood','3'],['Wood/Wood+Fire','1']]);
   const next={en:'ko',ko:'ja',ja:'en'}[lang];
   await p.locator('#site-locale').selectOption(next);await settled(p,next);
   assert.match(await summary.innerText(),copy[next]);
   assert.equal(await groups.evaluate(e=>e.open),true);
   assert.deepEqual(await pattern(),[['Wood/Wood','3'],['Wood/Wood+Fire','1']]);
   assert.ok(await panel.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
   await assertLanguage(p,next,'naming.html');
  }finally{await c.close();}
 }
 console.log('Naming keeps different hidden-only evidence when every chart has the same broad summary in six contexts.');

 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const c=await browser.newContext({viewport:{width,height:850}});
  try{
   await c.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await c.newPage();await p.goto(base+'/naming.html');await settled(p,lang);
   const birth=p.locator('#naming-birth-form'),form=p.locator('#naming-form');
   await birth.locator('[name=date]').fill('1991-04-27');
   await birth.locator('[name=time]').fill('');
   await birth.locator('.chart-settings-open').click();
   await p.locator('#naming-settings [name=dayRule]').selectOption('late-rat');
   await p.locator('#naming-settings .chart-settings-apply').click();
   await birth.locator('button[type=submit]').click();
   for(let i=0;i<4;i++)await form.evaluate(e=>{
    for(const d of e.querySelectorAll('details:not([open])'))if(d.getClientRects().length)d.open=true;
   });
   for(const [name,value] of [
    ['given-name','Kaya'],['given-sounds','k'],['given-other','k'],['given-meaning','hearth'],
    ['family-name','Mason'],['family-sounds','k'],['family-other','n'],['family-meaning','warmth'],
   ])await form.locator('[name='+name+']').fill(value);
   for(const name of ['given-phase','family-phase'])await form.locator('[name='+name+']').selectOption('Wood');
   await form.locator('button[type=submit]').click();
   const parent=p.locator('#naming-result [data-naming-part-sound-meaning]');
   await parent.evaluate(e=>{for(let x=e;x;x=x.parentElement)if(x.tagName==='DETAILS')x.open=true;});
   const panel=parent.locator('[data-naming-whole-name-pronunciation-pairs]');
   await panel.locator(':scope > summary').click();
   assert.equal(await panel.getAttribute('data-case-total'),'13');
   const summary=panel.locator('[data-naming-hidden-contrast-same-summaries]');
   const copy={en:/Every chart gives both pronunciations the same summary/u,ko:/모든 명식 후보에서 두 발음의 요약은 같습니다/u,ja:/どの命式候補でも二つの発音の判定は同じ/u};
   assert.match(await summary.innerText(),copy[lang]);
   const groups=panel.locator('[data-naming-whole-name-hidden-patterns]');
   await groups.locator(':scope > summary').click();
   const pattern=()=>groups.locator('[data-naming-hidden-pattern]').evaluateAll(rs=>rs.map(r=>[r.dataset.namingHiddenPattern,r.dataset.caseCount]));
   assert.deepEqual(await pattern(),[['Wood/Wood+Fire','1']]);
   const titles={en:'Compare phases found only in hidden stems',ko:'지장간에만 있는 오행 비교',ja:'蔵干だけに現れる五行を比較'};
   assert.equal(await groups.locator(':scope > summary').innerText(),titles[lang]);
   assert.equal(await panel.locator('[data-whole-name-example-hour="Im Ja"]').count(),1);
   const next={en:'ko',ko:'ja',ja:'en'}[lang];
   await p.locator('#site-locale').selectOption(next);await settled(p,next);
   assert.match(await summary.innerText(),copy[next]);
   assert.equal(await groups.evaluate(e=>e.open),true);
   assert.deepEqual(await pattern(),[['Wood/Wood+Fire','1']]);
   assert.equal(await groups.locator(':scope > summary').innerText(),titles[next]);
   assert.ok(await panel.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
   await form.locator('[name=family-sounds]').fill('n');
   await form.locator('[name=family-other]').fill('k');
   await form.locator('button[type=submit]').click();
   await parent.evaluate(e=>{for(let x=e;x;x=x.parentElement)if(x.tagName==='DETAILS')x.open=true;});
   if(!await panel.evaluate(e=>e.open))await panel.locator(':scope > summary').click();
   if(!await groups.evaluate(e=>e.open))await groups.locator(':scope > summary').click();
   assert.deepEqual(await pattern(),[['Wood+Fire/Wood','1']]);
   assert.equal(await groups.locator(':scope > summary').innerText(),titles[next]);
   await assertLanguage(p,next,'naming.html');
   {
   await p.goto(base+'/naming.html');await settled(p,lang);
   const birth=p.locator('#naming-birth-form'),form=p.locator('#naming-form');
   await birth.locator('[name=date]').fill('1990-01-04');
   await birth.locator('[name=time]').fill('10:10');
   await birth.locator('.chart-settings-open').click();
   await p.locator('#naming-settings [name=dayRule]').selectOption('midnight');
   await p.locator('#naming-settings .chart-settings-apply').click();
   await birth.locator('button[type=submit]').click();
   for(let i=0;i<4;i++)await form.evaluate(e=>{
    for(const d of e.querySelectorAll('details:not([open])'))if(d.getClientRects().length)d.open=true;
   });
   for(const [name,value] of [['given-name','Sora'],['given-sounds','k s'],['given-other','s k']])
    await form.locator('[name='+name+']').fill(value);
   await form.locator('button[type=submit]').click();
   const panel=p.locator('#naming-result [data-naming-sound-position-contrast]');
   const open=async d=>{if(!await d.evaluate(e=>e.open))await d.locator(':scope > summary').click();};
   await open(panel);
   assert.equal(await panel.getAttribute('data-naming-position-scope'),'resolved');
   assert.equal(await panel.getAttribute('data-case-count'),null);
   assert.equal(await panel.locator('[data-naming-position-cases]').count(),0);
   const words={en:/Chart used for both pronunciations/u,ko:/두 발음을 비교한 명식/u,ja:/二つの発音を比較した命式/u};
   assert.match(await panel.innerText(),words[lang]);
   const states=slot=>panel.locator('[data-changed-sound-slot="'+slot+'"] [data-sound-position-option]').evaluateAll(es=>
    es.map(e=>[e.dataset.soundPositionOption,e.dataset.phase,e.dataset.presence]));
   assert.deepEqual(await states('1:1'),[['first','Wood','not-found'],['alternate','Metal','hidden-only']]);
   assert.deepEqual(await states('1:2'),[['first','Metal','hidden-only'],['alternate','Wood','not-found']]);
   const witness=panel.locator('[data-naming-joint-witness]');await open(witness);
   assert.equal(await witness.locator('[data-naming-joint-witness-phase=Wood] [data-naming-joint-witness-slot]').count(),0);
   assert.equal(await witness.locator('[data-naming-joint-witness-phase=Metal] [data-naming-joint-witness-slot=hidden]').count(),3);
   assert.match(await witness.locator('[data-witness-position=hour]').innerText(),{en:/Gi Sa/u,ko:/기사/u,ja:/己巳/u}[lang]);
   const next={en:'ko',ko:'ja',ja:'en'}[lang];await p.locator('#site-locale').selectOption(next);await settled(p,next);
   assert.match(await panel.innerText(),words[next]);
   assert.equal(await witness.evaluate(e=>e.open),true);
   assert.match(await witness.locator('[data-witness-position=hour]').innerText(),{en:/Gi Sa/u,ko:/기사/u,ja:/己巳/u}[next]);
   assert.ok(await panel.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
   await form.locator('[name=given-sounds]').fill('s k');await form.locator('[name=given-other]').fill('k s');
   await form.locator('button[type=submit]').click();await open(panel);
   assert.deepEqual(await states('1:1'),[['first','Metal','hidden-only'],['alternate','Wood','not-found']]);
   const counts=panel.locator('[data-naming-sound-phase-counts]');
   const labels={en:['Wood','Metal'],ko:['목','금'],ja:['木','金']};
   const titles={en:'How the sound phases differ by syllable',ko:'음절별 발음오행 비교',ja:'音節ごとの五行を比べる'};
   const expected=(l,a,b)=>new RegExp(labels[l][0]+' '+a+' → '+b+'.*'+labels[l][1]+' '+b+' → '+a,'u');
   const submit=async(first,other)=>{
    await form.locator('[name=given-sounds]').fill(first);
    await form.locator('[name=given-other]').fill(other);
    await form.locator('button[type=submit]').click();await open(panel);
   };
   assert.equal(await counts.count(),0);
   await submit('k k s','k s s');
   assert.equal(await panel.locator(':scope > summary').innerText(),titles[next]);
   assert.match(await counts.innerText(),expected(next,2,1));
   assert.deepEqual(await panel.locator('[data-changed-sound-slot]').evaluateAll(es=>es.map(e=>e.dataset.changedSoundSlot)),['1:2']);
   assert.deepEqual(await states('1:2'),[['first','Wood','not-found'],['alternate','Metal','hidden-only']]);
   await p.locator('#site-locale').selectOption(lang);await settled(p,lang);
   assert.equal(await panel.evaluate(e=>e.open),true);
   assert.equal(await panel.locator(':scope > summary').innerText(),titles[lang]);
   assert.match(await counts.innerText(),expected(lang,2,1));
   await submit('k s s','k k s');assert.match(await counts.innerText(),expected(lang,1,2));
   await submit('k k s','s k k');assert.equal(await counts.count(),0);
   assert.deepEqual(await panel.locator('[data-changed-sound-slot]').evaluateAll(es=>es.map(e=>e.dataset.changedSoundSlot)),['1:1','1:3']);
   }
  }finally{await c.close();}
 }
 console.log('Naming preserves the singleton contrast, reversal and language switching in all six contexts.');
 console.log('Naming explains the changed syllable evidence on one resolved chart in all six contexts.');
 console.log('Naming distinguishes changed phase counts from changed order in all six contexts.');

 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const ctx=await browser.newContext({viewport:{width,height:900}});
  try{
   await ctx.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await ctx.newPage();p.setDefaultTimeout(12000);await p.goto(base+'/naming.html');await settled(p,lang);
   const birth=p.locator('#naming-birth-form'),form=p.locator('#naming-form');
   await birth.locator('[name=date]').fill('1986-07-01');
   assert.equal(await birth.locator('[name=time]').inputValue(),'');
   await birth.locator('.chart-settings-open').click();
   await p.locator('#naming-settings [name=dayRule]').selectOption('midnight');
   await p.locator('#naming-settings .chart-settings-apply').click();
   if(await p.locator('#naming-birth-step').evaluate(el=>el.open))await birth.locator('button[type=submit]').click();
   await birth.locator('button[type=submit]').waitFor({state:'hidden'});
   for(let i=0;i<4;i++)await form.evaluate(e=>{
    for(const d of e.querySelectorAll('details:not([open])'))if(d.getClientRects().length)d.open=true;
   });
   for(const [key,value] of Object.entries({'given-name':'Cai','given-sounds':'k','given-other':'k','given-meaning':'growth',
    'family-name':'Sena','family-sounds':'s','family-other':'h','family-meaning':'sprout'}))
    await form.locator('[name='+key+']').fill(value);
   await form.locator('[name=given-phase]').selectOption('Wood');
   await form.locator('[name=family-phase]').selectOption('Wood');
   await form.locator('button[type=submit]').click();
   const panel=p.locator('#naming-result [data-naming-whole-name-pronunciation-pairs]');
   const section=panel.locator('[data-naming-whole-name-missing-patterns]');
   const sample=section.locator('[data-naming-missing-pattern="Metal/Water"]');
   await sample.waitFor({state:'attached'});
   assert.equal(await panel.getAttribute('data-case-total'),'12');
   assert.equal(await sample.getAttribute('data-case-count'),'2');
   assert.equal(await panel.locator('[data-naming-whole-name-pair="missing/missing"]').getAttribute('data-case-count'),'2');
   const check=async l=>{
    await section.evaluate(e=>{for(let x=e;x;x=x.parentElement)if(x.tagName==='DETAILS')x.open=true;});
    assert.match(await section.locator(':scope > summary').innerText(),{
     en:/Which phases are missing/u,ko:/같은 명식에서 빠진 오행/u,ja:/同じ命式で見つからない五行/u,
    }[l]);
    const text=await sample.innerText();
    assert.match(text,{en:/Metal.*Water/su,ko:/금.*수/su,ja:/金.*水/su}[l]);
    assert.ok(await section.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
   };
   await check(lang);
   const next={en:'ko',ko:'ja',ja:'en'}[lang];await p.locator('#site-locale').selectOption(next);await settled(p,next);
   await check(next);
  }finally{await ctx.close();}
 }
 console.log('Naming separates different missing phases on the same intact chart in all six contexts.');



 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const ctx=await browser.newContext({viewport:{width,height:900}});
  try{
   await ctx.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await ctx.newPage();p.setDefaultTimeout(12000);await p.goto(base+'/naming.html');await settled(p,lang);
   const birth=p.locator('#naming-birth-form'),step=p.locator('#naming-birth-step'),form=p.locator('#naming-form');
   await birth.locator('[name=date]').fill('1990-01-18');
   assert.equal(await birth.locator('[name=time]').inputValue(),'');
   const useBoundary=async value=>{
    if(!await birth.locator('.chart-settings-open').isVisible())await step.locator(':scope > summary').click();
    await birth.locator('.chart-settings-open').click();
    await p.locator('#naming-settings [name=dayRule]').selectOption(value);
    await p.locator('#naming-settings .chart-settings-apply').click();
    if(await step.evaluate(el=>el.open))await birth.locator('button[type=submit]').click();
   };
   await useBoundary('midnight');
   await birth.locator('button[type=submit]').waitFor({state:'hidden'});
   for(let i=0;i<4;i++)await form.evaluate(e=>{
    for(const d of e.querySelectorAll('details:not([open])'))if(d.getClientRects().length)d.open=true;
   });
   for(const [key,value] of Object.entries({'given-name':'Cai','given-sounds':'k','given-other':'n','given-meaning':'warmth',
    'family-name':'Moss','family-sounds':'m','family-other':'n','family-meaning':'clarity'}))
    await form.locator('[name='+key+']').fill(value);
   await form.locator('[name=given-phase]').selectOption('Fire');
   await form.locator('[name=family-phase]').selectOption('Metal');
   const panel=p.locator('#naming-result [data-naming-whole-name-pronunciation-pairs]');
   async function read(){
    await form.locator('button[type=submit]').click();await panel.waitFor({state:'attached'});
    await panel.evaluate(e=>{for(let x=e;x;x=x.parentElement)if(x.tagName==='DETAILS')x.open=true;});
   }
   const note=panel.locator('[data-naming-whole-name-part-visibility=split-versus-joint]');
   await read();
   assert.equal(await panel.locator('[data-naming-whole-name-pair="hidden-included/visible"]').getAttribute('data-case-count'),'2');
   assert.deepEqual(await note.evaluate(e=>[e.dataset.splitSide,e.dataset.jointSide,e.dataset.jointVisible,e.dataset.totalCases]),['0','1','2','12']);
   const native={
    en:/For the first pronunciation.*none of the charts shows all parts together.*For the other pronunciation.*2 of 12.*does not rank/us,
    ko:/첫 번째 발음에서는.*이름 전체의 오행이 한 명식에 모두 드러나는 후보는 없습니다.*다른 발음에서는 12가지 중 2가지.*우열을 뜻하지는 않습니다/us,
    ja:/最初の発音では.*一つの命式にそろう候補はありません.*別の発音では12件中2件.*発音の優劣を示すものではありません/us,
   };
   assert.match(await note.innerText(),native[lang]);
   const next={en:'ko',ko:'ja',ja:'en'}[lang];
   await p.locator('#site-locale').selectOption(next);await settled(p,next);
   assert.match(await note.innerText(),native[next]);
   assert.ok(await note.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
   await useBoundary('late-rat');await read();
   assert.equal(await note.count(),0);
   assert.equal(await panel.getAttribute('data-case-total'),'13');
   assert.equal(await birth.locator('[name=time]').inputValue(),'');
  }finally{await ctx.close();}
 }
 console.log("Naming distinguishes separate part witnesses and whole-name visibility across two pronunciations in six locale and width contexts.");



 // A complete pronunciation can contribute one phase; the chosen meaning
 // and the contrasting pronunciation must still be on the same chart.
 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const c=await browser.newContext({viewport:{width,height:850}});
  try{
   await c.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await c.newPage();await p.goto(base+'/naming.html');await settled(p,lang);
   const birth=p.locator('#naming-birth-form'),form=p.locator('#naming-form');
   await birth.locator('[name=date]').fill('1990-01-18');
   assert.equal(await birth.locator('[name=time]').inputValue(),'');
   await birth.locator('button[type=submit]').click();
   for(let i=0;i<4;i++)await form.evaluate(e=>{
    for(const d of e.querySelectorAll('details:not([open])'))if(d.getClientRects().length)d.open=true;
   });
   await form.locator('[name=given-name]').fill('Cai');
   await form.locator('[name=given-sounds]').fill('k');
   await form.locator('[name=given-other]').fill('s');
   await form.locator('[name=given-meaning]').fill('hearth');
   await form.locator('[name=given-phase]').selectOption('Fire');
   await form.locator('button[type=submit]').click();
   const parent=p.locator('#naming-result [data-naming-part-sound-meaning]');
   await parent.evaluate(e=>{for(let x=e;x;x=x.parentElement)if(x.tagName==='DETAILS')x.open=true;});
   const panel=parent.locator('[data-naming-whole-part-pronunciation-pairs]');
   await panel.locator(':scope > summary').click();
   const part=panel.locator('[data-naming-whole-part-pair-part][data-equal-totals=true]');
   const variants=part.locator('[data-naming-whole-part-pair]');
   assert.deepEqual(await variants.evaluateAll(es=>Object.fromEntries(es.map(e=>[e.dataset.namingWholePartPair,e.dataset.caseCount]))),
    {'hidden-included/hidden-included':'8','visible/hidden-included':'2','hidden-included/visible':'2','visible/visible':'1'});
   const witness=variants.filter({has:p.locator('[data-naming-example-pronunciation="1"] [data-naming-example-phase=Metal][data-naming-example-status=hidden-only]')}).filter({
    has:p.locator('[data-naming-example-pronunciation="0"] [data-naming-example-phase=Wood][data-naming-example-status=visible]'),
   }).first();
   await witness.locator('details > summary').click();
   const marker=witness.locator('[data-naming-example-pronunciation="1"] [data-naming-example-phase=Metal]');
   const copy={en:/Metal: in hidden stems only/u,ko:/금: 지장간에만 있음/u,ja:/金：蔵干のみにある/u};
   assert.match(await marker.innerText(),copy[lang]);
   const next={en:'ko',ko:'ja',ja:'en'}[lang];
   await p.locator('#site-locale').selectOption(next);await settled(p,next);
   assert.match(await marker.innerText(),copy[next]);
   assert.ok(await panel.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
  }finally{await c.close();}
 }
 console.log('Naming compares single-phase pronunciations with the same meaning in all six locale and width contexts.');

 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const c=await browser.newContext({viewport:{width,height:850}});
  try{
   await c.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await c.newPage();p.setDefaultTimeout(10000);await p.goto(base+'/naming.html');await settled(p,lang);
   const birth=p.locator('#naming-birth-form'),step=p.locator('#naming-birth-step'),form=p.locator('#naming-form');
   await birth.locator('[name=date]').fill('1990-01-18');
   assert.equal(await birth.locator('[name=time]').inputValue(),'');
   const useBoundary=async value=>{
    if(!await birth.locator('.chart-settings-open').isVisible())await step.locator(':scope > summary').click();
    await birth.locator('.chart-settings-open').click();
    await p.locator('#naming-settings [name=dayRule]').selectOption(value);
    await p.locator('#naming-settings .chart-settings-apply').click();
    if(await step.evaluate(el=>el.open))await birth.locator('button[type=submit]').click();
   };
   await useBoundary('midnight');
   await birth.locator('button[type=submit]').waitFor({state:'hidden'});
   for(let i=0;i<4;i++)await form.evaluate(e=>{
    for(const d of e.querySelectorAll('details:not([open])'))if(d.getClientRects().length)d.open=true;
   });
   for(const [key,value] of Object.entries({'given-name':'Cai','given-sounds':'k','given-meaning':'warmth',
    'family-name':'Moss','family-sounds':'m','family-meaning':'clarity'}))
    await form.locator('[name='+key+']').fill(value);
   await form.locator('[name=given-phase]').selectOption('Fire');
   await form.locator('[name=family-phase]').selectOption('Metal');
   await form.locator('button[type=submit]').click();
   const parent=p.locator('#naming-result [data-naming-part-sound-meaning]');
   await parent.waitFor({state:'attached'});
   await parent.evaluate(e=>{for(let x=e;x;x=x.parentElement)if(x.tagName==='DETAILS')x.open=true;});
   const note=parent.locator('[data-naming-across-parts-clock]');
   assert.equal(await note.count(),1);
   assert.deepEqual(await note.evaluate(e=>[e.dataset.caseTotal,e.dataset.caseWithHidden,e.dataset.caseMissing]),['12','12','0']);
   const copy={en:/No single chart shows all the phases.*12 of 12/u,ko:/한 명식에 모두 드러나는 경우는 없습니다.*12가지 후보 중 12가지/u,ja:/一つの命式ですべて表に現れる候補はありません。.*12件中12件/u};
   assert.match(await note.innerText(),copy[lang]);
   const next={en:'ko',ko:'ja',ja:'en'}[lang];
   await p.locator('#site-locale').selectOption(next);await settled(p,next);
   assert.ok(await note.isVisible());
   assert.equal(await note.getAttribute('lang'),next);
   assert.match(await note.innerText(),copy[next]);
   assert.ok(await note.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
   await useBoundary('late-rat');
   await form.locator('button[type=submit]').click();
   await parent.waitFor({state:'attached'});
   assert.equal(await note.count(),0,'Changing only the day boundary allows one jointly visible candidate');
   assert.equal(await birth.locator('[name=time]').inputValue(),'');
  }finally{await c.close();}
 }
 console.log('Naming distinguishes separately visible parts from the whole name in six locale and width contexts.');

 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const ctx=await browser.newContext({viewport:{width,height:900}});
  try{
   await ctx.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await ctx.newPage();p.setDefaultTimeout(12000);await p.goto(base+'/naming.html');await settled(p,lang);
   const birth=p.locator('#naming-birth-form'),step=p.locator('#naming-birth-step'),form=p.locator('#naming-form');
   await birth.locator('[name=date]').fill('1990-01-04');
   assert.equal(await birth.locator('[name=time]').inputValue(),'');
   const useBoundary=async value=>{
    if(!await birth.locator('.chart-settings-open').isVisible())await step.locator(':scope > summary').click();
    await birth.locator('.chart-settings-open').click();
    await p.locator('#naming-settings [name=dayRule]').selectOption(value);
    await p.locator('#naming-settings .chart-settings-apply').click();
    if(await step.evaluate(el=>el.open))await birth.locator('button[type=submit]').click();
   };
   await useBoundary('midnight');
   await birth.locator('button[type=submit]').waitFor({state:'hidden'});
   for(let i=0;i<4;i++)await form.evaluate(e=>{
    for(const d of e.querySelectorAll('details:not([open])'))if(d.getClientRects().length)d.open=true;
   });
   for(const [key,value] of Object.entries({'given-name':'Kaya','given-sounds':'k','given-meaning':'silver'}))
    await form.locator('[name='+key+']').fill(value);
   await form.locator('[name=given-phase]').selectOption('Metal');
   const panel=p.locator('#naming-result [data-naming-part-clock-contrast]');
   const part=panel.locator('[data-naming-part-clock-track=primary][data-naming-part-clock-part="0"]');
   async function read(){
    await form.locator('button[type=submit]').click();
    await part.waitFor({state:'attached'});
    await panel.evaluate(e=>{for(let x=e;x;x=x.parentElement)if(x.tagName==='DETAILS')x.open=true;});
   }
   const total=part.locator('[data-naming-part-clock-total]');
   const primary=part.locator('[data-naming-part-clock-pair="visible:hidden-only"] [data-naming-part-clock-count]');
   const counts=()=>part.locator('[data-naming-part-clock-pair]').evaluateAll(rows=>Object.fromEntries(rows.map(e=>[e.dataset.namingPartClockPair,e.querySelector('[data-naming-part-clock-count]')?.dataset.namingPartClockCount])));
   await read();
   assert.equal(await total.getAttribute('data-naming-part-clock-total'),'12');
   const expected={'visible:hidden-only':'6','hidden-only:hidden-only':'1','not-found:hidden-only':'1','not-found:visible':'3','hidden-only:visible':'1'};
   assert.deepEqual(await counts(),expected);
   const native={en:/6 charts/u,ko:/6가지/u,ja:/6件/u};
   assert.match(await primary.innerText(),native[lang]);
   const next={en:'ko',ko:'ja',ja:'en'}[lang];
   await p.locator('#site-locale').selectOption(next);await settled(p,next);
   assert.match(await primary.innerText(),native[next]);
   assert.ok(await primary.evaluate(e=>e.parentElement.scrollWidth<=e.parentElement.clientWidth+1));
   await useBoundary('late-rat');await read();
   assert.deepEqual(await counts(),{...expected,'not-found:visible':'4'});
   assert.equal(await total.getAttribute('data-naming-part-clock-total'),'13');
   assert.equal(await birth.locator('[name=time]').inputValue(),'');
  }finally{await ctx.close();}
 }
 console.log("Naming counts distinct charts per sound and meaning pattern and tracks the day boundary in six locale and width contexts.");







 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const ctx=await browser.newContext({viewport:{width,height:850}});
  try{
   await ctx.addInitScript(locale=>localStorage.setItem('jeong.site.locale',locale),lang);
   const p=await ctx.newPage();await p.goto(base+'/naming.html');await settled(p,lang);
   const form=p.locator('#naming-form'),result=p.locator('#naming-result'),birth=p.locator('#naming-birth-form');
   await birth.locator('[name=date]').fill('1988-07-01');await birth.locator('button[type=submit]').click();
   const expandDetails=async root=>{
    for(let i=0;i<4;i++)await root.evaluate(e=>{
     for(const d of e.querySelectorAll('details:not([open])'))if(d.getClientRects().length)d.open=true;
    });
   };
   await expandDetails(form);
   await form.locator('[name=given-name]').fill('Mina');
   await form.locator('[name=given-sounds]').fill('m n ?');
   await form.locator('[name=given-other]').fill('s g');
   await form.locator('[name=given-meaning]').fill('芽');
   await form.locator('[name=given-phase]').selectOption('Wood');
   await form.locator('button[type=submit]').click();await expandDetails(result);
   assert.match(await result.locator('[data-naming-within-pronunciations]').innerText(),{
    en:/different syllable counts/u,ko:/음절 수가 3개와 2개로 달라/u,ja:/音節数が3と2で異なる/u,
   }[lang]);
   assert.match(await result.locator('[data-naming-chart-evidence=primary]').innerText(),{
    en:/Earth/u,ko:/토/u,ja:/土/u,
   }[lang]);
   await result.locator('[data-keep-naming-comparison]').click();
   await form.locator('[name=given-name]').fill('Sora');
   await form.locator('[name=given-sounds]').fill('g t');
   await form.locator('button[type=submit]').click();
   await result.locator('[data-keep-naming-comparison]').click();
   const held=p.locator('#naming-held-comparisons');
   await expandDetails(held);
   assert.equal(await held.locator('[data-naming-held-name]').count(),2);
   assert.match(await held.locator('[data-naming-contrast-channel=sounds] h4').innerText(),{
    en:/Mapped sound phases/u,ko:/소리에서 확인한 오행/u,ja:/音から確認した五行/u,
   }[lang]);
   const channel=held.locator('[data-naming-contrast-channel=sounds]');
   const uncertain=channel.locator('[data-naming-only-recorded-option="2"][data-naming-unresolved-alternatives="1"]');
   assert.match(await uncertain.innerText(),{en:/Sora.*confirmed.*Mina/su,ko:/Sora.*확인.*Mina.*알 수 없습니다/su,ja:/Sora.*確認.*Mina.*分かりません/su}[lang]);
   assert.equal(await channel.locator('[data-naming-only-recorded-option="1"]').getAttribute('data-naming-unresolved-alternatives'),null);
   assert.match(await held.locator('[data-naming-kept-inputs]').first().innerText(),{
    en:/Mina, syllable 1/u,ko:/Mina의 1번째 음절/u,ja:/Minaの第1音節/u,
   }[lang]);
   if(lang!=='en')assert.doesNotMatch(await result.innerText(),/different syllable counts|At least one phase is unresolved|Sound unrecorded|outside profile|One checked sound phase|No hidden stem in the Month roster/u);
   // A fresh chart clears kept comparisons. Reuse the open form on that same chart.
   await p.locator('#naming-birth-step > summary').click();
   await birth.locator('[name=date]').fill('1988-07-02');
   await birth.locator('button[type=submit]').click();
   for(const [given,family,givenSound,familySound] of [['Cole','Park','k','p'],['Max','King','m','k'],['Tom','King','t ?','k']]){
    await expandDetails(form);
    await form.locator('[name=given-name]').fill(given);
    await form.locator('[name=given-sounds]').fill(givenSound);
    await form.locator('[name=given-other]').fill('');
    await form.locator('[name=family-name]').fill(family);
    await form.locator('[name=family-sounds]').fill(familySound);
    await form.locator('button[type=submit]').click();
    await result.locator('[data-keep-naming-comparison]').click();
   }
   await expandDetails(held);
   const placement=held.locator('[data-naming-kept-sound-placement]');
   const moved=placement.locator('[data-naming-placement-options="1,2"] [data-naming-sound-placement-phase=Wood]');
   const uncertainPart=placement.locator('[data-naming-placement-options="1,3"] [data-naming-sound-placement-phase=Wood]');
   assert.equal(await moved.getAttribute('data-naming-sound-placement-status'),'different-parts');
   assert.equal(await uncertainPart.getAttribute('data-naming-sound-placement-status'),'same-part-unresolved');
   assert.match(await moved.innerText(),{en:/Cole Park.*Given name.*Max King.*Family name/su,ko:/Cole Park.*이름.*Max King.*성/su,ja:/Cole Park.*名.*Max King.*姓/su}[lang]);
   assert.match(await uncertainPart.innerText(),{en:/Unchecked sounds/u,ko:/확인하지 못한 소리/u,ja:/未確認の音/u}[lang]);
   assert.equal(await placement.locator('[data-naming-placement-options="2,3"] [data-naming-sound-placement-phase=Wood]').count(),0);
   assert.ok(await placement.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
   await p.locator('#naming-birth-step > summary').click();
   await birth.locator('[name=date]').fill('1990-01-04');
   await birth.locator('button[type=submit]').click();
   for(const [name,sound] of [['Kai','k'],['Sam','s']]){
    await expandDetails(form);
    await form.locator('[name=given-name]').fill(name);
    await form.locator('[name=given-sounds]').fill(sound);
    await form.locator('[name=family-name]').fill('');
    await form.locator('[name=family-sounds]').fill('');
    await form.locator('button[type=submit]').click();
    await result.locator('[data-keep-naming-comparison]').click();
   }
   await expandDetails(held);
   const chart=held.locator('[data-naming-kept-clock-options="1,2"]');
   assert.match(await chart.locator('[data-naming-kept-clock-separate]').innerText(),{
    en:/No single possible chart/u,ko:/한 명식에 모두 드러나는 경우는 없습니다/u,ja:/一つの命式ですべて表に出る候補はありません/u,
   }[lang]);
   assert.deepEqual(await chart.locator('[data-naming-kept-clock-state]').evaluateAll(rows=>
    rows.map(row=>[row.dataset.namingKeptClockState,row.dataset.caseCount])),[
    ['visible/hidden-included','6'],['hidden-included/hidden-included','1'],['missing/hidden-included','1'],
    ['missing/visible','4'],['hidden-included/visible','1'],
   ]);
   assert.ok(await chart.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
   await p.locator('#naming-birth-step > summary').click();
   await birth.locator('[name=date]').fill('1990-01-05');
   await birth.locator('button[type=submit]').click();
   await p.locator('#naming-birth-step > summary').click();
   await birth.locator('[name=date]').fill('1990-01-04');
   await birth.locator('button[type=submit]').click();
   for(const [name,sound] of [['Kena','k n'],['Kasa','k s']]){
    await expandDetails(form);
    await form.locator('[name=given-name]').fill(name);
    await form.locator('[name=given-sounds]').fill(sound);
    await form.locator('button[type=submit]').click();
    await result.locator('[data-keep-naming-comparison]').click();
   }
   await expandDetails(held);
   const patterns=held.locator('[data-naming-kept-clock-options="1,2"] [data-naming-kept-clock-state="missing/missing"] [data-naming-kept-phase-patterns]');
   assert.match(await patterns.locator(':scope > summary').innerText(),{en:/different phase evidence/u,ko:/오행별 근거가 다른/u,ja:/五行ごとの根拠が異なる/u}[lang]);
   const items=patterns.locator('[data-naming-kept-phase-pattern]');
   assert.deepEqual(await items.evaluateAll(rows=>rows.map(x=>[x.dataset.namingKeptPhasePattern,x.dataset.caseCount])),[
    ['not-found/visible/hidden-only','1'],['not-found/visible/visible','4'],
   ]);
   assert.match(await items.first().innerText(),{en:/Kasa.*Metal.*hidden stems only/su,ko:/Kasa.*금.*지장간에서만 확인/su,ja:/Kasa.*金.*蔵干のみで確認/su}[lang]);
   assert.ok(await patterns.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
   const original=await patterns.elementHandle();
   const group=held.locator('[data-naming-kept-clock-options="1,2"] [data-naming-kept-clock-state="missing/missing"]');
   const label=await group.evaluateHandle(e=>e.firstChild);
   const originalRows=await items.evaluateAll(rows=>rows.map(e=>[e.dataset.namingKeptPhasePattern,e.dataset.caseCount]));
   const headings={en:/different phase evidence/u,ko:/오행별 근거가 다른/u,ja:/五行ごとの根拠が異なる/u};
   for(const next of [{en:'ko',ko:'ja',ja:'en'}[lang],lang]){
    await p.locator('#site-locale').selectOption(next);await settled(p,next);
    assert.ok(await patterns.evaluate((e,n)=>e===n,original));
    assert.ok(await group.evaluate((e,n)=>e.firstChild===n,label));
    assert.equal(await patterns.evaluate(e=>e.open),true);
    assert.match(await patterns.locator(':scope > summary').innerText(),headings[next]);
    assert.deepEqual(await items.evaluateAll(rows=>rows.map(e=>[e.dataset.namingKeptPhasePattern,e.dataset.caseCount])),originalRows);
    assert.equal(await birth.locator('[name=time]').inputValue(),'');
   }
   await original.dispose();await label.dispose();

  }finally{await ctx.close();}
 }
 console.log('Naming changes only owned label text and keeps already opened sound evidence, layout and counts.');

 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const ctx=await browser.newContext({viewport:{width,height:850}});
  try{
   await ctx.addInitScript(locale=>localStorage.setItem('jeong.site.locale',locale),lang);
   const p=await ctx.newPage();p.setDefaultTimeout(12000);
   await p.goto(base+'/naming.html');await settled(p,lang);
   const form=p.locator('#naming-form'),result=p.locator('#naming-result'),birth=p.locator('#naming-birth-form');
   await birth.locator('[name=date]').fill('1986-07-01');await birth.locator('button[type=submit]').click();
   for(const [name,sound] of [['Saha','s h'],['Maseh','m s h']]){
    for(let i=0;i<4;i++)await form.evaluate(e=>{
     for(const d of e.querySelectorAll('details:not([open])'))if(d.getClientRects().length)d.open=true;
    });
    await form.locator('[name=given-name]').fill(name);
    await form.locator('[name=given-sounds]').fill(sound);
    await form.locator('button[type=submit]').click();
    await result.locator('[data-keep-naming-comparison]').click();
   }
   const chart=p.locator('[data-naming-kept-clock-options="1,2"]'),summary=chart.locator('[data-naming-kept-clock-hidden-contrast="2"]');
   await summary.waitFor({state:'attached'});
   await summary.evaluate(e=>{for(let x=e;x;x=x.parentElement)if(x.tagName==='DETAILS')x.open=true;});
   const native={en:/On 2 of 13 possible charts.*different hidden-only phases/u,
    ko:/13가지 중 2가지.*지장간.*서로 다릅니다/u,
    ja:/13件中2件.*蔵干.*異なります/u};
   assert.match(await summary.innerText(),native[lang]);
   assert.deepEqual(await chart.locator('[data-naming-kept-clock-state]').evaluateAll(rows=>
    rows.map(el=>el.dataset.namingKeptClockState).filter(key=>{const [a,b]=key.split('/');return a!==b;})),[]);
   assert.equal(await birth.locator('[name=time]').inputValue(),'');
   const detail=chart.locator('[data-naming-kept-clock-state="hidden-included/hidden-included"] [data-naming-kept-phase-patterns]');
   await detail.locator(':scope > summary').click();
   assert.equal(await detail.locator('[data-naming-kept-phase-pattern="hidden-only/hidden-only/visible"][data-case-count="1"]').count(),1);
   assert.equal(await detail.locator('[data-naming-kept-phase-pattern="hidden-only/visible/hidden-only"][data-case-count="1"]').count(),1);
   assert.ok(await chart.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
   const next={en:'ko',ko:'ja',ja:'en'}[lang];
   await p.locator('#site-locale').selectOption(next);await settled(p,next);
   assert.match(await summary.innerText(),native[next]);
  }finally{await ctx.close();}
 }
 console.log('Naming shows different hidden-only phases for saved names with identical chart summaries in all six contexts.');

 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const ctx=await browser.newContext({viewport:{width,height:850}});
  try{
   await ctx.addInitScript(locale=>localStorage.setItem('jeong.site.locale',locale),lang);
   const p=await ctx.newPage();p.setDefaultTimeout(12000);
   await p.goto(base+'/naming.html');await settled(p,lang);
   const form=p.locator('#naming-form'),result=p.locator('#naming-result'),birth=p.locator('#naming-birth-form');
   await birth.locator('[name=date]').fill('1990-01-04');await birth.locator('button[type=submit]').click();
   for(const [name,sound] of [['Kai','k'],['Sam','s']]){
    for(let i=0;i<4;i++)await form.evaluate(e=>{
     for(const d of e.querySelectorAll('details:not([open])'))if(d.getClientRects().length)d.open=true;
    });
    await form.locator('[name=given-name]').fill(name);
    await form.locator('[name=given-sounds]').fill(sound);
    await form.locator('button[type=submit]').click();
    await result.locator('[data-keep-naming-comparison]').click();
   }
   const chart=p.locator('[data-naming-kept-clock-options="1,2"]'),summary=chart.locator('[data-naming-kept-clock-hidden-contrast="1"]');
   await summary.waitFor({state:'attached'});
   await summary.evaluate(e=>{for(let x=e;x;x=x.parentElement)if(x.tagName==='DETAILS')x.open=true;});
   const native={en:/differ on 12 of 13 possible charts.*On 1 other chart.*different hidden-only phases/u,
    ko:/13가지 중 12가지.*나머지 중 1가지.*지장간.*오행이 다릅니다/u,
    ja:/13件のうち12件.*1件.*蔵干.*異なります/u};
   assert.match(await summary.innerText(),native[lang]);
   assert.equal(await summary.getAttribute('data-different-summary-cases'),'12');
   assert.equal(await chart.locator('[data-naming-kept-clock-state="hidden-included/hidden-included"][data-case-count="1"]').count(),1);
   assert.equal(await birth.locator('[name=time]').inputValue(),'');
   const detail=chart.locator('[data-naming-kept-clock-state="hidden-included/hidden-included"] [data-naming-kept-phase-patterns]');
   await detail.locator(':scope > summary').click();
   const pattern=detail.locator('[data-naming-kept-phase-pattern="hidden-only/hidden-only"][data-case-count="1"]');
   assert.match(await pattern.innerText(),{en:/Kai.*Wood.*Sam.*Metal/su,ko:/Kai.*목.*Sam.*금/su,ja:/Kai.*木.*Sam.*金/su}[lang]);
   assert.ok(await chart.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
   const next={en:'ko',ko:'ja',ja:'en'}[lang];
   await p.locator('#site-locale').selectOption(next);await settled(p,next);
   assert.match(await summary.innerText(),native[next]);
  }finally{await ctx.close();}
 }
 console.log('Naming keeps different summaries separate from matching summaries with different hidden-only support in all six contexts.');

 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const ctx=await browser.newContext({viewport:{width,height:850}});
  try{
   await ctx.addInitScript(locale=>localStorage.setItem('jeong.site.locale',locale),lang);
   const p=await ctx.newPage();p.setDefaultTimeout(12000);
   await p.goto(base+'/naming.html');await settled(p,lang);
   const form=p.locator('#naming-form'),result=p.locator('#naming-result'),birth=p.locator('#naming-birth-form');
   await birth.locator('[name=date]').fill('1986-07-01');await birth.locator('button[type=submit]').click();
   for(const [name,sound] of [['Sam','s'],['Hugh','h']]){
    for(let i=0;i<4;i++)await form.evaluate(e=>{
     for(const d of e.querySelectorAll('details:not([open])'))if(d.getClientRects().length)d.open=true;
    });
    await form.locator('[name=given-name]').fill(name);
    await form.locator('[name=given-sounds]').fill(sound);
    await form.locator('button[type=submit]').click();
    await result.locator('[data-keep-naming-comparison]').click();
   }
   const chart=p.locator('[data-naming-kept-clock-options="1,2"]');
   const summary=chart.locator('[data-naming-kept-clock-missing-contrast="2"]');
   await summary.evaluate(e=>{for(let x=e;x;x=x.parentElement)if(x.tagName==='DETAILS')x.open=true;});
   const native={en:/On 2 of 13 possible charts.*missing phases differ/u,ko:/13가지 중 2가지.*확인되지 않은 오행도 서로 다릅니다/u,
    ja:/13件中2件.*見つからない五行は名前によって異なります/u};
   assert.match(await summary.innerText(),native[lang]);
   const group=chart.locator('[data-naming-kept-clock-state="missing/missing"][data-case-count="2"]');
   const detail=group.locator('[data-naming-kept-phase-patterns]');
   await detail.locator(':scope > summary').click();
   const pattern=detail.locator('[data-naming-kept-phase-pattern="not-found/not-found"][data-case-count="2"]');
   const fields={en:/Sam.*Metal.*not found.*Hugh.*Water.*not found/su,ko:/Sam.*금.*없음.*Hugh.*수.*없음/su,
    ja:/Sam.*金.*見つからない.*Hugh.*水.*見つからない/su};
   assert.match(await pattern.innerText(),fields[lang]);
   assert.equal(await birth.locator('[name=time]').inputValue(),'');
   const next={en:'ko',ko:'ja',ja:'en'}[lang];
   await p.locator('#site-locale').selectOption(next);await settled(p,next);
   assert.match(await summary.innerText(),native[next]);
   assert.match(await pattern.innerText(),fields[next]);
   assert.ok(await chart.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
  }finally{await ctx.close();}
 }
 console.log('Naming distinguishes different missing phases on the same two saved-name charts in all six contexts.');

 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const c=await browser.newContext({viewport:{width,height:850}});
  try{
   await c.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await c.newPage();await p.goto(base+'/naming.html');await settled(p,lang);
   const form=p.locator('#naming-form'),result=p.locator('#naming-result'),birth=p.locator('#naming-birth-form'),step=p.locator('#naming-birth-step');
   const enter=async time=>{
    if(!await step.evaluate(e=>e.open))await step.locator(':scope > summary').click();
    await birth.locator('[name=date]').fill('1986-07-01');await birth.locator('[name=time]').fill(time);
    await birth.locator('button[type=submit]').click();
   };
   const save=async(name,sound)=>{
    for(let i=0;i<4;i++)await form.evaluate(e=>{for(const d of e.querySelectorAll('details:not([open])'))if(d.getClientRects().length)d.open=true;});
    await form.locator('[name=given-name]').fill(name);await form.locator('[name=given-sounds]').fill(sound);
    await form.locator('button[type=submit]').click();await result.locator('[data-keep-naming-comparison]').click();
   };
   const section=p.locator('[data-naming-resolved-kept-sounds]');
   const group=section.locator('[data-naming-resolved-sound-options="1,2"]');
   const reveal=async()=>group.evaluate(e=>{for(let x=e;x;x=x.parentElement)if(x.tagName==='DETAILS')x.open=true;});
   const rows=state=>group.locator('[data-state="'+state+'"]').evaluateAll(es=>es.map(e=>[e.closest('[data-naming-resolved-sound-side]').dataset.namingResolvedSoundSide,e.dataset.phase]));
   await enter('10:10');await save('Saha','s h');await save('Maseh','m s h');await reveal();
   assert.equal(await group.getAttribute('data-reason'),'different-hidden');
   assert.deepEqual(await rows('hidden-only'),[['0','Metal'],['1','Earth'],['1','Metal']]);
   assert.equal(await p.locator('[data-naming-kept-clock-comparison]').count(),0);
   const hidden={en:/rely on different hidden phases/u,ko:/해당 오행은 서로 다릅니다/u,ja:/その五行は異なります/u};
   const missing={en:/missing phases differ/u,ko:/그 오행은 서로 다릅니다/u,ja:/その五行は異なります/u};
   assert.match(await group.innerText(),hidden[lang]);
   const next={en:'ko',ko:'ja',ja:'en'}[lang];await p.locator('#site-locale').selectOption(next);await settled(p,next);
   assert.match(await group.innerText(),hidden[next]);assert.ok(await group.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
   await enter('12:10');assert.equal(await section.count(),0);
   await save('Sam','s');await save('Hugh','h');await reveal();
   assert.equal(await group.getAttribute('data-reason'),'different-missing');
   assert.deepEqual(await rows('not-found'),[['0','Metal'],['1','Water']]);
   assert.match(await group.innerText(),missing[next]);
   assert.equal(await p.locator('[data-naming-kept-clock-comparison]').count(),0);
   await assertLanguage(p,next,'naming.html');
  }finally{await c.close();}
 }
 console.log('Naming compares hidden and missing phases on one applied birth chart without candidate counts in all six contexts.');

 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const c=await browser.newContext({viewport:{width,height:850}});
  try{
   await c.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await c.newPage();await p.goto(base+'/naming.html');await settled(p,lang);
   const birth=p.locator('#naming-birth-form'),step=p.locator('#naming-birth-step'),out=p.locator('#naming-chart-result');
   const submit=async(date,time)=>{
    if(!await step.evaluate(e=>e.open))await step.locator(':scope > summary').click();
    await birth.locator('[name=date]').fill(date);
    await birth.locator('[name=time]').fill(time);
    await birth.locator('button[type=submit]').click();
    assert.equal(await step.evaluate(e=>e.open),false);
    await out.waitFor();
   };
   const note=out.locator('[data-naming-solar-minute]');
   const label={en:/year and month pillars.*name comparison/u,ko:/연주와 월주.*이름과의 비교/u,ja:/年柱と月柱.*名前との比較/u};
   await submit('2024-02-04','17:26');
   assert.equal(await note.getAttribute('data-naming-solar-minute'),'year-month');
   assert.equal(await note.locator('time').getAttribute('datetime'),'2024-02-04T08:26:49.630Z');
   assert.match(await note.innerText(),label[lang]);
   assert.match(await note.innerText(),/17:26:00/u);
   assert.match(await note.locator('time').innerText(),lang==='ko'?/17시 26분 49[.,]630초/u:lang==='ja'?/17時26分49[.,]630秒/u:/17:26:49[.,]630/u);
   assert.ok(await note.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
   const first=await out.locator('dl dd').allTextContents();
   const next={en:'ko',ko:'ja',ja:'en'}[lang];
   await p.locator('#site-locale').selectOption(next);await settled(p,next);
   assert.equal(await note.getAttribute('lang'),next);assert.match(await note.innerText(),label[next]);
   await p.locator('#site-locale').selectOption(lang);await settled(p,lang);
   await submit('2024-02-04','17:27');
   assert.equal(await note.count(),0);
   const later=await out.locator('dl dd').allTextContents();
   assert.notDeepEqual(first.slice(0,2),later.slice(0,2));
   assert.deepEqual(first.slice(2),later.slice(2));
   await submit('2024-03-05','11:22');
   assert.equal(await note.getAttribute('data-naming-solar-minute'),'month');
   assert.equal(await note.locator('time').getAttribute('datetime'),'2024-03-05T02:22:28.877Z');
   assert.doesNotMatch(await note.innerText(),label[lang]);
   await submit('2024-02-04','');
   assert.equal(await note.count(),0);
   await assertLanguage(p,lang,'naming.html');
  }finally{await c.close();}
 }
 console.log('Naming surfaces the recorded-minute solar boundary without changing the applied birth chart in all six contexts.');


 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const c=await browser.newContext({viewport:{width,height:850}});
  try{
   await c.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await c.newPage();await p.goto(base+'/naming.html');await settled(p,lang);
   await p.locator('#naming-practice-mode').click();
   const form=p.locator('#naming-form'),submit=form.locator('button[type=submit]'),status=p.locator('#naming-status');
   const first=form.locator('[data-naming-syllable="1"] select').first();
   await submit.click();
   assert.equal(await first.evaluate(e=>document.activeElement===e),true,'Empty comparison should focus its first missing input');
   assert.equal(await first.getAttribute('aria-errormessage'),'naming-status');
   assert.match(await status.textContent(),{en:/^Choose a first sound/u,ko:/^첫소리를 선택하거나/u,ja:/^最初の子音を選ぶか/u}[lang]);
   const family=form.locator('#naming-family-part');await family.locator(':scope > summary').click();
   await family.locator('[name=family-name]').fill('Holt');
   await family.locator(':scope > summary').click();
   await submit.click();
   const familySound=family.locator('[data-naming-syllable="1"] select');
   assert.ok(await familySound.isVisible());
   assert.equal(await familySound.evaluate(e=>document.activeElement===e),true,'Spelling-only input should reopen and focus the named part');
   await familySound.selectOption('h');
   assert.equal(await familySound.getAttribute('aria-invalid'),null);
   await submit.click();
   await p.locator('[data-naming-first-look]').waitFor({state:'visible'});
  }finally{await c.close();}
 }
 console.log('Naming starts at the first missing sound, reopens a filled name part, and clears the error after correction.');
 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const c=await browser.newContext({viewport:{width,height:850}});
  try{
   await c.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await c.newPage();await p.goto(base+'/relationship.html');await settled(p,lang);
   await p.locator('#birth-date').fill('1994-03-18');await p.locator('#birth-time').fill('10:10');
   const b=p.locator('#relationship-form');
   await b.locator('[name=date]').fill('1994-03-24');await b.locator('[name=time]').fill('10:10');
   await b.locator('button[type=submit]').click();
   const context=p.locator('#relationship-timing-context');
   if(!await context.evaluate(e=>e.open))await context.locator(':scope > summary').click();
   const f=context.locator(':scope > form');
   const cue=f.locator('[name=cue]'),chosen=cue.locator('[data-relationship-cue="branch:day:day:six-clash"]');
   await cue.selectOption(await chosen.getAttribute('value'));
   await f.locator('[name=zone]').selectOption('Asia/Seoul');
   await f.locator('[name=date]').fill('2026-12-01');await f.locator('[name=time]').fill('22:59');
   const boundary=f.locator('[name=observationDayRule]');
   assert.equal(await boundary.inputValue(),'midnight');
   const compare=async(rule,expected)=>{
    await boundary.selectOption(rule);await f.locator('button[type=submit]').click();
    const later=context.locator('[data-relationship-observation-delta]');
    if(rule==='midnight'){
     if(!await later.evaluate(e=>e.open))await later.locator(':scope > summary').click();
     await later.locator('[name=laterRelationshipDate]').fill('2026-12-01');
     await later.locator('[name=laterRelationshipTime]').fill('23:00');
    }else{
     assert.ok(await later.evaluate(e=>e.open),'Checking a new boundary should keep the comparison open');
     assert.equal(await later.locator('[name=laterRelationshipDate]').inputValue(),'2026-12-01');
     assert.equal(await later.locator('[name=laterRelationshipTime]').inputValue(),'23:00');
     assert.equal(await later.locator('[data-relationship-delta-period=ilun]').count(),0,'A new boundary must not retain an old result');
     assert.match(await later.locator(':scope > [role=status]').textContent(),{en:/Compare again/u,ko:/다시 비교/u,ja:/もう一度比較/u}[lang]);
    }
    await later.locator('form button[type=submit]').click();
    const end=later.locator('[data-relationship-delta-period=ilun] [data-relationship-delta-side=a]');
    assert.equal(await end.getAttribute('data-change'),expected,'The applied day boundary changes exactly what was observed');
    const note=later.locator('[data-relationship-applied-day-rule="'+rule+'"]');
    assert.match(await note.textContent(),rule==='midnight'?/00:00/u:/23:00/u);
    assert.match(await note.textContent(),{en:/Both observations/u,ko:/두 관측/u,ja:/両方の観測/u}[lang]);
   };
   await compare('midnight','unchanged');await compare('late-rat','exact-match-ended');
   await boundary.selectOption('midnight');
   await f.locator('[name=date]').fill('1901-01-06');await f.locator('[name=time]').fill('23:30');
   await f.locator('button[type=submit]').click();
   const older=context.locator('[data-relationship-observation-delta]');
   if(!await older.evaluate(e=>e.open))await older.locator(':scope > summary').click();
   await older.locator('[name=laterRelationshipDate]').fill('1901-01-07');
   await older.locator('[name=laterRelationshipTime]').fill('00:30');
   await older.locator('form button[type=submit]').click();
   const daily=older.locator('[data-relationship-joint-scale=ilun-only]');
   assert.ok(await daily.isVisible());
   assert.equal(await older.locator('[data-relationship-joint-scale=solar-daily]').count(),0);
   assert.equal(await daily.locator('[data-relationship-joint-bucket=aOnly]').getAttribute('data-elapsed-ms'),'1800000');
   assert.equal(await daily.locator('[data-relationship-joint-bucket=neither]').getAttribute('data-elapsed-ms'),'1800000');
   assert.match(await daily.textContent(),{en:/Only the daily period/u,ko:/일운만 확인/u,ja:/日運だけ/u}[lang]);
   await f.locator('[name=zone]').selectOption('America/New_York');
   await f.locator('[name=date]').fill('2024-11-02');await f.locator('[name=time]').fill('12:00');
   await f.locator('button[type=submit]').click();
   const draft=context.locator('[data-relationship-observation-delta]');
   assert.equal(await draft.locator('[name=laterRelationshipDate]').inputValue(),'','A new zone must not inherit the previous clock');
   await draft.locator(':scope > summary').click();
   await draft.locator('[name=laterRelationshipDate]').fill('2024-11-03');
   await draft.locator('[name=laterRelationshipTime]').fill('01:30');
   const fold=draft.locator('[name=laterRelationshipFold]');
   assert.ok(await fold.isVisible());await fold.selectOption('earlier');
   await draft.locator('form button[type=submit]').click();
   assert.equal(await draft.locator('[data-relationship-delta-period=ilun]').count(),1);
   await boundary.selectOption('late-rat');await f.locator('button[type=submit]').click();
   assert.ok(await draft.evaluate(e=>e.open));
   assert.equal(await fold.inputValue(),'earlier','A previously chosen occurrence still belongs to the same date, time and zone');
   assert.equal(await draft.locator('[data-relationship-delta-period=ilun]').count(),0);
   await draft.locator('form button[type=submit]').click();
   assert.equal(await draft.locator('[data-relationship-delta-period=ilun]').count(),1);
  }finally{await c.close();}
 }
 console.log('Relationship both-clock rule: midnight retains Yu; 23:00 changes to Sul and ends the same exact cue in all three languages.');
 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const c=await browser.newContext({viewport:{width,height:850}});
  try{
   await c.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await c.newPage();await p.goto(base+'/timing.html');await settled(p,lang);
   await p.locator('#birth-date').fill('1994-03-18');await p.locator('#birth-time').fill('');
   await p.locator('#chart-form button[type=submit]').click();
   const f=p.locator('#layered-timing-form');
   await f.locator('[name=date]').fill('2026-12-01');await f.locator('[name=time]').fill('12:00');
   await f.locator('button[type=submit]').click();
   const panel=p.locator('#personal-timing-comparison');
   if(!await panel.evaluate(e=>e.open))await panel.locator(':scope > summary').click();
   await panel.locator('[name=comparisonDate]').fill('2026-12-03');
   await panel.locator('[name=comparisonTime]').fill('12:00');
   await panel.locator('form button[type=submit]').click();
   const daily=panel.locator('[data-personal-timing-daily]');
   await daily.waitFor();
   assert.equal(await daily.getAttribute('data-daily-comparison'),'partial');
   const basis=daily.locator('[data-personal-timing-clock-differences]');
   assert.equal(await basis.getAttribute('data-personal-timing-clock-differences'),'-6,-3,-2,-1');
   assert.match(await basis.textContent(),{en:/same possible birth time/u,ko:/두 시점에 똑같이/u,ja:/同じ出生時刻/u}[lang]);
   const possibilities=daily.locator('[data-personal-timing-conditional-positions]');
   await possibilities.locator(':scope > summary').click();
   assert.ok(await possibilities.locator('[data-conditional-daily-position=day-stem]').isVisible());
   assert.equal(await possibilities.locator('[data-conditional-daily-position=day-stem]').getAttribute('data-conditional-daily-outcomes'),'neither,only-a');
   assert.equal(await possibilities.locator('[data-conditional-daily-position=hour-branch]').count(),1);
   assert.equal(await possibilities.locator(':scope > a').getAttribute('href'),'ilun.html#withheld-location-outcomes');
   assert.match(await possibilities.textContent(),{en:/not results that must occur together/u,ko:/동시에 성립한다는 뜻은 아닙니다/u,ja:/同時に成り立つとは限りません/u}[lang]);
   assert.equal(await basis.locator('a').getAttribute('href'),'ilun.html#paired-clock-sensitivity');
   const settings=p.locator('#chart-settings');
   await p.locator('.chart-settings-open').click();
   if(!await settings.locator('#birth-longitude-options').evaluate(e=>e.open))await settings.locator('#birth-longitude-options > summary').click();
   await settings.locator('[name=birthLongitude]').fill('0');
   await settings.locator('.chart-settings-apply').click();
   await p.locator('#chart-form button[type=submit]').click();
   await f.locator('[name=date]').fill('2026-12-01');await f.locator('[name=time]').fill('12:00');
   await f.locator('button[type=submit]').click();
   if(!await panel.evaluate(e=>e.open))await panel.locator(':scope > summary').click();
   await panel.locator('[name=comparisonDate]').fill('2026-12-03');
   await panel.locator('[name=comparisonTime]').fill('12:00');
   await panel.locator('form button[type=submit]').click();
   await daily.waitFor();
   assert.equal(await daily.getAttribute('data-daily-comparison'),'partial');
   assert.equal(await basis.getAttribute('data-personal-timing-clock-basis'),'mean-solar');
   assert.equal(await basis.getAttribute('data-personal-timing-clock-differences'),'-3,-2,-1,0');
   assert.equal(await possibilities.count(),0,'Do not mix uncorrected positions into the longitude-corrected evidence');
   assert.match(await basis.textContent(),{en:/separately from the uncorrected checks/u,ko:/위의 보정 전 확인 결과/u,ja:/補正前の結果とは別に/u}[lang]);
   await p.goto(base+'/ilun.html#withheld-location-outcomes');await settled(p,lang);
   const lesson=p.locator('#ilun-fixed-branch-example');
   assert.match(await lesson.innerText(),{en:/Keep Chuk fixed.*Six Clash.*without Six Clash/u,ko:/원국 글자 후보를 축.*미와는 충.*술과는 삼형/u,ja:/丑に固定.*未とは六冲.*戌とは三刑/u}[lang]);
   await p.locator('#withheld-location-outcomes a[href*="timing-withheld-positions"]').click();
   await settled(p,lang);
   await p.locator('#worked-timing-example').waitFor({state:'attached'});
   assert.equal(await p.locator('#birth-date').inputValue(),'1996-03-20');
   assert.equal(await p.locator('#birth-time').inputValue(),'');
   assert.ok(await p.locator('#birth-time-unknown').isChecked());
   assert.equal(await p.locator('#worked-timing-example a').getAttribute('href'),'ilun.html#withheld-location-outcomes');
   await p.locator('#chart-form button[type=submit]').click();
   assert.equal(await f.locator('[name=date]').inputValue(),'2024-02-01');
   assert.equal(await f.locator('[name=time]').inputValue(),'12:00');
   await f.locator('button[type=submit]').click();
   if(!await panel.evaluate(e=>e.open))await panel.locator(':scope > summary').click();
   assert.equal(await panel.locator('[name=comparisonDate]').inputValue(),'2024-02-04');
   assert.equal(await panel.locator('[name=comparisonTime]').inputValue(),'12:00');
   await panel.locator('form button[type=submit]').click();
   await daily.waitFor();
   await possibilities.locator(':scope > summary').click();
   assert.equal(await daily.getAttribute('data-daily-comparison'),'partial');
   assert.match(await daily.textContent(),{en:/total number of matches is unknown/u,ko:/전체 일치 개수는 확정할 수 없습니다/u,ja:/全体の該当数は確定できません/u}[lang]);
   assert.deepEqual(await possibilities.locator('[data-conditional-daily-position]').evaluateAll(rows=>rows.map(row=>[row.dataset.conditionalDailyPosition,row.dataset.conditionalDailyOutcomes])),
    [['day-stem','neither'],['day-branch','neither,only-b'],['hour-stem','neither,only-a,only-b'],['hour-branch','neither,only-a,only-b,at-both']]);
   const example=possibilities.locator('[data-ilun-conditional-witness=hour-branch]');
   const caption={en:'See examples from the same birth sign',ko:'같은 원국 글자로 두 시점 비교',ja:'命式の同じ文字で二つの時点を比較'}[lang];
   assert.equal(await example.locator(':scope > summary').innerText(),caption);
   await example.locator(':scope > summary').click();
   const both=example.locator('[data-ilun-conditional-example=at-both]');
   assert.match(await both.locator('strong').innerText(),{en:/Possible natal sign Chuk/u,ko:/원국 글자 후보 축/u,ja:/命式に入り得る文字 丑/u}[lang]);
   assert.deepEqual(await both.locator('[data-ilun-conditional-observation=first] a').evaluateAll(xs=>xs.map(a=>a.dataset.ilunConditionalRule)),['six-clash','punishment-pair']);
   assert.deepEqual(await both.locator('[data-ilun-conditional-observation=second] a').evaluateAll(xs=>xs.map(a=>a.dataset.ilunConditionalRule)),['punishment-pair']);
   const contrast=both.locator('..').locator('[data-ilun-conditional-contrast=at-both]');
   assert.match(await contrast.innerText(),{en:/under different rules.*Myo/su,ko:/적용된 규칙은 다릅니다.*묘/su,ja:/規則は異なります.*卯/su}[lang]);
   assert.deepEqual(await contrast.locator('[data-ilun-conditional-observation=first] a').evaluateAll(xs=>xs.map(a=>a.dataset.ilunConditionalRule)),['half-combination']);
   assert.deepEqual(await contrast.locator('[data-ilun-conditional-observation=second] a').evaluateAll(xs=>xs.map(a=>a.dataset.ilunConditionalRule)),['six-harmony']);
   assert.match(await both.locator('[data-ilun-conditional-observation=first]').innerText(),{en:/Six clash.*punishment/u,ko:/충.*삼형/u,ja:/六冲.*三刑/u}[lang]);

  }finally{await c.close();}
 }
 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const c=await browser.newContext({viewport:{width,height:850}});
  try{
   await c.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await c.newPage();await p.goto(base+'/date-selection.html');await settled(p,lang);
   await p.locator('#birth-date').fill('1994-03-18');await p.locator('#birth-time').fill('');
   const settings=p.locator('#chart-settings');
   await p.locator('.chart-settings-open').click();
   const longitude=settings.locator('#birth-longitude-options');
   if(!await longitude.evaluate(e=>e.open))await longitude.locator(':scope > summary').click();
   await longitude.locator('[name=birthLongitude]').fill('127.5');
   await settings.locator('[name=dayRule]').selectOption('late-rat');
   await settings.locator('.chart-settings-apply').click();
   const f=p.locator('#date-review-form');
   await f.locator('[name=start]').fill('2024-07-05');await f.locator('[name=end]').fill('2024-07-09');
   await f.locator('[name=time]').fill('12:00');
   await f.locator('.date-review-settings-open').click();
   const positionOptions=f.locator('#date-position-options');
   if(!await positionOptions.evaluate(e=>e.open))await positionOptions.locator(':scope > summary').click();
   await f.locator('[name=position]').selectOption('hour');
   await f.locator('#date-review-settings .chart-settings-apply').click();
   await f.locator('button[type=submit]').click();
   const pair=p.locator('#paired-date-rules');
   if(!await pair.evaluate(e=>e.open))await pair.locator(':scope > summary').click();
   await pair.locator('[name=pairDateFirst]').selectOption('2024-07-05');await pair.locator('[name=pairDateSecond]').selectOption('2024-07-09');
   await pair.locator('button[type=submit]').click();
   const proof=pair.locator('[data-possible-date-hour-branches]');
   assert.equal(await proof.getAttribute('data-possible-date-birth-clock-basis'),'mean-solar');
   await proof.locator(':scope > summary').click();
   assert.match(await proof.innerText(),{en:/use the entered longitude/u,ko:/출생지 경도를 반영한 지지 후보/u,ja:/出生地の経度を反映した地支の候補/u}[lang]);
   assert.equal(await proof.locator('[data-possible-date-hour-rule=six-clash]').getAttribute('data-possible-date-hour-status'),'different-hour-branches');
   const fixed=proof.locator('[data-date-branch-transitions=hour]');
   const fixedText={en:/Hold the birth branch fixed/u,ko:/같은 지지 후보로 두 날짜 비교/u,ja:/同じ地支の候補で両日を比較/u}[lang];
   assert.match(await fixed.innerText(),fixedText);
   const choice=fixed.locator('[data-date-branch-transition-select]');
   await choice.selectOption('Chuk');
   const tested=fixed.locator('[data-date-branch-transition=Chuk]');
   await tested.locator('[data-date-branch-transition-side=firstOnly] [data-date-branch-transition-rule=six-harm]').waitFor();
   await tested.locator('[data-date-branch-transition-side=secondOnly] [data-date-branch-transition-rule=punishment-pair]').waitFor();
   assert.equal(await tested.locator('[data-date-branch-transition-side=shared] a').count(),0);
   await choice.selectOption('Sa');
   const neither=fixed.locator('[data-date-branch-transition=Sa]');
   assert.equal(await neither.locator('a').count(),0);
   assert.deepEqual(await neither.locator('dd').allTextContents(),Array(3).fill({en:'None',ko:'없음',ja:'なし'}[lang]));
   await p.goto(base+'/date-selection.html');await settled(p,lang);
   await p.locator('#birth-date').fill('1994-03-18');await p.locator('#birth-time').fill('');
   await p.locator('.chart-settings-open').click();
   if(!await longitude.evaluate(e=>e.open))await longitude.locator(':scope > summary').click();
   await longitude.locator('[name=birthLongitude]').fill('127.5');
   await settings.locator('[name=dayRule]').selectOption('midnight');
   await settings.locator('.chart-settings-apply').click();
   await f.locator('[name=start]').fill('2024-07-05');await f.locator('[name=end]').fill('2024-07-09');
   await f.locator('[name=time]').fill('12:00');
   const opts=f.locator('.date-review-settings-open');
   await opts.click();
   if(!await positionOptions.evaluate(e=>e.open))await positionOptions.locator(':scope > summary').click();
   await positionOptions.locator('[name=position]').selectOption('hour');
   await f.locator('#date-review-settings .chart-settings-apply').click();
   await f.locator('button[type=submit]').click();
   if(!await pair.evaluate(e=>e.open))await pair.locator(':scope > summary').click();
   await pair.locator('[name=pairDateFirst]').selectOption('2024-07-05');
   await pair.locator('[name=pairDateSecond]').selectOption('2024-07-09');
   await pair.locator('button[type=submit]').click();
   const withheld=pair.locator('[data-possible-date-withheld-reason=longitude-correction-unresolved]');
   await withheld.locator(':scope > summary').click();
   assert.match(await withheld.innerText(),{en:/can change birth signs that were confirmed/u,ko:/보정 전에 확인한 원국의 간지가 달라질 수/u,ja:/補正前に確認できた干支が変わる/u}[lang]);
   assert.equal(await withheld.locator('[data-possible-date-hour-rule]').count(),0);
  }finally{await c.close();}
 }
 console.log('Date Selection distinguishes conditional longitude-corrected natal branches without changing the confirmed evidence.');

 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const c=await browser.newContext({viewport:{width,height:850}});
  try{
   await c.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await c.newPage();
   await p.goto(base+'/date-review-guide.html#date-fixed-natal-branch');await settled(p,lang);
   const lesson=p.locator('#date-fixed-natal-branch');
   assert.match(await lesson.innerText(),{en:/Chuk: it forms Six Harm.*punishment trio/u,ko:/축으로 두고 비교하면.*해가.*삼형/u,ja:/丑に固定すると.*六害.*三刑/u}[lang]);
   await lesson.locator('a').click();await settled(p,lang);
   assert.equal(await p.locator('#birth-date').inputValue(),'1994-03-18');
   assert.equal(await p.locator('#birth-time').inputValue(),'');
   assert.ok(await p.locator('#birth-time-unknown').isChecked());
   const f=p.locator('#date-review-form');
   assert.equal(await f.locator('[name=position]').inputValue(),'hour');
   assert.equal(await f.locator('[name=start]').inputValue(),'2024-07-05');
   assert.equal(await f.locator('[name=end]').inputValue(),'2024-07-09');
   assert.equal(await p.locator('#worked-date-example a').getAttribute('href'),'date-review-guide.html#date-fixed-natal-branch');
   await p.locator('#chart-form button[type=submit]').click();
   await f.locator('button[type=submit]').click();
   const pair=p.locator('#paired-date-rules');
   if(!await pair.evaluate(e=>e.open))await pair.locator(':scope > summary').click();
   await pair.locator('[name=pairDateFirst]').selectOption('2024-07-05');
   await pair.locator('[name=pairDateSecond]').selectOption('2024-07-09');
   await pair.locator('button[type=submit]').click();
   const hour=pair.locator('[data-paired-date-period=ilun] [data-paired-date-axis=branch]');
   const missing={en:/birth sign at this position is unconfirmed/u,ko:/원국에서 이 자리의 글자/u,ja:/命式のこの位置の文字は未確認/u}[lang];
   await hour.filter({hasText:missing}).waitFor();
   const proof=pair.locator('[data-possible-date-hour-branches]');
   await proof.locator(':scope > summary').click();
   const fixed=proof.locator('[data-date-branch-transitions=hour]');
   await fixed.locator('select').selectOption('Chuk');
   const chuk=fixed.locator('[data-date-branch-transition=Chuk]');
   assert.deepEqual(await chuk.locator('a').evaluateAll(xs=>xs.map(x=>x.dataset.dateBranchTransitionRule)),['six-harm','punishment-pair']);
   if(lang==='en'){
    const labels={
     en:{first:/Six harm/iu,second:/Punishment/iu},
     ko:{first:/해/u,second:/형/u},
     ja:{first:/六害/u,second:/刑/u},
    };
    for(const target of ['ko','ja','en']){
     await p.locator('#site-locale').selectOption(target);await settled(p,target);
     await chuk.locator('[data-date-branch-transition-rule="six-harm"]').filter({hasText:labels[target].first}).waitFor({timeout:6000});
     await chuk.locator('[data-date-branch-transition-rule="punishment-pair"]').filter({hasText:labels[target].second}).waitFor({timeout:6000});
     assert.ok(await proof.evaluate(e=>e.open));
     assert.ok(await pair.evaluate(e=>e.open));
     assert.equal(await pair.locator('[name=pairDateFirst]').inputValue(),'2024-07-05');
     assert.equal(await pair.locator('[name=pairDateSecond]').inputValue(),'2024-07-09');
     assert.equal(await fixed.locator('select').inputValue(),'Chuk');
    }
   }
   await fixed.locator('select').selectOption('Sa');
   assert.equal(await fixed.locator('[data-date-branch-transition=Sa] a').count(),0);
  }finally{await c.close();}
 }
 console.log('The date lesson link populates an unknown birth hour and reproduces differing rules and no match, in all three languages.');

 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const c=await browser.newContext({viewport:{width,height:850}});
  try{
   await c.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await c.newPage();
   await p.goto(base+'/date-selection.html?example=date-selection-rule-across-signs');await settled(p,lang);
   const f=p.locator('#date-review-form'), pair=p.locator('#paired-date-rules');
   await p.locator('#chart-form button[type=submit]').click();
   await f.locator('button[type=submit]').click();
   if(!await pair.evaluate(e=>e.open))await pair.locator(':scope > summary').click();
   await pair.locator('[name=pairDateFirst]').selectOption('2024-03-06');
   await pair.locator('[name=pairDateSecond]').selectOption('2024-03-08');
   await pair.locator('button[type=submit]').click();
   const families=pair.locator('[data-date-window-rule-families]');
   await families.locator(':scope > summary').click();
   const traces=families.locator('[data-date-window-rule-family=half-combination][data-natal-sign=Ja]');
   const checked=traces.locator('[data-date-rule-family-trace=second]');
   await checked.locator(':scope > summary').click();
   const spans=checked.locator('[data-date-rule-family-span]');
   assert.deepEqual(await spans.evaluateAll(rows=>rows.map(row=>[
    row.dataset.dateRuleFamilySpan,row.dataset.elapsedMs,...[...row.querySelectorAll('time')].map(t=>t.dateTime)])),[
    ['Jin','54000000','2024-03-07T23:00:00.000Z','2024-03-08T14:00:00.000Z'],
    ['Jin,Sin','28800000','2024-03-08T14:00:00.000Z','2024-03-08T22:00:00.000Z'],
   ]);
   assert.match(await spans.last().innerText(),{en:/23:00:00 GMT\+9.*Jin.*Annual.*Sin.*Daily/su,ko:/23시 0?0분 0?0초 GMT\+9.*진.*세운.*신.*일운/su,ja:/23時0?0分0?0秒 GMT\+9.*辰.*年運.*申.*日運/su}[lang]);
   assert.ok(await checked.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
   await f.locator('[name=start]').fill('2024-03-09');await f.locator('[name=end]').fill('2024-03-17');
   await f.locator('button[type=submit]').click();
   if(!await pair.evaluate(e=>e.open))await pair.locator(':scope > summary').click();
   await pair.locator('[name=pairDateFirst]').selectOption('2024-03-09');
   await pair.locator('[name=pairDateSecond]').selectOption('2024-03-17');
   await pair.locator('button[type=submit]').click();
   const ilun=pair.locator('[data-paired-date-period=ilun]');
   await ilun.waitFor();
   assert.match(await ilun.locator('h4').innerText(),{en:/^Ilun:/u,ko:/^일운: [가-힣]/u,ja:/^日運：壬申 \/ 庚辰$/u}[lang]);
   const diff=ilun.locator('[data-date-pair-relation=same-rule-different-sign]').filter({has:p.locator('a[href$="#half-combination"]')});
   const reading={en:/Half combination.*different sign at each date.*Sin \/ Jin/u,ko:/반합.*날짜별.*신 \/ 진/u,ja:/半合.*日付ごと.*申／辰/u}[lang];
   await diff.filter({hasText:reading}).waitFor();
  }finally{await c.close();}
 }
 console.log('Date layer headings and same-rule/different-sign comparisons use the selected language and a matching reference link.');


 console.log('Timing uses one feasible birth clock on both dates and shows the discrete possibilities −6, −3, −2, −1 without inventing a score.');

 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const c=await browser.newContext({viewport:{width,height:850}});
  try{
   await c.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await c.newPage();await p.goto(base+'/timing.html');await settled(p,lang);
   await p.locator('.chart-settings-open').waitFor({state:'visible'});
   await p.locator('#birth-date').fill('1996-03-20');
   await p.locator('#birth-time').fill('');
   await p.locator('.chart-settings-open').click();
   const settings=p.locator('#chart-settings');
   await settings.locator('[name=dayRule]').selectOption('late-rat');
   const ilunOptions=settings.locator('#ilun-options');
   if(!await ilunOptions.evaluate(e=>e.open))await ilunOptions.locator(':scope > summary').click();
   await settings.locator('[name=ilunDate]').fill('2024-02-01');
   await settings.locator('[name=ilunTime]').fill('12:00');
   await settings.locator('.chart-settings-apply').click();
   await p.locator('#chart-form button[type=submit]').click();
   const compare=p.locator('#ilun-layer .endpoint-study');
   await compare.waitFor({state:'attached'});
   await compare.evaluate(e=>{for(let x=e;x;x=x.parentElement)if(x.tagName==='DETAILS')x.open=true;});
   await compare.locator('[name=comparisonDate]').fill('2024-02-04');
   await compare.locator('[name=comparisonTime]').fill('12:00');
   await compare.locator('button[type=submit]').click();
   const detail=compare.locator('[data-ilun-withheld-locations]');
   const headline={en:'See possible matches at unresolved birth positions',ko:'출생 시각을 모를 때 성립할 수 있는 관계',ja:'出生時刻が不明な位置で成立し得る関係'}[lang];
   assert.equal(await detail.locator(':scope > summary').innerText(),headline);
   await detail.locator(':scope > summary').click();
   const row=detail.locator('[data-conditional-location=hour-branch]');
   assert.match(await row.locator(':scope > span').innerText(),{en:/Both A and B/u,ko:/A와 B 모두 해당/u,ja:/A・Bともに該当/u}[lang]);
   const witness=row.locator('[data-ilun-conditional-witness=hour-branch]');
   await witness.locator(':scope > summary').click();
   const both=witness.locator('[data-ilun-conditional-example=at-both]');
   assert.deepEqual(await both.locator('[data-ilun-conditional-observation=second] a').evaluateAll(xs=>xs.map(a=>a.dataset.ilunConditionalRule)),['punishment-pair']);
   const contrast=both.locator('..').locator('[data-ilun-conditional-contrast=at-both]');
   assert.match(await contrast.innerText(),{en:/under different rules.*Myo/su,ko:/적용된 규칙은 다릅니다.*묘/su,ja:/規則は異なります.*卯/su}[lang]);
   assert.deepEqual(await contrast.locator('[data-ilun-conditional-observation=first] a').evaluateAll(xs=>xs.map(a=>a.dataset.ilunConditionalRule)),['half-combination']);
   assert.deepEqual(await contrast.locator('[data-ilun-conditional-observation=second] a').evaluateAll(xs=>xs.map(a=>a.dataset.ilunConditionalRule)),['six-harmony']);
   const initial=compare.locator('[data-ilun-comparison-clock=b] time');
   const utc=await initial.getAttribute('datetime');
   await compare.locator('[name=comparisonDate]').fill('2024-02-05');
   assert.equal(await initial.getAttribute('datetime'),utc,'Changing B cannot erase the last completed comparison');
   assert.ok(await compare.locator('[data-ilun-comparison-previous]').isVisible());
   assert.match(await compare.getByRole('status').textContent(),{en:/previous comparison/u,ko:/이전 비교 결과/u,ja:/前回の比較結果/u}[lang]);
   await compare.locator('[name=comparisonDate]').fill('2024-02-04');
   assert.equal(await compare.locator('[data-ilun-comparison-previous]').count(),0);

   await p.locator('#birth-time').fill('12:00');
   await p.locator('#birth-time-zone').selectOption('America/New_York');
   await p.locator('#chart-form button[type=submit]').click();
   await compare.waitFor({state:'attached'});
   await compare.evaluate(e=>{for(let x=e;x;x=x.parentElement)if(x.tagName==='DETAILS')x.open=true;});
   const d=compare.locator('[name=comparisonDate]'),t=compare.locator('[name=comparisonTime]'),
    fold=compare.locator('[name=comparisonFold]'),submit=compare.locator('button[type=submit]');
   const status=compare.getByRole('status'), exact=initial;
   await d.fill('2024-11-03');await t.fill('01:30');
   await submit.click();assert.equal(await fold.getAttribute('aria-invalid'),'true');
   assert.equal(await exact.count(),0,'No prior result may be invented');
   await fold.selectOption('later');await submit.click();
   assert.equal(await exact.getAttribute('datetime'),'2024-11-03T06:30:00.000Z');
   assert.equal(await exact.getAttribute('lang'),lang);
   await d.fill('2025-11-02');
   assert.equal(await fold.inputValue(),'','A different wall clock cannot inherit the earlier occurrence choice');
   await submit.click();
   assert.equal(await fold.getAttribute('aria-invalid'),'true');
   assert.equal(await p.evaluate(()=>document.activeElement.name),'comparisonFold');
   assert.equal(await exact.getAttribute('datetime'),'2024-11-03T06:30:00.000Z');
   assert.match(await status.textContent(),{en:/occurred twice.*previous comparison/u,ko:/두 번.*이전 비교 결과/u,ja:/二度.*前回の比較結果/u}[lang]);
   await d.fill('2025-03-09');await t.fill('02:30');await submit.click();
   assert.equal(await t.getAttribute('aria-invalid'),'true');
   assert.equal(await exact.getAttribute('datetime'),'2024-11-03T06:30:00.000Z');
   assert.match(await status.textContent(),{en:/did not occur.*previous comparison/u,ko:/없었습니다.*이전 비교 결과/u,ja:/ありません.*前回の比較結果/u}[lang]);
   const nextLang={en:'ko',ko:'ja',ja:'en'}[lang];await p.locator('#site-locale').selectOption(nextLang);await settled(p,nextLang);
   assert.equal(await exact.getAttribute('lang'),nextLang);
   assert.match(await status.textContent(),{en:/did not occur.*previous comparison/u,ko:/없었습니다.*이전 비교 결과/u,ja:/ありません.*前回の比較結果/u}[nextLang]);
   await d.fill('2025-11-02');await t.fill('01:30');
   await fold.selectOption('earlier');await submit.click();
   assert.equal(await exact.getAttribute('datetime'),'2025-11-02T05:30:00.000Z');
   assert.equal(await compare.locator('[data-ilun-comparison-previous]').count(),0);

  }finally{await c.close();}
 }
 console.log('The manual Timing overlay retains verified Ilun results through invalid or newly ambiguous clocks in all three languages.');

 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const c=await browser.newContext({viewport:{width,height:850}});
  try{
   await c.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await c.newPage();
   for(const [birthday,state] of [['1994-03-18','differentSlotMs'],['1994-03-19','sharedSlotMs'],['1994-03-10','differentSlotMs']]){
    await p.goto(base+'/ilun.html#conditional-ilun-agreement');await settled(p,lang);
    const directPeriod=birthday==='1994-03-10';
    const lesson=p.locator('#conditional-ilun-agreement '+(directPeriod?'[data-source-period-example]':'[data-source-agreement-case]'));
    const example=(directPeriod?{en:/Seun for five hours.*final three hours/u,ko:/세운에서 5시간.*마지막 3시간/u,ja:/年運に.*5時間.*最後の3時間/u}:
     {en:/five hours.*no common period.*March 19.*at least one shared slot/u,
     ko:/다섯 시간.*같은 운의 같은 자리.*3월 19일.*적어도 한 자리/u,
     ja:/5時間.*位置は重なりません.*3月19日.*少なくとも一つ/u})[lang];
    await lesson.filter({hasText:example}).waitFor();
    await lesson.locator('a').click();
    await settled(p,lang);
    const banner=p.locator('#worked-timing-example');
    await banner.waitFor({state:'attached'});
    if(directPeriod){
     assert.equal(await banner.locator('a').getAttribute('href'),'ilun.html#conditional-ilun-agreement');
     assert.equal(await p.locator('#birth-date').inputValue(),birthday);
     assert.equal(await p.locator('#birth-time').inputValue(),'');
     assert.equal(await p.locator('#layered-timing-form [name=time]').inputValue(),'21:00');
    }else if(birthday!=='1994-03-18')await p.locator('#birth-date').fill(birthday);
    await p.locator('#chart-form button[type=submit]').click();
    await p.locator('#layered-timing-form button[type=submit]').click();
    const compare=p.locator('#personal-timing-comparison');
    if(!await compare.evaluate(e=>e.open))await compare.locator(':scope > summary').click();
    if(directPeriod){
     assert.equal(await compare.locator('[name=comparisonDate]').inputValue(),'2027-02-08');
     assert.equal(await compare.locator('[name=comparisonTime]').inputValue(),'02:00');
    }else{
     await compare.locator('[name=comparisonDate]').fill('2027-02-08');
     await compare.locator('[name=comparisonTime]').fill('02:00');
    }
    await compare.locator('form button[type=submit]').click();
    const progress=compare.locator('[data-life-question-progression]');
    await progress.locator('select').first().selectOption('creative-project');
    const section=progress.locator('[data-conditional-question-agreement=creative-project]');
    if(birthday==='1994-03-18'){
     const split=section.locator('[data-conditional-split-factors]');
     assert.match(await split.locator(':scope > summary').innerText(),{en:/separate birth cases/u,ko:/서로 다른 명식 후보/u,ja:/別々の命式候補/u}[lang]);
     await split.locator(':scope > summary').click();
     const pair=split.locator('[data-conditional-split-pair="tools-and-learning:schedule-obligations"]');
     assert.equal(await pair.getAttribute('data-elapsed-ms'),'18000000');
     assert.deepEqual(await pair.locator('time').evaluateAll(t=>t.map(x=>x.dateTime)),[
      '2027-02-07T12:00:00.000Z','2027-02-07T17:00:00.000Z',
     ]);
     assert.match(await pair.innerText(),{en:/Gap.*Gye/su,ko:/갑.*계/su,ja:/甲.*癸/su}[lang]);
     assert.ok(await split.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
     const joint=section.locator('[data-conditional-joint-cases]');
     await joint.locator(':scope > summary').click();
     const row=joint.locator('[data-conditional-joint-pair="making-and-sharing:schedule-obligations"] [data-confirmed-cases]');
     assert.equal(await row.count(),1);
     assert.deepEqual(await row.evaluate(e=>[e.dataset.confirmedCases,e.dataset.excludedCases,e.dataset.unresolvedCases]),['1','1','0']);
     assert.match(await row.innerText(),{en:/Confirmed: 1.*Ruled out: 1.*Unresolved: 0/su,ko:/성립 1개.*불성립 1개.*미확인 0개/su,
      ja:/成立 1件.*不成立 1件.*未確認 0件/su}[lang]);
     assert.ok(await joint.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
     const sourcePeriods=section.locator('[data-conditional-pair-periods]');
     await sourcePeriods.locator(':scope > summary').click();
     const sourcePair=sourcePeriods.locator('[data-conditional-period-pair="making-and-sharing:project-resources"]');
     const intervals=sourcePair.locator('[data-conditional-pair-period-interval]');
     assert.equal(await intervals.count(),2);
     const independent=sourcePair.locator('[data-conditional-across-case-periods=none]');
     assert.equal(await independent.count(),2);
     assert.match(await independent.first().innerText(),{en:/No single period supplies both factors/u,ko:/두 단서가 함께 나오는 운은 없습니다/u,ja:/手がかりがそろう運はありません/u}[lang]);
     const gap=sourcePair.locator('[data-conditional-pair-period-stem=Gap]');
     const gye=sourcePair.locator('[data-conditional-pair-period-stem=Gye]');
     assert.deepEqual(await gap.evaluateAll(es=>es.map(e=>e.dataset.commonPeriods)),['seun','seun,ilun']);
     assert.deepEqual(await gye.evaluateAll(es=>es.map(e=>e.dataset.sourceState)),['different-periods-only','different-periods-only']);
     assert.match(await gap.last().innerText(),{en:/Same period: Seun, Ilun/u,ko:/같은 운: 세운, 일운/u,ja:/同じ運：年運・日運/u}[lang]);
     assert.ok(await sourcePeriods.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
    }
    const factor=section.locator('[data-conditional-agreement-factor=making-and-sharing]');
    const details=factor.locator('[data-conditional-origin-agreement=making-and-sharing]');
    const title={en:'Did the evidence come from the same places?',ko:'근거가 같은 자리에서 나왔나요?',ja:'根拠は同じ位置から出ていますか？'}[lang];
    assert.equal(await details.locator(':scope > summary').innerText(),title);
    assert.equal(await factor.getAttribute('data-all-ms'),'18000000');
    await details.locator(':scope > summary').click();
    assert.equal(await details.locator('[data-conditional-origin-state='+state+']').getAttribute('data-elapsed-ms'),'18000000');
    const slot=details.locator('[data-conditional-shared-origin="seun:visible"]');
    if(state==='sharedSlotMs'){
     assert.equal(await slot.getAttribute('data-elapsed-ms'),'18000000');
     assert.match(await slot.innerText(),{en:/Seun.*visible stem/u,ko:/세운.*천간/u,ja:/年運.*天干/u}[lang]);
     assert.equal(await details.locator('[data-conditional-shared-origin="ilun:visible"]').getAttribute('data-elapsed-ms'),'7200000');
    }else{
     assert.equal(await details.locator('[data-conditional-shared-origin]').count(),0);
    }
    const only=details.locator('[data-conditional-period-only=differentSlot]');
    if(birthday==='1994-03-10'){
     assert.equal(await only.getAttribute('data-elapsed-ms'),'18000000');
     assert.match(await only.innerText(),{en:/Same period, different supporting positions/u,ko:/같은 운에서.*자리는 다릅니다/u,ja:/同じ運の中で根拠の位置が異なります/u}[lang]);
     assert.equal(await details.locator('[data-conditional-shared-period=seun]').getAttribute('data-elapsed-ms'),'18000000');
     assert.equal(await details.locator('[data-conditional-shared-period=ilun]').getAttribute('data-elapsed-ms'),'10800000');
     const timeline=details.locator('[data-conditional-source-runs]');
     await timeline.locator(':scope > summary').click();
     const runs=timeline.locator('[data-conditional-source-run]');
     assert.deepEqual(await runs.evaluateAll(rows=>rows.map(row=>[
      row.dataset.commonPeriods,row.dataset.elapsedMs,...[...row.querySelectorAll('time')].map(t=>t.dateTime)])),[
      ['seun','7200000','2027-02-07T12:00:00.000Z','2027-02-07T14:00:00.000Z'],
      ['seun,ilun','10800000','2027-02-07T14:00:00.000Z','2027-02-07T17:00:00.000Z'],
     ]);
     assert.match(await runs.last().innerText(),{en:/GMT\+9.*Seun, Ilun/su,ko:/GMT\+9.*세운, 일운/su,ja:/GMT\+9.*年運・日運/su}[lang]);
     assert.ok(await timeline.evaluate(e=>e.scrollWidth<=e.clientWidth+1));

     const year=details.locator('[data-conditional-shared-period=seun]');
     await year.locator('summary').click();
     const profile=year.locator('[data-conditional-period-position-profile]');
     assert.equal(await profile.getAttribute('data-elapsed-ms'),'18000000');
     const eul=profile.locator('[data-conditional-period-position=Eul]'),byeong=profile.locator('[data-conditional-period-position=Byeong]');
     assert.equal(await eul.getAttribute('data-slots'),'visible');
     assert.equal(await byeong.getAttribute('data-slots'),'principal');
     assert.equal(await eul.innerText(),{en:'visible stem',ko:'천간',ja:'天干'}[lang]);
     assert.equal(await byeong.innerText(),{en:'principal hidden stem',ko:'지장간 본기',ja:'蔵干の本気'}[lang]);
    }else{
     assert.equal(await only.count(),0);
    }
   }
  }finally{await c.close();}
 }
 console.log('Conditional Timing distinguishes five hours of shared focus with either common or different evidence slots in all three languages.');
 // Cross-case period agreement, including when each case has the same named source.
 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const c=await browser.newContext({viewport:{width,height:850}});
  try{
   await c.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await c.newPage();
   await p.goto(base+'/timing.html?example=timing-common-period-different-slots');await settled(p,lang);
   await p.locator('#birth-date').fill('1994-01-02');
   assert.equal(await p.locator('#birth-time').inputValue(),'');
   await p.locator('#chart-form button[type=submit]').click();
   const observation=p.locator('#layered-timing-form');
   await observation.locator('[name=date]').fill('2027-02-07');
   await observation.locator('[name=time]').fill('21:00');
   await observation.locator('button[type=submit]').click();
   const compare=p.locator('#personal-timing-comparison');
   if(!await compare.evaluate(e=>e.open))await compare.locator(':scope > summary').click();
   await compare.locator('[name=comparisonDate]').fill('2027-02-08');
   await compare.locator('[name=comparisonTime]').fill('02:00');
   await compare.locator('form button[type=submit]').click();
   const progress=compare.locator('[data-life-question-progression]');
   await progress.locator('select').first().selectOption('resource-commitment');
   const source=progress.locator('[data-conditional-question-agreement=resource-commitment] [data-conditional-pair-periods]');
   await source.locator(':scope > summary').click();
   const intervals=source.locator('[data-conditional-period-pair="resource-allocation:fixed-obligations"] [data-conditional-pair-period-interval]');
   assert.equal(await intervals.count(),1);
   assert.deepEqual(await intervals.locator('time').evaluateAll(nodes=>nodes.map(x=>x.dateTime)),[
    '2027-02-07T12:00:00.000Z','2027-02-07T17:00:00.000Z',
   ]);
   const shared=intervals.locator('[data-conditional-across-case-periods=shared][data-shared-periods=wolun]');
   const copy={en:/every birth case in: Wolun/u,ko:/모든 명식 후보에서 두 단서가 함께 나오는 운: 월운/u,ja:/全候補で二つの手がかりがそろう運：月運/u};
   assert.match(await shared.innerText(),copy[lang]);
   assert.equal(await intervals.locator('[data-conditional-pair-period-stem][data-common-periods=wolun]').count(),2);
   const next={en:'ja',ko:'en',ja:'ko'}[lang];
   await p.locator('#site-locale').selectOption(next);await settled(p,next);
   assert.match(await shared.innerText(),copy[next]);
  }finally{await c.close();}
 }
 console.log('Conditional Timing proves a common Wolun across distinct birth cases and preserves exact bounds in all three languages.');

 // The guide below owns the six-context result and locale-switch matrix.
 // Keep the different path once: a user can replace a preset with entered
 // birth and observation values without the original preset overriding them.
 {
  const lang='en',c=await browser.newContext({viewport:{width:320,height:850}});
  try{
   await c.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await c.newPage();
   await p.goto(base+'/timing.html?example=timing-common-period-different-slots');await settled(p,lang);
   const birth=p.locator('#birth-date');
   assert.equal(await birth.inputValue(),'1994-03-10');
   await birth.fill('1994-01-31');
   assert.equal(await p.locator('#birth-time').inputValue(),'');
   await p.locator('#chart-form button[type=submit]').click();
   const observation=p.locator('#layered-timing-form');
   await observation.locator('[name=date]').fill('2024-01-19');
   await observation.locator('[name=time]').fill('22:00');
   await observation.locator('button[type=submit]').click();
   const compare=p.locator('#personal-timing-comparison');
   if(!await compare.evaluate(e=>e.open))await compare.locator(':scope > summary').click();
   await compare.locator('[name=comparisonDate]').fill('2024-01-21');
   await compare.locator('[name=comparisonTime]').fill('03:00');
   await compare.locator('form button[type=submit]').click();
   const progress=compare.locator('[data-life-question-progression]');
   await progress.locator('select').first().selectOption('shared-commitments');
   const source=progress.locator('[data-conditional-question-agreement=shared-commitments] [data-conditional-pair-day-basis]');
   const intervals=source.locator('[data-conditional-day-basis-pair="support-available:pressure-or-boundaries"] [data-conditional-day-basis-interval]');
   assert.deepEqual(await intervals.locator('time').evaluateAll(nodes=>nodes.map(x=>x.dateTime)),[
    '2024-01-19T13:00:00.000Z','2024-01-19T14:00:00.000Z',
   ]);
   assert.equal(await intervals.locator('[data-conditional-day-basis-stem=Mu] [data-conditional-ilun-witness][data-role=direct-resource]').count(),1);
  }finally{await c.close();}
 }
 console.log('Timing accepts manual edits to a preset and shows the expected daily witness.');


 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const c=await browser.newContext({viewport:{width,height:850}});
  try{
   await c.addInitScript(l=>{if(!localStorage.getItem('jeong.site.locale'))localStorage.setItem('jeong.site.locale',l);},lang);
   const p=await c.newPage();
   await p.goto(base+'/ilun.html#conditional-ilun-witness');await settled(p,lang);
   const lesson=p.locator('#conditional-ilun-witness');
   const title={en:/daily role.*one possible chart/u,ko:/명식 후보에 따라 일운이 필요한/u,ja:/日運が必要かどうかは命式候補/u};
   assert.match(await lesson.locator('h2').innerText(),title[lang]);
   await lesson.locator('a[href*="example=timing-ilun-witness"]').click();await settled(p,lang);
   assert.equal(await p.locator('#birth-date').inputValue(),'1994-01-31');
   assert.equal(await p.locator('#birth-time').inputValue(),'');
   assert.ok(await p.locator('#birth-time-unknown').isChecked());
   await p.locator('#chart-form button[type=submit]').click();
   const observation=p.locator('#layered-timing-form');
   assert.equal(await observation.locator('[name=date]').inputValue(),'2024-01-19');
   assert.equal(await observation.locator('[name=time]').inputValue(),'22:00');
   await observation.locator('button[type=submit]').click();
   const compare=p.locator('#personal-timing-comparison');
   if(!await compare.evaluate(e=>e.open))await compare.locator(':scope > summary').click();
   assert.equal(await compare.locator('[name=comparisonDate]').inputValue(),'2024-01-21');
   assert.equal(await compare.locator('[name=comparisonTime]').inputValue(),'03:00');
   await compare.locator('form button[type=submit]').click();
   const progress=compare.locator('[data-life-question-progression]');
   await progress.locator('select').first().selectOption('shared-commitments');
   const source=progress.locator('[data-conditional-question-agreement=shared-commitments] [data-conditional-pair-day-basis]');
   await source.locator(':scope > summary').click();
   const intervals=source.locator('[data-conditional-day-basis-pair="support-available:pressure-or-boundaries"] [data-conditional-day-basis-interval]');
   assert.equal(await intervals.count(),1);
   assert.deepEqual(await intervals.locator('time').evaluateAll(nodes=>nodes.map(x=>x.dateTime)),[
    '2024-01-19T13:00:00.000Z','2024-01-19T14:00:00.000Z',
   ]);
   const daily=intervals.locator('[data-conditional-day-basis-stem=Mu][data-scope-status=focus-needs-day]');
   const monthly=intervals.locator('[data-conditional-day-basis-stem=Jeong][data-scope-status=without-day]');
   const dailyCopy={en:/needs Ilun/u,ko:/일운이 필요/u,ja:/日運が必要/u};
   const monthlyCopy={en:/without Ilun/u,ko:/세운·월운만으로/u,ja:/年運と月運だけ/u};
   assert.match(await daily.innerText(),dailyCopy[lang]);
   assert.match(await monthly.innerText(),monthlyCopy[lang]);
   const witness=daily.locator('[data-conditional-ilun-witness="support-available"][data-slot=principal][data-role=direct-resource][data-stem=Jeong]');
   assert.equal(await witness.count(),1);
   assert.equal(await monthly.locator('[data-conditional-ilun-witness]').count(),0);
   const witnessCopy={en:/[Pp]rincipal hidden stem.*Direct Resource Jeong/u,ko:/지장간 본기.*정인.*정/u,ja:/蔵干の本気.*印綬.*丁/u};
   assert.match(await witness.innerText(),witnessCopy[lang]);
   const next={en:'ja',ko:'en',ja:'ko'}[lang];
   await p.locator('#site-locale').selectOption(next);await settled(p,next);
   assert.match(await daily.innerText(),dailyCopy[next]);
   assert.match(await witness.innerText(),witnessCopy[next]);
   assert.ok(await source.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
   await source.locator('a[href="ilun.html#conditional-ilun-witness"]').click();await settled(p,next);
   assert.match(await lesson.locator('h2').innerText(),title[next]);
  }finally{await c.close();}
 }
 console.log('The worked Ilun lesson restores both observations and the exact daily witness in all six contexts.');


 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const c=await browser.newContext({viewport:{width,height:850}});
  try{
   await c.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await c.newPage();await p.goto(base+'/timing.html');await settled(p,lang);
   await p.locator('#birth-date').fill('1994-03-09');await p.locator('#birth-time').fill('10:10');
   await p.locator('#chart-form .chart-settings-open').click();
   const birthSettings=p.locator('#chart-settings');
   await birthSettings.locator('[name=dayRule]').selectOption('midnight');
   await birthSettings.locator('.chart-settings-apply').click();
   const apply=p.locator('#chart-form button[type=submit]');if(await apply.isVisible())await apply.click();
   const f=p.locator('#layered-timing-form');
   await f.locator('[name=date]').fill('2025-03-03');await f.locator('[name=time]').fill('01:00');
   await f.locator('button[type=submit]').click();
   const compare=p.locator('#personal-timing-comparison');
   if(!await compare.evaluate(e=>e.open))await compare.locator(':scope > summary').click();
   await compare.locator('[name=comparisonDate]').fill('2025-03-05');await compare.locator('[name=comparisonTime]').fill('23:00');
   await compare.locator('form button[type=submit]').click();
   const progress=compare.locator('[data-life-question-progression]');
   await progress.locator('select').first().selectOption('career-transition');
   const occupied=progress.locator('[data-occupied-question-evidence="career-transition"]');
   await occupied.evaluate(e=>{for(let x=e;x;x=x.parentElement)if(x.tagName==='DETAILS')x.open=true;});
   const h=occupied.locator('[data-question-role-handoffs]');
   await h.locator(':scope > summary').click();
   const changed=h.locator('[data-question-role-handoff=preparation][data-handoff-source="ilun:visible"][data-role-before=indirect-resource][data-role-after=direct-resource]');
   const check=h.locator('[data-question-role-handoff=new-requirements][data-handoff-source="ilun:principal"][data-role-before=seven-killings][data-role-after=direct-officer]');
   for(const target of [changed,check])assert.equal(await target.locator('time').getAttribute('datetime'),'2025-03-04T15:00:00.000Z');
   assert.match(await h.locator(':scope > summary').innerText(),{en:/same factor, a different Ten God/u,ko:/같은 단서.*십성이 바뀌는/u,ja:/同じ手がかり.*通変星が変わる/u}[lang]);
   assert.deepEqual(await changed.locator('a').evaluateAll(es=>es.map(e=>e.getAttribute('href'))),['ten-gods.html#indirect-resource','ten-gods.html#direct-resource']);
   assert.ok(await h.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
  }finally{await c.close();}
 }
 console.log('Timing continuing factor with a Ten God handoff: all six locale/width checks');

 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const ctx=await browser.newContext({viewport:{width,height:900}});
  try{
   await ctx.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await ctx.newPage();p.setDefaultTimeout(12000);
   await p.goto(base+'/timing.html');await settled(p,lang);
   await p.locator('#birth-date').fill('1994-03-09');await p.locator('#birth-time').fill('10:10');
   await p.locator('#chart-form .chart-settings-open').click();
   const birthSettings=p.locator('#chart-settings');
   await birthSettings.locator('[name=dayRule]').selectOption('midnight');
   await birthSettings.locator('.chart-settings-apply').click();
   const apply=p.locator('#chart-form button[type=submit]');if(await apply.isVisible())await apply.click();
   const f=p.locator('#layered-timing-form'),comparison=p.locator('#personal-timing-comparison');
   const progress=comparison.locator('[data-life-question-progression]');
   const occupied=progress.locator('[data-occupied-question-evidence="creative-project"]');
   const role=occupied.locator('[data-occupied-question-factor=schedule-obligations][data-role=direct-officer]');
   const runs=role.locator('[data-occupied-question-runs="2"]'),gap=runs.locator('[data-occupied-question-gap]');
   const open=async el=>{if(!await el.evaluate(e=>e.open))await el.locator(':scope > summary').click();};
   async function compare(direction){
    await f.locator('[name=date]').fill('2025-03-03');await f.locator('[name=time]').fill('01:00');
    await f.locator('.timing-settings-open').click();
    const settings=f.locator('#timing-observation-settings');
    await settings.locator('[name=direction]').selectOption(direction);
    await settings.locator('.chart-settings-apply').click();
    await f.locator('button[type=submit]').click();
    await open(comparison);
    await comparison.locator('[name=comparisonDate]').fill('2025-03-05');
    await comparison.locator('[name=comparisonTime]').fill('23:00');
    await comparison.locator('form button[type=submit]').click();
    await progress.locator('select').first().selectOption('creative-project');
    await occupied.evaluate(e=>{for(let x=e;x;x=x.parentElement)if(x.tagName==='DETAILS')x.open=true;});
    await open(runs);
   }
   await compare('reverse');
   const coverage=()=>gap.evaluate(e=>[e.dataset.checkedWithoutRoleMs,e.dataset.unresolvedMs]);
   assert.deepEqual(await coverage(),['86400000','0']);
   const yes={en:/checked without this exact Ten God/u,ko:/같은 천간·십성이 없었습니다/u,ja:/同じ干・通変星はありませんでした/u};
   const no={en:/evidence from Daeun is incomplete/u,ko:/대운 근거가 부족해 일치 여부를 확인하지 못했습니다/u,ja:/大運の根拠がそろわず、該当するか確認できませんでした/u};
   assert.match(await gap.innerText(),yes[lang]);
   const next={en:'ko',ko:'ja',ja:'en'}[lang];await p.locator('#site-locale').selectOption(next);await settled(p,next);
   assert.match(await gap.innerText(),yes[next]);assert.equal(await runs.evaluate(e=>e.open),true);
   await compare('skip');
   assert.deepEqual(await coverage(),['0','86400000']);
   assert.match(await gap.innerText(),no[next]);
   assert.equal(await gap.getAttribute('data-unresolved-level'),'daeun');
   assert.doesNotMatch(await gap.innerText(),yes[next]);
   assert.ok(await runs.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
   await assertLanguage(p,next,'timing.html');
  }finally{await ctx.close();}
 }
 console.log('Timing separates verified absence from unchecked intervals between exact role matches in all six contexts.');

 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const ctx=await browser.newContext({viewport:{width,height:900}});
  try{
   await ctx.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await ctx.newPage();p.setDefaultTimeout(12000);
   await p.goto(base+'/timing.html');await settled(p,lang);
   await p.locator('#birth-date').fill('1994-03-09');await p.locator('#birth-time').fill('10:10');
   await p.locator('#chart-form .chart-settings-open').click();
   const birthSettings=p.locator('#chart-settings');
   await birthSettings.locator('[name=dayRule]').selectOption('midnight');
   await birthSettings.locator('.chart-settings-apply').click();
   const apply=p.locator('#chart-form button[type=submit]');if(await apply.isVisible())await apply.click();
   const f=p.locator('#layered-timing-form'),comparison=p.locator('#personal-timing-comparison');
   const progress=comparison.locator('[data-life-question-progression]');
   const occupied=progress.locator('[data-occupied-question-evidence="creative-project"]');
   const role=occupied.locator('[data-occupied-question-factor=schedule-obligations][data-role=direct-officer]');
   const runs=role.locator('[data-occupied-question-edges]'),gap=runs.locator('[data-occupied-question-edge]');
   const open=async el=>{if(!await el.evaluate(e=>e.open))await el.locator(':scope > summary').click();};
   async function compare(direction){
    await f.locator('[name=date]').fill('2025-03-04');await f.locator('[name=time]').fill('01:00');
    await f.locator('.timing-settings-open').click();
    const settings=f.locator('#timing-observation-settings');
    await settings.locator('[name=direction]').selectOption(direction);
    await settings.locator('.chart-settings-apply').click();
    await f.locator('button[type=submit]').click();
    await open(comparison);
    await comparison.locator('[name=comparisonDate]').fill('2025-03-06');
    await comparison.locator('[name=comparisonTime]').fill('23:00');
    await comparison.locator('form button[type=submit]').click();
    await progress.locator('select').first().selectOption('creative-project');
    await occupied.evaluate(e=>{for(let x=e;x;x=x.parentElement)if(x.tagName==='DETAILS')x.open=true;});
    await open(runs);
   }
   await compare('reverse');
   const coverage=()=>gap.evaluateAll(rows=>rows.map(e=>[e.dataset.occupiedQuestionEdge,e.dataset.checkedWithoutRoleMs,e.dataset.unresolvedMs]));
   assert.deepEqual(await coverage(),[['before','82800000','0'],['after','82800000','0']]);
   const yes={en:/checked without this exact Ten God/u,ko:/같은 천간·십성이 없었습니다/u,ja:/同じ干・通変星はありませんでした/u};
   const no={en:/evidence from Daeun is incomplete/u,ko:/대운 근거가 부족해 일치 여부를 확인하지 못했습니다/u,ja:/大運の根拠がそろわず、該当するか確認できませんでした/u};
   assert.match(await gap.first().innerText(),yes[lang]);
   const next={en:'ko',ko:'ja',ja:'en'}[lang];await p.locator('#site-locale').selectOption(next);await settled(p,next);
   assert.match(await gap.first().innerText(),yes[next]);assert.equal(await runs.evaluate(e=>e.open),true);
   await compare('skip');
   assert.deepEqual(await coverage(),[['before','0','82800000'],['after','0','82800000']]);
   assert.match(await gap.first().innerText(),no[next]);
   assert.match(await gap.last().innerText(),no[next]);
   assert.deepEqual(await gap.evaluateAll(rows=>rows.map(e=>e.dataset.unresolvedLevel)),['daeun','daeun']);
   assert.doesNotMatch(await gap.first().innerText(),yes[next]);
   assert.ok(await runs.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
   await assertLanguage(p,next,'timing.html');
  }finally{await ctx.close();}
 }
 console.log('Timing separates checked absence from unavailable evidence at both observation edges in all six contexts.');
 console.log('Timing names the sole unchecked period in exact-role edges and gaps in all six contexts.');
 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const c=await browser.newContext({viewport:{width,height:850}});
  try{
   await c.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await c.newPage();await p.goto(base+'/timing.html');await settled(p,lang);
   await p.locator('#birth-date').fill('1994-03-09');await p.locator('#birth-time').fill('10:10');
   await p.locator('#chart-form .chart-settings-open').click();
   const birthSettings=p.locator('#chart-settings');
   await birthSettings.locator('[name=dayRule]').selectOption('midnight');
   await birthSettings.locator('.chart-settings-apply').click();
   const apply=p.locator('#chart-form button[type=submit]');if(await apply.isVisible())await apply.click();
   const f=p.locator('#layered-timing-form');
   await f.locator('[name=date]').fill('2027-02-03');await f.locator('[name=time]').fill('21:00');
   await f.locator('button[type=submit]').click();
   const compare=p.locator('#personal-timing-comparison');
   if(!await compare.evaluate(e=>e.open))await compare.locator(':scope > summary').click();
   await compare.locator('[name=comparisonDate]').fill('2027-02-05');await compare.locator('[name=comparisonTime]').fill('02:00');
   await compare.locator('form button[type=submit]').click();
   const progress=compare.locator('[data-life-question-progression]');
   await progress.locator('select').first().selectOption('career-transition');
   const occupied=progress.locator('[data-occupied-question-evidence="career-transition"]');
   await occupied.evaluate(e=>{for(let x=e;x;x=x.parentElement)if(x.tagName==='DETAILS')x.open=true;});
   const h=occupied.locator('[data-question-source-handoffs]');
   await h.locator(':scope > summary').click();
   const moved=h.locator('[data-question-source-handoff=resources-for-transition][data-origin-before="wolun:principal"][data-origin-after="seun:principal"]');
   assert.equal(await moved.count(),1);
   assert.equal(await moved.locator('time').getAttribute('datetime'),'2027-02-04T01:46:24.431Z');
   assert.equal(await moved.locator('a').getAttribute('href'),'ten-gods.html#direct-wealth');
   assert.match(await h.locator(':scope > summary').innerText(),{en:/Same stem and Ten God, new source/u,ko:/십성은 그대로.*자리는 바뀜/u,ja:/通変星は同じまま.*位置が変わる/u}[lang]);
   assert.match(await moved.innerText(),{en:/Wolun.*Seun.*could not be checked/iu,ko:/월운.*세운.*확인하지 못한 자리/u,ja:/月運.*年運.*確認できなかった位置/u}[lang]);
   assert.equal(await moved.getAttribute('data-partial'),'true');
   assert.ok(await h.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
   const handoffs=occupied.locator('[data-question-role-handoffs]');
   if(!await handoffs.evaluate(e=>e.open))await handoffs.locator(':scope > summary').click();
   const reentry=handoffs.locator('[data-question-role-handoff=transferable-output] [data-question-role-relocation="principal:visible"][data-role=hurting-officer]');
   assert.equal(await reentry.count(),1);
   const link=reentry.locator('..');
   assert.equal(await link.locator('time').getAttribute('datetime'),'2027-02-04T01:46:24.431Z');
   assert.equal(await link.locator('a[href="ten-gods.html#hurting-officer"]').count(),1);
   const words={en:/was already present in the previous Seun.*After the change/u,ko:/상관은 이전 세운.*이미 있었습니다.*전환 뒤에는/u,
    ja:/傷官は切り替え前の年運.*切り替え後は/u};
   assert.match(await reentry.innerText(),words[lang]);
   const next={en:'ko',ko:'ja',ja:'en'}[lang];await p.locator('#site-locale').selectOption(next);await settled(p,next);
   assert.match(await reentry.innerText(),words[next]);
   assert.ok(await handoffs.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
  }finally{await c.close();}
 }
 console.log('Timing source handoff with an unchanged stem and Ten God: all six locale/width checks');
 console.log('Timing distinguishes a formerly hidden role moving to the visible stem at the same timing level in all six contexts.');

 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const c=await browser.newContext({viewport:{width,height:850}});
  try{
   await c.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await c.newPage();await p.goto(base+'/timing.html');await settled(p,lang);
   await p.locator('#birth-date').fill('1994-03-09');await p.locator('#birth-time').fill('10:10');
   await p.locator('#chart-form .chart-settings-open').click();
   const birthSettings=p.locator('#chart-settings');
   await birthSettings.locator('[name=dayRule]').selectOption('midnight');
   await birthSettings.locator('.chart-settings-apply').click();
   const apply=p.locator('#chart-form button[type=submit]');if(await apply.isVisible())await apply.click();
   const f=p.locator('#layered-timing-form'),comp=p.locator('#personal-timing-comparison');
   const progress=comp.locator('[data-life-question-progression]');
   const open=async e=>{if(!await e.evaluate(x=>x.open))await e.locator(':scope > summary').click();};
   const compare=async direction=>{
    await f.locator('[name=date]').fill('2025-03-03');await f.locator('[name=time]').fill('21:00');
    await f.locator('.timing-settings-open').click();
    const settings=f.locator('#timing-observation-settings');
    await settings.locator('[name=direction]').selectOption(direction);
    await settings.locator('.chart-settings-apply').click();
    await f.locator('button[type=submit]').click();
    await open(comp);
    await comp.locator('[name=comparisonDate]').fill('2025-03-06');
    await comp.locator('[name=comparisonTime]').fill('02:00');
    await comp.locator('form button[type=submit]').click();
   };
   const row=async(question,factor,where,role)=>{
    await progress.locator('select').first().selectOption(question);
    const occupied=progress.locator('[data-occupied-question-evidence="'+question+'"]');
    await occupied.evaluate(e=>{for(let x=e;x;x=x.parentElement)if(x.tagName==='DETAILS')x.open=true;});
    const panel=occupied.locator('[data-question-role-handoffs]');await open(panel);
    const entry=panel.locator('[data-question-role-handoff="'+factor+'"][data-handoff-source="'+where+'"][data-role-after="'+role+'"]');
    assert.equal(await entry.count(),1);
    return entry;
   };
   await compare('reverse');
   const day=await row('career-transition','preparation','ilun:visible','direct-resource');
   assert.equal(await day.locator('time').getAttribute('datetime'),'2025-03-04T15:00:00.000Z');
   assert.equal(await day.getAttribute('data-role-before'),'indirect-resource');
   const dayNote=day.locator('[data-question-role-retained-at="daeun:principal"]');
   const prose={en:/Direct Resource.*Ilun.*Daeun.*before and after/u,ko:/일운.*정인.*대운.*전후 모두/u,ja:/印綬.*日運.*前後とも大運/u};
   assert.match(await dayNote.innerText(),prose[lang]);
   assert.ok(await dayNote.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
   const next={en:'ko',ko:'ja',ja:'en'}[lang];await p.locator('#site-locale').selectOption(next);await settled(p,next);
   assert.match(await dayNote.innerText(),prose[next]);
   const both=await row('shared-commitments','shared-pace','wolun:principal','rival');
   const outgoing=both.locator('[data-question-role-outgoing-at="daeun:visible"]');
   const outgoingProse={en:/Peer.*Wolun.*Daeun/u,ko:/월운.*비견.*대운.*남아/u,ja:/月運.*比肩.*大運.*残り/u};
   assert.match(await outgoing.innerText(),outgoingProse[next]);
   assert.equal(await both.locator('[data-question-role-retained-at="seun:visible"]').count(),1);
   assert.ok(await outgoing.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
   const occupied=progress.locator('[data-occupied-question-evidence="shared-commitments"]');
   const branch=occupied.locator('details[data-question-branch-overlap]').first();await open(branch);
   const inputs=branch.locator('.analysis-controls select');
   await inputs.nth(0).selectOption('shared-pace');await inputs.nth(1).selectOption('daeun:Ja:six-clash');
   const edge=branch.locator('[data-question-branch-role-edge="2025-03-05T08:07:17.119Z"]');
   assert.equal(await edge.getAttribute('data-changed-slot'),'wolun:principal');
   assert.equal(await edge.getAttribute('data-outgoing'),'daeun:visible');
   assert.equal(await edge.getAttribute('data-incoming'),'seun:visible');
   const words={en:/Daeun.*clash.*remains.*Wolun.*Peer.*Rival/u,ko:/대운.*충.*계속 성립.*월운.*비견.*겁재/u,ja:/大運.*冲.*引き続き.*月運.*比肩.*劫財/u};
   assert.match(await edge.innerText(),words[next]);
   await p.locator('#site-locale').selectOption(lang);await settled(p,lang);
   assert.match(await edge.innerText(),words[lang]);
   await inputs.nth(2).selectOption('year-month-day');
   assert.equal(await edge.count(),0);
   await inputs.nth(2).selectOption('all-periods');
   assert.equal(await edge.count(),1);
   await p.locator('#site-locale').selectOption(next);await settled(p,next);
   await compare('skip');
   assert.equal(await (await row('career-transition','preparation','ilun:visible','direct-resource')).locator('[data-question-role-retained-at]').count(),0);
   const monthly=await row('shared-commitments','shared-pace','wolun:principal','rival');
   assert.equal(await monthly.locator('time').getAttribute('datetime'),'2025-03-05T08:07:17.119Z');
   const year=monthly.locator('[data-question-role-retained-at="seun:visible"]');
   assert.equal(await year.count(),1);assert.ok(await year.isVisible());
   assert.equal(await monthly.locator('[data-question-role-outgoing-at]').count(),0);
   await assertLanguage(p,next,'timing.html');
  }finally{await c.close();}
 }
 console.log('Timing distinguishes a new slot from the same incoming role still carried by another level in all six contexts.');
 console.log('Timing distinguishes both same-boundary retained roles at separate longer levels in all six contexts.');
 console.log('Timing links a retained branch clash to the exact continuing roles around a monthly handoff in all six contexts.');
 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const c=await browser.newContext({viewport:{width,height:850}});
  try{
   await c.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await c.newPage();await p.goto(base+'/timing.html');await settled(p,lang);
   await p.locator('#birth-date').fill('1997-01-18');await p.locator('#birth-time').fill('10:10');
   await p.locator('#chart-form .chart-settings-open').click();
   const birthSettings=p.locator('#chart-settings');
   await birthSettings.locator('[name=dayRule]').selectOption('midnight');
   await birthSettings.locator('.chart-settings-apply').click();
   const apply=p.locator('#chart-form button[type=submit]');if(await apply.isVisible())await apply.click();
   const f=p.locator('#layered-timing-form'),comp=p.locator('#personal-timing-comparison');
   const progress=comp.locator('[data-life-question-progression]');
   const open=async e=>{if(!await e.evaluate(x=>x.open))await e.locator(':scope > summary').click();};
   const compare=async direction=>{
    await f.locator('[name=date]').fill('2024-06-18');await f.locator('[name=time]').fill('19:00');
    await f.locator('.timing-settings-open').click();
    const settings=f.locator('#timing-observation-settings');
    await settings.locator('[name=direction]').selectOption(direction);
    await settings.locator('.chart-settings-apply').click();
    await f.locator('button[type=submit]').click();
    await open(comp);
    await comp.locator('[name=comparisonDate]').fill('2024-06-21');
    await comp.locator('[name=comparisonTime]').fill('19:00');
    await comp.locator('form button[type=submit]').click();
   };

   await compare('forward');
   const panel=comp.locator('[data-contextual-role-changes]');
   await panel.evaluate(e=>{for(let x=e;x;x=x.parentElement)if(x.tagName==='DETAILS')x.open=true;});
   const row=panel.locator('[data-contextual-role-change-period=ilun] [data-contextual-role-change-position=month][data-change=new-paired-evidence]');
   const note=row.locator('[data-contextual-role-retained-levels]');
   assert.equal(await note.getAttribute('data-contextual-role-retained-levels'),'daeun,seun');
   assert.equal(await row.locator('a[href="ten-gods.html#indirect-resource"]').count(),1);
   assert.equal(await row.locator('a[href="natal-interactions.html#six-break"]').count(),1);
   const words={en:/added in Ilun.*Daeun.*Seun.*both observations/u,ko:/일운에서.*새로 나타나지만.*대운.*세운.*두 시점 모두/u,ja:/日運に.*新たに現れますが.*大運.*年運.*両時点/u};
   assert.match(await note.innerText(),words[lang]);
   const next={en:'ko',ko:'ja',ja:'en'}[lang];await p.locator('#site-locale').selectOption(next);await settled(p,next);
   assert.match(await note.innerText(),words[next]);
   assert.ok(await note.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
   await compare('skip');
   await panel.evaluate(e=>{for(let x=e;x;x=x.parentElement)if(x.tagName==='DETAILS')x.open=true;});
   assert.equal(await note.getAttribute('data-contextual-role-retained-levels'),'seun');
  }finally{await c.close();}
 }
 console.log('Timing retains an exact natal role and sign rule in longer levels when the daily witness changes in all six contexts.');
 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const c=await browser.newContext({viewport:{width,height:850}});
  try{
   await c.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await c.newPage();await p.goto(base+'/timing.html');await settled(p,lang);
   await p.locator('#birth-date').fill('1994-03-18');await p.locator('#birth-time').fill('10:10');
   await p.locator('#chart-form .chart-settings-open').click();
   const birthSettings=p.locator('#chart-settings');
   await birthSettings.locator('[name=dayRule]').selectOption('midnight');
   await birthSettings.locator('.chart-settings-apply').click();
   const apply=p.locator('#chart-form button[type=submit]');if(await apply.isVisible())await apply.click();
   const f=p.locator('#layered-timing-form'),comp=p.locator('#personal-timing-comparison');
   const progress=comp.locator('[data-life-question-progression]');
   const open=async e=>{if(!await e.evaluate(x=>x.open))await e.locator(':scope > summary').click();};
   const compare=async direction=>{
    await f.locator('[name=date]').fill('2024-08-01');await f.locator('[name=time]').fill('19:00');
    await f.locator('.timing-settings-open').click();
    const settings=f.locator('#timing-observation-settings');
    await settings.locator('[name=direction]').selectOption(direction);
    await settings.locator('.chart-settings-apply').click();
    await f.locator('button[type=submit]').click();
    await open(comp);
    await comp.locator('[name=comparisonDate]').fill('2024-08-11');
    await comp.locator('[name=comparisonTime]').fill('19:00');
    await comp.locator('form button[type=submit]').click();
   };

   await compare('forward');
   const panel=comp.locator('[data-contextual-role-changes]');
   await panel.evaluate(e=>{for(let x=e;x;x=x.parentElement)if(x.tagName==='DETAILS')x.open=true;});
   const row=panel.locator('[data-contextual-role-change-period=ilun] [data-contextual-role-change-position=year][data-change=new-paired-evidence]');
   const note=row.locator('[data-contextual-role-earlier-levels]');
   assert.equal(await note.getAttribute('data-contextual-role-earlier-levels'),'wolun');
   assert.equal(await row.locator('a[href="ten-gods.html#seven-killings"]').count(),1);
   assert.equal(await row.locator('a[href="natal-interactions.html#six-break"]').count(),1);
   const words={en:/first observation.*Wolun.*newly present in Ilun.*interval between the dates is not established/u,ko:/첫 조회.*월운.*일운에서 새로 확인.*계속 유지됐는지는 알 수 없습니다/u,ja:/最初の照会.*月運.*日運で新たに確認.*両時点の間で続いていたかは確認していません/u};
   assert.match(await note.innerText(),words[lang]);
   const next={en:'ko',ko:'ja',ja:'en'}[lang];await p.locator('#site-locale').selectOption(next);await settled(p,next);
   assert.match(await note.innerText(),words[next]);
   assert.ok(await note.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
   await compare('skip');
   await panel.evaluate(e=>{for(let x=e;x;x=x.parentElement)if(x.tagName==='DETAILS')x.open=true;});
   assert.equal(await note.getAttribute('data-contextual-role-earlier-levels'),'wolun');
  }finally{await c.close();}
 }
 console.log('Timing identifies an earlier source level for the same newly observed natal role and complete structural evidence in all six contexts.');
 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const c=await browser.newContext({viewport:{width,height:850}});
  try{
   await c.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await c.newPage();await p.goto(base+'/timing.html');await settled(p,lang);
   await p.locator('#birth-date').fill('1994-03-18');await p.locator('#birth-time').fill('10:10');
   await p.locator('#chart-form .chart-settings-open').click();
   const birthSettings=p.locator('#chart-settings');
   await birthSettings.locator('[name=dayRule]').selectOption('midnight');
   await birthSettings.locator('.chart-settings-apply').click();
   const apply=p.locator('#chart-form button[type=submit]');if(await apply.isVisible())await apply.click();
   const f=p.locator('#layered-timing-form'),comp=p.locator('#personal-timing-comparison');
   const progress=comp.locator('[data-life-question-progression]');
   const open=async e=>{if(!await e.evaluate(x=>x.open))await e.locator(':scope > summary').click();};
   const compare=async direction=>{
    await f.locator('[name=date]').fill('2024-07-18');await f.locator('[name=time]').fill('19:00');
    await f.locator('.timing-settings-open').click();
    const settings=f.locator('#timing-observation-settings');
    await settings.locator('[name=direction]').selectOption(direction);
    await settings.locator('.chart-settings-apply').click();
    await f.locator('button[type=submit]').click();
    await open(comp);
    await comp.locator('[name=comparisonDate]').fill('2024-07-27');
    await comp.locator('[name=comparisonTime]').fill('19:00');
    await comp.locator('form button[type=submit]').click();
   };

   await compare('forward');
   const panel=comp.locator('[data-contextual-role-changes]');
   await panel.evaluate(e=>{for(let x=e;x;x=x.parentElement)if(x.tagName==='DETAILS')x.open=true;});
   const row=panel.locator('[data-contextual-role-change-period=ilun] [data-contextual-role-change-position=year][data-change=paired-basis-changed]');
   const note=row.locator('[data-contextual-role-replacement-retained]');
   const levels=()=>note.locator('[data-contextual-role-replacement-edge]').evaluateAll(es=>es.map(e=>[e.dataset.contextualRoleReplacementEdge,e.dataset.retainedLevels]));
   assert.deepEqual(await levels(),[['before','wolun'],['after','seun']]);
   assert.equal(await row.locator('a[href="ten-gods.html#seven-killings"]').count(),1);
   assert.equal(await row.locator('a[href="ten-gods.html#direct-officer"]').count(),1);
   assert.equal(await row.locator('a[href="natal-interactions.html#six-break"]').count(),1);
   assert.equal(await row.locator('a[href="natal-interactions.html#six-clash"]').count(),1);
   const words={en:/outgoing evidence in Ilun.*Wolun.*both observations[\s\S]*incoming evidence in Ilun.*Seun.*both observations/u,
    ko:/일운에서 사라진.*월운에서 두 조회 시점 모두[\s\S]*일운에서 새로 나타난.*세운에서 두 조회 시점 모두/u,
    ja:/日運からなくなった.*月運で両時点[\s\S]*日運に新たに現れた.*年運で両時点/u};
   assert.match(await note.innerText(),words[lang]);
   const next={en:'ko',ko:'ja',ja:'en'}[lang];await p.locator('#site-locale').selectOption(next);await settled(p,next);
   assert.match(await note.innerText(),words[next]);
   assert.ok(await note.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
   await compare('skip');
   await panel.evaluate(e=>{for(let x=e;x;x=x.parentElement)if(x.tagName==='DETAILS')x.open=true;});
   assert.deepEqual(await levels(),[['before','wolun'],['after','seun']]);
  }finally{await c.close();}
 }
 console.log('Timing distinguishes retained outgoing and incoming exact natal conjunctions during a period replacement in all six contexts.');

 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const c=await browser.newContext({viewport:{width,height:850}});
  try{
   await c.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await c.newPage();await p.goto(base+'/timing.html');await settled(p,lang);
   const chart=p.locator('#chart-form'),f=p.locator('#layered-timing-form'),out=p.locator('#layered-timing-results');
   const sex=chart.locator('#daeun-sex');
   await chart.locator('[name=zone]').selectOption('Asia/Seoul');
   const enter=async(date,time,selected)=>{
    await chart.locator('#birth-date').fill(date);await chart.locator('#birth-time').fill(time);
    if(await sex.isVisible())await sex.selectOption(selected);
    await chart.locator('.chart-settings-open').click();const bs=chart.locator('#chart-settings');
    if(await sex.isVisible())await sex.selectOption(selected);
    await bs.locator('[name=dayRule]').selectOption('midnight');await bs.locator('.chart-settings-apply').click();
    const apply=chart.locator('button[type=submit]');if(await apply.isVisible())await apply.click();
    assert.equal(await sex.inputValue(),selected);
   };
   const observe=async(mode)=>{
    await f.locator('[name=date]').fill('2040-02-10');await f.locator('[name=time]').fill('10:00');
    await f.locator('[name=observationZone]').selectOption('Asia/Seoul');
    await f.locator('.timing-settings-open').click();const settings=f.locator('#timing-observation-settings');
    await settings.locator('[name=direction]').selectOption(mode);
    await settings.locator('.chart-settings-apply').click();await f.locator('button[type=submit]').click();
   };
   const note=out.locator('[data-timing-natal-solar-minute]');
   await enter('2024-02-04','17:26','male');await observe('');
   assert.equal(await note.getAttribute('data-direction-may-differ'),'true');
   assert.equal(await note.getAttribute('data-daeun-mode'),'birth-rule');
   assert.equal(await note.locator('time').getAttribute('datetime'),'2024-02-04T08:26:49.630Z');
   const words={en:/opposite Daeun direction.*stable across two observations/u,ko:/대운의 순행·역행도 바뀔 수 있습니다.*두 조회 시점/u,ja:/大運の順行・逆行も変わる可能性.*二つの照会時点/u};
   assert.match(await note.innerText(),words[lang]);
   const want={en:/Gap Ja/u,ko:/갑자/u,ja:/甲子/u};
   const observed=out.locator('[data-daeun-observation-period=active]').first();
   assert.match(await observed.innerText(),want[lang]);
   const compare=p.locator('#personal-timing-comparison');
   if(!await compare.evaluate(e=>e.open))await compare.locator(':scope > summary').click();
   await compare.locator('[name=comparisonDate]').fill('2040-02-11');await compare.locator('[name=comparisonTime]').fill('10:00');
   await compare.locator('form button[type=submit]').click();
   const decade=compare.locator('[data-personal-timing-horizon=daeun]');
   assert.equal(await decade.getAttribute('data-change'),'same-signs');
   const next={en:'ko',ko:'ja',ja:'en'}[lang];
   await p.locator('#site-locale').selectOption(next);await settled(p,next);
   assert.match(await note.innerText(),words[next]);assert.ok(await note.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
   await observe('forward');assert.equal(await note.getAttribute('data-daeun-mode'),'manual');assert.equal(await note.getAttribute('data-direction-may-differ'),'false');assert.doesNotMatch(await note.innerText(),words[next]);
   await observe('skip');assert.equal(await note.getAttribute('data-daeun-mode'),'none');assert.equal(await observed.count(),0);
   await enter('2024-02-04','17:27','male');await observe('');
   assert.equal(await note.count(),0);
   const changed={en:/Jeong Myo/u,ko:/정묘/u,ja:/丁卯/u};
   assert.match(await observed.innerText(),changed[next]);
   await enter('2024-03-05','11:22','female');await observe('');
   assert.equal(await note.getAttribute('data-timing-natal-solar-minute'),'month');assert.equal(await note.getAttribute('data-direction-may-differ'),'false');
   await assertLanguage(p,next,'timing.html');
  }finally{await c.close();}
 }
 console.log('Timing distinguishes the birth-minute caveat for traditional, manual and omitted Daeun in all six contexts.');

for(const width of [320,1280]){
 for(const [chosen,stored,newChoice] of [['ko',null,'ja'],['ja','ko','en']]){
  const c=await browser.newContext({viewport:{width,height:850}});
  try{
   const preload=await c.newPage();await preload.goto(base+'/index.html');await settled(preload,'en');
   await preload.evaluate(value=>{
    localStorage.clear();
    if(value){localStorage.setItem('jeong.site.locale',value);localStorage.setItem('jeong.timing.locale',value);}
   },stored);
   await preload.close();
   const p=await c.newPage();
   let release,requested;
   const gate=new Promise(resolve=>release=resolve);
   const initial=new Promise(resolve=>requested=resolve);
   await p.route('**/site-locale-data.json?*',async route=>{requested();await gate;await route.continue();});
   await p.goto(base+'/timing.html?example=timing-question-two-dates&lang='+chosen+'#layered-timing-panel',{waitUntil:'domcontentloaded'});
   await initial;
   assert.ok(await p.evaluate(()=>document.documentElement.hasAttribute('data-site-locale-pending')&&getComputedStyle(document.body).visibility==='hidden'));
   assert.match(await p.locator('html').getAttribute('data-site-locale-pending'),chosen==='ko'?/한국어/u:/日本語/u);
   release();await settled(p,chosen);
   const form=p.locator('#layered-timing-form');
   assert.equal(await p.locator('#birth-date').inputValue(),'1994-03-09');
   assert.equal(await form.locator('[name=date]').inputValue(),'2025-04-03');
   assert.equal(await p.evaluate(()=>location.hash),'#layered-timing-panel');
   assert.deepEqual(await p.evaluate(()=>['jeong.site.locale','jeong.timing.locale'].map(k=>localStorage.getItem(k))),[stored,stored]);
   await form.locator('button[type=submit]').click();
   const compare=p.locator('#personal-timing-comparison');
   if(!await compare.evaluate(e=>e.open))await compare.locator(':scope > summary').click();
   assert.equal(await compare.locator('[name=comparisonDate]').inputValue(),'2025-04-05');
   await p.locator('#site-locale').selectOption(newChoice);await settled(p,newChoice);
   assert.deepEqual(await p.evaluate(()=>['jeong.site.locale','jeong.timing.locale'].map(k=>localStorage.getItem(k))),[newChoice,newChoice]);
   await p.goto(base+'/timing.html');await settled(p,newChoice);
   assert.equal(await p.evaluate(()=>location.search),'');
  }finally{await c.close();}
 }
}
console.log('Shared Timing example passed two locale paths and two widths without first-paint flash or changing saved preferences.');



 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const c=await browser.newContext({viewport:{width,height:850}});
  try{
   await c.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await c.newPage();await p.goto(base+'/relationship.html');await settled(p,lang);
   await p.locator('#birth-date').fill('1994-03-09');await p.locator('#birth-time').fill('');
   const form=p.locator('#relationship-form');
   await form.locator('[name=date]').fill('1998-03-18');await form.locator('[name=time]').fill('10:10');
   await form.locator('button[type=submit]').click();
   const origins=p.locator('[data-relationship-pair-origins]');
   await origins.evaluate(e=>{for(let x=e;x;x=x.parentElement)if(x.tagName==='DETAILS')x.open=true;});
   const start=origins.locator('[name=pairOrigin]');
   const pairs=[['six-harmony','Myo/Sul'],['mutual-punishment','Ja/Myo']];
   for(const swap of [false,true]){
    const [[rule,signs],[other,others]]=swap?[pairs[1],pairs[0]]:pairs;
    await start.selectOption(await start.locator('option[data-pair-origin-rule='+rule+'][data-pair-origin-signs="'+signs+'"]').getAttribute('value'));
    const joint=origins.locator('[data-relationship-joint-origins]');
    await joint.locator(':scope > summary').click();
    const end=joint.locator('[name=jointPairOrigin]');
    await end.selectOption(await end.locator('option[data-joint-pair-rule='+other+'][data-joint-pair-signs="'+others+'"]').getAttribute('value'));
    const row=joint.locator('[data-joint-pair-side=a][data-joint-pair-status=shared-natal-candidate]');
    assert.equal(await row.getAttribute('data-joint-pair-confirmed'),swap?'second':'first');
    assert.equal(await row.locator('[data-joint-pair-hour]').getAttribute('data-joint-pair-hour'),'Gap Ja');
    const confirmed=swap?{en:/second pair is already confirmed/u,ko:/두 번째 관계는 원국에서 이미 확인/u,ja:/二つ目の関係は命式で確認済み/u}:
     {en:/first pair is already confirmed/u,ko:/첫 번째 관계는 원국에서 이미 확인/u,ja:/一つ目の関係は命式で確認済み/u};
    assert.match(await row.innerText(),confirmed[lang]);
    assert.equal(await joint.locator('[data-joint-pair-side=b]').count(),0);
    assert.ok(await joint.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
   }
  }finally{await c.close();}
 }
 console.log('Relationship pairs: confirmed Myo–Sul coexists with conditional Ja–Myo in the same possible chart, both comparison orders and three languages.');



 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const c=await browser.newContext({viewport:{width,height:850}});
  try{
   await c.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await c.newPage();await p.goto(base+'/relationship.html');await settled(p,lang);
   await p.locator('#birth-date').fill('1998-03-18');
   await p.locator('#birth-time').fill('');
   await p.locator('.chart-settings-open').click();
   const settings=p.locator('#chart-settings'),longitude=settings.locator('#birth-longitude-options');
   if(!await longitude.evaluate(e=>e.open))await longitude.locator(':scope > summary').click();
   await longitude.locator('[name=birthLongitude]').fill('0');
   await settings.locator('[name=dayRule]').selectOption('midnight');
   await settings.locator('.chart-settings-apply').click();
   const b=p.locator('#relationship-form');
   await b.locator('[name=date]').fill('1994-03-18');await b.locator('[name=time]').fill('10:10');
   await b.locator('button[type=submit]').click();
   const detail=p.locator('#relationship-joint-cues');await detail.waitFor({state:'attached'});
   await detail.evaluate(e=>{for(let x=e;x;x=x.parentElement)if(x.tagName==='DETAILS')x.open=true;});
   await detail.locator(':scope > button').click();
   const check=async (mount,context)=>{
    const row=mount.locator('[data-relationship-clock-blocker='+context+']');
    assert.equal(await row.getAttribute('lang'),lang);
    const str=await row.innerText();
    assert.match(str,{en:/with longitude correction.*Day stem, Day branch/u,ko:/출생지 경도를 반영하면.*일주 천간, 일주 지지/u,ja:/出生地の経度を反映すると.*日柱の天干、日柱の地支/u}[lang]);
    if(lang!=='en')assert.doesNotMatch(str,/confirmed|Clock|Day stem|Day branch/i);
   };
   await check(detail,'counts');
   for(const [selector,context] of [['#relationship-conditional-roles','roles'],['#relationship-conditional-pair','pair']]){
    const view=p.locator(selector);
    await view.evaluate(e=>{for(let x=e;x;x=x.parentElement)if(x.tagName==='DETAILS')x.open=true;});
    await view.locator('select').first().selectOption({index:1});
    await check(view,context);
   }
  }finally{await c.close();}
 }
 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const c=await browser.newContext({viewport:{width,height:850}});
  try{
   await c.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await c.newPage();
   await p.goto(base+'/relationship.html?example=relationship-staggered-decade-short');await settled(p,lang);
   await p.locator('#relationship-form button[type=submit]').click();
   const context=p.locator('#relationship-timing-context');
   if(!await context.evaluate(el=>el.open))await context.locator(':scope > summary').click();
   await context.locator(':scope > form button[type=submit]').click();
   const window=context.locator('[data-relationship-decade-window=a]');
   const times=await window.locator('time').evaluateAll(nodes=>nodes.map(el=>el.dateTime));
   assert.equal(times.length,2);
   assert.ok(Date.parse(times[0])<Date.parse(times[1]));
   assert.deepEqual(await window.locator('time').count(),2);
   assert.match(await window.innerText(),{en:/Calculated period: .+ up to, but not including, .+\./u,ko:/계산상 적용 기간: .+부터 .+ 직전까지\./u,ja:/計算上の適用期間：.+から.+の直前まで。/u}[lang]);
   if(lang!=='en')assert.doesNotMatch(await window.innerText(),/until|end not included/iu);
  }finally{await c.close();}
 }
 console.log('Relationship modeled Daeun interval preserves both instants and uses natural start/end order in three languages.');
 console.log('Relationship clock blockers explain unchanged results and name the affected natal positions in all three languages.');

 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const ctx=await browser.newContext({viewport:{width,height:850}});
  try{
   await ctx.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await ctx.newPage();p.setDefaultTimeout(10000);
   await p.goto(base+'/relationship-temperature.html#conditional-pairs'); await settled(p,lang);
   const walkthrough=p.locator('#conditional-pairs [data-editorial-copy="native-reviewed-tool-20"]');
   const lessonCopy=await walkthrough.innerText();
   assert.match(lessonCopy,{en:/Check possible rules for this pair/u,ko:/이 두 기둥에서 가능한 관계 보기/u,ja:/この二つの柱で考えられる関係を見る/u}[lang]);
   assert.doesNotMatch(lessonCopy,/Show the calculation details|Check what could match in one unsettled pair/u);
   const start=walkthrough.locator('a');
   assert.equal(await start.getAttribute('href'),'relationship.html?example=relationship-conditional-pair#relationship-panel');
   await start.click();await settled(p,lang);
   assert.equal(await p.locator('#birth-date').inputValue(),'1998-03-18');
   assert.equal(await p.locator('#birth-time').inputValue(),'');
   const form=p.locator('#relationship-form');
   assert.equal(await form.locator('[name=lens]').inputValue(),'partners');
   await form.locator('button[type=submit]').click();
   const unavailable=p.locator('[data-relationship-question-pair=hour-day-branch]');
   assert.equal(await unavailable.getAttribute('data-relationship-question-status'),'unconfirmed');
   const confirmed=p.locator('[data-relationship-question-status]:not([data-relationship-question-status=unconfirmed])');
   const root=p.locator('#relationship-evidence-details'),panel=p.locator('#relationship-conditional-pair');
   const select=panel.locator('select').first();
   const temperature=p.locator('[data-relationship-overview-temperature]'),before=await temperature.innerText();
   assert.equal(await select.inputValue(),'');
   assert.equal(await root.evaluate(el=>el.open),false);
   const action=unavailable.locator('[data-open-relationship-conditional-pair=hour-day]');
   assert.equal(await confirmed.locator('[data-open-relationship-conditional-pair]').count(),0);
   assert.equal(await action.evaluate(el=>el.tagName),'BUTTON');
   assert.equal(await action.getAttribute('href'),null);
   assert.equal(await action.innerText(),{
    en:'Check possible rules for this pair',ko:'이 두 기둥에서 가능한 관계 보기',ja:'この二つの柱で考えられる関係を見る',
   }[lang]);
   await action.focus();await p.keyboard.press('Enter');
   assert.equal(await root.evaluate(el=>el.open),true);
   assert.equal(await panel.evaluate(el=>el.open),true);
   assert.equal(await select.locator(':checked').getAttribute('data-conditional-pair'),'hour-day');
   assert.equal(await select.evaluate(el=>document.activeElement===el),true);
   assert.ok(await panel.locator('[data-conditional-pair-pattern]').count()>0);
   assert.equal(await unavailable.getAttribute('data-relationship-question-status'),'unconfirmed');
   assert.equal(await temperature.innerText(),before);
   assert.ok(await panel.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
   await panel.locator(':scope > summary').click();
   await action.focus();await p.keyboard.press('Space');
   assert.equal(await panel.evaluate(el=>el.open),true);
   assert.equal(await select.evaluate(el=>document.activeElement===el),true);
   assert.equal(await temperature.innerText(),before);
   await p.locator('#birth-time').fill('10:10');
   await form.locator('button[type=submit]').click();
   assert.ok(await confirmed.count()>0);
   assert.equal(await p.locator('[data-open-relationship-conditional-pair]').count(),0);
   assert.equal(await panel.count(),0);
  }finally{await ctx.close();}
 }
 console.log('The relationship lesson opens its fictional preset and the native button selects the same conditional pair with Enter and Space.');

 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const c=await browser.newContext({viewport:{width,height:850}});
  try{
   await c.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await c.newPage();
   await p.goto(base+'/relationship-temperature.html#joint-cue-same-positions');await settled(p,lang);
   const lesson=p.locator('#joint-cue-same-positions');
   assert.match(await lesson.innerText(),{en:/Six Harm.*Six Clash/u,ko:/협력 4건, 조율 6건.*삼형/u,ja:/協力4件・調整6件.*六害.*六冲/u}[lang]);
   await lesson.locator('a').click();await settled(p,lang);
   assert.equal(await p.locator('#birth-date').inputValue(),'1998-03-18');
   assert.equal(await p.locator('#birth-time').inputValue(),'');
   assert.ok(await p.locator('#birth-time-unknown').isChecked());
   const b=p.locator('#relationship-form');
   assert.equal(await b.locator('[name=date]').inputValue(),'1994-05-10');
   assert.equal(await b.locator('[name=time]').inputValue(),'10:10');
   assert.equal(await p.locator('#worked-relationship-example a').getAttribute('href'),'relationship-temperature.html#joint-cue-same-positions');
   await b.locator('button[type=submit]').click();
   const detail=p.locator('#relationship-joint-cues');await detail.waitFor({state:'attached'});
   await detail.evaluate(e=>{for(let x=e;x;x=x.parentElement)if(x.tagName==='DETAILS')x.open=true;});
   await detail.locator(':scope > button').click();
   const outcome=detail.locator('[data-joint-cue-counts="4/6/0"]');
   const alternate=outcome.locator('details[data-joint-cue-alternate-rules]');
   const summary=alternate.locator(':scope > summary');
   const caption={en:'See different rules at the same positions',ko:'같은 자리에서 성립한 규칙 비교',ja:'同じ位置で成立した規則を比較'}[lang];
   await alternate.locator(':scope > summary').filter({hasText:caption}).waitFor();
   await summary.click();
   const evidence=alternate.locator('[data-joint-cue-alternate-location="hour/month/branch"]');
   await evidence.waitFor();
   const first={en:/Six harm.*Punishment/iu,ko:/해.*삼형/u,ja:/六害.*刑/u}[lang];
   const other={en:/Six clash/iu,ko:/충/u,ja:/六冲/u}[lang];
   await evidence.locator('[data-joint-cue-alternate-side=first]').filter({hasText:first}).waitFor();
   await evidence.locator('[data-joint-cue-alternate-side=second]').filter({hasText:other}).waitFor();
   assert.equal(await outcome.locator('details[data-joint-cue-alternate]').count(),0);
   const total={en:'4 warmth / 6 adjustment (0 counted in both)',ko:'협력 4건 · 조율 6건',ja:'協力4件・調整6件'}[lang];
   await outcome.locator('.joint-cue-totals').filter({hasText:total}).waitFor();
   const examples=outcome.locator('[data-joint-cue-signs]');
   await examples.locator(':scope > summary').click();
   const trace=examples.locator('[data-joint-cue-trace]');
   await trace.locator(':scope > summary').click();
   const source={en:/already confirmed;.*depend on/,ko:/이미 확인된 근거.*생시/,ja:/確認済み.*出生時刻/}[lang];
   await trace.locator('[data-joint-cue-source-split]').filter({hasText:source}).waitFor();
   assert.ok(await trace.locator('[data-joint-cue-source=confirmed]').count()>0);
   assert.ok(await trace.locator('[data-joint-cue-source=example-only]').count()>0);

  }finally{await c.close();}
 }
 console.log('Relationship offers separate named rules at equal positions and counts in all three languages.');

 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const c=await browser.newContext({viewport:{width,height:850}});
  try{
   await c.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await c.newPage();
   await p.goto(base+'/relationship-temperature.html#joint-cue-other-rule-pairs');await settled(p,lang);
   const guide=p.locator('#joint-cue-other-rule-pairs');
   assert.match(await guide.innerText(),{en:/five warmth checks.*four adjustment checks/u,ko:/협력 5건, 조율 4건/u,ja:/協力5件・調整4件/u}[lang]);
   await guide.locator('a').click();await settled(p,lang);
   const banner=p.locator('#worked-relationship-example');
   await banner.filter({hasText:{en:/Both birth times are blank/,ko:/두 명식 모두 생시를 비워/,ja:/二つの命式の出生時刻は空欄/}[lang]}).waitFor();
   assert.equal(await banner.locator('a').getAttribute('href'),'relationship-temperature.html#joint-cue-other-rule-pairs');
   assert.equal(await p.locator('#birth-date').inputValue(),'1998-03-18');
   assert.equal(await p.locator('#birth-time').inputValue(),'');
   assert.ok(await p.locator('#birth-time-unknown').isChecked());
   const b=p.locator('#relationship-form');
   assert.equal(await b.locator('[name=date]').inputValue(),'1994-05-10');
   assert.equal(await b.locator('[name=time]').inputValue(),'');
   await b.locator('button[type=submit]').click();
   const detail=p.locator('#relationship-joint-cues');
   await detail.waitFor({state:'attached'});
   await detail.evaluate(e=>{for(let x=e;x;x=x.parentElement)if(x.tagName==='DETAILS')x.open=true;});
   await detail.locator(':scope > button').click();
   const outcome=detail.locator('[data-joint-cue-counts="5/4/0"]');
   const pair=outcome.locator('details[data-joint-cue-other-rule-pair]');
   const caption={en:'Compare two other examples at matching positions',ko:'두 가지 다른 예에서 규칙 비교',ja:'別の二つの例で規則を比較'}[lang];
   await pair.locator(':scope > summary').filter({hasText:caption}).click();
   const evidence=pair.locator('[data-joint-cue-alternate-location="hour/month/branch"]');
   const first={en:/Six harm.*Punishment/iu,ko:/해.*삼형/u,ja:/六害.*刑/u}[lang],other={en:/Six clash/iu,ko:/충/u,ja:/六冲/u}[lang];
   await evidence.locator('[data-joint-cue-alternate-side=first]').filter({hasText:first}).waitFor();
   await evidence.locator('[data-joint-cue-alternate-side=second]').filter({hasText:other}).waitFor();
   for(const side of ['first','second']){
    const signs=pair.locator('[data-joint-cue-alternate-signs='+side+']');
    await signs.waitFor();
    assert.equal(await signs.locator('dd').count(),8);
   }
   assert.equal(await pair.locator('[data-joint-cue-alternate-location]').count(),2);
  }finally{await c.close();}
 }
 console.log('Relationship shows two non-default whole pairs with different rules in three languages.');

 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const c=await browser.newContext({viewport:{width,height:850}});
  try{
   await c.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await c.newPage();
   await p.goto(base+'/relationship-temperature.html#joint-cue-same-rule-signs');await settled(p,lang);
   const guide=p.locator('#joint-cue-same-rule-signs');
   assert.match(await guide.innerText(),{en:/Chuk.*Yu.*Half Combination.*Sa.*Yu/u,ko:/시지 축.*시지 유.*반합.*시지가 사.*유/u,ja:/時支の丑.*時支の酉.*半合.*時支が巳.*酉/u}[lang]);
   await guide.locator('a').click();await settled(p,lang);
   const banner=p.locator('#worked-relationship-example');
   await banner.filter({hasText:{en:/four warmth checks and three adjustment checks/u,ko:/협력 4건, 조율 3건/u,ja:/協力4件・調整3件/u}[lang]}).waitFor();
   assert.equal(await banner.locator('a').getAttribute('href'),'relationship-temperature.html#joint-cue-same-rule-signs');
   assert.equal(await p.locator('#birth-date').inputValue(),'1998-03-18');
   assert.equal(await p.locator('#birth-time').inputValue(),'');
   const form=p.locator('#relationship-form');
   assert.equal(await form.locator('[name=date]').inputValue(),'1998-01-08');
   assert.equal(await form.locator('[name=time]').inputValue(),'');
   await form.locator('button[type=submit]').click();
   const joint=p.locator('#relationship-joint-cues');
   await joint.evaluate(e=>{for(let x=e;x;x=x.parentElement)if(x.tagName==='DETAILS')x.open=true;});
   await joint.locator(':scope > button').click();
   const panel=joint.locator('[data-joint-cue-counts="4/3/0"] [data-joint-cue-same-rule-signs]');
   const caption={en:'Same rules, different contributing signs',ko:'같은 규칙을 성립시키는 글자가 다른 경우',ja:'同じ規則が異なる干支で成立する例'}[lang];
   await panel.locator(':scope > summary').filter({hasText:caption}).click();
   const rows=panel.locator('[data-joint-cue-alternate-location]');
   const clue=panel.locator('[data-joint-cue-alternate-location="hour/hour/branch"]');
   await clue.waitFor();
   assert.equal(await rows.count(),1);
   const sides=[
    {en:/Chuk \/ Yu.*Half combination/iu,ko:/축 \/ 유.*반합/u,ja:/丑 \/ 酉.*半合/u}[lang],
    {en:/Sa \/ Yu.*Half combination/iu,ko:/사 \/ 유.*반합/u,ja:/巳 \/ 酉.*半合/u}[lang],
   ];
   for(const [i,side] of ['first','second'].entries())
    await clue.locator('[data-joint-cue-alternate-side='+side+']').filter({hasText:sides[i]}).waitFor();
   if(lang==='en'){
    const states={
     ko:['같은 규칙을 성립시키는 글자가 다른 경우',/축 \/ 유.*반합/u,/사 \/ 유.*반합/u],
     ja:['同じ規則が異なる干支で成立する例',/丑 \/ 酉.*半合/u,/巳 \/ 酉.*半合/u],
     en:['Same rules, different contributing signs',/Chuk \/ Yu.*Half combination/iu,/Sa \/ Yu.*Half combination/iu],
    };
    for(const candidate of ['ko','ja','en']){
     await p.locator('#site-locale').selectOption(candidate);
     await settled(p,candidate);
     const [title,firstSide,secondSide]=states[candidate];
     await panel.locator(':scope > summary').filter({hasText:title}).waitFor();
     assert.equal(await panel.evaluate(x=>x.open),true);
     await clue.locator('[data-joint-cue-alternate-side=first]').filter({hasText:firstSide}).waitFor();
     await clue.locator('[data-joint-cue-alternate-side=second]').filter({hasText:secondSide}).waitFor();
    }
   }
  }finally{await c.close();}
 }
 console.log('Relationship replays different contributing signs under the same position and half-combination rule.');

 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const c=await browser.newContext({viewport:{width,height:850}});
  try{
   await c.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await c.newPage();
   for(const [timeA,timeB,expected] of [['','00:10','no-modeled-chart'],['10:10','','some-modeled-charts']]){
    await p.goto(base+'/relationship.html');await settled(p,lang);
    await p.locator('#birth-date').fill('1998-03-18');await p.locator('#birth-time').fill(timeA);
    const form=p.locator('#relationship-form');
    await form.locator('[name=date]').fill('1994-05-01');await form.locator('[name=time]').fill(timeB);
    for(const selector of ['#chart-form','#relationship-form']){
     await p.locator(selector+' select[name=zone]').selectOption('Asia/Seoul');
     // The app moves these selects in and out of the settings dialog.
     await p.locator(selector+' select[name=dayRule]').evaluate(e=>{
      e.value='midnight';e.dispatchEvent(new Event('change',{bubbles:true}));
     });
    }
    await form.locator('button[type=submit]').click();
    const item=p.locator('[data-group-origin=seasonal-meeting]');
    const modeled=item.locator('[data-group-modeled-direction=bWithA]');
    await modeled.waitFor({state:'attached'});
    await item.evaluate(e=>{for(let x=e;x;x=x.parentElement)if(x.tagName==='DETAILS')x.open=true;});
    assert.equal(await modeled.getAttribute('data-group-clock-possibility'),expected);
    assert.match(await modeled.innerText(),{
     'no-modeled-chart':{en:/None of the modeled birth charts/u,ko:/모두 대입해도 이 관계는 성립하지 않습니다/u,ja:/出生時刻でも、この組み合わせは成立しません/u},
     'some-modeled-charts':{en:/Only some modeled birth charts/u,ko:/출생 시각 중 일부에서만/u,ja:/出生時刻の一部でのみ/u},
    }[expected][lang]);
    assert.match(await item.locator('[data-origin-chart='+(!timeA?'a':'b')+']').innerText(),
     (!timeA?{en:/Only some modeled/u,ko:/일부에서만/u,ja:/一部でのみ/u}:{en:/has only/u,ko:/미확인 자리는/u,ja:/未確認の位置/u})[lang]);
    await assertLanguage(p,lang,'relationship.html');
   }
  }finally{await c.close();}
 }
 console.log('Relationship separates an impossible reverse triad from one supported at some birth clocks in all six contexts.');




 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const c=await browser.newContext({viewport:{width,height:850}});
  try{
   await c.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await c.newPage();await p.goto(base+'/naming.html#naming-flow-examples');await settled(p,lang);
   const examples=p.locator('#naming-flow-examples');
   if(!await examples.evaluate(x=>x.open))await examples.locator(':scope > summary').click();
   const forward=examples.locator('[data-naming-flow-example="generation"] h4').filter({hasText:'Sam Holt'});
   const reverse=examples.locator('[data-naming-flow-example="generation"] h4').filter({hasText:'Kate Hall'});
   await reverse.waitFor();const label=await reverse.innerText();
   assert.match(label,{en:/Generation in reverse order only/u,ko:/발음 순서를 거꾸로 볼 때만 상생/u,ja:/発音と逆の順でのみ相生/u}[lang]);
   assert.doesNotMatch(await forward.innerText(),/reverse order only|거꾸로 볼 때만|逆の順でのみ/u);
  }finally{await c.close()}
 }
 console.log('Naming example headings distinguish a forward sound sequence from generation found only in reverse.');
 console.log('Naming optional result states: unknown sounds, different syllable counts and kept-name evidence stay in the selected language.');
 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const ctx=await browser.newContext({viewport:{width,height:850}});
  try{
   await ctx.addInitScript(locale=>localStorage.setItem('jeong.site.locale',locale),lang);
   const p=await ctx.newPage();p.setDefaultTimeout(10000);await p.goto(base+'/naming.html');await settled(p,lang);
   const form=p.locator('#naming-form'),result=p.locator('#naming-result'),birth=p.locator('#naming-birth-form');
   await birth.locator('[name=date]').fill('1988-07-01');await birth.locator('button[type=submit]').click();
   for(let i=0;i<4;i++)await form.evaluate(e=>{
    for(const d of e.querySelectorAll('details:not([open])'))if(d.getClientRects().length)d.open=true;
   });
   for(const [name,sounds] of [['Mina','m n'],['Sora','s r'],['Cato','k t']]){
    await form.locator('[name=given-name]').fill(name);
    await form.locator('[name=given-sounds]').fill(sounds);
    await form.locator('button[type=submit]').click();
    await result.locator('[data-keep-naming-comparison]').click();
   }
   const held=p.locator('#naming-held-comparisons'),cards=held.locator('[data-naming-held-name]');
   assert.equal(await cards.count(),3);
   const checkFocus=async({remove,next,remaining})=>{
    const card=cards.filter({has:p.locator('h4').filter({hasText:remove})});
    const button=card.locator('button').last();
    await button.focus();
    await p.keyboard.press('Enter');
    assert.equal(await cards.count(),remaining);
    const active=await p.evaluate(()=>({id:document.activeElement?.id,tag:document.activeElement?.tagName,
     text:document.activeElement?.textContent,card:document.activeElement?.closest('[data-naming-held-name]')!==null}));
    if(next){
     assert.equal(active.tag,'H4');assert.equal(active.card,true);
     assert.ok(active.text.includes(next));
    }else assert.equal(active.id,'naming-entry-title');
    assert.equal(await p.locator('#naming-held-status').innerText(),{
     en:remove+' removed from the comparison.',ko:'비교 목록에서 제외: '+remove,ja:'比較から'+remove+'を削除しました。',
    }[lang]);
   };
   await checkFocus({remove:'Sora',next:'Cato',remaining:2});
   await checkFocus({remove:'Cato',next:'Mina',remaining:1});
   await checkFocus({remove:'Mina',remaining:0});
  }finally{await ctx.close();}
 }

 console.log('Naming keyboard focus follows the next or previous kept name and returns to entry when none remain.');

 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const ctx=await browser.newContext({viewport:{width,height:850}});
  try{
   await ctx.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await ctx.newPage();p.setDefaultTimeout(12000);await p.goto(base+'/naming.html');await settled(p,lang);
   const birth=p.locator('#naming-birth-form'),form=p.locator('#naming-form'),result=p.locator('#naming-result');
   await birth.locator('[name=date]').fill('1990-01-18');
   assert.equal(await birth.locator('[name=time]').inputValue(),'');
   await birth.locator('.chart-settings-open').click();
   await p.locator('#naming-settings [name=dayRule]').selectOption('midnight');
   await p.locator('#naming-settings .chart-settings-apply').click();
   await birth.locator('button[type=submit]').click();
   for(let i=0;i<4;i++)await form.evaluate(e=>{
    for(const d of e.querySelectorAll('details:not([open])'))if(d.getClientRects().length)d.open=true;
   });
   await form.locator('[name=given-name]').fill('Tate');
   await form.locator('[name=given-sounds]').fill('t');
   for(const [meaning,phase] of [['grove','Wood'],['silver','Metal']]){
    await form.locator('[name=given-meaning]').fill(meaning);
    await form.locator('[name=given-phase]').selectOption(phase);
    await form.locator('button[type=submit]').click();
    await result.locator('[data-keep-naming-comparison]').click();
   }
   const held=p.locator('#naming-held-comparisons');
   assert.equal(await held.locator('[data-naming-held-name]').count(),2);
   const detail=held.locator('[data-naming-held-contrast]');
   if(!await detail.evaluate(e=>e.open))await detail.locator(':scope > summary').click();
   const section=detail.locator('[data-naming-kept-meaning-clock]');
   assert.equal(await section.count(),1);
   assert.equal(await section.locator('[data-naming-kept-meaning-options="1,2"] > h5').innerText(),'Tate');
   const counts=()=>section.locator('[data-naming-kept-meaning-state]').evaluateAll(es=>
    Object.fromEntries(es.map(el=>[el.dataset.namingKeptMeaningState,el.dataset.caseCount])));
   const expected={'hidden-included/hidden-included':'8','visible/hidden-included':'2','hidden-included/visible':'2'};
   assert.deepEqual(await counts(),expected);
   const titles={en:/Same pronunciation, different chosen meanings/u,ko:/발음은 같고 선택한 뜻이 다른 경우/u,ja:/発音が同じで選んだ意味が異なる場合/u};
   assert.match(await section.locator('h4').innerText(),titles[lang]);
   const next={en:'ko',ko:'ja',ja:'en'}[lang];
   await p.locator('#site-locale').selectOption(next);await settled(p,next);
   assert.match(await section.locator('h4').innerText(),titles[next]);
   assert.deepEqual(await counts(),expected);
   assert.equal(await birth.locator('[name=time]').inputValue(),'');
   assert.ok(await section.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
   await held.locator('[data-naming-held-name]').last().locator('button').last().click();
   assert.equal(await section.count(),0);
  }finally{await ctx.close();}
 }
 console.log('Naming compares changed chosen meanings with the same pronunciation and whole charts in six locale and width contexts.');

 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const ctx=await browser.newContext({viewport:{width,height:850}});
  try{
   await ctx.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await ctx.newPage();p.setDefaultTimeout(12000);await p.goto(base+'/naming.html');await settled(p,lang);
   const birth=p.locator('#naming-birth-form'),form=p.locator('#naming-form'),result=p.locator('#naming-result');
   await birth.locator('[name=date]').fill('1990-01-18');
   assert.equal(await birth.locator('[name=time]').inputValue(),'');
   await birth.locator('.chart-settings-open').click();
   await p.locator('#naming-settings [name=dayRule]').selectOption('midnight');
   await p.locator('#naming-settings .chart-settings-apply').click();
   await birth.locator('button[type=submit]').click();
   for(let i=0;i<4;i++)await form.evaluate(e=>{
    for(const d of e.querySelectorAll('details:not([open])'))if(d.getClientRects().length)d.open=true;
   });
   for(const [name,value] of [['given-name','Kaya'],['given-sounds','k'],['family-name','Mason'],['family-sounds','m s'],['family-meaning','warmth']])
    await form.locator('[name='+name+']').fill(value);
   await form.locator('[name=family-phase]').selectOption('Fire');
   for(const [meaning,phase] of [['hearth','Fire'],['silver','Metal']]){
    await form.locator('[name=given-meaning]').fill(meaning);
    await form.locator('[name=given-phase]').selectOption(phase);
    await form.locator('button[type=submit]').click();
    await result.locator('[data-keep-naming-comparison]').click();
   }
   const detail=p.locator('#naming-held-comparisons [data-naming-held-contrast]');
   if(!await detail.evaluate(e=>e.open))await detail.locator(':scope > summary').click();
   const section=detail.locator('[data-naming-kept-meaning-options="1,2"]');
   const counts=()=>section.locator('[data-naming-kept-meaning-state]').evaluateAll(es=>
    Object.fromEntries(es.map(el=>[el.dataset.namingKeptMeaningState,el.dataset.caseCount])));
   const expected={'hidden-included/hidden-included':'10','visible/hidden-included':'2'};
   assert.deepEqual(await counts(),expected);
   const note=section.locator('[data-naming-whole-meaning-unchanged]');
   assert.equal(await note.getAttribute('data-whole-roster'),'Wood/Fire/Earth/Metal');
   assert.deepEqual(await note.locator('[data-whole-meaning-phase]').evaluateAll(rows=>
    rows.map(el=>[el.dataset.wholeMeaningPhase,el.dataset.wholeMeaningSources])),[['Fire','1:meaning'],['Metal','1:sound']]);
   assert.equal(await note.locator('[data-whole-meaning-state=hidden-included]').getAttribute('data-case-count'),'12');
   const title={en:/whole name keeps the same phases/u,ko:/이름 전체의 오행 구성은 그대로/u,ja:/名前全体の五行の構成は変わりません/u};
   assert.match(await note.locator('h6').innerText(),title[lang]);
   const next={en:'ko',ko:'ja',ja:'en'}[lang];
   await p.locator('#site-locale').selectOption(next);await settled(p,next);
   assert.match(await note.locator('h6').innerText(),title[next]);
   assert.deepEqual(await counts(),expected);
   assert.equal(await birth.locator('[name=time]').inputValue(),'');
   assert.ok(await note.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
   {
   await p.locator('#site-locale').selectOption(lang);await settled(p,lang);
   await p.goto(base+'/naming.html');await settled(p,lang);
   const birth=p.locator('#naming-birth-form'),form=p.locator('#naming-form'),result=p.locator('#naming-result');
   await birth.locator('[name=date]').fill('1990-02-02');
   assert.equal(await birth.locator('[name=time]').inputValue(),'');
   await birth.locator('.chart-settings-open').click();
   await p.locator('#naming-settings [name=dayRule]').selectOption('midnight');
   await p.locator('#naming-settings .chart-settings-apply').click();
   await birth.locator('button[type=submit]').click();
   for(let i=0;i<4;i++)await form.evaluate(e=>{
    for(const d of e.querySelectorAll('details:not([open])'))if(d.getClientRects().length)d.open=true;
   });
   await form.locator('[name=given-name]').fill('Kaya');await form.locator('[name=given-sounds]').fill('k');
   for(const [meaning,phase] of [['silver','Metal'],['stream','Water']]){
    await form.locator('[name=given-meaning]').fill(meaning);
    await form.locator('[name=given-phase]').selectOption(phase);
    await form.locator('button[type=submit]').click();
    await result.locator('[data-keep-naming-comparison]').click();
   }
   const held=p.locator('#naming-held-comparisons');
   assert.equal(await held.locator('[data-naming-held-name]').count(),2);
   const detail=held.locator('[data-naming-held-contrast]');
   if(!await detail.evaluate(e=>e.open))await detail.locator(':scope > summary').click();
   const section=detail.locator('[data-naming-kept-meaning-options="1,2"]');
   const counts=()=>section.locator('[data-naming-kept-meaning-state]').evaluateAll(es=>
    Object.fromEntries(es.map(el=>[el.dataset.namingKeptMeaningState,el.dataset.caseCount])));
   assert.deepEqual(await counts(),{'missing/missing':'7','hidden-included/hidden-included':'5'});
   const note=section.locator('[data-tied-meaning-states="hidden-only/visible"]');
   assert.equal(await note.getAttribute('data-case-count'),'1');
   assert.equal(await section.locator('[data-naming-whole-meaning-unchanged]').count(),0);
   const title={en:/overall finding.*chosen meanings.*hidden stems.*visible/u,ko:/두 안 모두 지장간.*뜻의 오행.*지장간에서만 확인.*천간·지지에 나타남/u,ja:/どちらも蔵干.*意味の五行.*蔵干のみ.*天干・地支に現れる/u};
   assert.match(await note.innerText(),title[lang]);
   const hidden=section.locator('[data-naming-hidden-meaning-pillar-case]');
   const locationWords={
    en:/hidden stems.*stream.*Hour Pillar.*silver.*separate pillars/u,
    ko:/지장간.*stream.*시주에 함께.*silver.*같은 기둥에 나타나지 않습니다/u,
    ja:/蔵干.*stream.*時柱にそろいます.*silver.*別の柱にあります/u,
   };
   const check=async l=>{
    assert.equal(await hidden.count(),1);
    assert.deepEqual(await hidden.evaluate(e=>[e.dataset.caseCount,e.dataset.firstPillars,e.dataset.secondPillars]),['1','','hour']);
    assert.match(await hidden.innerText(),locationWords[l]);
    assert.match(await hidden.locator('p').innerText(),{en:/Byeong Jin/u,ko:/병진/u,ja:/丙辰/u}[l]);
    assert.ok(await hidden.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
   };
   await check(lang);
   const next={en:'ko',ko:'ja',ja:'en'}[lang];
   await p.locator('#site-locale').selectOption(next);await settled(p,next);
   assert.match(await note.innerText(),title[next]);await check(next);
   assert.equal(await birth.locator('[name=time]').inputValue(),'');
   {
   await p.goto(base+'/naming.html');await settled(p,lang);
   const birth=p.locator('#naming-birth-form'),form=p.locator('#naming-form'),result=p.locator('#naming-result');
   await birth.locator('[name=date]').fill('1990-02-02');
   await birth.locator('[name=time]').fill('08:10');
   await birth.locator('.chart-settings-open').click();
   await p.locator('#naming-settings [name=dayRule]').selectOption('midnight');
   await p.locator('#naming-settings .chart-settings-apply').click();
   await birth.locator('button[type=submit]').click();
   for(let i=0;i<4;i++)await form.evaluate(e=>{
    for(const d of e.querySelectorAll('details:not([open])'))if(d.getClientRects().length)d.open=true;
   });
   await form.locator('[name=given-name]').fill('Kaya');await form.locator('[name=given-sounds]').fill('k');
   for(const [meaning,phase] of [['silver','Metal'],['stream','Water']]){
    await form.locator('[name=given-meaning]').fill(meaning);
    await form.locator('[name=given-phase]').selectOption(phase);
    await form.locator('button[type=submit]').click();
    await result.locator('[data-keep-naming-comparison]').click();
   }
   const held=p.locator('#naming-held-comparisons');
   assert.equal(await held.locator('[data-naming-held-name]').count(),2);
   const detail=held.locator('[data-naming-held-contrast]');
   if(!await detail.evaluate(e=>e.open))await detail.locator(':scope > summary').click();
   const section=detail.locator('[data-naming-kept-meaning-options="1,2"]');
   const hidden=section.locator('[data-naming-hidden-meaning-pillar-case]');
   assert.equal(await section.getAttribute('data-naming-meaning-chart-scope'),'resolved');
   assert.equal(await section.locator('[data-tied-meaning-states]').count(),0);
   assert.equal(await section.locator('[data-naming-kept-meaning-state]').count(),0);
   const locationWords={
    en:/hidden stems.*stream.*Hour Pillar.*silver.*separate pillars/u,
    ko:/지장간.*stream.*시주에 함께.*silver.*같은 기둥에 나타나지 않습니다/u,
    ja:/蔵干.*stream.*時柱にそろいます.*silver.*別の柱にあります/u,
   };
   const check=async l=>{
    assert.equal(await hidden.count(),1);
    assert.deepEqual(await hidden.evaluate(e=>[e.dataset.caseCount,e.dataset.firstPillars,e.dataset.secondPillars]),['1','','hour']);
    assert.match(await hidden.innerText(),locationWords[l]);
    assert.doesNotMatch(await hidden.innerText(),/possible charts|명식 후보|命式候補/u);
    assert.match(await section.innerText(),{en:/same recorded birth details/u,ko:/출생 정보로 계산한 같은 명식/u,ja:/同じ命式で/u}[l]);
    assert.match(await hidden.locator('p').innerText(),{en:/Byeong Jin/u,ko:/병진/u,ja:/丙辰/u}[l]);
    assert.ok(await hidden.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
   };
   await check(lang);
   const next={en:'ko',ko:'ja',ja:'en'}[lang];
   await p.locator('#site-locale').selectOption(next);await settled(p,next);
   await check(next);
   assert.equal(await birth.locator('[name=time]').inputValue(),'08:10');
   }
   }
  }finally{await ctx.close();}
 }
 console.log("Naming distinguishes the edited meaning from unchanged whole-name phase evidence in six locale and width contexts.");
 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const ctx=await browser.newContext({viewport:{width,height:850}});
  try{
   await ctx.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await ctx.newPage();p.setDefaultTimeout(12000);await p.goto(base+'/naming.html');await settled(p,lang);
   const birth=p.locator('#naming-birth-form'),form=p.locator('#naming-form'),result=p.locator('#naming-result');
   await birth.locator('[name=date]').fill('1990-01-18');
   await birth.locator('[name=time]').fill('04:10');
   await birth.locator('.chart-settings-open').click();
   await p.locator('#naming-settings [name=dayRule]').selectOption('midnight');
   await p.locator('#naming-settings .chart-settings-apply').click();
   await birth.locator('button[type=submit]').click();
   for(let i=0;i<4;i++)await form.evaluate(e=>{
    for(const d of e.querySelectorAll('details:not([open])'))if(d.getClientRects().length)d.open=true;
   });
   for(const [name,value] of [['given-name','Kaya'],['given-sounds','k'],['family-name','Mason'],['family-sounds','m s'],['family-meaning','warmth']])
    await form.locator('[name='+name+']').fill(value);
   await form.locator('[name=family-phase]').selectOption('Fire');
   for(const [meaning,phase] of [['hearth','Fire'],['silver','Metal']]){
    await form.locator('[name=given-meaning]').fill(meaning);
    await form.locator('[name=given-phase]').selectOption(phase);
    await form.locator('button[type=submit]').click();
    await result.locator('[data-keep-naming-comparison]').click();
   }
   const detail=p.locator('#naming-held-comparisons [data-naming-held-contrast]');
   if(!await detail.evaluate(e=>e.open))await detail.locator(':scope > summary').click();
   const section=detail.locator('[data-naming-kept-meaning-options="1,2"]');
   assert.equal(await section.getAttribute('data-naming-meaning-chart-scope'),'resolved');
   const actual=section.locator('[data-naming-resolved-meaning-presence]');
   assert.equal(await actual.getAttribute('data-naming-resolved-meaning-presence'),'visible/hidden-included');
   const note=section.locator('[data-naming-whole-meaning-unchanged]');
   assert.equal(await note.getAttribute('data-whole-roster'),'Wood/Fire/Earth/Metal');
   assert.deepEqual(await note.locator('[data-whole-meaning-phase]').evaluateAll(rows=>
    rows.map(el=>[el.dataset.wholeMeaningPhase,el.dataset.wholeMeaningSources])),[['Fire','1:meaning'],['Metal','1:sound']]);
   const coverage=note.locator('[data-whole-meaning-state=hidden-included]');
   assert.equal(await coverage.count(),1);
   assert.equal(await section.locator('[data-case-count]').count(),0);
   const title={en:/whole name keeps the same phases/u,ko:/이름 전체의 오행 구성은 그대로/u,ja:/名前全体の五行の構成は変わりません/u};
   assert.match(await note.locator('h6').innerText(),title[lang]);
   const next={en:'ko',ko:'ja',ja:'en'}[lang];
   await p.locator('#site-locale').selectOption(next);await settled(p,next);
   assert.match(await note.locator('h6').innerText(),title[next]);
   assert.match(await coverage.innerText(),{en:/On this birth chart:.*hidden stems/u,ko:/이 명식에서 이름 전체는:.*지장간/u,ja:/この命式では名前全体が.*蔵干/u}[next]);
   assert.equal(await birth.locator('[name=time]').inputValue(),'04:10');
   assert.ok(await note.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
  }finally{await ctx.close();}
 }
 console.log('Naming retains whole-name phase composition on one resolved chart when a chosen meaning changes in all six contexts.');
 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const ctx=await browser.newContext({viewport:{width,height:850}});
  try{
   await ctx.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await ctx.newPage();p.setDefaultTimeout(12000);await p.goto(base+'/naming.html');await settled(p,lang);
   const birth=p.locator('#naming-birth-form'),form=p.locator('#naming-form'),result=p.locator('#naming-result');
   await birth.locator('[name=date]').fill('1990-02-02');
   await birth.locator('[name=time]').fill('22:10');
   await birth.locator('.chart-settings-open').click();
   await p.locator('#naming-settings [name=dayRule]').selectOption('midnight');
   await p.locator('#naming-settings .chart-settings-apply').click();
   await birth.locator('button[type=submit]').click();
   for(let i=0;i<4;i++)await form.evaluate(e=>{
    for(const d of e.querySelectorAll('details:not([open])'))if(d.getClientRects().length)d.open=true;
   });
   for(const [name,value] of [['given-name','Kaya'],['given-sounds','k'],['family-name','Mason'],['family-sounds','m s'],['family-meaning','stream']])
    await form.locator('[name='+name+']').fill(value);
   await form.locator('[name=family-phase]').selectOption('Water');
   for(const [meaning,phase] of [['silver','Metal'],['river','Water']]){
    await form.locator('[name=given-meaning]').fill(meaning);
    await form.locator('[name=given-phase]').selectOption(phase);
    await form.locator('button[type=submit]').click();
    await result.locator('[data-keep-naming-comparison]').click();
   }
   const detail=p.locator('#naming-held-comparisons [data-naming-held-contrast]');
   if(!await detail.evaluate(e=>e.open))await detail.locator(':scope > summary').click();
   const section=detail.locator('[data-naming-kept-meaning-options="1,2"]');
   assert.equal(await section.getAttribute('data-naming-meaning-chart-scope'),'resolved');
   const actual=section.locator('[data-naming-resolved-meaning-presence]');
   assert.equal(await actual.getAttribute('data-naming-resolved-meaning-presence'),'hidden-included/hidden-included');
   const note=section.locator('[data-naming-whole-meaning-unchanged]');
   assert.equal(await note.getAttribute('data-whole-roster'),'Wood/Earth/Metal/Water');
   assert.deepEqual(await note.locator('[data-whole-meaning-phase]').evaluateAll(rows=>
    rows.map(el=>[el.dataset.wholeMeaningPhase,el.dataset.wholeMeaningSources])),[['Metal','1:sound'],['Water','1:meaning']]);
   const coverage=note.locator('[data-whole-meaning-state=hidden-included]');
   assert.equal(await coverage.count(),1);
   assert.equal(await section.locator('[data-case-count]').count(),0);
   const title={en:/whole name keeps the same phases/u,ko:/이름 전체의 오행 구성은 그대로/u,ja:/名前全体の五行の構成は変わりません/u};
   assert.match(await note.locator('h6').innerText(),title[lang]);
   const next={en:'ko',ko:'ja',ja:'en'}[lang];
   await p.locator('#site-locale').selectOption(next);await settled(p,next);
   assert.match(await note.locator('h6').innerText(),title[next]);
   assert.match(await coverage.innerText(),{en:/On this birth chart:.*hidden stems/u,ko:/이 명식에서 이름 전체는:.*지장간/u,ja:/この命式では名前全体が.*蔵干/u}[next]);
   assert.equal(await birth.locator('[name=time]').inputValue(),'22:10');
   assert.ok(await note.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
  }finally{await ctx.close();}
 }
 console.log('Naming retains whole-name phase composition when tied part summaries have distinct meaning witnesses in all six contexts.');
 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const ctx=await browser.newContext({viewport:{width,height:850}});
  try{
   await ctx.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await ctx.newPage();p.setDefaultTimeout(12000);await p.goto(base+'/naming.html');await settled(p,lang);
   const birth=p.locator('#naming-birth-form'),form=p.locator('#naming-form'),result=p.locator('#naming-result');
   await birth.locator('[name=date]').fill('1990-02-02');
   await birth.locator('[name=time]').fill('22:10');
   await birth.locator('.chart-settings-open').click();
   await p.locator('#naming-settings [name=dayRule]').selectOption('midnight');
   await p.locator('#naming-settings .chart-settings-apply').click();
   await birth.locator('button[type=submit]').click();
   for(let i=0;i<4;i++)await form.evaluate(e=>{
    for(const d of e.querySelectorAll('details:not([open])'))if(d.getClientRects().length)d.open=true;
   });
   for(const [name,value] of [['given-name','가야'],['given-sounds','k'],['family-name','문'],['family-sounds','m s'],['family-meaning','시내']])
    await form.locator('[name='+name+']').fill(value);
   await form.locator('[name=family-phase]').selectOption('Water');
   const save=async(meaning,phase)=>{
    await form.locator('[name=given-meaning]').fill(meaning);
    await form.locator('[name=given-phase]').selectOption(phase);
    await form.locator('button[type=submit]').click();
    await result.locator('[data-keep-naming-comparison]').click();
   };
   const names=p.locator('#naming-held-comparisons [data-naming-held-name]');
   await save('은','Metal');assert.equal(await names.count(),1);
   const given='가야'.normalize('NFD'),family='문'.normalize('NFD');
   await form.locator('[name=given-name]').fill(given);
   await form.locator('[name=family-name]').fill(family);
   await save('은','Metal');assert.equal(await names.count(),1);
   await save('강','Water');assert.equal(await names.count(),2);
   assert.equal(await form.locator('[name=given-name]').inputValue(),given);
   assert.equal(await form.locator('[name=family-name]').inputValue(),family);
   assert.ok((await names.nth(1).locator(':scope > h4').textContent()).includes(given+' '+family));

   const detail=p.locator('#naming-held-comparisons [data-naming-held-contrast]');
   if(!await detail.evaluate(e=>e.open))await detail.locator(':scope > summary').click();
   const section=detail.locator('[data-naming-kept-meaning-options="1,2"]');
   assert.equal(await section.getAttribute('data-naming-meaning-chart-scope'),'resolved');
   const actual=section.locator('[data-naming-resolved-meaning-presence]');
   assert.equal(await actual.getAttribute('data-naming-resolved-meaning-presence'),'hidden-included/hidden-included');
   const note=section.locator('[data-naming-whole-meaning-unchanged]');
   assert.equal(await note.getAttribute('data-whole-roster'),'Wood/Earth/Metal/Water');
   assert.deepEqual(await note.locator('[data-whole-meaning-phase]').evaluateAll(rows=>
    rows.map(el=>[el.dataset.wholeMeaningPhase,el.dataset.wholeMeaningSources])),[['Metal','1:sound'],['Water','1:meaning']]);
   const coverage=note.locator('[data-whole-meaning-state=hidden-included]');
   assert.equal(await coverage.count(),1);
   assert.equal(await section.locator('[data-case-count]').count(),0);
   const title={en:/whole name keeps the same phases/u,ko:/이름 전체의 오행 구성은 그대로/u,ja:/名前全体の五行の構成は変わりません/u};
   assert.match(await note.locator('h6').innerText(),title[lang]);
   const next={en:'ko',ko:'ja',ja:'en'}[lang];
   await p.locator('#site-locale').selectOption(next);await settled(p,next);
   assert.match(await note.locator('h6').innerText(),title[next]);
   assert.match(await coverage.innerText(),{en:/On this birth chart:.*hidden stems/u,ko:/이 명식에서 이름 전체는:.*지장간/u,ja:/この命式では名前全体が.*蔵干/u}[next]);
   assert.equal(await birth.locator('[name=time]').inputValue(),'22:10');
   assert.ok(await note.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
  }finally{await ctx.close();}
 }
 console.log('Naming keeps composed and decomposed Hangul identities consistent without changing the written spelling in all six contexts.');
 console.log('Naming retains different meaning witnesses even when the complete part reads alike in all six contexts.');
 console.log('Naming locates the sound and meaning in one hidden-stem pillar without blending possible charts in all six contexts.');
 console.log('Naming keeps the checked hidden-pillar contrast after entering the exact birth clock in all six contexts.');


 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const ctx=await browser.newContext({viewport:{width,height:850}});
  try{
   await ctx.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await ctx.newPage();p.setDefaultTimeout(12000);await p.goto(base+'/naming.html');await settled(p,lang);
   const birth=p.locator('#naming-birth-form'),form=p.locator('#naming-form'),result=p.locator('#naming-result');
   await birth.locator('[name=date]').fill('1990-01-18');
   assert.equal(await birth.locator('[name=time]').inputValue(),'');
   await birth.locator('.chart-settings-open').click();
   await p.locator('#naming-settings [name=dayRule]').selectOption('midnight');
   await p.locator('#naming-settings .chart-settings-apply').click();
   await birth.locator('button[type=submit]').click();
   for(let i=0;i<4;i++)await form.evaluate(e=>{
    for(const d of e.querySelectorAll('details:not([open])'))if(d.getClientRects().length)d.open=true;
   });
   await form.locator('[name=given-name]').fill('Kai');
   await form.locator('[name=given-sounds]').fill('k');
   for(const [meaning,phase] of [['warmth','Fire'],['silver','Metal']]){
    await form.locator('[name=given-meaning]').fill(meaning);
    await form.locator('[name=given-phase]').selectOption(phase);
    await form.locator('button[type=submit]').click();
    await result.locator('[data-keep-naming-comparison]').click();
   }
   const held=p.locator('#naming-held-comparisons');
   assert.equal(await held.locator('[data-naming-held-name]').count(),2);
   const detail=held.locator('[data-naming-held-contrast]');
   if(!await detail.evaluate(e=>e.open))await detail.locator(':scope > summary').click();
   const section=detail.locator('[data-naming-kept-meaning-clock]');
   assert.equal(await section.count(),1);
   assert.equal(await section.locator('[data-naming-kept-meaning-options="1,2"] > h5').innerText(),'Kai');
   const counts=()=>section.locator('[data-naming-kept-meaning-state]').evaluateAll(es=>
    Object.fromEntries(es.map(el=>[el.dataset.namingKeptMeaningState,el.dataset.caseCount])));
   const expected={'hidden-included/hidden-included':'10','visible/hidden-included':'2'};
   assert.deepEqual(await counts(),expected);
   const titles={en:/Same pronunciation, different chosen meanings/u,ko:/발음은 같고 선택한 뜻이 다른 경우/u,ja:/発音が同じで選んだ意味が異なる場合/u};

   const detailEvidence=section.locator('[data-naming-kept-meaning-state="hidden-included/hidden-included"] [data-naming-kept-meaning-evidence]');
   assert.equal(await detailEvidence.count(),1);
   assert.equal(await section.locator('[data-naming-kept-meaning-state="visible/hidden-included"] [data-naming-kept-meaning-evidence]').count(),0);
   await detailEvidence.locator(':scope > summary').click();
   const patterns=detailEvidence.locator('[data-naming-kept-meaning-pattern]');
   const evidenceCounts=()=>patterns.evaluateAll(es=>Object.fromEntries(es.map(x=>[x.dataset.namingKeptMeaningPattern,x.dataset.caseCount])));
   assert.deepEqual(await evidenceCounts(),{'hidden-only/visible/hidden-only':'8','hidden-only/visible/visible':'2'});
   const phrase={en:/only in hidden stems/u,ko:/지장간에서만 확인/u,ja:/蔵干のみで確認/u};
   const example={en:/Example chart:/u,ko:/명식 예시:/u,ja:/命式例：/u};
   for(const row of await patterns.all()){
    assert.match(await row.innerText(),phrase[lang]);
    assert.match(await row.innerText(),example[lang]);
   }
   assert.match(await section.locator('h4').innerText(),titles[lang]);
   const next={en:'ko',ko:'ja',ja:'en'}[lang];
   await p.locator('#site-locale').selectOption(next);await settled(p,next);
   assert.match(await section.locator('h4').innerText(),titles[next]);
   assert.equal(await detailEvidence.evaluate(e=>e.open),true);
   assert.deepEqual(await evidenceCounts(),{'hidden-only/visible/hidden-only':'8','hidden-only/visible/visible':'2'});
   for(const row of await patterns.all()){
    assert.match(await row.innerText(),phrase[next]);
    assert.match(await row.innerText(),example[next]);
   }
   assert.deepEqual(await counts(),expected);
   assert.equal(await birth.locator('[name=time]').inputValue(),'');
   assert.ok(await section.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
   await held.locator('[data-naming-held-name]').last().locator('button').last().click();
   assert.equal(await section.count(),0);
  }finally{await ctx.close();}
 }
 console.log('Naming shows different phase witnesses within the same meaning comparison summary in six language and width contexts.');



 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const ctx=await browser.newContext({viewport:{width,height:850}});
  try{
   await ctx.addInitScript(locale=>localStorage.setItem('jeong.site.locale',locale),lang);
   const p=await ctx.newPage();p.setDefaultTimeout(10000);await p.goto(base+'/naming.html');await settled(p,lang);
   const form=p.locator('#naming-form'),result=p.locator('#naming-result'),birth=p.locator('#naming-birth-form');
   const chart=p.locator('#naming-chart-result'),step=p.locator('#naming-birth-step'),cards=p.locator('#naming-held-comparisons [data-naming-held-name]');
   await birth.locator('[name=date]').fill('2025-01-29');
   await birth.locator('[name=time]').fill('10:10');
   await birth.locator('button[type=submit]').click();
   const original=await chart.locator('dd').allTextContents();assert.equal(original.length,4);
   for(let i=0;i<4;i++)await form.evaluate(e=>{
    for(const d of e.querySelectorAll('details:not([open])'))if(d.getClientRects().length)d.open=true;
   });
   const keep=async()=>{
    await form.locator('[name=given-name]').fill('Mina');
    await form.locator('[name=given-sounds]').fill('m n');
    await form.locator('button[type=submit]').click();
    await result.locator('[data-keep-naming-comparison]').click();
    assert.equal(await cards.count(),1);
   };
   await keep();
   const firstResult=await result.innerText();assert.ok(firstResult.includes("Mina"));
   await step.locator(':scope > summary').click();
   await birth.locator('[name=date]').fill('2025-01-01');
   await birth.locator('.chart-settings-open').click();
   await p.locator('#naming-settings [name=calendar]').selectOption('korean-lunar');
   await p.locator('#naming-settings .chart-settings-apply').click();
   if(await step.evaluate(el=>el.open))await birth.locator('button[type=submit]').click();
   assert.deepEqual(await chart.locator('dd').allTextContents(),original);
   const receipt=chart.locator('#naming-birth-record');
   await receipt.locator(':scope > summary').click();
   assert.match(await receipt.innerText(),{en:/2025-01-29.*Gregorian equivalent/u,ko:/2025-01-29.*한국 음력을 양력으로 환산/u,ja:/2025-01-29.*韓国の旧暦から換算/u}[lang]);
   assert.equal(await cards.count(),1);
   assert.equal(await result.innerText(),firstResult);
   assert.match(await cards.first().locator(':scope > h4').innerText(),/Mina/u);
   await step.locator(':scope > summary').click();
   await birth.locator('[name=date]').fill('2025-01-02');
   await birth.locator('button[type=submit]').click();
   assert.notDeepEqual(await chart.locator('dd').allTextContents(),original);
   assert.equal(await cards.count(),0);
   assert.equal(await result.innerText(),'');
  }finally{await ctx.close();}
 }
 console.log('Naming keeps comparisons when an equivalent lunar birth notation is applied and clears them for a changed date.');

 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const ctx=await browser.newContext({viewport:{width,height:900}});
  try{
   await ctx.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await ctx.newPage();await p.goto(base+'/naming.html');await settled(p,lang);
   const birth=p.locator('#naming-birth-form'),step=p.locator('#naming-birth-step'),chart=p.locator('#naming-chart-result');
   const form=p.locator('#naming-form'),result=p.locator('#naming-result'),cards=p.locator('#naming-held-comparisons [data-naming-held-name]');
   const warning=p.locator('#naming-birth-status [role=alert]');
   const copies={en:'That day does not exist in the selected lunar month. Check the date and leap-month setting.',ko:'선택한 음력 월에는 해당 날짜가 없습니다. 생년월일과 윤달 여부를 확인해 주세요.',ja:'選択した旧暦の月にその日はありません。生年月日と閏月の設定を確認してください。'};
   await birth.locator('[name=date]').fill('2017-01-30');await birth.locator('[name=time]').fill('12:00');
   await birth.locator('.chart-settings-open').click();await p.locator('#naming-settings [name=calendar]').selectOption('korean-lunar');await p.locator('#naming-settings .chart-settings-apply').click();
   await birth.locator('button[type=submit]').click();
   await warning.waitFor({state:'visible'});assert.equal(await warning.innerText(),copies[lang]);
   await birth.locator('[name=date]').fill('2051-01-01');await birth.locator('button[type=submit]').click();
   assert.match(await warning.innerText(),{en:/1901–2050/u,ko:/1901년부터 2050년/u,ja:/1901年から2050年/u}[lang]);
   await birth.locator('[name=date]').fill('2017-02-01');await birth.locator('button[type=submit]').click();
   assert.equal(await warning.count(),0);
   const original=await chart.locator('dd').allTextContents();assert.equal(original.length,4);
   for(let i=0;i<4;i++)await form.evaluate(e=>{for(const d of e.querySelectorAll('details:not([open])'))if(d.getClientRects().length)d.open=true;});
   await form.locator('[name=given-name]').fill('Mina');await form.locator('[name=given-sounds]').fill('m n');await form.locator('button[type=submit]').click();
   await result.locator('[data-keep-naming-comparison]').click();assert.equal(await cards.count(),1);
   await step.locator(':scope > summary').click();await birth.locator('[name=date]').fill('2017-01-30');await birth.locator('button[type=submit]').click();
   await warning.waitFor({state:'visible'});assert.equal(await warning.innerText(),copies[lang]);
   assert.deepEqual(await chart.locator('dd').allTextContents(),original);assert.equal(await cards.count(),1);
   const next={en:'ko',ko:'ja',ja:'en'}[lang];await p.locator('#site-locale').selectOption(next);await settled(p,next);
   assert.equal(await warning.innerText(),copies[next]);assert.equal(await cards.count(),1);
   await birth.locator('[name=date]').fill('2017-02-01');await birth.locator('button[type=submit]').click();assert.equal(await warning.count(),0);assert.equal(await cards.count(),1);
   await step.locator(':scope > summary').click();await birth.locator('[name=date]').fill('2017-01-30');
   await birth.locator('.chart-settings-open').click();await p.locator('#naming-settings [name=calendar]').selectOption('gregorian');await p.locator('#naming-settings .chart-settings-apply').click();
   await birth.locator('button[type=submit]').click();const applied=await chart.locator('dd').allTextContents();
   await step.locator(':scope > summary').click();await birth.locator('.chart-settings-open').click();
   await p.locator('#naming-settings [name=calendar]').selectOption('korean-lunar');await p.locator('#naming-settings .chart-settings-apply').click();
   const dialogWarning=p.locator('#naming-settings-alert');await dialogWarning.waitFor({state:'visible'});
   assert.equal(await dialogWarning.innerText(),copies[next]);assert.deepEqual(await chart.locator('dd').allTextContents(),applied);
   await p.locator('#naming-settings .chart-settings-cancel').click();
   assert.deepEqual(await chart.locator('dd').allTextContents(),applied);

  }finally{await ctx.close();}
 }
 console.log('Naming localizes invalid lunar input while preserving the applied chart and kept name in all six contexts.');

 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const ctx=await browser.newContext({viewport:{width,height:900}});
  try{
   await ctx.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await ctx.newPage();await p.goto(base+'/naming.html');await settled(p,lang);
   const birth=p.locator('#naming-birth-form');
   await birth.locator('[name=date]').fill('1988-03-05');
   assert.equal(await birth.locator('[name=time]').inputValue(),'');
   await birth.locator('.chart-settings-open').click();
   await p.locator('#naming-settings [name=dayRule]').selectOption('midnight');
   await p.locator('#naming-settings .chart-settings-apply').click();
   await birth.locator('button[type=submit]').click();
   const form=p.locator('#naming-form');
   const primary=form.locator('[name=given-sounds]'),alternate=form.locator('[name=given-other]');
   await alternate.evaluate(e=>{for(let part=e;part;part=part.parentElement)if(part.tagName==='DETAILS')part.open=true;});
   await form.locator('[name=given-name]').fill('Naahala');
   await primary.fill('n ∅ h h');await alternate.fill('n ∅ s h');
   await form.locator('button[type=submit]').click();
   const panel=p.locator('#naming-result [data-naming-pronunciation-clock-contrast]');
   await panel.locator(':scope > summary').click();
   const onsets=panel.locator('[data-naming-neutral-onset-note]');
   const onsetCopy={en:/marked ∅ has no initial consonant and adds no phase/u,ko:/첫 자음이 없어 오행을 부여하지 않습니다/u,ja:/母音で始まる音節を示します。この読み方では、その音節に五行を割り当てません/u};
   assert.match(await onsets.innerText(),onsetCopy[lang]);
   const row=panel.locator('[data-naming-clock-pronunciation-pattern]').filter({
    has:p.locator('[data-naming-hidden-stem-contrast=primary]'),
   }).filter({has:p.locator('[data-phase=Metal][data-presence=not-found]')}).first();
   assert.deepEqual(await row.locator('[data-all-visible]').evaluateAll(items=>items.map(e=>e.dataset.allVisible)),['false','false']);
   assert.equal(await row.locator('[data-phase=Fire][data-presence=hidden-only]').count(),2);
   const count=row.locator('[data-naming-pronunciation-pattern-cases]');
   const sizeCopy={en:/3 of 14 chart candidates/u,ko:/명식 후보 14개 중 3개/u,ja:/命式候補14件のうち3件/u};
   assert.equal(await count.getAttribute('data-naming-pronunciation-pattern-cases'),'3');
   assert.equal(await count.getAttribute('data-total-cases'),'14');
   assert.match(await count.innerText(),sizeCopy[lang]);
   const exact=row.locator('[data-naming-pronunciation-location-coverage]');
   const fire=exact.locator('[data-naming-location-phase=Fire]');
   const water=exact.locator('[data-naming-location-phase=Water]');
   const commonCopy={en:/in every chart in this group/u,ko:/모든 명식에서 같은 자리에/u,ja:/全命式に同じ位置・同じ干支/u};
   const varyingCopy={en:/no exact sign and location is shared/u,ko:/같은 자리에 나타나는 글자는 없습니다/u,ja:/位置と干支の両方が一致する根拠はありません/u};
   assert.match(await fire.innerText(),commonCopy[lang]);
   assert.match(await water.innerText(),varyingCopy[lang]);
   assert.equal(await fire.locator('[data-naming-shared-location=hidden][data-position=day][data-sign=Jeong]').count(),1);
   assert.equal(await water.locator('[data-naming-shared-location]').count(),0);
   assert.equal(await exact.locator('[data-naming-location-phase=Metal]').count(),0);
   const sizes=await panel.locator('[data-naming-pronunciation-pattern-cases]').evaluateAll(
    es=>es.map(e=>Number(e.dataset.namingPronunciationPatternCases)));
   assert.equal(sizes.reduce((a,b)=>a+b,0),14);
   const note=row.locator('[data-naming-hidden-stem-contrast]');
   assert.match(await note.innerText(),{en:/hidden stems.*not found/u,ko:/지장간에만.*확인되지 않는/u,ja:/蔵干.*この命式にない/u}[lang]);
   const next={en:'ko',ko:'ja',ja:'en'}[lang];
   await p.locator('#site-locale').selectOption(next);await settled(p,next);
   assert.match(await note.innerText(),{en:/hidden stems.*not found/u,ko:/지장간에만.*확인되지 않는/u,ja:/蔵干.*この命式にない/u}[next]);
   assert.match(await onsets.innerText(),onsetCopy[next]);
   assert.match(await count.innerText(),sizeCopy[next]);
   assert.match(await fire.innerText(),commonCopy[next]);
   assert.match(await water.innerText(),varyingCopy[next]);
   const vowel=p.locator('#naming-result [data-naming-vowel-syllable="2"]').first();
   assert.match(await vowel.textContent(),{en:/No consonant at the start/u,ko:/첫 자음 없음/u,ja:/母音で始まる音節/u}[next]);
  }finally{await ctx.close();}
 }
 console.log('Naming: wraps separate hidden and absent phases into a single-chart pronunciation check in three locales.');


 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const ctx=await browser.newContext({viewport:{width,height:850}});
  try{
   await ctx.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await ctx.newPage();p.setDefaultTimeout(12000);
   await p.goto(base+'/naming.html');await settled(p,lang);
   const birth=p.locator('#naming-birth-form'),form=p.locator('#naming-form'),result=p.locator('#naming-result');
   await birth.locator('[name=date]').fill('1994-02-17');
   await birth.locator('[name=time]').fill('10:10');
   await birth.locator('.chart-settings-open').click();
   await p.locator('#naming-settings [name=dayRule]').selectOption('midnight');
   await p.locator('#naming-settings .chart-settings-apply').click();
   await birth.locator('button[type=submit]').click();
   for(let i=0;i<4;i++)await form.evaluate(e=>{
    for(const d of e.querySelectorAll('details:not([open])'))if(d.getClientRects().length)d.open=true;
   });
   await form.locator('[name=given-name]').fill('Kaya');
   await form.locator('[name=given-sounds]').fill('k');
   for(const [meaning,phase] of [['silver','Metal'],['stream','Water']]){
    await form.locator('[name=given-meaning]').fill(meaning);
    await form.locator('[name=given-phase]').selectOption(phase);
    await form.locator('button[type=submit]').click();
    await result.locator('[data-keep-naming-comparison]').click();
   }
   const held=p.locator('#naming-held-comparisons');
   const detail=held.locator('[data-naming-held-contrast]');
   if(!await detail.evaluate(e=>e.open))await detail.locator(':scope > summary').click();
   const section=detail.locator('[data-naming-kept-meaning-options="1,2"]');
   const list=section.locator('[data-naming-resolved-meaning-presence]');
   const check=async l=>{
    assert.equal(await section.getAttribute('data-naming-meaning-chart-scope'),'resolved');
    assert.equal(await list.getAttribute('data-naming-resolved-meaning-presence'),'hidden-included/missing');
    assert.deepEqual(await list.locator('[data-naming-resolved-meaning-state]').evaluateAll(es=>es.map(e=>e.dataset.namingResolvedMeaningState)),
     ['hidden-only','not-found']);
    assert.equal(await section.locator('[data-case-count]').count(),0);
    assert.match(await list.innerText(),{en:/silver.*found only in hidden stems[\s\S]*stream.*not found in this chart/u,
     ko:/silver.*지장간에서만 확인[\s\S]*stream.*이 명식에서 확인되지 않음/u,ja:/silver.*蔵干のみで確認[\s\S]*stream.*この命式には見つからない/u}[l]);
    assert.doesNotMatch(await list.innerText(),/possible charts|명식 후보|命式候補/u);
    assert.ok(await list.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
   };
   await check(lang);
   const next={en:'ko',ko:'ja',ja:'en'}[lang];await p.locator('#site-locale').selectOption(next);await settled(p,next);
   await check(next);
   assert.equal(await birth.locator('[name=time]').inputValue(),'10:10');
   await held.locator('[data-naming-held-name]').last().locator('button').last().click();
   assert.equal(await list.count(),0);
  }finally{await ctx.close();}
 }
 console.log('Naming distinguishes hidden and absent chosen meanings on the same resolved chart in all six contexts.');
 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const ctx=await browser.newContext({viewport:{width,height:850}});
  try{
   await ctx.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await ctx.newPage();p.setDefaultTimeout(12000);
   await p.goto(base+'/naming.html');await settled(p,lang);
   const birth=p.locator('#naming-birth-form'),form=p.locator('#naming-form'),result=p.locator('#naming-result');
   await birth.locator('[name=date]').fill('1986-07-01');
   await birth.locator('[name=time]').fill('12:10');
   await birth.locator('.chart-settings-open').click();
   await p.locator('#naming-settings [name=dayRule]').selectOption('late-rat');
   await p.locator('#naming-settings .chart-settings-apply').click();
   await birth.locator('button[type=submit]').click();
   for(let i=0;i<4;i++)await form.evaluate(e=>{
    for(const d of e.querySelectorAll('details:not([open])'))if(d.getClientRects().length)d.open=true;
   });
   await form.locator('[name=given-name]').fill('Kaya');
   await form.locator('[name=given-sounds]').fill('k');
   for(const [meaning,phase] of [['silver','Metal'],['stream','Water']]){
    await form.locator('[name=given-meaning]').fill(meaning);
    await form.locator('[name=given-phase]').selectOption(phase);
    await form.locator('button[type=submit]').click();
    await result.locator('[data-keep-naming-comparison]').click();
   }
   const held=p.locator('#naming-held-comparisons');
   const detail=held.locator('[data-naming-held-contrast]');
   if(!await detail.evaluate(e=>e.open))await detail.locator(':scope > summary').click();
   const section=detail.locator('[data-naming-kept-meaning-options="1,2"]');
   const list=section.locator('[data-naming-resolved-meaning-presence]');
   const check=async l=>{
    assert.equal(await section.getAttribute('data-naming-meaning-chart-scope'),'resolved');
    assert.equal(await list.getAttribute('data-naming-resolved-meaning-presence'),'missing/missing');
    assert.deepEqual(await list.locator('[data-naming-resolved-meaning-state]').evaluateAll(es=>es.map(e=>e.dataset.namingResolvedMeaningState)),
     ['not-found','not-found']);
    assert.equal(await section.locator('[data-case-count]').count(),0);
    assert.match(await list.innerText(),{en:/silver.*not found in this chart[\s\S]*stream.*not found in this chart/u,
     ko:/silver.*이 명식에서 확인되지 않음[\s\S]*stream.*이 명식에서 확인되지 않음/u,ja:/silver.*この命式には見つからない[\s\S]*stream.*この命式には見つからない/u}[l]);
    assert.match(await section.locator('[data-naming-both-meanings-absent]').innerText(),{en:/unchanged sound phases are found, but neither/u,ko:/같은 발음의 오행은 확인되지만 두 뜻/u,ja:/共通する発音の五行は確認できますが/u}[l]);
    assert.doesNotMatch(await list.innerText(),/possible charts|명식 후보|命式候補/u);
    assert.ok(await list.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
   };
   await check(lang);
   const next={en:'ko',ko:'ja',ja:'en'}[lang];await p.locator('#site-locale').selectOption(next);await settled(p,next);
   await check(next);
   assert.equal(await birth.locator('[name=time]').inputValue(),'12:10');
   await held.locator('[data-naming-held-name]').last().locator('button').last().click();
   assert.equal(await list.count(),0);
   const birthStep=p.locator('#naming-birth-step');
   if(!await birthStep.evaluate(e=>e.open))await birthStep.locator(':scope > summary').click();
   await birth.locator('[name=time]').fill('');
   await birth.locator('button[type=submit]').click();
   assert.equal(await held.locator('[data-naming-held-name]').count(),0);
   for(let i=0;i<4;i++)await form.evaluate(e=>{
    for(const d of e.querySelectorAll('details:not([open])'))if(d.getClientRects().length)d.open=true;
   });
   await form.locator('[name=given-name]').fill('Kaya');
   await form.locator('[name=given-sounds]').fill('k');
   for(const [meaning,phase] of [['silver','Metal'],['stream','Water']]){
    await form.locator('[name=given-meaning]').fill(meaning);
    await form.locator('[name=given-phase]').selectOption(phase);
    await form.locator('button[type=submit]').click();
    await result.locator('[data-keep-naming-comparison]').click();
   }
   if(!await detail.evaluate(e=>e.open))await detail.locator(':scope > summary').click();
   const missing=section.locator('[data-naming-missing-meaning-cases="2"]');
   assert.equal(await section.getAttribute('data-naming-meaning-chart-scope'),'candidate');
   assert.match(await missing.innerText(),{en:/2 of 13 possible charts.*neither selected meaning phase/u,
    ko:/명식 후보 13개 중 2개.*두 뜻에 해당하는 오행/u,ja:/命式候補13件中2件.*二つの意味/u}[next]);
   assert.equal(await list.count(),0);
   assert.ok(await missing.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
  }finally{await ctx.close();}
 }
 console.log('Naming distinguishes two absent meaning phases when all unchanged sounds are found in all six contexts.');

 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const ctx=await browser.newContext({viewport:{width,height:850}});
  try{
   await ctx.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await ctx.newPage();p.setDefaultTimeout(12000);
   await p.goto(base+'/naming.html');await settled(p,lang);
   const birth=p.locator('#naming-birth-form'),form=p.locator('#naming-form'),result=p.locator('#naming-result');
   await birth.locator('[name=date]').fill('1990-02-02');
   await birth.locator('[name=time]').fill('22:10');
   await birth.locator('.chart-settings-open').click();
   await p.locator('#naming-settings [name=dayRule]').selectOption('midnight');
   await p.locator('#naming-settings .chart-settings-apply').click();
   await birth.locator('button[type=submit]').click();
   for(let i=0;i<4;i++)await form.evaluate(e=>{
    for(const d of e.querySelectorAll('details:not([open])'))if(d.getClientRects().length)d.open=true;
   });
   await form.locator('[name=given-name]').fill('Kaya');
   await form.locator('[name=given-sounds]').fill('k');
   for(const [meaning,phase] of [['silver','Metal'],['stream','Water']]){
    await form.locator('[name=given-meaning]').fill(meaning);
    await form.locator('[name=given-phase]').selectOption(phase);
    await form.locator('button[type=submit]').click();
    await result.locator('[data-keep-naming-comparison]').click();
   }
   const held=p.locator('#naming-held-comparisons');
   const detail=held.locator('[data-naming-held-contrast]');
   if(!await detail.evaluate(e=>e.open))await detail.locator(':scope > summary').click();
   const section=detail.locator('[data-naming-kept-meaning-options="1,2"]');
   const list=section.locator('[data-naming-resolved-meaning-presence]');
   const check=async l=>{
    assert.equal(await section.getAttribute('data-naming-meaning-chart-scope'),'resolved');
    assert.equal(await list.getAttribute('data-naming-resolved-meaning-presence'),'hidden-included/hidden-included');
    assert.deepEqual(await list.locator('[data-naming-resolved-meaning-state]').evaluateAll(es=>es.map(e=>e.dataset.namingResolvedMeaningState)),
     ['hidden-only','visible']);
    assert.equal(await section.locator('[data-case-count]').count(),0);
    assert.match(await list.innerText(),{en:/silver.*found only in hidden stems[\s\S]*stream.*visible in stems or branches/u,
     ko:/silver.*지장간에서만 확인[\s\S]*stream.*천간·지지에서 확인/u,ja:/silver.*蔵干のみで確認[\s\S]*stream.*天干・地支で確認/u}[l]);
    assert.doesNotMatch(await list.innerText(),/possible charts|명식 후보|命式候補/u);
    assert.ok(await list.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
   };
   await check(lang);
   const next={en:'ko',ko:'ja',ja:'en'}[lang];await p.locator('#site-locale').selectOption(next);await settled(p,next);
   await check(next);
   assert.equal(await birth.locator('[name=time]').inputValue(),'22:10');
   await held.locator('[data-naming-held-name]').last().locator('button').last().click();
   assert.equal(await list.count(),0);
  }finally{await ctx.close();}
 }
 console.log('Naming retains a visible-versus-hidden meaning contrast on one resolved chart with the same overall summary in all six contexts.');


 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const ctx=await browser.newContext({viewport:{width,height:850}});
  try{
   await ctx.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await ctx.newPage();p.setDefaultTimeout(12000);await p.goto(base+'/date-selection.html');await settled(p,lang);
   const birth=p.locator('#chart-form'),f=p.locator('#date-review-form'),pair=p.locator('#paired-date-rules');
   await birth.locator('#birth-date').fill('1994-03-25');
   await birth.locator('[name=zone]').selectOption('Asia/Seoul');
   const ensureOpen=async el=>{if(!await el.evaluate(e=>e.open))await el.locator(':scope > summary').click();};
   await ensureOpen(p.locator('#date-birth-options'));
   const unknown=birth.locator('#birth-time-unknown');
   if(await unknown.isChecked())await unknown.uncheck();
   await birth.locator('#birth-time').fill('10:10');
   await birth.locator('.chart-settings-open').click();
   await p.locator('#chart-settings [name=dayRule]').selectOption('midnight');
   await p.locator('#chart-settings .chart-settings-apply').click();
   if((await p.locator('#date-chart-mode').getAttribute('data-date-basis'))!=='ready')await birth.locator('button[type=submit]').click();
   const a='2028-02-16',b='2028-02-17';
   await f.locator('[name=zone]').selectOption('Asia/Seoul');
   await f.locator('[name=start]').fill(a);await f.locator('[name=end]').fill(b);
   await f.locator('[name=time]').fill('23:00');
   await f.locator('.date-review-settings-open').click();
   const settings=f.locator('#date-review-settings');
   await ensureOpen(settings.locator('#date-time-options'));
   const anchor=settings.locator('#date-position-options');await ensureOpen(anchor);
   await anchor.locator('[name=position]').selectOption('hour');
   await settings.locator('[name=windowEnd]').fill('01:00');
   await settings.locator('[name=endDayOffset]').selectOption('1');
   await settings.locator('.chart-settings-apply').click();
   await settings.waitFor({state:'hidden'});
   await f.locator('button[type=submit]').click();
   async function compare(first,second){
    await pair.locator('[name=pairDateFirst]').evaluate(e=>{for(let x=e;x;x=x.parentElement)if(x.tagName==='DETAILS')x.open=true;});
    await pair.locator('[name=pairDateFirst]').selectOption(first);
    await pair.locator('[name=pairDateSecond]').selectOption(second);
    await pair.locator('button[type=submit]').click();
   }
   const out=pair.locator('[data-date-dual-contacts]');
   await compare(a,b);await ensureOpen(out);
   const note=out.locator('[data-date-daily-shared-pair-base=branch]');
   const words={en:/Same pair keeps both kinds of evidence/u,ko:/같은 글자 쌍의 근거는 유지되고 일운만 달라질 때/u,ja:/同じ組み合わせの根拠は変わらず、日運だけが異なるとき/u};
   const slot=x=>note.locator('[data-date-daily-offset="'+x+'"]');
   const witness=(row,selector)=>row.locator(selector+' [data-date-daily-witness]').evaluateAll(es=>
    es.map(e=>[e.dataset.dateDailyWitness,e.dataset.observed,e.dataset.level,e.dataset.repeatsBase??null]));
   const baseRules=[
    ['punishment-pair','In','wolun',null],['six-harm','In','wolun',null],
    ['punishment-pair','Sin','seun',null],['six-break','Sin','seun',null],['six-harmony','Sin','seun',null],
   ];
   const repeated=['punishment-pair','six-break','six-harmony'].map(id=>[id,'Sin','ilun','true']);
   const check=async(l,first,second)=>{
    await ensureOpen(note);assert.match(await note.locator(':scope > summary').innerText(),words[l]);
    assert.equal(await note.getAttribute('data-elapsed-ms'),'7200000');
    const a=slot('0:3600000'),b=slot('3600000:7200000');
    for(const row of [a,b])assert.deepEqual(await witness(row,'[data-date-daily-base]'),baseRules);
    assert.deepEqual(await witness(a,'[data-date-daily-side='+first+']'),[]);
    assert.deepEqual(await witness(a,'[data-date-daily-side='+second+']'),repeated);
    assert.deepEqual(await witness(b,'[data-date-daily-side='+first+']'),repeated);
    assert.deepEqual(await witness(b,'[data-date-daily-side='+second+']'),[['half-combination','Yu','ilun','false']]);
    assert.ok(await note.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
   };
   await check(lang,'first','second');
   const next={en:'ko',ko:'ja',ja:'en'}[lang];await p.locator('#site-locale').selectOption(next);await settled(p,next);
   await check(next,'first','second');
   await compare(b,a);await ensureOpen(out);await check(next,'second','first');
   await assertLanguage(p,next,'date-selection.html');
  }finally{await ctx.close();}
 }
 console.log('Date Selection keeps both kinds of evidence on one shared non-daily pair in all six contexts.');

 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const ctx=await browser.newContext({viewport:{width,height:850}});
  try{
   await ctx.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await ctx.newPage();p.setDefaultTimeout(12000);await p.goto(base+'/date-selection.html');await settled(p,lang);
   const birth=p.locator('#chart-form'),f=p.locator('#date-review-form'),pair=p.locator('#paired-date-rules');
   await birth.locator('#birth-date').fill('1998-03-18');
   await birth.locator('[name=zone]').selectOption('Asia/Seoul');
   const ensureOpen=async el=>{if(!await el.evaluate(e=>e.open))await el.locator(':scope > summary').click();};
   await ensureOpen(p.locator('#date-birth-options'));
   const unknown=birth.locator('#birth-time-unknown');
   if(await unknown.isChecked())await unknown.uncheck();
   await birth.locator('#birth-time').fill('10:10');
   await birth.locator('.chart-settings-open').click();
   await p.locator('#chart-settings [name=dayRule]').selectOption('midnight');
   await p.locator('#chart-settings .chart-settings-apply').click();
   if((await p.locator('#date-chart-mode').getAttribute('data-date-basis'))!=='ready')await birth.locator('button[type=submit]').click();
   const a='2025-08-07',b='2025-08-09';
   await f.locator('[name=zone]').selectOption('Asia/Seoul');
   await f.locator('[name=start]').fill(a);await f.locator('[name=end]').fill(b);
   await f.locator('[name=time]').fill('08:00');
   await f.locator('.date-review-settings-open').click();
   const settings=f.locator('#date-review-settings');
   await ensureOpen(settings.locator('#date-time-options'));
   const anchor=settings.locator('#date-position-options');await ensureOpen(anchor);
   await anchor.locator('[name=position]').selectOption('hour');
   await settings.locator('[name=windowEnd]').fill('12:00');
   await settings.locator('[name=endDayOffset]').selectOption('0');
   await settings.locator('.chart-settings-apply').click();
   await settings.waitFor({state:'hidden'});
   await f.locator('button[type=submit]').click();
   async function compare(first,second){
    await pair.locator('[name=pairDateFirst]').evaluate(e=>{for(let x=e;x;x=x.parentElement)if(x.tagName==='DETAILS')x.open=true;});
    await pair.locator('[name=pairDateFirst]').selectOption(first);
    await pair.locator('[name=pairDateSecond]').selectOption(second);
    await pair.locator('button[type=submit]').click();
   }
   const out=pair.locator('[data-date-dual-contacts]');
   await compare(a,b);await ensureOpen(out);
   const detail=out.locator('[data-date-same-pair-source=branch]');
   const words={en:/same sign pair has the same rules.*different timing level/u,ko:/같은 글자 쌍에서 같은 관계들이 성립하지만.*근거가 되는 운은 서로 다릅니다/u,ja:/同じ干支の組み合わせに同じ関係.*根拠となる運は異なります/u};
   const check=async(l,one,two)=>{
    assert.equal(await detail.getAttribute('data-elapsed-ms'),'14400000');
    assert.equal(await detail.locator('[data-date-same-pair-offset]').getAttribute('data-date-same-pair-offset'),'0:14400000');
    const witness=detail.locator('[data-date-same-pair-witness="Sa:Sin"]');
    assert.equal(await witness.getAttribute('data-first-period'),one);
    assert.equal(await witness.getAttribute('data-second-period'),two);
    assert.deepEqual(await witness.locator(':scope > a').evaluateAll(es=>es.map(e=>e.hash).sort()),['#punishment-pair','#six-break','#six-harmony']);
    const role=witness.locator('[data-date-moved-role-contrast]');
    const expected=one==='ilun'?['indirect-wealth','peer']:['peer','indirect-wealth'];
    assert.equal(await role.getAttribute('data-first-visible'),expected[0]);
    assert.equal(await role.getAttribute('data-second-visible'),expected[1]);
    assert.equal(await role.getAttribute('data-principal'),'seven-killings');
    assert.deepEqual(await role.locator('a').evaluateAll(es=>es.map(e=>e.hash)),[...expected.map(x=>'#'+x),'#seven-killings']);
    assert.match(await role.innerText(),{en:/visible Ten Gods differ.*principal hidden Ten God is the same/u,ko:/지장간 정기의 십성은 같지만 천간 십성은 서로 다릅니다/u,ja:/蔵干の本気の通変星は同じ.*天干の通変星は異なります/u}[l]);
    assert.match(await detail.innerText(),words[l]);
    assert.ok(await detail.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
   };
   await check(lang,'ilun','wolun');
   const next={en:'ko',ko:'ja',ja:'en'}[lang];await p.locator('#site-locale').selectOption(next);await settled(p,next);
   await ensureOpen(out);await check(next,'ilun','wolun');
   await compare(b,a);await ensureOpen(out);await check(next,'wolun','ilun');
   await assertLanguage(p,next,'date-selection.html');
  }finally{await ctx.close();}
 }
 console.log('Date Selection distinguishes the same precise mixed contact supplied by different levels in all six contexts.');
 console.log('Date Selection distinguishes different visible roles on the same mixed contact as its source level changes in all six contexts.');
 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const ctx=await browser.newContext({viewport:{width,height:850}});
  try{
   await ctx.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await ctx.newPage();p.setDefaultTimeout(12000);await p.goto(base+'/date-selection.html');await settled(p,lang);
   const birth=p.locator('#chart-form'),f=p.locator('#date-review-form'),pair=p.locator('#paired-date-rules');
   await birth.locator('#birth-date').fill('1997-01-18');
   await birth.locator('[name=zone]').selectOption('Asia/Seoul');
   const ensureOpen=async el=>{if(!await el.evaluate(e=>e.open))await el.locator(':scope > summary').click();};
   await ensureOpen(p.locator('#date-birth-options'));
   const unknown=birth.locator('#birth-time-unknown');
   if(await unknown.isChecked())await unknown.uncheck();
   await birth.locator('#birth-time').fill('10:10');
   await birth.locator('.chart-settings-open').click();
   await p.locator('#chart-settings [name=dayRule]').selectOption('midnight');
   await p.locator('#chart-settings .chart-settings-apply').click();
   if((await p.locator('#date-chart-mode').getAttribute('data-date-basis'))!=='ready')await birth.locator('button[type=submit]').click();
   const a='2025-06-04',b='2025-06-06';
   await f.locator('[name=zone]').selectOption('Asia/Seoul');
   await f.locator('[name=start]').fill(a);await f.locator('[name=end]').fill(b);
   await f.locator('[name=time]').fill('08:00');
   await f.locator('.date-review-settings-open').click();
   const settings=f.locator('#date-review-settings');
   await ensureOpen(settings.locator('#date-time-options'));
   const anchor=settings.locator('#date-position-options');await ensureOpen(anchor);
   await anchor.locator('[name=position]').selectOption('day');
   await settings.locator('[name=windowEnd]').fill('12:00');
   await settings.locator('[name=endDayOffset]').selectOption('0');
   await settings.locator('.chart-settings-apply').click();
   await settings.waitFor({state:'hidden'});
   await f.locator('button[type=submit]').click();
   async function compare(first,second){
    await pair.locator('[name=pairDateFirst]').evaluate(e=>{for(let x=e;x;x=x.parentElement)if(x.tagName==='DETAILS')x.open=true;});
    await pair.locator('[name=pairDateFirst]').selectOption(first);
    await pair.locator('[name=pairDateSecond]').selectOption(second);
    await pair.locator('button[type=submit]').click();
   }
   const out=pair.locator('[data-date-dual-contacts]');
   await compare(a,b);await ensureOpen(out);
   const detail=out.locator('[data-date-retained-yearly-pair=branch]');
   const words={en:/supported by Seun in both bookings.*same complete support from Wolun/u,ko:/세운에서 같은 글자 쌍과 관계가 모두 확인됩니다.*월운에서도 같은 관계가 모두 성립하는 일정은 하나뿐/u,ja:/年運で同じ干支の組み合わせ.*月運でもすべてが成立するのは一方/u};
   const check=async(l,monthlyOn)=>{
    assert.equal(await detail.getAttribute('data-elapsed-ms'),'14400000');
    assert.equal(await detail.locator('[data-date-retained-yearly-offset]').getAttribute('data-date-retained-yearly-offset'),'0:14400000');
    const witness=detail.locator('[data-date-retained-yearly-witness="Sin:Sa"]');
    assert.equal(await witness.getAttribute('data-retained-period'),'seun');
    assert.equal(await witness.getAttribute('data-monthly-on'),monthlyOn);
    assert.deepEqual(await witness.locator(':scope > a').evaluateAll(es=>es.map(e=>e.hash).sort()),['#punishment-pair','#six-break','#six-harmony']);
    const role=witness.locator('[data-date-yearly-role-contrast]');
    assert.equal(await role.getAttribute('data-year-visible'),'direct-wealth');
    assert.equal(await role.getAttribute('data-month-visible'),'rival');
    assert.equal(await role.getAttribute('data-principal'),'seven-killings');
    assert.deepEqual(await role.locator('a').evaluateAll(es=>es.map(e=>e.hash)),['#direct-wealth','#rival','#seven-killings']);
    assert.match(await role.innerText(),{en:/share the principal hidden Ten God.*visible Ten Gods differ/u,
     ko:/본기의 십성은 같지만 천간 십성은 다릅니다/u,ja:/蔵干の本気は同じ.*天干の通変星は異なります/u}[l]);
    assert.match(await detail.innerText(),words[l]);
    assert.ok(await detail.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
   };
   await check(lang,'first');
   const next={en:'ko',ko:'ja',ja:'en'}[lang];await p.locator('#site-locale').selectOption(next);await settled(p,next);
   await ensureOpen(out);await check(next,'first');
   await compare(b,a);await ensureOpen(out);await check(next,'second');
   await assertLanguage(p,next,'date-selection.html');
  }finally{await ctx.close();}
 }
 console.log('Date Selection retains the full yearly mixed contact while monthly support differs in all six contexts.');
 console.log('Date Selection distinguishes different visible roles on a retained mixed yearly and monthly branch contact in all six contexts.');

 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const ctx=await browser.newContext({viewport:{width,height:850}});
  try{
   await ctx.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await ctx.newPage();await p.goto(base+'/date-selection.html');await settled(p,lang);
   const birth=p.locator('#chart-form'),f=p.locator('#date-review-form'),r=p.locator('#date-review-results');
   const open=async e=>{if(!await e.evaluate(x=>x.open))await e.locator(':scope > summary').click();};
   await birth.locator('#birth-date').fill('2024-02-04');
   await birth.locator('[name=zone]').selectOption('Asia/Seoul');
   const enter=async time=>{
    await open(p.locator('#date-birth-options'));
    if(await birth.locator('#birth-time-unknown').isChecked())await birth.locator('#birth-time-unknown').uncheck();
    await birth.locator('#birth-time').fill(time);
    await birth.locator('button[type=submit]').click();
    assert.equal(await p.locator('#date-chart-mode').getAttribute('data-date-basis'),'ready');
   };
   await enter('17:26');
   await f.locator('[name=zone]').selectOption('Asia/Seoul');
   await f.locator('[name=start]').fill('2027-02-10');await f.locator('[name=end]').fill('2027-02-10');
   await f.locator('[name=time]').fill('10:00');
   await f.locator('.date-review-settings-open').click();
   const settings=f.locator('#date-review-settings');
   await open(settings.locator('#date-time-options'));await open(settings.locator('#date-position-options'));
   await settings.locator('[name=position]').selectOption('month');
   await settings.locator('[name=windowEnd]').fill('11:00');await settings.locator('[name=endDayOffset]').selectOption('0');
   await open(settings.locator('#date-planning-options'));
   await settings.locator('[name=minimumMinutes]').fill('60');
   await settings.locator('.chart-settings-apply').click();await settings.waitFor({state:'hidden'});
   const submit=f.locator('button[type=submit]');await submit.click();
   const caveat=r.locator('[data-date-natal-solar-minute]'),day=r.locator('#date-plan-2027-02-10');
   const words={en:/year and month pillars.*does not change the scheduling checks/u,ko:/연주와 월주.*일정 조건에는 영향을 주지 않습니다/u,ja:/年柱と月柱.*日程条件の確認には影響しません/u};
   assert.equal(await caveat.getAttribute('data-date-natal-solar-minute'),'year-month');
   assert.equal(await caveat.getAttribute('data-date-daeun-mode'),null);
   assert.equal(await caveat.locator('time').getAttribute('datetime'),'2024-02-04T08:26:49.630Z');
   assert.match(await caveat.innerText(),words[lang]);
   assert.equal(await caveat.evaluate(e=>Boolean(e.closest('[data-date-result-schedule]'))),false);
   const next={en:'ko',ko:'ja',ja:'en'}[lang];await p.locator('#site-locale').selectOption(next);await settled(p,next);
   assert.match(await caveat.innerText(),words[next]);assert.ok(await caveat.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
   const clash=async level=>{
    await day.locator(':scope > details').evaluateAll(es=>es.forEach(e=>e.open=true));
    return day.locator('[data-level="'+level+'"] .date-review-axis').nth(1).locator('a[href$="#six-clash"]').count();
   };
   const schedule=async()=>({summary:await day.locator(':scope > summary').innerText(),fit:await day.locator('.date-fit-trace').innerText()});
   const practical=await schedule();
   assert.equal(await clash('seun'),1);assert.equal(await clash('ilun'),0);
   await enter('17:25');await submit.click();assert.equal(await caveat.count(),0);
   assert.deepEqual(await schedule(),practical);assert.equal(await clash('seun'),1);
   await enter('17:27');await submit.click();assert.equal(await caveat.count(),0);
   assert.deepEqual(await schedule(),practical);assert.equal(await clash('seun'),0);assert.equal(await clash('ilun'),1);
   const direction=async(value,sex='')=>{
    await open(p.locator('#date-birth-options'));await birth.locator('#daeun-sex').selectOption(sex);
    await birth.locator('.chart-settings-open').click();
    const dialog=birth.locator('#chart-settings');await open(dialog.locator('#daeun-options'));
    await dialog.locator('[name=daeunDirection]').selectOption(value);
    await dialog.locator('.chart-settings-apply').click();await dialog.waitFor({state:'hidden'});
   };
   const personal=day.locator('[data-date-personal-daeun]');
   const manualCopy={en:/manually selected direction stays fixed.*first period has started/u,ko:/직접 선택한 순행·역행은 그대로 유지됩니다.*첫 대운의 시작 여부/u,ja:/手動で選んだ順行・逆行は変わりません.*最初の大運が始まっているか/u};
   const autoCopy={en:/traditional direction.*first period has started/u,ko:/전통 규칙에 따른 순행·역행.*첫 대운의 시작 여부/u,ja:/伝統的な規則による順行・逆行.*最初の大運が始まっているか/u};
   await direction('forward');await enter('17:26');await submit.click();
   assert.equal(await caveat.getAttribute('data-date-daeun-mode'),'manual');assert.equal(await caveat.getAttribute('data-direction-may-differ'),'false');
   assert.match(await caveat.innerText(),manualCopy[next]);assert.equal(await personal.getAttribute('data-date-personal-daeun'),'current');
   assert.equal(await personal.getAttribute('data-date-daeun-order'),'1');assert.deepEqual(await schedule(),practical);
   await enter('17:27');await submit.click();
   assert.equal(await caveat.count(),0);assert.equal(await personal.getAttribute('data-date-personal-daeun'),'before-first');assert.deepEqual(await schedule(),practical);
   await direction('','male');await enter('17:26');await submit.click();
   assert.equal(await caveat.getAttribute('data-date-daeun-mode'),'birth-rule');assert.equal(await caveat.getAttribute('data-direction-may-differ'),'true');
   assert.match(await caveat.innerText(),autoCopy[next]);assert.deepEqual(await schedule(),practical);
   await p.locator('#clear-date-birth').click();await f.locator('#date-schedule-only').click();
   assert.equal(await caveat.count(),0);assert.deepEqual(await schedule(),practical);
   await assertLanguage(p,next,'date-selection.html');
  }finally{await ctx.close();}
 }
 console.log('Date Selection keeps the natal minute and mode-specific Daeun caveats separate from unchanged scheduling eligibility in all six contexts.');


 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const ctx=await browser.newContext({viewport:{width,height:850}});
  try{
   await ctx.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await ctx.newPage();p.setDefaultTimeout(12000);await p.goto(base+'/timing.html');await settled(p,lang);
   const birth=p.locator('#chart-form');
   await p.locator('#birth-date').fill('1994-03-09');await p.locator('#birth-time').fill('10:10');
   await birth.locator('.chart-settings-open').click();
   const settings=birth.locator('#chart-settings');
   await settings.locator('[name=dayRule]').selectOption('midnight');
   await settings.locator('.chart-settings-apply').click();
   await birth.locator('button[type=submit]').click();
   const form=p.locator('#layered-timing-form');
   await form.locator('[name=date]').fill('2027-03-28');await form.locator('[name=time]').fill('12:00');
   await form.locator('.timing-settings-open').click();
   await form.locator('[name=direction]').selectOption('reverse');
   await form.locator('#timing-observation-settings .chart-settings-apply').click();
   await form.locator('button[type=submit]').click();
   const panel=p.locator('#personal-timing-comparison');
   const open=async d=>{if(!await d.evaluate(e=>e.open))await d.locator(':scope > summary').click();};
   await open(panel);
   await panel.locator('[name=comparisonDate]').fill('2027-03-30');await panel.locator('[name=comparisonTime]').fill('12:00');
   await panel.locator('button[type=submit]').click();
   await panel.locator('[data-life-question-progression] > select').selectOption('career-transition');
   const question=panel.locator('[data-occupied-question-evidence=career-transition]');await open(question);
   const pair=question.locator('[data-occupied-question-coexistence=career-transition]');await open(pair);
   const selects=pair.locator('[data-occupied-coexistence-controls] select');
   await selects.nth(0).selectOption('transferable-output');await selects.nth(1).selectOption('resources-for-transition');
   const source=pair.locator('[data-question-factor-period-sources]');
   const text={
    en:[/still present together in Seun and now also in Ilun.*Hurting Officer.*Direct Wealth/u,
        /no longer together in Ilun, but both remain in Seun.*Hurting Officer.*Direct Wealth/u],
    ko:[/세운에 계속 함께 나타나고, 일운에도 함께 나타나기 시작합니다.*상관.*정재/u,
        /일운에서 더는 함께 나타나지 않지만, 세운에는 둘 다 남아 있습니다.*상관.*정재/u],
    ja:[/年運に引き続きそろい、ここから日運にもそろいます.*傷官.*正財/u,
        /日運では二つがそろわなくなりますが、年運にはどちらも残ります.*傷官.*正財/u],
   };
   const expected=[['daily-added','seun','ilun','hurting-officer,direct-wealth','2027-03-28T15:00:00.000Z'],
    ['daily-ended','seun','ilun','hurting-officer,direct-wealth','2027-03-29T15:00:00.000Z']];
   const check=async l=>{
    await open(source);
    const rows=source.locator('[data-question-retained-pair-source-change][data-retained-level]');
    assert.deepEqual(await rows.evaluateAll(es=>es.map(e=>[
     e.dataset.questionRetainedPairSourceChange,e.dataset.retainedLevel,e.dataset.sharedLevel,e.dataset.roles,e.querySelector('time')?.dateTime,
    ])),expected);
    for(let i=0;i<2;i++)assert.match(await rows.nth(i).innerText(),text[l][i]);
    assert.equal(await pair.locator('[data-coexisting-question-state=together]').getAttribute('data-elapsed-ms'),'172800000');
    assert.ok(await source.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
   };
   await check(lang);
   const next={en:'ko',ko:'ja',ja:'en'}[lang];await p.locator('#site-locale').selectOption(next);await settled(p,next);
   await check(next);
   await assertLanguage(p,next,'timing.html');
  }finally{await ctx.close();}
 }
 console.log('Timing retains both verified annual roles as their daily overlap joins or ends in all six contexts.');

 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const ctx=await browser.newContext({viewport:{width,height:850}});
  try{
   await ctx.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await ctx.newPage();p.setDefaultTimeout(12000);await p.goto(base+'/timing.html');await settled(p,lang);
   const birth=p.locator('#chart-form');
   await p.locator('#birth-date').fill('1994-03-18');await p.locator('#birth-time').fill('10:10');
   await birth.locator('.chart-settings-open').click();
   const settings=birth.locator('#chart-settings');
   await settings.locator('[name=dayRule]').selectOption('midnight');
   await settings.locator('.chart-settings-apply').click();
   await birth.locator('button[type=submit]').click();
   const form=p.locator('#layered-timing-form');
   await form.locator('[name=date]').fill('2025-02-03');await form.locator('[name=time]').fill('10:00');
   await form.locator('.timing-settings-open').click();
   await form.locator('[name=direction]').selectOption('reverse');
   await form.locator('#timing-observation-settings .chart-settings-apply').click();
   await form.locator('button[type=submit]').click();
   const panel=p.locator('#personal-timing-comparison');
   const open=async d=>{if(!await d.evaluate(e=>e.open))await d.locator(':scope > summary').click();};
   await open(panel);
   await panel.locator('[name=comparisonDate]').fill('2025-02-05');await panel.locator('[name=comparisonTime]').fill('18:00');
   await panel.locator('button[type=submit]').click();
   await panel.locator('[data-life-question-progression] > select').selectOption('career-transition');
   const question=panel.locator('[data-occupied-question-evidence=career-transition]');await open(question);
   const pair=question.locator('[data-occupied-question-coexistence=career-transition]');await open(pair);
   const selects=pair.locator('[data-occupied-coexistence-controls] select');
   await selects.nth(0).selectOption('transferable-output');await selects.nth(1).selectOption('new-requirements');
   const source=pair.locator('[data-question-factor-period-sources]');
   const check=async l=>{
    await open(source);
    const row=source.locator('[data-question-retained-pair-source-change=shared-period-handoff]');
    assert.deepEqual(await row.evaluate(e=>[e.dataset.priorSharedLevel,e.dataset.sharedLevel,e.dataset.roles,e.querySelector('time')?.dateTime]),
     ['seun','wolun','hurting-officer,direct-officer','2025-02-03T14:10:29.634Z']);
    assert.match(await row.innerText(),{
     en:/same two Ten Gods remain present together.*from Seun to Wolun.*Hurting Officer.*Direct Officer/u,
     ko:/두 십성이 계속 함께.*세운에서 월운으로.*상관.*정관/u,
     ja:/同じ二つの通変星が引き続き.*年運から月運.*傷官.*正官/u,
    }[l]);
    assert.equal(await pair.locator('[data-coexisting-question-state=together]').getAttribute('data-elapsed-ms'),'201600000');
    assert.ok(await source.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
   };
   await check(lang);
   const next={en:'ko',ko:'ja',ja:'en'}[lang];await p.locator('#site-locale').selectOption(next);await settled(p,next);
   await check(next);
  }finally{await ctx.close();}
 }
 console.log('Timing follows both exact Ten Gods from their shared annual source to their shared monthly source in all six contexts.');

 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const ctx=await browser.newContext({viewport:{width,height:850}});
  try{
   await ctx.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await ctx.newPage();p.setDefaultTimeout(12000);await p.goto(base+'/timing.html');await settled(p,lang);
   const birth=p.locator('#chart-form');
   await p.locator('#birth-date').fill('1994-03-09');await p.locator('#birth-time').fill('10:10');
   await birth.locator('.chart-settings-open').click();
   const settings=birth.locator('#chart-settings');
   await settings.locator('[name=dayRule]').selectOption('midnight');
   await settings.locator('.chart-settings-apply').click();
   await birth.locator('button[type=submit]').click();
   const form=p.locator('#layered-timing-form');
   await form.locator('[name=date]').fill('2027-07-07');await form.locator('[name=time]').fill('00:00');
   await form.locator('.timing-settings-open').click();
   await form.locator('[name=direction]').selectOption('reverse');
   await form.locator('#timing-observation-settings .chart-settings-apply').click();
   await form.locator('button[type=submit]').click();
   const panel=p.locator('#personal-timing-comparison');
   const open=async d=>{if(!await d.evaluate(e=>e.open))await d.locator(':scope > summary').click();};
   await open(panel);
   await panel.locator('[name=comparisonDate]').fill('2027-07-08');await panel.locator('[name=comparisonTime]').fill('12:00');
   await panel.locator('button[type=submit]').click();
   await panel.locator('[data-life-question-progression] > select').selectOption('career-transition');
   const question=panel.locator('[data-occupied-question-evidence=career-transition]');await open(question);
   const pair=question.locator('[data-occupied-question-coexistence=career-transition]');await open(pair);
   const selects=pair.locator('[data-occupied-coexistence-controls] select');
   await selects.nth(0).selectOption('transferable-output');await selects.nth(1).selectOption('resources-for-transition');
   const source=pair.locator('[data-question-factor-period-sources]');
   const check=async l=>{
    await open(source);
    const row=source.locator('[data-question-retained-pair-source-change=monthly-added]');
    assert.deepEqual(await row.evaluate(e=>[e.dataset.retainedLevel,e.dataset.sharedLevel,e.dataset.roles,e.querySelector('time')?.dateTime]),
     ['seun','wolun','hurting-officer,direct-wealth','2027-07-07T07:36:49.151Z']);
    assert.match(await row.innerText(),{
     en:/same two Ten Gods are still present together in Seun and now also in Wolun.*Hurting Officer.*Direct Wealth/u,
     ko:/세운에 계속 함께.*월운에도 함께.*상관.*정재/u,
     ja:/年運に引き続き.*月運にも.*傷官.*正財/u,
    }[l]);
    assert.equal(await pair.locator('[data-coexisting-question-state=together]').getAttribute('data-elapsed-ms'),'129600000');
    assert.ok(await source.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
   };
   await check(lang);
   const next={en:'ko',ko:'ja',ja:'en'}[lang];await p.locator('#site-locale').selectOption(next);await settled(p,next);
   await check(next);
  }finally{await ctx.close();}
 }
 console.log('Timing shows a monthly source joining the same still-shared annual roles in all six contexts.');

 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const ctx=await browser.newContext({viewport:{width,height:850}});
  try{
   await ctx.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await ctx.newPage();p.setDefaultTimeout(12000);await p.goto(base+'/timing.html');await settled(p,lang);
   const birth=p.locator('#chart-form');
   await p.locator('#birth-date').fill('1994-03-09');await p.locator('#birth-time').fill('10:10');
   await birth.locator('.chart-settings-open').click();
   const settings=birth.locator('#chart-settings');
   await settings.locator('[name=dayRule]').selectOption('midnight');
   await settings.locator('.chart-settings-apply').click();
   await birth.locator('button[type=submit]').click();
   const form=p.locator('#layered-timing-form');
   await form.locator('[name=date]').fill('2027-07-26');await form.locator('[name=time]').fill('12:00');
   await form.locator('.timing-settings-open').click();
   await form.locator('[name=direction]').selectOption('reverse');
   await form.locator('#timing-observation-settings .chart-settings-apply').click();
   await form.locator('button[type=submit]').click();
   const panel=p.locator('#personal-timing-comparison');
   const open=async d=>{if(!await d.evaluate(e=>e.open))await d.locator(':scope > summary').click();};
   await open(panel);
   await panel.locator('[name=comparisonDate]').fill('2027-07-28');await panel.locator('[name=comparisonTime]').fill('12:00');
   await panel.locator('button[type=submit]').click();
   await panel.locator('[data-life-question-progression] > select').selectOption('career-transition');
   const question=panel.locator('[data-occupied-question-evidence=career-transition]');await open(question);
   const pair=question.locator('[data-occupied-question-coexistence=career-transition]');await open(pair);
   const selects=pair.locator('[data-occupied-coexistence-controls] select');
   await selects.nth(0).selectOption('transferable-output');await selects.nth(1).selectOption('resources-for-transition');
   const source=pair.locator('[data-question-factor-period-sources]');
   const check=async l=>{
    await open(source);
    const rows=source.locator('[data-retained-levels="seun,wolun"]');
    assert.deepEqual(await rows.evaluateAll(els=>els.map(e=>[e.dataset.questionRetainedPairSourceChange,e.dataset.sharedLevel,e.dataset.roles,e.querySelector('time')?.dateTime])),[
     ['daily-added','ilun','hurting-officer,direct-wealth','2027-07-26T15:00:00.000Z'],
     ['daily-ended','ilun','hurting-officer,direct-wealth','2027-07-27T15:00:00.000Z']]);
    assert.match(await rows.first().innerText(),{
     en:/still present together in Seun and Wolun and now also in Ilun.*Hurting Officer.*Direct Wealth/u,
     ko:/세운과 월운에 계속 함께.*일운에도 함께.*상관.*정재/u,
     ja:/年運と月運に引き続き.*日運にも.*傷官.*正財/u,
    }[l]);
    assert.equal(await pair.locator('[data-coexisting-question-state=together]').getAttribute('data-elapsed-ms'),'172800000');
    assert.ok(await source.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
   };
   await check(lang);
   const next={en:'ko',ko:'ja',ja:'en'}[lang];await p.locator('#site-locale').selectOption(next);await settled(p,next);
   await check(next);
  }finally{await ctx.close();}
 }
 console.log('Timing keeps two checked longer periods as an exact Ilun overlap joins and leaves in all six contexts.');



const fixtures=[
 ['calendar','calculator.html','.chart-settings-open','#chart-settings'],
 ['timing','timing.html?example=timing-observed-decade-role-contrast','.timing-settings-open','#timing-observation-settings'],
 ['relationship','relationship.html?example=relationship-staggered-decade-short','.comparison-settings-open','#comparison-birth-settings'],
 ['date','date-selection.html?example=date-selection-day-window-shares','.date-review-settings-open','#date-review-settings'],
 ['naming','naming.html','#naming-birth-form .chart-settings-open','#naming-settings'],
];
const issues=[];
for(const size of [{width:568,height:320},{width:320,height:480}])for(const lang of ['en','ko','ja']){
 const ctx=await browser.newContext({viewport:size});
 try{
  await ctx.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
  for(const [tool,route,button,id] of fixtures){
   const p=await ctx.newPage();await p.goto(base+'/'+route);await settled(p,lang);
   if(['timing','date'].includes(tool)){
    const birth=p.locator('#birth-date');
    if(!await birth.inputValue()){await birth.fill('1994-03-18');await p.locator('#birth-time').fill('10:10');}
    await p.locator('#chart-form button[type=submit]').click();
   }
   const trigger=p.locator(button),dialog=p.locator(id);
   await trigger.click();await dialog.waitFor();
   for(const detail of await dialog.locator('details').all())if(await detail.isVisible())await detail.evaluate(e=>e.open=true);
   const footer=dialog.locator('.chart-settings-actions'),footerButtons=footer.locator('button');
   const shell=await dialog.boundingBox();const footerBox=await footer.boundingBox();
   if(process.env.JEONG_SHORT_PROOF&&lang==='ko'&&size.width===320&&['calendar','date'].includes(tool))await p.screenshot({path:process.env.JEONG_SHORT_PROOF+'-'+tool+'.png'});
   if(!shell||shell.y<0||shell.y+shell.height>size.height+1||!footerBox||footerBox.y+footerBox.height>size.height+1)
    issues.push({tool,lang,size,kind:'panel-overflow',shell,footerBox});
   await dialog.evaluate(d=>{
    const body=d.querySelector('.chart-settings-body');body.scrollTop=0;
    [...body.querySelectorAll('summary,input,button,select')].find(e=>e.checkVisibility()&&!e.disabled&&e.tabIndex>=0)?.focus({preventScroll:true});
   });
   const sampled=[];
   let lastIndex=null;
   for(let i=0;i<70;i++){
    await p.keyboard.press('Tab');
    const hit=await dialog.evaluate(d=>{
     const e=document.activeElement;
     if(!e||!d.contains(e))return null;
     const r=e.getBoundingClientRect(),foot=d.querySelector('.chart-settings-actions'),header=d.querySelector('.chart-settings-header');
     const at=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);
     return {index:Array.from(d.querySelectorAll('*')).indexOf(e),target:e.getAttribute('name')||e.className||e.tagName,tag:e.tagName,hides:!at?"outside viewport":!at.contains(e)&&!e.contains(at)?(foot.contains(at)?'footer':header.contains(at)?'header':at.tagName):null};
    });
    if(!hit)continue;
    // Native date/time inputs can take several Tab presses within one control.
    if(hit.index===lastIndex)continue;
    if(sampled.includes(hit.index))break;
    sampled.push(hit.index);lastIndex=hit.index;
    if(hit.hides)issues.push({tool,lang,size,kind:'covered-focus',...hit});
   }
   if(sampled.length<3)issues.push({tool,lang,size,kind:'keyboard-cycle-too-short',visited:sampled.length});
   await p.keyboard.press('Escape');await dialog.waitFor({state:'hidden'});
   if(!await trigger.evaluate(n=>n===document.activeElement))issues.push({tool,lang,size,kind:'focus-not-restored'});
   await p.close();
  }
 }finally{await ctx.close();}
}

assert.deepEqual(issues,[],'Keyboard focus must not be covered by the settings header or footer');
console.log('Settings keyboard focus: five tools, three locales, short portrait and landscape viewports.');

 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const ctx=await browser.newContext({viewport:{width,height:850}});
  try{
   await ctx.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await ctx.newPage();p.setDefaultTimeout(15000);await p.goto(base+'/calculator.html');await settled(p,lang);
   const detail=p.locator('#daily-calendar-detail'),month=p.locator('#daily-calendar-month');
   const term=detail.locator('[data-calendar-term-side]');
   const actual=()=>term.evaluateAll(rows=>rows.map(x=>[x.dataset.calendarTermSide,x.dataset.calendarTermYear??null,x.dataset.calendarTermMonth??null,x.dataset.calendarTermUtc]));
   const applyZone=async zone=>{
    await p.locator('#birth-date').fill('1994-03-18');await p.locator('#birth-time').fill('10:10');
    await p.locator('#birth-time-zone').selectOption(zone);await p.locator('#daeun-sex').selectOption('male');
    await p.locator('#chart-form button[type=submit]').click();
    const panel=p.locator('.calendar-month-view');
    if(!await panel.evaluate(x=>x.open))await panel.locator(':scope > summary').click();
   };
   const selectDay=async(day)=>{
    await month.fill(day.slice(0,7));await month.dispatchEvent('change');
    await p.locator('#daily-calendar-grid button[data-date="'+day+'"]').click();
    await detail.waitFor({state:'visible'});
   };
   const edge='2027-02-04T01:46:24.431Z';
   const spring=[['before','丙午','辛丑',edge],['after','丁未','壬寅',edge]];
   const checkText=async l=>{
    const labels={en:/Before: Year pillar Byeong O.*Month pillar Sin Chuk/u,ko:/절입 전: 연주 병오.*월주 신축/u,ja:/節入り前：年柱 丙午・月柱 辛丑/u};
    assert.match(await term.first().innerText(),labels[l]);
    assert.ok(await detail.evaluate(x=>x.scrollWidth<=x.clientWidth+1));
    await assertLanguage(p,l,'calculator.html');
   };
   await applyZone('Asia/Seoul');await selectDay('2027-02-04');assert.deepEqual(await actual(),spring);await checkText(lang);
   const before=await p.locator('[data-current-period=ilun] time').getAttribute('datetime');
   assert.ok(Date.parse(before)>Date.parse(edge));
   const next={en:'ko',ko:'ja',ja:'en'}[lang];await p.locator('#site-locale').selectOption(next);await settled(p,next);
   assert.deepEqual(await actual(),spring);await checkText(next);
   await selectDay('2027-02-05');assert.equal(await term.count(),0);
   const middle=await p.locator('#daily-calendar-grid .daily-term-label').allTextContents();
   assert.ok(middle.length>=2);
   const ends=await p.locator('#daily-calendar-grid button:has(.daily-term-label)').evaluateAll(xs=>xs.map(x=>x.dataset.date));
   const mid=ends.find(d=>d!=='2027-02-04');assert.ok(mid);await selectDay(mid);assert.equal(await term.count(),0);
   await applyZone('America/New_York');await selectDay('2027-02-03');assert.deepEqual(await actual(),spring);await checkText(next);
   const earlier=await p.locator('[data-current-period=ilun] time').getAttribute('datetime');
   assert.ok(Date.parse(earlier)<Date.parse(edge));
   await selectDay('1901-02-04');
   const firstTerm=await p.locator('#daily-calendar-grid button:has(.daily-term-label)').evaluateAll(xs=>xs.map(x=>x.dataset.date));
   // Select the actual boundary in the selected zone, not an assumed day.
   for(const d of firstTerm){await selectDay(d);if(await term.count())break;}
   const limits=await actual();assert.equal(limits.length,2);assert.equal(limits[0][1],null);assert.equal(limits[1][1],'辛丑');
   await assertLanguage(p,next,'calculator.html');
  }finally{await ctx.close();}
 }
 console.log('Manse shows exact year and month signs before and at a local solar-month boundary in all six contexts.');

 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const ctx=await browser.newContext({viewport:{width,height:850}});
  try{
   await ctx.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await ctx.newPage();p.setDefaultTimeout(15000);await p.goto(base+'/calculator.html');await settled(p,lang);
   const form=p.locator('#chart-form'),root=p.locator('[data-seasonal-phase-state]');
   const unknown=p.locator('#birth-time-unknown');
   await p.locator('#birth-date').fill('1994-04-05');await p.locator('#birth-time-zone').selectOption('Asia/Seoul');await p.locator('#daeun-sex').selectOption('male');
   async function calculate(time){
    if(time){await unknown.uncheck();await p.locator('#birth-time').fill(time);}else await unknown.check();
    await form.locator('button[type=submit]').click();await root.waitFor({state:'visible'});
   }
   const read=()=>root.evaluate(e=>[e.dataset.seasonalPhaseState,e.dataset.seasonalPhaseStatus]);
   const climate=p.locator('[data-natal-climate-observation]'),monthClimate=climate.locator('[data-climate-month-status]');
   const climateLabels={en:/Thermal and moisture evidence/u,ko:/조후의 한난·조습 근거/u,ja:/調候の寒暖・燥湿の根拠/u};
   const getMonthClimate=()=>monthClimate.evaluate(e=>[e.dataset.climateMonthStatus,e.dataset.thermal,e.dataset.moisture]);
   const readCounts=async axis=>climate.locator('[data-climate-axis='+axis+']').evaluate(e=>e.dataset.climateAxis==='thermal'?[e.dataset.cold,e.dataset.warm,e.dataset.unclassified]:[e.dataset.dry,e.dataset.moist,e.dataset.unclassified]);

   const label={en:/Seasonal phase state:/u,ko:/월지와 일간 오행 관계/u,ja:/月支と日干の五行関係/u};
   await calculate('09:30');assert.deepEqual(await read(),['su','compared']);assert.match(await root.innerText(),label[lang]);
   assert.deepEqual(await getMonthClimate(),['checked','warm','unassigned']);
   assert.match(await climate.locator(':scope > summary').innerText(),climateLabels[lang]);
   await climate.locator(':scope > summary').click();
   assert.equal(await climate.locator('[data-climate-slot]').count(),8);
   assert.ok(await climate.evaluate(e=>e.scrollWidth<=e.clientWidth+1));

   const detail=root.locator('..');await root.click();assert.ok(await detail.evaluate(e=>e.open));
   const support=detail.locator('[data-natal-support-components]');await support.locator(':scope > summary').click();
   assert.deepEqual(await support.locator('[data-natal-support-part]').evaluateAll(es=>es.map(e=>[e.dataset.natalSupportPart,e.dataset.supportState])),[['month','not-support'],['day','supports']]);
   const bounds=support.locator('[data-natal-surrounding-support]');
   assert.deepEqual(await bounds.evaluate(e=>[e.dataset.natalSurroundingSupport,e.dataset.minimum,e.dataset.maximum]),['one','1','1']);
   assert.equal(await support.locator('[data-natal-support-slot]').count(),5);
   assert.match(await detail.locator(':scope > p').innerText(),{en:/does not establish overall Day Stem strength/u,ko:/강약이나 용신을 판정한 것은 아닙니다/u,ja:/強弱や用神を判定するものではありません/u}[lang]);
   const next={en:'ko',ko:'ja',ja:'en'}[lang];await p.locator('#site-locale').selectOption(next);await settled(p,next);
   assert.deepEqual(await read(),['su','compared']);assert.match(await root.innerText(),label[next]);
   assert.match(await support.locator(':scope > summary').innerText(),{en:/Visible strength components/u,ko:/강약의 천간·지지 근거/u,ja:/表面の強弱要素/u}[next]);
   await calculate('09:31');assert.deepEqual(await read(),['withheld','minute-conditional']);
   assert.deepEqual(await getMonthClimate(),['withheld','unassigned','unassigned']);
   assert.equal(await climate.locator('[data-climate-slot="month/stem"]').getAttribute('data-climate-status'),'withheld');
   assert.match(await climate.locator(':scope > summary').innerText(),climateLabels[next]);

   assert.equal(await support.locator('[data-natal-support-part=month]').getAttribute('data-support-state'),'withheld');
   assert.equal(await support.locator('[data-natal-support-slot="month/stem"]').getAttribute('data-support-state'),'withheld');
   assert.deepEqual(await bounds.evaluate(e=>[e.dataset.natalSurroundingSupport,e.dataset.minimum,e.dataset.maximum]),['unresolved','1','2']);
   assert.match(await root.innerText(),{en:/solar term falls within the recorded birth minute/u,ko:/1분 안에 절입이 있어/u,ja:/1分以内に節入り/u}[next]);
   await calculate('09:32');assert.deepEqual(await read(),['sang','compared']);assert.match(await root.innerText(),label[next]);
   await calculate('');assert.deepEqual(await read(),['withheld','withheld']);assert.match(await root.innerText(),{en:/is unresolved/u,ko:/미확정/u,ja:/未確定/u}[next]);
   assert.equal(await p.locator('.natal-basics-table td[data-position=hour][data-field=stem] a').count(),0);
   await p.locator('#birth-date').fill('1994-03-18');await calculate('');
   assert.deepEqual(await read(),['withheld','withheld']); // default late-rat convention can leave the Day Stem unresolved
   assert.equal(await bounds.getAttribute('data-natal-surrounding-support'),'withheld');
   await form.locator('select[name=dayRule]').selectOption('midnight');await calculate('');
   assert.deepEqual(await read(),['hyu','compared']);
   assert.deepEqual(await bounds.evaluate(e=>[e.dataset.natalSurroundingSupport,e.dataset.minimum,e.dataset.maximum]),['unresolved','0','2']);
   assert.ok(await support.locator('[data-natal-support-slot^=hour]').evaluateAll(es=>es.every(e=>e.dataset.supportState==='withheld')));
   assert.equal(await p.locator('.natal-basics-table td[data-position=hour][data-field=stem] a').count(),0);
   assert.ok(await detail.evaluate(e=>e.scrollWidth<=e.clientWidth+1));await assertLanguage(p,next,'calculator.html');
   assert.ok(await climate.locator('[data-climate-slot^=hour]').evaluateAll(es=>es.every(e=>e.dataset.climateStatus==='withheld')));
   await p.locator('#birth-date').fill('2000-01-11');await calculate('10:10');
   assert.deepEqual(await getMonthClimate(),['checked','cold','moist']);
   assert.deepEqual(await readCounts('thermal'),['2','5','1']);assert.deepEqual(await readCounts('moisture'),['4','3','1']);
   await p.locator('#birth-date').fill('2000-01-12');await calculate('10:10');
   assert.deepEqual(await getMonthClimate(),['checked','cold','moist']);
   assert.deepEqual(await readCounts('thermal'),['4','4','0']);assert.deepEqual(await readCounts('moisture'),['3','4','1']);
   if(!await climate.evaluate(e=>e.open))await climate.locator(':scope > summary').click();
   assert.equal(await climate.locator('[data-climate-slot]').count(),8);
   assert.ok(await climate.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
   await assertLanguage(p,next,'calculator.html');
   // Test the actual rendered route witness after a live locale switch, not a fresh calculation.
   const balance=p.locator('[data-natal-balance-routes]'),row=id=>balance.locator('[data-balance-route='+id+']');
   const family=(id,f)=>row(id).locator('[data-balance-route-family='+f+']');
   const openBalance=async()=>{if(!await detail.evaluate(e=>e.open))await root.click();if(!await balance.evaluate(e=>e.open))await balance.locator(':scope > summary').click();};
   const routeStates=()=>balance.locator('[data-balance-route]').evaluateAll(es=>es.map(e=>[e.dataset.balanceRoute,e.dataset.routeState]));
   await p.locator('#birth-date').fill('2000-08-20');await calculate('10:10');await openBalance();
   assert.deepEqual(await routeStates(),[['resource-expression','confirmed'],['wealth-resource','confirmed'],['peer-expression','confirmed'],['authority-peer','confirmed']]);
   const res=row('resource-expression');await res.locator(':scope > summary').click();
   const output=family('resource-expression','output'),witness=output.locator('[data-balance-witness="year/branch/intermediate"]');
   assert.equal(await output.locator('[data-balance-witness-basis=visible]').getAttribute('data-evidence-state'),'checked-absent');
   assert.equal(await output.locator('[data-balance-witness-basis=hidden]').getAttribute('data-evidence-state'),'confirmed');
   assert.equal(await output.locator('[data-balance-witness]').count(),2);
   const headings={en:/Conditional Five-Phase mechanisms/u,ko:/억부 관점의 오행 작용 경로/u,ja:/扶抑の観点から見た五行の作用経路/u};
   const witnessWords={en:/Middle Gye.*Hurting Officer/u,ko:/중기 계.*상관/u,ja:/中気 癸.*傷官/u};
   assert.match(await balance.locator(':scope > summary').innerText(),headings[next]);assert.match(await witness.innerText(),witnessWords[next]);
   for(const locale of ['ko','ja','en']){
    await p.locator('#site-locale').selectOption(locale);await settled(p,locale);
    assert.match(await balance.locator(':scope > summary').innerText(),headings[locale]);assert.match(await witness.innerText(),witnessWords[locale]);
    assert.ok(await balance.evaluate(e=>e.open));assert.ok(await res.evaluate(e=>e.open));
    assert.equal(await output.locator('[data-balance-witness]').count(),2);
    assert.equal(await row('wealth-resource').getAttribute('data-route-state'),'confirmed');
    assert.ok(await balance.evaluate(e=>e.scrollWidth<=e.clientWidth+1));await assertLanguage(p,locale,'calculator.html');
   }
   await p.locator('#birth-date').fill('1999-05-06');await calculate('10:10');await openBalance();
   assert.deepEqual(await routeStates(),[['resource-expression','confirmed'],['wealth-resource','checked-absent'],['peer-expression','confirmed'],['authority-peer','confirmed']]);
   await p.locator('#birth-date').fill('1994-04-05');await calculate('09:31');await openBalance();
   assert.equal(await balance.locator('[data-balance-witness^="month/"]').count(),0);
   await p.locator('#birth-date').fill('1994-03-18');await calculate('');await openBalance();
   assert.equal(await balance.locator('[data-balance-witness^="hour/"]').count(),0);
   await form.locator('select[name=dayRule]').selectOption('late-rat');await calculate('');await openBalance();
   assert.ok((await routeStates()).every(([,state])=>state==='withheld'));
   assert.equal(await balance.locator('[data-balance-witness]').count(),0);
   await assertLanguage(p,'en','calculator.html');

  }finally{await ctx.close();}
 }
 console.log('Manse distinguishes alternative elemental mechanisms, visible and hidden witnesses, and birth-clock withholding after changing all three languages in all six contexts.');
 console.log('Manse separates the seasonal phase observation from full strength, recorded-minute and unknown anchor cases in all six contexts.');
 console.log('Manse separates visible month and day support, five surrounding slots and conservative unknown bounds in all six contexts.');
 console.log('Manse distinguishes month and visible thermal/moisture evidence on equal-phase charts and withholds unknown slots in all six contexts.');
 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const ctx=await browser.newContext({viewport:{width,height:850}});
  try{
   await ctx.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await ctx.newPage();p.setDefaultTimeout(15000);await p.goto(base+'/calculator.html');await settled(p,lang);
   const form=p.locator('#chart-form'),unknown=p.locator('#birth-time-unknown'),panel=p.locator('[data-natal-root-exposure]');
   await p.locator('#birth-time-zone').selectOption('Asia/Seoul');await p.locator('#daeun-sex').selectOption('male');
   await form.locator('select[name=dayRule]').selectOption('midnight');
   async function calculate(date,time){
    await p.locator('#birth-date').fill(date);if(time){await unknown.uncheck();await p.locator('#birth-time').fill(time);}else await unknown.check();
    await form.locator('button[type=submit]').click();await panel.waitFor({state:'visible'});
    await open(panel);
   }
   const open=async d=>{if(!await d.evaluate(e=>e.open))await d.locator(':scope > summary').click();};
   const month=panel.locator('[data-root-exposure-hidden=month]'),im=month.locator('[data-root-exposure-from="month/hidden/carryover"]'),hour=im.locator('[data-root-exposure-to=hour]');
   await calculate('1994-01-01','04:10');await open(month);
   assert.equal(await im.getAttribute('data-exact-exposure'),'observed');assert.equal(await im.getAttribute('data-same-phase-exposure'),'observed');assert.equal(await hour.getAttribute('data-kind'),'exact-stem-exposure');
   const headings={en:/Stem roots and hidden-stem exposure/u,ko:/통근과 투간/u,ja:/通根と透干/u};
   const exact={en:/Exact stem exposed/u,ko:/같은 천간이 투출/u,ja:/同じ天干が透出/u};
   for(const locale of ['ko','ja','en']){
    await p.locator('#site-locale').selectOption(locale);await settled(p,locale);
    assert.match(await panel.locator(':scope > summary').innerText(),headings[locale]);assert.match(await hour.innerText(),exact[locale]);
    assert.ok(await month.evaluate(e=>e.open));assert.ok(await panel.evaluate(e=>e.scrollWidth<=e.clientWidth+1));await assertLanguage(p,locale,'calculator.html');
   }
   await calculate('1994-01-01','06:10');await open(month);
   assert.equal(await im.getAttribute('data-exact-exposure'),'checked-absent');assert.equal(await im.getAttribute('data-same-phase-exposure'),'observed');assert.equal(await hour.getAttribute('data-kind'),'same-phase-exposure');
   await calculate('1994-01-01','');await open(month);
   assert.equal(await im.getAttribute('data-exact-exposure'),'withheld');assert.equal(await im.getAttribute('data-same-phase-exposure'),'observed');assert.equal(await hour.getAttribute('data-kind'),'withheld');
   assert.equal(await panel.locator('[data-root-exposure-stem=hour]').getAttribute('data-reference'),'withheld');
   const day=panel.locator('[data-root-exposure-stem=day]');await open(day);assert.equal(await day.locator('[data-root-exposure-branch=hour] [data-root-exposure-roster]').getAttribute('data-root-exposure-roster'),'withheld');
   await calculate('1994-04-05','09:31');await open(month);
   assert.equal(await month.getAttribute('data-roster'),'withheld');assert.equal(await im.count(),0);
   const year=panel.locator('[data-root-exposure-stem=year]');await open(year);
   assert.equal(await year.locator('[data-root-exposure-branch=month]').getAttribute('data-branch-kind'),'withheld');
   assert.equal(await year.locator('[data-root-exposure-branch=month] [data-root-exposure-roster]').getAttribute('data-root-exposure-roster'),'withheld');
   assert.ok(await panel.evaluate(e=>e.scrollWidth<=e.clientWidth+1));await assertLanguage(p,'en','calculator.html');
  }finally{await ctx.close();}
 }
 console.log('Manse distinguishes exact root and non-Day hidden-stem exposure from same-phase support and withheld birth positions in all six contexts.');

 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const ctx=await browser.newContext({viewport:{width,height:850}});
  try{
   await ctx.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await ctx.newPage();p.setDefaultTimeout(15000);await p.goto(base+'/calculator.html');await settled(p,lang);
   const form=p.locator('#chart-form'),unknown=p.locator('#birth-time-unknown'),panel=p.locator('[data-natal-grouped-context]');
   const open=async d=>{if(!await d.evaluate(e=>e.open))await d.locator(':scope > summary').click();};
   await p.locator('#birth-time-zone').selectOption('Asia/Seoul');await p.locator('#daeun-sex').selectOption('male');
   await form.locator('select[name=dayRule]').selectOption('midnight');
   await form.locator('.chart-settings-open').click();
   const settings=form.locator('#chart-settings');
   await open(settings.locator('#birth-longitude-options'));await settings.locator('[name=recordedBirthClock]').check();
   await settings.locator('.chart-settings-apply').click();await settings.waitFor({state:'hidden'});
   async function calculate(date,time){
    await p.locator('#birth-date').fill(date);await unknown.uncheck();await p.locator('#birth-time').fill(time);
    await form.locator('button[type=submit]').click();await panel.waitFor({state:'visible'});await open(panel);
   }
   const harmony=panel.locator('[data-natal-group="three-harmony/Metal"]');
   const water=panel.locator('[data-natal-group="seasonal-meeting/Water"]');
   const metal=panel.locator('[data-natal-group="seasonal-meeting/Metal"]');
   const overlap=panel.locator('[data-natal-group-overlaps]');
   await calculate('1994-01-07','00:10');await open(harmony);await open(water);await open(overlap);
   assert.equal(await harmony.getAttribute('data-complete'),'observed');assert.equal(await water.getAttribute('data-complete'),'checked-absent');
   assert.equal(await harmony.locator('[data-natal-group-half]').getAttribute('data-natal-group-half'),'observed');
   assert.equal(await water.locator('[data-natal-group-half]').count(),0);
   assert.equal(await overlap.locator('[data-natal-group-overlap="Metal/Water"]').getAttribute('data-shared-positions'),'month');
   const heading={en:/Three harmony and seasonal meeting: contextual evidence/u,ko:/삼합·방합의 구성과 조건/u,ja:/三合・方合の構成と条件/u};
   await calculate('1994-01-10','20:10');await open(harmony);await open(metal);await open(overlap);
   assert.equal(await metal.getAttribute('data-complete'),'observed');assert.equal(await harmony.getAttribute('data-complete'),'checked-absent');
   assert.equal(await overlap.locator('[data-natal-group-overlap="Metal/Metal"]').getAttribute('data-shared-positions'),'year');
   await calculate('1994-02-04','16:10');await open(metal);
   const contact=metal.locator('[data-natal-group-contact="month/hour"]');await contact.waitFor({state:"visible"});
   assert.deepEqual(await contact.locator('[data-natal-group-contact-rule]').evaluateAll(nodes=>nodes.map(x=>x.dataset.natalGroupContactRule)),['six-clash','punishment-pair']);
   const root=metal.locator('[data-natal-group-root="day/stem"]');await open(root);
   const witness=root.locator('[data-natal-group-root-witness="day/hidden/principal"][data-kind="exact-stem-root"]');
   assert.equal(await witness.count(),1);
   for(const locale of ['ko','ja','en']){
    await p.locator('#site-locale').selectOption(locale);await settled(p,locale);
    assert.match(await panel.locator(':scope > summary').innerText(),heading[locale]);
    assert.equal(await metal.getAttribute('data-complete'),'observed');assert.ok(await root.evaluate(x=>x.open));
    assert.equal(await witness.count(),1);assert.ok(await panel.evaluate(e=>e.scrollWidth<=e.clientWidth+1));await assertLanguage(p,locale,'calculator.html');
   }
   await calculate('1994-04-05','09:31');await open(metal);assert.equal(await metal.getAttribute('data-complete'),'withheld');
   assert.equal(await metal.locator('[data-natal-group-season]').getAttribute('data-natal-group-season'),'withheld');
   assert.equal(await metal.locator('[data-natal-group-withheld-stems]').getAttribute('data-natal-group-withheld-stems'),'month');
   assert.equal(await metal.locator('[data-natal-group-role=opening]').getAttribute('data-count'),'0');
   await open(root);assert.equal(await witness.count(),1);
   assert.equal(await root.locator('[data-natal-group-root-witness^="month/"]').count(),0);
   assert.ok(await panel.evaluate(e=>e.scrollWidth<=e.clientWidth+1));await assertLanguage(p,'en','calculator.html');
  }finally{await ctx.close();}
 }
 console.log('Manse distinguishes complete three-harmony from seasonal meeting, shared positions, coexisting physical roots and branch contacts, and withheld Month evidence in all six contexts.');




 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const ctx=await browser.newContext({viewport:{width,height:900}});
  try{
   await ctx.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await ctx.newPage();p.setDefaultTimeout(15000);await p.goto(base+'/date-selection.html');await settled(p,lang);
   const birth=p.locator('#chart-form'),birthOptions=p.locator('#date-birth-options'),f=p.locator('#date-review-form'),submit=f.locator('button[type=submit]');
   const open=async d=>{if(!await d.evaluate(e=>e.open))await d.locator(':scope > summary').click();};
   const row=p.locator('[data-date-review="2010-11-07"]'),preview=row.locator('[data-date-repeated-pair-preview]');
   async function applyBirth(time){
    await open(birthOptions);await birth.locator('#birth-date').fill('1994-03-18');await birth.locator('[name=zone]').selectOption('Asia/Seoul');
    const unknown=birth.locator('#birth-time-unknown');
    if(time){await unknown.uncheck();await birth.locator('#birth-time').fill(time);}else await unknown.check();
    await birth.locator('.chart-settings-open').click();const settings=birth.locator('#chart-settings');await settings.locator('[name=dayRule]').selectOption('midnight');await settings.locator('.chart-settings-apply').click();await settings.waitFor({state:'hidden'});
    if(await birth.locator('button[type=submit]').isVisible())await birth.locator('button[type=submit]').click();
   }
   async function applyFolds(fold='',position='day'){
    await f.locator('.date-review-settings-open').click();const dialog=f.locator('#date-review-settings');
    await open(dialog.locator('#date-time-options'));await dialog.locator('[name=windowEnd]').fill('00:05');await dialog.locator('[name=endDayOffset]').selectOption('0');await dialog.locator('[name=minimumMinutes]').fill('10');
    await dialog.locator('[name=fold]').selectOption(fold);await dialog.locator('[name=endFold]').selectOption('');
    await open(dialog.locator('#date-position-options'));await dialog.locator('[name=position]').selectOption(position);
    await dialog.locator('.chart-settings-apply').click();await dialog.waitFor({state:'hidden'});await submit.click();await open(row);
    if(await preview.count())await open(preview);
   }
   await applyBirth('10:10');
   await f.locator('[name=zone]').selectOption('America/St_Johns');await f.locator('[name=start]').fill('2010-11-07');await f.locator('[name=end]').fill('2010-11-07');await f.locator('[name=time]').fill('00:00');
   await applyFolds();
   const early=preview.locator('[data-date-repeated-pair=earlier-fixed]'),late=preview.locator('[data-date-repeated-pair=later-fixed]'),conditional=x=>x.locator('[data-date-pair-calendar-window]');
   const spans=x=>x.locator('[data-date-pair-calendar-day-span]').evaluateAll(es=>es.map(e=>[e.dataset.datePairCalendarDaySpan,e.dataset.elapsedMs]));
   const cuts=x=>x.locator('[data-date-pair-calendar-cutover]').evaluateAll(es=>es.map(e=>e.dataset.datePairCalendarCutover));
   const phase=x=>x.locator('[data-date-pair-calendar-level=ilun]').evaluate(e=>[e.dataset.startPillar,e.dataset.lastPillar,e.dataset.finishPillar,e.dataset.cutovers]);
   const copy={en:/Timing within this possible window/u,ko:/이 후보 시간대의 운 흐름/u,ja:/この候補時間帯の運の流れ/u};
   assert.equal(await p.locator('[data-date-resolve-repeated-clock]').count(),1);
   assert.equal(await row.locator('[data-date-saju-reading]').count(),0);
   assert.match(await conditional(early).innerText(),copy[lang]);
   assert.deepEqual(await spans(conditional(early)),[['Sin Yu','60000'],['Gyeong Sin','3540000'],['Sin Yu','300000']]);
   assert.deepEqual(await cuts(conditional(early)),['2010-11-07T02:31:00.000Z','2010-11-07T03:30:00.000Z']);
   assert.deepEqual(await cuts(conditional(late)),[]);assert.deepEqual(await phase(conditional(late)),['Sin Yu','Sin Yu','Sin Yu','0']);
   assert.deepEqual(await conditional(early).locator('[data-date-pair-calendar-cutover]').first().locator('[data-date-pair-calendar-rule]').evaluateAll(es=>es.map(e=>e.dataset.datePairCalendarRule)),['six-clash','wonjin','gwimun']);
   assert.equal(await early.locator('[data-date-pair-duration-check=meets-minimum]').count(),1);
   assert.equal(await late.locator('[data-date-pair-duration-check=below-minimum]').count(),1);
   const ruleSummary=preview.locator('[data-date-repeated-calendar-rule-summary]');await open(ruleSummary);
   assert.equal(await ruleSummary.getAttribute('data-date-repeated-calendar-rule-summary'),'checked');
   const clash=ruleSummary.locator('[data-date-repeated-calendar-rule="structural-relation/branch/Myo/Yu/six-clash"]');
   const wonjin=ruleSummary.locator('[data-date-repeated-calendar-rule="symbolic-marker/branch/Myo/Sin/wonjin"]');
   const gwimun=ruleSummary.locator('[data-date-repeated-calendar-rule="symbolic-marker/branch/Myo/Sin/gwimun"]');
   const witness=el=>el.locator('[data-date-repeated-calendar-rule-case]').evaluateAll(es=>es.map(e=>[e.dataset.dateRepeatedCalendarRuleCase,e.dataset.matchedMs,e.dataset.windowMs,e.dataset.caseStatus]));
   assert.equal(await clash.getAttribute('data-date-repeated-calendar-rule-status'),'observed-in-all');
   assert.deepEqual(await witness(clash),[['earlier-fixed','360000','3900000','observed'],['later-fixed','300000','300000','observed']]);
   for(const row of [wonjin,gwimun]){
    assert.equal(await row.getAttribute('data-date-repeated-calendar-rule-status'),'varies-by-candidate');
    assert.deepEqual(await witness(row),[['earlier-fixed','3540000','3900000','observed'],['later-fixed','0','300000','checked-no-match']]);
   }

   const balance=row.locator('[data-date-balance-window=conditional-clocks]');await open(balance);
   const bEarly=balance.locator('[data-date-balance-alternative=earlier-fixed]'),bLate=balance.locator('[data-date-balance-alternative=later-fixed]');
   const durations=el=>el.locator('[data-date-balance-route=peer-expression] [data-date-balance-state]').evaluateAll(es=>es.map(e=>[e.dataset.dateBalanceState,e.dataset.elapsedMs]));
   assert.deepEqual(await durations(bEarly),[['withheld','360000'],['completes-checked-absence','3540000']]);assert.deepEqual(await durations(bLate),[['withheld','300000']]);
   assert.equal(await bEarly.locator('[data-date-balance-interval]').getAttribute('data-elapsed-ms'),'3900000');assert.equal(await bLate.locator('[data-date-balance-interval]').getAttribute('data-elapsed-ms'),'300000');
   const trace=bEarly.locator('[data-date-balance-slices]');await open(trace);
   assert.deepEqual(await trace.locator('[data-date-balance-slice]').evaluateAll(es=>es.map(e=>e.dataset.elapsedMs)),['60000','3540000','300000']);
   const central=trace.locator('[data-date-balance-slice]').nth(1);await open(central);
   const mechanism=central.locator('[data-timing-balance-route=peer-expression]');await mechanism.waitFor({state:'attached'});await open(mechanism);
   assert.equal(await mechanism.getAttribute('data-activation'),'completes-checked-absence');assert.ok(await mechanism.locator('[data-timing-balance-source]').count()>0);
   const ownCopy={en:/Elemental mechanisms during the booking/u,ko:/일정 중 오행 작용 경로/u,ja:/予定中の五行の作用経路/u};
   const ownRoute={en:/A route absent in the birth chart is observed/u,ko:/원국에 없던 경로 확인/u,ja:/命式にはなかった経路を確認/u};
   for(const locale of ['ko','ja','en']){
    await p.locator('#site-locale').selectOption(locale);await settled(p,locale);
    assert.match(await balance.locator(':scope > summary').innerText(),ownCopy[locale]);assert.match(await mechanism.locator(':scope > summary').innerText(),ownRoute[locale]);
    assert.deepEqual(await durations(bEarly),[['withheld','360000'],['completes-checked-absence','3540000']]);assert.ok(await balance.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
    await assertLanguage(p,locale,'date-selection.html');
   }
   const next={en:'ko',ko:'ja',ja:'en'}[lang];await p.locator('#site-locale').selectOption(next);await settled(p,next);await open(row);await open(preview);
   assert.match(await conditional(early).innerText(),copy[next]);assert.deepEqual(await cuts(conditional(early)),['2010-11-07T02:31:00.000Z','2010-11-07T03:30:00.000Z']);
   await open(ruleSummary);
   assert.match(await ruleSummary.innerText(),{en:/Compare rule durations across possible intervals/u,ko:/후보 시간대별 사주 관계의 지속 시간/u,ja:/候補時間帯ごとの命式との関係の継続時間/u}[next]);
   assert.equal(await wonjin.locator('a').getAttribute('href'),'natal-interactions.html#wonjin');
   assert.ok(await ruleSummary.evaluate(e=>e.scrollWidth<=e.clientWidth+1));

   assert.ok(await preview.evaluate(e=>e.scrollWidth<=e.clientWidth+1));await assertLanguage(p,next,'date-selection.html');
   await applyFolds('earlier');assert.equal(await preview.count(),0);
   await applyBirth('');await applyFolds('','hour');
   assert.equal(await conditional(early).locator('[data-date-pair-calendar-rule]').count(),0);
   await open(ruleSummary);assert.equal(await ruleSummary.getAttribute('data-date-repeated-calendar-rule-summary'),'partial');
   assert.equal(await ruleSummary.locator('[data-date-repeated-calendar-rule]').count(),0);

   assert.match(await conditional(early).innerText(),{en:/natal evidence is unconfirmed/u,ko:/원국 근거 중 미확정/u,ja:/命式の一部の根拠は未確認/u}[next]);
   await assertLanguage(p,next,'date-selection.html');
   await applyBirth('10:10');
   await f.locator('[name=zone]').selectOption('Asia/Seoul');await f.locator('[name=start]').fill('2024-02-03');await f.locator('[name=end]').fill('2024-02-03');await f.locator('[name=time]').fill('23:00');
   await f.locator('.date-review-settings-open').click();const solarDialog=f.locator('#date-review-settings');
   await open(solarDialog.locator('#date-time-options'));await solarDialog.locator('[name=windowEnd]').fill('18:00');await solarDialog.locator('[name=endDayOffset]').selectOption('1');await solarDialog.locator('[name=fold]').selectOption('');
   await solarDialog.locator('[name=endFold]').selectOption('');await solarDialog.locator('.chart-settings-apply').click();await solarDialog.waitFor({state:'hidden'});await submit.click();
   const solar=p.locator('[data-date-review="2024-02-03"]');await open(solar);
   const solarBalance=solar.locator('[data-date-balance-window=compared]');await open(solarBalance);
   const solarSlices=solarBalance.locator('[data-date-balance-slices]');await open(solarSlices);
   const edge=solarSlices.locator('[data-date-balance-slice="2024-02-04T08:26:49.630Z"]');
   assert.equal(await edge.count(),1);assert.equal(await edge.getAttribute('data-end-exclusive-utc'),'2024-02-04T09:00:00.000Z');
   for(const locale of ['ko','ja','en']){
    await p.locator('#site-locale').selectOption(locale);await settled(p,locale);
    assert.match(await edge.locator(':scope > summary').innerText(),/17:26:49\.630/u);
    assert.ok(await solarBalance.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
    await assertLanguage(p,locale,'date-selection.html');
   }
  }finally{await ctx.close();}
 }
 console.log('Date Selection preserves conditional occupied calendar evidence for each repeated clock in all six contexts.');
 console.log('Date Selection preserves independently timed elemental mechanisms and exact occupied witnesses across repeated-clock alternatives and locale changes in all six contexts.');
 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const ctx=await browser.newContext({viewport:{width,height:900}});
  try{
   await ctx.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await ctx.newPage();p.setDefaultTimeout(15000);await p.goto(base+'/date-selection.html');await settled(p,lang);
   const birth=p.locator('#chart-form'),opts=p.locator('#date-birth-options'),f=p.locator('#date-review-form'),submit=f.locator('button[type=submit]');
   const open=async d=>{if(!await d.evaluate(e=>e.open))await d.locator(':scope > summary').click();};
   async function applyBirth(time,rule){
    await open(opts);await birth.locator('#birth-date').fill('1994-03-18');await birth.locator('[name=zone]').selectOption('Asia/Seoul');
    const unknown=birth.locator('#birth-time-unknown');
    if(time){await unknown.uncheck();await birth.locator('#birth-time').fill(time);}else await unknown.check();
    await birth.locator('.chart-settings-open').click();const settings=birth.locator('#chart-settings');await settings.locator('[name=dayRule]').selectOption(rule);
    await settings.locator('.chart-settings-apply').click();await settings.waitFor({state:'hidden'});
    if(await birth.locator('button[type=submit]').isVisible())await birth.locator('button[type=submit]').click();
   }
   await applyBirth('10:10','midnight');
   await f.locator('[name=zone]').selectOption('America/St_Johns');await f.locator('[name=start]').fill('2010-11-07');await f.locator('[name=end]').fill('2010-11-07');await f.locator('[name=time]').fill('00:00');
   await f.locator('.date-review-settings-open').click();const dialog=f.locator('#date-review-settings');
   await open(dialog.locator('#date-time-options'));await dialog.locator('[name=windowEnd]').fill('00:05');await dialog.locator('[name=endDayOffset]').selectOption('0');await dialog.locator('[name=minimumMinutes]').fill('10');
   await dialog.locator('[name=fold]').selectOption('');await dialog.locator('[name=endFold]').selectOption('');
   await dialog.locator('.chart-settings-apply').click();await dialog.waitFor({state:'hidden'});await submit.click();
   const row=p.locator('[data-date-review="2010-11-07"]'),panel=row.locator('[data-date-root-exposure=conditional-clocks]');await open(row);await open(panel);
   const early=panel.locator('[data-date-root-alternative=earlier-fixed]'),late=panel.locator('[data-date-root-alternative=later-fixed]');await early.waitFor({state:'attached'});await late.waitFor({state:'attached'});
   assert.equal(await early.locator('[data-date-root-interval]').getAttribute('data-elapsed-ms'),'3900000');assert.equal(await late.locator('[data-date-root-interval]').getAttribute('data-elapsed-ms'),'300000');
   const levels=[early.locator('[data-date-root-level=ilun]'),late.locator('[data-date-root-level=ilun]')];for(const d of levels)await open(d);
   const duration=async(el,kind,state='observed')=>el.locator('[data-date-root-group="year/period-to-natal"] [data-date-root-kind='+kind+'] [data-date-root-state='+state+']').getAttribute('data-elapsed-ms');
   assert.equal(await duration(levels[0],'exact-stem-root'),'360000');assert.equal(await duration(levels[0],'same-phase-root'),'3540000');assert.equal(await duration(levels[0],'resource-support'),'3900000');
   assert.equal(await duration(levels[1],'exact-stem-root'),'300000');assert.equal(await duration(levels[1],'same-phase-root'),'0');assert.equal(await duration(levels[1],'resource-support'),'300000');
   const traces=early.locator('[data-date-root-slices]');await open(traces);
   const middle=traces.locator('[data-date-root-slice]').nth(1);await open(middle);await middle.locator('[data-timing-root-exposure]').waitFor({state:'attached'});assert.equal(await middle.getAttribute('data-elapsed-ms'),'3540000');
   const actual=middle.locator('[data-timing-root-level=ilun]');await open(actual);
   assert.ok(await actual.locator('[data-timing-root-group="year/period-to-natal"] [data-root-kind=same-phase-root]').count());
   const title={en:/Stem-root evidence during the booking/u,ko:/일정 중 통근·투간 근거/u,ja:/予定中の通根・透干の根拠/u};
   const repeated=row.locator('[data-date-repeated-clock=start]');
   const occurrenceLabels={en:['Earlier','Later'],ko:['이른 시각','늦은 시각'],ja:['早い方','遅い方']};

   for(const locale of ['ko','ja','en']){
    await p.locator('#site-locale').selectOption(locale);await settled(p,locale);await open(row);await open(panel);for(const d of levels)await open(d);
    assert.match(await panel.locator(':scope > summary').innerText(),title[locale]);
    const choices=repeated.locator('[data-date-occurrence-label]');
    assert.equal(await choices.count(),2);
    assert.deepEqual(await choices.evaluateAll(es=>es.map(e=>e.dataset.dateOccurrenceLabel)),['earlier','later']);
    for(const [i,label] of occurrenceLabels[locale].entries())assert.ok((await choices.nth(i).innerText()).startsWith(label));
    const help={en:'Choose one in the time options. This clock preview does not check all scheduling constraints.',ko:'시각 설정에서 하나를 선택하세요. 이 미리 보기에서는 모든 일정 조건을 확인하지 않습니다.',ja:'時刻設定でどちらかを選択してください。このプレビューではすべての予定条件を確認するわけではありません。'};
    assert.equal(await repeated.locator(':scope > p').last().innerText(),help[locale]);
    assert.equal(await duration(levels[0],'exact-stem-root'),'360000');assert.equal(await duration(levels[1],'exact-stem-root'),'300000');
    assert.ok(await panel.evaluate(e=>e.scrollWidth<=e.clientWidth+1));await assertLanguage(p,locale,'date-selection.html');
   }
   await applyBirth('','late-rat');await submit.click();await open(row);await open(panel);await early.waitFor({state:'attached'});await open(levels[0]);
   assert.equal(await duration(levels[0],'exact-stem-root','withheld'),'0');
   const unknown=levels[0].locator('[data-date-root-group="day/period-to-natal"] [data-date-root-kind=exact-stem-root] [data-date-root-state=withheld]');
   assert.equal(await unknown.getAttribute('data-elapsed-ms'),'3900000');
   await assertLanguage(p,'en','date-selection.html');
  }finally{await ctx.close();}
 }
 console.log('Date Selection preserves independent physical-root durations across repeated actual windows and unknown Day roles in all six contexts.');

 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const ctx=await browser.newContext({viewport:{width,height:900}});
  try{
   await ctx.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await ctx.newPage();p.setDefaultTimeout(15000);
   await p.goto(base+'/date-selection.html?example=date-selection-repeated-start');await settled(p,lang);
   const f=p.locator('#date-review-form'),dialog=f.locator('#date-review-settings'),submit=f.locator('button[type=submit]');
   const open=async d=>{if(!await d.evaluate(e=>e.open))await d.locator(':scope > summary').click();};
   await f.locator('[name=time]').fill('00:45');await f.locator('.date-review-settings-open').click();
   await open(dialog.locator('#date-time-options'));await dialog.locator('[name=windowEnd]').fill('01:45');
   await dialog.locator('[name=endFold]').selectOption('');await dialog.locator('[name=minimumMinutes]').fill('90');
   await dialog.locator('.chart-settings-apply').click();await dialog.waitFor({state:'hidden'});await submit.click();
   const row=p.locator('[data-date-review="2024-11-03"]');await row.waitFor({state:'attached'});await open(row);
   const repeated=row.locator('[data-date-repeated-clock=end]'),choices=repeated.locator('[data-date-occurrence-label]'),preview=row.locator('[data-date-repeated-pair-preview]');
   await repeated.waitFor({state:'visible'});await open(preview);
   const labels={en:['Earlier','Later'],ko:['이른 시각','늦은 시각'],ja:['早い方','遅い方']};
   const title={en:'The local finish has two occurrences:',ko:'현지 종료 시각이 두 번 있었습니다.',ja:'現地の終了時刻が二度あります。'};
   const help={en:'Choose one in the time options. This clock preview does not check all scheduling constraints.',ko:'시각 설정에서 하나를 선택하세요. 이 미리 보기에서는 모든 일정 조건을 확인하지 않습니다.',ja:'時刻設定でどちらかを選択してください。このプレビューではすべての予定条件を確認するわけではありません。'};
   const elapsed={en:[/60 minutes after the selected start/u,/120 minutes after the selected start/u],ko:[/선택한 시작부터 60분/u,/선택한 시작부터 120분/u],ja:[/選択した開始から60分/u,/選択した開始から120分/u]};
   const offsets=['UTC-04:00','UTC-05:00'];
   for(const locale of ['ko','ja','en']){
    await p.locator('#site-locale').selectOption(locale);await settled(p,locale);await open(row);await open(preview);
    assert.equal(await repeated.locator(':scope > p').first().innerText(),title[locale]);
    assert.equal(await repeated.locator(':scope > p').last().innerText(),help[locale]);
    assert.deepEqual(await choices.evaluateAll(es=>es.map(e=>e.dataset.dateOccurrenceLabel)),['earlier','later']);
    for(let i=0;i<2;i++){
     const cap=choices.nth(i);assert.equal(await cap.innerText(),labels[locale][i]+(locale==='ja'?'：':': ')+'2024-11-03 01:45 ('+offsets[i]+')');
     assert.match(await cap.locator('..').innerText(),elapsed[locale][i]);
    }
    assert.equal(await preview.locator('[data-date-repeated-pair=fixed-earlier] [data-date-pair-duration-check]').getAttribute('data-date-pair-duration-check'),'below-minimum');
    assert.equal(await preview.locator('[data-date-repeated-pair=fixed-later] [data-date-pair-duration-check]').getAttribute('data-date-pair-duration-check'),'meets-minimum');
    assert.equal(await preview.locator('[data-date-repeated-pair=fixed-earlier] [data-date-pair-duration-check]').getAttribute('data-shortfall-ms'),'1800000');
    assert.equal(await preview.locator('[data-date-repeated-pair]').count(),2);await assertLanguage(p,locale,'date-selection.html');
   }
   assert.equal(await dialog.locator('[name=endFold]').inputValue(),'');assert.equal(await f.locator('[name=time]').inputValue(),'00:45');
   await f.locator('[name=time]').fill('01:30');await submit.click();await open(row);
   const both=row.locator('[data-date-repeated-pair-preview]');await open(both);
   const bothTitle={en:'Compare both repeated times',ko:'겹치는 시작·종료 시각 비교',ja:'重複する開始・終了時刻を比べる'};
   for(const locale of ['ko','ja','en']){
    await p.locator('#site-locale').selectOption(locale);await settled(p,locale);await open(row);await open(both);
    assert.equal(await both.locator(':scope > summary').innerText(),bothTitle[locale]);assert.equal(await both.locator('[data-date-repeated-pair]').count(),4);await assertLanguage(p,locale,'date-selection.html');
   }
   assert.equal(await dialog.locator('[name=fold]').inputValue(),'');assert.equal(await dialog.locator('[name=endFold]').inputValue(),'');
  }finally{await ctx.close();}
 }
 console.log('Date Selection localizes the actual repeated finish and both-endpoint title, preserving both offset choices, 60/120-minute durations and the 90-minute threshold in all six contexts.');


 console.log('Date Selection compares each unresolved clock interval’s exact structural and separate symbolic rule durations without adding or selecting alternatives in all six contexts.');

 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const ctx=await browser.newContext({viewport:{width,height:900}});
  try{
   await ctx.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await ctx.newPage();p.setDefaultTimeout(15000);await p.goto(base+'/timing.html');await settled(p,lang);
   const birth=p.locator('#chart-form'),timing=p.locator('#layered-timing-form'),context=p.locator('[data-observed-branch-routes]');
   const open=async d=>{if(!await d.evaluate(e=>e.open))await d.locator(':scope > summary').click();};
   await birth.locator('#birth-date').fill('1994-01-07');await birth.locator('#birth-time').fill('00:10');await birth.locator('[name=zone]').selectOption('Asia/Seoul');
   await birth.locator('.chart-settings-open').click();const settings=birth.locator('#chart-settings');await settings.locator('[name=dayRule]').selectOption('midnight');
   await open(settings.locator('#birth-longitude-options'));await settings.locator('[name=recordedBirthClock]').check();await settings.locator('.chart-settings-apply').click();await settings.waitFor({state:'hidden'});await birth.locator('button[type=submit]').click();
   await timing.locator('.timing-settings-open').click();await timing.locator('[name=direction]').selectOption('forward');await timing.locator('#timing-observation-settings .chart-settings-apply').click();
   async function apply(date){await timing.locator('[name=date]').fill(date);await timing.locator('[name=time]').fill('12:00');await timing.locator('button[type=submit]').click();await context.waitFor({state:'visible'});await open(context);}
   const route=(levels,id)=>context.locator('[data-observed-branch-route="'+levels+'"] [data-timing-group-grounding="'+id+'"]');
   await apply('2024-07-07');const a=route('daeun,ilun','three-harmony/Water'),b=route('seun,ilun','three-harmony/Water');await open(a);await open(b);
   for(const d of [a,b]){assert.equal(await d.getAttribute('data-physical-status'),'physical-membership-observed');await open(d.locator('[data-timing-group-stem-details]'));}
   assert.equal(await a.locator('[data-timing-group-stem=daeun]').getAttribute('data-relation'),'restrains-group');assert.equal(await b.locator('[data-timing-group-stem=seun]').getAttribute('data-relation'),'group-generates-stem');
   assert.equal(await a.locator('[data-timing-group-stem=daeun] [data-timing-group-root-witness="daeun/branch/principal"][data-kind=exact-stem-root]').count(),1);
   assert.equal(await b.locator('[data-timing-group-stem=seun] [data-timing-group-root-witness="seun/branch/carryover"][data-kind=same-phase-root]').count(),1);
   assert.equal(await a.locator('[data-timing-group-stem=seun]').count(),0);assert.equal(await b.locator('[data-timing-group-stem=daeun]').count(),0);
   await apply('2024-07-06');const fire=route('wolun,ilun','seasonal-meeting/Fire');await open(fire);
   const pair=fire.locator('[data-timing-group-pair="month/ilun"]');await pair.waitFor({state:'visible'});
   assert.deepEqual(await pair.locator('[data-timing-group-pair-rule]').evaluateAll(es=>es.map(e=>e.dataset.timingGroupPairRule)),['six-clash','punishment-pair']);
   assert.equal(await fire.locator('[data-timing-group-contact-scope=both-route-participants] [data-timing-group-pair="wolun/ilun"] [data-timing-group-pair-rule=six-harmony]').count(),1);
   assert.equal(await fire.locator('[data-timing-group-center-clashes]').getAttribute('data-timing-group-center-clashes'),'hour/wolun');
   const title={en:/Conditions of this route/u,ko:/이 조합의 성립 조건/u,ja:/この経路の成立条件/u};
   for(const locale of ['ko','ja','en']){await p.locator('#site-locale').selectOption(locale);await settled(p,locale);await open(context);await open(fire);assert.match(await fire.locator(':scope > summary').innerText(),title[locale]);assert.equal(await pair.locator('[data-timing-group-pair-rule]').count(),2);assert.ok(await fire.evaluate(e=>e.scrollWidth<=e.clientWidth+1));await assertLanguage(p,locale,'timing.html');}

   await birth.locator('#birth-date').fill('1994-03-18');await birth.locator('#birth-time-unknown').check();await birth.locator('.chart-settings-open').click();await settings.locator('[name=dayRule]').selectOption('late-rat');await settings.locator('.chart-settings-apply').click();await settings.waitFor({state:'hidden'});await birth.locator('button[type=submit]').click();
   await apply('2024-07-01');const unknown=route('wolun','three-harmony/Fire');await open(unknown);assert.equal(await unknown.getAttribute('data-physical-status'),'physical-basis-withheld');assert.equal(await unknown.locator('[data-timing-group-member=In]').getAttribute('data-state'),'withheld');
   await open(unknown.locator('[data-timing-group-stem-details]'));await unknown.locator('[data-timing-group-stem=year]').waitFor({state:'visible'});assert.equal(await unknown.locator('[data-timing-group-stem=day],[data-timing-group-stem=hour],[data-timing-group-stem=daeun]').count(),0);assert.equal(await unknown.locator('[data-timing-group-stem=year]').count(),1);
   await birth.locator('#birth-date').fill('1994-04-05');await birth.locator('#birth-time-unknown').uncheck();await birth.locator('#birth-time').fill('09:31');await birth.locator('.chart-settings-open').click();await settings.locator('[name=dayRule]').selectOption('midnight');await open(settings.locator('#birth-longitude-options'));await settings.locator('[name=recordedBirthClock]').check();await settings.locator('.chart-settings-apply').click();await settings.waitFor({state:'hidden'});await birth.locator('button[type=submit]').click();
   await apply('2024-07-01');const masked=route('seun,ilun','seasonal-meeting/Wood');await open(masked);assert.equal(await masked.getAttribute('data-physical-status'),'physical-basis-withheld');assert.equal(await masked.locator('[data-timing-group-member=Myo]').getAttribute('data-state'),'withheld');assert.equal(await masked.locator('[data-timing-group-season=natal]').getAttribute('data-state'),'withheld');
   await open(masked.locator('[data-timing-group-stem-details]'));await masked.locator('[data-timing-group-stem=seun]').waitFor({state:'visible'});assert.equal(await masked.locator('[data-timing-group-stem=month]').count(),0);assert.equal(await masked.locator('[data-timing-group-stem=seun]').count(),1);await assertLanguage(p,'en','timing.html');

  }finally{await ctx.close();}
 }
 console.log('Timing preserves alternative physical group routes, their distinct roots, actual center clash, simultaneous contacts and withheld natal positions in all six contexts.');

for (const width of [320,1280]) for (const lang of ['en','ko','ja']) {
 const ctx=await browser.newContext({viewport:{width,height:900}});
 try {
  await ctx.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
  const p=await ctx.newPage();p.setDefaultTimeout(15000);await p.goto(base+'/relationship.html');await settled(p,lang);
  const a=p.locator('#chart-form'),b=p.locator('#relationship-form'),submit=b.locator('button[type=submit]');
  const evidence=p.locator('#relationship-evidence-details'),panel=evidence.locator('#cross-chart-branch-groups');
  const open=async d=>{await d.waitFor({state:'visible'});if(!await d.evaluate(e=>e.open))await d.locator(':scope > summary').click();};
  const selectClock=async(form,primary)=>{
   await form.locator(primary?'.chart-settings-open':'.comparison-settings-open').click();
   const settings=form.locator(primary?'#chart-settings':'#comparison-birth-settings');
   await settings.locator('[name=dayRule]').selectOption('midnight');
   await open(settings.locator(primary?'#birth-longitude-options':'#relationship-birth-longitude-options'));
   await settings.locator('[name=recordedBirthClock]').check();
   await settings.locator('.chart-settings-apply').click();await settings.waitFor({state:'hidden'});
  };
  const formBirth=async(da,ta,db,tb)=>{
   await a.locator('#birth-date').fill(da);
   await a.locator('#birth-time').fill(ta); // In the dedicated relationship form an empty input explicitly means unknown.
   await b.locator('[name=date]').fill(db);await b.locator('[name=time]').fill(tb);
  };
  const apply=async()=>{await submit.click();await open(evidence);await open(panel);};
  const routes=(dir,kind='seasonal-meeting/Wood')=>panel.locator('[data-cross-chart-branch-group="'+dir+'"] [data-relationship-group-grounding="'+kind+'"]');
  const memberIDs=async d=>{await d.locator('[data-relationship-group-member]').first().waitFor({state:'visible'});return await d.locator('[data-relationship-group-member]').evaluateAll(es=>es.map(e=>e.dataset.relationshipGroupMember));};
  const heading={en:/Conditions of this branch triplet/u,ko:/세 지지의 세부 성립 조건/u,ja:/三支の詳しい成立条件/u};
  await a.locator('[name=zone]').selectOption('Asia/Seoul');await b.locator('[name=zone]').selectOption('Asia/Seoul');await b.locator('[name=lens]').selectOption('partners');
  await formBirth('1998-03-18','10:10','1994-03-18','08:10');
  await selectClock(a,true);await selectClock(b,false);await apply();
  const m=routes('bWithA').nth(0),d=routes('bWithA').nth(1),own=routes('aWithB').first();
  assert.equal(await routes('bWithA').count(),2);
  for(const route of [m,d,own]){await open(route);await open(route.locator('[data-relationship-group-stems]'));}
  assert.deepEqual(await memberIDs(m),['b/month','b/hour','a/year']);
  assert.deepEqual(await memberIDs(d),['b/day','b/hour','a/year']);
  assert.equal(await m.locator('[data-relationship-group-stem="b/month"]').getAttribute('data-relation'),'group-generates-stem');
  assert.equal(await d.locator('[data-relationship-group-stem="b/day"]').getAttribute('data-relation'),'generates-group');
  assert.equal(await m.locator('[data-relationship-group-stem="b/day"]').count(),0);
  assert.equal(await d.locator('[data-relationship-group-stem="b/month"]').count(),0);
  const source=own.locator('[data-relationship-group-stem="a/year"]');await source.locator('[data-relationship-group-witness="a/year/hidden/carryover"][data-kind="exact-stem-root"]').waitFor({state:'visible'});
  assert.equal(await source.locator('[data-relationship-group-stem-target="a/year"][data-scope="own-root"] [data-relationship-group-witness="a/year/hidden/carryover"][data-kind="exact-stem-root"]').count(),1);
  assert.equal(await source.locator('[data-relationship-group-stem-target="b/hour"][data-scope="counterpart-correspondence"] [data-relationship-group-witness="b/hour/hidden/principal"][data-kind="exact-stem-correspondence"]').count(),1);
  assert.equal(await own.locator('[data-relationship-group-contact-scope=triplet] [data-relationship-group-pair="a/month→b/hour"] [data-relationship-group-pair-rule="six-harm"]').count(),1);
  const score=p.locator('[data-relationship-overview-temperature]'),prior=await score.getAttribute('data-relationship-overview-temperature');
  for(const locale of ['ko','ja','en']){
   await p.locator('#site-locale').selectOption(locale);await settled(p,locale);await open(evidence);await open(panel);await open(own);await open(own.locator('[data-relationship-group-stems]'));
   assert.match(await own.locator(':scope > summary').innerText(),heading[locale]);assert.equal(await score.getAttribute('data-relationship-overview-temperature'),prior);
   await source.locator('[data-relationship-group-witness="b/hour/hidden/principal"][data-kind="exact-stem-correspondence"]').waitFor({state:'visible'});assert.equal(await source.locator('[data-relationship-group-witness="b/hour/hidden/principal"][data-kind="exact-stem-correspondence"]').count(),1);
   assert.ok(await own.evaluate(e=>e.scrollWidth<=e.clientWidth+1));await assertLanguage(p,locale,'relationship.html');
  }
  await b.locator('#relationship-swap').click();await open(evidence);await open(panel);
  const mirror=routes('aWithB').nth(0);await open(mirror);
  assert.deepEqual(await memberIDs(mirror),['a/month','a/hour','b/year']);
  assert.equal(await score.getAttribute('data-relationship-overview-temperature'),prior);
  // Check two natal seasons and a contributing opening branch that clashes with an outside branch.
  await formBirth('1994-03-18','08:10','1994-05-10','04:10');await apply();
  const alternatives=routes('aWithB');assert.equal(await alternatives.count(),2);
  for(let i=0;i<2;i++){
   const candidate=alternatives.nth(i);await open(candidate);
   assert.equal(await candidate.locator('[data-relationship-group-season=A]').getAttribute('data-state'),'wang');
   assert.equal(await candidate.locator('[data-relationship-group-season=B]').getAttribute('data-state'),'hyu');
   const clash=candidate.locator('[data-relationship-group-contact-scope=outside] [data-relationship-group-pair="b/hour→b/day"]');
   assert.deepEqual(await clash.locator('[data-relationship-group-pair-rule]').evaluateAll(es=>es.map(e=>e.dataset.relationshipGroupPairRule)),['six-clash','punishment-pair']);
   assert.equal(await clash.getAttribute('data-scope'),'within-one-chart');
   assert.equal(await candidate.locator('[data-relationship-group-member="b/day"]').count(),0);
  }
  // The source birthday minute crosses a seasonal term; do not substitute the nominal Month.
  await formBirth('1994-02-04','16:10','1994-04-05','09:31');await apply();
  const metal=routes('aWithB','seasonal-meeting/Metal');
  assert.equal(await metal.count(),2);
  for(const candidate of [metal.nth(0),metal.nth(1)]){
   await open(candidate);assert.equal(await candidate.locator('[data-relationship-group-season=B]').getAttribute('data-state'),'withheld');assert.equal(await candidate.locator('[data-relationship-group-member="b/month"]').count(),0);
  }
  await formBirth('1998-03-18','','1994-03-18','08:10');await apply();
  const possible=routes('aWithB').first();await open(possible);await possible.locator('[data-relationship-group-member]').first().waitFor({state:'visible'});assert.equal(await possible.locator('[data-relationship-group-member="a/hour"]').count(),0);
  assert.equal(await possible.locator('[data-relationship-group-stems]').count(),1);
  assert.equal(await possible.evaluate(e=>e.scrollWidth<=e.clientWidth+1),true);
  await assertLanguage(p,'en','relationship.html');
 } finally {await ctx.close();}
}
console.log('Relationship preserves physical triplet alternatives, each natal season, own roots versus counterpart correspondence, surrounding contacts, mirrored inputs and withheld positions in all six contexts.');

for(const width of [320,1280])for(const lang of ['en','ko','ja']){
 const ctx=await browser.newContext({viewport:{width,height:900}});
 try{
  await ctx.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
  const p=await ctx.newPage();p.setDefaultTimeout(15000);await p.goto(base+'/relationship.html');await settled(p,lang);
  const a=p.locator('#chart-form'),b=p.locator('#relationship-form'),submit=b.locator('button[type=submit]');
  const evidence=p.locator('#relationship-evidence-details'),panel=evidence.locator('#cross-chart-branch-groups');
  const open=async d=>{await d.waitFor({state:'visible'});if(!await d.evaluate(e=>e.open))await d.locator(':scope > summary').click();};
  async function selectClock(form,primary){
   await form.locator(primary?'.chart-settings-open':'.comparison-settings-open').click();
   const settings=form.locator(primary?'#chart-settings':'#comparison-birth-settings');
   await settings.locator('[name=dayRule]').selectOption('midnight');
   await open(settings.locator(primary?'#birth-longitude-options':'#relationship-birth-longitude-options'));
   await settings.locator('[name=recordedBirthClock]').check();
   await settings.locator('.chart-settings-apply').click();await settings.waitFor({state:'hidden'});
  }
  async function formBirth(da,ta,db,tb){
   await a.locator('#birth-date').fill(da);await a.locator('#birth-time').fill(ta);
   await b.locator('[name=date]').fill(db);await b.locator('[name=time]').fill(tb);
  }
  async function apply(){await submit.click();await open(evidence);await open(panel);}
  await a.locator('[name=zone]').selectOption('Asia/Seoul');await b.locator('[name=zone]').selectOption('Asia/Seoul');
  await b.locator('[name=lens]').selectOption('partners');
  await formBirth('1994-05-10','','1994-01-10','');await selectClock(a,true);await selectClock(b,false);await apply();
  const section=panel.locator('[data-relationship-joint-origins]'),pair=section.locator('[data-joint-group-origin-pair="seasonal-meeting/Sin/Yu/Sul|three-harmony/Sa/Yu/Chuk"]');
  assert.equal(await section.getAttribute('data-relationship-joint-origins'),'checked-joint-origin-patterns');
  const detail=(side,condition)=>pair.locator('[data-joint-group-person='+side+'] [data-joint-group-condition='+condition+']');
  const patterns=async()=>pair.locator('[data-joint-origin-pattern]').evaluateAll(es=>es.map(e=>JSON.parse(e.dataset.jointOriginPattern)));
  assert.equal(await detail('b','alreadyNatal').getAttribute('data-status'),'separate-candidates-only');
  assert.equal(await detail('b','partnerCompletes').getAttribute('data-status'),'jointly-supported');
  const rows=await patterns();assert.equal(rows.length,9);
  assert.deepEqual([...new Set(rows.map(x=>x.b.join('/')))].sort(),['already-natal/partner-completes','partner-completes/already-natal','partner-completes/partner-completes']);
  const prior=await p.locator('[data-relationship-overview-temperature]').getAttribute('data-relationship-overview-temperature');
  const titles={en:/Joint origin of two groups/u,ko:/두 합국의 동시 성립 가능성/u,ja:/三合・方合の同時成立条件/u};
  for(const locale of ['ko','ja','en']){
   await p.locator('#site-locale').selectOption(locale);await settled(p,locale);await open(evidence);await open(panel);
   assert.match(await section.locator('h4').innerText(),titles[locale]);assert.deepEqual(await patterns(),rows);
   assert.equal(await detail('b','alreadyNatal').getAttribute('data-status'),'separate-candidates-only');
   assert.equal(await p.locator('[data-relationship-overview-temperature]').getAttribute('data-relationship-overview-temperature'),prior);
   assert.ok(await section.evaluate(e=>e.scrollWidth<=e.clientWidth+1));await assertLanguage(p,locale,'relationship.html');
  }
  await b.locator('#relationship-swap').click();await open(evidence);await open(panel);
  assert.equal(await detail('a','alreadyNatal').getAttribute('data-status'),'separate-candidates-only');
  assert.deepEqual((await patterns()).map(JSON.stringify).sort(),rows.map(x=>JSON.stringify({a:x.b,b:x.a})).sort());
  await formBirth('1994-04-05','09:31','1994-01-10','');await apply();
  assert.equal(await section.getAttribute('data-relationship-joint-origins'),'withheld');assert.equal(await section.locator('[data-joint-origin-pattern]').count(),0);
  await formBirth('1994-05-10','08:10','1994-01-10','08:10');await apply();assert.equal(await section.count(),0);
  await assertLanguage(p,'en','relationship.html');
 }finally{await ctx.close();}
}
console.log('Relationship distinguishes separately possible from jointly attainable origins on the same whole A/B chart pair, with mirrored inputs, unchanged temperature, and withheld minute-candidate evidence in all six contexts.');


for(const width of [320,1280])for(const lang of ['en','ko','ja']){
 const ctx=await browser.newContext({viewport:{width,height:900}});
 try{
  await ctx.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
  const p=await ctx.newPage();p.setDefaultTimeout(15000);await p.goto(base+'/date-selection.html');await settled(p,lang);
  const birth=p.locator('#chart-form'),birthOptions=p.locator('#date-birth-options'),f=p.locator('#date-review-form'),submit=f.locator('button[type=submit]');
  const open=async d=>{await d.waitFor({state:'visible'});if(!await d.evaluate(e=>e.open))await d.locator(':scope > summary').click();};
  async function applyBirth(date,time,rule='midnight',direction=''){
   await open(birthOptions);await birth.locator('#birth-date').fill(date);await birth.locator('[name=zone]').selectOption('Asia/Seoul');
   const unknown=birth.locator('#birth-time-unknown');
   if(time){await unknown.uncheck();await birth.locator('#birth-time').fill(time);}else await unknown.check();
   await birth.locator('.chart-settings-open').click();const settings=birth.locator('#chart-settings');
   await settings.locator('[name=dayRule]').selectOption(rule);
   await open(settings.locator('#birth-longitude-options'));await settings.locator('[name=recordedBirthClock]').check();
   await open(settings.locator('#daeun-options'));await settings.locator('[name=daeunDirection]').selectOption(direction);
   await settings.locator('.chart-settings-apply').click();await settings.waitFor({state:'hidden'});
   if(await birth.locator('button[type=submit]').isVisible())await birth.locator('button[type=submit]').click();
  }
  async function applyDate({date,zone='Asia/Seoul',start,finish,next='0',min=''}){
   await f.locator('[name=zone]').selectOption(zone);await f.locator('[name=start]').fill(date);await f.locator('[name=end]').fill(date);await f.locator('[name=time]').fill(start);
   await f.locator('.date-review-settings-open').click();const dialog=f.locator('#date-review-settings');
   await open(dialog.locator('#date-time-options'));await dialog.locator('[name=windowEnd]').fill(finish);await dialog.locator('[name=endDayOffset]').selectOption(next);await dialog.locator('[name=minimumMinutes]').fill(min);
   await dialog.locator('[name=fold]').selectOption('');await dialog.locator('[name=endFold]').selectOption('');
   await dialog.locator('.chart-settings-apply').click();await dialog.waitFor({state:'hidden'});await submit.click();
   const row=p.locator('[data-date-review="'+date+'"]'),panel=row.locator('[data-date-occupied-groups]');await open(row);await open(panel);return {row,panel};
  }
  const status=(group,state)=>group.locator('[data-date-occupied-group-state="'+state+'"]');
  const duration=async(g,s)=>{const row=status(g,s);await row.waitFor({state:'attached'});return await row.getAttribute('data-elapsed-ms');};
  const group=(host,key)=>host.locator('[data-date-occupied-group="'+key+'"]');
  await applyBirth('1994-01-07','00:10','midnight','forward');
  const first=await applyDate({date:'2024-07-06',start:'22:00',finish:'02:00',next:'1'});
  const panel=first.panel,fire=group(panel,'seasonal-meeting/Fire'),water=group(panel,'three-harmony/Water');
  await open(fire);await open(water);
  assert.equal(await duration(fire,'timing-completion'),'4807101');assert.equal(await duration(fire,'checked-absent'),'9592899');
  assert.equal(await duration(water,'timing-completion'),'7200000');assert.equal(await duration(water,'checked-absent'),'7200000');
  const routes=water.locator('[data-date-occupied-group-route]');
  assert.deepEqual(await routes.evaluateAll(es=>es.map(e=>[e.dataset.dateOccupiedGroupRoute,e.dataset.elapsedMs])),[['daeun,ilun','7200000'],['seun,ilun','7200000']]);
  const traces=panel.locator('[data-date-occupied-group-intervals]');await open(traces);
  const slices=traces.locator('[data-date-occupied-group-slice]');await slices.first().waitFor({state:'visible'});
  assert.deepEqual(await slices.evaluateAll(es=>es.map(e=>e.dataset.elapsedMs)),['4807101','2392899','7200000']);
  await open(slices.nth(2));const last=slices.nth(2).locator('[data-date-occupied-slice-group="three-harmony/Water"]');assert.equal(await last.getAttribute('data-state'),'timing-completion');
  const title={en:/Three harmony and seasonal meeting during the booking/u,ko:/일정 중 삼합·방합 성립 시간/u,ja:/予定中の三合・方合の成立時間/u};
  for(const locale of ['ko','ja','en']){
   await p.locator('#site-locale').selectOption(locale);await settled(p,locale);await open(first.row);await open(panel);await open(fire);await open(water);
   assert.match(await panel.locator(':scope > summary').innerText(),title[locale]);
   assert.equal(await duration(fire,'timing-completion'),'4807101');assert.equal(await duration(water,'timing-completion'),'7200000');
   assert.ok(await panel.evaluate(e=>e.scrollWidth<=e.clientWidth+1));await assertLanguage(p,locale,'date-selection.html');
  }
  await applyBirth('1994-03-18','10:10','midnight','');
  const repeat=await applyDate({date:'2010-11-07',zone:'America/St_Johns',start:'00:00',finish:'00:05',min:'10'});
  const early=repeat.panel.locator('[data-date-occupied-group-alternative=earlier-fixed]'),late=repeat.panel.locator('[data-date-occupied-group-alternative=later-fixed]');
  assert.equal(await early.locator('[data-date-occupied-group-window]').getAttribute('data-elapsed-ms'),'3900000');
  assert.equal(await late.locator('[data-date-occupied-group-window]').getAttribute('data-elapsed-ms'),'300000');
  for(const alt of [early,late])await open(alt.locator('[data-date-occupied-group-other]'));
  const a=group(early,'three-harmony/Metal'),b=group(late,'three-harmony/Metal');await open(a);await open(b);
  assert.equal(await duration(a,'withheld'),'360000');assert.equal(await duration(a,'bounded-absent'),'3540000');assert.equal(await duration(b,'withheld'),'300000');assert.equal(await duration(b,'bounded-absent'),'0');
  await applyBirth('1994-03-18','','late-rat','forward');
  const ambiguous=await applyDate({date:'2024-07-01',start:'10:00',finish:'14:00'});
  const uncertain=group(ambiguous.panel,'three-harmony/Fire');await open(uncertain);
  assert.equal(await duration(uncertain,'observed-with-unresolved-natal-completion'),'14400000');assert.equal(await duration(uncertain,'timing-completion'),'0');
  const detail=ambiguous.panel.locator('[data-date-occupied-group-intervals]');await open(detail);const witness=detail.locator('[data-date-occupied-group-slice]').first();await open(witness);
  assert.equal(await witness.locator('[data-date-occupied-slice-group="three-harmony/Fire"]').getAttribute('data-state'),'observed-with-unresolved-natal-completion');
  await assertLanguage(p,'en','date-selection.html');
 }finally{await ctx.close();}
}
console.log('Date Selection preserves exact group durations, alternative period sources, independently repeated clock bounds and unconfirmed natal completion in all six contexts.');

for(const width of [320,1280])for(const lang of ['en','ko','ja']){
 const ctx=await browser.newContext({viewport:{width,height:900}});
 try{
  await ctx.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
  const p=await ctx.newPage();p.setDefaultTimeout(15000);await p.goto(base+'/date-selection.html');await settled(p,lang);
  const birth=p.locator('#chart-form'),birthOptions=p.locator('#date-birth-options'),f=p.locator('#date-review-form'),submit=f.locator('button[type=submit]');
  const open=async d=>{await d.waitFor({state:'visible'});if(!await d.evaluate(e=>e.open))await d.locator(':scope > summary').click();};
  async function applyBirth(date,time,rule='midnight',direction=''){
   await open(birthOptions);await birth.locator('#birth-date').fill(date);await birth.locator('[name=zone]').selectOption('Asia/Seoul');
   const unknown=birth.locator('#birth-time-unknown');
   if(time){await unknown.uncheck();await birth.locator('#birth-time').fill(time);}else await unknown.check();
   await birth.locator('.chart-settings-open').click();const settings=birth.locator('#chart-settings');
   await settings.locator('[name=dayRule]').selectOption(rule);
   await open(settings.locator('#birth-longitude-options'));await settings.locator('[name=recordedBirthClock]').check();
   await open(settings.locator('#daeun-options'));await settings.locator('[name=daeunDirection]').selectOption(direction);
   await settings.locator('.chart-settings-apply').click();await settings.waitFor({state:'hidden'});
   if(await birth.locator('button[type=submit]').isVisible())await birth.locator('button[type=submit]').click();
  }
  async function applyDate({date,zone='Asia/Seoul',start,finish,next='0',min=''}){
   await f.locator('[name=zone]').selectOption(zone);await f.locator('[name=start]').fill(date);await f.locator('[name=end]').fill(date);await f.locator('[name=time]').fill(start);
   await f.locator('.date-review-settings-open').click();const dialog=f.locator('#date-review-settings');
   await open(dialog.locator('#date-time-options'));await dialog.locator('[name=windowEnd]').fill(finish);await dialog.locator('[name=endDayOffset]').selectOption(next);await dialog.locator('[name=minimumMinutes]').fill(min);
   await dialog.locator('[name=fold]').selectOption('');await dialog.locator('[name=endFold]').selectOption('');
   await dialog.locator('.chart-settings-apply').click();await dialog.waitFor({state:'hidden'});await submit.click();
   const row=p.locator('[data-date-review="'+date+'"]'),panel=row.locator('[data-date-occupied-groups]');await open(row);await open(panel);return {row,panel};
  }
  const status=(group,state)=>group.locator('[data-date-occupied-group-state="'+state+'"]');
  const duration=async(g,s)=>{const row=status(g,s);await row.waitFor({state:'attached'});return await row.getAttribute('data-elapsed-ms');};
  const group=(host,key)=>host.locator('[data-date-occupied-group="'+key+'"]');

  const requirement=(g,l,c)=>g.locator('[data-date-necessity-level="'+l+'"] [data-date-necessity-category="'+c+'"]');
  const dur=async(g,l,c)=>await requirement(g,l,c).getAttribute('data-elapsed-ms');
  await applyBirth('1994-03-18','10:10','midnight','forward');
  const first=await applyDate({date:'2024-07-06',start:'22:00',finish:'02:00',next:'1'});
  const fire=group(first.panel,'seasonal-meeting/Fire');await open(fire);
  const proof=fire.locator('[data-date-occupied-necessity="seasonal-meeting/Fire"]');
  assert.equal(await proof.getAttribute('data-route-continuity'),'false');
  assert.equal(await dur(proof,'ilun','globallyRequiredMs'),'4807101');assert.equal(await dur(proof,'daeun','globallyRequiredMs'),'9592899');assert.equal(await dur(proof,'wolun','globallyRequiredMs'),'7200000');
  assert.deepEqual(await proof.locator('[data-date-requirement-change]').evaluateAll(es=>es.map(e=>[e.dataset.before,e.dataset.after])),[['ilun','daeun'],['daeun','daeun,wolun']]);
  const title={en:/Required and substitute timing sources/u,ko:/필수 운과 대체 가능한 운/u,ja:/必須となる運と代替可能な運/u};
  for(const locale of ['ko','ja','en']){
   await p.locator('#site-locale').selectOption(locale);await settled(p,locale);await open(first.row);await open(first.panel);await open(fire);
   assert.match(await proof.locator('h5').innerText(),title[locale]);assert.equal(await proof.getAttribute('data-route-continuity'),'false');assert.equal(await dur(proof,'ilun','globallyRequiredMs'),'4807101');
   assert.ok(await proof.evaluate(e=>e.scrollWidth<=e.clientWidth+1));await assertLanguage(p,locale,'date-selection.html');
  }
  await applyBirth('1994-01-07','00:10','midnight','forward');
  const other=await applyDate({date:'2024-08-11',start:'22:00',finish:'02:00',next:'1'});const water=group(other.panel,'three-harmony/Water');await open(water);
  const w=water.locator('[data-date-occupied-necessity="three-harmony/Water"]');
  assert.equal(await w.getAttribute('data-route-continuity'),'true');
  assert.equal(await dur(w,'wolun','globallyRequiredMs'),'7200000');assert.equal(await dur(w,'wolun','alternativeMs'),'7200000');
  await applyBirth('1994-03-18','','late-rat','forward');
  const ambiguous=await applyDate({date:'2024-07-01',start:'10:00',finish:'14:00'});const uncertain=group(ambiguous.panel,'three-harmony/Fire');await open(uncertain);
  const u=uncertain.locator('[data-date-occupied-necessity]');assert.equal(await u.getAttribute('data-route-continuity'),'withheld');assert.equal(await dur(u,'ilun','unresolvedMs'),'14400000');
  assert.equal(await requirement(u,'ilun','globallyRequiredMs').count(),0);
  await applyBirth('1994-03-18','10:10','midnight','forward');
  const repeat=await applyDate({date:'2010-11-07',zone:'America/St_Johns',start:'00:00',finish:'00:05',min:'10'});
  const early=repeat.panel.locator('[data-date-occupied-group-alternative=earlier-fixed]'),late=repeat.panel.locator('[data-date-occupied-group-alternative=later-fixed]');
  for(const alt of [early,late])await open(alt.locator('[data-date-occupied-group-other]'));
  const a=group(early,'three-harmony/Metal'),b=group(late,'three-harmony/Metal');await open(a);await open(b);
  for(const [group,expected] of [[a,3900000],[b,300000]]){
   const rows=group.locator('[data-date-necessity-level="ilun"] [data-date-necessity-category]');
   // The group detail is rendered lazily after the native toggle event.
   await rows.first().waitFor({state:'visible'});
   assert.equal(await rows.evaluateAll(es=>es.reduce((n,e)=>n+Number(e.dataset.elapsedMs),0)),expected);
  }
  await assertLanguage(p,'en','date-selection.html');
 }finally{await ctx.close();}
}
console.log('Date Selection distinguishes complete group duration from unchanged checked routes, exact required and substitute durations, unresolved natal evidence and separate repeated clock windows in all six contexts.');


// Future isolated naming-group candidate only.
for(const width of [320,1280])for(const lang of ['en','ko','ja']){
 const ctx=await browser.newContext({viewport:{width,height:850}});
 try{
  await ctx.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
  const p=await ctx.newPage();p.setDefaultTimeout(15000);await p.goto(base+'/naming.html');await settled(p,lang);
  const birth=p.locator('#naming-birth-form'),form=p.locator('#naming-form'),result=p.locator('#naming-result');
  const open=async d=>{await d.waitFor({state:'visible'});if(!await d.evaluate(e=>e.open))await d.locator(':scope > summary').click();};
  async function applyBirth(date,time,dayRule){
   await open(p.locator('#naming-birth-step'));await birth.locator('[name=date]').fill(date);await birth.locator('[name=time]').fill(time);await birth.locator('[name=zone]').selectOption('Asia/Seoul');
   await birth.locator('.chart-settings-open').click();const settings=birth.locator('#naming-settings');await settings.locator('[name=dayRule]').selectOption(dayRule);await settings.locator('[name=recordedBirthClock]').check();
   await settings.locator('.chart-settings-apply').click();await settings.waitFor({state:'hidden'});await birth.locator('button[type=submit]').click();
  }
  async function applyName(){
   for(let i=0;i<4;i++)await form.evaluate(e=>{for(const d of e.querySelectorAll('details:not([open])'))if(d.getClientRects().length)d.open=true;});
   await form.locator('[name=given-name]').fill('Ben Charles');
   const given=form.locator('fieldset:has([name=given-name])'),family=form.locator('#naming-family-part');
   await given.locator('[data-naming-syllable="1"] select').selectOption('b');
   if(!await given.locator('[data-naming-syllable="2"] select').count())await given.locator('.naming-sound-actions button').first().click();
   await given.locator('[data-naming-syllable="2"] select').selectOption('tʃ');await open(family);
   await family.locator('[name=family-name]').fill('Hill');await family.locator('[data-naming-syllable="1"] select').selectOption('h');
   await form.locator('[name=given-meaning]').fill('river');await form.locator('[name=given-phase]').selectOption('Water');
   await form.locator('button[type=submit]').click();
  }
  const main=result.locator('[data-naming-balance-context=primary]'),basis=main.locator(':scope > [data-naming-group-context]');
  const group=(host,key)=>host.locator('[data-naming-natal-group="'+key+'"]');
  const soundOptions=g=>g.locator('[data-naming-group-channel=sound] [data-naming-group-name-index="1"] [data-naming-group-name-phase]');
  const meaningOptions=g=>g.locator('[data-naming-group-channel=meaning] [data-naming-group-name-index="0"] [data-naming-group-name-phase]');
  const choices=async g=>{const x=soundOptions(g);await x.first().waitFor({state:'visible'});return await x.evaluateAll(es=>es.map(e=>[e.dataset.namingGroupNamePhase,e.dataset.relation,e.dataset.status]));};
  const expected=[['Fire','forward-restraint','experimental-alternative'],['Metal','same-phase','experimental-alternative']];
  const heading={en:/Name phases and natal branch groups/u,ko:/이름의 오행과 원국 삼합·방합/u,ja:/名前の五行と命式の三合・方合/u};
  await applyBirth('1994-01-07','00:10','midnight');await applyName();await open(main);await open(basis);
  const metal=group(basis,'three-harmony/Metal'),water=group(basis,'seasonal-meeting/Water');await open(metal);
  assert.equal(await metal.getAttribute('data-completeness'),'observed');assert.deepEqual(await choices(metal),expected);
  assert.equal(await meaningOptions(metal).getAttribute('data-relation'),'reverse-generation');
  assert.equal(await metal.locator('[data-naming-group-role=king]').getAttribute('data-positions'),'year');
  await open(water);await open(water.locator('[data-naming-group-roots]'));
  const root=water.locator('[data-naming-group-root="year/stem"]');
  const witness=root.locator('[data-naming-group-root-witness="month/hidden/carryover"]');assert.equal(await witness.getAttribute('data-kind'),'exact');
  for(const locale of ['ko','ja','en']){
   await p.locator('#site-locale').selectOption(locale);await settled(p,locale);await open(main);await open(basis);await open(metal);
   assert.match(await basis.locator(':scope > summary').innerText(),heading[locale]);assert.deepEqual(await choices(metal),expected);
   assert.equal(await metal.getAttribute('data-completeness'),'observed');assert.ok(await basis.evaluate(e=>e.scrollWidth<=e.clientWidth+1));await assertLanguage(p,locale,'naming.html');
  }
  await applyBirth('1994-01-10','20:10','midnight');await applyName();await open(main);await open(basis);
  const meeting=group(basis,'seasonal-meeting/Metal');await open(meeting);
  assert.equal(await meeting.getAttribute('data-completeness'),'observed');assert.deepEqual(await choices(meeting),expected);
  assert.equal(await metal.getAttribute('data-completeness'),'checked-absent');
  await applyBirth('1994-03-18','','late-rat');await applyName();await open(main);await open(basis);
  assert.equal(await basis.locator('[data-naming-natal-group]').count(),0);
  const candidates=main.locator('[data-naming-balance-candidates]');await open(candidates);assert.equal(await candidates.getAttribute('data-naming-balance-candidates'),'13');
  const picker=candidates.locator('[data-naming-balance-candidate-select]'),picked=candidates.locator('[data-naming-balance-candidate-result] [data-naming-group-context]');
  assert.equal(await picker.inputValue(),'');assert.equal(await picked.count(),0);
  await picker.selectOption('2');await open(picked);const wood=group(picked,'seasonal-meeting/Wood');await open(wood);
  assert.equal(await wood.getAttribute('data-completeness'),'checked-absent');assert.equal(await wood.locator('[data-naming-group-role=opening]').getAttribute('data-positions'),'hour');assert.equal(await wood.locator('[data-naming-group-role=turning]').getAttribute('data-positions'),'');
  await picker.selectOption('4');await open(picked);await open(wood);
  assert.equal(await wood.locator('[data-naming-group-role=opening]').getAttribute('data-positions'),'');assert.equal(await wood.locator('[data-naming-group-role=turning]').getAttribute('data-positions'),'hour');
  for(const locale of ['ko','ja','en']){await p.locator('#site-locale').selectOption(locale);await settled(p,locale);assert.equal(await picker.inputValue(),'4');assert.equal(await wood.locator('[data-naming-group-role=turning]').getAttribute('data-positions'),'hour');assert.match(await picked.locator(':scope > summary').innerText(),heading[locale]);await assertLanguage(p,locale,'naming.html');}
 }finally{await ctx.close();}
}
console.log('Naming compares identical symbolic phases with different actual natal groups, preserves physical root witnesses and selected whole-clock chart positions across all six contexts.');

// One name occurrence cannot borrow two incompatible symbolic alternatives.
for(const width of [320,1280])for(const lang of ['en','ko','ja']){
 const ctx=await browser.newContext({viewport:{width,height:900}});
 try{
  await ctx.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
  const p=await ctx.newPage();p.setDefaultTimeout(15000);await p.goto(base+'/naming.html');await settled(p,lang);
  const birth=p.locator('#naming-birth-form'),form=p.locator('#naming-form'),result=p.locator('#naming-result');
  const open=async d=>{await d.waitFor({state:'visible'});if(!await d.evaluate(e=>e.open))await d.locator(':scope > summary').click();};
  async function applyBirth(time){
   await open(p.locator('#naming-birth-step'));await birth.locator('[name=date]').fill('1994-01-07');await birth.locator('[name=time]').fill(time);await birth.locator('[name=zone]').selectOption('Asia/Seoul');
   await birth.locator('.chart-settings-open').click();const settings=birth.locator('#naming-settings');await settings.locator('[name=dayRule]').selectOption('midnight');await settings.locator('[name=recordedBirthClock]').check();
   await settings.locator('.chart-settings-apply').click();await settings.waitFor({state:'hidden'});await birth.locator('button[type=submit]').click();
  }
  async function applyName(two=false){
   for(let i=0;i<4;i++)await form.evaluate(e=>{for(const d of e.querySelectorAll('details:not([open])'))if(d.getClientRects().length)d.open=true;});
   await form.locator('[name=given-name]').fill(two?'Charles Charlie':'Charles');
   const given=form.locator('fieldset:has([name=given-name])');
   await given.locator('[data-naming-syllable="1"] select').selectOption('tʃ');
   if(two){
    if(!await given.locator('[data-naming-syllable="2"] select').count())await given.locator('.naming-sound-actions button').first().click();
    await given.locator('[data-naming-syllable="2"] select').selectOption('tʃ');
   }else if(await given.locator('[data-naming-syllable="2"] select').count()){
    // An edited spelling deliberately retains manually declared sounds;
    // explicitly remove the second occurrence for the one-sound fixture.
    await given.locator('.naming-sound-actions button').last().click();
    await given.locator('[data-naming-syllable="2"] select').waitFor({state:'detached'});
   }
   await form.locator('[name=given-meaning]').fill('river');await form.locator('[name=given-phase]').selectOption('Water');
   await form.locator('button[type=submit]').click();
  }
  const primary=result.locator('[data-naming-balance-context=primary]'),basis=primary.locator(':scope > [data-naming-group-context]'),joint=basis.locator('[data-naming-joint-group]');
  const field=(j,k)=>j.locator('[data-naming-joint-group-field="'+k+'"]'),out=j=>j.locator('[data-naming-joint-group-outcome]');
  const openJoint=async(j,host=basis)=>{await open(primary);await open(host);await open(j);await out(j).locator('h5').waitFor({state:'visible'});};
  const choose=async j=>{await field(j,'first').selectOption('three-harmony/Metal');await field(j,'second').selectOption('seasonal-meeting/Water');await field(j,'firstRelation').selectOption('forward-restraint');await field(j,'secondRelation').selectOption('forward-generation');};
  await applyBirth('00:10');await applyName();await openJoint(joint);await choose(joint);
  assert.equal(await out(joint).getAttribute('data-status'),'separate-only');assert.equal(await out(joint).getAttribute('data-together'),'false');
  assert.deepEqual(await out(joint).locator('[data-naming-joint-group-side]').evaluateAll(es=>es.map(e=>e.dataset.possible)),['true','true']);
  const expected={en:/Each can hold separately/u,ko:/두 조건은 각각 가능하지만/u,ja:/それぞれ成立し得ます/u};
  for(const locale of ['ko','ja','en']){
   await p.locator('#site-locale').selectOption(locale);await settled(p,locale);await openJoint(joint);
   assert.match(await out(joint).locator('.naming-joint-group-conclusion').innerText(),expected[locale]);assert.equal(await field(joint,'firstRelation').inputValue(),'forward-restraint');
   assert.equal(await out(joint).getAttribute('data-status'),'separate-only');assert.ok(await joint.evaluate(e=>e.scrollWidth<=e.clientWidth+1));await assertLanguage(p,locale,'naming.html');
  }
  await field(joint,'channel').selectOption('meaning');await field(joint,'firstRelation').selectOption('reverse-generation');await field(joint,'secondRelation').selectOption('same-phase');
  assert.equal(await out(joint).getAttribute('data-status'),'declared');
  await applyName(true);await openJoint(joint);await choose(joint);assert.equal(await out(joint).getAttribute('data-status'),'some-declared-hypotheses');assert.equal(await out(joint).getAttribute('data-together'),'true');
  await applyBirth('');await applyName();await open(primary);await open(basis);assert.equal(await joint.count(),0);
  const candidates=primary.locator('[data-naming-balance-candidates]');await open(candidates);
  const picker=candidates.locator('[data-naming-balance-candidate-select]'),selected=candidates.locator('[data-naming-balance-candidate-result] [data-naming-group-context]'),chosen=selected.locator('[data-naming-joint-group]');
  await picker.selectOption('0');await openJoint(chosen,selected);await choose(chosen);assert.equal(await out(chosen).getAttribute('data-status'),'separate-only');
  await picker.selectOption('1');await open(selected);assert.equal(await chosen.count(),0);
 }finally{await ctx.close();}
}
console.log('Naming distinguishes separate versus jointly possible affricate and meaning relations to two physically anchored natal groups, preserves whole-chart candidates and controls across all six contexts.');

for(const width of [320,1280])for(const lang of ['en','ko','ja']){
 const ctx=await browser.newContext({viewport:{width,height:900}});
 try{
  await ctx.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
  const p=await ctx.newPage();p.setDefaultTimeout(15000);await p.goto(base+'/timing.html');await settled(p,lang);
  const birth=p.locator('#chart-form'),timing=p.locator('#layered-timing-form'),context=p.locator('[data-observed-branch-routes]');
  const open=async d=>{await d.waitFor({state:'visible'});if(!await d.evaluate(e=>e.open))await d.locator(':scope > summary').click();};
  async function applyBirth(date,time,rule='midnight'){
   await birth.locator('#birth-date').fill(date);await birth.locator('[name=zone]').selectOption('Asia/Seoul');
   if(time){await birth.locator('#birth-time-unknown').uncheck();await birth.locator('#birth-time').fill(time);}else await birth.locator('#birth-time-unknown').check();
   await birth.locator('.chart-settings-open').click();const settings=birth.locator('#chart-settings');await settings.locator('[name=dayRule]').selectOption(rule);
   await open(settings.locator('#birth-longitude-options'));await settings.locator('[name=recordedBirthClock]').check();await settings.locator('.chart-settings-apply').click();await settings.waitFor({state:'hidden'});await birth.locator('button[type=submit]').click();
  }
  async function apply(date){await timing.locator('[name=date]').fill(date);await timing.locator('[name=time]').fill('12:00');await timing.locator('button[type=submit]').click();await context.waitFor({state:'visible'});await open(context);}
  await applyBirth('1994-03-18','','late-rat');await timing.locator('.timing-settings-open').click();await timing.locator('[name=direction]').selectOption('forward');await timing.locator('#timing-observation-settings .chart-settings-apply').click();
  await apply('2024-06-07');
  const fire=context.locator('[data-conditional-group-identity="three-harmony/In/O/Sul"]');
  await fire.waitFor({state:'visible'});
  assert.equal(await fire.getAttribute('data-conditional-group-coverage'),'all-patterns-covered');
  assert.equal(await fire.getAttribute('data-universal-requirement'),'');
  assert.equal(await fire.getAttribute('data-required-when-covered'),'');
  assert.equal(await fire.getAttribute('data-already-natal-possible'),'false');
  assert.equal(await fire.getAttribute('data-unchecked-levels'),'daeun');
  const text={en:/Every represented birth-chart pattern has a checked group route/u,ko:/모든 원국 후보의 구성 유형에서/u,ja:/すべての命式候補の構成類型/u};
  for(const locale of ['ko','ja','en']){await p.locator('#site-locale').selectOption(locale);await settled(p,locale);await open(context);await fire.waitFor({state:'visible'});assert.match(await fire.innerText(),text[locale]);assert.equal(await fire.getAttribute('data-universal-requirement'),'');assert.ok(await fire.evaluate(e=>e.scrollWidth<=e.clientWidth+1));await assertLanguage(p,locale,'timing.html');}
  await apply('2024-06-01');
  const wood=context.locator('[data-conditional-group-identity="seasonal-meeting/In/Myo/Jin"]');await wood.waitFor({state:'visible'});
  assert.equal(await wood.getAttribute('data-conditional-group-coverage'),'some-patterns-covered');assert.equal(await wood.getAttribute('data-universal-requirement'),'unconfirmed');assert.equal(await wood.getAttribute('data-required-when-covered'),'seun');
  const mixed={en:/Required when a checked route exists/u,ko:/성립하는 경로에서 공통으로 필요한 운/u,ja:/成立する経路に共通して必要な運/u};
  for(const locale of ['ko','ja','en']){await p.locator('#site-locale').selectOption(locale);await settled(p,locale);await open(context);assert.match(await wood.innerText(),mixed[locale]);assert.equal(await wood.getAttribute('data-required-when-covered'),'seun');await assertLanguage(p,locale,'timing.html');}
  await applyBirth('1994-04-05','09:31');await apply('2024-07-01');assert.equal(await context.locator('[data-conditional-group-coverage]').count(),0);
  await applyBirth('1994-01-07','00:10');await apply('2024-07-07');assert.equal(await context.locator('[data-conditional-group-coverage]').count(),0);
  await assertLanguage(p,'en','timing.html');
 }finally{await ctx.close();}
}
console.log('Timing distinguishes universal checked branch-group coverage from conditional requirements, preserves unresolved birth positions and excludes unenumerated minute uncertainty in all six contexts.');

for(const width of [320,1280])for(const lang of ['en','ko','ja']){
 const ctx=await browser.newContext({viewport:{width,height:900}});
 try{
  await ctx.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
  const p=await ctx.newPage();p.setDefaultTimeout(15000);await p.goto(base+'/relationship.html');await settled(p,lang);
  const a=p.locator('#chart-form'),b=p.locator('#relationship-form'),submit=b.locator('button[type=submit]');
  const evidence=p.locator('#relationship-evidence-details'),positions=evidence.locator('#relationship-position-roles'),panel=positions.locator('[data-relationship-named-mechanisms]');
  const open=async d=>{await d.waitFor({state:'visible'});if(!await d.evaluate(e=>e.open))await d.locator(':scope > summary').click();};
  async function selectClock(form,primary,rule='midnight'){
   await form.locator(primary?'.chart-settings-open':'.comparison-settings-open').click();
   const settings=form.locator(primary?'#chart-settings':'#comparison-birth-settings');
   await settings.locator('[name=dayRule]').selectOption(rule);
   await open(settings.locator(primary?'#birth-longitude-options':'#relationship-birth-longitude-options'));
   await settings.locator('[name=recordedBirthClock]').check();await settings.locator('.chart-settings-apply').click();await settings.waitFor({state:'hidden'});
  }
  async function apply(){await submit.click();await open(evidence);await open(positions);await open(panel);}
  const side=x=>panel.locator('[data-relationship-named-direction="'+x+'"]');
  const path=sideName=>side(sideName).locator('[data-relationship-named-mechanism="eating-god-controls-seven-killings"]');
  const keys=async m=>{const rows=m.locator('[data-relationship-named-path]');await rows.first().waitFor({state:'attached'});return rows.evaluateAll(es=>es.map(e=>e.dataset.relationshipNamedPath).sort());};
  const expected=['a/month/hidden/intermediate>b/month/stem','a/year/hidden/principal>b/month/stem','b/month/hidden/intermediate>a/month/stem','b/year/hidden/principal>a/month/stem'].sort();
  await a.locator('[name=zone]').selectOption('Asia/Seoul');await b.locator('[name=zone]').selectOption('Asia/Seoul');
  await b.locator('[name=lens]').selectOption('partners');
  await a.locator('#birth-date').fill('1994-01-07');await a.locator('#birth-time-unknown').uncheck();await a.locator('#birth-time').fill('10:10');await b.locator('[name=date]').fill('1994-01-13');await b.locator('[name=time]').fill('16:10');
  await selectClock(a,true);await selectClock(b,false);await apply();
  const m=path('b');await open(m);
  assert.equal(await side('a').getAttribute('data-named-reference'),'Gye');assert.equal(await side('b').getAttribute('data-named-reference'),'Gi');
  assert.equal(await m.getAttribute('data-own-criterion'),'checked-absent');assert.equal(await m.getAttribute('data-other-counter'),'counter-role-observed');assert.deepEqual(await keys(m),expected);
  const prior=await p.locator('[data-relationship-overview-temperature]').getAttribute('data-relationship-overview-temperature');
  const titles={en:/Eating God restrains Seven Killings/u,ko:/식신제살의 구성 경로/u,ja:/食神制殺の構成経路/u};
  const phrases={en:/Counter-role observed/u,ko:/반대 십성 확인/u,ja:/対立する通変星を確認/u};
  for(const locale of ['ko','ja','en']){
   await p.locator('#site-locale').selectOption(locale);await settled(p,locale);await open(evidence);await open(positions);await open(panel);await open(m);
   assert.match(await m.locator(':scope > summary').innerText(),titles[locale]);assert.match(await m.innerText(),phrases[locale]);assert.deepEqual(await keys(m),expected);
   assert.equal(await m.getAttribute('data-own-criterion'),'checked-absent');assert.equal(await p.locator('[data-relationship-overview-temperature]').getAttribute('data-relationship-overview-temperature'),prior);
   assert.ok(await m.evaluate(e=>e.scrollWidth<=e.clientWidth+1));await assertLanguage(p,locale,'relationship.html');
  }
  await b.locator('[name=lens]').selectOption('collaboration');await apply();await open(m);assert.deepEqual(await keys(m),expected);
  assert.equal(await p.locator('[data-relationship-overview-temperature]').getAttribute('data-relationship-overview-temperature'),prior);
  await b.locator('#relationship-swap').click();await open(evidence);await open(positions);await open(panel);
  const swapped=path('a');await open(swapped);
  const flip=s=>s.replace(/(^|>)a\//g,'$1@/').replace(/(^|>)b\//g,'$1a/').replace(/(^|>)@\//g,'$1b/');
  assert.deepEqual(await keys(swapped),expected.map(flip).sort());assert.equal(await swapped.getAttribute('data-own-criterion'),'checked-absent');assert.equal(await side('a').getAttribute('data-named-reference'),'Gi');
  await a.locator('#birth-date').fill('1994-03-18');await a.locator('#birth-time').fill('');await selectClock(a,true,'late-rat');
  await b.locator('[name=date]').fill('1994-01-13');await b.locator('[name=time]').fill('16:10');await selectClock(b,false);await apply();
  await side('a').waitFor({state:'visible'});assert.equal(await side('a').getAttribute('data-named-reference'),'withheld');assert.equal(await side('a').locator('[data-relationship-named-mechanism]').count(),0);assert.equal(await side('b').getAttribute('data-named-reference'),'Gi');
  await assertLanguage(p,'en','relationship.html');
 }finally{await ctx.close();}
}
console.log('Relationship distinguishes exact named Ten God routes from each separate Day reference, preserves counterpart counter-role evidence, mirrors the paths, and withholds only the unresolved direction in all six contexts.');

for(const width of [320,1280])for(const lang of ['en','ko','ja']){
 const ctx=await browser.newContext({viewport:{width,height:900}});
 try{
  await ctx.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
  const p=await ctx.newPage();p.setDefaultTimeout(15000);await p.goto(base+'/date-selection.html');await settled(p,lang);
  const birth=p.locator('#chart-form'),birthOptions=p.locator('#date-birth-options'),f=p.locator('#date-review-form'),submit=f.locator('button[type=submit]');
  const open=async d=>{await d.waitFor({state:'visible'});if(!await d.evaluate(e=>e.open))await d.locator(':scope > summary').click();};
  async function applyBirth(date,time,rule='midnight',direction=''){
   await open(birthOptions);await birth.locator('#birth-date').fill(date);await birth.locator('[name=zone]').selectOption('Asia/Seoul');
   const unknown=birth.locator('#birth-time-unknown');
   if(time){await unknown.uncheck();await birth.locator('#birth-time').fill(time);}else await unknown.check();
   await birth.locator('.chart-settings-open').click();const settings=birth.locator('#chart-settings');
   await settings.locator('[name=dayRule]').selectOption(rule);
   await open(settings.locator('#birth-longitude-options'));await settings.locator('[name=recordedBirthClock]').check();
   await open(settings.locator('#daeun-options'));await settings.locator('[name=daeunDirection]').selectOption(direction);
   await settings.locator('.chart-settings-apply').click();await settings.waitFor({state:'hidden'});
   if(await birth.locator('button[type=submit]').isVisible())await birth.locator('button[type=submit]').click();
  }
  async function applyDate({date,zone='Asia/Seoul',start,finish,next='0',min=''}){
   await f.locator('[name=zone]').selectOption(zone);await f.locator('[name=start]').fill(date);await f.locator('[name=end]').fill(date);await f.locator('[name=time]').fill(start);
   await f.locator('.date-review-settings-open').click();const dialog=f.locator('#date-review-settings');
   await open(dialog.locator('#date-time-options'));await dialog.locator('[name=windowEnd]').fill(finish);await dialog.locator('[name=endDayOffset]').selectOption(next);await dialog.locator('[name=minimumMinutes]').fill(min);
   await dialog.locator('[name=fold]').selectOption('');await dialog.locator('[name=endFold]').selectOption('');
   await dialog.locator('.chart-settings-apply').click();await dialog.waitFor({state:'hidden'});await submit.click();
   const row=p.locator('[data-date-review="'+date+'"]'),panel=row.locator('[data-date-occupied-groups]');await open(row);await open(panel);return {row,panel};
  }
  const opened=async lookup=>{const root=lookup.row.locator('[data-date-root-exposure]');await open(root);const panel=root.locator('[data-date-named-role-duration]');await open(panel);return panel;};
  const mech=(panel,id)=>panel.locator('[data-date-named-role-mechanism="'+id+'"]');
  const state=(m,kind)=>m.locator('[data-date-named-role-state="'+kind+'"]');
  const duration=async(m,kind)=>{const x=state(m,kind);await x.waitFor({state:'attached'});return Number(await x.getAttribute('data-elapsed-ms'));};
  const group=(host,key)=>host.locator('[data-date-occupied-group="'+key+'"]');
  const groupProof=async(host,id,other=false)=>{if(other)await open(host.locator('[data-date-occupied-group-other]'));const g=group(host,id);await open(g);return g.locator('[data-date-occupied-necessity]');};
  await applyBirth('1994-01-07','00:10','midnight','forward');
  const first=await applyDate({date:'2024-07-06',start:'22:00',finish:'02:00',next:'1'}),panel=await opened(first),m=mech(panel,'seven-killings-resource');
  await open(m);assert.equal(await duration(m,'observed'),14400000);assert.equal(await duration(m,'checked-absent'),0);assert.equal(await duration(m,'withheld'),0);
  assert.equal(await m.getAttribute('data-observed-throughout'),'true');assert.equal(await m.getAttribute('data-common-exact-path'),'false');assert.equal(await m.getAttribute('data-named-role-presentation'),'allChanged');
  const names={en:/Seven Killings generates Resource/u,ko:/편관생인/u,ja:/偏官生印/u};
  const messages={en:/no one exact path remains/u,ko:/끝까지 유지되는 동일 경로는 없습니다/u,ja:/終始同一の経路はありません/u};
  const paths=m.locator(':scope > details');await open(paths);const rows=paths.locator('[data-date-named-role-path]');await rows.first().waitFor({state:'attached'});
  const exact=await rows.evaluateAll(es=>es.map(e=>[e.dataset.dateNamedRolePath,e.dataset.elapsedMs]));assert.ok(exact.length&&exact.every(x=>Number(x[1])>0&&Number(x[1])<14400000));
  for(const locale of ['ko','ja','en']){
   await p.locator('#site-locale').selectOption(locale);await settled(p,locale);await open(first.row);const rerender=await opened(first),q=mech(rerender,'seven-killings-resource');await open(q);
   assert.match(await q.locator(':scope > summary').innerText(),names[locale]);assert.match(await q.innerText(),messages[locale]);assert.equal(await duration(q,'observed'),14400000);
   const sub=q.locator(':scope > details');await open(sub);const all=sub.locator('[data-date-named-role-path]');await all.first().waitFor({state:'attached'});assert.deepEqual(await all.evaluateAll(es=>es.map(e=>[e.dataset.dateNamedRolePath,e.dataset.elapsedMs])),exact);
   assert.ok(await q.evaluate(e=>e.scrollWidth<=e.clientWidth+1));await assertLanguage(p,locale,'date-selection.html');
  }
  const natal=await applyDate({date:'2024-06-01',start:'22:00',finish:'02:00',next:'1'});const proof=await groupProof(natal.panel,'three-harmony/Metal');assert.equal(await proof.getAttribute('data-route-display'),'natal');assert.equal(await proof.getAttribute('data-route-continuity'),'withheld');
  const repeat=await applyDate({date:'2010-11-07',zone:'America/St_Johns',start:'00:00',finish:'00:05',min:'10'}),rp=await opened(repeat);
  for(const [key,total] of [['earlier-fixed',3900000],['later-fixed',300000]]){
   const alt=rp.locator('[data-date-named-role-alternative="'+key+'"]'),win=alt.locator('[data-date-named-role-window]');
   assert.equal(Number(await win.getAttribute('data-elapsed-ms')),total);const q=mech(win,'eating-god-controls-seven-killings');await open(q);
   const a=await duration(q,'observed'),b=await duration(q,'checked-absent'),c=await duration(q,'withheld');assert.equal(a+b+c,total);if(key==='earlier-fixed'){assert.equal(b,total);assert.equal(await q.getAttribute('data-named-role-presentation'),'absent');}
  }
  await applyBirth('1994-03-18','10:10','midnight','forward');
  const partial=await applyDate({date:'2024-07-01',start:'22:00',finish:'02:00',next:'1'});const absent=await groupProof(partial.panel,'three-harmony/Fire',true);
  assert.equal(await absent.getAttribute('data-route-display'),'partialAbsent');assert.equal(await absent.getAttribute('data-route-continuity'),'withheld');
  await applyBirth('1994-03-18','','late-rat','forward');
  const unknown=await applyDate({date:'2024-06-01',start:'22:00',finish:'02:00',next:'1'}),up=await opened(unknown);
  const uw=up.locator('[data-date-named-role-window]');assert.equal(await uw.getAttribute('data-date-named-role-window'),'withheld');assert.equal(await uw.locator('[data-date-named-role-mechanism]').count(),0);
  await assertLanguage(p,'en','date-selection.html');
 }finally{await ctx.close();}
}
console.log('Date Selection distinguishes named Ten God occupied-path union from exact path continuity, separately repeated clock durations, unresolved Day roles and actual group absence in all six contexts.');

 for(const width of [320,1280])for(const lang of ['en','ko','ja']){
  const ctx=await browser.newContext({viewport:{width,height:850}});try{
   await ctx.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
   const p=await ctx.newPage();p.setDefaultTimeout(15000);await p.goto(base+'/naming.html');await settled(p,lang);
   const birth=p.locator('#naming-birth-form'),form=p.locator('#naming-form'),result=p.locator('#naming-result');
   const open=async d=>{await d.waitFor({state:'visible'});if(!await d.evaluate(e=>e.open))await d.locator(':scope > summary').click();};
   async function applyBirth(date,time,dayRule){
    await open(p.locator('#naming-birth-step'));await birth.locator('[name=date]').fill(date);await birth.locator('[name=time]').fill(time);await birth.locator('[name=zone]').selectOption('Asia/Seoul');
    await birth.locator('.chart-settings-open').click();const settings=birth.locator('#naming-settings');await settings.locator('[name=dayRule]').selectOption(dayRule);await settings.locator('[name=recordedBirthClock]').check();
    await settings.locator('.chart-settings-apply').click();await settings.waitFor({state:'hidden'});await birth.locator('button[type=submit]').click();
   }
   async function applyName(){
    for(let i=0;i<4;i++)await form.evaluate(e=>{for(const d of e.querySelectorAll('details:not([open])'))if(d.getClientRects().length)d.open=true;});
    await form.locator('[name=given-name]').fill('Ben Charles');const given=form.locator('fieldset:has([name=given-name])'),family=form.locator('#naming-family-part');
    await given.locator('[data-naming-syllable="1"] select').selectOption('b');if(!await given.locator('[data-naming-syllable="2"] select').count())await given.locator('.naming-sound-actions button').first().click();
    await given.locator('[data-naming-syllable="2"] select').selectOption('tʃ');await open(family);await family.locator('[name=family-name]').fill('Hill');await family.locator('[data-naming-syllable="1"] select').selectOption('h');
    await form.locator('[name=given-meaning]').fill('river');await form.locator('[name=given-phase]').selectOption('Water');await form.locator('button[type=submit]').click();
   }
   const primary=result.locator('[data-naming-balance-context=primary]'),panel=primary.locator(':scope > [data-naming-named-role-paths]');
   const field=(host,key)=>host.locator('[data-naming-named-role-'+key+']');
   async function inspect(host,ids){
    const id='direct-officer-resource',sound=ids.map(x=>[x,'some-explicit-hypotheses']),meaning=ids.map(x=>[x,'unconfirmed']);await open(host);await field(host,'mechanism').selectOption(id);
    const paths=host.locator('[data-naming-named-role-path]');const actual=()=>paths.evaluateAll(es=>es.map(e=>[e.dataset.namingNamedRolePath,e.dataset.jointReference]));assert.deepEqual(await actual(),sound);
    for(const locale of ['ko','ja','en']){await p.locator('#site-locale').selectOption(locale);await settled(p,locale);assert.match(await host.locator(':scope > summary').innerText(),{en:/Exact natal Ten God paths/,ko:/원국의 십성 작용/,ja:/命式の通変星の作用/}[locale]);assert.deepEqual(await actual(),sound);assert.ok(await host.evaluate(e=>e.scrollWidth<=e.clientWidth+1));await assertLanguage(p,locale,'naming.html');}
    await field(host,'channel').selectOption('meaning');assert.deepEqual(await actual(),meaning);await field(host,'channel').selectOption('sound');
   }
   await applyBirth('1994-03-18','12:10','midnight');await applyName();await open(primary);await inspect(panel,['year/hidden/principal>year/hidden/carryover','hour/stem>year/hidden/carryover']);
   await applyBirth('1994-03-18','','late-rat');await applyName();await open(primary);await open(panel);assert.equal(await panel.locator('[data-naming-named-role-path]').count(),0);
   const candidates=primary.locator('[data-naming-balance-candidates]');await open(candidates);await candidates.locator('[data-naming-balance-candidate-select]').selectOption('0');const chosen=candidates.locator('[data-naming-balance-candidate-result] > [data-naming-named-role-paths]');await inspect(chosen,['year/hidden/principal>year/hidden/carryover']);
   
  }finally{await ctx.close();}
 }

console.log('Naming distinguishes the actual natal Ten God path from a symbolic name phase hypothesis, retains separate candidate charts, and preserves multilingual controls in all six contexts.');

for(const width of [320,1280])for(const lang of ['en','ko','ja']){
 const ctx=await browser.newContext({viewport:{width,height:900}});
 try{
  await ctx.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
  const p=await ctx.newPage();p.setDefaultTimeout(15000);await p.goto(base+'/timing.html');await settled(p,lang);
  const birth=p.locator('#chart-form'),form=p.locator('#layered-timing-form');
  const open=async d=>{await d.waitFor({state:'visible'});if(!await d.evaluate(e=>e.open))await d.locator(':scope > summary').click();};
  await birth.locator('[name=zone]').selectOption('Asia/Seoul');await birth.locator('#birth-date').fill('1994-01-07');await birth.locator('#birth-time-unknown').uncheck();await birth.locator('#birth-time').fill('00:10');
  await birth.locator('.chart-settings-open').click();const settings=birth.locator('#chart-settings');await settings.locator('[name=dayRule]').selectOption('midnight');await open(settings.locator('#birth-longitude-options'));await settings.locator('[name=recordedBirthClock]').check();await settings.locator('.chart-settings-apply').click();await settings.waitFor({state:'hidden'});await birth.locator('button[type=submit]').click();
  await form.locator('[name=observationZone]').selectOption('Asia/Seoul');await form.locator('.timing-settings-open').click();const options=form.locator('#timing-observation-settings');await options.locator('[name=direction]').selectOption('forward');await options.locator('.chart-settings-apply').click();await options.waitFor({state:'hidden'});
  const compare=p.locator('#personal-timing-comparison'),panel=compare.locator('[data-timing-named-role-duration]');
  async function apply(a,t,b,z){await form.locator('[name=date]').fill(a);await form.locator('[name=time]').fill(t);await form.locator('button[type=submit]').click();await open(compare);await compare.locator('[name=comparisonDate]').fill(b);await compare.locator('[name=comparisonTime]').fill(z);await compare.locator('button[type=submit]').click();await open(panel);await panel.locator('[data-timing-named-role-coverage]').first().waitFor({state:'visible'});}
  await apply('2024-07-06','22:00','2024-07-07','02:00');
  assert.equal(await panel.getAttribute('data-status'),'compared');assert.equal(await panel.getAttribute('data-elapsed-ms'),'14400000');
  assert.deepEqual(await panel.locator('[data-timing-named-role-coverage]').evaluateAll(es=>es.map(e=>e.dataset.elapsedMs)),Array(4).fill('14400000'));
  const m=panel.locator('[data-timing-named-role-mechanism=seven-killings-resource]');await open(m);await m.locator('[data-timing-named-role-state=observed]').waitFor({state:'visible'});
  assert.equal(await m.getAttribute('data-observed-throughout'),'true');assert.equal(await m.getAttribute('data-common-exact-path'),'false');assert.equal(await m.getAttribute('data-named-role-presentation'),'allChanged');
  assert.equal(await m.locator('[data-timing-named-role-state=observed]').getAttribute('data-elapsed-ms'),'14400000');
  await open(m.locator(':scope > details').first());const paths=m.locator('[data-timing-named-role-path]');await paths.first().waitFor({state:'visible'});assert.equal(await paths.count(),24);
  const exact=await paths.evaluateAll(es=>es.map(e=>e.dataset.elapsedMs));assert.ok(exact.includes('4807101')&&exact.includes('9592899'));
  for(const locale of ['ko','ja','en']){await p.locator('#site-locale').selectOption(locale);await settled(p,locale);assert.match(await panel.locator(':scope > summary').innerText(),{en:/Ten God paths across the observed interval/,ko:/두 시각 사이의 십성 작용/,ja:/二つの時点の間における通変星/}[locale]);assert.equal(await m.getAttribute('data-common-exact-path'),'false');assert.deepEqual(await paths.evaluateAll(es=>es.map(e=>e.dataset.elapsedMs)),exact);assert.ok(await panel.evaluate(e=>e.scrollWidth<=e.clientWidth+1));await assertLanguage(p,locale,'timing.html');}
  await apply('2024-02-01','12:00','2024-03-01','12:00');assert.equal(await panel.getAttribute('data-elapsed-ms'),'2505600000');assert.equal(await panel.locator('[data-timing-named-role-coverage=ilun]').getAttribute('data-elapsed-ms'),'0');
  const h=panel.locator('[data-timing-named-role-mechanism=hurting-officer-controls-seven-killings]');await open(h);await h.locator('[data-timing-named-role-state=observed]').waitFor({state:'visible'});assert.ok(await h.locator('[data-timing-named-role-handoff="2024-02-04T08:26:49.630Z"]').count()>0);
 }finally{await ctx.close();}
}
console.log('Timing traces exact occupied named Ten God paths, checked period coverage, distinct path durations, and real handoffs in all six locale and width contexts.');





// Future isolated reasoning release: test actual conclusions inside the existing route disclosure.
for(const width of [320,1280])for(const lang of ['en','ko','ja']){
 const ctx=await browser.newContext({viewport:{width,height:900}});
 try{
  await ctx.addInitScript(l=>localStorage.setItem('jeong.site.locale',l),lang);
  const p=await ctx.newPage();p.setDefaultTimeout(15000);await p.goto(base+'/timing.html');await settled(p,lang);
  const birth=p.locator('#chart-form'),timing=p.locator('#layered-timing-form'),context=p.locator('[data-observed-branch-routes]');
  const open=async d=>{await d.waitFor({state:'visible'});if(!await d.evaluate(e=>e.open))await d.locator(':scope > summary').click();};
  async function applyBirth(date,time,rule='midnight'){
   await birth.locator('#birth-date').fill(date);await birth.locator('[name=zone]').selectOption('Asia/Seoul');
   if(time){await birth.locator('#birth-time-unknown').uncheck();await birth.locator('#birth-time').fill(time);}else await birth.locator('#birth-time-unknown').check();
   await birth.locator('.chart-settings-open').click();const settings=birth.locator('#chart-settings');await settings.locator('[name=dayRule]').selectOption(rule);
   await open(settings.locator('#birth-longitude-options'));await settings.locator('[name=recordedBirthClock]').check();await settings.locator('.chart-settings-apply').click();await settings.waitFor({state:'hidden'});await birth.locator('button[type=submit]').click();
  }
  async function apply(date){await timing.locator('[name=date]').fill(date);await timing.locator('[name=time]').fill('12:00');await timing.locator('button[type=submit]').click();await context.waitFor({state:'visible'});await open(context);}
  const route=(levels,id)=>context.locator('[data-observed-branch-route="'+levels+'"] [data-timing-group-grounding="'+id+'"]');
  const summary=r=>r.locator('[data-timing-group-condition-summary]');
  await applyBirth('1994-01-07','00:10');await timing.locator('.timing-settings-open').click();await timing.locator('[name=direction]').selectOption('forward');await timing.locator('#timing-observation-settings .chart-settings-apply').click();
  await apply('2024-07-07');
  const sources=context.locator('[data-timing-group-requirements]:has([data-timing-group-supplier-summary="Sin=ilun;Jin=daeun,seun"])');
  assert.equal(await sources.getAttribute('data-timing-group-requirements'),'timing-completion');assert.equal(await sources.locator('[data-timing-group-required-count]').getAttribute('data-timing-group-required-count'),'2');assert.equal(await sources.locator('[data-timing-group-required-levels]').getAttribute('data-timing-group-required-levels'),'ilun');
  const a=route('daeun,ilun','three-harmony/Water'),b=route('seun,ilun','three-harmony/Water');await open(a);await open(b);
  for(const r of [a,b]){assert.equal(await summary(r).getAttribute('data-timing-group-condition-summary'),'aligned-root-no-checked-center-clash');assert.equal(await summary(r).getAttribute('data-exact-root'),'observed');assert.equal(await summary(r).getAttribute('data-center-clash'),'checked-absent');}
  const titles={en:/Conditions in this specific route/u,ko:/이 성립 경로의 조건/u,ja:/この成立経路の条件/u};
  for(const locale of ['ko','ja','en']){await p.locator('#site-locale').selectOption(locale);await settled(p,locale);await open(context);await open(a);await open(b);assert.match(await summary(a).innerText(),titles[locale]);assert.equal(await sources.locator('[data-timing-group-required-levels]').getAttribute('data-timing-group-required-levels'),'ilun');assert.ok(await a.evaluate(e=>e.scrollWidth<=e.clientWidth+1));await assertLanguage(p,locale,'timing.html');}
  await applyBirth('1994-02-04','16:10');await apply('2024-07-02');
  const wood=route('seun,ilun','seasonal-meeting/Wood');await open(wood);assert.equal(await summary(wood).getAttribute('data-timing-group-condition-summary'),'aligned-root-and-center-clash');assert.equal(await summary(wood).getAttribute('data-exact-root'),'observed');assert.equal(await summary(wood).getAttribute('data-center-clash'),'observed');await open(wood.locator('[data-timing-group-stem-details]'));const witness=wood.locator('[data-timing-group-stem=seun] [data-timing-group-root-witness="month/hidden/principal"][data-kind=exact-stem-root]');await witness.waitFor({state:'visible'});assert.equal(await witness.count(),1);
  await applyBirth('1994-03-18','','late-rat');await apply('2024-07-01');
  const partial=route('wolun','three-harmony/Fire'),both=route('wolun,ilun','three-harmony/Fire');await open(partial);await open(both);
  assert.equal(await summary(partial).getAttribute('data-membership'),'withheld');assert.equal(await summary(both).getAttribute('data-membership'),'observed');
  const req=context.locator('[data-timing-group-requirements]:has([data-timing-group-supplier-summary="In=ilun;O=wolun"])');assert.equal(await req.getAttribute('data-timing-group-requirements'),'observed-with-unresolved-natal-completion');assert.equal(await req.locator('[data-timing-group-required-levels]').count(),0);
  await applyBirth('1994-04-05','09:31');await apply('2024-07-01');
  const pending=context.locator('[data-timing-group-requirements]:has([data-timing-group-supplier-summary="In=ilun;Myo=;Jin=seun"])');
  assert.equal(await pending.getAttribute('data-timing-group-requirements'),'withheld');assert.equal(await pending.locator('[data-timing-group-required-count]').getAttribute('data-timing-group-required-count'),'withheld');
  assert.equal(await pending.locator('[data-timing-group-required-levels]').count(),0);
  const unresolved=route('seun,ilun','seasonal-meeting/Wood');await open(unresolved);assert.equal(await summary(unresolved).getAttribute('data-membership'),'withheld');
  await assertLanguage(p,'en','timing.html');
 }finally{await ctx.close();}
}
console.log('Timing summarizes actual required and substitutable sources and independent aligned roots or center clashes, without concluding withheld natal membership in all six contexts.');






 for(const width of [320,1280]){
  for(const language of ['en','ko','ja']){
   const ctx=await browser.newContext({viewport:{width,height:900}});
   try{
    await ctx.addInitScript(lang=>localStorage.setItem('jeong.site.locale',lang),language);
    let index=0,visited=0;const errors=[];
    async function worker(){
     const p=await ctx.newPage();p.setDefaultTimeout(15000);
     p.on('pageerror',error=>errors.push([p.url(),error.message]));
     for(let i;(i=index++)<routes.length;){
      const route=routes[i]; const response=await p.goto(base+'/'+route,{waitUntil:'domcontentloaded'});
      assert.equal(response.status(),200,route);
      await settled(p,language);
      await assertLanguage(p,language,route);
      const versionBadge=p.locator('#core-version');
      if(await versionBadge.count()){
       assert.match(await versionBadge.textContent(),{en:/^CORE \d+\.\d+\.\d+/u,ko:/^엔진 \d+\.\d+\.\d+/u,ja:/^エンジン \d+\.\d+\.\d+/u}[language]);
      }
      if(route==='twelve-spirits.html'){
       const region=p.locator('.reference-table-scroll');
       assert.equal(await region.getAttribute('tabindex'),'0');
       assert.equal(await region.getAttribute('aria-labelledby'),'reference-heading');
       if(width===320){
        const dims=await region.evaluate(el=>[el.getBoundingClientRect().right,innerWidth,el.scrollWidth,el.clientWidth,getComputedStyle(el).overflowX]);
        assert.ok(dims[0]<=dims[1]+1&&dims[2]>dims[3]&&dims[4]==='auto',language+' wide reference table must scroll inside its own container');
       }
      }
      if(route==='index.html'||route==='reading.html'){
       const positions=p.locator(route==='index.html'?'.plate ol [data-position]':'.position-order [data-position]');
       const order=await positions.evaluateAll(items=>items.map(e=>({position:e.dataset.position,x:e.getBoundingClientRect().x})));
       assert.deepEqual(order.map(row=>row.position),['hour','day','month','year'],route+' natal chart display order');
       assert.ok(order.every((row,i)=>!i||row.x>order[i-1].x),route+' natal positions must be read from the right');
      }
      if(route==='index.html'){
       const rationale=p.locator('a[href*="github.com/liebeistblind/jeong-engine#why-"]');
       const rationaleURL=new URL(await rationale.getAttribute('href'));
       assert.equal(rationaleURL.origin+rationaleURL.pathname,'https://github.com/liebeistblind/jeong-engine');
       const readme=await readFile(join(docs,'..','README.md'),'utf8');
       const purposeHeading=readme.split(/\r?\n/u).find(line=>/^### Why I started /u.test(line));
       assert.ok(purposeHeading);
       assert.equal(rationaleURL.hash,'#'+purposeHeading.slice(4).toLowerCase().replace(/ /gu,'-'),'The rationale link must lead to the current README heading');
       assert.match(readme,/<a name="why-this-project-must-continue"><\/a>/u,'Previously published rationale links must remain valid');
       const palette=await p.locator('.plate ol [data-position]').evaluateAll(cells=>cells.map(e=>{
        const style=getComputedStyle(e);return {pillar:e.dataset.position,background:style.backgroundColor,color:style.color};
       }));
       const neutral=palette.find(x=>x.pillar==='year');
       assert.deepEqual(palette.filter(x=>x.background!==neutral.background).map(x=>x.pillar),['day'],'Home accent must follow the Day Pillar, not its column index');
       assert.notEqual(palette.find(x=>x.pillar==='day').color,neutral.color,'Home Day Pillar contrast changed');
       const examples=p.locator('#demo .case-card');
       assert.equal(await examples.count(),2);
       for(const example of await examples.all())assert.ok(await example.locator('p').last().isVisible(),'Home examples require an extra click');
      }
      visited++;
     }
     await p.close();
    }
    await Promise.all(Array.from({length:4},worker));
    assert.equal(visited,routes.length);
    assert.deepEqual(errors,[]);
    console.log(width+' '+language+': verified all '+visited+' rendered pages');
   }finally{await ctx.close();}
  }
  const ctx=await browser.newContext({viewport:{width,height:900}});
  try{
   const p=await ctx.newPage();p.setDefaultTimeout(15000);
   const errors=[];p.on('pageerror',error=>errors.push([p.url(),error.message]));
   await p.clock.setFixedTime(new Date('2026-12-18T14:00:00Z'));
   for(const [key,route,exercise] of variants){
    await p.goto(base+'/'+route);
    const picker=p.locator('#site-locale');
    if(await picker.inputValue()!=='en')await picker.selectOption('en');
    await settled(p,'en');
    const before=new Set(await renderedEnglish(p));
    await exercise(p);
    await p.locator('main details:not([hidden])').evaluateAll(rows=>rows.forEach(el=>{if(el.checkVisibility())el.open=true;}));
    const verifyInputCopy=async lang=>{
     if(key==='naming'){
      const hint=p.locator('#naming-recorded-birth-clock-help');
      assert.equal(await hint.getAttribute('lang'),lang,'Naming birth-clock hint used the previous language');
      assert.match(await hint.textContent(),{en:/^For births in Korea,/u,ko:/^한국 출생은/u,ja:/^韓国での出生には/u}[lang]);
     }
     if(key==='relationship'){
      const note=p.locator('[data-relationship-joint-time-zone="Asia/Tokyo"]');
      assert.ok(await note.isVisible());
      assert.match(await note.textContent(),{en:/End times are not included/u,ko:/끝 시각은 포함하지 않습니다/u,ja:/終了時刻は含みません/u}[lang]);
     }
     if(key==='timing'){
      const label=p.locator('#ilun-endpoint-study .endpoint-controls label:has(select[name=comparisonFold])');
      const text=await label.evaluate(e=>e.firstChild.textContent.trim());
      assert.equal(text,{en:'Observation B clock occurrence',ko:'관측 B의 중복 시각 선택',ja:'観測Bの重複時刻の選択'}[lang]);
      const badge=p.locator('#chart-form .chart-settings-count');
      if(await badge.isVisible())assert.match(await badge.textContent(),
       {en:/^\d+ changed$/u,ko:/^\d+개 설정$/u,ja:/^\d+件を設定$/u}[lang]);
     }
    };
    await verifyInputCopy('en');
    const english=(await renderedEnglish(p)).filter(x=>!before.has(x));
    const states=()=>p.locator('main input, main select').evaluateAll(els=>els
     .filter(e=>!['button','submit'].includes(e.type)&&e.id!=='timing-locale'&&
      !(e.tagName==='SELECT'&&Array.from(e.options,o=>o.value).sort().join(',')==='en,ja,ko'))
     .map(e=>[e.name,e.value,e.checked??null]));
    const saved=await states();
    for(const lang of ['ko','ja']){
     await picker.selectOption(lang);await settled(p,lang);
     await assertLanguage(p,lang,route.split('?')[0]);
     const shown=new Set(await renderedEnglish(p));
     const leaked=english.filter(x=>shown.has(x)&&!intentionalToolNotation(key,x));
     assert.deepEqual(leaked,[],width+' '+lang+' '+key+' untranslated results');
     await verifyInputCopy(lang);
     assert.deepEqual(await states(),saved,key+' locale switch overwrote input');
    }
    console.log(width+' '+key+': expanded results verified in all 3 languages');
   }
   assert.deepEqual(errors,[]);
  }finally{await ctx.close();}
 }
}finally{
 if(browser)await browser.close();
 await new Promise(r=>server.close(r));
}
