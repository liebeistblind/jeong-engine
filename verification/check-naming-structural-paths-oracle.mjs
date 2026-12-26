import assert from 'node:assert/strict';
import {namingNatalContext,namingStructuralPathAt} from '../packages/pillars-core/naming-natal-context.mjs';
import {reviewNamingParts} from '../packages/pillars-core/naming-review.mjs';
import {namePhaseEvidence} from '../packages/pillars-core/naming-structural-paths.mjs';
const stems=['Gap','Eul','Byeong','Jeong','Mu','Gi','Gyeong','Sin','Im','Gye'],phase=['Wood','Fire','Earth','Metal','Water'];
const ids=['eating-god-controls-seven-killings','hurting-officer-controls-seven-killings','hurting-officer-resource','direct-officer-resource','seven-killings-resource','eating-god-generates-wealth','hurting-officer-generates-wealth','wealth-generates-authority'];
const specs=[[[2],[6],[8,9]],[[3],[6],[8,9]],[[8,9],[3],[4,5]],[[7],[8,9],[]],[[6],[8,9],[]],[[2],[4,5],[]],[[3],[4,5],[]],[[4,5],[6,7],[]]];
const role=(d,s)=>2*((Math.floor(stems.indexOf(s)/2)-Math.floor(stems.indexOf(d)/2)+5)%5)+(stems.indexOf(s)%2!==stems.indexOf(d)%2?1:0);
const sound={k:[0],t:[1],b:[2],s:[3],h:[4],'tʃ':[1,3],'dʒ':[1,3],'':[],null:[]};
function assignments(raw){let rows=[[]];for(const token of raw){const phases=sound[token];rows=rows.flatMap(row=>(phases.length?phases:[null]).map(p=>[...row,p]));}return rows;}
function state(raw,phases){const fixed=raw.flatMap(x=>sound[x].length===1?sound[x]:[]),a=assignments(raw),fits=row=>phases.every(p=>row.includes(p));return fits(fixed)?'declared':a.every(fits)?'all-explicit-hypotheses':a.some(fits)?'some-explicit-hypotheses':raw.includes(null)?'unconfirmed':'checked-absent';}
let phaseSequences=0,pathChecks=0,chartChecks=0,nameChecks=0,mechanismChecks=0,meaningChecks=0,withheld=0;
const tokens=['k','t','b','s','h','tʃ','dʒ','',null];
for(const a of tokens)for(const b of tokens)for(const c of tokens){const raw=[a,b,c],r=reviewNamingParts([{kind:'given',onsets:raw}]),m=namePhaseEvidence(r,'sound');const expected=[...new Set(assignments(raw).map(row=>row.reduce((acc,p)=>p===null?acc:acc|1<<p,0)))].sort((x,y)=>x-y);assert.deepEqual(m.masks,expected);phaseSequences++;}
const examples=[['b','tʃ','h'],['tʃ'],['dʒ','tʃ'],['k',null,'b'],['s','','h'],['h','t','b'],['k','s','t'],['k','b','s'],['dʒ',null,null],['k','k','k'],['t','s'],['s','tʃ'],['b','h'],['k','dʒ'],['b','t','s'],['h','tʃ','k'],['',null,'s'],['k','t','h'],['tʃ','b'],['dʒ','s']];
for(const [date,rule] of [['1994-03-18','late-rat'],['1994-03-18','midnight'],['2000-08-11','midnight'],['1988-07-01','midnight'],['1990-02-04','late-rat'],['1989-11-03','midnight'],['2004-12-11','late-rat'],['1992-10-10','midnight'],['1980-02-04','late-rat'],['1997-07-07','midnight'],['1993-03-31','midnight'],['2003-06-04','late-rat']]){
 const n=namingNatalContext({birthDate:date,birthTime:'',zone:'Asia/Seoul',dayRule:rule});
 for(const [index,actual] of [[null,n.groundingBasis.confirmed],...(n.groundingBasis.candidates??[]).map((c,i)=>[i,c.physical])]){
  const anchor=actual.witnesses['day/stem']?.stem;
  if(!anchor){assert.equal(namingStructuralPathAt(n.structuralBasis,reviewNamingParts([{kind:'given',onsets:['b']}]),index).status,'withheld');withheld++;continue;}
  chartChecks++;const raw=Object.entries(actual.witnesses).filter(([id,w])=>id!=='day/stem'&&w.stem).map(([id,w])=>({id,stem:w.stem,phase:Math.floor(stems.indexOf(w.stem)/2),role:role(anchor,w.stem)}));
  const expected=specs.map(([f,t,c])=>({paths:raw.filter(x=>f.includes(x.role)).flatMap(a=>raw.filter(x=>t.includes(x.role)).map(b=>[a.id,b.id,a.phase,b.phase])),counter:raw.filter(x=>c.includes(x.role)).map(x=>x.id).sort()}));
  for(const [i,rawName] of examples.entries()){
   const r=reviewNamingParts([{kind:'given',onsets:rawName,meaning:{label:'Synthetic',phase:phase[i%5]}}]);const v=namingStructuralPathAt(n.structuralBasis,r,index);assert.equal(v.status,'compared');assert.equal(v.dayStem,anchor);nameChecks++;
   for(const [j,m] of v.mechanisms.entries()){
    assert.equal(m.id,ids[j]);const e=expected[j];const order=x=>JSON.stringify(x);assert.deepEqual(m.paths.map(p=>[p.from,p.to,phase.indexOf(p.fromPhase),phase.indexOf(p.toPhase)]).sort((a,b)=>order(a).localeCompare(order(b))),e.paths.sort((a,b)=>order(a).localeCompare(order(b))));assert.deepEqual([...m.counterWitnesses].sort(),e.counter);mechanismChecks++;
    for(const p of m.paths){const a=phase.indexOf(p.fromPhase),b=phase.indexOf(p.toPhase);assert.deepEqual([p.fromReference,p.toReference,p.jointReference],[state(rawName,[a]),state(rawName,[b]),state(rawName,[a,b])]);pathChecks++;}
   }
   const meaning=namingStructuralPathAt(n.structuralBasis,r,index,'meaning');for(const m of meaning.mechanisms)for(const p of m.paths){assert.equal(p.jointReference,p.fromPhase===phase[i%5]&&p.toPhase===phase[i%5]?'declared':'checked-absent');meaningChecks++;}
  }
 }
}
console.log(JSON.stringify({phaseSequences,chartChecks,withheld,nameChecks,mechanismChecks,pathChecks,meaningChecks}));
