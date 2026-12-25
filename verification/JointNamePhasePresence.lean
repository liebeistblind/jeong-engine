-- A name occurrence chooses one of its declared symbolic phase options.
-- Empty choices represent an unclassified occurrence, not a guessed phase.
def advance (states options : List Nat) : List Nat :=
  if options.isEmpty then states
  else states.flatMap fun s => options.map fun p => s ||| p

theorem advanceWitness (states options : List Nat) (wanted : Nat)
    (h : options.isEmpty = false) :
    wanted ∈ advance states options ↔
      ∃ s ∈ states, ∃ p ∈ options, s ||| p = wanted := by
  simp [advance, h, List.mem_flatMap, List.mem_map]

theorem unclassifiedPreserves (states : List Nat) :
    advance states [] = states := by rfl

-- Compressing symbolic phase-presence states does not justify combining
-- separate witnesses into a new attainable state.
theorem sameAssignment {α : Type} (choices : List α) (mask : α → Nat)
    (first second : Nat → Bool) :
    (∃ a ∈ choices, first (mask a) = true ∧ second (mask a) = true) ↔
      (∃ s ∈ choices.map mask, first s = true ∧ second s = true) := by
  constructor
  · rintro ⟨a, ha, h1, h2⟩
    exact ⟨mask a, List.mem_map.mpr ⟨a, ha, rfl⟩, h1, h2⟩
  · rintro ⟨s, hs, h1, h2⟩
    rcases List.mem_map.mp hs with ⟨a, ha, rfl⟩
    exact ⟨a, ha, h1, h2⟩

-- One Fire-or-Metal occurrence cannot produce both. Two such occurrences can.
theorem singleAffricateNotBoth :
    10 ∉ advance [0] [2,8] := by decide
theorem twoAffricatesCanBoth :
    10 ∈ advance (advance [0] [2,8]) [2,8] := by decide

def main : IO Unit := do
  for previous in [:32] do
    for a in [:5] do
      for b in [:5] do
        IO.println s!"{previous} {a} {b} {previous ||| (2^a)} {previous ||| (2^b)}"
