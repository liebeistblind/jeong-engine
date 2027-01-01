import Std
/-- Returning a cached value is valid only for the same exact key.
Each independently prepared input has its own cache. -/
theorem equalKeySameValue {α β : Type} (f : α → β) (a b : α)
    (h : a=b) : f a=f b := by rw [h]
theorem sameQueryRepeat {α β : Type} (f : α → β) (a : α) :
    f a=f a := rfl
theorem distinctProfileKey (a b : Nat) (h : a ≠ b) : (a,0) ≠ (b,0) := by simpa
theorem distinctOwnerKey (a b : Nat) (h : a ≠ b) : (0,a) ≠ (0,b) := by simpa
theorem exactPairKey (a b c d : Nat) (h : (a,b)=(c,d)) : a=c ∧ b=d := by simpa using h
