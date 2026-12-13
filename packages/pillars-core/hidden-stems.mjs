// Role order follows a Korean teaching convention (carryover → intermediate → principal).
// Only the branch membership and role columns are used; no day counts or weights.
export const HIDDEN_STEM_PROFILE = 'kr-seasonal-roster@1';
export const HIDDEN_STEM_SLOTS = ['carryover','intermediate','principal'];
export const HIDDEN_STEM_ROWS = {
 Ja: ['Im',null,'Gye'],
 Chuk: ['Gye','Sin','Gi'],
 In: ['Mu','Byeong','Gap'],
 Myo: ['Gap',null,'Eul'],
 Jin: ['Eul','Gye','Mu'],
 Sa: ['Mu','Gyeong','Byeong'],
 O: ['Byeong','Gi','Jeong'],
 Mi: ['Jeong','Eul','Gi'],
 Sin: ['Mu','Im','Gyeong'],
 Yu: ['Gyeong',null,'Sin'],
 Sul: ['Sin','Jeong','Mu'],
 Hae: ['Mu','Gap','Im'],
};
