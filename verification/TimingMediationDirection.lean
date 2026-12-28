import Std
namespace TimingMediationDirection
inductive Bridge where
 | noPair | unresolved | absent | different | witnessed
 deriving DecidableEq, BEq, Repr, Inhabited
inductive Direction where
 | supports | opposes | neutral | middle | withheld | inactive | absent
 deriving DecidableEq, BEq, Repr, Inhabited
inductive State where
 | supported | excluded | unresolved
 deriving DecidableEq, BEq, Repr, Inhabited
open State
def bridge (pair : Bool) (coverage : Nat) (matching : Bool) : Bridge :=
 if !pair then .noPair else if coverage = 0 then .unresolved else if coverage = 1 then .absent else if matching then .witnessed else .different
def combine (b : Bridge) (d : Direction) : State :=
 match b,d with
 | .noPair,_ | .absent,_ | .different,_ => excluded
 | _,.opposes | _,.neutral | _,.inactive | _,.absent => excluded
 | .witnessed,.supports => supported
 | _,_ => unresolved
def joint : State → State → State
 | excluded,_ | _,excluded => excluded
 | supported,supported => supported
 | _,_ => unresolved
theorem observed_bridge_support (b : Bridge) (d : Direction) :
 combine b d = supported ↔ b = Bridge.witnessed ∧ d = Direction.supports := by cases b <;> cases d <;> decide
theorem unresolved_clock_not_supported (d : Direction) :
 combine Bridge.unresolved d ≠ supported := by cases d <;> decide
theorem absent_pair_excludes (d : Direction) :
 combine Bridge.noPair d = excluded := by cases d <;> decide
theorem pair_absence_dominates (coverage : Nat) (matching : Bool) :
 bridge false coverage matching = Bridge.noPair := by simp [bridge]
theorem no_selected_mediator (m : Bool) :
 bridge true 0 m = Bridge.unresolved := by simp [bridge]
theorem exact_joint (a b : State) :
 joint a b = supported ↔ a = supported ∧ b = supported := by cases a <;> cases b <;> decide
def bs : Array Bridge := #[.noPair,.unresolved,.absent,.different,.witnessed]
def ds : Array Direction := #[.supports,.opposes,.neutral,.middle,.withheld,.inactive,.absent]
def code : State → Nat | supported => 0 | excluded => 1 | unresolved => 2
def main : IO Unit := do
 for b in [:bs.size] do
  for d in [:ds.size] do
   for x in [:bs.size] do
    for y in [:ds.size] do
     let a := combine bs[b]! ds[d]!
     let z := combine bs[x]! ds[y]!
     IO.println s!"{b} {d} {x} {y} {code a} {code z} {code (joint a z)}"
end TimingMediationDirection
def main : IO Unit := TimingMediationDirection.main
