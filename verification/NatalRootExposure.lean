/- Finite checks for exact stems, same-element polarity and directed resource support.
   No inference about strength or life outcomes. 10 is an unconfirmed stem. -/
namespace JeongRootExposure
abbrev Stem := Fin 11
def known (a : Stem) : Bool := a.val < 10
def phase (a : Stem) : Nat := a.val / 2
-- 0 no match, 1 withheld, 2 exact, 3 same phase, 4 resource.
def root (a b : Stem) : Nat :=
 if !known a || !known b then 1
 else if a == b then 2
 else if phase a == phase b then 3
 else if (phase b + 1) % 5 == phase a then 4
 else 0
def exposure (a b : Stem) : Nat :=
 if !known a || !known b then 1
 else if a == b then 2
 else if phase a == phase b then 3
 else 0
theorem unknown_never_match : ∀ a : Stem,
 root a 10 = 1 ∧ root 10 a = 1 ∧ exposure a 10 = 1 ∧ exposure 10 a = 1 := by decide
theorem exact_iff : ∀ a b : Stem, root a b = 2 ↔ a = b ∧ a.val < 10 := by decide
theorem counterpart_distinct : ∀ a b : Stem, root a b = 3 ↔ a ≠ b ∧ a.val < 10 ∧ b.val < 10 ∧ phase a = phase b := by decide
theorem exposure_never_resource : ∀ a b : Stem, exposure a b ≠ 4 := by decide
theorem resource_is_directed : ∀ a b : Stem, root a b = 4 → root b a ≠ 4 := by decide
theorem exposure_symmetric : ∀ a b : Stem, exposure a b = exposure b a := by decide
end JeongRootExposure
def main : IO Unit := do
 for a in List.finRange 11 do
  for b in List.finRange 11 do
   IO.println s!"{a.val},{b.val},{JeongRootExposure.root a b},{JeongRootExposure.exposure a b}"
