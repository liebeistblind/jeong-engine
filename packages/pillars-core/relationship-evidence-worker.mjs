// One local, isolated canonical reading per worker. No network or persistent
// storage: only the current two chart inputs and exact selected evidence.
import {prepareRelationshipEvidenceOverview} from './relationship-evidence-overview.mjs';
const LOCALES=['en','ko','ja'],plain=(x,ks)=>x&&Object.getPrototypeOf(x)===Object.prototype&&Object.keys(x).every(k=>ks.includes(k));
export function createRelationshipEvidenceWorkerHandler(send){
 let session=null,issued=new Map();
 return function receive(message){
  const id=message?.id,reply=(result)=>send({id,result});
  try{
   if(!Number.isSafeInteger(id)||id<1||!plain(message,['id','type','birthA','birthB','locale','conditionId','fieldId']))return reply({status:'withheld',reason:'invalid-worker-request'});
   const {type,locale='en'}=message;if(!LOCALES.includes(locale))return reply({status:'withheld',reason:'unsupported-locale'});
   if(type==='init'){
    if(!message.birthA||!message.birthB||session)return reply({status:'withheld',reason:'one-immutable-reading-per-worker'});
    session=prepareRelationshipEvidenceOverview(message.birthA,message.birthB);if(session.status!=='prepared-relationship-evidence-overview')return reply(session);return reply({status:'prepared-relationship-evidence-worker'});
   }
   if(session?.status!=='prepared-relationship-evidence-overview')return reply({status:'withheld',reason:'not-prepared'});
   if(type==='overview'){
    if(!issued.has(locale)){const v=session.issue({locale,maxConditions:2048});if(v.status!=='issued-relationship-evidence-overview')return reply(v);issued.set(locale,v);}
    return reply(issued.get(locale).overview());
   }
   if(type==='condition'){if(!issued.has(locale)||typeof message.conditionId!=='string')return reply({status:'withheld',reason:'known-issued-condition-required'});return reply(issued.get(locale).readCondition({conditionId:message.conditionId}));}
   if(type==='field'){if(!issued.has(locale)||typeof message.fieldId!=='string')return reply({status:'withheld',reason:'known-issued-field-required'});return reply(issued.get(locale).readField({fieldId:message.fieldId}));}
   return reply({status:'withheld',reason:'unknown-worker-request'});
  }catch{return reply({status:'withheld',reason:'relationship-evidence-worker-failed'});}
 };
}
if(typeof self!=='undefined'&&typeof self.postMessage==='function'&&typeof document==='undefined'){
 const receive=createRelationshipEvidenceWorkerHandler(value=>self.postMessage(value));self.addEventListener('message',event=>receive(event.data));
}
