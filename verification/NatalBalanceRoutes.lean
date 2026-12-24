/- Finite logic for conditional evidence and directed elemental routes.
   The declarations establish the specified relations, not strength or outcomes. -/
namespace JeongBalanceRoutes
abbrev Evidence := Fin 3
-- 0 checked absence, 1 withheld, 2 confirmed.
def jointly (a b : Evidence) : Evidence := if a.val ≤ b.val then a else b
theorem absence_dominates : ∀ a : Evidence, jointly a 0 = 0 ∧ jointly 0 a = 0 := by decide
theorem known_both : jointly 2 2 = 2 := by decide
theorem withheld_not_confirmed : jointly 1 2 = 1 ∧ jointly 2 1 = 1 ∧ jointly 1 1 = 1 := by decide
theorem associative : ∀ a b c : Evidence, jointly (jointly a b) c = jointly a (jointly b c) := by decide

abbrev Phase := Fin 5
def step (a : Phase) (n : Nat) : Phase := ⟨(a.val+n)%5, Nat.mod_lt _ (by decide)⟩
def resource (d : Phase) := step d 4
def output (d : Phase) := step d 1
def wealth (d : Phase) := step d 2
def authority (d : Phase) := step d 3
theorem resource_expression : ∀ d : Phase, step (resource d) 1 = d ∧ step d 1 = output d := by decide
theorem wealth_resource : ∀ d : Phase, step (wealth d) 2 = resource d := by decide
theorem peer_expression : ∀ d : Phase, step d 1 = output d := by decide
theorem authority_peer : ∀ d : Phase, step (authority d) 2 = d := by decide
end JeongBalanceRoutes
def main : IO Unit := do
 for a in List.finRange 3 do
  for b in List.finRange 3 do
   IO.println s!"2,{a.val},{b.val},{(JeongBalanceRoutes.jointly a b).val}"
   for c in List.finRange 3 do
    IO.println s!"3,{a.val},{b.val},{c.val},{(JeongBalanceRoutes.jointly (JeongBalanceRoutes.jointly a b) c).val}"
 for d in List.finRange 5 do
  IO.println s!"phase,{d.val},{(JeongBalanceRoutes.resource d).val},{(JeongBalanceRoutes.output d).val},{(JeongBalanceRoutes.wealth d).val},{(JeongBalanceRoutes.authority d).val}"
