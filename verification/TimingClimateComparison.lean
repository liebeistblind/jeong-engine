/- Independent finite comparison for one symbolic climate axis. No physical values,
   balancing weights or outcome predictions are encoded. -/
namespace JeongClimateTiming
abbrev Membership := Fin 4
-- 0 unavailable, 1 unassigned, 2 first category, 3 second category.
def comparison (a b : Membership) : Fin 4 :=
  if a.val == 0 || b.val == 0 then 0
  else if a.val == 1 || b.val == 1 then 1
  else if a == b then 2 else 3

theorem symmetric : ∀ a b : Membership, comparison a b = comparison b a := by decide
theorem missing_dominates : ∀ a : Membership, comparison a 0 = 0 ∧ comparison 0 a = 0 := by decide
theorem unassigned_not_same : ∀ a : Membership, a ≠ 0 → comparison a 1 = 1 := by decide
theorem known_opposite : comparison 2 3 = 3 ∧ comparison 3 2 = 3 := by decide
end JeongClimateTiming

def main : IO Unit := do
 for a in List.finRange 4 do
  for b in List.finRange 4 do
   IO.println s!"{a.val},{b.val},{(JeongClimateTiming.comparison a b).val}"
