-- Exact membership under arbitrarily many factorized whole-chart constraints.
structure Product where
 a : Nat
 b : Nat
 deriving Repr
def contains (p : Product) (i j : Nat) := p.a.testBit i && p.b.testBit j
def intersect (p q : Product) : Product := ⟨p.a &&& q.a,p.b &&& q.b⟩
def intersectAll (p : Product) : List Product → Product
 | [] => p
 | q::qs => intersectAll (intersect p q) qs
theorem intersectMembership (p q : Product) (i j : Nat) : contains (intersect p q) i j = (contains p i j && contains q i j) := by
 simp only [contains,intersect,Nat.testBit_and]
 cases h₁:p.a.testBit i <;> cases h₂:p.b.testBit j <;> cases h₃:q.a.testBit i <;> cases h₄:q.b.testBit j <;> decide
theorem conjunctionMembership (p : Product) (qs : List Product) (i j : Nat) :
 contains (intersectAll p qs) i j = (contains p i j && qs.all fun q => contains q i j) := by
 induction qs generalizing p with
 | nil => simp [intersectAll]
 | cons q qs ih => simp [intersectAll, ih, intersectMembership, Bool.and_assoc]
theorem noPairFromAlreadyAbsentPrefix (p : Product) (qs : List Product) (i j : Nat)
 (h : contains p i j = false) : contains (intersectAll p qs) i j = false := by
 rw [conjunctionMembership,h];rfl
theorem reportedJointImpliesEachCondition (p : Product) (qs : List Product) (i j : Nat)
 (h : contains (intersectAll p qs) i j = true) : qs.all (fun q => contains q i j) = true := by
 rw [conjunctionMembership] at h
 cases hp : contains p i j with
 | false => simp [hp] at h
 | true => simpa [hp] using h
def main : IO Unit := do
 for a in [:4] do
  for b in [:4] do
   for c in [:4] do
    for d in [:4] do
     for e in [:4] do
      for f in [:4] do
       let q:=intersectAll ⟨a,b⟩ [⟨c,d⟩,⟨e,f⟩]
       IO.println s!"{a} {b} {c} {d} {e} {f} {q.a} {q.b}"
