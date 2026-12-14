/- Gongmang from the six ten-pair blocks of the sexagenary ring. -/
namespace JeongVoid
abbrev Cycle := Fin 60
abbrev Block := Fin 6
abbrev Branch := Fin 12

def start (block : Block) : Nat := (block.val * 10) % 12

def voidPair (block : Block) : Nat × Nat :=
  ((start block + 10) % 12, (start block + 11) % 12)

def consumed (block : Block) : List Nat :=
  (List.finRange 10).map (fun n => (start block + n.val) % 12)

def aVoid (block : Block) (branch : Branch) : Bool :=
  branch.val == (voidPair block).1 || branch.val == (voidPair block).2

def blockOf (anchor : Cycle) : Block :=
  ⟨anchor.val / 10, Nat.div_lt_of_lt_mul anchor.isLt⟩

theorem void_is_exactly_absent_from_the_ten_pairs :
    ∀ k : Block, ∀ b : Branch, aVoid k b = !(consumed k).contains b.val := by
  decide

theorem branch_is_void_in_exactly_one_block :
    ∀ b : Branch, ((List.finRange 6).filter (fun k => aVoid k b)).length = 1 := by
  decide

theorem anchor_never_void_in_its_own_block :
    ∀ a : Cycle, aVoid (blockOf a) ⟨a.val % 12, Nat.mod_lt _ (by decide)⟩ = false := by
  decide
end JeongVoid

def main : IO Unit := do
  for a in List.finRange 60 do
    let k := JeongVoid.blockOf a
    let pair := JeongVoid.voidPair k
    IO.println s!"{a.val},{a.val % 10},{a.val % 12},{JeongVoid.start k},{pair.1},{pair.2}"
