import Std
/-- Complete-domain cause distinctions: a pair is a candidate, an allocation
is a witness inside one candidate. Neither count is a probability. -/
def separate (individual : Nat → Nat → Bool) (candidate : Nat) : Bool :=
  individual candidate 0 && individual candidate 1
def candidateWitness (individual : Nat → Nat → Bool) (a : Nat) : Prop :=
  individual a 0 = true ∧ individual a 1 = true
theorem sameCandidateRequiresBoth (individual : Nat → Nat → Bool) (a : Nat) :
    separate individual a = true ↔ candidateWitness individual a := by
  simp [separate, candidateWitness, Bool.and_eq_true]
theorem differentCandidateBases (individual : Bool → Bool → Bool)
    (h : ∀ a : Bool, ¬ (individual a false = true ∧ individual a true = true)) :
    ¬ ∃ a : Bool, individual a false = true ∧ individual a true = true := by
  intro ⟨a,ha⟩; exact h a ha
theorem differentAllocationsCanEachSupportNoJoint :
    (∃ a : Bool, a = true) ∧ (∃ a : Bool, a = false) ∧
      ¬ (∃ a : Bool, a = true ∧ a = false) := by decide
inductive Check where | missing | excluded | supported deriving DecidableEq
def checkedComplete (cells : List Check) : Bool := cells.all (· != .missing)
theorem missingCellPreventsComplete (xs ys : List Check) :
    checkedComplete (xs ++ [.missing] ++ ys) = false := by
  simp [checkedComplete, List.all_append]
theorem actualJointRequiresSameWitness (left right : Nat → Bool) :
    (∃ n, left n && right n = true) → (∃ n, left n = true ∧ right n = true) := by
  intro ⟨n,h⟩
  refine ⟨n, ?_⟩
  cases hL : left n <;> cases hR : right n <;> simp_all
