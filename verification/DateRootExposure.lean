/- Every independently classified physical-root category partitions one
occupied interval. Overlap between different categories is not aggregated. -/
namespace DateRootExposure
abbrev State := Fin 3
def countFor (target a b : State) (x y : Nat) : Nat :=
 (if target == a then x else 0) + (if target == b then y else 0)
theorem partition_two_slices (a b : State) (x y : Nat) :
 countFor 0 a b x y + countFor 1 a b x y + countFor 2 a b x y = x + y := by
 have ha : a = 0 ∨ a = 1 ∨ a = 2 := by decide +revert
 have hb : b = 0 ∨ b = 1 ∨ b = 2 := by decide +revert
 rcases ha with h|h|h <;> rcases hb with k|k|k <;> subst a <;> subst b <;> simp [countFor] <;> omega
end DateRootExposure
def main : IO Unit := do
 for a in List.finRange 3 do
  for b in List.finRange 3 do
   for x in [1,2,3] do
    for y in [1,2,3] do
     IO.println s!"{a.val},{b.val},{x},{y},{DateRootExposure.countFor 0 a b x y},{DateRootExposure.countFor 1 a b x y},{DateRootExposure.countFor 2 a b x y}"
