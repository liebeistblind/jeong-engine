import Std
namespace TemporalBranchAllocation
-- Rank ordering on at most four disjoint events across eight slots.
-- Pure arithmetic under the explicit proposed policy, not an actual
-- physical or interpretive outcome.
def score (a b c d e : Nat) : Nat := 625*a + 125*b + 25*c + 5*d + e
theorem clash_priority (a b c d e a' b' c' d' e' : Nat)
    (h : a' < a) (hb : b' ≤ 4) (hc : c' ≤ 4) (hd : d' ≤ 4) (he : e' ≤ 4) :
    score a' b' c' d' e' < score a b c d e := by
  simp [score]
  omega
theorem full_group_priority (a b c d e b' c' d' e' : Nat)
    (h : b' < b) (hc : c' ≤ 4) (hd : d' ≤ 4) (he : e' ≤ 4) :
    score a b' c' d' e' < score a b c d e := by
  simp [score]
  omega
theorem punishment_priority (a b c d e c' d' e' : Nat)
    (h : c' < c) (hd : d' ≤ 4) (he : e' ≤ 4) :
    score a b c' d' e' < score a b c d e := by
  simp [score]
  omega
theorem harmony_priority (a b c d e d' e' : Nat)
    (h : d' < d) (he : e' ≤ 4) :
    score a b c d' e' < score a b c d e := by
  simp [score]
  omega

-- Synthetic roster natal Ja/Ja/O/O and observed Ja/Ja/O/O.
-- Every complete ranked cross-clash assignment picks one of two bijections
-- in each independent bipartite component, so 2×2 choices are preserved.
abbrev Edge := Nat × Nat
def allocate (a b : Bool) : List Edge :=
  (if a then [(0,6),(1,7)] else [(0,7),(1,6)]) ++
  (if b then [(2,4),(3,5)] else [(2,5),(3,4)])
def optima : List (List Edge) :=
  [allocate false false, allocate false true, allocate true false, allocate true true]
def used (a : List Edge) : List Nat := a.flatMap (fun x => [x.1,x.2])
theorem four_distinct_allocations : optima.length = 4 ∧ optima.Nodup := by decide
theorem all_slots_once : ∀ a ∈ optima, (used a).length = 8 ∧ (used a).Nodup := by decide
theorem all_edges_cross : ∀ a ∈ optima, ∀ e ∈ a, e.1 < 4 ∧ 4 ≤ e.2 ∧ e.2 < 8 := by decide
theorem same_physical_slot_conflict :
    (∃ a ∈ optima, (0,6) ∈ a) ∧
    (∃ a ∈ optima, (0,7) ∈ a) ∧
    ¬ (∃ a ∈ optima, (0,6) ∈ a ∧ (0,7) ∈ a) := by decide
-- Two condition labels inspecting exactly the same physical event do not
-- imply two distinct events are required.
theorem alias_is_one_requirement (a : List Edge) (e : Edge) :
    (e ∈ a ∧ e ∈ a) ↔ e ∈ a := by simp
-- Whole birth candidate, one period option, one allocation jointly bind evidence.
-- Two individually supported observations on different options cannot be joined.
def support : List (Nat × Bool × Bool) := [(0,true,false),(1,false,true)]
theorem separate_period_options_not_joint :
    (∃ a ∈ support, a.2.1 = true) ∧
    (∃ a ∈ support, a.2.2 = true) ∧
    ¬ (∃ a ∈ support, a.2.1 = true ∧ a.2.2 = true) := by decide
end TemporalBranchAllocation
