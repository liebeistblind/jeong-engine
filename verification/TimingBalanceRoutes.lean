/- Source grouping and endpoint evidence, not a prediction. -/
namespace JeongTimingBalance
abbrev Source := Fin 5
-- 0 birth chart, 1–4 actual decade, year, month, day.
def scope (a b : Source) : Fin 4 :=
 if a == 0 && b == 0 then 0 else if a == 0 || b == 0 then 1 else if a == b then 2 else 3
theorem natal_excluded : scope 0 0 = 0 := by decide
theorem mixed : ∀ b : Source, b ≠ 0 → scope 0 b = 1 ∧ scope b 0 = 1 := by decide
theorem same_period : ∀ a : Source, a ≠ 0 → scope a a = 2 := by decide
theorem cross_period : ∀ a b : Source, a ≠ 0 → b ≠ 0 → a ≠ b → scope a b = 3 := by decide
-- 0 no observed pair, 1 withheld, 2 appeared, 3 ended, 4 retained same, 5 retained changed.
def change (known earlier later identical : Bool) : Fin 6 :=
 if !earlier && !later then 0 else if !known then 1 else if !earlier then 2
 else if !later then 3 else if identical then 4 else 5
theorem unknown_never_transition : ∀ a b same : Bool, (change false a b same).val < 2 := by decide
theorem same_and_changed : change true true true true = 4 ∧ change true true true false = 5 := by decide
end JeongTimingBalance
def main : IO Unit := do
 for a in List.finRange 5 do
  for b in List.finRange 5 do
   IO.println s!"scope,{a.val},{b.val},{(JeongTimingBalance.scope a b).val}"
 for known in [false,true] do
  for a in [false,true] do
   for b in [false,true] do
    for same in [false,true] do
     IO.println s!"change,{known},{a},{b},{same},{(JeongTimingBalance.change known a b same).val}"
