import Std
namespace StageStrengthJoint
inductive Evidence where | supported | excluded | unresolved
 deriving DecidableEq, Repr
inductive StageConvention where | fireEarth | waterEarth
 deriving DecidableEq, Repr
inductive Weight where | orderedRoots | principal | compact
 deriving DecidableEq, Repr
open Evidence
def combine (a b : Evidence) : Evidence :=
 if a = .excluded ∨ b = .excluded then .excluded
 else if a = .supported ∧ b = .supported then .supported else .unresolved
theorem support_requires_both (a b : Evidence) :
 combine a b = .supported ↔ a = .supported ∧ b = .supported := by cases a <;> cases b <;> decide
theorem exclusion_if_either (a b : Evidence) :
 combine a b = .excluded ↔ a = .excluded ∨ b = .excluded := by cases a <;> cases b <;> decide
theorem unknown_not_negative (a : Evidence) (h : a ≠ .excluded) :
 combine a .unresolved = .unresolved := by cases a <;> simp_all [combine]
theorem commutative (a b : Evidence) : combine a b = combine b a := by cases a <;> cases b <;> decide
theorem associative (a b c : Evidence) : combine (combine a b) c = combine a (combine b c) := by cases a <;> cases b <;> cases c <;> decide
-- The strength value belongs to a fixed weight, not the stage convention.
def cell (stageRule : StageConvention → Evidence) (strengthRule : Weight → Evidence) (c : StageConvention) (w : Weight) : Evidence × Evidence := (stageRule c,strengthRule w)
theorem convention_does_not_change_strength (s : StageConvention → Evidence) (v : Weight → Evidence) (a b : StageConvention) (w : Weight) :
 (cell s v a w).2 = (cell s v b w).2 := by rfl
-- Two compatible stage hypotheses on different conventions cannot be
-- combined as if both occurred on the same selected convention.
def stageA : StageConvention → Evidence | .fireEarth => .supported | .waterEarth => .excluded
def stageB : StageConvention → Evidence | .fireEarth => .excluded | .waterEarth => .supported
theorem separate_not_joint (c : StageConvention) :
 combine (stageA c) (stageB c) = .excluded := by cases c <;> decide
def value (i : Nat) : Evidence := if i == 0 then .supported else if i == 1 then .excluded else .unresolved
def code : Evidence → Nat | .supported => 0 | .excluded => 1 | .unresolved => 2
def main : IO Unit := do
 for a in [:3] do
  for b in [:3] do
   for c in [:3] do
    IO.println s!"{a} {b} {c} {code (combine (combine (value a) (value b)) (value c))}"
end StageStrengthJoint
def main : IO Unit := StageStrengthJoint.main
