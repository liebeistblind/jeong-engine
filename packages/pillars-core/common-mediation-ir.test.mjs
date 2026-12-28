import test from 'node:test';import assert from 'node:assert/strict';
import {projectCommonMediation as project,validateCommonMediationClaim as validate} from './common-mediation-ir.mjs';
import {prepareTimingMediationDirection as timing} from './timing-mediation-direction.mjs';
import {prepareRelationshipMediationDirection as relationship} from './relationship-mediation-direction.mjs';
import {prepareNamingMediationDirection as naming} from './naming-mediation-direction.mjs';
const phases=['Wood','Fire','Earth','Metal','Water'],base=(from,axis)=>({from,to:phases[(phases.indexOf(from)+2)%5],axis,natalScope:'all',distinctNatalPillars:true}),birth={birthDate:'1994-03-18',birthTime:'',zone:'Asia/Seoul',dayRule:'late-rat'},counterpart={...birth,birthDate:'1998-03-18'},observation={date:'2025-07-06',time:'12:00',zone:'Asia/Seoul'},timingOptions={direction:'forward'},parts=[{kind:'given',label:'Private example label',onsets:['tʃ','m'],meaning:{label:'Private garden image',phase:'Wood'}},{kind:'family',onsets:['k'],meaning:{label:'Private water image',phase:'Water'}}];
const join=ss=>ss.includes('excluded')?'excluded':ss.every(s=>s==='supported')?'supported':'unresolved',key=(s,p)=>JSON.stringify([s,p]);
const t=(from,axis,level='ilun',slot='visible')=>({...base(from,axis),level,slot}),n=(from,axis,channel='meaning',occurrence=0)=>({...base(from,axis),channel,occurrence}),r=(from,axis,recipient='A',position='year',slot='intermediate')=>({...base(from,axis),recipient,position,slot});
const cq=[
 {timingConditions:[t('Wood','moisture')],namingConditions:[n('Wood','moisture','sound')],relationshipConditions:[r('Wood','moisture')]},
 {timingConditions:[t('Wood','moisture')],namingConditions:[n('Metal','thermal','meaning',1)],relationshipConditions:[r('Wood','moisture')]},
 {timingConditions:[t('Wood','moisture')],namingConditions:[n('Water','structure')],relationshipConditions:[r('Wood','moisture')]},
 {timingConditions:[t('Wood','thermal','daeun')],namingConditions:[n('Wood','thermal','sound'),n('Metal','structure','sound')],relationshipConditions:[r('Wood','moisture','B','hour','visible')]},
 {timingConditions:[t('Earth','structure','seun','principal')],namingConditions:[n('Water','thermal'),n('Fire','structure','meaning',1)],relationshipConditions:[r('Fire','structure','B','month','principal')]},
 {timingConditions:[t('Wood','moisture'),t('Water','thermal','daeun')],namingConditions:[n('Water','moisture','sound')],relationshipConditions:[r('Wood','moisture'),r('Wood','moisture','B','hour','visible')]},
];
test('common actual timing/relationship and symbolic-name evidence retain one exact A/B chart pair and common weights; all claims scoped',()=>{
 let cells=0,witnesses=0,accepted=0,forgedRejected=0,excluded=0,unresolved=0,supported=0,optionClaims=0,cases=0;
 for(const [A,B] of [[birth,counterpart],[{...birth,birthTime:'10:10'},counterpart]]){
  const tm=timing(A,observation,timingOptions),nm=naming(A,parts),rm=relationship(A,B);
  for(const q of cq){
   const v=project({birth:A,counterpart:B,observation,timingOptions,parts,...q});assert.equal(v.status,'checked-common-mediation-projection');const tt=tm.query(q.timingConditions),nn=nm.query(q.namingConditions),rr=rm.query(q.relationshipConditions),ti=new Map(tt.rows.map(x=>[key(x.signature,x.profile),x])),ni=new Map(nn.rows.map(x=>[key(x.signature,x.profile),x]));
   assert.equal(v.cellCount,rr.cellCount);assert.equal(v.countsAreProbabilities,false);assert.equal(v.trainingUsed,false);const wire=JSON.stringify(v);for(const raw of [A.birthDate,B.birthDate,observation.date,'Asia/Seoul','Private example label','Private garden image','Private water image'])assert.ok(!wire.includes(raw));
   const byId=new Map(v.witnesses.map(w=>[w.id,w]));assert.equal(byId.size,v.witnesses.length);
   for(const [i,c] of v.cells.entries()){
    const a=rr.rows[i],at=ti.get(key(a.a,a.profile)),an=ni.get(key(a.a,a.profile));assert.ok(at&&an);assert.equal(c.status,join([at.status,a.status,an.status]));if(c.status==='excluded')excluded++;else if(c.status==='supported')supported++;else unresolved++;
    const claim={kind:'joint',cell:c.id,state:c.status,witnessIds:c.witnessIds,pairIds:[]};assert.equal(validate(v,claim).status,'accepted');accepted++;
    assert.equal(validate(v,{...claim,witnessIds:v.cells[(i+1)%v.cells.length].witnessIds}).status,'rejected');forgedRejected++;
    const dmap=Object.fromEntries(c.domains.map(d=>[d.domain,d]));assert.equal(dmap.timing.state,at.status);assert.equal(dmap.relationship.state,a.status);assert.equal(dmap.name.state,an.status);
    for(const d of c.domains){assert.equal(validate(v,{kind:'domain',cell:c.id,domain:d.domain,state:d.state,witnessIds:d.witnessIds,pairIds:[]}).status,'accepted');accepted++;}
    function check(w,actual,domain){assert.equal(w.domain,domain);assert.equal(w.state,actual.state);assert.deepEqual(w.pairs.map(p=>[p.from,p.to]),actual.bridge.pairs);assert.deepEqual(w.pairs.filter(p=>p.bridge!==null).map(p=>[p.from,p.bridge,p.to]),actual.bridge.triples);
     if(domain==='name'&&w.source)assert.equal(w.source.physical,false);if(domain==='relationship'&&w.source){assert.notEqual(w.source.owner,w.source.recipient);assert.ok(w.pairs.every(p=>p.from.startsWith(w.source.recipient+'/')&&p.to.startsWith(w.source.recipient+'/')));}
     const h={kind:'witness',cell:c.id,domain,state:w.state,witnessIds:[w.id],pairIds:w.pairs.map(p=>p.id)};assert.equal(validate(v,h).status,'accepted');accepted++;if(h.pairIds.length){assert.equal(validate(v,{...h,pairIds:h.pairIds.slice(1)}).status,'rejected');forgedRejected++;}witnesses++;
    }
    for(const [j,id] of dmap.timing.witnessIds.entries())check(byId.get(id),at.conditions[j],'timing');for(const [j,id] of dmap.relationship.witnessIds.entries())check(byId.get(id),a.conditions[j],'relationship');
    for(const [j,g] of c.nameGroups.entries()){const ag=an.groups[j];assert.equal(g.state,ag.state);for(const [k,o] of g.options.entries()){const x=ag.options[k];assert.deepEqual([o.phase,o.hypotheticalStem,o.state],[x.phase,x.hypotheticalStem,x.state]);for(const [z,id] of o.witnessIds.entries())check(byId.get(id),x.conditions[z],'name');const h={kind:'name-option',cell:c.id,domain:'name',option:o.id,state:o.state,witnessIds:o.witnessIds,pairIds:[]};assert.equal(validate(v,h).status,'accepted');optionClaims++;
     if(g.options.length>1){const other=g.options.find(z=>z.id!==o.id);assert.equal(validate(v,{...h,witnessIds:other.witnessIds}).status,'rejected');forgedRejected++;}}
     if(!g.options.length)for(const [z,id] of g.witnessIds.entries())check(byId.get(id),ag.missing[z],'name');
    }
    cells++;
   }
   const first=v.cells[0],original={kind:'joint',cell:first.id,state:first.status,witnessIds:[...first.witnessIds],pairIds:[]};const copied=structuredClone(v);assert.equal(validate(copied,original).status,'rejected');first.status='guaranteed';assert.equal(validate(v,original).status,'accepted');assert.equal(validate(v,{...original,state:'guaranteed'}).status,'rejected');assert.equal(validate(v,{...original,text:'guaranteed life outcome'}).status,'rejected');forgedRejected+=3;cases++;
  }
 }
 console.log({cases,cells,witnesses,accepted,forgedRejected,excluded,unresolved,supported,optionClaims});assert.ok(cells>1000&&witnesses>cells&&forgedRejected>1000&&excluded&&unresolved&&supported&&optionClaims);
});
