import Std
namespace ConditionalMediationCoverage
inductive State where | supported | excluded | unresolved
 deriving DecidableEq, BEq, Repr, Inhabited
open State
def both : State → State → State
 | excluded, _ => excluded
 | _, excluded => excluded
 | supported, supported => supported
 | _, _ => unresolved
def modeled : State → Nat → Nat
 | supported, ms => ms
 | _, _ => 0
def sampled : State → Nat → Nat
 | supported, n => n
 | _, _ => 0
theorem joint_bounded_left (a b : State) (ms : Nat) :
 modeled (both a b) ms ≤ modeled a ms := by
 cases a <;> cases b <;> simp [both, modeled]
theorem joint_bounded_right (a b : State) (ms : Nat) :
 modeled (both a b) ms ≤ modeled b ms := by
 cases a <;> cases b <;> simp [both, modeled]
theorem sample_only_no_retained (a b : State) :
 modeled (both a b) 0 = 0 := by cases a <;> cases b <;> rfl
theorem absent_samples_do_not_reduce_modeled (s : State) (ms : Nat) :
 modeled s ms + sampled s 0 = modeled s ms := by cases s <;> simp [modeled, sampled]
theorem supported_preserves_both_units (ms n : Nat) :
 (modeled (both supported supported) ms, sampled (both supported supported) n) = (ms,n) := by rfl
theorem excluded_never_supports (a : State) (ms n : Nat) :
 (modeled (both a excluded) ms, sampled (both a excluded) n) = (0,0) := by cases a <;> rfl
def st (n : Nat) : State := if n == 0 then supported else if n == 1 then excluded else unresolved
def main : IO Unit := do
 for a in [:3] do
  for b in [:3] do
   for ms in [:8] do
    for n in [:8] do
     let j := both (st a) (st b)
     IO.println s!"{a} {b} {ms} {n} {modeled j ms} {sampled j n}"
end ConditionalMediationCoverage
def main : IO Unit := ConditionalMediationCoverage.main
