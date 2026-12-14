/- Finite reference for harmony, clash, harm and break in the pinned branch profile.
   A pair can satisfy more than one rule. No score or life outcome is asserted. -/
namespace JeongBranch
abbrev Branch := Fin 12

def harmony (a b : Branch) : Bool := (a.val + b.val) % 12 == 1

def clash (a b : Branch) : Bool := (a.val + 6) % 12 == b.val

def harm (a b : Branch) : Bool := (a.val + b.val) % 12 == 7

def breakPair (a b : Branch) : Bool :=
  (a.val + (if a.val % 2 == 0 then 9 else 3)) % 12 == b.val

def unordered (a b : Branch) (x y : Nat) : Bool :=
  (a.val == x && b.val == y) || (a.val == y && b.val == x)

theorem all_four_relations_symmetric :
    ∀ a b : Branch, harmony a b = harmony b a ∧
      clash a b = clash b a ∧ harm a b = harm b a ∧ breakPair a b = breakPair b a := by
  decide

theorem harmony_clash_disjoint :
    ∀ a b : Branch, (harmony a b && clash a b) = false := by
  decide

theorem harmony_and_break_can_coexist :
    ∀ a b : Branch, (harmony a b && breakPair a b) =
      (unordered a b 2 11 || unordered a b 5 8) := by
  decide

/-- Advancing one member of a harmony by six yields the corresponding harm. -/
theorem harm_is_harmony_with_opposite :
    ∀ a b : Branch, harm a b = harmony a ⟨(b.val + 6) % 12, by omega⟩ := by
  decide

end JeongBranch

def main : IO Unit := do
  for a in List.finRange 12 do
    for b in List.finRange 12 do
      IO.println s!"{a.val},{b.val},{JeongBranch.harmony a b},{JeongBranch.clash a b},{JeongBranch.harm a b},{JeongBranch.breakPair a b}"
