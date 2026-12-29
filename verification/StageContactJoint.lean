inductive Evidence where
  | supported | excluded | unresolved
  deriving DecidableEq, Repr
def combine : Evidence → Evidence → Evidence
  | .excluded, _ => .excluded
  | _, .excluded => .excluded
  | .supported, .supported => .supported
  | _, _ => .unresolved
def joint (s c a b : Evidence) := combine (combine (combine s c) a) b
theorem no_false_support (s c a b : Evidence) :
    joint s c a b = .supported ↔ s = .supported ∧ c = .supported ∧ a = .supported ∧ b = .supported := by
  cases s <;> cases c <;> cases a <;> cases b <;> decide
theorem exact_exclusion (s c a b : Evidence) :
    joint s c a b = .excluded ↔ s = .excluded ∨ c = .excluded ∨ a = .excluded ∨ b = .excluded := by
  cases s <;> cases c <;> cases a <;> cases b <;> decide
theorem unresolved_not_exclusion :
    joint .supported .unresolved .supported .supported = .unresolved := by decide
theorem same_cell_conflict (c a b : Evidence) :
    joint .excluded c a b = .excluded := by cases c <;> cases a <;> cases b <;> decide
def val (n : Nat) : Evidence := if n = 0 then .supported else if n = 1 then .excluded else .unresolved
def code : Evidence → Nat
  | .supported => 0
  | .excluded => 1
  | .unresolved => 2
def main : IO Unit := do
  for s in [:3] do
    for c in [:3] do
      for a in [:3] do
        for b in [:3] do
          IO.println s!"{s} {c} {a} {b} {code (joint (val s) (val c) (val a) (val b))}"
