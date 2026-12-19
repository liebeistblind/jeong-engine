import Std

namespace JeongPairedDate

inductive Bucket where
  | shared | firstOnly | secondOnly | neither
  deriving DecidableEq, Repr

def partition (first second : Bool) : Bucket :=
  match first, second with
  | true, true => .shared
  | true, false => .firstOnly
  | false, true => .secondOnly
  | false, false => .neither

theorem shared_iff (first second : Bool) :
    partition first second = .shared ↔ first = true ∧ second = true := by
  cases first <;> cases second <;> decide

theorem first_only_iff (first second : Bool) :
    partition first second = .firstOnly ↔ first = true ∧ second = false := by
  cases first <;> cases second <;> decide

theorem second_only_iff (first second : Bool) :
    partition first second = .secondOnly ↔ first = false ∧ second = true := by
  cases first <;> cases second <;> decide

theorem neither_iff (first second : Bool) :
    partition first second = .neither ↔ first = false ∧ second = false := by
  cases first <;> cases second <;> decide

/-- A shared rule requires a single witness in the candidate list, not two
    independent candidate branches. The proof is about this rule model only. -/
theorem one_shared_witness {α : Type} (branches : List α) (first second : α → Bool) :
    (∃ b ∈ branches, partition (first b) (second b) = .shared) ↔
      ∃ b ∈ branches, first b = true ∧ second b = true := by
  constructor
  · rintro ⟨b, hb, h⟩
    exact ⟨b, hb, (shared_iff (first b) (second b)).mp h⟩
  · rintro ⟨b, hb, h⟩
    exact ⟨b, hb, (shared_iff (first b) (second b)).mpr h⟩

theorem distinct_possibilities_are_not_shared :
    (∃ b : Bool, b = true) ∧ (∃ b : Bool, !b = true) ∧
      ¬ (∃ b : Bool, partition b (!b) = .shared) := by
  exact ⟨⟨true, rfl⟩, ⟨false, rfl⟩, by
    rintro ⟨b, h⟩
    cases b <;> contradiction⟩

def label : Bucket → String
  | .shared => "shared"
  | .firstOnly => "firstOnly"
  | .secondOnly => "secondOnly"
  | .neither => "neither"

end JeongPairedDate

def main : IO Unit := do
  for first in [false, true] do
    for second in [false, true] do
      IO.println s!"{first},{second},{JeongPairedDate.label (JeongPairedDate.partition first second)}"
