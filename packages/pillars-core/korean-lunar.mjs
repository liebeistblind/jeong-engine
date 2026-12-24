const DAY=86_400_000;
export const KOREAN_LUNAR_PROFILE='intl-dangi-civil-date@1';
let formatter;
const YEAR_INDEX_LIMIT=8;
const yearIndexes=new Map();
const lunarKey=(month,day,leap)=>(month*32+day)*2+Number(leap);

function calendar(){
 if(!formatter){
  formatter=new Intl.DateTimeFormat('en-US',{calendar:'dangi',numberingSystem:'latn',
   timeZone:'UTC',year:'numeric',month:'numeric',day:'numeric'});
  if(formatter.resolvedOptions().calendar!=='dangi'){
   formatter=undefined;
   throw new Error('This runtime does not support the Korean lunar calendar.');
  }
 }
 return formatter;
}

function lunarPartsOn(day){
 const parts=Object.fromEntries(calendar().formatToParts(day).map(({type,value})=>[type,value]));
 const month=/^(\d{1,2})(bis)?$/.exec(parts.month??'');
 if(!month||!/^\d{4}$/.test(parts.relatedYear??'')||!/^\d{1,2}$/.test(parts.day??'')){
  throw new Error('This runtime cannot identify Korean lunar date fields safely.');
 }
 return {year:Number(parts.relatedYear),month:Number(month[1]),day:Number(parts.day),leap:!!month[2]};
}

// Preserve the exhaustive runtime scan, including duplicate detection and
// missing dates. Reuse its immutable date-label index for subsequent
// requests in the same year, without retaining every year indefinitely.
function yearIndex(year){
 const saved=yearIndexes.get(year);
 if(saved){
  yearIndexes.delete(year);yearIndexes.set(year,saved);
  return saved;
 }
 const dates=new Map();
 for(let ms=Date.UTC(year,0,1,12);ms<Date.UTC(year+1,2,1,12);ms+=DAY){
  const l=lunarPartsOn(ms);
  if(l.year!==year)continue;
  const key=lunarKey(l.month,l.day,l.leap);
  dates.set(key,dates.has(key)?null:ms);
 }
 // A failed scan never leaves a partly populated index behind.
 yearIndexes.set(year,dates);
 while(yearIndexes.size>YEAR_INDEX_LIMIT)yearIndexes.delete(yearIndexes.keys().next().value);
 return dates;
}

export function koreanLunarToGregorian(date,{leap=false}={}){
 if(typeof leap!=='boolean')throw TypeError('Choose a regular or leap lunar month.');
 const match=typeof date==='string'&&/^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
 if(!match)throw new Error('Use a Korean lunar date in YYYY-MM-DD form.');
 const [year,month,day]=match.slice(1).map(Number);
 if(year<1901||year>2050||month<1||month>12||day<1||day>30){
  throw new Error('Use Korean lunar years 1901–2050, months 01–12, and days 01–30.');
 }
 // Scan calendar date labels, not birth instants. The selected birth zone
 // is only used later, when the Gregorian birth date and local clock are combined.
 const ms=yearIndex(year).get(lunarKey(month,day,leap));
 if(ms===null)throw new Error('The lunar date was not uniquely resolved.');
 if(ms===undefined)throw new Error('That day does not exist in the selected regular or leap lunar month.');
 return {profile:KOREAN_LUNAR_PROFILE,lunar:{year,month,day,leap},gregorian:new Date(ms).toISOString().slice(0,10)};
}

/** Convert a Gregorian civil date label, not a birth instant or adjusted clock. */
export function gregorianToKoreanLunar(date){
 const m=typeof date==='string'&&/^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
 if(!m)throw new Error('Use a Gregorian date in YYYY-MM-DD form.');
 const [y,month,d]=m.slice(1).map(Number);
 const ms=Date.UTC(y,month-1,d,12);
 if(y<1901||y>2099||new Date(ms).toISOString().slice(0,10)!==date){
  throw new Error('Use a valid Gregorian date between 1901 and 2099.');
 }
 const lunar=lunarPartsOn(ms);
 if(lunar.year<1901||lunar.year>2050){
  return {profile:KOREAN_LUNAR_PROFILE,gregorian:date,lunar:null,status:'outside-lunar-range'};
 }
 return {profile:KOREAN_LUNAR_PROFILE,gregorian:date,lunar,status:'converted'};
}
