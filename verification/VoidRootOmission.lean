import Std
namespace VoidRootOmission
def omitted (q : List Nat) (slot : Nat) : Bool := q.contains slot
def retained (q : List Nat) (slots : List Nat) := slots.filter (fun s => !omitted q s)
theorem duplicate_target_no_extra_omission (a : Nat) (q slots : List Nat) :
    retained (a :: a :: q) slots = retained (a :: q) slots := by
  simp [retained,omitted,List.contains_cons, Bool.or_assoc, Bool.or_self]
theorem retained_never_omitted (q slots : List Nat) (s : Nat) (h : s ∈ retained q slots) :
    omitted q s = false := by
  simp [retained] at h
  exact h.2
theorem retained_from_original (q slots : List Nat) (s : Nat) (h : s ∈ retained q slots) : s ∈ slots := by
  simp [retained] at h
  exact h.1
theorem empty_hypothesis_preserves_roster (slots : List Nat) : retained [] slots = slots := by simp [retained,omitted]
end VoidRootOmission
