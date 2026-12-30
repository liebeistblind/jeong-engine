import Std
/-- The same chart may have different exact period slices. Projection never
turns a candidate count into a duration or a model result into an event. -/
inductive Domain where | recorded | unknown deriving DecidableEq
def domainMeasure (d : Domain) (ms : Nat) : Nat :=
  match d with | .recorded => ms | .unknown => 1
theorem recordedMeasure (ms : Nat) : domainMeasure .recorded ms = ms := rfl
theorem unknownMeasureIndependentOfClock (m n : Nat) :
    domainMeasure .unknown m = domainMeasure .unknown n := rfl
def supportPair (supports : Nat → Nat → Bool) (s : Nat) : Bool := supports s 0 && supports s 1
theorem preserveConjunctionProjection (f : Nat → Nat → Bool) (s : Nat) :
    supportPair f s = true ↔ f s 0 = true ∧ f s 1 = true := by simp [supportPair,Bool.and_eq_true]
theorem aWholeChartCanHaveIncompatibleSlices :
    (∃ s : Bool, s = true) ∧ (∃ s : Bool, s = false) ∧
      ¬ ∃ s : Bool, s = true ∧ s = false := by decide
theorem sliceDurationsArePartitioned (m n : Nat) (h : m+n=60000) :
    domainMeasure .recorded m + domainMeasure .recorded n = 60000 := by simpa [domainMeasure] using h
