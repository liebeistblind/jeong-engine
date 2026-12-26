-- Proof: once a direction-specific same-term model has a monotone
-- integer period order, equality at both endpoints fixes the whole interval.
theorem stableOnMonotoneInterval (f : Nat → Nat) (mono : ∀ x y, x ≤ y → f x ≤ f y) (a b x : Nat)
 (left : a ≤ x) (right : x ≤ b) (same : f a = f b) : f x = f a := by
 have h₁ := mono a x left
 have h₂ := mono x b right
 omega

theorem stableOnAntitoneInterval (f : Nat → Nat) (anti : ∀ x y, x ≤ y → f y ≤ f x) (a b x : Nat)
 (left : a ≤ x) (right : x ≤ b) (same : f a = f b) : f x = f a := by
 have h₁ := anti a x left
 have h₂ := anti x b right
 omega

-- If the edge is between endpoint bounds, the stable intervals are disjoint
-- from the withheld middle, and the exact three lengths add once.
theorem partitionAtUncertainEdge (start low high finish : Nat)
 (h₁ : start ≤ low) (h₂ : low ≤ high) (h₃ : high ≤ finish) :
   (low-start) + (high-low) + (finish-high) = finish-start := by omega

-- Abstract endpoint states: 0 current, 1 before first, 2 before birth,
-- 3 after finite coverage, 4 another unresolved state, 5 unavailable.
def recordedStatus (p q po qo ps qs : Nat) : Nat :=
 if p == 5 || q == 5 then 5
 else if p == 0 && q == 0 && po == qo && ps == qs then 0
 else if p != q || (p == 0 && (po != qo || ps != qs)) then 4
 else if p == 1 then 1 else if p == 2 then 2 else if p == 3 then 3 else 5

theorem sameCurrent (o s : Nat) : recordedStatus 0 0 o o s s = 0 := by
 simp [recordedStatus]
theorem outsideCoverage : recordedStatus 3 3 0 0 0 0 = 3 := by decide
theorem unavailable (q o p s t : Nat) : recordedStatus 5 q o p s t = 5 := by
 simp [recordedStatus]

def main : IO Unit := do
 for p in [:6] do
  for q in [:6] do
   for po in [:2] do
    for qo in [:2] do
     for ps in [:2] do
      for qs in [:2] do
       IO.println s!"{p} {q} {po} {qo} {ps} {qs} {recordedStatus p q po qo ps qs}"
