import Std
/-- One fixed recipient, its opposite physical owner; no compatibility verdict. -/
inductive Side where | a | b deriving DecidableEq
def other (s : Side) : Side := match s with | .a => .b | .b => .a
theorem otherIsNotRecipient (s : Side) : other s ≠ s := by cases s <;> decide
theorem mirrorRestoresOwner (s : Side) : other (other s) = s := by cases s <;> decide
def joint (a b : Bool) : Bool := a && b
theorem separateOwnerCellsCannotBorrow : joint true false = false ∧ joint false true = false := by decide
theorem jointNeedsBoth (a b : Bool) : joint a b = true ↔ a = true ∧ b = true := by cases a <;> cases b <;> decide
/-- When both recorded birth minutes are partitioned independently, rectangular
    measure conserves the domain. It is never a probability. -/
theorem splitRectangle (a b c : Nat) : a * (b+c) = a*b+a*c := by exact Nat.mul_add a b c
