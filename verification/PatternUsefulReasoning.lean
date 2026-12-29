import Std
/-- Three-way result for explicit structural direction evidence only. -/
inductive Evidence where
  | excluded | unresolved | supported
  deriving DecidableEq, Repr
def joint (a b : Evidence) : Evidence :=
  if a == .excluded || b == .excluded then .excluded
  else if a == .supported && b == .supported then .supported else .unresolved
def either (a b : Evidence) : Evidence :=
  if a == .supported || b == .supported then .supported
  else if a == .unresolved || b == .unresolved then .unresolved else .excluded
theorem jointSupportRequiresBoth (a b : Evidence) :
    joint a b = .supported ↔ a = .supported ∧ b = .supported := by
  cases a <;> cases b <;> decide
theorem excludedConjunctBlocks (a : Evidence) : joint .excluded a = .excluded := by
  cases a <;> decide
theorem unresolvedWithoutCounterEvidence (a : Evidence) :
    joint .unresolved a = .supported → False := by
  cases a <;> decide
theorem alternativeSupportSufficient (a : Evidence) : either .supported a = .supported := by
  cases a <;> decide
/-- Two actual contributors are distinct physical slot IDs. -/
def sameSlotJoint (a0 a1 b0 b1 : Evidence) : Evidence :=
  either (joint a0 b0) (joint a1 b1)
theorem splitContributorImpossible :
    sameSlotJoint .supported .excluded .excluded .supported = .excluded := by decide
theorem sharedContributorSufficient (a b : Evidence) :
    sameSlotJoint .supported a .supported b = .supported := by
  cases a <;> cases b <;> decide
theorem sameSlotSupportImpliesIndividual (a0 a1 b0 b1 : Evidence) :
    sameSlotJoint a0 a1 b0 b1 = .supported →
      joint (either a0 a1) (either b0 b1) = .supported := by
  cases a0 <;> cases a1 <;> cases b0 <;> cases b1 <;> decide
