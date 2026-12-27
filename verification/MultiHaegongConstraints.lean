import Std
namespace MultiHaegongConstraints
abbrev Branch := Fin 12
abbrev Domain := Branch → Bool
def intersect (a b : Domain) : Domain := fun x => a x && b x
def duration (a : Domain) (periods : List (Branch × Nat)) : Nat :=
  (periods.map (fun p => if a p.1 then p.2 else 0)).sum
theorem joint_iff_each (a b : Domain) (x : Branch) :
    intersect a b x = true ↔ a x = true ∧ b x = true := by
  simp [intersect]
theorem joint_associative (a b c : Domain) (x : Branch) :
    intersect (intersect a b) c x = intersect a (intersect b c) x := by
  unfold intersect
  cases a x <;> cases b x <;> cases c x <;> decide
theorem joint_commutative (a b : Domain) (x : Branch) :
    intersect a b x = intersect b a x := by
  unfold intersect
  cases a x <;> cases b x <;> decide
theorem joint_idempotent (a : Domain) (x : Branch) :
    intersect a a x = a x := by
  unfold intersect
  cases a x <;> decide
theorem duration_monotone (a b : Domain) (ps : List (Branch × Nat))
    (h : ∀ x, a x = true → b x = true) : duration a ps ≤ duration b ps := by
  induction ps with
  | nil => simp [duration]
  | cons p ps ih =>
    have hl : (if a p.1 then p.2 else 0) ≤ (if b p.1 then p.2 else 0) := by
      cases ha : a p.1
      · simp
      · simp [h p.1 ha]
    simp only [duration, List.map_cons, List.sum_cons] at *
    omega
theorem joint_duration_left (a b : Domain) (ps : List (Branch × Nat)) :
    duration (intersect a b) ps ≤ duration a ps := by
  apply duration_monotone
  intro x h
  exact ((joint_iff_each a b x).mp h).1
theorem joint_duration_right (a b : Domain) (ps : List (Branch × Nat)) :
    duration (intersect a b) ps ≤ duration b ps := by
  apply duration_monotone
  intro x h
  exact ((joint_iff_each a b x).mp h).2
theorem empty_relaxed_has_zero_actual_duration (a : Domain) (ps : List (Branch × Nat))
    (h : ∀ x, a x = false) : duration a ps = 0 := by
  induction ps with
  | nil => simp [duration]
  | cons p ps ih =>
    simpa [duration, h] using ih
end MultiHaegongConstraints
