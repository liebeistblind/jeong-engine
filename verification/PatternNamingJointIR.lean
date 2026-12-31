import Std
/-- Weighted chart coverage and alternative hypothesis coverage use
different units. The same accepted hypothesis must serve a conjunction. -/
def jointCond (f : Nat → Nat → Bool) (h : Nat) : Bool := f h 0 && f h 1
theorem sharedHypothesis (f : Nat → Nat → Bool) (h : Nat) :
    jointCond f h = true ↔ f h 0 = true ∧ f h 1 = true := by
  simp [jointCond,Bool.and_eq_true]
theorem overlappingReasonDoesNotAddCoverage (a b : Nat) (h : a = b) :
    max a b = a := by omega
theorem distinctUnits (a b : Nat) (h : a+b=60000) :
    b=60000-a := by omega
inductive State where | yes | no | pending deriving DecidableEq
def orHyp (a b : State) : State := if a=b then a else .pending
theorem contradictoryHypothesesRemainPending : orHyp .yes .no = .pending := by decide
theorem agreementPreserved : orHyp .yes .yes = .yes := by decide
