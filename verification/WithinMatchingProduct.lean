/- Physical rosters of two independent natal charts are disjoint.
   The maximum cardinality of the combined within-person model is additive,
   and a maximum combined assignment uses a maximum on both sides. -/
import Std
namespace WithinMatchingProduct
theorem cardinality_upper (a b A B : Nat) (ha : a ≤ A) (hb : b ≤ B) : a+b ≤ A+B := by omega
theorem equality_requires_both (a b A B : Nat) (ha : a ≤ A) (hb : b ≤ B) :
  a+b = A+B ↔ a=A ∧ b=B := by omega
theorem max_product (a b A B : Nat) (ha : a ≤ A) (hb : b ≤ B) (h : a+b = A+B) :
  a=A ∧ b=B := (equality_requires_both a b A B ha hb).mp h
def left := List.range 4
def right := (List.range 4).map (·+4)
theorem rosters_disjoint : (left.all (fun p => !right.contains p)) = true := by decide
end WithinMatchingProduct
