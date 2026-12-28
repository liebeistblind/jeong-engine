import test from 'node:test';import assert from 'node:assert/strict';
import {prepareNatalVoidRootContext as prepare} from './natal-haegong-root-context.mjs';
import {natalVoidClimateSensitivity as pair,pairedClimateStructuralEnvelope as envelope} from './natal-void-climate-sensitivity.mjs';
import {chart,natalClockCoverageFor} from './index.mjs';
const pos=['year','month','day','hour'],sig=p=>pos.map(k=>p[k].pillar).join('|');
const common={zone:'Asia/Seoul',birthTime:'',dayRule:'late-rat'};
test('same engine query returns climate and structure together without a second chart choice',()=>{
 let checks=0,matched=0;
 const options=[];for(const anchor of ['day','year'])for(const target of pos)for(const contact of ['any','harmony','clash','punishment','noble'])options.push({anchor,target,contact});
 for(const birth of [{...common,birthDate:'1994-03-18'},{...common,birthDate:'1994-04-05'},{...common,birthDate:'1988-07-01'},{...common,birthDate:'1994-03-18',birthTime:'10:10'}]){
  const engine=prepare(birth);const charts=birth.birthTime?[chart(birth).pillars]:natalClockCoverageFor(birth).charts, map=new Map(charts.map(p=>[sig(p),p]));
  const combos=options.map(x=>[x]);for(let i=0;i<options.length;i++)for(let j=i+1;j<options.length;j++)if((i+j)%9===0)combos.push([options[i],options[j]]);
  for(const q of combos){const r=engine.query(q);for(const x of r.rows){checks++;if(!x.joint){assert.equal(x.climate,null);continue;}matched++;assert.deepEqual(x.climate,pair(map.get(x.signature),x.hypotheticalOmittedPositions));assert.equal(x.structural.status,'counterfactual-only');}assert.deepEqual(r.pairedClimateStructuralEnvelope,envelope(r.rows));}
 }
 assert.ok(checks>4000&&matched);console.log(JSON.stringify({checks,matched}));
});
test('detached climate rows, counts and joint direction cells cannot poison a subsequent query',()=>{
 const p=prepare({...common,birthDate:'1994-03-18'}),q=[{anchor:'day',target:'hour',contact:'any'}],r=p.query(q),original=structuredClone(r);
 const row=r.rows.find(x=>x.joint);assert.ok(row);row.climate.baseline.T=999;row.climate.rows[0].after.T=999;row.structural.after.numerator=999;r.pairedClimateStructuralEnvelope.jointDirections[0].signatures.push('fake');
 assert.deepEqual(p.query(q),original);
 const unavailable=prepare({...common,birthDate:'1994-04-05',birthTime:'09:31'});assert.equal(unavailable.status,'withheld');
});
