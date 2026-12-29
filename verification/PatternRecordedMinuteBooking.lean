import Std
/-- Exact condition bounds, not event likelihood. -/
inductive State where | excluded | unresolved | supported deriving DecidableEq
def joint (a b : State) : State :=
  if a == .excluded || b == .excluded then .excluded
  else if a == .supported && b == .supported then .supported else .unresolved
def lower (s : State) (d : Nat) : Nat := if s == .supported then d else 0
def upper (s : State) (d : Nat) : Nat := if s == .excluded then 0 else d
theorem bounds (s : State) (d : Nat) : lower s d ≤ upper s d := by
  cases s <;> simp [lower, upper]
theorem jointLowerSubsets (a b : State) (d : Nat) :
    lower (joint a b) d ≤ lower a d ∧ lower (joint a b) d ≤ lower b d := by
  cases a <;> cases b <;> simp [joint, lower]
theorem jointUpperSubsets (a b : State) (d : Nat) :
    upper (joint a b) d ≤ upper a d ∧ upper (joint a b) d ≤ upper b d := by
  cases a <;> cases b <;> simp [joint, upper]
theorem splitConservesTime (x y z : Nat) (h : x ≤ y) (i : y ≤ z) :
    y - x + (z - y) = z - x := by omega
theorem sameBirthConjunction (a b : Nat → State) (i : Nat) :
    joint (a i) (b i) = .supported ↔ a i = .supported ∧ b i = .supported := by
  cases a i <;> cases b i <;> decide
theorem thresholdCannotCertifyUnmet (lowerMs upperMs threshold : Nat)
    (h : lowerMs ≤ upperMs) (i : upperMs < threshold) : ¬ threshold ≤ lowerMs := by omega
