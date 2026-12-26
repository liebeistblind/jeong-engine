-- Exact occupied duration, not a score or actual event.
def pathDuration : List (Nat × Nat) → Nat → Nat
 | [],_ => 0
 | x::xs,k => (if x.1.testBit k then x.2 else 0)+pathDuration xs k
def unionDuration : List (Nat × Nat) → Nat
 | [] => 0
 | x::xs => (if x.1.testBit 0 || x.1.testBit 1 then x.2 else 0)+unionDuration xs
set_option linter.unusedSimpArgs false in
theorem pathZeroLeUnion (s : List (Nat × Nat)) : pathDuration s 0 ≤ unionDuration s := by
 induction s with
 | nil => simp [pathDuration,unionDuration]
 | cons x xs ih =>
  simp only [pathDuration,unionDuration]
  cases h:x.1.testBit 0 <;> cases k:x.1.testBit 1 <;> simp [h,k] <;> omega
theorem sameUnionNotSamePath :
 unionDuration [(1,60),(2,5)]=65 ∧ pathDuration [(1,60),(2,5)] 0=60 ∧ pathDuration [(1,60),(2,5)] 1=5 := by decide
theorem overlappingPathNotDoubleUnion :
 unionDuration [(3,5)]=5 ∧ pathDuration [(3,5)] 0+pathDuration [(3,5)] 1=10 := by decide
def main : IO Unit := do
 for a in [:4] do
  for b in [:4] do
   let rows:List (Nat × Nat):=[(a,60),(b,5)]
   IO.println s!"{a} {b} {unionDuration rows} {pathDuration rows 0} {pathDuration rows 1}"
