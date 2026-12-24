/- Independent qualitative membership; the codes are categories, not physical values.
   0 denotes unassigned membership; an unavailable chart position is a separate Option. -/
namespace JeongClimate
abbrev Stem := Fin 10
abbrev Branch := Fin 12
abbrev Axis := Fin 3
abbrev Membership := Axis × Axis

def stemMembership (s : Stem) : Membership :=
  match s.val with
  | 0 | 1 => (2,0)
  | 2 | 3 | 4 => (2,1)
  | 5 | 8 | 9 => (1,2)
  | _ => (1,0)

def branchMembership (b : Branch) : Membership :=
  match b.val with
  | 0 | 1 | 11 => (1,2)
  | 2 | 3 => (2,0)
  | 4 => (0,2)
  | 5 | 6 | 7 => (2,1)
  | 8 | 9 => (1,0)
  | _ => (0,1)

theorem four_earth_memberships_differ :
    ([branchMembership 1,branchMembership 4,branchMembership 7,branchMembership 10]).Nodup := by decide

theorem recorded_unclassified_differs_from_withheld :
    (some (branchMembership 4) : Option Membership) ≠ none := by decide

theorem opposite_moisture_with_unassigned_thermal :
    (branchMembership 4).1 = (branchMembership 10).1 ∧
    (branchMembership 4).2 ≠ (branchMembership 10).2 := by decide

end JeongClimate

def main : IO Unit := do
  for s in List.finRange 10 do
    let m := JeongClimate.stemMembership s
    IO.println s!"stem,{s.val},{m.1.val},{m.2.val}"
  for b in List.finRange 12 do
    let m := JeongClimate.branchMembership b
    IO.println s!"branch,{b.val},{m.1.val},{m.2.val}"
