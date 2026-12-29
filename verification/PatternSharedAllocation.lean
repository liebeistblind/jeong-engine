import Std
/-- The ten stems have one complement in the stipulated combination graph. -/
def paired (a b : Fin 10) : Prop := (a.val + 5) % 10 = b.val
theorem complementUnique (a b c : Fin 10) (h : paired a b) (k : paired a c) : b = c := by
  unfold paired at h k
  exact Fin.ext (h.symm.trans k)
theorem complementSymmetric (a b : Fin 10) (h : paired a b) : paired b a := by
  unfold paired at *
  omega
theorem noSelfComplement (a : Fin 10) : ¬ paired a a := by
  unfold paired
  omega
/-- For distinct physical stems, edges cannot share a vertex. -/
theorem noTwoEdgesAtDistinctNeighbors (a b c : Fin 10) (n : b ≠ c) :
    ¬ (paired a b ∧ paired a c) := by
  intro h
  exact n (complementUnique a b c h.1 h.2)
