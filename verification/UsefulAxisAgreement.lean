import Std
/-- Proposed directional support states; no interpretation validation claimed. -/
inductive AxisState where
  | supports | opposes | neutral | withheld | nondirectional
  deriving DecidableEq, Repr
def isSupport (s : AxisState) : Bool := s == .supports
def isExcluded (s : AxisState) : Bool := s == .opposes || s == .neutral
def twoJoint (a b : AxisState) : Bool := isSupport a && isSupport b
theorem neutralCannotBeJoint (a : AxisState) :
    twoJoint .neutral a = false ∧ twoJoint a .neutral = false := by
  cases a <;> decide
theorem withheldCannotEstablishJoint (a : AxisState) :
    twoJoint .withheld a = false ∧ twoJoint a .withheld = false := by
  cases a <;> decide
theorem exclusionBlocksJoint (a b : AxisState) :
    isExcluded a = true → twoJoint a b = false := by
  cases a <;> cases b <;> decide
theorem jointIffEachSupport (a b : AxisState) :
    twoJoint a b = true ↔ a = .supports ∧ b = .supports := by
  cases a <;> cases b <;> decide
