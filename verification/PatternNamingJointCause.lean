import Std
/-- A symbolic choice may witness each condition separately, without
witnessing the conjunction for one same occurrence. -/
def jointSymbolic (f : Nat → Nat → Bool) (h : Nat) : Bool := f h 0 && f h 1
theorem sameHypothesis (f : Nat → Nat → Bool) (h : Nat) :
    jointSymbolic f h = true ↔ f h 0 = true ∧ f h 1 = true := by
  simp [jointSymbolic,Bool.and_eq_true]
theorem disjointHypotheses (f : Nat → Nat → Bool)
    (disjoint : ∀ h, f h 0 = true → f h 1 = false) :
    ∀ h, jointSymbolic f h = false := by
  intro h
  cases he : f h 0 <;> simp [jointSymbolic,he,disjoint]
inductive State where | yes | no | pending deriving DecidableEq
def jointS (a b : State) : State :=
  if a = .no ∨ b = .no then .no else if a = .yes ∧ b = .yes then .yes else .pending
theorem unknownJointNotNegative : jointS .yes .pending = .pending := by decide
theorem checkedNegativeBlocks : jointS .no .pending = .no := by decide
theorem partitionMeasure (a b c : Nat) (h₁ : a ≤ b) (h₂ : b ≤ c) :
    (b-a)+(c-b)=c-a := by omega
