import Std
/-- Occupied duration and birth-offset coverage are different quantities. -/
structure BookingScope where
  birthOffsetMs : Nat
  occupiedMs : Nat
theorem birthOffsetProjection (b o : Nat) :
    (BookingScope.mk b o).birthOffsetMs = b := rfl
theorem occupiedProjection (b o : Nat) :
    (BookingScope.mk b o).occupiedMs = o := rfl
def witnessJoint (f : Nat → Nat → Bool) (i : Nat) := f i 0 && f i 1
theorem sameOffsetRequired (f : Nat → Nat → Bool) (i : Nat) :
    witnessJoint f i = true ↔ f i 0 = true ∧ f i 1 = true := by simp [witnessJoint,Bool.and_eq_true]
theorem disjointWitnesses (a b i : Nat) (h : a < b) :
    ¬(i < a ∧ b ≤ i) := by omega
theorem threeSlicesSum (a b : Nat) (h₁ : a ≤ b) (h₂ : b ≤ 60000) :
    a + (b-a) + (60000-b) = 60000 := by omega
