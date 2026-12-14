/- Independent finite reference for the structural Four Pillars calendar.
   This file checks relationships of indices, not astronomical dates. -/
namespace JeongCycle

abbrev Stem := Fin 10
abbrev Branch := Fin 12
abbrev Cycle := Fin 60

def pillarAt (i : Cycle) : Nat × Nat := (i.val % 10, i.val % 12)

def monthAt (yearStem : Stem) (ordinal : Branch) : Nat × Nat :=
  ((2 * (yearStem.val % 5) + 2 + ordinal.val) % 10, (2 + ordinal.val) % 12)

def hourAt (dayStem : Stem) (branch : Branch) : Nat × Nat :=
  ((2 * (dayStem.val % 5) + branch.val) % 10, branch.val)

def sameParity (p : Nat × Nat) : Bool := p.1 % 2 == p.2 % 2

theorem cycle_covers_exactly_the_legal_pairs :
    ∀ s : Stem, ∀ b : Branch,
    ((List.finRange 60).map pillarAt |>.filter (fun row => row == (s.val,b.val))).length =
      (if sameParity (s.val,b.val) then 1 else 0) := by
  decide

theorem month_pairs_are_legal :
    ∀ y : Stem, ∀ k : Branch, sameParity (monthAt y k) = true := by
  decide

theorem hour_pairs_are_legal :
    ∀ d : Stem, ∀ k : Branch, sameParity (hourAt d k) = true := by
  decide

theorem months_distinct_for_fixed_year :
    ∀ s : Stem, ((List.finRange 12).map (monthAt s)).Nodup := by
  decide

theorem hours_distinct_for_fixed_day :
    ∀ s : Stem, ((List.finRange 12).map (hourAt s)).Nodup := by
  decide

/-- Structural combinations before any chronological realization constraint. -/
theorem structural_candidate_count : 60 * 12 * 60 * 12 = 518400 := by
  decide

def daeunIndex (anchor : Cycle) (forward : Bool) (period : Fin 10) : Cycle :=
  let n := period.val + 1
  ⟨(if forward then anchor.val + n else 60 + anchor.val - n) % 60,
    Nat.mod_lt _ (by decide)⟩

theorem daeun_excludes_anchor :
    ∀ a : Cycle, ∀ f : Bool, ∀ i : Fin 10, daeunIndex a f i ≠ a := by
  decide

theorem daeun_reversal_returns_to_anchor :
    ∀ a : Cycle, ∀ f : Bool, ∀ i : Fin 10,
      daeunIndex (daeunIndex a f i) (!f) i = a := by
  decide

theorem daeun_ten_periods_distinct :
    ∀ a : Cycle, ∀ f : Bool, ((List.finRange 10).map (daeunIndex a f)).Nodup := by
  decide

end JeongCycle

def main : IO Unit := do
  for i in List.finRange 60 do
    let p := JeongCycle.pillarAt i
    IO.println s!"cycle,{i.val},{p.1},{p.2}"
  for s in List.finRange 10 do
    for b in List.finRange 12 do
      let m := JeongCycle.monthAt s b
      let h := JeongCycle.hourAt s b
      IO.println s!"month,{s.val},{b.val},{m.1},{m.2}"
      IO.println s!"hour,{s.val},{b.val},{h.1},{h.2}"
  for a in List.finRange 60 do
    for f in [true, false] do
      for i in List.finRange 10 do
        let p := JeongCycle.pillarAt (JeongCycle.daeunIndex a f i)
        IO.println s!"daeun,{a.val},{f},{i.val},{p.1},{p.2}"
