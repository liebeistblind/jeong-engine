/- An executable reference for the public Ten Gods convention. -/
namespace Jeong

abbrev Stem := Fin 10

def phase (s : Stem) : Nat := s.val / 2

def polarity (s : Stem) : Nat := s.val % 2

/-- Move forward along Wood → Fire → Earth → Metal → Water. -/
def distance (a b : Stem) : Nat := (5 + phase b - phase a) % 5

def roleCode (a b : Stem) : Nat :=
  2 * distance a b + (if polarity a = polarity b then 0 else 1)

/-- Holding the day stem fixed, every one of the ten roles occurs exactly once. -/
theorem tenGods_bijection :
    ∀ a : Stem, ((List.finRange 10).map (roleCode a)).Perm (List.range 10) := by
  decide

/-- Swapping the anchor and target reverses phase direction and preserves polarity agreement. -/
theorem swap_reverses_direction :
    ∀ a b : Stem, (distance a b + distance b a) % 5 = 0 ∧
      roleCode a b % 2 = roleCode b a % 2 := by
  decide

def roleIds : Array String := #[
  "peer", "rival", "eating-god", "hurting-officer", "indirect-wealth",
  "direct-wealth", "seven-killings", "direct-officer", "indirect-resource", "direct-resource"]

def relations : Array String := #[
  "same-phase", "day-generates-target", "day-restrains-target",
  "target-restrains-day", "target-generates-day"]

end Jeong

/-- Emit a stable row for each pair, to compare against the production calculator rule. -/
def main : IO Unit := do
  for a in List.finRange 10 do
    for b in List.finRange 10 do
      IO.println s!"{a.val},{b.val},{Jeong.roleIds[Jeong.roleCode a b]!},{Jeong.relations[Jeong.distance a b]!},{decide (Jeong.polarity a = Jeong.polarity b)}"
