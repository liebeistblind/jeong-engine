-- Three target branches in a complete chart; no claim about birth probabilities.
structure Roster where
  first : Bool
  second : Bool
  third : Bool
  deriving DecidableEq

def complete (x : Roster) : Bool := x.first && x.second && x.third
def complement (x y : Roster) : Bool :=
  (!x.first && x.second && x.third && y.first) ||
  (x.first && !x.second && x.third && y.second) ||
  (x.first && x.second && !x.third && y.third)
def origin (x y : Roster) : Nat :=
  if complete x then 0 else if complement x y then 1 else 2

theorem alreadyNatalIff (x y : Roster) : origin x y = 0 ↔ complete x = true := by
  cases x with | mk a b c =>
    cases y with | mk d e f =>
      cases a <;> cases b <;> cases c <;> cases d <;> cases e <;> cases f <;> decide

theorem partnerCompletesIff (x y : Roster) :
    origin x y = 1 ↔ complete x = false ∧ complement x y = true := by
  cases x with | mk a b c =>
    cases y with | mk d e f =>
      cases a <;> cases b <;> cases c <;> cases d <;> cases e <;> cases f <;> decide

-- Compressing each whole chart to a joint vector of masks, then combining
-- vectors, preserves an existential state witness on a *single* chart pair.
-- Independent per-group projections would not preserve this association.
theorem jointImageWitness {α β γ δ ρ : Type}
    (f : α → γ) (g : β → δ) (interpret : γ → δ → ρ)
    (A : List α) (B : List β) (wanted : ρ) :
    (∃ a ∈ A, ∃ b ∈ B, interpret (f a) (g b) = wanted) ↔
      (∃ x ∈ A.map f, ∃ y ∈ B.map g, interpret x y = wanted) := by
  constructor
  · rintro ⟨a, ha, b, hb, hr⟩
    exact ⟨f a, List.mem_map.mpr ⟨a, ha, rfl⟩, g b, List.mem_map.mpr ⟨b, hb, rfl⟩, hr⟩
  · rintro ⟨x, hx, y, hy, hr⟩
    rcases List.mem_map.mp hx with ⟨a, ha, rfl⟩
    rcases List.mem_map.mp hy with ⟨b, hb, rfl⟩
    exact ⟨a, ha, b, hb, hr⟩

-- Each property is supported by a chart, but no single chart supports both.
def separate : List (Bool × Bool) := [(true, false), (false, true)]
theorem separateCounterexample :
    (∃ x ∈ separate, x.1 = true) ∧ (∃ x ∈ separate, x.2 = true) ∧
      ¬ (∃ x ∈ separate, x.1 = true ∧ x.2 = true) := by
  decide

def bitPresent (n bit : Nat) : Bool := (n / bit) % 2 == 1
def roster (n : Nat) : Roster := ⟨bitPresent n 1, bitPresent n 2, bitPresent n 4⟩
def main : IO Unit := do
  for a in [:8] do
    for b in [:8] do
      IO.println s!"{a} {b} {origin (roster a) (roster b)}"
