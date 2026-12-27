/- Finite physical slots only: no assumption about effective void removal. -/
import Std
namespace TimedHaegongScope
def slots (mask : Nat) := (List.range 8).filter (fun i => mask.testBit i)
def physicalMasks := (List.range 256).filter (fun k => (slots k).length == 2 || (slots k).length == 3)
def involvesTiming (mask : Nat) : Bool := (slots mask).any (fun i => i ≥ 4)
def natalOnly := physicalMasks.filter (fun k => !involvesTiming k)
def timingInvolved := physicalMasks.filter involvesTiming
theorem exact_scope_partition :
  physicalMasks.length = 84 ∧ natalOnly.length = 10 ∧ timingInvolved.length = 74 := by native_decide
theorem natal_scope_never_uses_timing_target :
 (natalOnly.all (fun k => (slots k).all (fun i => i < 4))) = true := by native_decide
theorem exact_target_count :
 (physicalMasks.foldl (fun n k => n + (slots k).length) 0) = 224 := by native_decide
inductive Evidence where | observed | withheld | excluded deriving DecidableEq, Repr
open Evidence
def result (hits : Nat) (unknown : Bool) : Evidence :=
 if hits > 0 then observed else if unknown then withheld else excluded
theorem presence_survives_unknown (hits : Nat) (h : hits > 0) : result hits true = observed := by simp [result,h]
theorem unknown_absence_differs : result 0 true = withheld ∧ result 0 false = excluded := by decide
def targetResult (scopeNatal targetIncoming : Bool) (hits : Nat) (unknown : Bool) :=
 if scopeNatal && targetIncoming then excluded else result hits unknown
theorem physically_excluded_target (hits : Nat) (unknown : Bool) :
 targetResult true true hits unknown = excluded := by rfl
end TimedHaegongScope

namespace TimedHaegongScope
def flags (y d : Bool) : Nat := y.toNat + d.toNat
def physical (y d : Bool) : Nat := (y || d).toNat
theorem dual_anchor_one_physical_target :
  physical true true = 1 ∧ flags true true = 2 := by decide
theorem anchors_not_extra_positions (y d : Bool) :
  physical y d ≤ flags y d ∧ flags y d ≤ 2 * physical y d := by
 cases y <;> cases d <;> decide
theorem physical_union_keeps_separate_evidence (y d : Bool) :
  physical y d = 1 ↔ y = true ∨ d = true := by
 cases y <;> cases d <;> decide
end TimedHaegongScope
