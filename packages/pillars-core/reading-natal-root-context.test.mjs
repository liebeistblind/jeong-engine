import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeTimingLayers} from './timing-analysis.mjs';
import {natalRoleRootRoster,readingNatalRootContext} from './reading-natal-root-context.mjs';
import {integratedQuestionReading,compareIntegratedQuestionReadings} from './integrated-reading.mjs';

const hidden={hiddenStems:{profile:'kr-seasonal-roster@1',branches:{year:'Myo',month:'Sa',day:'Sin',hour:null},
 byPillar:{year:[{stem:'Eul',role:'principal'}],month:[{stem:'Gyeong',role:'intermediate'},{stem:'Byeong',role:'principal'}],
  day:[{stem:'Gyeong',role:'principal'}],hour:null}}};
const evidence=rule=>({positions:{month:{branch:{natal:'Sa',observed:'Hae',matches:[...(rule?[{id:'six-clash',label:'Six Clash',category:'structural-relation'}]:[]),
 {id:'hidden-combination',label:'Hidden Combination',category:'symbolic-marker'}]}}}});
test('an exact month root is not the main hidden stem, and an unchecked hour stays unknown',()=>{
 const roster=natalRoleRootRoster(hidden);
 const root=readingNatalRootContext(roster,'Gyeong',evidence(true));
 assert.equal(root.month,'month-nonprincipal');
 assert.deepEqual(root.unresolved,['hour']);
 assert.deepEqual(root.sources.map(x=>[x.position,x.roles,x.rules?.map(r=>[r.id,r.lane])??null]),[
  ['month',['intermediate'],[['six-clash','adjustment']]],['day',['principal'],null],
 ]);
 assert.equal(readingNatalRootContext(roster,'Byeong').month,'month-principal');
 assert.equal(readingNatalRootContext(roster,'Sin').status,'root-unconfirmed');
 const full=structuredClone(hidden);full.hiddenStems.branches.hour='Ja';full.hiddenStems.byPillar.hour=[{stem:'Gye',role:'principal'}];
 assert.equal(readingNatalRootContext(natalRoleRootRoster(full),'Sin').status,'no-exact-root-in-checked-chart');
});

test('a retained work role may hit a different rule on the exact natal root without becoming a different role',()=>{
 const shown={...hidden,tenGods:{anchor:{stem:'Gap'},byPillar:{}}};
 const lens={id:'career-transition',byLevel:[{level:'wolun',pillar:'Gyeong Hae',dayStem:'Gap',checkedSlots:['visible','principal'],
  leads:[],checks:[{slot:'visible',factor:'new-requirements',roleId:'seven-killings',stem:'Gyeong'}]}]};
 const a=integratedQuestionReading(shown,lens,null,{wolun:evidence(true)});
 const b=integratedQuestionReading(shown,lens,null,{wolun:evidence(false)});
 assert.equal(a.factors.find(x=>x.id==='new-requirements').background[0].natalConnection,'hidden-natal-root');
 const d=compareIntegratedQuestionReadings(a,b).factors.find(x=>x.id==='new-requirements').background;
 assert.equal(d.status,'retained-source');
 assert.deepEqual(d.rootChanges.map(x=>[x.position,x.state]),[['month','rules-changed'],['day','withheld']]);
});

test('changing only a fictional birth hour changes where Gyeong is rooted in the later career reading',()=>{
 const zone='Asia/Seoul',b={birthDate:'1994-03-09',zone};
 const at={date:'2025-04-05',time:'12:00',zone};
 const read=birthTime=>analyzeTimingLayers({...b,birthTime},at,{direction:'reverse'}).careerReading
  .factors.find(x=>x.id==='new-requirements').background.find(x=>x.level==='wolun'&&x.slot==='visible');
 const normal=read('10:10'),other=read('03:10'),untimed=read('');
 assert.equal(normal.stem,'Gyeong');
 assert.equal(normal.rootContext.sources.some(x=>x.position==='hour'&&x.branch==='Sa'&&x.roles.includes('intermediate')),true);
 assert.equal(other.rootContext.sources.some(x=>x.position==='hour'),false);
 assert.ok(untimed.rootContext.unresolved.includes('hour'));
});
