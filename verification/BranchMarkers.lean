/- The named Korean branch-marker rule, independently specified on a ring. -/
namespace JeongBranchMarkers
abbrev Branch := Fin 12

def group (b : Branch) : Nat := b.val % 4

def opening (a : Branch) : Branch :=
  ⟨([8, 5, 2, 11][group a]?.getD 0) % 12, Nat.mod_lt _ (by decide)⟩

def step (a b : Branch) : Nat := (b.val + 12 - (opening a).val) % 12

theorem same_harmony_group_same_marker_row :
    ∀ a a' b : Branch, group a = group a' → step a b = step a' b := by
  decide

theorem harmony_group_positions :
    ∀ a b : Branch, group a = group b ↔ step a b = 0 ∨ step a b = 4 ∨ step a b = 8 := by
  decide

theorem all_markers_once :
    ∀ a : Branch, ((List.finRange 12).map (step a)).Nodup := by
  decide

end JeongBranchMarkers

def main : IO Unit := do
  for a in List.finRange 12 do
    for b in List.finRange 12 do
      IO.println s!"{a.val},{b.val},{(JeongBranchMarkers.opening a).val},{JeongBranchMarkers.step a b}"
