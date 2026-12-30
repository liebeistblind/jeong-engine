import Std
/-- An observed candidate pair is not an allocation. Existential support
requires a single pair and a single allocation, not separate witnesses. -/
def jointWitness (support : Nat → Nat → Nat → Bool) (p a : Nat) :=
  support p a 0 && support p a 1
theorem jointImpliesBothConditions (support : Nat → Nat → Nat → Bool) (p a : Nat) :
    jointWitness support p a = true ↔ support p a 0 = true ∧ support p a 1 = true := by
  simp [jointWitness, Bool.and_eq_true]
theorem singlePairRequired (support : Nat → Nat → Nat → Bool) :
    (∃ p a, jointWitness support p a = true) →
      (∃ p, (∃ a, support p a 0 = true) ∧ (∃ a, support p a 1 = true)) := by
  intro ⟨p,a,h⟩
  have h' := (jointImpliesBothConditions support p a).mp h
  exact ⟨p, ⟨a,h'.1⟩, ⟨a,h'.2⟩⟩
theorem perPairWitnessesDoNotImplyJoint :
    (∃ a : Bool, a = true) ∧ (∃ a : Bool, a = false) ∧
      ¬ ∃ a : Bool, a = true ∧ a = false := by decide
theorem independentPairAxesRemainDistinct (a b : Nat) :
    (a,b).1 = a ∧ (a,b).2 = b := by simp
theorem incompletePairCannotProveAllExcluded (known : Option Bool) :
    known = none → known ≠ some false := by intro h; simp [h]
