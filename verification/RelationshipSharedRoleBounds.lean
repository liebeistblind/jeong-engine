inductive Tri where | no | unknown | yes
 deriving DecidableEq, Repr
open Tri
def lower : Tri → Bool | yes => true | _ => false
def upper : Tri → Bool | no => false | _ => true
def both : Tri → Tri → Tri
 | no, _ => no
 | _, no => no
 | yes, yes => yes
 | _, _ => unknown
def consistent (t : Tri) (actual : Bool) : Prop :=
 (lower t = true → actual = true) ∧ (actual = true → upper t = true)
theorem jointBounds (a b : Tri) (x y : Bool)
 (ha : consistent a x) (hb : consistent b y) :
 consistent (both a b) (x && y) := by
 cases a <;> cases b <;> cases x <;> cases y <;> simp_all [consistent,lower,upper,both]
theorem lowerJoint (a b : Tri) : lower (both a b) = (lower a && lower b) := by
 cases a <;> cases b <;> rfl
theorem upperJoint (a b : Tri) : upper (both a b) = (upper a && upper b) := by
 cases a <;> cases b <;> rfl
def code : Tri → Nat | no => 0 | unknown => 1 | yes => 2
def main : IO Unit := do
 for a in [no,unknown,yes] do
  for b in [no,unknown,yes] do
   IO.println s!"{code a} {code b} {code (both a b)}"
