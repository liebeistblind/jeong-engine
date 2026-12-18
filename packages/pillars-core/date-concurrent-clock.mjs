/** Format a verified instant without discarding its subsecond boundary. */
export function dateConcurrentClock(utc,zone,locale='en'){
 const instant=new Date(utc);
 const lang={en:'en-GB',ko:'ko-KR',ja:'ja-JP'}[locale]??'en-GB';
 const parts=new Intl.DateTimeFormat(lang,{timeZone:zone,
  hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23',timeZoneName:'shortOffset',
  ...(instant.getUTCMilliseconds()?{fractionalSecondDigits:3}:{}),
 }).formatToParts(instant);
 const field=type=>parts.find(p=>p.type===type)?.value;
 const day=new Intl.DateTimeFormat(lang,{timeZone:zone,day:'numeric',month:'short'}).format(instant);
 const fraction=field('fractionalSecond');
 return day+' '+['hour','minute','second'].map(type=>field(type).padStart(2,'0')).join(':')+
  (fraction?'.'+fraction:'')+' '+field('timeZoneName');
}
