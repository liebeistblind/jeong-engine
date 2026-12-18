import assert from 'node:assert/strict';
import test from 'node:test';
import {RELATIONSHIP_SCALE_LOCALES,relationshipScaleCopy,relationshipScaleLocale,relationshipScaleDuration} from './relationship-scale-copy.mjs';

test('relationship source breakdown has three complete locales and never selects an unsupported language',()=>{
 assert.deepEqual(RELATIONSHIP_SCALE_LOCALES,['en','ko','ja']);
 for(const locale of RELATIONSHIP_SCALE_LOCALES){
  assert.deepEqual(Object.keys(relationshipScaleCopy[locale]),['language','scope','practice','shared','disjoint']);
  assert.ok(Object.values(relationshipScaleCopy[locale]).every(text=>text.trim()));
  assert.notEqual(relationshipScaleCopy[locale].shared,relationshipScaleCopy[locale].disjoint);
 }
 for(const locale of ['',null,'zh','zh-Hans','ru',undefined]) assert.equal(relationshipScaleLocale(locale),'en');
});

test('displayed duration uses proper units without changing or inflating the underlying interval',()=>{
 assert.match(relationshipScaleDuration(2609349478,'en'),/30 days?/);
 assert.match(relationshipScaleDuration(2609349478,'ko'),/30일/);
 assert.match(relationshipScaleDuration(2609349478,'ja'),/30 日|30日/);
 assert.match(relationshipScaleDuration(731,'en'),/0\.731 sec/);
});

test('relationship durations keep exact second remainders instead of displaying a true sub-minute match as zero',()=>{
 assert.equal(relationshipScaleDuration(49630,'en'),'49.63 sec');
 assert.equal(relationshipScaleDuration(10370,'en'),'10.37 sec');
 for(const locale of ['en','ko','ja']){
  const short=relationshipScaleDuration(49630,locale);
  const long=relationshipScaleDuration(109630,locale);
  assert.ok(long.endsWith(short),locale);
  assert.ok(relationshipScaleDuration(2609349478,locale).endsWith(relationshipScaleDuration(9478,locale)),locale);
 }
});
