import Std
def termDivisor : Nat := 259200000
def elapsedYear : Nat := 31556952000
def ceilTermOffset (n : Nat) : Nat := (n + termDivisor - 1) / termDivisor

theorem ceilTermOffsetCovers (n : Nat) :
    n ≤ ceilTermOffset n * termDivisor := by
  unfold ceilTermOffset termDivisor
  omega

theorem ceilTermOffsetIsFirst (n : Nat) (h : n > 0) :
    (ceilTermOffset n - 1) * termDivisor < n := by
  unfold ceilTermOffset termDivisor
  omega

theorem exactEqualityNotLate (q : Nat) :
    ceilTermOffset (q * termDivisor) = q := by
  unfold ceilTermOffset termDivisor
  omega

theorem decadeTranslation (n k : Nat) :
    ceilTermOffset (n + k * (10 * elapsedYear) * termDivisor) =
      ceilTermOffset n + k * (10 * elapsedYear) := by
  unfold ceilTermOffset termDivisor elapsedYear
  omega

theorem zeroDistanceStartsAtBirth : ceilTermOffset 0 = 0 := by decide
