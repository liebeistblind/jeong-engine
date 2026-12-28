import Std
namespace BookingMediationWitness
inductive State where | supported | excluded | unresolved
 deriving DecidableEq, BEq, Repr, Inhabited
open State
def bridge (pair : Bool) (source : State) (middle : Bool) (distinctRequired samePillar : Bool) : State :=
 if !pair || (distinctRequired && samePillar) then excluded
 else match source with
 | excluded => excluded
 | unresolved => unresolved
 | supported => if middle then supported else excluded
def combine : State → State → State
 | excluded, _ => excluded
 | _, excluded => excluded
 | supported, supported => supported
 | _, _ => unresolved
theorem missing_pair_excludes (s : State) (m d p : Bool) :
 bridge false s m d p = excluded := by rfl
theorem same_pillar_excludes (s : State) (m : Bool) :
 bridge true s m true true = excluded := by rfl
theorem unavailable_source_not_witnessed (m d p : Bool) :
 bridge true unresolved m d p ≠ supported := by cases m <;> cases d <;> cases p <;> decide
theorem different_phase_excludes (d p : Bool) :
 bridge true supported false d p = excluded := by cases d <;> cases p <;> rfl
theorem joint_only_both_support (a b : State) :
 combine a b = supported ↔ a = supported ∧ b = supported := by cases a <;> cases b <;> decide
theorem source_and_pair_and_axis_required (pair m d p : Bool) (s axis : State) :
 combine (bridge pair s m d p) axis = supported ↔
 pair = true ∧ s = supported ∧ m = true ∧ (d = false ∨ p = false) ∧ axis = supported := by
 cases pair <;> cases m <;> cases d <;> cases p <;> cases s <;> cases axis <;> decide
def st (n : Nat) : State := if n == 0 then supported else if n == 1 then excluded else unresolved
def code : State → Nat | supported => 0 | excluded => 1 | unresolved => 2
def main : IO Unit := do
 for p in [:2] do
  for s in [:3] do
   for m in [:2] do
    for d in [:2] do
     for k in [:2] do
      for a in [:3] do
       let b := bridge (p == 1) (st s) (m == 1) (d == 1) (k == 1)
       IO.println s!"{p} {s} {m} {d} {k} {a} {code b} {code (combine b (st a))}"
end BookingMediationWitness
def main : IO Unit := BookingMediationWitness.main
