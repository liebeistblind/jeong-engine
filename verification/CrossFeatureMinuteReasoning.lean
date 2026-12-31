import Std
/-- An exact partition of one absolute birth minute remains a partition
when an additional monotone cut is introduced. -/
theorem splitInterval (a b c : Nat) (h₁ : a ≤ b) (h₂ : b ≤ c) :
    (b-a)+(c-b)=c-a := by omega
theorem totalMinute (a b c : Nat) (h₁ : a ≤ b) (h₂ : b ≤ c)
    (m : c-a=60000) : (b-a)+(c-b)=60000 := by omega
inductive S where | yes | no | pending deriving DecidableEq
def both (a b : S) : S := if a=.no ∨ b=.no then .no else if a=.yes ∧ b=.yes then .yes else .pending
theorem separateNotJoint : both .yes .pending = .pending := by decide
theorem negativeBlocks : both .no .yes = .no := by decide
theorem noChangeIfBoth : both .yes .yes = .yes := by decide
