import Std
namespace VoidClimateStructuralSensitivity
-- A separate seasonal contribution stays fixed when physical branch weights change.
theorem fixed_season_cancels (season before after : Int) :
    (season + after) - (season + before) = after - before := by omega
theorem paired_axes_reconcile (t1 t2 m1 m2 st sm : Int) :
    ((st + t2) - (st + t1), (sm + m2) - (sm + m1)) =
      (t2 - t1, m2 - m1) := by
  rw [fixed_season_cancels st t1 t2, fixed_season_cancels sm m1 m2]
-- Equal initial distance does not imply equal changes under the same omission.
theorem direction_matters :
    ((2 : Int).natAbs + (-4 : Int).natAbs) = (5 : Int).natAbs + (1 : Int).natAbs ∧
    ((2 : Int).natAbs + (-4 - 1 : Int).natAbs) ≠
      ((5 : Int).natAbs + (1 - 1 : Int).natAbs) := by decide
-- Independent feasible directions are insufficient for jointly feasible directions.
def examples : List (Int × Int) := [(1,-1),(-1,1)]
theorem independent_not_joint :
    (∃ p ∈ examples, p.1 > 0) ∧ (∃ p ∈ examples, p.2 > 0) ∧
    ¬ (∃ p ∈ examples, p.1 > 0 ∧ p.2 > 0) := by
  decide
end VoidClimateStructuralSensitivity
