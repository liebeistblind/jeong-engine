import Std

/- Finite branch-trio roster for the pinned Jeong rules.
   This checks unordered membership, not transformation or outcome. -/
set_option maxHeartbeats 4000000
set_option maxRecDepth 4096

namespace JeongTrio
abbrev Branch := Fin 12

/- The branch indices follow Ja, Chuk, In, Myo, Jin, Sa, O, Mi, Sin, Yu, Sul, Hae.
   For distinct signs the three powers of two encode an unordered set.
   Harmony keys: Sin-Ja-Jin, Hae-Myo-Mi, In-O-Sul, Sa-Yu-Chuk.
   Meeting keys: In-Myo-Jin, Sa-O-Mi, Sin-Yu-Sul, Hae-Ja-Chuk.
   Punishment keys: In-Sa-Sin and Chuk-Sul-Mi. -/
def signature (a b c : Branch) : Nat := 2 ^ a.val + 2 ^ b.val + 2 ^ c.val
def distinct (a b c : Branch) : Bool := a != b && b != c && a != c

def harmony (a b c : Branch) : Bool :=
  distinct a b c && [273, 2184, 1092, 546].contains (signature a b c)

def meeting (a b c : Branch) : Bool :=
  distinct a b c && [28, 224, 1792, 2051].contains (signature a b c)

def punishment (a b c : Branch) : Bool :=
  distinct a b c && [292, 1154].contains (signature a b c)

def classification (a b c : Branch) : Bool × Bool × Bool :=
  (harmony a b c, meeting a b c, punishment a b c)

theorem invariant_under_adjacent_swaps :
    ∀ a b c : Branch, classification a b c = classification b a c ∧
      classification a b c = classification a c b := by
  decide

theorem repeating_a_branch_never_completes_a_trio :
    ∀ a b : Branch, classification a a b = (false, false, false) ∧
      classification a b a = (false, false, false) ∧
      classification b a a = (false, false, false) := by
  decide

theorem the_pinned_families_are_disjoint :
    ∀ a b c : Branch, ((harmony a b c && meeting a b c) ||
      (meeting a b c && punishment a b c) ||
      (harmony a b c && punishment a b c)) = false := by
  decide

end JeongTrio

def main : IO Unit := do
  for a in List.finRange 12 do
    for b in List.finRange 12 do
      for c in List.finRange 12 do
        IO.println s!"{a.val},{b.val},{c.val},{JeongTrio.harmony a b c},{JeongTrio.meeting a b c},{JeongTrio.punishment a b c}"
