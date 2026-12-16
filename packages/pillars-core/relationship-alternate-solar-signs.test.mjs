import test from 'node:test';
import assert from 'node:assert/strict';
import {compareRelationshipTimingObservations as compare} from './relationship-analysis.mjs';
const zone='Asia/Seoul',a={birthDate:'1994-03-18',birthTime:'10:10',zone},b={birthDate:'1994-03-24',birthTime:'10:10',zone};
const at=date=>({date,time:'12:00',zone}),run=(first,second,A=a,B=b,ap='hour',bp='day')=>compare(A,B,{
 axis:'branch',aPosition:ap,bPosition:bp,ruleId:'half-combination',contextLens:'partners',first:at(first),second:at(second),
}).solarIntervals;
const row=(v,ap='hour',bp='day')=>v.context.blocks.flatMap(x=>x.rows)
 .find(x=>x.rule.id==='half-combination'&&x.aPosition===ap&&x.bPosition===bp);

test('another sign may satisfy the checked rule without becoming an exact repeat',()=>{
 const v=run('2023-01-15','2023-05-15'),r=row(v);
 assert.deepEqual([r.left,r.right],['Sa','Yu']);
 assert.deepEqual(r.alternate.a.spans,[]);
 assert.deepEqual(r.alternate.b,{elapsedWithoutExact:1726948326,elapsedWithExact:0,spans:[{
  startUtc:'2023-01-15T03:00:00.000Z',endExclusiveUtc:'2023-02-04T02:42:28.326Z',elapsedMs:1726948326,withExact:false,
  evidence:[{level:'wolun',sign:'Chuk'}],
 }]});
 assert.deepEqual(r.union,{aOnly:0,bOnly:808888425,both:0,neither:9559111575});
 assert.equal(Object.values(r.union).reduce((s,n)=>s+n,0),v.checkedMs);
});

test('swap and partition preserve the alternate-sign duration without summing it into the exact pair',()=>{
 const full=row(run('2023-01-15','2023-05-15'));
 const parts=[row(run('2023-01-15','2023-01-23')),row(run('2023-01-23','2023-05-15'))];
 assert.equal(parts.reduce((s,x)=>s+x.alternate.b.elapsedWithoutExact,0),full.alternate.b.elapsedWithoutExact);
 assert.equal(parts.reduce((s,x)=>s+x.union.bOnly,0),full.union.bOnly);
 const swapped=row(run('2023-01-15','2023-05-15',b,a,'day','hour'),'day','hour');
 assert.deepEqual(swapped.alternate.a,full.alternate.b);
 assert.equal(swapped.union.aOnly,full.union.bOnly);
});

test('a different annual sign and an exact monthly sign can coexist without extending either exact duration',()=>{
 const v=run('2021-05-01','2021-05-20'),r=row(v);
 assert.deepEqual(r.alternate.b.spans.map(s=>[s.withExact,s.evidence[0].level,s.evidence[0].sign]),[
  [false,'seun','Chuk'],[true,'seun','Chuk'],
 ]);
 assert.equal(r.alternate.b.elapsedWithExact,1282384944);
 assert.equal(r.union.bOnly,r.alternate.b.elapsedWithExact);
 assert.equal(r.union.neither,r.alternate.b.elapsedWithoutExact);
 assert.equal(r.union.bOnly+r.union.neither,19*86400000);
});
