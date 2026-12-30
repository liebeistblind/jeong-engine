import Std
/-- Distinct bookings may have separate witnesses, but must use one fixed
birth offset for their joint conjunction. -/
def bookingAnd (f : Nat → Nat → Bool) (o : Nat) : Bool := f o 0 && f o 1
theorem oneOffsetBothBookings (f : Nat → Nat → Bool) (o : Nat) :
    bookingAnd f o = true ↔ f o 0 = true ∧ f o 1 = true := by simp [bookingAnd,Bool.and_eq_true]
theorem nonoverlapBookingThresholds (a b o : Nat) (h : a < b) :
    ¬ (o < a ∧ b ≤ o) := by omega
theorem completePartition (a b c : Nat) (h₁ : a ≤ b) (h₂ : b ≤ c) :
    (b-a)+(c-b)=c-a := by omega
inductive BState where | yes | no | pending deriving DecidableEq
def jointState (x y : BState) : BState :=
  if x = .no ∨ y = .no then .no else if x = .yes ∧ y = .yes then .yes else .pending
theorem pendingDoesNotEstablishExclusion : jointState .yes .pending = .pending := by decide
theorem noBlocksPending : jointState .no .pending = .no := by decide
