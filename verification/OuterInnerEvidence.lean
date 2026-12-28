import Std
namespace OuterInnerEvidence
abbrev Stem := Fin 10
abbrev Phase := Fin 5
def phase (s : Stem) : Phase := ⟨s.val / 2, by have h := s.isLt; omega⟩
def polarity (s : Stem) : Bool := s.val % 2 == 0
def exact (outer inner : Stem) : Bool := outer == inner
def oppositeSamePhase (outer inner : Stem) : Bool := phase outer == phase inner && polarity outer != polarity inner
-- Same phase alone is not the same stem or the same day-relative role.
theorem exact_implies_same_phase : ∀ a b : Stem, exact a b = true → phase a = phase b := by decide
theorem exact_excludes_opposite : ∀ a b : Stem, exact a b = true → oppositeSamePhase a b = false := by decide
theorem same_phase_partition : ∀ a b : Stem, phase a = phase b → (exact a b = true ∨ oppositeSamePhase a b = true) := by decide
theorem same_phase_polarity_is_exact : ∀ a b : Stem, phase a = phase b → polarity a = polarity b → a = b := by decide
-- A distinct chart candidate is not a witness for the other candidate.
def together (a b : Bool) : Bool := a && b
theorem joint_implies_each : ∀ a b : Bool, together a b = true → a = true ∧ b = true := by decide
theorem separate_candidates_not_joint : ([(true,false),(false,true)] : List (Bool × Bool)).any (fun x => x.1) = true ∧ ([(true,false),(false,true)] : List (Bool × Bool)).any (fun x => x.2) = true ∧ ([(true,false),(false,true)] : List (Bool × Bool)).any (fun x => together x.1 x.2) = false := by decide
-- Branch convention (Ja onward), compared to the actual principal stem index.
def principalStemIndex (b : Fin 12) : Nat := ([9,5,0,1,4,2,3,5,6,7,4,8] : List Nat)[b.val]!
def reversed (b : Fin 12) : Bool := (b.val % 2 == 0) != (principalStemIndex b % 2 == 0)
theorem reversed_exact_four : ∀ b : Fin 12, reversed b = true ↔ b.val = 0 ∨ b.val = 5 ∨ b.val = 6 ∨ b.val = 11 := by decide
end OuterInnerEvidence
