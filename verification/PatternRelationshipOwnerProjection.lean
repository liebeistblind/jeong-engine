import Std
/-- A counterpart condition can be supported across all candidate charts
only when every Cartesian-pair witness satisfies it. -/
def allWitness (xs : List Bool) : Bool := xs.all id
theorem allTwo (a b : Bool) :
    allWitness [a,b] = true ↔ a = true ∧ b = true := by simp [allWitness,Bool.and_eq_true]
theorem someDoesNotImplyAll : allWitness [true,false] = false := by decide
inductive S where | yes | no | pending deriving DecidableEq
def project (a b : S) : S := if a=b then a else .pending
theorem conflictStaysPending : project .yes .no = .pending := by decide
theorem withheldStaysPending : project .yes .pending = .pending := by decide
theorem allAbsent : project .no .no = .no := by decide
