import Std
/-- A compact explanation partitions the original evidence; grouping must
never add duration or turn a withheld condition into a checked exclusion. -/
theorem groupDuration (a b c : Nat) (h₁ : a ≤ b) (h₂ : b ≤ c) :
    (b-a)+(c-b)=c-a := by omega
theorem fullDuration (x y z : Nat) (h : x+y+z=60000) :
    y+z+x=60000 := by omega
inductive State where | yes | no | pending deriving DecidableEq
def meet (a b : State) : State := if a=.no ∨ b=.no then .no else if a=.yes ∧ b=.yes then .yes else .pending
theorem pendingNotNegative : meet .yes .pending = .pending := by decide
theorem checkedBlockRemains : meet .pending .no = .no := by decide
theorem allConfirmed : meet (meet .yes .yes) (meet .yes .yes) = .yes := by decide
