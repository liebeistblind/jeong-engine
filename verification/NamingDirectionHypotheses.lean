import Std
namespace NamingDirectionHypotheses
inductive State where
 | supported
 | excluded
 | unresolved
 deriving DecidableEq, BEq, Repr
open State
def joint : State → State → State
 | excluded, _ => excluded
 | _, excluded => excluded
 | supported, supported => supported
 | _, _ => unresolved
def possible : State → Bool
 | excluded => false
 | _ => true
def checked : State → Bool
 | supported => true
 | _ => false
def aggregate (xs : List State) : State :=
 if xs.isEmpty then unresolved else
 if xs.all checked then supported else
 if xs.all (fun s => !possible s) then excluded else unresolved

theorem actual_same_hypothesis_support (a b : State) :
 joint a b = supported ↔ a = supported ∧ b = supported := by cases a <;> cases b <;> decide

theorem actual_same_hypothesis_possible (a b : State) :
 possible (joint a b) = (possible a && possible b) := by cases a <;> cases b <;> decide

theorem empty_unobserved_not_exclusion : aggregate [] = unresolved := by decide

theorem polarity_not_selected :
 aggregate [supported,excluded] = unresolved := by decide

-- Each axis can have a separately supporting symbol, yet neither symbolic
-- polarity supports the combined conditions. No polarity is invented.
theorem different_polarities_not_joint :
 aggregate [supported,excluded] = unresolved ∧
 aggregate [excluded,supported] = unresolved ∧
 aggregate [joint supported excluded,joint excluded supported] = excluded := by decide

theorem common_unknown_not_sure :
 aggregate [joint supported supported,joint supported unresolved] = unresolved := by decide

def state (n : Nat) : State :=
 match n % 3 with
 | 0 => supported
 | 1 => excluded
 | _ => unresolved
def code : State → Nat
 | supported => 0
 | excluded => 1
 | unresolved => 2
def main : IO Unit := do
 -- Four alternatives = at most two possible phases × two polarities.
 for a in [:81] do
  for b in [:81] do
   let x := (List.range 4).map (fun i => state (a/(3^i)))
   let y := (List.range 4).map (fun i => state (b/(3^i)))
   let z := (List.zip x y).map (fun p => joint p.1 p.2)
   IO.println s!"{a} {b} {code (aggregate x)} {code (aggregate y)} {code (aggregate z)}"
end NamingDirectionHypotheses
def main : IO Unit := NamingDirectionHypotheses.main
