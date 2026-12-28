import Std
namespace VoidStructuralSensitivity
-- A physical position is either excluded once or retained.
def contribution (excluded : List Nat) (position : Nat) (weight : Int) : Int :=
  if excluded.contains position then 0 else weight
theorem duplicate_target_no_second_exclusion (p q : Nat) (w : Int) (xs : List Nat) :
    contribution (p :: p :: xs) q w = contribution (p :: xs) q w := by
  unfold contribution
  simp
-- Pair differences inside one chart; never subtract extrema from distinct charts.
theorem paired_component_difference (a b c d : Int) :
    (b + d) - (a + c) = (b - a) + (d - c) := by omega
theorem paired_difference_within_cross_bounds (before after beforeMin beforeMax afterMin afterMax : Int)
    (hb1 : beforeMin ≤ before) (hb2 : before ≤ beforeMax)
    (ha1 : afterMin ≤ after) (ha2 : after ≤ afterMax) :
    afterMin - beforeMax ≤ after - before ∧ after - before ≤ afterMax - beforeMin := by omega
-- Removing a positive/negative contribution can decrease/increase the model.
theorem signed_removal (x y : Int) (hx : 0 < x) (hy : y < 0) :
    0 - x < 0 ∧ 0 - y > 0 := by omega
end VoidStructuralSensitivity
