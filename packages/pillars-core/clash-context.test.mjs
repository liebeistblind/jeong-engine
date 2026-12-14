import test from 'node:test';
import assert from 'node:assert/strict';
import {chart} from './index.mjs';
import {studyClashContext} from './clash-context.mjs';
const base={birthDate:'1994-03-24',zone:'Asia/Seoul'};
const at=birthTime=>studyClashContext(chart({...base,birthTime}).pillars,'month','day');

test('The same focus pair can yield a mixed or repeated study result without deleting its counterevidence',()=>{
 const a=at('12:10'),b=at('18:10');
 assert.deepEqual(a.evidence.fixedClash,b.evidence.fixedClash);
 assert.equal(a.status,'mixed');
 assert.equal(b.status,'repeated');
 assert.deepEqual(a.evidence.coexistingConnections[0].positions,['year','month']);
 assert.deepEqual(a.evidence.coexistingConnections,b.evidence.coexistingConnections);
 assert.deepEqual(b.evidence.samePatternRepeats[0].positions,['month','hour']);
 assert.notEqual(a.question,b.question);
 assert.ok(!Object.hasOwn(b,'score'));
});

test('Unknown time withholds conditional readings without deleting the known clash',()=>{
 const r=at('');
 assert.equal(r.status,'withheld');
 assert.equal(r.reason,'unknown-position-can-change-context');
 assert.equal(r.question,null);
 assert.equal(r.evidence.fixedClash[0].ruleId,'six-clash');
 assert.deepEqual(r.evidence.unknownPositions,['hour']);
 assert.equal(studyClashContext(null,'month','day').status,'withheld');
});

test('Missing focus branch, absent clash and reversed focus arguments remain distinct',()=>{
 const p=chart({...base,birthTime:''}).pillars;
 assert.equal(studyClashContext(p,'month','hour').reason,'focus-position-unknown');
 assert.equal(studyClashContext(p,'year','month').status,'not-applicable');
 assert.deepEqual(studyClashContext(p,'day','month'),studyClashContext(p,'month','day'));
});

test('The evidence includes seasonal meetings but excludes hidden matches and symbolic markers',()=>{
 const pillars={year:{branch:'Sin'},month:{branch:'Myo'},day:{branch:'Yu'},hour:{branch:'Sul'}};
 const r=studyClashContext(pillars,'month','day');
 assert.ok(r.evidence.coexistingConnections.some(x=>x.ruleId==='seasonal-meeting'));
 assert.ok(!Object.values(r.evidence).flat().some(x=>['hidden-combination','gwimun','wonjin'].includes(x.ruleId)));
});

test('Repeated clashes and a connecting rule may act on the same endpoint; no evidence cancels automatically',()=>{
 const a=at('18:10');
 assert.equal(a.profile,'jeong-clash-context-study@3');
 const [month,day]=a.evidence.byEndpoint;
 assert.equal(month.position,'month');
 assert.equal(month.status,'repeat-and-connection');
 assert.deepEqual(month.repeats[0].positions,['month','hour']);
 assert.deepEqual(month.connections[0].positions,['year','month']);
 assert.equal(day.position,'day');
 assert.equal(day.status,'no-neighboring-evidence');
 assert.equal(a.evidence.monthContext.participates,true);
 assert.equal(a.evidence.monthContext.strengthModel,'not-modeled');
});

test('Month placement is independent of pair distance and does not turn an unknown hour into a verdict',()=>{
 const pillars={year:{branch:'Myo'},month:{branch:'In'},day:{branch:'Yu'},hour:null};
 const r=studyClashContext(pillars,'year','day');
 assert.equal(r.status,'withheld');
 assert.deepEqual(r.evidence.monthContext,{branch:'In',participates:false,strengthModel:'not-modeled'});
 assert.equal(r.evidence.fixedClash[0].adjacent,false);
 assert.equal(r.evidence.byEndpoint.length,2);
 assert.equal(r.question,null);
});

test('Independent chart keeps the same focus and conjunction, but puts the repeat on the opposite endpoint',()=>{
 const together=at('18:10');
 const p=chart({birthDate:'1994-03-12',birthTime:'06:10',zone:'Asia/Seoul'}).pillars;
 const separate=studyClashContext(p,'month','day');
 assert.deepEqual(separate.evidence.fixedClash,together.evidence.fixedClash);
 assert.deepEqual(separate.evidence.coexistingConnections,together.evidence.coexistingConnections);
 assert.equal(together.reason,'repeat-and-connection-share-an-endpoint');
 assert.equal(separate.reason,'repeat-and-connection-sit-on-separate-endpoints');
 assert.deepEqual(separate.evidence.byEndpoint.map(x=>x.status),['connection-only','repeat-only']);
 assert.notEqual(separate.question,together.question);
});

test('A repeat without an eligible connecting rule is not described as cooperation somewhere else',()=>{
 const p=chart({birthDate:'1992-03-10',birthTime:'06:10',zone:'Asia/Seoul'}).pillars;
 const r=studyClashContext(p,'month','day');
 assert.equal(r.reason,'same-branch-pair-repeats-without-a-detected-connection');
 assert.equal(r.evidence.coexistingConnections.length,0);
});


test('A harmony outside both selected positions remains visible without becoming local support',()=>{
 const c=chart({birthDate:'1994-02-15',birthTime:'06:10',zone:'Asia/Seoul'});
 const r=studyClashContext(c.pillars,'month','day');
 assert.equal(r.status,'localized');
 assert.deepEqual(r.evidence.coexistingConnections,[]);
 const separate=r.evidence.outsideFocus.find(x=>x.ruleId==='six-harmony');
 assert.deepEqual(separate.positions,['year','hour']);
 assert.deepEqual(separate.signs,['Sul','Myo']);
 assert.equal(separate.adjacent,false);
 assert.ok(r.evidence.byEndpoint.every(row=>!row.connections.length));
});

test('Selecting adjacent or non-adjacent positions for the same two signs changes placement, not the relation',()=>{
 const p=chart({...base,birthTime:'18:10'}).pillars;
 const one=studyClashContext(p,'month','day').evidence.fixedClash[0];
 const two=studyClashContext(p,'month','hour').evidence.fixedClash[0];
 assert.deepEqual(one.signs,two.signs);
 assert.equal(one.ruleId,two.ruleId);
 assert.equal(one.adjacent,true);
 assert.equal(two.adjacent,false);
});
