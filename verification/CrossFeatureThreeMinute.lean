import Std
/-- The intersection of independently verified feature witnesses is
restricted to the same absolute birth offset. -/
def joint3 (a b c : Bool) : Bool := a && b && c
theorem requiresAll (a b c : Bool) :
    joint3 a b c = true ↔ a = true ∧ b = true ∧ c = true := by simp [joint3,Bool.and_eq_true,and_assoc]
theorem disjointCannotJoin (a b x : Nat) (h : a < b) :
    ¬ (x < a ∧ b ≤ x) := by omega
theorem overlapTail (a b endAt : Nat) (h : a ≤ b) (h₂ : b ≤ endAt) :
    endAt-max a b=endAt-b := by omega
inductive S where | yes | no | pending deriving DecidableEq
def meet (a b : S) : S := if a=.no ∨ b=.no then .no else if a=.yes ∧ b=.yes then .yes else .pending
theorem pendingPersists : meet (meet .yes .yes) .pending = .pending := by decide
theorem blockedRegardlessOfPending : meet (meet .yes .pending) .no = .no := by decide
