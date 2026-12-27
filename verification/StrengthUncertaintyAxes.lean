/- Finite grade observation logic, not a doctrine or accuracy claim. -/
namespace StrengthUncertaintyAxes
inductive State where | withheld | single | stable | varies deriving DecidableEq, Repr
open State
def checked (xs : List (Option Nat)) := xs.filterMap id
def observed (xs : List (Option Nat)) := (List.range 5).filter (fun k => (checked xs).contains k)
def classify (xs : List (Option Nat)) : State :=
 if xs.isEmpty then withheld else
 if xs.length = 1 then (if (checked xs).isEmpty then withheld else single) else
 if (observed xs).length > 1 then varies else
 if (checked xs).length < xs.length then withheld else stable
def value (n : Nat) : Option Nat := if n < 5 then some n else none
def code : State → Nat | withheld => 0 | single => 1 | stable => 2 | varies => 3
theorem empty_withheld : classify [] = withheld := rfl
theorem incomplete_cannot_claim_stable (a b : Option Nat) :
 classify [a,b,none] != stable := by
 cases a <;> cases b <;> simp [classify,checked,observed] <;> split <;> decide
theorem single_missing : classify [none] = withheld := rfl
theorem single_observed (g : Nat) : classify [some g] = single := by rfl
end StrengthUncertaintyAxes
def main : IO Unit := do
 for size in List.range 5 do
  for n in List.range (6^size) do
   let xs := (List.range size).map (fun i => StrengthUncertaintyAxes.value (n/(6^i)%6))
   IO.println s!"{size},{n},{StrengthUncertaintyAxes.code (StrengthUncertaintyAxes.classify xs)}"
