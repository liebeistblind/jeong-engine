import {twelveSpiritFor} from './twelve-spirits.mjs';

export const DOHWA_PROFILE='kr-dohwa-distinct-anchor-traces@1';
const cardinal=['Ja','Myo','O','Yu'];
const dayStemTargets=new Map([
 ['Gap',['O','Ja']],['Eul',['Ja']],['Byeong',['O']],['Jeong',['Myo']],['Mu',['Yu']],
 ['Gi',['O']],['Gyeong',['O']],['Sin',['Ja']],['Im',['Myo']],['Gye',['Ja']],
]);
const ownStemTargets=new Map([
 ['Gap','Myo'],['Eul','Ja'],['Byeong','O'],['Jeong','Myo'],['Mu','Yu'],
 ['Gi','O'],['Gyeong','Ja'],['Sin','Yu'],['Im','Myo'],['Gye','Ja'],
]);

export function dohwaForChart(pillars){
 if(!pillars)return null;
 const dayBranch=pillars.day.branch,yearBranch=pillars.year.branch,dayStem=pillars.day.stem;
 const dayGroupTarget=cardinal.find(branch=>twelveSpiritFor(dayBranch,branch).id==='nyeonsal');
 const yearGroupTarget=cardinal.find(branch=>twelveSpiritFor(yearBranch,branch).id==='nyeonsal');
 const dayStemBranches=[...dayStemTargets.get(dayStem)];
 return {profile:DOHWA_PROFILE,anchors:{dayBranch,yearBranch,dayStem},targets:{dayGroupTarget,yearGroupTarget,dayStemBranches},
  byPillar:Object.fromEntries(Object.entries(pillars).map(([position,pillar])=>{
   if(!pillar)return [position,null];
   const {stem,branch}=pillar;
   const ownStemTarget=ownStemTargets.get(stem);
   const reasons=[
    branch===dayGroupTarget&&'day-branch-group',
    branch===yearGroupTarget&&'year-branch-group',
    dayStemBranches.includes(branch)&&'day-stem-roster',
    branch===ownStemTarget&&'own-stem-roster',
    cardinal.includes(branch)&&'fixed-cardinal',
   ].filter(Boolean);
   return [position,{stem,branch,ownStemTarget,reasons}];
  })),
 };
}
