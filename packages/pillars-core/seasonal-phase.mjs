// The baseline seasonal state is a phase relation, not a full natal strength score.
export const SEASONAL_PHASE_PROFILE='kr-seasonal-five-state@1';
const phases=['Wood','Fire','Earth','Metal','Water'];
const states=['wang','sang','sa','su','hyu'];
export function seasonalPhaseState(monthPhase,targetPhase){
 const month=phases.indexOf(monthPhase),target=phases.indexOf(targetPhase);
 if(month<0||target<0)return null;
 return states[(target-month+5)%5];
}
