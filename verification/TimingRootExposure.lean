/- Finite coverage of independently observed calendar stems and natal slots.
   Role assignment and physical stem evidence have distinct preconditions. -/
namespace TimingRootExposure
-- 0 checked at observation, 1 checked calendar but unresolved Day Stem,
-- 2 not observed, 3 invalid or contradictory physical roster.
abbrev Status := Fin 4
def observed (s : Status) : Bool := s.val < 2
def checkedGroup (s : Status) (natalSlot : Bool) : Bool :=
 observed s && natalSlot
def roleKnown (s : Status) : Bool := s == 0
theorem unknown_anchor_retains_group : ∀ n : Bool,
 checkedGroup 1 n = checkedGroup 0 n := by decide
theorem missing_natal_slot_withholds : ∀ s : Status, checkedGroup s false = false := by decide
theorem unobserved_calendar_withholds : ∀ n : Bool,
 checkedGroup 2 n = false ∧ checkedGroup 3 n = false := by decide
theorem known_physical_without_role : checkedGroup 1 true = true ∧ roleKnown 1 = false := by decide
end TimingRootExposure
def main : IO Unit := do
 for s in List.finRange 4 do
  for v in [false,true] do
   for h in [false,true] do
    IO.println s!"{s.val},{if v then 1 else 0},{if h then 1 else 0},{if TimingRootExposure.checkedGroup s v then 1 else 0},{if TimingRootExposure.checkedGroup s h then 1 else 0}"
