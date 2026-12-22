const examples=new Map([
 ['2027-before-ipchun',Object.freeze({calendar:'gregorian',date:'2027-02-04',time:'10:40'})],
 ['2027-after-ipchun',Object.freeze({calendar:'gregorian',date:'2027-02-04',time:'10:52'})],
 ['2027-seollal',Object.freeze({calendar:'korean-lunar',date:'2027-01-01',time:'12:00'})],
 ['month-root-clock-midnight',Object.freeze({calendar:'gregorian',date:'2024-03-05',time:'',dayRule:'midnight',lesson:'month-root-clock-alternatives'})],
 ['month-root-clock-late-rat',Object.freeze({calendar:'gregorian',date:'2024-03-05',time:'',dayRule:'late-rat',lesson:'month-root-clock-alternatives'})],
 ['day-pillar-gap-in-spring',Object.freeze({calendar:'gregorian',date:'2027-02-04',time:'12:00',lesson:'day-pillar-studies'})],
 ['day-pillar-gap-in-summer',Object.freeze({calendar:'gregorian',date:'2027-06-04',time:'12:00',lesson:'day-pillar-studies'})],
 ['day-pillar-gap-ja-june',Object.freeze({calendar:'gregorian',date:'2027-06-14',time:'12:00',lesson:'day-pillar-branch-study'})],
 ['day-pillar-gap-sul-june',Object.freeze({calendar:'gregorian',date:'2027-06-24',time:'12:00',lesson:'day-pillar-branch-study'})],
]);

/** A link selects a predefined lesson, not arbitrary birth data from its query string. */
export function workedCalendarExample(search=''){
 const ids=new URLSearchParams(search).getAll('example');
 return ids.length===1?examples.get(ids[0])??null:null;
}

const mixedCues=Object.freeze({
 birthDate:'1998-03-18',birthTime:'10:10',zone:'Asia/Seoul',dayRule:'midnight',
 observationDate:'2026-06-03',observationTime:'12:00',
});

const annualRoles=Object.freeze({
 birthDate:'1994-03-18',birthTime:'10:10',zone:'Asia/Seoul',dayRule:'midnight',
 observationDate:'2024-04-14',observationTime:'10:00',direction:'forward',order:2,
});
const retainedTrio=date=>Object.freeze({
 birthDate:'1998-03-18',birthTime:'10:10',zone:'Asia/Seoul',dayRule:'midnight',
 observationDate:date,observationTime:'12:00',lesson:'retained-solar-trio',
});
const clockChange=date=>Object.freeze({
 birthDate:'1994-03-18',birthTime:'10:10',zone:'Asia/Seoul',dayRule:'midnight',
 observationDate:date,observationTime:'12:00',observationZone:'America/New_York',lesson:'ilun-clock-duration',
});
const daeunUnknownClock=date=>Object.freeze({birthDate:'1998-03-18',birthTime:'',zone:'Asia/Seoul',dayRule:'midnight',
 observationDate:date,observationTime:'12:00',direction:'forward',order:2,lesson:'daeun-unknown-clock'});
const midnightPair=(observationDate,observationTime)=>Object.freeze({...mixedCues,observationDate,observationTime,lesson:'ilun-pair-cutoff'});
const ipchunOutlook=observationTime=>Object.freeze({
 birthDate:'2000-01-07',birthTime:'12:00',zone:'UTC',dayRule:'midnight',
 observationDate:'2027-02-04',observationTime,observationZone:'UTC',lesson:'ipchun-outlook',
});
const dailyEcho=observationDate=>Object.freeze({...mixedCues,observationDate,lesson:'daily-exact-or-similar'});
const dailyContextCutoff=observationDate=>Object.freeze({...mixedCues,observationDate,direction:'forward',lesson:'ilun-context-cutoff'});
const pairedPersonalTiming=(birthDate,birthTime,dayRule,lesson='compare-two-observations')=>Object.freeze({
 birthDate,birthTime,zone:'Asia/Seoul',dayRule,direction:'forward',
 observationDate:'2024-07-05',observationTime:'12:00',observationZone:'Asia/Seoul',
 comparisonDate:'2024-07-07',comparisonTime:'12:00',lesson,
});
const timingExamples=new Map([['timing-mixed-cues',mixedCues],['timing-annual-roles',annualRoles],
 ['timing-four-periods',Object.freeze({
  birthDate:'1994-03-09',birthTime:'10:10',zone:'Asia/Seoul',dayRule:'midnight',direction:'reverse',
  observationDate:'2025-04-04',observationTime:'01:00',observationZone:'Asia/Seoul',
  comparisonDate:'2025-04-06',comparisonTime:'18:00',lesson:'four-periods-together',
 })],
 ['timing-work-role-basis',Object.freeze({
  birthDate:'1994-03-09',birthTime:'10:10',zone:'Asia/Seoul',dayRule:'midnight',direction:'skip',
  observationDate:'2025-03-23',observationTime:'12:00',observationZone:'Asia/Seoul',
  comparisonDate:'2025-04-05',comparisonTime:'12:00',lesson:'work-role-basis',
 })],
 ['timing-question-two-dates',Object.freeze({
  birthDate:'1994-03-09',birthTime:'10:10',zone:'Asia/Seoul',dayRule:'midnight',direction:'reverse',
  observationDate:'2025-04-03',observationTime:'12:00',observationZone:'Asia/Seoul',
  comparisonDate:'2025-04-05',comparisonTime:'12:00',lesson:'questions-and-evidence',
 })],
 ['timing-personal-march-18',pairedPersonalTiming('1994-03-18','10:10','midnight')],
 ['timing-personal-march-19',pairedPersonalTiming('1994-03-19','10:10','midnight')],
 ['timing-personal-unknown-late-rat',pairedPersonalTiming('1994-03-18','','late-rat','timing-observations-unknown-clock')],
 ['timing-swapped-branch-route',Object.freeze({
  birthDate:'1996-03-18',birthTime:'10:10',zone:'Asia/Seoul',dayRule:'midnight',direction:'skip',
  observationDate:'2012-08-12',observationTime:'12:00',observationZone:'Asia/Seoul',
  comparisonDate:'2016-04-10',comparisonTime:'12:00',lesson:'swapped-branch-route',
 })],
 ['timing-retained-by-chart',Object.freeze({
  birthDate:'1996-03-18',birthTime:'',zone:'Asia/Seoul',dayRule:'midnight',direction:'skip',
  observationDate:'2012-08-12',observationTime:'12:00',observationZone:'Asia/Seoul',
  comparisonDate:'2012-08-13',comparisonTime:'12:00',lesson:'retained-by-chart',explicitUnknownTime:true,
 })],
 ['timing-shared-uncertain-branch-route',Object.freeze({
  birthDate:'1996-03-18',birthTime:'',zone:'Asia/Seoul',dayRule:'midnight',direction:'',
  observationDate:'2025-03-12',observationTime:'12:00',observationZone:'Asia/Seoul',
  comparisonDate:'2025-03-16',comparisonTime:'12:00',lesson:'two-date-branch-route-coverage',explicitUnknownTime:true,
 })],
 ['timing-personal-decade-path',Object.freeze({
  birthDate:'1994-03-09',birthTime:'10:10',zone:'Asia/Seoul',dayRule:'midnight',direction:'reverse',order:9,
  observationDate:'2004-03-18',observationTime:'12:00',observationZone:'Asia/Seoul',
  comparisonDate:'2028-03-01',comparisonTime:'12:00',lesson:'between-observed-decades',
 })],
 ['timing-first-modeled-decade',Object.freeze({
  birthDate:'1994-03-27',birthTime:'10:10',zone:'Asia/Seoul',dayRule:'midnight',direction:'forward',
  observationDate:'1997-03-23',observationTime:'12:00',observationZone:'Asia/Seoul',comparisonDate:'1997-03-24',comparisonTime:'09:00',
  lesson:'modeled-decade-edges',
 })],
 ['timing-last-modeled-decade',Object.freeze({
  birthDate:'1994-03-27',birthTime:'10:10',zone:'Asia/Seoul',dayRule:'midnight',direction:'forward',
  observationDate:'2097-03-22',observationTime:'12:00',observationZone:'Asia/Seoul',comparisonDate:'2097-03-23',comparisonTime:'12:00',
  lesson:'modeled-decade-edges',
 })],
 ['timing-conditional-long-solar',Object.freeze({
  birthDate:'1994-03-18',birthTime:'',zone:'Asia/Seoul',dayRule:'late-rat',direction:'',
  observationDate:'2025-02-01',observationTime:'01:00',observationZone:'Asia/Seoul',
  comparisonDate:'2025-02-18',comparisonTime:'18:00',lesson:'conditional-long-solar',explicitUnknownTime:true,
 })],
 ['timing-conditional-ilun-spans',Object.freeze({
  birthDate:'1994-03-18',birthTime:'',zone:'Asia/Seoul',dayRule:'late-rat',direction:'',
  observationDate:'2024-07-08',observationTime:'22:00',observationZone:'Asia/Seoul',
  comparisonDate:'2024-07-09',comparisonTime:'00:01',lesson:'conditional-ilun-spans',explicitUnknownTime:true,
 })],
 ['timing-ilun-witness',Object.freeze({
  birthDate:'1994-01-31',birthTime:'',zone:'Asia/Seoul',dayRule:'late-rat',direction:'skip',
  observationDate:'2024-01-19',observationTime:'22:00',observationZone:'Asia/Seoul',
  comparisonDate:'2024-01-21',comparisonTime:'03:00',lesson:'conditional-ilun-witness',explicitUnknownTime:true,
 })],
 ['timing-common-period-different-slots',Object.freeze({
  birthDate:'1994-03-10',birthTime:'',zone:'Asia/Seoul',dayRule:'late-rat',direction:'skip',
  observationDate:'2027-02-07',observationTime:'21:00',observationZone:'Asia/Seoul',
  comparisonDate:'2027-02-08',comparisonTime:'02:00',lesson:'conditional-ilun-common-period',explicitUnknownTime:true,
 })],
 ['timing-conditional-day-branch',Object.freeze({
  birthDate:'1994-03-18',birthTime:'',zone:'Asia/Seoul',dayRule:'late-rat',direction:'skip',
  observationDate:'2027-02-07',observationTime:'21:00',observationZone:'Asia/Seoul',
  comparisonDate:'2027-02-08',comparisonTime:'02:00',lesson:'conditional-day-branch',explicitUnknownTime:true,
 })],
 ['timing-withheld-positions',Object.freeze({
  birthDate:'1996-03-20',birthTime:'',zone:'Asia/Seoul',dayRule:'late-rat',direction:'skip',
  observationDate:'2024-02-01',observationTime:'12:00',observationZone:'Asia/Seoul',
  comparisonDate:'2024-02-04',comparisonTime:'12:00',lesson:'withheld-location-outcomes',explicitUnknownTime:true,
 })],
 ['timing-daily-similar-rule',dailyEcho('2026-06-03')],
 ['timing-daily-exact-repeat',dailyEcho('2024-07-18')],
 ['timing-cutoff-reading-change',dailyContextCutoff('2024-07-18')],
 ['timing-cutoff-evidence-change',dailyContextCutoff('2026-06-05')],
 ['timing-ipchun-outlook-before',ipchunOutlook('01:40')],
 ['timing-ipchun-outlook-after',ipchunOutlook('01:52')],
 ['timing-ilun-pairs-before',midnightPair('2026-06-03','23:59')],
 ['timing-ilun-pairs-at',midnightPair('2026-06-04','00:00')],
 ['timing-daeun-unknown-march',daeunUnknownClock('2024-03-10')],
 ['timing-daeun-ipchun-joint',Object.freeze({...daeunUnknownClock('2049-07-04'),birthDate:'2027-02-04'})],
 ['timing-daeun-unknown-july',daeunUnknownClock('2024-07-18')],
 ['timing-unknown-hour-counts',Object.freeze({...mixedCues,birthTime:'',lesson:'ilun-possible-totals'})],
 ['timing-retained-trio-before',retainedTrio('2024-02-15')],
 ['timing-retained-trio-after',retainedTrio('2024-03-15')],
 ['timing-ilun-spring-clock',clockChange('2024-03-10')],
 ['timing-ilun-autumn-clock',clockChange('2024-11-03')],
 ['timing-equal-activation',Object.freeze({...mixedCues,observationDate:'2026-06-05'})]]);

/** Predefined, fictional chart inputs only. Query strings never supply these fields. */
export function workedTimingExample(search=''){
 const ids=new URLSearchParams(search).getAll('example');
 return ids.length===1?timingExamples.get(ids[0])??null:null;
}

const staggeredPractice=(aDate,bDate,first,second)=>Object.freeze({
 aDate,bDate,time:'10:10',zone:'Asia/Seoul',dayRule:'midnight',
 lesson:'different-decade-starts',lens:'partners',staggeredLong:true,
 observation:Object.freeze({first,second,time:'12:00',
  cue:Object.freeze({aPosition:'day',bPosition:'day',axis:'branch',ruleId:'half-combination'}),
  directions:Object.freeze({a:'reverse',b:'forward'})}),
});

const shortStaggeredBase=staggeredPractice('1994-03-07','1994-03-27','1997-03-23','1997-03-24');
const shortStaggeredPractice=Object.freeze({...shortStaggeredBase,staggeredLong:false,staggeredShort:true,lesson:'different-decade-starts-short',
 observation:Object.freeze({...shortStaggeredBase.observation,secondTime:'09:00'})});
const relationshipExamples=new Map([
 ['relationship-same-rule-signs',Object.freeze({
  aDate:'1998-03-18',aTime:'',bDate:'1998-01-08',bTime:'',zone:'Asia/Seoul',
  dayRule:'midnight',bDayRule:'midnight',lesson:'joint-cue-same-rule-signs',
 })],
 ['relationship-other-rule-pairs',Object.freeze({
  aDate:'1998-03-18',aTime:'',bDate:'1994-05-10',bTime:'',zone:'Asia/Seoul',
  dayRule:'midnight',bDayRule:'midnight',lesson:'joint-cue-other-rule-pairs',
 })],
 ['relationship-same-positions-different-rules',Object.freeze({
  aDate:'1998-03-18',aTime:'',bDate:'1994-05-10',bTime:'10:10',zone:'Asia/Seoul',
  dayRule:'midnight',bDayRule:'midnight',lesson:'joint-cue-same-positions',
 })],
 ['relationship-short-question',Object.freeze({
  aDate:'1994-03-09',bDate:'1994-03-25',time:'10:10',zone:'Asia/Seoul',dayRule:'midnight',
  lesson:'short-relationship-question',lens:'partners',
  observation:Object.freeze({first:'2027-11-03',second:'2027-11-04',time:'12:00',
   cue:Object.freeze({aPosition:'day',bPosition:'day',axis:'branch',ruleId:'half-combination'}),
   directions:Object.freeze({a:'',b:''})}),
 })],
 ['relationship-short-question-with-decades',Object.freeze({
  aDate:'1994-03-09',bDate:'1994-03-25',time:'10:10',zone:'Asia/Seoul',dayRule:'midnight',
  lesson:'short-question-personal-decades',lens:'partners',
  observation:Object.freeze({first:'2027-11-03',second:'2027-11-04',time:'12:00',
   cue:Object.freeze({aPosition:'day',bPosition:'day',axis:'branch',ruleId:'half-combination'}),
   directions:Object.freeze({a:'reverse',b:'forward'})}),
 })],
 ['relationship-short-question-one-decade',Object.freeze({
  aDate:'1994-03-09',bDate:'1994-03-25',time:'10:10',zone:'Asia/Seoul',dayRule:'midnight',
  lesson:'short-question-personal-decades',lens:'partners',
  observation:Object.freeze({first:'2027-11-03',second:'2027-11-04',time:'12:00',
   cue:Object.freeze({aPosition:'day',bPosition:'day',axis:'branch',ruleId:'half-combination'}),
   directions:Object.freeze({a:'',b:'forward'})}),
 })],
 ['relationship-staggered-decade-short',shortStaggeredPractice],
 ['relationship-staggered-decade-repeat',staggeredPractice('1994-03-07','1994-03-27','1997-03-08','1998-02-16')],
 ['relationship-staggered-decade-unknown',staggeredPractice('1994-03-09','1994-03-25','1997-10-05','1997-12-10')],
 ['relationship-one-decade-long',Object.freeze({
  aDate:'1994-03-09',bDate:'1994-03-25',time:'10:10',zone:'Asia/Seoul',dayRule:'midnight',
  lesson:'one-verified-relationship-decade',lens:'partners',oneDecadeLong:true,
  observation:Object.freeze({first:'2027-11-03',second:'2027-11-10',time:'12:00',
   cue:Object.freeze({aPosition:'day',bPosition:'day',axis:'branch',ruleId:'half-combination'}),
   directions:Object.freeze({a:'',b:'forward'})}),
 })],
 ['relationship-solar-layer-overlap',Object.freeze({
  aDate:'1994-03-18',bDate:'1994-03-24',time:'10:10',zone:'Asia/Seoul',dayRule:'midnight',
  lesson:'occupied-solar-cues',lens:'partners',
  observation:Object.freeze({first:'2005-03-01',second:'2005-09-01',time:'12:00',
   cue:Object.freeze({aPosition:'day',bPosition:'day',axis:'branch',ruleId:'six-clash'}),
   directions:Object.freeze({a:'',b:''})}),
 })],
 ['relationship-solar-intervals',Object.freeze({
  aDate:'1994-03-18',bDate:'1994-03-24',time:'10:10',zone:'Asia/Seoul',dayRule:'midnight',
  lesson:'occupied-solar-cues',
  observation:Object.freeze({first:'2024-01-20',second:'2024-04-20',time:'12:00',
   cue:Object.freeze({aPosition:'day',bPosition:'day',axis:'branch',ruleId:'six-clash'}),
   directions:Object.freeze({a:'',b:''})}),
 })],
 ['relationship-decade-sequence',Object.freeze({
  aDate:'1994-03-09',bDate:'1994-03-25',time:'10:10',zone:'Asia/Seoul',dayRule:'midnight',
  lesson:'separate-decade-boundaries',
  observation:Object.freeze({first:'2004-03-18',second:'2028-03-01',time:'12:00',
   cue:Object.freeze({aPosition:'day',bPosition:'day',axis:'branch',ruleId:'half-combination'}),
   directions:Object.freeze({a:'reverse',b:'forward'})}),
 })],
 ['relationship-conditional-day-anchor',Object.freeze({
  aDate:'1998-03-18',bDate:'1994-03-18',aTime:'',bTime:'10:10',zone:'Asia/Seoul',
  dayRule:'late-rat',bDayRule:'midnight',lesson:'conditional-day-anchor',
 })],
 ['relationship-conditional-pair',Object.freeze({
  aDate:'1998-03-18',bDate:'1994-03-18',aTime:'',bTime:'10:10',zone:'Asia/Seoul',dayRule:'midnight',lens:'partners',lesson:'conditional-pairs',
 })],
 ['relationship-natal-precedent-different-signs',Object.freeze({
  aDate:'1994-03-18',bDate:'1994-01-07',time:'10:10',zone:'Asia/Seoul',
  dayRule:'midnight',lesson:'natal-precedent',
 })],
 ['relationship-natal-precedent',Object.freeze({
  aDate:'1994-03-18',bDate:'1994-05-10',time:'10:10',zone:'Asia/Seoul',
  dayRule:'midnight',lesson:'natal-precedent',
 })],
 ['relationship-two-cues',Object.freeze({
  aDate:'1994-03-09',bDate:'1994-03-25',time:'10:10',zone:'Asia/Seoul',dayRule:'midnight',
 })],
 ['relationship-joint-clock-cues',Object.freeze({
  aDate:'2024-03-10',bDate:'2024-11-03',time:'',zone:'America/New_York',dayRule:'midnight',lesson:'joint-clock-cues',
 })],
]);

/** Predefined teaching charts, separate from the calendar and Timing presets. */
export function workedRelationshipExample(search=''){
 const ids=new URLSearchParams(search).getAll('example');
 return ids.length===1?relationshipExamples.get(ids[0])??null:null;
}

const dateCues=Object.freeze({
 birthDate:'1994-03-18',birthTime:'10:10',zone:'Asia/Seoul',dayRule:'midnight',
 start:'2027-02-01',end:'2027-02-03',time:'12:00',
});

const dateRepeatStart=Object.freeze({
 start:'2024-11-03',end:'2024-11-03',zone:'America/New_York',
 time:'01:30',windowEnd:'01:45',fold:'',endFold:'earlier',lesson:'repeated-start-preview',
});
const dateRepeatBoth=Object.freeze({...dateRepeatStart,endFold:'',lesson:'repeated-window-choices'});
const dateSeoulMinimum=Object.freeze({
 start:'1954-03-20',end:'1954-03-20',zone:'Asia/Seoul',time:'23:35',windowEnd:'23:50',
 fold:'',endFold:'',minimumMinutes:30,lesson:'seoul-clock-minimum',
});
const uncertainBirthDay=Object.freeze({birthDate:'1994-03-18',birthTime:'',zone:'Asia/Seoul',dayRule:'late-rat',
 start:'2024-07-08',end:'2024-07-09',time:'12:00',lesson:'date-comparison-uncertain-birth-day',explicitUnknownTime:true});
const uncertainBirthDayWindow=Object.freeze({...uncertainBirthDay,time:'22:30',windowEnd:'23:30',lesson:'possible-birth-day-window'});
const possibleHourWindowShares=Object.freeze({
 birthDate:'1994-03-18',birthTime:'',zone:'Asia/Seoul',dayRule:'late-rat',explicitUnknownTime:true,
 observationZone:'America/New_York',start:'2024-03-09',end:'2024-03-21',
 time:'22:30',windowEnd:'05:30',endDayOffset:1,position:'hour',lesson:'possible-hour-window-shares',
});
const equalHourWindowShares=Object.freeze({...possibleHourWindowShares,
 time:'09:00',windowEnd:'13:00',endDayOffset:0,lesson:'equal-length-hour-window-shares',
});
const possibleDayWindowShares=Object.freeze({...possibleHourWindowShares,
 start:'2024-11-02',end:'2024-11-14',position:'day',lesson:'possible-day-window-shares',
});
const partialDayWindow=Object.freeze({...possibleDayWindowShares,
 start:'2024-03-08',end:'2024-03-10',time:'00:30',windowEnd:'02:30',endDayOffset:0,lesson:'one-unresolved-booking-window',
});
const sameRuleDifferentSigns=Object.freeze({
 birthDate:'1994-03-27',birthTime:'10:10',zone:'Asia/Seoul',dayRule:'late-rat',
 observationZone:'Asia/Seoul',start:'2024-03-06',end:'2024-03-08',time:'08:00',windowEnd:'07:00',
 endDayOffset:1,position:'day',lesson:'occupied-rule-across-signs',
});
const possibleFixedHour=Object.freeze({
 birthDate:'1994-03-18',birthTime:'',zone:'Asia/Seoul',dayRule:'midnight',start:'2024-07-05',end:'2024-07-09',
 time:'12:00',position:'hour',explicitUnknownTime:true,lesson:'date-fixed-natal-branch',
});
const exactTimeAndShare=Object.freeze({
 birthDate:'1994-03-18',birthTime:'10:10',zone:'Asia/Seoul',dayRule:'midnight',
 observationZone:'America/New_York',start:'2024-03-09',end:'2024-03-10',
 time:'00:30',windowEnd:'05:30',endDayOffset:0,position:'day',lesson:'exact-time-and-window-share',
});
const dualEvidenceShare=Object.freeze({
 birthDate:'1994-03-09',birthTime:'10:10',zone:'Asia/Seoul',dayRule:'midnight',
 observationZone:'America/New_York',start:'2024-10-21',end:'2024-11-02',
 time:'23:00',windowEnd:'04:00',endDayOffset:1,position:'day',lesson:'same-overlap-different-share',
});
const dualEvidenceOffsets=Object.freeze({
 birthDate:'1998-03-18',birthTime:'10:10',zone:'Asia/Seoul',dayRule:'midnight',
 observationZone:'Asia/Seoul',start:'2026-02-02',end:'2026-02-03',
 time:'23:00',windowEnd:'01:00',endDayOffset:1,position:'hour',lesson:'same-overlap-different-offsets',
});
const dualEvidenceTail=Object.freeze({
 birthDate:'1994-03-03',birthTime:'10:10',zone:'Asia/Seoul',dayRule:'midnight',
 observationZone:'America/New_York',start:'2024-10-20',end:'2024-11-02',
 time:'22:00',windowEnd:'05:00',endDayOffset:1,position:'day',lesson:'dual-evidence-extra-hour',
});
const dateExamples=new Map([['date-selection-dual-evidence-tail',dualEvidenceTail],['date-selection-dual-evidence-offsets',dualEvidenceOffsets],['date-selection-dual-evidence-share',dualEvidenceShare],['date-selection-exact-time-and-share',exactTimeAndShare],['date-selection-fixed-natal-branch',possibleFixedHour],['date-selection-rule-across-signs',sameRuleDifferentSigns],['date-selection-missing-window-finish',partialDayWindow],['date-selection-day-window-shares',possibleDayWindowShares],['date-selection-hour-window-shares',possibleHourWindowShares],['date-selection-equal-hour-window-shares',equalHourWindowShares],['date-selection-uncertain-birth-day',uncertainBirthDay],['date-selection-evening-possible-day',uncertainBirthDayWindow],['date-selection-natal-cues',dateCues],['date-selection-repeated-start',dateRepeatStart],
 ['date-selection-repeated-both',dateRepeatBoth],['date-selection-seoul-minimum',dateSeoulMinimum]]);

/** Only a named lesson supplies fixed practice inputs; one clock example has no birth chart. */
export function workedDateExample(search=''){
 const ids=new URLSearchParams(search).getAll('example');
 return ids.length===1?dateExamples.get(ids[0])??null:null;
}


/** A whitelisted Naming lesson supplies fictional inputs, never a browser-supplied birth time. */
export function workedNamingExample(search=''){
 const ids=new URLSearchParams(search).getAll('example');
 if(ids.length!==1)return null;
 const preset=new Map([
  ['naming-phase-positions',{name:'Cato',onsets:['k','t']}],
  ['naming-constant-phase-positions',{name:'Mina',onsets:['m','n']}],
 ]).get(ids[0]);
 return preset?{birthDate:'1990-01-04',birthTime:'',zone:'Asia/Seoul',dayRule:'midnight',...preset,lesson:ids[0]}:null;
}
