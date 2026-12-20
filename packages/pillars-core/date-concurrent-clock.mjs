/** Format a verified instant without discarding its subsecond boundary. */
export function dateConcurrentClock(utc,zone,locale='en',{includeYear=false}={}){
 const instant=new Date(utc);
 const lang={en:'en-GB',ko:'ko-KR',ja:'ja-JP'}[locale]??'en-GB';
 const parts=new Intl.DateTimeFormat(lang,{timeZone:zone,
  hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23',timeZoneName:'shortOffset',
  ...(instant.getUTCMilliseconds()?{fractionalSecondDigits:3}:{}),
 }).formatToParts(instant);
 const field=type=>parts.find(p=>p.type===type)?.value;
 const day=new Intl.DateTimeFormat(lang,{timeZone:zone,day:'numeric',month:'short',...(includeYear?{year:'numeric'}:{})}).format(instant);
 const fraction=field('fractionalSecond');
 return day+' '+['hour','minute','second'].map(type=>field(type).padStart(2,'0')).join(':')+
  (fraction?'.'+fraction:'')+' '+field('timeZoneName');
}


/** Render actual checked duration. Do not use this formatter for unknown time. */
export function dateElapsedDuration(ms,locale='en',{includeDays=true}={}){
 if(!Number.isSafeInteger(ms)||ms<0)return null;
 const lang=['en','ko','ja'].includes(locale)?locale:'en';
 const units=[...(includeDays?[['day',86400000]]:[]),['hour',3600000],['minute',60000],['second',1000]], parts=[];
 let remaining=ms;
 for(const [unit,size] of units){
  const value=unit==='second'?remaining/size:Math.floor(remaining/size);
  if(value||(ms===0&&unit==='minute')){
   const decimals=unit==='second'&&remaining%size!==0?3:0;
   const text=new Intl.NumberFormat(lang,{style:'unit',unit,unitDisplay:'short',
    minimumFractionDigits:decimals,maximumFractionDigits:decimals}).format(value);
   parts.push(lang==='ja'?text.replace(/\s+(?=[日時間分秒])/gu,''):text);
  }
  remaining%=size;
 }
 return parts.join(lang==='ja'?'':' ');
}
