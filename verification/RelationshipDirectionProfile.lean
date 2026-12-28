import Std
namespace RelationshipDirectionProfile
inductive Decision where
  | supported | excluded | unresolved
  deriving DecidableEq, BEq, Repr
open Decision

def both : Decision → Decision → Decision
 | excluded, _ => excluded
 | _, excluded => excluded
 | supported, supported => supported
 | _, _ => unresolved

def exactJoint (a b : Fin 2 → Fin 2 → Fin 3 → Decision)
    (x y : Fin 2) (profile : Fin 3) : Decision := both (a x y profile) (b x y profile)

theorem exact_joint_support (a b : Fin 2 → Fin 2 → Fin 3 → Decision)
    (x y : Fin 2) (p : Fin 3) :
    exactJoint a b x y p = supported ↔ a x y p = supported ∧ b x y p = supported := by
  unfold exactJoint
  cases a x y p <;> cases b x y p <;> decide

theorem exact_exclusion_dominates (a b : Fin 2 → Fin 2 → Fin 3 → Decision)
    (x y : Fin 2) (p : Fin 3) (h : a x y p = excluded) :
    exactJoint a b x y p = excluded := by
  simp [exactJoint, h, both]

theorem unresolved_other_side (a b : Fin 2 → Fin 2 → Fin 3 → Decision)
    (x y : Fin 2) (p : Fin 3) (h : a x y p = unresolved)
    (h2 : b x y p = supported) : exactJoint a b x y p = unresolved := by
  simp [exactJoint, h, h2, both]

-- Same natal pair but mutually exclusive declared weighting profiles.
-- This finite model is a logical counterexample, not a saju prediction.
def crossA (_x _y : Fin 2) (p : Fin 3) : Decision :=
 if p = 0 then supported else excluded
def crossB (_x _y : Fin 2) (p : Fin 3) : Decision :=
 if p = 1 then supported else excluded

theorem separate_but_no_shared_profile :
    crossA 0 0 0 = supported ∧ crossB 0 0 1 = supported ∧
    ∀ x y p, exactJoint crossA crossB x y p = excluded := by decide

-- Both directions can be individually supported on different physical
-- candidate pairs; joining them requires one consistent A/B pair.
def pairA (x y : Fin 2) (_p : Fin 3) : Decision :=
 if x = 0 ∧ y = 1 then supported else excluded
def pairB (x y : Fin 2) (_p : Fin 3) : Decision :=
 if x = 1 ∧ y = 0 then supported else excluded

theorem separate_but_no_shared_pair :
    pairA 0 1 0 = supported ∧ pairB 1 0 0 = supported ∧
    ∀ x y p, exactJoint pairA pairB x y p = excluded := by decide

def uncertainA (x _y : Fin 2) (_p : Fin 3) : Decision :=
 if x = 0 then unresolved else excluded
def alwaysSupported (_x _y : Fin 2) (_p : Fin 3) : Decision := supported

theorem unknown_candidate_prevents_certified_conflict :
    exactJoint uncertainA alwaysSupported 0 1 0 = unresolved ∧
    exactJoint uncertainA alwaysSupported 1 1 0 = excluded := by decide
end RelationshipDirectionProfile
