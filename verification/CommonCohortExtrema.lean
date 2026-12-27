-- Private mathematical research: ordered model offsets form a finite
-- set. A common subset keeps only alternatives satisfying all windows.
-- This is a symbolic model, not a probability distribution.
def modelFlip (n i : Nat) := n - 1 - i
def count := 8
def accepted (m i : Nat) := m.testBit i
def allowed (a b i : Nat) := accepted a i && accepted b i
def duration (edge lo hi : Nat) := min (hi-lo) (edge-lo)
def incoming (edge lo hi : Nat) := hi - max lo (min hi edge)
def range (xs : List Nat) : Nat × Nat :=
 (xs.foldl min (xs.headD 0),xs.foldl max 0)
theorem commonMembership (a b i : Nat) :
 allowed a b i = (a.testBit i && b.testBit i) := by rfl
theorem reverseInvolution (i : Nat) (h : i < count) :
 modelFlip count (modelFlip count i) = i := by simp [modelFlip,count] at *; omega
-- For monotone clipped contributions, extrema on a feasible set can be
-- read at the earliest and latest actual feasible edge. Enumerate domains
-- independently over bit masks; conditional empty is represented separately.
def main : IO Unit := do
 for a in [:256] do
  for b in [:256] do
   let offsets := (List.range count).filter (allowed a b)
   let old := offsets.map (fun i => duration (i*2) 3 12)
   let new := offsets.map (fun i => incoming (i*2) 5 13)
   let r := range old
   let s := range new
   IO.println s!"{a} {b} {if offsets.isEmpty then 0 else 1} {r.1} {r.2} {s.1} {s.2}"
