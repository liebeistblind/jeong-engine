import Std
/-- 0 excluded, 1 unresolved, 2 supported under one fixed birth model. -/
def durationState (low high longestLow longestHigh minimum continuous : Nat) : Nat :=
  if minimum ≤ low ∧ continuous ≤ longestLow then 2
  else if high < minimum ∨ longestHigh < continuous then 0 else 1

theorem durationStateBounded (l h ll lh m c : Nat) :
    durationState l h ll lh m c ≤ 2 := by
  unfold durationState
  split <;> (try split) <;> omega

theorem supportedImpliesPossible (l h ll lh m c : Nat)
    (h1 : l ≤ h) (h2 : ll ≤ lh)
    (yes : durationState l h ll lh m c = 2) :
    m ≤ h ∧ c ≤ lh := by
  unfold durationState at yes
  split at yes
  · omega
  · split at yes <;> omega

theorem excludedImpliesThresholdFails (l h ll lh m c : Nat)
    (no : durationState l h ll lh m c = 0) :
    h < m ∨ lh < c := by
  unfold durationState at no
  split at no
  · omega
  · split at no <;> omega

theorem jointSameOffsetSupported (a b : Nat) (ha : a ≤ 2) (hb : b ≤ 2) :
    min a b = 2 ↔ a = 2 ∧ b = 2 := by omega
theorem jointSameOffsetExcluded (a b : Nat) :
    min a b = 0 ↔ a = 0 ∨ b = 0 := by omega
theorem jointGroupingInvariant (a b c : Nat) :
    min (min a b) c = min a (min b c) := by omega
theorem noBorrowingFromDistinctBirths (a b : Nat)
    (h : a = 0 ∨ b = 0) : min a b = 0 := by omega
