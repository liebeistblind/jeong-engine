import Std

/- Bounds for a finite list of checks with unknown entries. The completion
   relation is deliberately abstract: it does not assign real chart signs. -/
namespace JeongActivation

def knownHits : List (Option Bool) → Nat
  | [] => 0
  | some true :: xs => 1 + knownHits xs
  | _ :: xs => knownHits xs

def unknown : List (Option Bool) → Nat
  | [] => 0
  | none :: xs => 1 + unknown xs
  | some _ :: xs => unknown xs

def hits : List Bool → Nat
  | [] => 0
  | true :: xs => 1 + hits xs
  | false :: xs => hits xs

inductive Completion : List (Option Bool) → List Bool → Prop
  | empty : Completion [] []
  | known {xs ys} (v : Bool) : Completion xs ys → Completion (some v :: xs) (v :: ys)
  | unresolved {xs ys} (v : Bool) : Completion xs ys → Completion (none :: xs) (v :: ys)

theorem every_completion_within_bounds {xs : List (Option Bool)} {ys : List Bool}
    (h : Completion xs ys) :
    knownHits xs ≤ hits ys ∧ hits ys ≤ knownHits xs + unknown xs := by
  induction h with
  | empty => decide
  | known v _ ih =>
    cases v <;> simp [knownHits, unknown, hits] at * <;> omega
  | unresolved v _ ih =>
    cases v <;> simp [knownHits, unknown, hits] at * <;> omega

theorem no_unresolved_checks_means_exact {xs : List (Option Bool)} {ys : List Bool}
    (h : Completion xs ys) (allKnown : unknown xs = 0) : hits ys = knownHits xs := by
  have hBounds := every_completion_within_bounds h
  omega

end JeongActivation

def checksFromCode : Nat → Nat → List (Option Bool)
  | 0, _ => []
  | n+1, code =>
      (match code % 3 with
       | 0 => none
       | 1 => some false
       | _ => some true) :: checksFromCode n (code / 3)

def main : IO Unit := do
  for code in [:6561] do
    let checks := checksFromCode 8 code
    IO.println s!"{code},{JeongActivation.knownHits checks},{JeongActivation.unknown checks}"
