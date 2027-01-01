import Std

inductive RuleState where
  | supported | excluded | unresolved
  deriving DecidableEq, Repr

def combine (a b : RuleState) : RuleState :=
  match a, b with
  | .excluded, _ | _, .excluded => .excluded
  | .supported, .supported => .supported
  | _, _ => .unresolved

def four (a b c d : RuleState) : RuleState :=
  combine (combine a b) (combine c d)

theorem fourSupportedExactly (a b c d : RuleState) :
    four a b c d = .supported ↔
    a = .supported ∧ b = .supported ∧ c = .supported ∧ d = .supported := by
  cases a <;> cases b <;> cases c <;> cases d <;> decide

theorem fourExcludedExactly (a b c d : RuleState) :
    four a b c d = .excluded ↔
    a = .excluded ∨ b = .excluded ∨ c = .excluded ∨ d = .excluded := by
  cases a <;> cases b <;> cases c <;> cases d <;> decide

theorem fourUnresolvedExactly (a b c d : RuleState) :
    four a b c d = .unresolved ↔
    (a ≠ .excluded ∧ b ≠ .excluded ∧ c ≠ .excluded ∧ d ≠ .excluded) ∧
    (a = .unresolved ∨ b = .unresolved ∨ c = .unresolved ∨ d = .unresolved) := by
  cases a <;> cases b <;> cases c <;> cases d <;> decide

def accepted {α : Type} (known required selected : List α) : Prop :=
  (∀ x, x ∈ selected → x ∈ known) ∧ (∀ x, x ∈ required → x ∈ selected)

theorem noUnknownEvidence {α : Type} (known required selected : List α)
    (h : accepted known required selected) (x : α) (hx : x ∈ selected) : x ∈ known := h.1 x hx

theorem noMandatoryOmission {α : Type} (known required selected : List α)
    (h : accepted known required selected) (x : α) (hx : x ∈ required) : x ∈ selected := h.2 x hx

theorem requiredEvidenceMustBeKnown {α : Type} (known required selected : List α)
    (h : accepted known required selected) (x : α) (hx : x ∈ required) : x ∈ known := h.1 x (h.2 x hx)
