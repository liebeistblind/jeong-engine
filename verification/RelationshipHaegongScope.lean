import Std
namespace RelationshipHaegongScope
def slots (mask : Nat) := (List.range 8).filter (fun i => mask.testBit i)
def owner (i : Nat) : Bool := i ≥ 4
def ownOnly (target mask : Nat) : Bool := (slots mask).all (fun i => owner i == owner target)
def cross (target mask : Nat) : Bool := !(ownOnly target mask)
def targetMasks (target : Nat) := (List.range 256).filter (fun mask => mask.testBit target && ((slots mask).length == 2 || (slots mask).length == 3))
def ownMasks (t : Nat) := (targetMasks t).filter (ownOnly t)
def crossMasks (t : Nat) := (targetMasks t).filter (cross t)
theorem full_target_partition :
    (List.range 8).all (fun t => (targetMasks t).length == 28 && (ownMasks t).length == 6 && (crossMasks t).length == 22) = true := by native_decide
theorem total_target_witness_counts :
    ((List.range 8).foldl (fun n t => n + (targetMasks t).length) 0) = 224 ∧
    ((List.range 8).foldl (fun n t => n + (ownMasks t).length) 0) = 48 ∧
    ((List.range 8).foldl (fun n t => n + (crossMasks t).length) 0) = 176 := by native_decide
theorem disjoint_scope (t m : Nat) :
    (ownOnly t m || cross t m) = true ∧ (ownOnly t m && cross t m) = false := by
  unfold cross; cases ownOnly t m <;> decide
def swap (i : Nat) := if i < 4 then i+4 else i-4
def mirrorMask (mask : Nat) := (slots mask).foldl (fun v i => v + 2^(swap i)) 0
theorem mirrored_owner :
    (List.range 8).all (fun i => owner (swap i) != owner i && swap (swap i) == i) = true := by native_decide
theorem mirrored_scope_and_target :
    (List.range 8).all (fun t => (targetMasks t).all (fun m =>
      (targetMasks (swap t)).contains (mirrorMask m) &&
      ownOnly t m == ownOnly (swap t) (mirrorMask m) &&
      cross t m == cross (swap t) (mirrorMask m))) = true := by native_decide
-- A single owner-day-stem marker is not a contact with the other chart.
def nobleAllowed (s : Nat) : Bool := s != 1
theorem noble_excludes_cross_scope : nobleAllowed 1 = false := by decide
end RelationshipHaegongScope
