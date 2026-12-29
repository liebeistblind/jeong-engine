import Std
/-- Conditional rule evidence and time scopes remain distinct from actual outcomes. -/
inductive Verdict where | excluded | unresolved | supported deriving DecidableEq
def conjunct (a b : Verdict) : Verdict :=
  if a == .excluded || b == .excluded then .excluded
  else if a == .supported && b == .supported then .supported else .unresolved
theorem supportedRequiresEveryCriterion (a b : Verdict) :
    conjunct a b = .supported ↔ a = .supported ∧ b = .supported := by
  cases a <;> cases b <;> decide
theorem blockedCriterionExcludes (a : Verdict) : conjunct .excluded a = .excluded := by
  cases a <;> decide
theorem withheldCriterionCannotSupport (a : Verdict) : conjunct a .unresolved ≠ .supported := by
  cases a <;> decide
inductive Scope where | birthTime | occupiedTime | symbolicName | independentPair | fixedBirthCohort deriving DecidableEq
theorem birthTimeIsNotOccupiedTime : Scope.birthTime ≠ Scope.occupiedTime := by decide
theorem symbolicNameIsNotPhysicalTime : Scope.symbolicName ≠ Scope.birthTime ∧ Scope.symbolicName ≠ Scope.occupiedTime := by decide
theorem occupiedProofConservesDuration (supported unresolved excluded elapsed : Nat)
  (h : supported + unresolved + excluded = elapsed) : supported ≤ supported + unresolved ∧ supported + unresolved ≤ elapsed := by omega
