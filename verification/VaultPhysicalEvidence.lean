import Std
namespace VaultPhysicalEvidence
-- Equal sign labels at distinct positions do not make the physical positions equal.
structure Witness where
 position : Nat
 sign : Nat
 deriving DecidableEq
theorem repeated_sign_distinct_witness (a b : Witness)
    (h : a.position ≠ b.position) : a ≠ b := by
 intro e
 apply h
 exact congrArg Witness.position e
-- Retaining evidence outside the selected physical target is a partition.
def atTarget (target : Nat) (w : Witness) : Bool := w.position == target
def outsideTarget (target : Nat) (xs : List Witness) : List Witness :=
 xs.filter (fun w => !atTarget target w)
theorem outside_never_at_target (t : Nat) (xs : List Witness) (w : Witness)
    (h : w ∈ outsideTarget t xs) : atTarget t w = false := by
 simp [outsideTarget] at h
 exact h.2
theorem outside_is_original (t : Nat) (xs : List Witness) (w : Witness)
    (h : w ∈ outsideTarget t xs) : w ∈ xs := by
 simp [outsideTarget] at h
 exact h.1
-- A possible clash and a possible punishment need not occur on one complete chart.
def roster : List (Bool × Bool) := [(true,false),(false,true)]
theorem separate_not_joint :
    (∃ row ∈ roster, row.1 = true) ∧
    (∃ row ∈ roster, row.2 = true) ∧
    ¬ (∃ row ∈ roster, row.1 = true ∧ row.2 = true) := by decide
end VaultPhysicalEvidence
