/- Counterpart correspondences cannot become evidence for an own natal root. -/
namespace RelationshipRootExposure
abbrev State := Fin 3 -- observed, withheld, checked absent
def cross (own other : State) : Fin 5 :=
 if other == 0 then
  if own == 0 then 0 else if own == 1 then 1 else 2
 else if other == 1 then 3 else 4
theorem counterpart_only_iff : ∀ a b : State, cross a b = 2 ↔ a = 2 ∧ b = 0 := by decide
theorem unknown_own_remains_unresolved : cross 1 0 = 1 := by decide
theorem both_require_independent_observation : ∀ a b : State, cross a b = 0 ↔ a = 0 ∧ b = 0 := by decide
theorem unknown_counterpart_never_checked_absent : ∀ a : State, cross a 1 = 3 := by decide
end RelationshipRootExposure
def main : IO Unit := do
 for a in List.finRange 3 do
  for b in List.finRange 3 do
   IO.println s!"{a.val},{b.val},{(RelationshipRootExposure.cross a b).val}"
