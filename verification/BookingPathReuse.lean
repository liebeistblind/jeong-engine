import Std

structure OccupiedSpan where
  startMs : Int
  endExclusiveMs : Int
  status : Nat
  pillar : Option Nat
  deriving DecidableEq, Repr

structure ExactPath where
  signature : Nat
  spans : List OccupiedSpan
  deriving DecidableEq, Repr

def sameKey (a b : ExactPath) : Prop :=
  a.signature = b.signature ∧ a.spans = b.spans

theorem exactKeyImpliesPathEquality (a b : ExactPath) (h : sameKey a b) : a = b := by
  cases a
  cases b
  rcases h with ⟨hs, hp⟩
  simp_all

/-- In a fixed window, condition set and profile, the deterministic
    accumulator has the same value only when its full path key agrees. -/
theorem exactPathAccumulatorReuse {α : Type}
    (evaluate : ExactPath → α) (a b : ExactPath) (h : sameKey a b) :
    evaluate a = evaluate b := by rw [exactKeyImpliesPathEquality a b h]

theorem exactPathFoldReuse {α : Type}
    (initial : α) (step : α → OccupiedSpan → α)
    (a b : ExactPath) (h : sameKey a b) :
    List.foldl step initial a.spans = List.foldl step initial b.spans := by
  rw [h.2]

theorem differentBoundaryNotSameKey (a b : ExactPath)
    (h : a.spans ≠ b.spans) : ¬ sameKey a b := fun eq => h eq.2

theorem differentSignatureNotSameKey (a b : ExactPath)
    (h : a.signature ≠ b.signature) : ¬ sameKey a b := fun eq => h eq.1

/-- The inspected offset remains separate from the memoized summary. -/
theorem differentInspectedOffset {α : Type}
    (a b : Nat) (v : α) (h : a ≠ b) : (a,v) ≠ (b,v) := by
  intro eq
  exact h (congrArg Prod.fst eq)
