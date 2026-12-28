import Std
namespace SampledOccupiedEdges
def duration (a b : Nat) := b - a
theorem adjacent_duration (a b c : Nat) (ha : a ≤ b) (hb : b ≤ c) :
  duration a b + duration b c = duration a c := by unfold duration; omega
theorem half_open_boundary_exclusive (a b c t : Nat) :
    ¬ ((a ≤ t ∧ t < b) ∧ (b ≤ t ∧ t < c)) := by omega
theorem half_open_split (a b c t : Nat) (ha : a ≤ b) (hb : b ≤ c) :
    (a ≤ t ∧ t < c) ↔ (a ≤ t ∧ t < b) ∨ (b ≤ t ∧ t < c) := by omega
theorem same_path_duration (a b x y : Nat) (h : a = x ∧ b = y) :
    duration a b = duration x y := by cases h; simp_all
end SampledOccupiedEdges
