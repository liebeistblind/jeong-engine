-- A path can be absent even if a different endpoint is unresolved.
-- The fixed visible stem or hidden-branch identity is evaluated independently.
inductive Tri where | no | unknown | yes deriving DecidableEq, Repr
open Tri
def refined (observed stable possible : Bool) : Tri :=
 if observed then yes else if stable || !possible then no else unknown
def upper : Tri → Bool | no => false | _ => true
def lower : Tri → Bool | yes => true | _ => false
def agrees (visible : Bool) (stem branch wantStem wantBranch : Nat) : Bool :=
 if visible then stem == wantStem else branch == wantBranch
theorem knownContradiction (visible : Bool) (s b es eb : Nat)
 (h : agrees visible s b es eb = false) :
 refined false false (agrees visible s b es eb) = no := by simp [refined,h]
theorem noFalseConfirmation (stable possible : Bool) :
 lower (refined false stable possible) = false := by cases stable <;> cases possible <;> rfl
theorem conditionalPreserved : refined false false true = unknown := by rfl
theorem upperSound (actual observed stable possible : Bool)
 (hPresent : actual = true → observed = true ∨ (stable = false ∧ possible = true)) :
 actual = true → upper (refined observed stable possible) = true := by
 cases actual <;> cases observed <;> cases stable <;> cases possible <;>
   simp_all [upper,refined]
def main : IO Unit := do
 for stem in [:10] do
  for branch in [:12] do
   if stem%2 == branch%2 then
    for wantStem in [:10] do
     for wantBranch in [:12] do
      if wantStem%2 == wantBranch%2 then
       for visible in [true,false] do
        let m := agrees visible stem branch wantStem wantBranch
        IO.println s!"{stem} {branch} {wantStem} {wantBranch} {if visible then 1 else 0} {if m then 1 else 0}"
