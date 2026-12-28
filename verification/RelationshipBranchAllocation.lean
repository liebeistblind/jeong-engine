import Std
namespace RelationshipBranchAllocation
-- Explicit structural hypothesis: each A/B physical position can be used
-- only once in an assignment. No claim of empirical relationship effects.
abbrev Slot := Fin 8
abbrev Edge := Slot × Slot
def mirror (p : Slot) : Slot := if h : p.val < 4 then ⟨p.val + 4, by have hp := p.isLt; omega⟩ else ⟨p.val - 4, by have hp := p.isLt; omega⟩
def owner (p : Slot) : Bool := decide (p.val < 4)
def mirrorEdge (e : Edge) : Edge := (mirror e.1, mirror e.2)
def used (es : List Edge) : List Slot := es.flatMap (fun e => [e.1,e.2])
def physical (es : List Edge) : Prop := (used es).Nodup
theorem mirror_involution : ∀ p : Slot, mirror (mirror p) = p := by decide
theorem mirror_changes_owner : ∀ p : Slot, owner (mirror p) = !(owner p) := by decide
theorem mirror_distinct : ∀ a b : Slot, (mirror a = mirror b) ↔ a = b := by decide
theorem cross_scope_invariant : ∀ a b : Slot, (owner (mirror a) ≠ owner (mirror b)) ↔ owner a ≠ owner b := by decide
-- Within-A and cross contact each has a coherent local assignment, but
-- share A's first position. They cannot occur jointly in one assignment.
def localA : Edge := (0,1)
def crossAB : Edge := (0,4)
theorem separate_scopes_are_physical : physical [localA] ∧ physical [crossAB] := by unfold physical; decide
theorem same_slot_prevents_joint : ¬ physical [localA,crossAB] := by unfold physical; decide
theorem mirrored_same_slot_prevents_joint : ¬ physical [mirrorEdge localA,mirrorEdge crossAB] := by unfold physical; decide
-- Two labels for the same physical edge are one requirement.
theorem alias_is_one_requirement (xs : List Edge) (e : Edge) :
    (e ∈ xs ∧ e ∈ xs) ↔ e ∈ xs := by simp
end RelationshipBranchAllocation
