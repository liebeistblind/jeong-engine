import Std
/-- Symbolic name possibilities are finite hypotheses, not physical stems. -/
inductive State where | excluded | unresolved | supported deriving DecidableEq
def joint (a b : State) : State :=
  if a == .excluded || b == .excluded then .excluded
  else if a == .supported && b == .supported then .supported else .unresolved
theorem supportedRequiresSameHypothesis (a b : Nat → State) (h : Nat) :
    joint (a h) (b h) = .supported ↔ a h = .supported ∧ b h = .supported := by
  cases a h <;> cases b h <;> decide
theorem separateAlternativesCannotBeJoined :
    (∃ h : Bool, (if h then State.supported else State.excluded) = .supported) ∧
    (∃ h : Bool, (if h then State.excluded else State.supported) = .supported) ∧
    ¬ (∃ h : Bool, joint (if h then .supported else .excluded) (if h then .excluded else .supported) = .supported) := by decide
theorem unavailableAllocationExcludes (a : State) : joint .excluded a = .excluded := by cases a <;> decide
theorem unobservedDirectionCannotSupport (a : State) : joint a .unresolved ≠ .supported := by cases a <;> decide
theorem splitConservesBirthDuration (x y z : Nat) (h : x ≤ y) (i : y ≤ z) :
    y - x + (z - y) = z - x := by omega
