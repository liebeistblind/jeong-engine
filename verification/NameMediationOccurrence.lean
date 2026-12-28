import Std
namespace NameMediationOccurrence
inductive State where | supported | excluded | unresolved
 deriving DecidableEq, BEq, Repr, Inhabited
open State
def combine : State → State → State
 | excluded, _ => excluded
 | _, excluded => excluded
 | supported, supported => supported
 | _, _ => unresolved
def condition (required candidate : Nat) (pair : Bool) (direction : State) : State :=
 if !pair || required != candidate then excluded else direction
theorem wrong_symbolic_phase (r c : Nat) (p : Bool) (s : State) (h : r ≠ c) :
 condition r c p s = excluded := by simp [condition,h]
theorem missing_natal_pair (r c : Nat) (s : State) :
 condition r c false s = excluded := by simp [condition]
theorem condition_support (r c : Nat) (p : Bool) (s : State) :
 condition r c p s = supported ↔ r = c ∧ p = true ∧ s = supported := by
 cases p <;> by_cases h : r = c <;> simp [condition,h]
theorem no_cross_phase (r1 r2 c : Nat) (p1 p2 : Bool) (s1 s2 : State) (h : r1 ≠ r2) :
 combine (condition r1 c p1 s1) (condition r2 c p2 s2) ≠ supported := by
 by_cases h1 : r1 = c
 · have h2 : r2 ≠ c := by intro e; exact h (h1.trans e.symm)
   rw [wrong_symbolic_phase r2 c p2 s2 h2]
   cases condition r1 c p1 s1 <;> decide
 · rw [wrong_symbolic_phase r1 c p1 s1 h1]
   cases condition r2 c p2 s2 <;> decide
def st (n : Nat) : State := if n == 0 then supported else if n == 1 then excluded else unresolved
def code : State → Nat | supported => 0 | excluded => 1 | unresolved => 2
def main : IO Unit := do
 for r1 in [:5] do
  for r2 in [:5] do
   for c in [:5] do
    for p1 in [:2] do
     for p2 in [:2] do
      for a in [:3] do
       for b in [:3] do
        let x := condition r1 c (p1 == 1) (st a)
        let y := condition r2 c (p2 == 1) (st b)
        IO.println s!"{r1} {r2} {c} {p1} {p2} {a} {b} {code x} {code y} {code (combine x y)}"
end NameMediationOccurrence
def main : IO Unit := NameMediationOccurrence.main
