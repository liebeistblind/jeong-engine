-- Symbolic phase support is a conjunction, not a new natal
-- position. A joint query is scoped under one candidate and one name assignment.
def covered (present need : Nat) : Bool := (present &&& need) == need
def coversAll (m : Nat) : List Nat → Bool
 | [] => true
 | p::ps => covered m p && coversAll m ps
def combined : List Nat → Nat
 | [] => 0
 | p::ps => p ||| combined ps
theorem coveredUnion (m a b : Nat) :
 covered m (a ||| b) = (covered m a && covered m b) := by
 apply Bool.eq_iff_iff.mpr
 simp only [Bool.and_eq_true,covered,beq_iff_eq]
 constructor
 · intro h
   constructor
   · apply Nat.eq_of_testBit_eq
     intro i
     have q := congrArg (fun n : Nat => n.testBit i) h
     simp only [Nat.testBit_and,Nat.testBit_or] at q ⊢
     cases ha : a.testBit i <;> cases hb : b.testBit i <;> cases hm : m.testBit i <;> simp_all
   · apply Nat.eq_of_testBit_eq
     intro i
     have q := congrArg (fun n : Nat => n.testBit i) h
     simp only [Nat.testBit_and,Nat.testBit_or] at q ⊢
     cases ha : a.testBit i <;> cases hb : b.testBit i <;> cases hm : m.testBit i <;> simp_all
 · rintro ⟨ha,hb⟩
   apply Nat.eq_of_testBit_eq
   intro i
   have qa := congrArg (fun n : Nat => n.testBit i) ha
   have qb := congrArg (fun n : Nat => n.testBit i) hb
   simp only [Nat.testBit_and,Nat.testBit_or] at qa qb ⊢
   cases ha : a.testBit i <;> cases hb : b.testBit i <;> cases hm : m.testBit i <;> simp_all
theorem combinedMatchesAll (m : Nat) (needs : List Nat) :
 covered m (combined needs) = coversAll m needs := by
 induction needs with
 | nil => simp [covered,combined,coversAll]
 | cons p ps ih => simp [combined,coversAll,coveredUnion,ih]
def candidateJoint (physical : Bool) (hyp : List Nat) (needs : List Nat) : Bool :=
 physical && hyp.any (fun mask => covered mask (combined needs))
theorem candidateJointDirect (physical : Bool) (hyp needs : List Nat) :
 candidateJoint physical hyp needs = (physical && hyp.any (fun mask => coversAll mask needs)) := by
 simp only [candidateJoint,combinedMatchesAll]
-- If a whole candidate does not contain the exact natal conditions, no
-- symbolic choice can manufacture a passing result.
theorem absentCandidateCannotJoint (hyp needs : List Nat) :
 candidateJoint false hyp needs = false := by simp [candidateJoint]
def main : IO Unit := do
 for p in [:32] do
  for q in [:32] do
   for r in [:4] do
    IO.println s!"{p} {q} {r} {candidateJoint true [p] [q,r]} {candidateJoint false [p] [q,r]}"
