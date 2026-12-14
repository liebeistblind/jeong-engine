/- Independent finite model of the two public Twelve Stages conventions.
   It describes a symbolic cycle and makes no claim about a person's life. -/
namespace JeongStages

abbrev Stem := Fin 10
abbrev Branch := Fin 12

def baseAnchor (s : Stem) : Nat :=
  [11, 6, 2, 9, 2, 9, 5, 0, 8, 3][s.val]?.getD 0

def anchor (s : Stem) (water : Bool) : Branch :=
  ⟨(if water && s.val == 4 then 8
     else if water && s.val == 5 then 3
     else baseAnchor s) % 12, Nat.mod_lt _ (by decide)⟩

def forward (s : Stem) : Bool := s.val % 2 == 0

def step (s : Stem) (b : Branch) (water : Bool) : Nat :=
  let a := (anchor s water).val
  (if forward s then b.val + 12 - a else a + 12 - b.val) % 12

def nextAlong (s : Stem) (b : Branch) : Branch :=
  ⟨(b.val + if forward s then 1 else 11) % 12, Nat.mod_lt _ (by decide)⟩

theorem anchor_is_growth : ∀ s : Stem, ∀ water : Bool, step s (anchor s water) water = 0 := by
  decide

theorem each_stage_once : ∀ s : Stem, ∀ water : Bool,
    ((List.finRange 12).map (fun b => step s b water)).Nodup := by
  decide

theorem moves_one_stage_in_declared_direction : ∀ s : Stem, ∀ b : Branch, ∀ water : Bool,
    step s (nextAlong s b) water = (step s b water + 1) % 12 := by
  decide

theorem only_earth_stems_shift : ∀ s : Stem, ∀ b : Branch,
    step s b true =
      (if s.val == 4 || s.val == 5 then (step s b false + 6) % 12 else step s b false) := by
  decide

end JeongStages

def main : IO Unit := do
  for w in [false, true] do
    for s in List.finRange 10 do
      for b in List.finRange 12 do
        IO.println s!"{w},{s.val},{b.val},{(JeongStages.anchor s w).val},{JeongStages.forward s},{JeongStages.step s b w}"
