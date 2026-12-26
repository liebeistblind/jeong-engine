inductive Tri where | no | unknown | yes
 deriving DecidableEq, Repr
open Tri
def lower : Tri → Bool | yes => true | _ => false
def upper : Tri → Bool | no => false | _ => true
def triAnd : Tri → Tri → Tri
 | no, _ => no
 | _, no => no
 | yes, yes => yes
 | _, _ => unknown
def allPaths : List Tri → Tri
 | [] => yes
 | a :: rest => triAnd a (allPaths rest)
theorem andLower (a b : Tri) : lower (triAnd a b) = (lower a && lower b) := by
 cases a <;> cases b <;> rfl
theorem andUpper (a b : Tri) : upper (triAnd a b) = (upper a && upper b) := by
 cases a <;> cases b <;> rfl
theorem groupLower (xs : List Tri) : lower (allPaths xs) = xs.all lower := by
 induction xs with
 | nil => rfl
 | cons a rest ih => simp [allPaths, andLower, ih, List.all]
theorem groupUpper (xs : List Tri) : upper (allPaths xs) = xs.all upper := by
 induction xs with
 | nil => rfl
 | cons a rest ih => simp [allPaths, andUpper, ih, List.all]
theorem sharedLower (a b : List Tri) : lower (triAnd (allPaths a) (allPaths b)) = (a.all lower && b.all lower) := by
 rw [andLower, groupLower, groupLower]
theorem sharedUpper (a b : List Tri) : upper (triAnd (allPaths a) (allPaths b)) = (a.all upper && b.all upper) := by
 rw [andUpper, groupUpper, groupUpper]
def code : Tri → Nat | no => 0 | unknown => 1 | yes => 2
def main : IO Unit := do
 for a in [no,unknown,yes] do
  for b in [no,unknown,yes] do
   for c in [no,unknown,yes] do
    for d in [no,unknown,yes] do
     for e in [no,unknown,yes] do
      for f in [no,unknown,yes] do
       let x := allPaths [a,b,c]
       let y := allPaths [d,e,f]
       IO.println s!"{code a} {code b} {code c} {code d} {code e} {code f} {code x} {code y} {code (triAnd x y)}"
