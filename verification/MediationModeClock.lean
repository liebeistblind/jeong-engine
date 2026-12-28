import Std
namespace MediationModeClock
inductive Mode where | point | booking
 deriving DecidableEq, BEq, Repr, Inhabited
inductive Clock where | absent | fixed | earlier | later
 deriving DecidableEq, BEq, Repr, Inhabited
open Mode Clock
def ready : Mode → Clock → Bool
 | point, absent => true
 | booking, absent => false
 | point, _ => false
 | booking, _ => true
def accepted (bundleMode requestedMode : Mode) (bundleClock requestedClock : Clock) : Bool :=
 ready bundleMode bundleClock && decide (bundleMode = requestedMode) && decide (bundleClock = requestedClock)
theorem no_mode_mix (a b : Mode) (c d : Clock) (h : a ≠ b) : accepted a b c d = false := by
 cases a <;> cases b <;> cases c <;> cases d <;> simp_all [accepted,ready]
theorem no_clock_mix (a b : Mode) (c d : Clock) (h : c ≠ d) : accepted a b c d = false := by
 cases a <;> cases b <;> cases c <;> cases d <;> simp_all [accepted,ready]
theorem explicit_booking_clock (mode : Mode) (clock : Clock) : accepted booking mode absent clock = false := by rfl
theorem point_has_no_clock (mode : Mode) (clock request : Clock) (h : clock ≠ absent) : accepted point mode clock request = false := by
 cases clock <;> simp_all [accepted,ready]
theorem matching_valid_scope (mode : Mode) (clock : Clock) : accepted mode mode clock clock = ready mode clock := by
 cases mode <;> cases clock <;> decide
def md (n : Nat) : Mode := if n == 0 then point else booking
def ck (n : Nat) : Clock := if n == 0 then absent else if n == 1 then fixed else if n == 2 then earlier else later
def main : IO Unit := do
 for a in [:2] do
  for b in [:2] do
   for c in [:4] do
    for d in [:4] do
     IO.println s!"{a} {b} {c} {d} {if accepted (md a) (md b) (ck c) (ck d) then 1 else 0}"
end MediationModeClock
def main : IO Unit := MediationModeClock.main
