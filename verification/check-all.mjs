import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const cwd=fileURLToPath(new URL('.',import.meta.url));
const checks=['calendar-cycle','ten-gods','branch-clash','branch-relations','branch-trios','daily-activation-bounds','paired-date-rule','twelve-stages', 'branch-markers','legal-physical-pillar','void-branches','timed-haegong-scope','stable-daeun-minute-edges','multi-haegong-constraints','relationship-haegong-scope','korean-onset-roster','sampled-occupied-edges','natal-void-root-sensitivity','natal-void-climate-pair','natal-vault-evidence','timing-branch-allocation','date-daeun-coverage','relationship-branch-allocation','outer-inner-evidence','booking-common-branch','multi-axis-direction','multi-axis-profile','multi-stem-direction','timing-direction-profile','relationship-direction-profile','booking-direction-window','naming-direction-hypotheses','timing-mediation-direction','relationship-mediation-owner','conditional-mediation-coverage','booking-mediation-witness','name-mediation-occurrence','mediation-mode-clock','contact-frontier','stage-strength-joint','stage-contact-joint','recorded-minute-partition','recorded-minute-profile-coverage','recorded-minute-pair-coverage','recorded-minute-direction-state','recorded-minute-naming-hypotheses','recorded-minute-timing-transitions','exact-daeun-clock','recorded-minute-booking','pattern-useful-reasoning','pattern-contact-reserve','pattern-timing','pattern-relationship','pattern-booking','pattern-naming','pattern-evidence-ir','joint-condition-cause','pattern-joint-cause-ir','pattern-timing-joint-cause','pattern-timing-joint-ir','pattern-booking-joint-cause','pattern-booking-joint-ir','pattern-naming-joint-cause','pattern-naming-joint-ir','cross-feature-minute-reasoning','pattern-booking-absolute-minute','cross-feature-three-minute','pattern-relationship-owner-projection','cross-feature-four-minute','four-feature-explanation','common-inference-session','grounded-answer-evidence','booking-path-reuse','hidden-stem-roster','cross-chart-hidden-slots','seasonal-phase','natal-support-bounds','natal-climate-membership','natal-climate-vector','conditional-climate-support','natal-structural-strength','strength-uncertainty-axes','stem-allocation','timed-stem-allocation','timed-exclusion-arithmetic','relationship-stem-scope','within-matching-product','geokgak','timing-climate-comparison','natal-balance-routes','timing-balance-routes','naming-balance-routes','natal-root-exposure','timing-root-exposure','relationship-root-exposure','date-root-exposure','naming-root-exposure','meeting-overlap','route-contact-scope','group-slot-bound','alternative-sufficiency','joint-origin-vector','occupied-route-continuity','joint-name-phase-presence','pattern-requirement','relationship-role-product','occupied-named-role-union','naming-structural-phase','timing-named-role-interval-merge','relationship-role-conjunction','timing-weighted-conjunction','timing-shared-dictionary','conditional-path-mask-accumulation','naming-structural-conjunction','known-minute-daeun-stability','known-minute-edge-thresholds','recorded-minute-cohort-intersection','relationship-shared-role-bounds','naming-distinct-occurrences','known-minute-continuous-run','relationship-compound-role-window','stable-booking-run-bounds','naming-occurrence-range','monthly-continuous-conjunction','known-endpoint-upper-bound','common-cohort-extrema','coherent-decade-pillar','naming-bottleneck-capacity','fortune-ternary-bounds','other-booking-cohorts','joint-group-route-levels'];
const flags=process.argv.slice(2);
if(flags.some(flag=>flag!=='--json')||flags.length>1){
 console.error('Usage: node verification/check-all.mjs [--json]');
 process.exit(2);
}
const options={cwd,encoding:'utf8',timeout:90000,maxBuffer:1024*1024};
function run(command,args){
 const x=spawnSync(command,args,options);
 return {exitCode:x.status??1,stdout:x.stdout?.trim()??'',stderr:x.error?.message??x.stderr?.trim()??''};
}

const toolchain=run('lean',['--version']);
const results=toolchain.exitCode===0?checks.map(name=>({name,...run(process.execPath,['check-'+name+'.mjs'])})):[];
const ok=toolchain.exitCode===0&&results.length===checks.length&&results.every(x=>x.exitCode===0);
if(flags.includes('--json')){
 console.log(JSON.stringify({ok,toolchain,checks:results},null,2));
}else{
 if(toolchain.exitCode===0)console.log(toolchain.stdout);
 else console.error('Lean was unavailable:',toolchain.stderr);
 for(const r of results){
  console.log('['+(r.exitCode===0?'PASS':'FAIL')+'] '+r.name+' (exit '+r.exitCode+')');
  if(r.stdout) console.log(r.stdout);
  if(r.stderr) console.error(r.stderr);
 }
 console.log(results.filter(r=>r.exitCode===0).length+'/'+checks.length+' rule parity checks passed.');
}
if(!ok)process.exitCode=1;
