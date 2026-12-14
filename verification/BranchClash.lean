/- Finite reference for the opposite-branch (Six Clash) relation.
   No inference about event, temperament or relationship quality is made. -/
namespace JeongClash
abbrev Branch := Fin 12

def opposite (b : Branch) : Branch :=
  ⟨(b.val + 6) % 12, by omega⟩

def sixClash (a b : Branch) : Bool := opposite a == b

theorem opposite_twice : ∀ a : Branch, opposite (opposite a) = a := by
  decide

theorem no_self_clash : ∀ a : Branch, sixClash a a = false := by
  decide

theorem symmetric : ∀ a b : Branch, sixClash a b = sixClash b a := by
  decide

theorem one_opposite_each :
    ∀ a : Branch, ((List.finRange 12).filter (sixClash a)).length = 1 := by
  decide

theorem six_unordered_clashes :
    (((List.finRange 12).flatMap (fun a => (List.finRange 12).filter
      (fun b => (a.val < b.val) && sixClash a b))).length) = 6 := by
  decide
end JeongClash

def main : IO Unit := do
  for a in List.finRange 12 do
    for b in List.finRange 12 do
      IO.println s!"{a.val},{b.val},{JeongClash.sixClash a b}"
