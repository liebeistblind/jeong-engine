import Std
namespace TimingDirectionProfile
inductive State where
  | support | excluded | unresolved
  deriving DecidableEq, BEq, Repr
open State
def joint : State → State → State
 | excluded, _ => excluded
 | _, excluded => excluded
 | support, support => support
 | _, _ => unresolved
theorem both_support_required (a b : State) : joint a b = support ↔ a = support ∧ b = support := by cases a <;> cases b <;> decide
theorem absent_excludes (a : State) : joint excluded a = excluded := by cases a <;> rfl
theorem unknown_preserved : joint unresolved support = unresolved := rfl
-- One retained model is evaluated at a time. These are illustrative
-- finite counts, not empirical probabilities or a person's actual clock.
def byProfile (p : Fin 3) : Nat := if p = 0 then 120 else 0
theorem profile_specific_support : byProfile 0 = 120 ∧ byProfile 1 = 0 ∧ byProfile 2 = 0 := by decide
def allProfiles (_p : Fin 3) : Nat := 300
theorem each_profile_same_not_added : ∀ p, allProfiles p = 300 := by decide
def jointDuration (n : Nat) (a b : State) : Nat := if joint a b = support then n else 0
def one (n : Nat) (a : State) : Nat := if a = support then n else 0
theorem joint_duration_at_most_each (n : Nat) (a b : State) : jointDuration n a b ≤ one n a ∧ jointDuration n a b ≤ one n b := by
  cases a <;> cases b <;> simp [jointDuration, one, joint]
end TimingDirectionProfile
