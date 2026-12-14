// Display labels are curated independently of canonical IANA identifiers.
// Preserve distinct histories even where two zones have the same offset today.
const raw=[
 ['United States',[
  ['America/New_York','New York / Washington, D.C.'],
  ['America/Chicago','Chicago'],
  ['America/Denver','Denver'],
  ['America/Phoenix','Phoenix'],
  ['America/Los_Angeles','Los Angeles'],
  ['America/Anchorage','Anchorage'],
  ['Pacific/Honolulu','Honolulu'],
 ]],
 ['Canada',[
  ['America/Toronto','Toronto / Ottawa'],
  ['America/Vancouver','Vancouver'],
  ['America/Edmonton','Edmonton'],
  ['America/Winnipeg','Winnipeg'],
  ['America/Regina','Regina'],
  ['America/Halifax','Halifax'],
  ['America/St_Johns','St. John’s'],
 ]],
 ['United Kingdom',[['Europe/London','London']]],
 ['Ireland',[['Europe/Dublin','Dublin']]],
 ['Australia',[
  ['Australia/Sydney','Sydney / Canberra'],
  ['Australia/Melbourne','Melbourne'],
  ['Australia/Brisbane','Brisbane'],
  ['Australia/Adelaide','Adelaide'],
  ['Australia/Darwin','Darwin'],
  ['Australia/Perth','Perth'],
  ['Australia/Hobart','Hobart'],
 ]],
 ['New Zealand',[['Pacific/Auckland','Auckland / Wellington'],['Pacific/Chatham','Chatham Islands']]],
 ['South Korea',[['Asia/Seoul','Seoul']]],
 ['Japan',[['Asia/Tokyo','Tokyo']]],
 ['China',[['Asia/Shanghai','Shanghai / Beijing']]],
 ['India',[['Asia/Kolkata','Kolkata / New Delhi']]],
 ['Nepal',[['Asia/Kathmandu','Kathmandu']]],
 ['Singapore',[['Asia/Singapore','Singapore']]],
 ['South Africa',[['Africa/Johannesburg','Johannesburg / Pretoria']]],
 ['Reference',[['UTC','UTC']]],
];
export const DEFAULT_CHART_ZONE='Asia/Seoul';
export const CHART_ZONE_GROUPS=Object.freeze(raw.map(([label,locations])=>Object.freeze({
 label,locations:Object.freeze(locations.map(([value,city])=>Object.freeze({value,city}))),
})));
export const CHART_ZONE_IDS=Object.freeze(CHART_ZONE_GROUPS.flatMap(({locations})=>locations.map(location=>location.value)));
