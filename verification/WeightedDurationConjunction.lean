set_option linter.unusedSimpArgs false
-- Every shared elapsed slice belongs to each individual mask. Weights are
-- actual nonnegative elapsed durations, not occurrence counts or predictions.
def weight (m : Nat) : List (Nat × Nat) → Nat
 | [] => 0
 | (i,w)::xs => (if m.testBit i then w else 0)+weight m xs
def subsetMask (a b : Nat) := ∀ i, a.testBit i = true → b.testBit i = true
theorem subsetWeight (a b : Nat) (h : subsetMask a b) (xs : List (Nat × Nat)) : weight a xs ≤ weight b xs := by
 induction xs with
 | nil => simp [weight]
 | cons x rest ih =>
  simp only [weight]
  cases ha : a.testBit x.1 with
  | false => simp [ha]; split <;> omega
  | true => have hb := h x.1 ha; simp [ha,hb]; exact ih
theorem intersectionSubsetLeft (a b : Nat) : subsetMask (a &&& b) a := by
 intro i h
 rw [Nat.testBit_and] at h
 cases ha : a.testBit i with
 | false => simp [ha] at h
 | true => rfl
theorem intersectionSubsetRight (a b : Nat) : subsetMask (a &&& b) b := by
 intro i h
 rw [Nat.testBit_and] at h
 cases hb : b.testBit i with
 | false => simp [hb] at h
 | true => rfl
theorem intersectionWeightLeft (a b : Nat) (xs : List (Nat × Nat)) : weight (a &&& b) xs ≤ weight a xs := subsetWeight _ _ (intersectionSubsetLeft a b) xs
theorem intersectionWeightRight (a b : Nat) (xs : List (Nat × Nat)) : weight (a &&& b) xs ≤ weight b xs := subsetWeight _ _ (intersectionSubsetRight a b) xs
def conjunction (initial : Nat) : List Nat → Nat
 | [] => initial
 | m::ms => conjunction (initial &&& m) ms
theorem conjunctionWeightInitial (initial : Nat) (ms : List Nat) (xs : List (Nat × Nat)) : weight (conjunction initial ms) xs ≤ weight initial xs := by
 induction ms generalizing initial with
 | nil => simp [conjunction]
 | cons m ms ih => exact Nat.le_trans (ih (initial &&& m)) (intersectionWeightLeft initial m xs)
theorem conjunctionWeightEach (initial : Nat) (ms : List Nat) (xs : List (Nat × Nat)) (m : Nat) (h : m ∈ ms) : weight (conjunction initial ms) xs ≤ weight m xs := by
 induction ms generalizing initial with
 | nil => simp at h
 | cons q qs ih =>
  simp only [List.mem_cons] at h
  rcases h with h | h
  · subst q; exact Nat.le_trans (conjunctionWeightInitial (initial &&& m) qs xs) (intersectionWeightRight initial m xs)
  · exact ih (initial &&& q) h

def main : IO Unit := do
 let weights:List (Nat × Nat):=[(0,2),(1,5),(2,7)]
 for a in [:8] do
  for b in [:8] do
   for c in [:8] do
    IO.println s!"{a} {b} {c} {weight (conjunction 7 [a,b,c]) weights}"
