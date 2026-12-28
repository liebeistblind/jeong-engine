import Std
namespace BookingCommonBranch
-- One exact physical event may satisfy both its family/position condition
-- and its exact-witness condition; two labels do not consume two slots.
theorem alias_identical (event : Bool) : (event && event) = event := by cases event <;> decide
-- Distinct unknown-Daeun hypotheses may support the conditions separately
-- without any single hypothesis supporting them together.
def left : List Bool := [true,false,false]
def right : List Bool := [false,true,false]
def joint (a b : List Bool) : List Bool := (List.zip a b).map (fun x=>x.1 && x.2)
theorem different_branches_not_joint :
 left.any id = true ∧ right.any id = true ∧ (joint left right).any id = false := by decide
theorem no_observed_support_does_not_imply_impossible :
 [false,true,false].any id = true := by decide
theorem duration_upper_includes_unresolved (observed unresolved : Nat) :
 observed ≤ observed+unresolved := by omega
theorem explicit_exclusion_zero_upper : (0 : Nat)+0 = 0 := by decide
end BookingCommonBranch
