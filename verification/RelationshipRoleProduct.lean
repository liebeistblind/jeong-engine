-- Pure exact product membership for two independent candidate domains.
structure Product where
 a : Nat
 b : Nat
 deriving Repr
def contains (p : Product) (i j : Nat) := p.a.testBit i && p.b.testBit j
def intersect (p q : Product) : Product := ⟨p.a &&& q.a,p.b &&& q.b⟩
theorem productMembershipExact (p q : Product) (i j : Nat) :
 contains (intersect p q) i j = (contains p i j && contains q i j) := by
 simp only [contains,intersect,Nat.testBit_and]
 cases h₁:p.a.testBit i <;> cases h₂:p.b.testBit j <;> cases h₃:q.a.testBit i <;> cases h₄:q.b.testBit j <;> decide
theorem commonSeparateARequiresSeparatePair :
 contains (intersect ⟨1,3⟩ ⟨2,3⟩) 0 0 = false := by decide
theorem commonSeparateBRequiresSeparatePair :
 contains (intersect ⟨3,1⟩ ⟨3,2⟩) 0 0 = false := by decide
theorem matchingWholePair :
 contains (intersect ⟨3,2⟩ ⟨2,3⟩) 1 1 = true := by decide
def main : IO Unit := do
 for a in [:4] do
  for b in [:4] do
   for c in [:4] do
    for d in [:4] do
     let x:=intersect ⟨a,b⟩ ⟨c,d⟩
     IO.println s!"{a} {b} {c} {d} {x.a} {x.b}"
