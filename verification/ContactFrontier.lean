import Std
namespace ContactFrontier
inductive Sign where | negative | zero | positive
  deriving DecidableEq, Repr
inductive Relation where | left | right | tied | tradeoff
  deriving DecidableEq, Repr
def flip : Sign → Sign
 | .negative => .positive
 | .zero => .zero
 | .positive => .negative
def reverse : Relation → Relation
 | .left => .right
 | .right => .left
 | .tied => .tied
 | .tradeoff => .tradeoff
def classify (a b c : Sign) : Relation :=
 let pos := decide (a = .positive ∨ b = .positive ∨ c = .positive)
 let neg := decide (a = .negative ∨ b = .negative ∨ c = .negative)
 if pos && neg then .tradeoff else if pos then .left else if neg then .right else .tied
theorem reversal (a b c : Sign) : classify (flip a) (flip b) (flip c) = reverse (classify a b c) := by
 cases a <;> cases b <;> cases c <;> decide
theorem all_zero : classify .zero .zero .zero = .tied := by decide
theorem left_positive_and_no_negative (a b c : Sign) :
 classify a b c = .left ↔
 (a = .positive ∨ b = .positive ∨ c = .positive) ∧ (a ≠ .negative ∧ b ≠ .negative ∧ c ≠ .negative) := by
 cases a <;> cases b <;> cases c <;> decide
theorem disagreement_preserved (a b c : Sign) :
 classify a b c = .tradeoff ↔
 (a = .positive ∨ b = .positive ∨ c = .positive) ∧ (a = .negative ∨ b = .negative ∨ c = .negative) := by
 cases a <;> cases b <;> cases c <;> decide
def fromCode (i : Nat) : Sign := if i == 0 then .negative else if i == 1 then .zero else .positive
def code : Relation → Nat
 | .left => 1
 | .right => 2
 | .tied => 3
 | .tradeoff => 4
def main : IO Unit := do
 for a in [:3] do
  for b in [:3] do
   for c in [:3] do
    IO.println s!"{a} {b} {c} {code (classify (fromCode a) (fromCode b) (fromCode c))}"
end ContactFrontier
def main : IO Unit := ContactFrontier.main
