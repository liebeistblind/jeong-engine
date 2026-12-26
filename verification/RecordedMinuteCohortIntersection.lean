-- A modeled birth minute uses half-open integer offset intervals.
def holds (r : Nat × Nat) (x : Nat) : Prop := r.1 ≤ x ∧ x < r.2
def intersect (a b : Nat × Nat) : Option (Nat × Nat) :=
 let lo := max a.1 b.1
 let hi := min a.2 b.2
 if lo < hi then some (lo,hi) else none

theorem intersectionCorrect (a b : Nat × Nat) (x : Nat) :
 (match intersect a b with | some r => holds r x | none => False) ↔ holds a x ∧ holds b x := by
  by_cases h : max a.1 b.1 < min a.2 b.2
  · simp [intersect,h,holds]; omega
  · simp [intersect,h,holds]; omega

-- When a finishes first, no later interval of b can still intersect a.
theorem skipLeftSafe (a b later : Nat × Nat) (x : Nat)
 (h : a.2 ≤ b.2) (ordered : b.2 ≤ later.1) :
 ¬ (holds a x ∧ holds later x) := by
  unfold holds
  omega

theorem skipRightSafe (a b later : Nat × Nat) (x : Nat)
 (h : b.2 ≤ a.2) (ordered : a.2 ≤ later.1) :
 ¬ (holds b x ∧ holds later x) := by
  unfold holds
  omega

theorem equalEndSafe (a b later : Nat × Nat) (x : Nat)
 (h : a.2 = b.2) (ordered : b.2 ≤ later.1) :
 ¬ (holds a x ∧ holds later x) := by
  unfold holds
  omega

def main : IO Unit := do
 for a in [:8] do
  for b in [a+1:9] do
   for c in [:8] do
    for d in [c+1:9] do
     match intersect (a,b) (c,d) with
     | none => IO.println s!"{a} {b} {c} {d} -1 -1"
     | some (lo,hi) => IO.println s!"{a} {b} {c} {d} {lo} {hi}"
