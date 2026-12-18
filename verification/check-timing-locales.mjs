import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { glossary, languages } from '../docs/timing-locale-catalog.mjs';

import { relationshipOneDecadeSolarCopy, relationshipStaggeredDecadeSolarCopy } from '../packages/pillars-core/relationship-one-decade-solar-copy.mjs';
import { relationshipScaleCopy } from '../packages/pillars-core/relationship-scale-copy.mjs';
import { pairedDateWindowShareCopy } from '../packages/pillars-core/date-paired-window-share-copy.mjs';
import { dateWindowShareCopy } from '../packages/pillars-core/date-window-share-copy.mjs';
import { namingPhoneticHelpCopy } from '../packages/pillars-core/naming-phonetic-help-copy.mjs';
import { regionalBirthClockCopy, namingKoreanManseCopy } from '../packages/pillars-core/korean-manse-reference.mjs';
import { namingPartialWitnessCopy } from '../packages/pillars-core/naming-partial-witness-copy.mjs';
import { namingJointWitnessCopy } from '../packages/pillars-core/naming-joint-witness-copy.mjs';
import { longConditionalSolarCopy } from '../packages/pillars-core/long-conditional-solar-copy.mjs';

assert.deepEqual(languages, ['en', 'ko', 'ja']);
const html = await readFile(new URL('../docs/timing.html', import.meta.url), 'utf8');
const choices = html.match(/<select id="timing-locale">([\s\S]*?)<\/select>/u)?.[1] ?? '';
assert.deepEqual([...choices.matchAll(/<option value="([^"]+)"/gu)].map(match => match[1]), languages);
const required = ['Timing interpretation.', 'Birth chart for timing', 'Calculate timing chart', 'Compare four timing layers', 'Compare timing layers', 'The four pillars', 'Ten Gods', 'Daeun decade sequence', 'Seun annual overlay', 'Wolun solar-month overlay', 'Ilun daily overlay'];
for (const key of required) assert.ok(Object.hasOwn(glossary, key), 'Missing core text: ' + key);
for (const instruction of [
  'Start with the ten-year flow, then zoom in to the yearly theme, monthly pattern, and daily reading. Choose a direction to see the modeled active decade, then choose a reference number only if you want an additional comparison. The year, month, and day all use the same selected time.',
  'This changes the observation clock, not the birth chart.',
]) {
  assert.ok(html.includes(instruction), 'Missing Timing instruction: ' + instruction);
  assert.ok(Object.hasOwn(glossary, instruction), 'Missing translated Timing instruction: ' + instruction);
}
const params = text => [...text.matchAll(/\{\w+\}/gu)].map(match => match[0]).sort();
for (const [english, entry] of Object.entries(glossary)) {
  assert.deepEqual(Object.keys(entry).sort(), ['ja', 'ko'], english);
  for (const [locale, value] of Object.entries(entry)) {
    assert.ok(typeof value === 'string' && value.trim(), english + ': ' + locale);
    assert.deepEqual(params(english), params(value), english + ': ' + locale);
  }
}
console.log('Timing locale check passed for ' + Object.keys(glossary).length + ' phrases.');
const guide = await readFile(new URL('../docs/ilun.html', import.meta.url), 'utf8');
for (const id of ['conditional-ilun-agreement', 'overlap-with-role-factors', 'four-periods-together', 'conditional-long-solar']) {
  const marker = '<section class="split" id="' + id + '">';
  assert.ok(guide.includes(marker), 'Missing worked example: ' + id);
  const block = guide.split(marker)[1].split('</section>')[0];
  assert.deepEqual([...block.matchAll(/<template data-guide-copy="([^"]+)"/gu)].map(match => match[1]), ['ko', 'ja'], id);
}

// Cover each independently rendered breakdown as well as the Timing glossary.
for (const [surface, catalog] of [
  ['Relationship overlap', relationshipScaleCopy],
  ['Relationship long one-decade overlap', relationshipOneDecadeSolarCopy],
  ['Relationship staggered-decade overlap', relationshipStaggeredDecadeSolarCopy],
  ['Date Selection window share', dateWindowShareCopy],
  ['Conditional Date window share', pairedDateWindowShareCopy],
  ['Naming pronunciation', namingPartialWitnessCopy],
  ['Naming whole-chart witness', namingJointWitnessCopy],
  ['Korean birth clock defaults', regionalBirthClockCopy],
  ['Naming Korean birth clock evidence', namingKoreanManseCopy],
  ['Naming phonetics input instructions', namingPhoneticHelpCopy],
]) {
  assert.deepEqual(Object.keys(catalog), languages, surface);
  const keys = Object.keys(catalog.en).sort();
  assert.ok(keys.length, surface);
  for (const [locale, copy] of Object.entries(catalog)) {
    assert.deepEqual(Object.keys(copy).sort(), keys, surface + ': ' + locale);
    for (const key of keys) {
      const context = surface + ': ' + locale + ': ' + key;
      assert.ok(typeof copy[key] === 'string' && copy[key].trim(), context);
      assert.deepEqual(params(copy[key]), params(catalog.en[key]), context);
    }
  }
}
const guideChoices = guide.match(/<select id="timing-guide-locale">([\s\S]*?)<\/select>/u)?.[1] ?? '';
assert.deepEqual([...guideChoices.matchAll(/<option\b[^>]*\bvalue="([^"]+)"/gu)].map(match => match[1]), languages);
console.log('Timing Guide, Relationship, Date Selection and Naming locale checks passed.');

// Independently rendered long comparison headings, labels and factor names.
assert.deepEqual(Object.keys(longConditionalSolarCopy), languages);
const longText=Object.keys(longConditionalSolarCopy.en).sort();
const factorNames=Object.keys(longConditionalSolarCopy.en.names).sort();
assert.ok(factorNames.length>0 && longText.length>0, 'Missing scoped Timing copy');
for (const [locale, entry] of Object.entries(longConditionalSolarCopy)) {
  assert.deepEqual(Object.keys(entry).sort(), longText, locale);
  assert.deepEqual(Object.keys(entry.names).sort(), factorNames, locale);
  for (const label of longText.filter(key=>key!=='names')) assert.ok(entry[label].trim(), locale+': '+label);
  for (const label of factorNames) assert.ok(entry.names[label].trim(), locale+': '+label);
}
console.log("Long Timing scope copy includes English, Korean and Japanese.");
