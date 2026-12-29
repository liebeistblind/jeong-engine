import Std
namespace RecordedMinuteDirectionState
inductive Axis where
 | support | oppose | neutral | absent | nondirectional | withheld
 deriving DecidableEq
inductive State where
 | supported | excluded | unresolved
 deriving DecidableEq
def negative (a : Axis) : Bool := a == .oppose || a == .neutral || a == .absent
def classify (xs : List Axis) : State :=
 if xs.any negative then .excluded else if xs.all (· == .support) then .supported else .unresolved
theorem opposition_excludes (xs : List Axis) : classify (.oppose :: xs) = .excluded := by simp [classify,negative]
theorem neutral_excludes (xs : List Axis) : classify (.neutral :: xs) = .excluded := by simp [classify,negative]
theorem absent_excludes (xs : List Axis) : classify (.absent :: xs) = .excluded := by simp [classify,negative]
theorem checked_all_support (xs : List Axis) :
 xs.all (· == .support) = true → xs.any negative = false → classify xs = .supported := by
 intro a b; simp [classify,a,b]
theorem unknown_is_not_a_checked_negative :
 classify [.support,.withheld,.nondirectional] = .unresolved := by decide
theorem separate_profiles_not_joint : ∃ p q : Bool → Bool,
 (∃ profile, p profile = true) ∧ (∃ profile, q profile = true) ∧ (∀ profile, !(p profile && q profile) = true) := by
 refine ⟨id,not,?_,?_,?_⟩
 · exact ⟨true,rfl⟩
 · exact ⟨false,rfl⟩
 · intro profile;cases profile <;> rfl
end RecordedMinuteDirectionState
open RecordedMinuteDirectionState in
def main : IO Unit := do
 let val := fun n : Nat => match n with
  | 0 => Axis.support | 1 => Axis.oppose | 2 => Axis.neutral | 3 => Axis.absent | 4 => Axis.nondirectional | _ => Axis.withheld
 for a in [:6] do
  for b in [:6] do
   for c in [:6] do
    let s := match classify ([a,b,c].map val) with
      | .supported => 0 | .excluded => 1 | .unresolved => 2
    IO.println s!"{a} {b} {c} {s}"
