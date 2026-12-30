import Std
/-- Candidate identity and birth-slice identity are distinct domains. -/
def both (f : Nat → Nat → Bool) (slice : Nat) : Bool :=
  f slice 0 && f slice 1
theorem jointNeedsOneSlice (f : Nat → Nat → Bool) (s : Nat) :
    both f s = true ↔ f s 0 = true ∧ f s 1 = true := by simp [both,Bool.and_eq_true]
theorem sameChartDifferentSlicesCanConflict :
    (∃ s : Bool, s = true) ∧ (∃ s : Bool, s = false) ∧
       ¬ (∃ s : Bool, s = true ∧ s = false) := by decide
inductive RuleState where | supported | excluded | unresolved deriving DecidableEq
def andState (a b : RuleState) : RuleState :=
  if a = .excluded ∨ b = .excluded then .excluded
  else if a = .supported ∧ b = .supported then .supported else .unresolved
theorem unresolvedIsNotExcluded : andState .supported .unresolved = .unresolved := by decide
theorem excludedBlocksIndependentUnknown : andState .excluded .unresolved = .excluded := by decide
theorem exactPartition (a b : Nat) (h : a + b = 60000) :
    a ≤ 60000 ∧ b ≤ 60000 := by omega
