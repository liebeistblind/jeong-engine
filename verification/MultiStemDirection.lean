import Std
namespace MultiStemDirection
inductive Decision where
  | supported | excluded | unresolved
  deriving DecidableEq, BEq, Repr
open Decision
def both : Decision → Decision → Decision
 | excluded, _ => excluded
 | _, excluded => excluded
 | supported, supported => supported
 | _, _ => unresolved

theorem opposite_or_neutral_excludes (a : Decision) : both excluded a = excluded := by cases a <;> rfl
theorem unresolved_without_exclusion_stays_unresolved : both unresolved supported = unresolved := by rfl
theorem both_comm (a b : Decision) : both a b = both b a := by cases a <;> cases b <;> rfl
theorem both_assoc (a b c : Decision) : both (both a b) c = both a (both b c) := by cases a <;> cases b <;> cases c <;> rfl
theorem joint_support_is_two_supports (a b : Decision) :
 both a b = supported ↔ a = supported ∧ b = supported := by cases a <;> cases b <;> decide
def joint (a b : List Decision) : List Decision := List.zipWith both a b
def hasSupport (xs : List Decision) : Bool := xs.any (· == supported)
def allExcluded (xs : List Decision) : Bool := xs.all (· == excluded)
def a : List Decision := [supported, excluded, excluded]
def b : List Decision := [excluded, supported, excluded]
theorem separate_support_not_joint :
 hasSupport a = true ∧ hasSupport b = true ∧ hasSupport (joint a b) = false ∧ allExcluded (joint a b) = true := by decide
theorem unknown_joint_not_certified_exclusion :
 hasSupport (joint [unresolved, excluded] [supported, supported]) = false ∧
 allExcluded (joint [unresolved, excluded] [supported, supported]) = false := by decide
end MultiStemDirection
