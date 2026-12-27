/- A clean-room formulation of the documented Day-Branch anchor rule.
   A matched marker is a symbolic rule, not an outcome or a score. -/
namespace JeongGeokgak
abbrev Branch := Fin 12
def target (a : Branch) : Branch := ⟨(a.val+2)%12, Nat.mod_lt _ (by decide)⟩
def check (anchor other : Option Branch) : Option Bool :=
 match anchor, other with
 | some a, some b => some (target a == b)
 | _,_ => none
def explicitTable (a : Branch) : Branch :=
 match a.val with
 | 0 => 2 | 1 => 3 | 2 => 4 | 3 => 5 | 4 => 6 | 5 => 7
 | 6 => 8 | 7 => 9 | 8 => 10 | 9 => 11 | 10 => 0 | _ => 1
theorem exact_table : ∀ a : Branch, target a = explicitTable a := by decide
theorem unique_target : ∀ a b : Branch, check (some a) (some b) = some true ↔ b = target a := by decide
theorem never_self : ∀ a : Branch, target a ≠ a := by decide
theorem reverse_not_same : ∀ a : Branch, target (target a) ≠ a := by decide
theorem withheld_anchor : ∀ a : Branch, check none (some a) = none := by decide
theorem withheld_target : ∀ a : Branch, check (some a) none = none := by decide
end JeongGeokgak
def main : IO Unit := do
 for a in List.finRange 12 do
  for b in List.finRange 12 do
   let v := JeongGeokgak.check (some a) (some b)
   IO.println s!"{a.val},{b.val},{if v == some true then 1 else 0}"
