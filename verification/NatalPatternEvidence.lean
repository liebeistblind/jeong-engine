import Std
/-- Arithmetic Ten God code only, not a Gyeokguk selection theorem. -/
def roleCode (day target : Fin 10) : Nat :=
  ((target.val / 2 + 5 - day.val / 2) % 5) * 2 +
  (if day.val % 2 = target.val % 2 then 0 else 1)

theorem roleBound : ∀ d t : Fin 10, roleCode d t < 10 := by decide
theorem roleInjective : ∀ d t u : Fin 10, roleCode d t = roleCode d u → t = u := by decide
theorem peerFamilyOnlySamePhase : ∀ d t : Fin 10, roleCode d t < 2 ↔ d.val / 2 = t.val / 2 := by decide
theorem selfIsPeer : ∀ d : Fin 10, roleCode d d = 0 := by decide

/-- Owner-plan proposal gate. Its truth is mechanical, not historical attestation. -/
def eligible (role : Nat) (carryExcluded visible : Bool) : Bool :=
  decide (2 ≤ role ∧ role < 10) && !carryExcluded && visible

theorem missingExactExposureNoCandidate (r : Nat) (excluded : Bool) :
    eligible r excluded false = false := by simp [eligible]
theorem proposedCarryoverExcluded (r : Nat) (visible : Bool) :
    eligible r true visible = false := by simp [eligible]
theorem noPeerRegularCandidate (r : Nat) (h : r < 2) (excluded visible : Bool) :
    eligible r excluded visible = false := by
  unfold eligible
  have q : ¬ 2 ≤ r := by omega
  simp [q]
