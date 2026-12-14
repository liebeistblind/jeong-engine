import {twelveSpiritFor} from './twelve-spirits.mjs';

export const YEOKMA_PROFILE='kr-yeokma-distinct-anchor-traces@1';
const fixed=['In','Sa','Sin','Hae'];
const auxiliaryByDayStem=new Map([['Gap',['In','Hae']],['Gyeong',['Sin']]]);

export function yeokmaForChart(pillars){
 if(!pillars)return null;
 const dayBranch=pillars.day.branch,yearBranch=pillars.year.branch,dayStem=pillars.day.stem;
 const groupTarget=anchor=>fixed.find(branch=>twelveSpiritFor(anchor,branch).id==='yeokmasal');
 const dayGroupTarget=groupTarget(dayBranch),yearGroupTarget=groupTarget(yearBranch);
 const dayStemBranches=[...(auxiliaryByDayStem.get(dayStem)??[])];
 return {profile:YEOKMA_PROFILE,anchors:{dayBranch,yearBranch,dayStem},targets:{dayGroupTarget,yearGroupTarget,dayStemBranches},
  byPillar:Object.fromEntries(Object.entries(pillars).map(([position,pillar])=>{
   if(!pillar)return [position,null];
   const {branch}=pillar;
   const reasons=[
    branch===dayGroupTarget&&'day-branch-group',
    branch===yearGroupTarget&&'year-branch-group',
    dayStemBranches.includes(branch)&&'day-stem-roster',
    fixed.includes(branch)&&'fixed-opening-branch',
   ].filter(Boolean);
   return [position,{branch,reasons}];
  })),
 };
}
