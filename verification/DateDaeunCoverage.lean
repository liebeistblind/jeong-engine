import Std
namespace DateDaeunCoverage
-- Abstract state of the calendar's Daeun position, not a prediction.
inductive Status where
 | beforeBirth | beforeFirst | active (b : Fin 12) | afterCoverage
 deriving DecidableEq
abbrev Branch := Fin 12
/-- Only inactive positions have no possible branch. An unmodeled period is unresolved. -/
def domain : Status → List Branch
 | .beforeBirth => []
 | .beforeFirst => []
 | .active b => [b]
 | .afterCoverage => List.finRange 12

theorem before_first_is_absent : domain .beforeFirst = [] := rfl
theorem before_birth_is_absent : domain .beforeBirth = [] := rfl
theorem active_is_exact (b : Branch) : domain (.active b) = [b] := rfl
theorem after_coverage_is_not_absence : domain .afterCoverage ≠ [] := by decide
theorem after_coverage_has_every_hypothesis : ∀ b : Branch, b ∈ domain .afterCoverage := by decide
/-- Conservative possible occupied time includes unresolved segments but never asserts them observed. -/
def upper (observed unresolved : Nat) : Nat := observed + unresolved
theorem lower_le_upper (observed unresolved : Nat) : observed ≤ upper observed unresolved := by unfold upper; omega
theorem adding_unresolved_never_reduces_upper (observed a b : Nat) (h : a ≤ b) : upper observed a ≤ upper observed b := by unfold upper; omega
end DateDaeunCoverage
