import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {describeChapter,matchesChapter,topicLabels,topicFromSearch,withChapterTopic} from '../../docs/theory-search.mjs';

const html=await readFile(new URL('../../docs/theory.html',import.meta.url),'utf8');
const rows=[...html.matchAll(/<li class="chapter-tile"><p class="kicker">[^<]+<\/p><h3><a href="([^"]+)">([^<]+)<\/a><\/h3><p>([^<]*)<\/p><\/li>/g)]
 .map(([,href,title,description])=>describeChapter(href,title,description));
const search=(query='',topic='')=>rows.filter(chapter=>matchesChapter(chapter,{query,topic})).map(x=>x.slug);

test('Each existing theory chapter has one topic without changing its published route or order',()=>{
 assert.ok(rows.length>=51);
 assert.equal(new Set(rows.map(x=>x.slug)).size,rows.length);
 assert.ok(rows.every(r=>r.topic&&Object.hasOwn(topicLabels,r.topic)));
 assert.equal(search().length,rows.length);
 assert.deepEqual(search('','timing'),['daeun','seun','cheonbok','wolun','ilun']);
 assert.equal(describeChapter('polarity-phases.html#five-phases','Five Phases').topic,'foundations');
});

test('Romanized, English and Korean aliases compose with topic and ignore case and punctuation',()=>{
 assert.deepEqual(search('Ｇｏｎｇｍａｎｇ','relationships'),['void-branches']);
 assert.deepEqual(search('공망','timing'),[]);
 assert.deepEqual(search('12운성'),['twelve-stages']);
 assert.deepEqual(search('일운'),['ilun']);
 assert.deepEqual(search('hyosin · resource','markers'),['hyosin']);
 assert.deepEqual(search('nonsense foobar'),[]);
 assert.equal(search('','constructor').length,rows.length);
});

test('Subject bookmarks preserve existing routes and only serialize the subject',()=>{
 const base='https://example.test/jeong-engine/theory.html?ref=notes#chapter-heading';
 const url=withChapterTopic(base,'timing');
 assert.equal(url,'https://example.test/jeong-engine/theory.html?ref=notes&topic=timing#chapter-heading');
 assert.equal(topicFromSearch(new URL(url).search),'timing');
 assert.equal(withChapterTopic(url,''),base);
 assert.equal(withChapterTopic(url,'constructor'),base);
 assert.equal(topicFromSearch('?topic=__proto__'),'');
});

test('The introductory reading guide points to all five valid index subjects',async()=>{
 const guide=await readFile(new URL('../../docs/reading.html',import.meta.url),'utf8');
 const found=[...guide.matchAll(/href="theory\.html\?topic=([a-z]+)#chapter-heading"/g)].map(x=>x[1]);
 assert.deepEqual(found,Object.keys(topicLabels).filter(Boolean));
 assert.ok(found.every(topic=>search('',topic).length>0));
});

test('Named markers can be found by the characters printed in their own chapter',async()=>{
 const named=rows.filter(chapter=>chapter.topic==='markers'||chapter.slug==='cheonbok');
 assert.ok(named.length>=33);
 for(const {slug,topic} of named){
  const h=await readFile(new URL('../../docs/'+slug+'.html',import.meta.url),'utf8');
  const characters=h.match(/<(?:small|span) lang="ko-Hani">([^<]+)<\/(?:small|span)>/)?.[1];
  assert.ok(characters,slug+' has no printed Hanja');
  assert.ok(search(characters,topic).includes(slug),characters+' did not find '+slug);
 }
 assert.deepEqual(search('문창귀인','markers'),['munchang']);
 assert.deepEqual(search('관귀학관','markers'),['gwan-gwi-hakgwan']);
 assert.deepEqual(search('천복귀인','timing'),['cheonbok']);
});

test('The Day Pillar directory and worked chapter sit in distinct search subjects',()=>{
 assert.deepEqual(search('ilju','foundations'),['day-pillar-directory']);
 assert.deepEqual(search('ilju','studies'),['day-pillar-studies']);
 assert.ok(search('gap in','studies').includes('day-pillar-studies'));
 assert.deepEqual(search('甲寅','studies'),['day-pillar-studies']);
 assert.deepEqual(search('ilju','timing'),[]);
});
