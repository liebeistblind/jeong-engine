import test from 'node:test';import assert from 'node:assert/strict';
import {chart} from './index.mjs';
import {natalVaultContactContrast as contrast} from './natal-vault-contact-contrast.mjs';
const pos=['year','month','day','hour'],phases=['Wood','Fire','Earth','Metal','Water'],stemPhase={Gap:0,Eul:0,Byeong:1,Jeong:1,Mu:2,Gi:2,Gyeong:3,Sin:3,Im:4,Gye:4};
const hidden={Ja:['Im',null,'Gye'],Chuk:['Gye','Sin','Gi'],In:['Mu','Byeong','Gap'],Myo:['Gap',null,'Eul'],Jin:['Eul','Gye','Mu'],Sa:['Mu','Gyeong','Byeong'],O:['Byeong','Gi','Jeong'],Mi:['Jeong','Eul','Gi'],Sin:['Mu','Im','Gyeong'],Yu:['Gyeong',null,'Sin'],Sul:['Sin','Jeong','Mu'],Hae:['Mu','Gap','Im']};
const weight=[1,2,3],mod=x=>(x%5+5)%5;
function structural(p,omit){
 const day=stemPhase[p.day.stem],sgn=s=>[1,-1,-1,-1,1][mod(stemPhase[s]-day)];
 const branches=pos.map(k=>{const hs=hidden[p[k].branch].map((s,i)=>s?{s,w:weight[i]}:null).filter(Boolean),n=hs.reduce((a,x)=>a+x.w,0);return k===omit?0:hs.reduce((a,x)=>a+60*x.w/n*sgn(x.s),0);});
 const active=pos.filter(k=>k!==omit).flatMap(k=>hidden[p[k].branch].filter(Boolean));
 const stems=pos.filter(k=>k!=='day').map(k=>{const s=p[k].stem,exact=active.includes(s),same=active.some(h=>stemPhase[h]===stemPhase[s]),tier=exact?'exact-root':same?'same-phase-root':'no-matched-root';return {tier,n:sgn(s)*(exact?30:same?20:5)};});
 const total=branches.reduce((a,b)=>a+b,0)+stems.reduce((a,b)=>a+b.n,0);
 return {branches,stems,total};
}
test('stored visibility remains actual, while single contacted branch omission is a separate paired model',()=>{
 let targets=0,modeled=0,up=0,down=0,same=0,visible=0,notVisible=0,partial=0,exactLoss=0,exactRetained=0,example=null;
 for(let y=1980;y<2025;y+=4)for(let m=1;m<=12;m++)for(const t of ['02:10','10:10','18:10']){
  const p=chart({birthDate:y+'-'+String(m).padStart(2,'0')+'-18',birthTime:t,zone:'Asia/Seoul'}).pillars;
  const before=structural(p,null),result=contrast(p);for(const c of result.candidates){targets++;const stored=c.stored[0],v=c.visibility[0];
   assert.equal(v.hiddenId,stored.id);assert.deepEqual(v.visibleExact,pos.filter(k=>p[k].stem===stored.stem).map(k=>k+'/stem'));assert.deepEqual(v.visibleSamePhase,pos.filter(k=>p[k].stem!==stored.stem&&stemPhase[p[k].stem]===stemPhase[stored.stem]).map(k=>k+'/stem'));assert.equal(v.newExposure,'not-inferred');if(v.visibleExact.length)visible++;else notVisible++;
   for(const r of c.rootAlternatives){const original=c.rootDependence.find(x=>x.stem===r.stem);if(original.exactAtTarget.length&&!original.exactOutsideTarget.length){assert.equal(r.exact,'no-retained-exact-under-hypothesis');exactLoss++;}if(original.exactAtTarget.length&&original.exactOutsideTarget.length){assert.equal(r.exact,'retained-exact');exactRetained++;}}
   if(!c.contacts.length){assert.equal(c.structural,null);assert.equal(c.structuralStatus,'no-checked-contact');continue;}
   const after=structural(p,c.position),r=c.structural;assert.ok(r);assert.equal(r.baseline.numerator,before.total);assert.equal(r.after.numerator,after.total);assert.equal(r.baseline.denominator,330);assert.equal(r.after.denominator,330);assert.equal(r.difference,after.total-before.total);assert.deepEqual(r.branchRows.map(x=>x.before),before.branches);assert.deepEqual(r.branchRows.map(x=>x.after),after.branches);assert.deepEqual(r.stemRows.map(x=>x.afterTier),after.stems.map(x=>x.tier));assert.equal(c.actualOpening,'not-established');assert.equal(c.actualRootDamage,'not-established');modeled++;
   if(r.difference>0)up++;else if(r.difference<0)down++;else same++;
   if(v.visibleExact.length&&r.difference<0)example??={birth:y+'-'+String(m).padStart(2,'0')+'-18',clock:t,branch:c.branch,position:c.position,visible:v.visibleExact,before:r.baseline.numerator,after:r.after.numerator};
  }
  const incomplete={...p};delete incomplete.hour;for(const c of contrast(incomplete).candidates)if(c.contacts.length){partial++;assert.equal(c.structural,null);assert.equal(c.structuralStatus,'withheld-incomplete-chart');}
 }
 assert.ok(targets&&modeled&&up&&down&&same&&visible&&notVisible&&partial&&exactLoss&&exactRetained&&example);console.log(JSON.stringify({targets,modeled,up,down,same,visible,notVisible,partial,exactLoss,exactRetained,example}));
});
