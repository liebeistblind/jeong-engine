import assert from 'node:assert/strict';
import test from 'node:test';
import {SITE_LANGUAGES,normalizeSiteLocale,createSiteTextTranslator} from './site-locale-core.mjs';

test('English is the default and only the supported two translations can be chosen',()=>{
 assert.deepEqual(SITE_LANGUAGES,['en','ko','ja']);
 for(const unsupported of [undefined,null,'','zh','en-US'])assert.equal(normalizeSiteLocale(unsupported),'en');
 const {translate}=createSiteTextTranslator([{both:{'Birth time':['출생 시각','出生時刻']}}]);
 const original='  Birth \n time  ';
 assert.equal(translate(original,'en'),original);
 assert.equal(translate(original,'ko'),'  출생 시각  ');
 assert.equal(translate(original,'ja'),'  出生時刻  ');
 assert.equal(translate('not in the catalog','ko'),'not in the catalog');
});

test('route-specific text takes precedence, without inheriting object prototype keys or incomplete language rows',()=>{
 const catalog=createSiteTextTranslator([
  {both:{Calculator:['만세력','万年暦'],Untouched:['미번역',null]}},
  {both:{Calculator:['사주 만세력','四柱の万年暦']}},
 ],{Calculator:{ko:'계산기',ja:'計算機'}});
 assert.equal(catalog.translate('Calculator','ko'),'사주 만세력');
 assert.equal(catalog.translate('Untouched','ko'),'Untouched');
 assert.equal(catalog.translate('constructor','ko'),'constructor');
 assert.equal(catalog.hasExact('Calculator'),true);
});

test('typed text is not rebuilt or re-translated inside a phrase placeholder',()=>{
 const raw='<input value=secret> June 1';
 const catalog=createSiteTextTranslator([{
  both:{June:['6월','6月']},
  patterns:[
   {source:'Saved {0} at {1}.',ko:'{1}에 {0} 저장됨.',ja:'{1}に{0}を保存しました。'},
   {source:'Printed {0} and {0}.',ko:'{0} 표시',ja:'{0}を表示'},
   {source:'Dropped {0}!',ko:'표시',ja:'表示'},
  ],
 }]);
 assert.equal(catalog.translate('Saved '+raw+' at 09:30.','ko'),'09:30에 '+raw+' 저장됨.');
 assert.equal(catalog.translate('Printed A and B.','ja'),'Printed A and B.');
 assert.equal(catalog.translate('Printed A and A.','ja'),'Aを表示');
 assert.equal(catalog.translate('Dropped x!','ko'),'Dropped x!');
 assert.equal(catalog.patterns,2);
});
test('only opt-in derived captures use exact bilingual components',()=>{
 const phrase={source:'Evidence for {0}: {1}.',ko:'{0}의 근거: {1}.',ja:'{0}の根拠: {1}。',translateCaptures:['1']};
 const catalog=createSiteTextTranslator([{both:{Support:['지원','支援'],Limits:['한계','制限'],Name:['이름','名前']},patterns:[phrase]}]);
 assert.equal(catalog.translate('Evidence for Name: Support / Limits.','ko'),'Name의 근거: 지원 / 한계.');
 assert.equal(catalog.translate('Evidence for Name: Support / Z.','ja'),'Nameの根拠: 支援 / Z。');
 assert.equal(catalog.translate('Evidence for Name: <script>.','ko'),'Name의 근거: <script>.');
});


test('reviewed leading captures need anchored literal text or an exact typed calendar shape',()=>{
 const pattern=[
  {source:'{0} dates checked; {1} withheld.',ko:'확인 {0}일, 보류 {1}일.',ja:'確認{0}日、保留{1}日。',anchored:true},
  {source:'{0} Aug {1}',ko:'{1}년 8월 {0}일',ja:'{1}年8月{0}日',anchored:true,captureTypes:{'0':'day','1':'year'}},
  {source:'{0} x {1}',ko:'{0}의 {1}',ja:'{0}の{1}',anchored:true},
  {source:'{0} {1} {2}',ko:'{0} {1} {2}',ja:'{0} {1} {2}',anchored:true},
 ];
 const catalog=createSiteTextTranslator([{patterns:pattern}]);
 assert.equal(catalog.patterns,2);
 assert.equal(catalog.translate('8 dates checked; 2 withheld.','ko'),'확인 8일, 보류 2일.');
 assert.equal(catalog.translate('10 Aug 1961','ja'),'1961年8月10日');
 assert.equal(catalog.translate('32 Aug 1961','ja'),'32 Aug 1961');
 assert.equal(catalog.translate('10 Aug unknown','ja'),'10 Aug unknown');
 assert.equal(catalog.translate('foo x 123','ja'),'foo x 123');
});
