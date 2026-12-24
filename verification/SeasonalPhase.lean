/- Independent finite reference: monthly phase and target seasonal state.
   This checks a baseline phase relation, not whole-chart strength. -/
namespace Jeong

abbrev Phase := Fin 5
abbrev Branch := Fin 12
abbrev Stem := Fin 10

def monthPhase (b : Branch) : Phase :=
  match b.val with
  | 2 | 3 => 0
  | 5 | 6 => 1
  | 1 | 4 | 7 | 10 => 2
  | 8 | 9 => 3
  | _ => 4

/-- Each function enumerates the target phase in Wood, Fire, Earth, Metal, Water order.
    Codes are flourishing, supported, resting, constrained, out of season. -/
def stateCode (month target : Phase) : Nat :=
  match month.val with
  | 0 => #[0, 1, 4, 3, 2][target.val]!
  | 1 => #[2, 0, 1, 4, 3][target.val]!
  | 2 => #[3, 2, 0, 1, 4][target.val]!
  | 3 => #[4, 3, 2, 0, 1][target.val]!
  | _ => #[1, 4, 3, 2, 0][target.val]!

def stateId (n : Nat) : String := #["wang","sang","hyu","su","sa"][n]!

def stemPhase (s : Stem) : Phase := ⟨s.val / 2, by omega⟩

theorem each_month_has_every_state :
    ∀ b : Branch, ((List.finRange 5).map (stateCode (monthPhase b))).Perm (List.range 5) := by
  decide

theorem same_phase_flourishes :
    ∀ b : Branch, stateCode (monthPhase b) (monthPhase b) = 0 := by
  decide

end Jeong

def main : IO Unit := do
  for s in List.finRange 10 do
    for b in List.finRange 12 do
      IO.println s!"{s.val},{b.val},{Jeong.stateId (Jeong.stateCode (Jeong.monthPhase b) (Jeong.stemPhase s))}"
