import Std
/-- Only an explicit condition conjunction on a retained birth slice, not a prediction. -/
inductive State where | excluded | unresolved | supported deriving DecidableEq
def joint (a b : State) : State :=
  if a == .excluded || b == .excluded then .excluded
  else if a == .supported && b == .supported then .supported else .unresolved
theorem jointNeedsBoth (a b : State) :
    joint a b = .supported ↔ a = .supported ∧ b = .supported := by cases a <;> cases b <;> decide
theorem absentPeriodExcludes (a : State) : joint .excluded a = .excluded := by cases a <;> decide
theorem unobservedPeriodCannotSupport (a : State) : joint .unresolved a ≠ .supported := by cases a <;> decide
/-- A common refinement allocates each birth instant exactly once. -/
theorem splitConservesDuration (x y z : Nat) (h : x ≤ y) (i : y ≤ z) :
    y - x + (z - y) = z - x := by omega
def indicator (s : State) : Nat := if s == .supported then 1 else 0
theorem jointCannotExceedIndividual (a b : State) :
    indicator (joint a b) ≤ indicator a ∧ indicator (joint a b) ≤ indicator b := by
  cases a <;> cases b <;> decide
